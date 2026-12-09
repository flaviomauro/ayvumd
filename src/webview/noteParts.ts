// The footnotes of a document as a page that is read shows them: gathered at its end, in the
// order of their numbers, and not where each one is written. Here: which notes those are, the
// lines each of them is written on (which are then not shown), and what a note holds, as a small
// tree of plain objects from which the page builds elements one by one (see widgets/html.ts).
// The text of the document is only ever read: nothing of it is given to an HTML parser.
// No dependency on the DOM or on the editor view.
import type { Text } from '@codemirror/state';
import type { SyntaxNode, Tree } from '@lezer/common';
import { normalizeNoteLabel } from '../shared/footnotes';
import type { HtmlPart } from './htmlSubset';
import { renderNode, type InlineNode, type ListNode } from './inlineRender';
import type { Footnotes } from './livePreview/footnotes';
import type { References } from './livePreview/references';

/** A note that is shown at the end of the document. */
export interface GatheredNote {
  /** The number the text refers to it by. */
  number: number;
  /** Its label, as notes compare it. */
  label: string;
  /** Where it is written: from the start of its label to the end of its last block. */
  from: number;
  to: number;
}

/** What may hold a note: the document, a quote and the items of a list. A note holds no other. */
const HOLDERS: ReadonlySet<string> = new Set(['Document', 'Blockquote', 'BulletList', 'OrderedList', 'ListItem']);

/**
 * The notes of a document that go to its end: of each label the text refers to, the first note
 * written, in the order of their numbers. A note nothing refers to, and a second note of a
 * label, are no footnotes of the text and stay where they are. Only as much of the document as
 * was read (`tree`) is looked at, and of that only what may hold a note.
 */
export function gatheredNotes(tree: Tree, slice: (from: number, to: number) => string, footnotes: Footnotes): GatheredNote[] {
  if (footnotes.size === 0) return [];
  const found = new Map<string, GatheredNote>();
  tree.iterate({
    enter(node) {
      if (node.name !== 'FootnoteDefinition') return HOLDERS.has(node.name);
      const mark = node.node.getChild('FootnoteLabel');
      if (mark) {
        const label = normalizeNoteLabel(slice(mark.from + 2, mark.to - 2));
        const note = footnotes.get(label);
        if (note && !found.has(label)) found.set(label, { number: note.number, label, from: node.from, to: node.to });
      }
      return false;
    },
  });
  return [...found.values()].sort((one, other) => one.number - other.number);
}

/** A line with nothing on it but the marks of the quotes it is in. */
const EMPTY_LINE = /^[ \t>]*$/;

/**
 * The lines the notes are written on, whole, in the order of the document: what is not shown
 * where a note is shown at the end. The empty line after a note goes too when what is left
 * above the note is an empty line, or nothing: no gap twice as tall is left where notes were,
 * and no two paragraphs are brought together.
 */
export function noteLines(doc: Text, notes: readonly { from: number; to: number }[]): { from: number; to: number }[] {
  const ranges: { from: number; to: number }[] = [];
  /** The last line taken so far, and whether what is left above the lines taken with it is a gap. */
  let hiddenTo = 0;
  let gapAbove = true;
  for (const note of [...notes].sort((one, other) => one.from - other.from)) {
    const first = doc.lineAt(note.from);
    let last = doc.lineAt(Math.max(note.from, note.to));
    // Inside a quote a note is read with the empty line that follows it: that line is not its text.
    while (last.number > first.number && EMPTY_LINE.test(last.text)) last = doc.line(last.number - 1);
    // A note right below the lines of another has above it what that one has.
    const gap: boolean = first.number === hiddenTo + 1 ? gapAbove : EMPTY_LINE.test(doc.line(first.number - 1).text);
    if (gap && last.number < doc.lines && EMPTY_LINE.test(doc.line(last.number + 1).text)) last = doc.line(last.number + 1);
    ranges.push({ from: first.from, to: last.to });
    hiddenTo = last.number;
    gapAbove = gap;
  }
  return ranges;
}

/** A box of a task list, empty and ticked. Written by their numbers: this file holds only plain characters. */
const BOX = String.fromCodePoint(0x2610);
const TICKED_BOX = String.fromCodePoint(0x2611);

/** How deep blocks are followed inside other blocks; what is deeper is shown as it is written. */
export const MAX_NOTE_DEPTH = 32;

interface Reading {
  source: string;
  references: References;
  footnotes: Footnotes;
}

/** Text shown as it is written, line by line: what a note holds that is not drawn inside one. */
function asWritten(text: string): HtmlPart[] {
  // Without what the quotes and the items around the note put before each of its lines.
  const lines = text.split('\n').map((line, index) => (index === 0 ? line : line.replace(/^[ \t>]*/, '')));
  const shown = lines.join('\n').trim();
  return shown === '' ? [] : [{ tag: 'pre', children: [shown] }];
}

