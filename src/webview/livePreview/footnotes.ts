// The footnotes of the document. A reference is drawn as the number of its note, and the note may
// be far below it, past what the parser has read so far. So the notes are found in the text of
// the whole document: which labels are written and referred to, the number of each (in the order
// the text first refers to them, as GitHub numbers them) and how the note begins.
import { StateField, type Text } from '@codemirror/state';
import type { SyntaxNode, Tree } from '@lezer/common';
import { normalizeNoteLabel, NOTE_INDENT, noteMarkerLength, noteReferenceEnd } from '../../shared/footnotes';

export interface Footnote {
  number: number;
  /** How the note begins: its first line of text, for a pointer that rests on a reference to it. */
  text: string;
}

/** The notes that are both written and referred to, by normalised label. */
export type Footnotes = ReadonlyMap<string, Footnote>;

export const NO_FOOTNOTES: Footnotes = new Map();

/** Addresses the page gives its own footnotes. No heading has such an anchor: "^" is never part of one. */
const TO_NOTE = '#^fn:';
const TO_TEXT = '#^ref:';

/** The address a click follows: to the note of this label, or (`back`) back to where the text refers to it. */
export function footnoteAddress(label: string, back: boolean): string {
  return `${back ? TO_TEXT : TO_NOTE}${label}`;
}

/** What an address of a footnote says, or null when the address is not one. */
export function footnoteTarget(href: string): { label: string; back: boolean } | null {
  if (href.startsWith(TO_NOTE)) return { label: href.slice(TO_NOTE.length), back: false };
  return href.startsWith(TO_TEXT) ? { label: href.slice(TO_TEXT.length), back: true } : null;
}

interface Occurrence {
  /** True for the start of a note, false for a reference to one. */
  note: boolean;
  label: string;
  from: number;
  to: number;
  /** For a note, how it begins: the rest of its first line or, when that is empty, the line that follows it. */
  text: string;
  /** Where the line it is on ends. */
  lineEnd: number;
}

/**
 * A block that holds other blocks and is still open at the line being read: a quote, an item of
 * a list or a note. The lines of an item and of a note are those written `indent` columns in,
 * counted from where the block around them starts.
 */
interface Holder {
  kind: 'quote' | 'item' | 'note';
  indent: number;
  /** For an item: nothing was written in it yet, on the line of its marker or below. Its first empty line then ends it. */
  hollow?: boolean;
  /** For an item: it is one of a numbered list. */
  ordered?: boolean;
}

const QUOTE: Holder = { kind: 'quote', indent: 0 };
const NOTE: Holder = { kind: 'note', indent: NOTE_INDENT };
/** A line that starts this many columns in opens no block: it is code, or goes on with the text above it. */
const CODE_INDENT = 4;

/** What a reading tells besides what it finds. */
interface Reading {
  /**
   * True when what was found depended on how the lines are nested: a note or a fence inside
   * another block or written far in, a note whose text is on the line below its label. An edit
   * to a line that has neither a footnote nor a fence may then change what is found.
   */
  nested: boolean;
}

const CODE_SPAN = /(`+)(?!`).*?(?<!`)\1(?!`)/g;

const isSpace = (code: number): boolean => code === 32 || code === 9;
/** The column after a character of white space that is in `column`: a tab reaches the next multiple of four. */
const columnAfter = (code: number, column: number): number => (code === 9 ? column + 4 - (column % 4) : column + 1);

/** Where the white space last looked at ends, and the column that place is in: read right after `skipSpace`. */
const reached = { at: 0, column: 0 };

/** Looks past the white space of `line` that starts at `pos`, which is in column `column`. */
function skipSpace(line: string, pos: number, column: number): void {
  for (; pos < line.length; pos++) {
    const code = line.charCodeAt(pos);
    if (!isSpace(code)) break;
    column = columnAfter(code, column);
  }
  reached.at = pos;
  reached.column = column;
}

/** The length of the marker of a list item at `at`: a bullet, or up to nine digits and "." or ")", before white space or the end of the line. */
function listMarker(line: string, at: number, code: number): number {
  let end = at;
  if (code === 45 /* - */ || code === 43 /* + */ || code === 42 /* * */) {
    end += 1;
  } else {
    while (end < at + 9 && line.charCodeAt(end) >= 48 && line.charCodeAt(end) <= 57) end += 1;
    const delimiter = line.charCodeAt(end);
    if (end === at || (delimiter !== 46 /* . */ && delimiter !== 41 /* ) */)) return 0;
    end += 1;
  }
  return end === line.length || isSpace(line.charCodeAt(end)) ? end - at : 0;
}

