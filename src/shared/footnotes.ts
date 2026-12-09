// Footnotes as GitHub writes them: "[^label]" in the text refers to a note, and a paragraph that
// starts with "[^label]:" is the note. Both are told to the Markdown parser here, so that neither
// is taken for a link or for the definition of one. The same rules read a line of plain text, for
// what has to be known about the whole document without waiting for the parser.

import type { BlockContext, Line, MarkdownConfig } from '@lezer/markdown';

/** A label has no white space and no brackets. */
const MARKER = /^\[\^[^\s[\]]+\]:/;
const REFERENCE = /^\[\^[^\s[\]]+\]/;
/** "(address)" or "(address "title")" right after a bracket: what makes the bracket a link. */
const LINK_TAIL = /^\((?:<[^<>\n]*>|[^\s()]*)(?:[ \t]+(?:"[^"\n]*"|'[^'\n]*'|\([^()\n]*\)))?[ \t]*\)/;
/** Longest stretch of text looked at for one reference. */
const MAX_REFERENCE = 200;

/** Length of the "[^label]:" a note starts with, or 0 when `text` does not start with one. */
export function noteMarkerLength(text: string): number {
  return MARKER.exec(text)?.[0].length ?? 0;
}

/**
 * Where the reference to a note that starts at `from` ends, or -1 when there is none there.
 * "[^x](address)" and "[^x][label]" are links whose text happens to start with "^", as they
 * were before footnotes existed.
 */
export function noteReferenceEnd(text: string, from: number): number {
  const match = REFERENCE.exec(text.slice(from, from + MAX_REFERENCE));
  if (!match) return -1;
  const end = from + match[0].length;
  const next = text.charCodeAt(end);
  if (next === 40 /* ( */ && LINK_TAIL.test(text.slice(end, end + MAX_REFERENCE))) return -1;
  if (next === 91 /* [ */ && text.charCodeAt(end + 1) !== 94 /* ^ */) return -1;
  return end;
}

/** A label as notes compare it: the case of its letters does not matter. */
export function normalizeNoteLabel(label: string): string {
  return label.toLowerCase();
}

/** How far the lines that follow the first one of a note are indented to belong to it, as on GitHub. */
export const NOTE_INDENT = 4;

/** True when the block being read is inside a note: a note is not written inside another. */
function insideNote(cx: BlockContext): boolean {
  for (let depth = cx.depth - 1; depth >= 0; depth--) {
    if (cx.parentType(depth).name === 'FootnoteDefinition') return true;
  }
  return false;
}

/**
 * The start of a note: "[^label]:" where a paragraph could start. The note is a block that holds
 * blocks: what follows its label on the line is its first paragraph, and the lines after it that
 * are indented by four columns are more of it (see `continuesNote`).
 */
function startNote(cx: BlockContext, line: Line): boolean | null {
  // Four columns in, the line is code, or goes on with the paragraph above it.
  if (line.next !== 91 /* [ */ || line.indent >= line.baseIndent + NOTE_INDENT) return false;
  const marker = noteMarkerLength(line.text.slice(line.pos));
  if (marker === 0 || insideNote(cx)) return false;
  const from = cx.lineStart + line.pos;
  cx.startComposite('FootnoteDefinition', line.pos);
  cx.addElement(cx.elt('FootnoteLabel', from, from + marker));
  // The space after the colon goes with the label: the text of the note starts after it.
  const after = line.pos + marker;
  line.moveBase(after + (line.text.charCodeAt(after) === 32 ? 1 : 0));
  return null;
}

/**
 * The line each reader last found to be part of a note, by where it starts. While a paragraph
 * is open, the parser asks whether a line ends it before it lets go of the blocks the line is
 * not part of: for a note, the answer is kept here from the moment the line was looked at.
 */
const noteLines = new WeakMap<Line, number>();

/** True when a line that comes after the first one of a note is part of it: an empty one, or one indented by four columns. */
function continuesNote(cx: BlockContext, line: Line): boolean {
  if (line.next > -1 && line.indent < line.baseIndent + NOTE_INDENT) return false;
  line.moveBaseColumn(line.baseIndent + NOTE_INDENT);
  noteLines.set(line, cx.lineStart);
  return true;
}

/**
 * The syntax of footnotes, for the Markdown parser. A note is a `FootnoteDefinition` that opens
 * with a `FootnoteLabel` ("[^label]:") and holds the blocks of the note, the first of which is
 * usually a paragraph on the line of the label; a `FootnoteReference` is "[^label]" in the text.
 */
export const footnoteSyntax: MarkdownConfig = {
  defineNodes: [{ name: 'FootnoteDefinition', block: true, composite: continuesNote }, 'FootnoteLabel', 'FootnoteReference'],
  parseBlock: [
    {
      name: 'FootnoteDefinition',
      parse: startNote,
      // A note starts on a line of its own, even right below other text or below another note;
      // not on a line that is part of a note, where its mark is text.
      endLeaf: (cx, line) => line.next === 91 /* [ */ && noteMarkerLength(line.text.slice(line.pos)) > 0 && noteLines.get(line) !== cx.lineStart,
      before: 'LinkReference',
    },
  ],
  parseInline: [
    {
      name: 'FootnoteReference',
      parse(cx, next, pos) {
        if (next !== 91 /* [ */ || cx.char(pos + 1) !== 94 /* ^ */) return -1;
        const end = noteReferenceEnd(cx.slice(pos, Math.min(cx.end, pos + 2 * MAX_REFERENCE)), 0);
        return end < 0 ? -1 : cx.addElement(cx.elt('FootnoteReference', pos, pos + end));
      },
      before: 'Link',
    },
  ],
};