/** A stretch of the text without the spaces at its two ends: the ones between a mark and what it marks. */
function withoutSpaces(source: string, from: number, to: number): [number, number] {
  let start = from;
  let end = Math.max(from, to);
  while (start < end && (source[start] === ' ' || source[start] === '\t')) start += 1;
  while (end > start && (source[end - 1] === ' ' || source[end - 1] === '\t')) end -= 1;
  return [start, end];
}

function heading(node: SyntaxNode, level: number, reading: Reading): HtmlPart {
  const marks = node.getChildren('HeaderMark');
  const setext = node.name.startsWith('Setext');
  const after = setext ? node.from : (marks[0]?.to ?? node.from);
  // The line under a heading starts, inside a quote, with the mark of the quote: the text ends on the line before.
  const under = setext && marks[0] ? reading.source.lastIndexOf('\n', marks[0].from) : -1;
  const before = setext ? (under < 0 ? (marks[0]?.from ?? node.to) : under) : marks.length > 1 ? marks[marks.length - 1]!.from : node.to;
  const [from, to] = withoutSpaces(reading.source, after, before);
  const children = renderNode(node, reading.source, reading.references, reading.footnotes, from, to);
  return { tag: `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6', align: '', children };
}

function blocksOf(parent: SyntaxNode, from: number, tight: boolean, reading: Reading, depth: number): HtmlPart[] {
  const { source } = reading;
  // A note written to be followed without end is not: no text needs so many levels.
  if (depth >= MAX_NOTE_DEPTH) return asWritten(source.slice(Math.max(parent.from, from), parent.to));
  const out: HtmlPart[] = [];
  /** A paragraph: its text alone on the line of an item written without blank lines. */
  const paragraph = (children: InlineNode[]): void => {
    if (children.length === 0) return;
    if (tight) out.push(...children);
    else out.push({ tag: 'p', align: '', children });
  };
  for (let node = parent.firstChild; node; node = node.nextSibling) {
    if (node.to <= from) continue;
    const start = Math.max(node.from, from);
    const level = /^(?:ATX|Setext)Heading([1-6])$/.exec(node.name);
    if (level) {
      out.push(heading(node, Number(level[1]), reading));
      continue;
    }
    switch (node.name) {
      case 'Paragraph':
        paragraph(renderNode(node, source, reading.references, reading.footnotes, start));
        break;
      case 'Task': {
        const marker = node.getChild('TaskMarker');
        const ticked = marker ? /[xX]/.test(source.slice(marker.from, marker.to)) : false;
        const [text, end] = withoutSpaces(source, marker?.to ?? node.from, node.to);
        paragraph([`${ticked ? TICKED_BOX : BOX} `, ...renderNode(node, source, reading.references, reading.footnotes, text, end)]);
        break;
      }
      case 'BulletList':
      case 'OrderedList': {
        const items = node.getChildren('ListItem');
        const first = items[0]?.getChild('ListMark');
        const number = node.name === 'OrderedList' && first ? Number.parseInt(source.slice(first.from, first.to), 10) : 1;
        // A list written with blank lines between its items is one of paragraphs; any other, of lines.
        const loose = /\n[ \t>]*\n/.test(source.slice(node.from, node.to).trimEnd());
        const list: ListNode<HtmlPart> = { tag: node.name === 'OrderedList' ? 'ol' : 'ul', items: items.map((item) => blocksOf(item, item.from, !loose, reading, depth + 1)) };
        if (Number.isSafeInteger(number) && number !== 1) list.start = number;
        out.push(list);
        break;
      }
      case 'Blockquote':
        out.push({ tag: 'div', align: '', children: blocksOf(node, node.from, false, reading, depth + 1) });
        break;
      case 'FencedCode':
      case 'CodeBlock': {
        const code = node
          .getChildren('CodeText')
          .map((text) => source.slice(text.from, text.to))
          .join('');
        out.push({ tag: 'pre', children: [code] });
        break;
      }
      // What marks a block, and what is written for the document and not for who reads it.
      case 'QuoteMark':
      case 'ListMark':
      case 'LinkReference':
      case 'CommentBlock':
      case 'ProcessingInstructionBlock':
      case 'HorizontalRule':
        break;
      // A table, a formula on lines of its own, HTML: inside a note they are shown as they are written.
      default:
        out.push(...asWritten(source.slice(start, node.to)));
    }
  }
  return out;
}

/**
 * What a note holds, from the end of its label on: paragraphs with what is written in them,
 * lists, code. `note` is the note as the document was read, `source` the text it was read from.
 */
export function noteParts(note: SyntaxNode, source: string, references: References, footnotes: Footnotes): HtmlPart[] {
  const label = note.getChild('FootnoteLabel');
  return blocksOf(note, label ? label.to : note.from, false, { source, references, footnotes }, 0);
}

/** The note of the document that starts at `from`, as it was read; null when no note starts there. */
export function noteAt(tree: Tree, from: number): SyntaxNode | null {
  for (let node: SyntaxNode | null = tree.resolveInner(from, 1); node; node = node.parent) {
    if (node.name === 'FootnoteDefinition') return node.from === from ? node : null;
  }
  return null;
}