/** True when what starts at `at` is a rule: three or more of the same mark, and nothing but white space with them. */
function isRule(line: string, at: number, code: number): boolean {
  let marks = 0;
  for (let pos = at; pos < line.length; pos++) {
    const next = line.charCodeAt(pos);
    if (next === code) marks += 1;
    else if (!isSpace(next)) return false;
  }
  return marks >= 3;
}

/** The length of the fence at `at`: three or more backticks or tildes. 0 when there is none. */
function fenceLength(line: string, at: number): number {
  const code = line.charCodeAt(at);
  if (code !== 96 /* ` */ && code !== 126 /* ~ */) return 0;
  let end = at + 1;
  while (line.charCodeAt(end) === code) end += 1;
  return end - at >= 3 ? end - at : 0;
}

/** True when what starts at `at` closes the code `fence` opened: the same mark, at least as long, and nothing after it. */
function closesFence(line: string, at: number, fence: string): boolean {
  if (line.charCodeAt(at) !== fence.charCodeAt(0)) return false;
  const length = fenceLength(line, at);
  if (length < fence.length) return false;
  skipSpace(line, at + length, 0);
  return reached.at === line.length;
}

/** True when a heading starts at `at`: one to six "#" and then white space or nothing. */
function isHeading(line: string, at: number): boolean {
  let end = at;
  while (line.charCodeAt(end) === 35 /* # */) end += 1;
  return end > at && end - at <= 6 && (end === line.length || isSpace(line.charCodeAt(end)));
}

/** True when what starts at `at` is a line no other goes on with: a heading, a rule or what underlines a heading. */
function endsBlock(line: string, at: number): boolean {
  const code = line.charCodeAt(at);
  if (code === 35 /* # */) return isHeading(line, at);
  if (code !== 45 /* - */ && code !== 61 /* = */ && code !== 42 /* * */ && code !== 95 /* _ */) return false;
  let marks = 0;
  for (let pos = at; pos < line.length; pos++) {
    const next = line.charCodeAt(pos);
    if (next === code) marks += 1;
    else if (!isSpace(next)) return false;
  }
  return code === 45 || code === 61 ? marks >= 1 : marks >= 3;
}

/**
 * True when what starts at `at`, `indent` columns in, ends the paragraph above it instead of
 * going on with it: a quote, a heading, a fence, a rule, a note, the start of HTML, and an item of
 * a list. An item with nothing in it, and a numbered one that does not start at 1, only when a
 * list of its kind is open (`bullets`, `numbers`).
 */
function interrupts(line: string, at: number, indent: number, bullets: boolean, numbers: boolean): boolean {
  if (indent >= CODE_INDENT) return false;
  const code = line.charCodeAt(at);
  if (code === 62 /* > */) return true;
  if (code === 35 /* # */) return isHeading(line, at);
  if (code === 91 /* [ */) return noteMarkerLength(line.slice(at)) > 0;
  if (code === 96 /* ` */ || code === 126 /* ~ */) {
    const length = fenceLength(line, at);
    return length > 0 && (code !== 96 || line.indexOf('`', at + length) < 0);
  }
  if (code === 60 /* < */) {
    const next = line.charCodeAt(at + 1);
    return next === 47 /* / */ || next === 33 /* ! */ || next === 63 /* ? */ || (next >= 65 && next <= 90) || (next >= 97 && next <= 122);
  }
  if ((code === 45 || code === 42 || code === 95) && isRule(line, at, code)) return true;
  const size = listMarker(line, at, code);
  if (size === 0) return false;
  const ordered = code >= 48 && code <= 57;
  if (ordered ? numbers : bullets) return true;
  skipSpace(line, at + size, 0);
  return reached.at < line.length && (!ordered || (size === 2 && code === 49));
}

/**
 * Every note and every reference in the lines of a document, in order. Code between fences is
 * skipped. A note is found where the parser finds one: at the start of a line, of a quote or of
 * an item of a list, however deep the item is and so however far in the note is written; and
 * not inside another note, whose lines are those written four columns in. To tell one from the
 * other, the quotes, items and notes each line is in are followed from line to line, as the
 * parser follows them: a line that goes on with the paragraph above it, without the marks and
 * the indentation its quotes and items ask for, leaves them open.
 */
