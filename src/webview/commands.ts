// Editing commands: they only write ordinary Markdown into the document.
import { syntaxTree } from '@codemirror/language';
import { EditorSelection, type ChangeSpec, type EditorState, type Line } from '@codemirror/state';
import type { Command, EditorView } from '@codemirror/view';
import type { SyntaxNode } from '@lezer/common';
import { linkDestination, markdownLink } from '../shared/markdownWrite';
import { freeNoteLabel } from './livePreview/footnotes';

const LIST_PREFIX = /^(\s*)(?:([-*+])|(\d+)([.)]))(\s+)(\[[ xX]\]\s+)?/;
const QUOTE_PREFIX = /^(\s{0,3})>\s?/;
const HEADING_PREFIX = /^(\s{0,3})#{1,6}(?:\s+|$)/;

function isBlank(line: Line): boolean {
  return line.text.trim() === '';
}

/** The lines touched by the selection, each once, in document order. */
function selectedLines(state: EditorState): Line[] {
  const lines: Line[] = [];
  let last = 0;
  for (const range of state.selection.ranges) {
    const first = state.doc.lineAt(range.from).number;
    const final = state.doc.lineAt(range.to).number;
    for (let number = Math.max(first, last + 1); number <= final; number++) lines.push(state.doc.line(number));
    last = Math.max(last, final);
  }
  return lines;
}

function apply(view: EditorView, changes: ChangeSpec[], userEvent = 'input'): boolean {
  if (changes.length === 0) return true;
  const set = view.state.changes(changes);
  view.dispatch({ changes: set, selection: view.state.selection.map(set, 1), userEvent, scrollIntoView: true });
  return true;
}

// ---------------------------------------------------------------------------------------------
// Inline formatting

function enclosing(state: EditorState, from: number, to: number, name: string): SyntaxNode | null {
  const tree = syntaxTree(state);
  for (const side of [1, -1] as const) {
    for (let node: SyntaxNode | null = tree.resolveInner(from, side); node; node = node.parent) {
      if (node.name === name && node.from <= from && node.to >= to) return node;
    }
  }
  return null;
}

/** Wraps the selection in `mark`, or removes the marks when it already is of kind `name`. */
function toggleInline(mark: string, name: string, markName: string): Command {
  return (view) => {
    const { state } = view;
    if (state.readOnly) return false;
    const transaction = state.changeByRange((range) => {
      const wrapped = enclosing(state, range.from, range.to, name);
      const marks = wrapped?.getChildren(markName) ?? [];
      const open = marks[0];
      const close = marks[marks.length - 1];
      if (wrapped && open && close && open !== close) {
        const changes = state.changes([
          { from: open.from, to: open.to },
          { from: close.from, to: close.to },
        ]);
        return { changes, range: range.map(changes) };
      }
      if (range.empty) {
        // Right between an empty pair of marks: the command was just given, take the pair back.
        const length = mark.length;
        const start = range.from - length;
        const end = range.from + length;
        const char = mark.charAt(0);
        if (
          start >= 0 &&
          state.sliceDoc(start, end) === mark + mark &&
          (start === 0 || state.sliceDoc(start - 1, start) !== char) &&
          state.sliceDoc(end, end + 1) !== char
        ) {
          return { changes: { from: start, to: end }, range: EditorSelection.cursor(start) };
        }
        return {
          changes: { from: range.from, insert: mark + mark },
          range: EditorSelection.cursor(range.from + length),
        };
      }
      // Emphasis cannot start or end with white space: keep it outside the marks.
      const selected = state.sliceDoc(range.from, range.to);
      const from = range.from + (selected.length - selected.trimStart().length);
      const to = range.to - (selected.length - selected.trimEnd().length);
      if (from >= to) return { range };
      return {
        changes: [
          { from, insert: mark },
          { from: to, insert: mark },
        ],
        range: EditorSelection.range(from + mark.length, to + mark.length),
      };
    });
    view.dispatch(state.update(transaction, { userEvent: 'input', scrollIntoView: true }));
    return true;
  };
}

export const toggleBold = toggleInline('**', 'StrongEmphasis', 'EmphasisMark');
export const toggleItalic = toggleInline('*', 'Emphasis', 'EmphasisMark');
export const toggleStrikethrough = toggleInline('~~', 'Strikethrough', 'StrikethroughMark');
export const toggleInlineCode = toggleInline('`', 'InlineCode', 'CodeMark');

