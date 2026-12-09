// Suggestions while typing, as the text editor of VS Code gives them for Markdown: the files and
// the sections a link may point at, the labels a link may take its address from, the notes a
// footnote may refer to, the language of a block of code and, after "/" at the start of a line,
// what can be inserted there. What is in the project is asked of the extension; everything else
// is read from the document.
import {
  acceptCompletion,
  autocompletion,
  closeCompletion,
  insertCompletionText,
  moveCompletionSelection,
  pickedCompletion,
  startCompletion,
  type Completion,
  type CompletionSource,
} from '@codemirror/autocomplete';
import { ensureSyntaxTree, syntaxTree } from '@codemirror/language';
import { languages } from '@codemirror/language-data';
import { Prec, type EditorState, type Extension } from '@codemirror/state';
import { keymap, type EditorView, type KeyBinding } from '@codemirror/view';
import type { SyntaxNode } from '@lezer/common';
import { normalizeNoteLabel } from '../shared/footnotes';
import { collectHeadings } from '../shared/headings';
import type { HostCommandName, PathSuggestion, SectionSuggestion } from '../shared/protocol';
import { WEBVIEW_STRINGS } from '../shared/strings';
import { insertFootnote } from './commands';
import { ALSO_NAMED } from './language';
import { ALERT_KINDS, type AlertKind } from './livePreview/alerts';
import { blockAt, blockField } from './livePreview/blocks';
import { freeNoteLabel, writtenNotes } from './livePreview/footnotes';
import { writtenDefinitions } from './livePreview/references';
import { TOC_OPEN } from './toc';

export interface SuggestSettings {
  /** Suggestions come up by themselves while typing; otherwise only when asked for. */
  onType: boolean;
  /** Enter takes the suggestion that is selected, as Tab does. */
  acceptOnEnter: boolean;
  /** Files and sections are suggested where the address of a link is written. */
  paths: boolean;
  /** "/" at the start of a line lists what can be inserted there. */
  slash: boolean;
  /** Formulas are read in the document: one is among what "/" inserts. */
  math: boolean;
}

/** Something the list of "/" inserts. */
export type Insertion =
  | { kind: 'heading'; level: number }
  | { kind: 'bulletList' | 'numberedList' | 'taskList' | 'quote' | 'codeBlock' | 'math' | 'rule' | 'frontMatter' | 'footnote' | 'toc' }
  | { kind: 'alert'; alert: AlertKind }
  /** What the extension does: it has the list to choose from, or the texts to write. */
  | { kind: 'command'; command: HostCommandName };

/** What the suggestions need from outside the document. */
export interface SuggestionSource {
  /** The files and folders of a folder, named as typed in the address ("" is the folder of the document). */
  paths(folder: string): Promise<readonly PathSuggestion[]>;
  /** The sections of another Markdown file, named as typed in the address. */
  sections(path: string): Promise<readonly SectionSuggestion[]>;
  /** A text of the interface, in the language of VS Code. */
  text(key: string): string;
  /** Carries out what was chosen from the list of things to insert, where the cursor is. */
  insert(what: Insertion, view: EditorView): void;
}

// ---------------------------------------------------------------------------------------------
// Where the cursor is

const CODE_BLOCKS = new Set(['FencedCode', 'CodeBlock', 'HTMLBlock', 'CommentBlock', 'ProcessingInstructionBlock']);
const CODE_SPANS = new Set(['InlineCode', 'CodeText', 'HTMLTag', 'Comment', 'ProcessingInstruction']);

/** True where what is typed is not Markdown, and nothing is suggested: in code, in HTML, in the front matter. */
export function writtenLiterally(state: EditorState, position: number): boolean {
  const blocks = state.field(blockField, false)?.blocks;
  if (blocks && blockAt(blocks, position)?.kind === 'frontmatter') return true;
  const tree = syntaxTree(state);
  for (const side of [-1, 1] as const) {
    for (let node: SyntaxNode | null = tree.resolveInner(position, side); node; node = node.parent) {
      // A block of code that is not closed yet ends where the document does: its last position is inside it.
      if (CODE_BLOCKS.has(node.name) && node.from <= position && node.to >= position) return true;
      // At the very edge of a piece of code in a line, the cursor is outside it.
      if (CODE_SPANS.has(node.name) && node.from < position && node.to > position) return true;
    }
  }
  return false;
}