function* occurrences(lines: Iterable<string>, reading?: Reading): Generator<Occurrence> {
  const open: Holder[] = [];
  let offset = 0;
  /** The fence of the code being skipped, and how many blocks were open around it. */
  let fence = '';
  let fenceDepth = 0;
  /** A note with no text on its first line, kept until the line that follows it is read; and how many blocks are open with it. */
  let waiting: Occurrence | null = null;
  let waitingDepth = 0;
  /** The line above holds text the line being read may go on with: not a heading, a rule or code. */
  let paragraph = false;
  for (const line of lines) {
    const start = offset;
    offset += line.length + 1;
    const above: boolean = paragraph;
    paragraph = false;
    // The lists open above: one of its own kind lets an item start where another could not.
    let bullets = false;
    let numbers = false;
    if (above) {
      for (const holder of open) {
        if (holder.kind !== 'item') continue;
        if (holder.ordered) numbers = true;
        else bullets = true;
      }
    }
    // Where the line is read from, the column of that place, and the column the block being read starts at.
    let pos = 0;
    let column = 0;
    let base = 0;
    // The blocks that go on in this line; the others end here.
    let depth = 0;
    for (; depth < open.length; depth++) {
      const holder = open[depth]!;
      skipSpace(line, pos, column);
      if (holder.kind === 'quote') {
        if (line.charCodeAt(reached.at) !== 62 /* > */) break;
        pos = reached.at + 1;
        column = reached.column + 1;
        if (isSpace(line.charCodeAt(pos))) column = columnAfter(line.charCodeAt(pos++), column);
        base = column;
      } else if (reached.at < line.length) {
        // An empty line is part of an item and of a note; any other is when it is written far enough in.
        if (reached.column - base < holder.indent) break;
        base += holder.indent;
        holder.hollow &&= false;
        while (column < base && pos < reached.at) column = columnAfter(line.charCodeAt(pos++), column);
      } else if (holder.hollow) {
        // An item may start with one empty line, not with two.
        break;
      }
    }
    // A line that goes on with the paragraph above it does so without what its quotes and items
    // ask of their lines: they stay open, and the line is text.
    let lazy = false;
    if (above && fence === '' && depth < open.length) {
      skipSpace(line, pos, column);
      lazy = reached.at < line.length && !interrupts(line, reached.at, reached.column - base, bullets, numbers);
      if (lazy && reading) reading.nested = true;
    }
    if (!lazy) open.length = depth;

    if (fence !== '') {
      if (depth >= fenceDepth) {
        skipSpace(line, pos, column);
        if (reached.column - base < CODE_INDENT && closesFence(line, reached.at, fence)) fence = '';
        continue;
      }
      // The block that held the code ended, and the code with it.
      fence = '';
    }

    if (waiting) {
      skipSpace(line, pos, column);
      const inNote = depth >= waitingDepth;
      // An empty line of the note: its text may still come.
      if (!inNote || reached.at < line.length) {
        if (inNote) waiting.text = line.slice(reached.at).trim();
        const note = waiting;
        waiting = null;
        yield note;
      }
    }

    // The blocks this line opens, one inside the other, and the note it starts.
    let note: Occurrence | null = null;
    let at = 0;
    let indent = 0;
    for (; !lazy; ) {
      skipSpace(line, pos, column);
      at = reached.at;
      indent = reached.column - base;
      if (at === line.length || indent >= CODE_INDENT) break;
      const textColumn = reached.column;
      const code = line.charCodeAt(at);
      if (code === 62 /* > */) {
        open.push(QUOTE);
        pos = at + 1;
        column = textColumn + 1;
        if (isSpace(line.charCodeAt(pos))) column = columnAfter(line.charCodeAt(pos++), column);
        base = column;
        continue;
      }
      if (code === 91 /* [ */) {
        const marker = noteMarkerLength(line.slice(at));
        if (marker === 0) break;
        // A note is not written inside another: there, its label is text.
        if (open.includes(NOTE)) {
          if (reading) reading.nested = true;
          break;
        }
        // The space after the colon goes with the marker: the text of the note starts after it.
        const end = at + marker + (line.charCodeAt(at + marker) === 32 ? 1 : 0);
        const label = normalizeNoteLabel(line.slice(at + 2, at + marker - 2));
        note = { note: true, label, from: start + at, to: start + end, text: line.slice(end).trim(), lineEnd: start + line.length };
        // In a block that came from the lines above, it is that block that makes it a note.
        if (reading && depth > 0) reading.nested = true;
        open.push(NOTE);
        pos = end;
        column = textColumn + (end - at);
        base = column;
        continue;
      }
      const size = listMarker(line, at, code);
      if (size === 0 || ((code === 45 || code === 42) && isRule(line, at, code))) break;
      const ordered = code >= 48 && code <= 57;
      // The text of an item starts after its marker and up to four spaces; with more, one space and code.
      const after = textColumn + size;
      skipSpace(line, at + size, after);
      const gap = reached.column - after;
      const hollow = reached.at === line.length;
      // A paragraph is not interrupted by an item with nothing in it, nor by a numbered one that
      // does not start at 1, unless a list of its kind is open: the line is text.
      if (above && open.length === depth && !(ordered ? numbers : bullets) && (hollow || (ordered && !(size === 2 && code === 49)))) break;
      const itemIndent = indent + size + (gap > CODE_INDENT || hollow ? 1 : gap);
      open.push({ kind: 'item', indent: itemIndent, hollow, ordered });
      base += itemIndent;
      pos = at + size;
      column = after;
      while (column < base && pos < reached.at) column = columnAfter(line.charCodeAt(pos++), column);
    }

    if (!lazy && at < line.length) {
      const length = fenceLength(line, at);
      if (length > 0 && indent < CODE_INDENT) {
        // A line that goes on with a backtick after a fence of backticks is text with code in it.
        if (line.charCodeAt(at) !== 96 || line.indexOf('`', at + length) < 0) {
          fence = line.slice(at, at + length);
          fenceDepth = open.length;
          // Inside a block, the code also ends where the block does.
          if (reading && (open.length > 0 || indent > 0)) reading.nested = true;
        }
      } else if (reading && indent >= CODE_INDENT && (length > 0 || (line.charCodeAt(at) === 91 && noteMarkerLength(line.slice(at)) > 0))) {
        // Written this far in, it is no note and no fence here; inside an item of a list it would be.
        reading.nested = true;
      }
    }

    // The next line may go on with this one when it holds text: further in than code starts, only
    // when it goes on with text itself.
    paragraph = lazy || (at < line.length && fence === '' && (indent >= CODE_INDENT ? above : !endsBlock(line, at)));

    if (note) {
      if (note.text === '') {
        waiting = note;
        waitingDepth = open.length;
        if (reading) reading.nested = true;
      } else {
        yield note;
      }
    }
    if (fence !== '' || !line.includes('[^')) continue;
    // What is written as code is not a reference.
    const prose = line.includes('`') ? line.replace(CODE_SPAN, (span) => ' '.repeat(span.length)) : line;
    for (let found = prose.indexOf('[^', note ? note.to - start : 0); found >= 0; found = prose.indexOf('[^', found + 2)) {
      const end = noteReferenceEnd(prose, found);
      if (end < 0) continue;
      yield { note: false, label: normalizeNoteLabel(prose.slice(found + 2, end - 1)), from: start + found, to: start + end, text: '', lineEnd: start + line.length };
      found = end - 2;
    }
  }
  if (waiting) yield waiting;
}