export const insertLink: Command = (view) => {
  const { state } = view;
  if (state.readOnly) return false;
  const transaction = state.changeByRange((range) => {
    const label = state.sliceDoc(range.from, range.to);
    return {
      changes: { from: range.from, to: range.to, insert: `[${label}]()` },
      // With a label the cursor waits for the address; without one it waits for the label.
      range: EditorSelection.cursor(label ? range.from + label.length + 3 : range.from + 1),
    };
  });
  view.dispatch(state.update(transaction, { userEvent: 'input', scrollIntoView: true }));
  return true;
};

/**
 * Writes a link to `target`. Text selected on one line becomes the text of the link, as it is
 * (it is Markdown already); without such a selection the link shows `text`.
 */
export function insertLinkTo(view: EditorView, target: string, text: string): boolean {
  const { state } = view;
  if (state.readOnly) return false;
  const { main } = state.selection;
  const selected = state.sliceDoc(main.from, main.to);
  const usable = selected.trim() !== '' && !selected.includes('\n');
  const insert = usable ? `[${selected}](${linkDestination(target)})` : markdownLink(text, target);
  // A selection that cannot be the text of a link is kept: the link goes after it.
  const from = usable ? main.from : main.to;
  view.dispatch({
    changes: { from, to: main.to, insert },
    selection: { anchor: from + insert.length },
    userEvent: 'input',
    scrollIntoView: true,
  });
  return true;
}

/**
 * Writes `text` (a link, an image) at the cursor, after the selection when there is one. A space
 * is added on the side where it would otherwise touch a word, so that what is dropped at the
 * edge of a word does not become part of it.
 */