/** What is being typed in the address of a link, up to the cursor. Positions count from the start of the line. */
export type LinkTyping =
  /** The name of a file or folder, which starts at `from`, in the folder typed before it. */
  | { kind: 'path'; from: number; folder: string; bracketed: boolean; image: boolean }
  /** The section, which starts at `from`, of the file typed before "#" (of the document itself when empty). */
  | { kind: 'section'; from: number; path: string };

/** The address after "](": between "<" and ">" it may hold spaces, otherwise it ends at the first one. */
const INLINE_ADDRESS = /\]\((?:<([^<>]*)|([^\s()<>]*))$/;
/** The address in the definition of a link ("[label]: address"). The label of a footnote starts with "^". */
const DEFINED_ADDRESS = /^[ \t]{0,3}\[(?!\^)(?:[^[\]\\]|\\.)+\]:[ \t]+(?:<([^<>]*)|([^\s<>]*))$/;
/** Not a path of the project: an address with a scheme (a drive of Windows reads as one) or of another machine. */
const NOT_A_PATH = /^(?:[a-zA-Z][a-zA-Z0-9+.-]*:|\/\/|\\\\)/;

/** The index of the "[" that the "]" at `close` closes, or -1 when the line has none. */
function openingBracket(text: string, close: number): number {
  let depth = 0;
  for (let index = close - 1; index >= 0; index--) {
    const char = text[index];
    // A bracket with a backslash before it is only a character.
    if ((char !== '[' && char !== ']') || text[index - 1] === '\\') continue;
    if (char === ']') depth += 1;
    else if (depth === 0) return index;
    else depth -= 1;
  }
  return -1;
}

/** Reads the text of a line up to the cursor: the address of a link being typed there, if any. */
export function linkTyping(before: string): LinkTyping | null {
  const inline = INLINE_ADDRESS.exec(before);
  let image = false;
  if (inline) {
    if (before[inline.index - 1] === '\\') return null;
    const open = openingBracket(before, inline.index);
    if (open < 0) return null;
    image = before[open - 1] === '!' && before[open - 2] !== '\\';
  }
  const match = inline ?? DEFINED_ADDRESS.exec(before);
  if (!match) return null;
  const bracketed = match[1] !== undefined;
  const address = match[1] ?? match[2] ?? '';
  if (NOT_A_PATH.test(address) || address.includes('?')) return null;
  const start = before.length - address.length;
  const hash = address.indexOf('#');
  if (hash >= 0) return { kind: 'section', from: start + hash + 1, path: address.slice(0, hash) };
  const slash = address.lastIndexOf('/');
  return { kind: 'path', from: start + slash + 1, folder: address.slice(0, slash + 1), bracketed, image };
}

const percent = (char: string): string =>
  char.charCodeAt(0) < 0x80 ? `%${char.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')}` : encodeURIComponent(char);

/**
 * The name of a file or folder as the address of a link writes it. Accents stay readable; what
 * the address would read as something else is encoded, which outside "<" and ">" includes spaces
 * and parentheses, as in the suggestions of the text editor.
 */
export function encodePathSegment(name: string, bracketed: boolean): string {
  return name.replace(bracketed ? /[%#?\\<>\p{Cc}]/gu : /[%#?\\<>()\s\p{Cc}]/gu, percent);
}

// ---------------------------------------------------------------------------------------------
// The address of a link

const FOLDER = 'folder';
/** Text that still names one file or folder, and one section: while it does, the list on screen is narrowed down, not asked for again. */
const NAME = /^[^\s/#?()<>]*$/;
const BRACKETED_NAME = /^[^/#?<>]*$/;
const SECTION = /^[^\s#()<>]*$/;
/** How long reading the headings of the document itself may hold up the editor. */
const OWN_SECTIONS_BUDGET_MS = 50;
const MAX_DETAIL_LENGTH = 80;

/** Keeps a list in the order it was made: options that match equally well are otherwise sorted by name. */
const ordered = (index: number): string => String(index).padStart(6, '0');

const shortened = (text: string): string => (text.length > MAX_DETAIL_LENGTH ? `${text.slice(0, MAX_DETAIL_LENGTH - 1)}…` : text);

function pathOptions(entries: readonly PathSuggestion[], typing: Extract<LinkTyping, { kind: 'path' }>): Completion[] {
  // Folders come first; then what the link is most likely for: pictures in an image, documents in a link.
  const wanted = typing.image ? 'image' : 'markdown';
  const rank = (entry: PathSuggestion): number => (entry.kind === 'folder' ? 0 : entry.kind === wanted ? 1 : 2);
  return entries
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => rank(a.entry) - rank(b.entry) || a.index - b.index)
    .map(({ entry }, index): Completion => {
      const folder = entry.kind === 'folder';
      return {
        label: folder ? `${entry.name}/` : entry.name,
        apply: `${encodePathSegment(entry.name, typing.bracketed)}${folder ? '/' : ''}`,
        sortText: ordered(index),
        // After a folder is chosen, what it holds is offered.
        ...(folder ? { type: FOLDER } : {}),
      };
    });
}

function ownSections(state: EditorState): SectionSuggestion[] {
  const tree = ensureSyntaxTree(state, state.doc.length, OWN_SECTIONS_BUDGET_MS) ?? syntaxTree(state);
  return collectHeadings(tree, (from, to) => state.sliceDoc(from, to)).map(({ anchor, text, level }) => ({ anchor, text, level }));
}

/** Files and folders where the address of a link is typed and, after "#", the sections of the file named. */
export function linkSource(source: SuggestionSource): CompletionSource {
  return async (context) => {
    const { state, pos } = context;
    if (state.readOnly || writtenLiterally(state, pos)) return null;
    const line = state.doc.lineAt(pos);
    const typing = linkTyping(line.text.slice(0, pos - line.from));
    if (!typing) return null;
    const from = line.from + typing.from;
    if (typing.kind === 'section') {
      const sections = typing.path === '' ? ownSections(state) : await source.sections(typing.path);
      if (context.aborted) return null;
      const options = sections
        .filter((section) => section.anchor !== '')
        .map((section, index): Completion => ({ label: section.anchor, detail: shortened(section.text), sortText: ordered(index) }));
      return options.length === 0 ? null : { from, options, validFor: SECTION };
    }
    const entries = await source.paths(typing.folder);
    if (context.aborted || entries.length === 0) return null;
    return { from, options: pathOptions(entries, typing), validFor: typing.bracketed ? BRACKETED_NAME : NAME };
  };
}

// ---------------------------------------------------------------------------------------------
// The label of a link whose address is written elsewhere

/** "][" and what was typed of a label after it. */
const REFERENCE_LABEL = /\]\[([^[\]]*)$/;

/** Where what is typed between brackets ends: past the bracket that closed itself when "[" was typed, when it is there. */
const pastClosingBracket = (view: EditorView, to: number): number => (view.state.sliceDoc(to, to + 1) === ']' ? to + 1 : to);

/** The stretch of `label` that holds `typed`, as the two ends of a highlight; nothing when it does not. */
function found(label: string, typed: string): number[] {
  const at = typed === '' ? -1 : label.toLowerCase().indexOf(typed);
  return at < 0 ? [] : [at, at + typed.length];
}

/**
 * After "][", in "[text][" and in "![text][": the labels the document gives an address to
 * ("[label]: address"), each with its address.
 */
export function referenceSource(): CompletionSource {
  return (context) => {
    const { state, pos } = context;
    if (state.readOnly || writtenLiterally(state, pos)) return null;
    const line = state.doc.lineAt(pos);
    const before = line.text.slice(0, pos - line.from);
    const match = REFERENCE_LABEL.exec(before);
    if (!match || before[match.index - 1] === '\\') return null;
    // The "]" closes the text of a link. After a footnote, and for a label that starts like one, the notes are suggested.
    const open = openingBracket(before, match.index);
    if (open < 0 || before[open + 1] === '^' || match[1]!.startsWith('^')) return null;
    // Labels are compared without minding case or the amount of white space.
    const typed = match[1]!.trimStart().replace(/\s+/g, ' ').toLowerCase();
    // Those that start with what was typed come before those that only hold it.
    const options = writtenDefinitions(state.doc.iterLines())
      .map((definition, index) => ({ definition, at: definition.label.toLowerCase().indexOf(typed), index }))
      .filter(({ at }) => at >= 0)
      .sort((a, b) => Number(a.at > 0) - Number(b.at > 0) || a.index - b.index)
      .map(
        ({ definition }): Completion => ({
          label: definition.label,
          detail: shortened(definition.address),
          apply: (view, completion, from, to) =>
            view.dispatch({
              ...insertCompletionText(view.state, `${definition.label}]`, from, pastClosingBracket(view, to)),
              annotations: pickedCompletion.of(completion),
            }),
        }),
      );
    if (options.length === 0) return null;
    return { from: line.from + match.index + 2, to: pos, options, filter: false, getMatch: (completion) => found(completion.label, typed) };
  };
}

// ---------------------------------------------------------------------------------------------
// The language of a block of code

/** A name a block of code can be given: one word, without the backtick that would end the fence. */
const LANGUAGE_WORD = /^[^\s`]+$/;
const PLAIN_WORD = /^[a-z][a-z0-9]*$/;
/** What is typed after the fence, up to the cursor: white space, and one word. */
const LANGUAGE_TYPED = /^[ \t]*[^\s`]*$/;

interface CodeLanguage {
  /** Its name, as the list shows it. */
  name: string;
  /** The names a block may be given for it, the one to prefer first. */
  ids: readonly string[];
}

/**
 * The languages code is highlighted in. The name to prefer is the one of the language when it is
 * a plain word ("python"), and otherwise the plainest of the others it goes by ("cpp" for C++).
 * After the names of the list come the short ones a block is also given ("py").
 */
const HIGHLIGHTED: readonly CodeLanguage[] = languages
  .map((language): CodeLanguage => {
    const ids = language.alias.filter((alias) => LANGUAGE_WORD.test(alias));
    const name = language.name.toLowerCase();
    const first = PLAIN_WORD.test(name) && ids.includes(name) ? name : (ids.find((id) => PLAIN_WORD.test(id)) ?? ids[0]);
    if (first === undefined) return { name: language.name, ids: [] };
    const also = [...ALSO_NAMED].filter(([, known]) => ids.includes(known)).map(([short]) => short);
    return { name: language.name, ids: [first, ...ids.filter((id) => id !== first), ...also.filter((short) => !ids.includes(short))] };
  })
  .filter((language) => language.ids.length > 0)
  .sort((a, b) => (a.ids[0]! < b.ids[0]! ? -1 : 1));

/** What a block of code is drawn as, here: these come first in the list. */
function drawnLanguages(text: (key: string) => string, math: boolean): CodeLanguage[] {
  return [
    { name: 'Mermaid', ids: ['mermaid'] },
    { name: 'PlantUML', ids: ['plantuml', 'puml'] },
    ...(math ? [{ name: text('suggest.math'), ids: ['math'] }] : []),
  ];
}

/** The block of code `position` is in, as the parser read it. */
function fencedCodeAt(state: EditorState, position: number): SyntaxNode | null {
  const tree = syntaxTree(state);
  for (const side of [-1, 1] as const) {
    for (let node: SyntaxNode | null = tree.resolveInner(position, side); node; node = node.parent) {
      if (node.name === 'FencedCode') return node;
    }
  }
  return null;
}

/**
 * The language of a block of code, while it is typed after the fence that opens the block: the
 * languages code is highlighted in and what a block is drawn as. The list comes up once a letter
 * is typed, and goes away when what is typed is already one of the names: Enter then breaks the
 * line. Asked for, it comes up in either case. `math` says whether formulas are read here.
 */
export function languageSource(source: SuggestionSource, math = true): CompletionSource {
  return (context) => {
    const { state, pos } = context;
    if (state.readOnly) return null;
    const line = state.doc.lineAt(pos);
    // The line of the fence that opens the block, and the fence itself.
    const block = fencedCodeAt(state, pos);
    const fence = block?.getChild('CodeMark');
    if (!block || !fence || block.from < line.from || fence.to > pos) return null;
    // One word, with the cursor at its end.
    const written = state.sliceDoc(fence.to, pos);
    const next = line.text.charAt(pos - line.from);
    if (!LANGUAGE_TYPED.test(written) || (next !== '' && next !== ' ' && next !== '\t')) return null;
    const typed = written.trimStart().toLowerCase();
    const drawn = drawnLanguages((key) => source.text(key), math);
    if (!context.explicit && (typed === '' || [...drawn, ...HIGHLIGHTED].some((language) => language.ids.includes(typed)))) return null;
    const named = (language: CodeLanguage): Completion[] => {
      // The name it is most often given, unless what was typed is the start of another of its names.
      const id = language.ids.find((candidate) => candidate.startsWith(typed));
      return id === undefined ? [] : [{ label: id, detail: language.name }];
    };
    // What a block is drawn as comes first; the languages after it, in the order of the names shown.
    const options = [...drawn.flatMap(named), ...HIGHLIGHTED.flatMap(named).sort((a, b) => (a.label < b.label ? -1 : 1))];
    if (options.length === 0) return null;
    return { from: pos - typed.length, to: pos, options, filter: false, getMatch: () => (typed === '' ? [] : [0, typed.length]) };
  };
}

// ---------------------------------------------------------------------------------------------
// Footnotes

/** "[^" and what was typed of a label after it. */
const NOTE_LABEL = /\[\^[^\s[\]]*$/;

/**
 * The notes of the document after "[^", and a note that does not exist yet: with the label being
 * typed or, when none is, with the first number that is free.
 */
export function footnoteSource(source: SuggestionSource): CompletionSource {
  return (context) => {
    const { state, pos } = context;
    if (state.readOnly || writtenLiterally(state, pos)) return null;
    const line = state.doc.lineAt(pos);
    const before = line.text.slice(0, pos - line.from);
    const match = NOTE_LABEL.exec(before);
    if (!match || before[match.index - 1] === '\\') return null;
    const open = line.from + match.index;
    const typed = normalizeNoteLabel(match[0].slice(2));
    const notes = writtenNotes(state.doc.iterLines());
    // Those that start with what was typed come before those that only hold it.
    const matching = notes
      .map((note, index) => ({ note, at: note.label.indexOf(typed), index }))
      .filter(({ at }) => at >= 0)
      .sort((a, b) => Number(a.at > 0) - Number(b.at > 0) || a.index - b.index);
    const options = matching.map(
      ({ note }): Completion => ({
        label: note.label,
        detail: shortened(note.text),
        apply: (view, completion, from, to) =>
          view.dispatch({ ...insertCompletionText(view.state, `${note.label}]`, from, pastClosingBracket(view, to)), annotations: pickedCompletion.of(completion) }),
      }),
    );
    const fresh = typed === '' ? freeNoteLabel(state.doc.iterLines()) : notes.some((note) => note.label === typed) ? null : typed;
    if (fresh !== null) {
      options.push({
        label: fresh,
        detail: source.text('suggest.newFootnote'),
        apply: (view, _completion, _from, to) => void insertFootnote(view, fresh, { from: open, to: pastClosingBracket(view, to) }),
      });
    }
    return { from: open + 2, to: pos, options, filter: false, getMatch: (completion) => found(completion.label, typed) };
  };
}

// ---------------------------------------------------------------------------------------------
// What "/" inserts

/** What a line may start with before a "/": the marks of the quotes and of the list items it is in, the box of a task, white space. */
const LEAD = String.raw`(?:[ \t]*(?:>[ \t]?|(?:[-*+]|\d{1,9}[.)])[ \t]+(?:\[[ xX]\][ \t]+)?))*[ \t]*`;
/** "/" as the first thing on its line, after such a lead, and the letters typed after it. */
const SLASH = new RegExp(String.raw`^(${LEAD})\/([\p{L}\p{N}]*)$`, 'u');
/** A line that is empty or holds one word: what the list is narrowed down by when it was asked for without "/". */
const ALONE = new RegExp(String.raw`^(${LEAD})([\p{L}\p{N}]*)$`, 'u');

/** Where on a line something is inserted: at its start, after the mark of a quote, after the marker of a list item or after the box of a task. */
type InsertPlace = 'line' | 'quote' | 'item' | 'task';

function insertPlace(lead: string): InsertPlace {
  const marks = lead.trimEnd();
  return marks === '' ? 'line' : marks.endsWith('>') ? 'quote' : marks.endsWith(']') ? 'task' : 'item';
}

/** True when the line of this lead, which ends with the mark of a quote, is the first of that quote. */
function startsQuote(state: EditorState, lineNumber: number, lead: string): boolean {
  const marks = lead.trimEnd();
  // After the marker of a list item, the quote starts on this very line.
  if (lineNumber === 1 || /[^ \t>]/.test(marks)) return true;
  const depth = (text: string): number => text.split('>').length - 1;
  return depth(/^[ \t>]*/.exec(state.doc.line(lineNumber - 1).text)![0]) < depth(marks);
}

/**
 * What fits a place. In a quote, everything but what belongs to the document as a whole, and an
 * alert only on its first line, which is where its mark is read. After the marker of a list
 * item, what can start on that line: a quote, an alert, a block of code, and what goes in the
 * text; not what starts a line of its own kind (a heading, another list, a rule) nor what is
 * drawn in place of its lines (a table, a diagram, a formula), which has to be written on lines
 * of its own, set in below the marker. After the box of a task, only what goes in the text.
 */
function fits(what: Insertion, place: InsertPlace, firstOfQuote: boolean): boolean {
  if (place === 'line') return true;
  switch (what.kind) {
    case 'footnote':
      return true;
    case 'command':
      return what.command === 'insertDocumentLink' || place === 'quote';
    case 'quote':
    case 'codeBlock':
      return place !== 'task';
    case 'alert':
      return place === 'item' || (place === 'quote' && firstOfQuote);
    case 'heading':
    case 'bulletList':
    case 'numberedList':
    case 'taskList':
    case 'rule':
    case 'math':
      return place === 'quote';
    case 'toc':
    case 'frontMatter':
      return false;
  }
}

/** A text as typing is compared with it: lower case, without accents. */
function plain(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

interface InsertItem {
  what: Insertion;
  label: string;
  /** The Markdown it writes, shown next to the name. */
  writes: string;
  /** What may be typed to find it: the words of its name, in the language of VS Code and in English. */
  words: string[];
}

function insertItems(text: (key: string) => string, math: boolean): InsertItem[] {
  const filled = (template: string, value: string): string => template.replace('{0}', value);
  const item = (what: Insertion, label: string, english: string, writes: string, more = ''): InsertItem => ({
    what,
    label,
    writes,
    words: plain(`${label} ${english} ${more}`).split(/[^\p{L}\p{N}]+/u).filter((word) => word !== ''),
  });
  const named = (what: Insertion, key: string, writes: string): InsertItem => item(what, text(key), WEBVIEW_STRINGS[key] ?? '', writes);
  return [
    ...[1, 2, 3].map((level) =>
      item(
        { kind: 'heading', level },
        filled(text('suggest.heading'), String(level)),
        filled(WEBVIEW_STRINGS['suggest.heading'] ?? '', String(level)),
        '#'.repeat(level),
        `h${level}`,
      ),
    ),
    named({ kind: 'bulletList' }, 'suggest.bulletList', '-'),
    named({ kind: 'numberedList' }, 'suggest.numberedList', '1.'),
    named({ kind: 'taskList' }, 'suggest.taskList', '- [ ]'),
    named({ kind: 'quote' }, 'suggest.quote', '>'),
    named({ kind: 'codeBlock' }, 'suggest.codeBlock', '```'),
    named({ kind: 'command', command: 'insertTable' }, 'suggest.table', '| |'),
    named({ kind: 'command', command: 'insertDiagram' }, 'suggest.diagram', '```mermaid'),
    // Where formulas are read; also found by the names the language of formulas goes by.
    ...(math ? [item({ kind: 'math' }, text('suggest.math'), WEBVIEW_STRINGS['suggest.math'] ?? '', '$$', 'math latex')] : []),
    ...ALERT_KINDS.map((alert) =>
      item(
        { kind: 'alert', alert },
        filled(text('suggest.alert'), text(`alert.${alert}`)),
        filled(WEBVIEW_STRINGS['suggest.alert'] ?? '', WEBVIEW_STRINGS[`alert.${alert}`] ?? ''),
        `> [!${alert.toUpperCase()}]`,
      ),
    ),
    named({ kind: 'footnote' }, 'suggest.footnote', '[^1]'),
    named({ kind: 'command', command: 'insertDocumentLink' }, 'suggest.documentLink', '[ ]( )'),
    named({ kind: 'rule' }, 'suggest.rule', '---'),
    // Also found by the short name it is known by.
    item({ kind: 'toc' }, text('suggest.toc'), WEBVIEW_STRINGS['suggest.toc'] ?? '', TOC_OPEN, 'toc'),
    named({ kind: 'frontMatter' }, 'frontMatter.label', '---'),
  ];
}

/** The start and the end of the word of `label` that starts with `typed`; nothing when no word does. */
function wordStarting(label: string, typed: string): number[] {
  if (typed === '') return [];
  const text = plain(label);
  // Without its accents a text keeps its length only when each accented letter is one character.
  if (text.length !== label.length) return [];
  for (let at = text.indexOf(typed); at >= 0; at = text.indexOf(typed, at + 1)) {
    if (at === 0 || !/[\p{L}\p{N}]/u.test(text[at - 1]!)) return [at, at + typed.length];
  }
  return [];
}

/**
 * What can be inserted, after "/" typed as the first thing on a line: at its start, or after the
 * marks of the quotes and list items the line is in, where the list has what fits there. Asked
 * for on an empty line (see the keys below), the list comes up without the "/", and what is typed
 * next narrows it down as it does after the "/". `math` says whether a formula is among what
 * can be inserted.
 */
export function slashSource(source: SuggestionSource, enabled: boolean, math = true): CompletionSource {
  return (context) => {
    const { state, pos } = context;
    if (state.readOnly || writtenLiterally(state, pos)) return null;
    const line = state.doc.lineAt(pos);
    if (pos !== line.to) return null;
    const slash = enabled ? SLASH.exec(line.text) : null;
    const match = slash ?? (context.explicit ? ALONE.exec(line.text) : null);
    if (!match) return null;
    const typed = plain(match[2]!);
    const place = insertPlace(match[1]!);
    const firstOfQuote = place === 'quote' && startsQuote(state, line.number, match[1]!);
    const options = insertItems((key) => source.text(key), math)
      .filter((item) => fits(item.what, place, firstOfQuote) && (typed === '' || item.words.some((word) => word.startsWith(typed))))
      .map(
        (item): Completion => ({
          label: item.label,
          detail: item.writes,
          apply: (view, completion, from, to) => {
            // What was typed to ask for the list goes away, and the line is ready for what is inserted.
            view.dispatch({ changes: { from, to }, annotations: pickedCompletion.of(completion), userEvent: 'input.complete' });
            source.insert(item.what, view);
          },
        }),
      );
    if (options.length === 0) return null;
    // What is taken out when an entry is chosen: the word, and the "/" before it.
    const from = line.to - match[2]!.length - (slash ? 1 : 0);
    return { from, to: pos, options, filter: false, getMatch: (completion) => wordStarting(completion.label, typed) };
  };
}

// ---------------------------------------------------------------------------------------------

/**
 * The suggestions and the keys that move in their list. The keys come before those of the editor
 * while the list is open, and do nothing otherwise: Tab still sets a list item in, Enter still
 * breaks the line.
 */
export function completionExtensions(settings: SuggestSettings, source: SuggestionSource): Extension[] {
  const bindings: KeyBinding[] = [
    { key: 'Ctrl-Space', run: startCompletion },
    { mac: 'Alt-Escape', run: startCompletion },
    { key: 'Escape', run: closeCompletion },
    { key: 'ArrowDown', run: moveCompletionSelection(true) },
    { key: 'ArrowUp', run: moveCompletionSelection(false) },
    { key: 'PageDown', run: moveCompletionSelection(true, 'page') },
    { key: 'PageUp', run: moveCompletionSelection(false, 'page') },
    { key: 'Tab', run: acceptCompletion },
  ];
  if (settings.acceptOnEnter) bindings.push({ key: 'Enter', run: acceptCompletion });
  return [
    autocompletion({
      override: [
        ...(settings.paths ? [linkSource(source)] : []),
        referenceSource(),
        footnoteSource(source),
        languageSource(source, settings.math),
        slashSource(source, settings.slash, settings.math),
      ],
      activateOnTyping: settings.onType,
      activateOnCompletion: (completion) => completion.type === FOLDER,
      defaultKeymap: false,
      icons: false,
    }),
    Prec.highest(keymap.of(bindings)),
  ];
}