/**
 * The lists of notes whose reading depended on how the lines of the document are nested (see
 * `Reading`): any edit may change them, not only one to a line with a footnote in it.
 */
const nestedReadings = new WeakSet<Footnotes>();

/** The notes of a document: those written somewhere and referred to somewhere, numbered in the order of the first reference to each. */
export function scanFootnotes(lines: Iterable<string>): Map<string, Footnote> {
  const texts = new Map<string, string>();
  /** The labels referred to: a set keeps the order in which they were first met. */
  const referred = new Set<string>();
  const reading: Reading = { nested: false };
  for (const found of occurrences(lines, reading)) {
    if (!found.note) referred.add(found.label);
    // The first note of a label is the one that counts.
    else if (!texts.has(found.label)) texts.set(found.label, found.text);
  }
  const notes = new Map<string, Footnote>();
  for (const label of referred) {
    const text = texts.get(label);
    if (text !== undefined) notes.set(label, { number: notes.size + 1, text });
  }
  // A document without a note and without a reference has none to gain from an edit elsewhere.
  if (reading.nested && (texts.size > 0 || referred.size > 0)) nestedReadings.add(notes);
  return notes;
}

/** Every note written in the document, in order, with how it begins. Of two notes with one label, the first. */
export function writtenNotes(lines: Iterable<string>): { label: string; text: string }[] {
  const notes = new Map<string, string>();
  for (const found of occurrences(lines)) {
    if (found.note && !notes.has(found.label)) notes.set(found.label, found.text);
  }
  return [...notes].map(([label, text]) => ({ label, text }));
}