export function insertText(view: EditorView, text: string): boolean {
  const { state } = view;
  if (state.readOnly) return false;
  const at = state.selection.main.to;
  const line = state.doc.lineAt(at);
  const before = line.text.slice(0, at - line.from);
  const after = line.text.slice(at - line.from);
  const lead = /[^\s([{<"'“‘]$/u.test(before) ? ' ' : '';
  const trail = /^[\p{L}\p{N}[!<(*_`]/u.test(after) ? ' ' : '';
  view.dispatch({
    changes: { from: at, insert: lead + text + trail },
    selection: { anchor: at + lead.length + text.length },
    userEvent: 'input',
    scrollIntoView: true,
  });
  return true;
}

// ---------------------------------------------------------------------------------------------
// Line formatting

/** Level 0 turns the lines back into paragraphs. */
export function setHeading(level: number): Command {
  return (view) => {
    if (view.state.readOnly) return false;
    const marks = level > 0 ? `${'#'.repeat(Math.min(6, level))} ` : '';
    const changes: ChangeSpec[] = [];
    for (const line of selectedLines(view.state)) {
      if (isBlank(line) && marks === '') continue;
      const existing = HEADING_PREFIX.exec(line.text);
      const indent = existing ? existing[1]!.length : 0;
      changes.push({ from: line.from + indent, to: line.from + (existing ? existing[0].length : 0), insert: marks });
    }
    return apply(view, changes);
  };
}

type ListKind = 'bullet' | 'numbered' | 'task';

function kindOf(match: RegExpExecArray): ListKind {
  return match[6] ? 'task' : match[3] ? 'numbered' : 'bullet';
}

/** Turns the selected lines into list items of `kind`, or back into paragraphs when they all are. */
function toggleList(kind: ListKind): Command {
  return (view) => {
    if (view.state.readOnly) return false;
    const lines = selectedLines(view.state).filter((line) => !isBlank(line));
    const targets = lines.length > 0 ? lines : [view.state.doc.lineAt(view.state.selection.main.head)];
    const matches = targets.map((line) => LIST_PREFIX.exec(line.text));
    const allOfKind = matches.every((match) => match !== null && kindOf(match) === kind);
    const changes: ChangeSpec[] = [];
    targets.forEach((line, index) => {
      const match = matches[index] ?? null;
      const indent = match ? match[1]!.length : (/^\s*/.exec(line.text)?.[0].length ?? 0);
      const end = match ? match[0].length : indent;
      let marker = '';
      if (!allOfKind) {
        if (kind === 'numbered') marker = `${index + 1}. `;
        else if (kind === 'task') marker = `- ${match?.[6] ? match[6].trimEnd() : '[ ]'} `;
        else marker = '- ';
      }
      changes.push({ from: line.from + indent, to: line.from + end, insert: marker });
    });
    return apply(view, changes);
  };
}

export const toggleBulletList = toggleList('bullet');
export const toggleNumberedList = toggleList('numbered');
export const toggleTaskList = toggleList('task');

export const toggleBlockquote: Command = (view) => {
  if (view.state.readOnly) return false;
  const lines = selectedLines(view.state);
  const quoted = lines.filter((line) => !isBlank(line)).every((line) => QUOTE_PREFIX.test(line.text));
  const changes: ChangeSpec[] = [];
  for (const line of lines) {
    const match = QUOTE_PREFIX.exec(line.text);
    if (quoted && lines.some((other) => !isBlank(other))) {
      if (match) changes.push({ from: line.from + match[1]!.length, to: line.from + match[0].length });
    } else {
      changes.push({ from: line.from, insert: '> ' });
    }
  }
  return apply(view, changes);
};

/** Puts the selected lines inside a fenced code block; on an empty line, starts an empty block. */
export const insertCodeBlock: Command = (view) => {
  const { state } = view;
  if (state.readOnly) return false;
  const { main } = state.selection;
  const first = state.doc.lineAt(main.from);
  const last = state.doc.lineAt(main.to);
  view.dispatch({
    changes: [
      { from: first.from, insert: '```\n' },
      { from: last.to, insert: '\n```' },
    ],
    // After the opening fence, where the language is written.
    selection: { anchor: first.from + 3 },
    userEvent: 'input',
    scrollIntoView: true,
  });
  return true;
};

/**
 * Starts a footnote: a reference to it is written over `range` (by default at the cursor, after
 * what is selected) and the note itself at the end of the document, where the cursor goes for
 * its text to be typed. Without a label the note gets the first number that is free.
 */
export function insertFootnote(view: EditorView, label?: string, range?: { from: number; to: number }): boolean {
  const { state } = view;
  if (state.readOnly) return false;
  const { main } = state.selection;
  const from = range?.from ?? main.to;
  const to = range?.to ?? main.to;
  const name = label ?? freeNoteLabel(state.doc.iterLines());
  const reference = `[^${name}]`;
  const end = state.doc.length;
  // An empty line stands between the note and what comes before it, which may be the reference itself.
  const last = state.doc.line(state.doc.lines);
  const separator = to === end || last.length > 0 ? '\n\n' : state.doc.lines > 1 && state.doc.line(state.doc.lines - 1).length > 0 ? '\n' : '';
  const note = `${separator}[^${name}]: `;
  view.dispatch({
    changes: [
      { from, to, insert: reference },
      { from: end, insert: note },
    ],
    selection: { anchor: end - (to - from) + reference.length + note.length },
    userEvent: 'input',
    scrollIntoView: true,
  });
  return true;
}

/**
 * What a line starts with when it is in a quote or in an item of a list: the marks of the
 * quotes, the markers of the items, the box of a task and the white space around them.
 */
const NESTED_LEAD = /^(?:[ \t]*(?:>[ \t]?|(?:[-*+]|\d{1,9}[.)])[ \t]+(?:\[[ xX]\][ \t]+)?))*[ \t]*/;
/** In such a lead, what the lines below do not repeat: the marker of an item, which they are set in by, and the box of a task. */
const ITEM_MARKER = /((?:[-*+]|\d{1,9}[.)])[ \t]+)(?:\[[ xX]\][ \t]+)?/g;

/** A line that holds nothing but what puts it in a quote or in an item of a list. */
export interface LineLead {
  /** What the line holds, as it is written. */
  text: string;
  /** What the lines below start with to go on in the same quotes and items: the marks of the quotes, and spaces under the markers of the items. */
  next: string;
  /** True when the line is the first of an item: it ends with the marker of one. */
  item: boolean;
}

/** How many columns a stretch of text takes: a tab reaches the next multiple of four. */
function columnsOf(text: string): number {
  let columns = 0;
  for (const char of text) columns = char === '\t' ? columns + 4 - (columns % 4) : columns + 1;
  return columns;
}

/** True when a line that holds nothing but white space is, by how far in it is, part of an item of the list above it. */
function continuesItem(state: EditorState, line: Line): boolean {
  const indent = columnsOf(line.text);
  let number = line.number - 1;
  while (number >= 1 && isBlank(state.doc.line(number))) number -= 1;
  if (number < 1) return false;
  let inItem = false;
  for (let node: SyntaxNode | null = syntaxTree(state).resolveInner(state.doc.line(number).to, -1); node; node = node.parent) {
    // In a quote every line has its mark: a line of white space is not part of it, nor of an item written in it.
    if (node.name === 'Blockquote') return false;
    const mark = node.name === 'ListItem' ? node.getChild('ListMark') : null;
    if (!mark || inItem) continue;
    // The text of the item starts after its marker and the spaces that follow it, up to four.
    const first = state.doc.lineAt(mark.from);
    const gap = columnsOf(/^[ \t]*/.exec(first.text.slice(mark.to - first.from))![0]);
    inItem = indent >= columnsOf(first.text.slice(0, mark.to - first.from)) + (gap >= 1 && gap <= 4 ? gap : 1);
  }
  return inItem;
}

/**
 * The lead of a line that holds nothing else: the marks of the quotes and of the list items it is
 * in or, with none, the white space that sets it in an item of the list above. Null for any
 * other line.
 */
export function leadOf(state: EditorState, line: Line): LineLead | null {
  const text = NESTED_LEAD.exec(line.text)![0];
  if (text === '' || text.length !== line.text.length) return null;
  const marks = text.trimEnd();
  if (marks === '') return continuesItem(state, line) ? { text, next: text, item: false } : null;
  return { text, next: text.replace(ITEM_MARKER, (_whole, marker: string) => ' '.repeat(marker.length)), item: !marks.endsWith('>') };
}

type BlockCursor = 'firstLineEnd' | 'firstContentLine' | 'after';

/**
 * Inserts a block in the quote or the list item the line of the cursor is in: its first line after
 * the marks of that line, and each of the others after what keeps a line in the same quote and
 * item. Returns the position of the line the block starts on.
 */
function insertNested(view: EditorView, line: Line, lead: LineLead, block: string, cursor: BlockCursor): number {
  const { state } = view;
  const bare = lead.next.trimEnd();
  /** True for a line with nothing in it, as the quote or the item has it: empty, or its marks alone. */
  const empty = (other: Line): boolean => other.text.trim() === '' || other.text.trimEnd() === bare;
  const previous = line.number > 1 ? state.doc.line(line.number - 1) : null;
  const following = line.number < state.doc.lines ? state.doc.line(line.number + 1) : null;
  const lines = block.split('\n');
  const cursorLine = cursor === 'firstLineEnd' ? 0 : cursor === 'firstContentLine' && lines.length > 1 ? 1 : lines.length - 1;
  // An empty line holds no more than the marks, unless it is where the typing goes on: what is
  // typed there is then in the quote or the item. That is the last line, or the one below the first.
  const typedLine = cursor === 'after' ? lines.length - 1 : 1;
  const written = lines.map((text, index) => (index === 0 ? text : text === '' && index !== typedLine ? bare : lead.next + text));
  let from = line.from + lead.text.length;
  let before = '';
  if (previous && !empty(previous) && previous.text.startsWith(bare)) {
    // Text right above, in the same quote or item: the line is left empty, and the block goes below it.
    from = line.from;
    before = `${bare}\n${lead.next}`;
  }
  const after = following && !empty(following) && !block.endsWith('\n') ? `\n${bare}` : '';
  const start = from + before.length;
  const upTo = (index: number): number => written.slice(0, index).reduce((length, text) => length + text.length + 1, 0);
  const anchor =
    cursorLine === 0 ? start + written[0]!.length : cursor === 'firstContentLine' ? start + upTo(1) + lead.next.length : start + written.join('\n').length;
  view.dispatch({
    changes: { from, to: line.to, insert: before + written.join('\n') + after },
    selection: { anchor },
    userEvent: 'input',
    scrollIntoView: true,
  });
  return start - (before === '' ? lead.text.length : lead.next.length);
}

/**
 * Inserts a block (a table, a diagram) on lines of its own, separated from the text around it by
 * empty lines. On a line that holds nothing but what puts it in a quote or sets it in a list
 * item, the block is written inside that quote or item, unless `nested` says otherwise. Not on
 * the line of the marker of an item: a block that starts there has no lead its other lines
 * repeat, and one written below a marker left alone ends at its first empty line, as the parser
 * reads it. Returns the position of the line the block starts on.
 */
export function insertBlock(view: EditorView, block: string, cursor: BlockCursor, nested = true): number {
  const { state } = view;
  const line = state.doc.lineAt(state.selection.main.head);
  const lead = nested ? leadOf(state, line) : null;
  if (lead && !lead.item) return insertNested(view, line, lead, block, cursor);
  const empty = isBlank(line);
  const previous = line.number > 1 ? state.doc.line(line.number - 1) : null;
  const next = line.number < state.doc.lines ? state.doc.line(line.number + 1) : null;
  const before = empty ? (previous && !isBlank(previous) ? '\n' : '') : '\n\n';
  const after = next ? (isBlank(next) ? '' : '\n') : '\n';
  const from = empty ? line.from : line.to;
  const start = from + before.length;
  const firstLineEnd = block.indexOf('\n');
  const anchor =
    cursor === 'firstLineEnd'
      ? start + (firstLineEnd >= 0 ? firstLineEnd : block.length)
      : cursor === 'firstContentLine' && firstLineEnd >= 0
        ? start + firstLineEnd + 1
        : start + block.length;
  view.dispatch({
    changes: { from, to: line.to, insert: before + block + after },
    selection: { anchor },
    userEvent: 'input',
    scrollIntoView: true,
  });
  return start;
}

// ---------------------------------------------------------------------------------------------
// List nesting

function listItemOnLine(state: EditorState, line: Line): SyntaxNode | null {
  const indent = /^\s*/.exec(line.text)?.[0].length ?? 0;
  for (let node: SyntaxNode | null = syntaxTree(state).resolveInner(line.from + indent, 1); node; node = node.parent) {
    if (node.name === 'ListItem' && state.doc.lineAt(node.from).number === line.number) return node;
  }
  return null;
}

function markColumn(state: EditorState, item: SyntaxNode): { column: number; width: number } | null {
  const mark = item.getChild('ListMark');
  if (!mark) return null;
  return { column: mark.from - state.doc.lineAt(mark.from).from, width: mark.to - mark.from };
}

function shiftItem(view: EditorView, item: SyntaxNode, delta: number): boolean {
  const { state } = view;
  const changes: ChangeSpec[] = [];
  const first = state.doc.lineAt(item.from).number;
  const last = state.doc.lineAt(item.to).number;
  for (let number = first; number <= last; number++) {
    const line = state.doc.line(number);
    if (isBlank(line)) continue;
    if (delta > 0) {
      changes.push({ from: line.from, insert: ' '.repeat(delta) });
    } else {
      const spaces = /^ */.exec(line.text)?.[0].length ?? 0;
      const remove = Math.min(spaces, -delta);
      if (remove > 0) changes.push({ from: line.from, to: line.from + remove });
    }
  }
  return apply(view, changes, delta > 0 ? 'input.indent' : 'delete.dedent');
}

/** Tab on a list item nests it under the item above, aligned with that item's text. */
export const indentListItem: Command = (view) => {
  const { state } = view;
  if (state.readOnly) return false;
  const item = listItemOnLine(state, state.doc.lineAt(state.selection.main.head));
  if (!item) return false;
  const above = item.prevSibling;
  const own = markColumn(state, item);
  const other = above && above.name === 'ListItem' ? markColumn(state, above) : null;
  if (!own || !other) return true; // the first item of a list has nothing to nest under
  return shiftItem(view, item, other.column + other.width + 1 - own.column);
};

/** Shift+Tab moves a nested item back to the level of its parent item. */
export const outdentListItem: Command = (view) => {
  const { state } = view;
  if (state.readOnly) return false;
  const item = listItemOnLine(state, state.doc.lineAt(state.selection.main.head));
  if (!item) return false;
  const parent = item.parent?.parent;
  const own = markColumn(state, item);
  const outer = parent && parent.name === 'ListItem' ? markColumn(state, parent) : null;
  if (!own || !outer) return true;
  return shiftItem(view, item, outer.column - own.column);
};