/** A label for a new note: the smallest number that no note and no reference of the document has. */
export function freeNoteLabel(lines: Iterable<string>): string {
  const taken = new Set<string>();
  for (const found of occurrences(lines)) taken.add(found.label);
  let number = 1;
  while (taken.has(String(number))) number += 1;
  return String(number);
}

/**
 * Where a click on a footnote leads: the start of the text of the note or, with `back`, the end
 * of the first reference to it. -1 when the document has no such place.
 */
export function findFootnote(lines: Iterable<string>, label: string, back: boolean): number {
  for (const found of occurrences(lines)) {
    if (found.label === label && found.note !== back) return found.to;
  }
  return -1;
}

/** A footnote the cursor is on: its label, whether the cursor is in the note or on a reference to it, and where that reference ends. */
export interface FootnotePlace {
  label: string;
  note: boolean;
  to: number;
}

/**
 * The footnote `position` is on, as the text of the document tells: a reference when it is on
 * one (also one written inside a note) and otherwise the note whose first line it is on. Null
 * when it is on neither; `noteAround` tells of the lines of a note that follow the first.
 */
export function footnoteAt(lines: Iterable<string>, position: number): FootnotePlace | null {
  let around: FootnotePlace | null = null;
  for (const found of occurrences(lines)) {
    if (found.from > position) break;
    if (!found.note && position <= found.to) return { label: found.label, note: false, to: found.to };
    if (found.note && position <= found.lineEnd) around = { label: found.label, note: true, to: found.to };
  }
  return around;
}

/**
 * The note `position` is in, as the parser read the document: any of its lines, the ones that
 * go on with its first paragraph and the blocks written below it included. Null when the
 * position is in no note.
 */
export function noteAround(tree: Tree, position: number, slice: (from: number, to: number) => string): FootnotePlace | null {
  // The start of a note is in it, and so is the end of its last line.
  for (const side of [1, -1] as const) {
    for (let node: SyntaxNode | null = tree.resolveInner(position, side); node; node = node.parent) {
      if (node.name !== 'FootnoteDefinition') continue;
      const label = node.getChild('FootnoteLabel');
      if (label) return { label: normalizeNoteLabel(slice(label.from + 2, label.to - 2)), note: true, to: label.to };
    }
  }
  return null;
}

/** True when lines `from`..`to` of a document could add, remove or change a note or a reference. */
function mayMatter(doc: Text, from: number, to: number): boolean {
  const last = doc.lineAt(to).number;
  for (let number = doc.lineAt(from).number; number <= last; number++) {
    const { text } = doc.line(number);
    // A fence wherever it is in the line: it may be in a quote or in an item of a list.
    if (text.includes('[^') || text.includes('```') || text.includes('~~~')) return true;
  }
  return false;
}

function same(a: Footnotes, b: Footnotes): boolean {
  if (a.size !== b.size) return false;
  for (const [label, note] of a) {
    const other = b.get(label);
    if (!other || other.number !== note.number || other.text !== note.text) return false;
  }
  return true;
}

/**
 * The notes of the document. Like the link definitions, they are read when the document opens
 * and again only when an edit touches a line that could hold a note or a reference (or the fence
 * of a code block): ordinary typing costs nothing. The exception is a document whose notes
 * depend on how its lines are nested, which is read again at every edit.
 */
export const footnoteField = StateField.define<Footnotes>({
  create: (state) => scanFootnotes(state.doc.iterLines()),
  update(value, transaction) {
    if (!transaction.docChanged) return value;
    let relevant = nestedReadings.has(value);
    if (!relevant) {
      transaction.changes.iterChangedRanges((fromA, toA, fromB, toB) => {
        relevant ||= mayMatter(transaction.startState.doc, fromA, toA) || mayMatter(transaction.state.doc, fromB, toB);
      });
    }
    if (!relevant) return value;
    const next = scanFootnotes(transaction.state.doc.iterLines());
    return same(value, next) && nestedReadings.has(value) === nestedReadings.has(next) ? value : next;
  },
});
