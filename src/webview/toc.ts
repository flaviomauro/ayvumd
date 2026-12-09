// The table of contents of a document: a list of links to its headings, written between two
// marks so that it can be written again when the headings change. The marks are comments, each
// alone on its line, which no Markdown tool shows:
//
//   <!-- toc -->
//
//   - [First section](#first-section)
//     - [A part of it](#a-part-of-it)
//
//   <!-- /toc -->
//
// The list names the headings that come after it. The title of the document, and a heading the
// list stands under, are before it and so stay out of it.
// No dependency on the DOM or on the editor view.
import type { Text } from '@codemirror/state';
import type { Tree } from '@lezer/common';
import { collectHeadings, uniqueAnchors, type Heading } from '../shared/headings';
import { escapeLinkText, linkDestination } from '../shared/markdownWrite';

/** The marks as they are written. */
export const TOC_OPEN = '<!-- toc -->';
export const TOC_CLOSE = '<!-- /toc -->';

// Read in any case and with any spacing; the closing mark of other tools ("tocstop") is read too.
const OPEN = /^<!--[ \t]*toc[ \t]*-->$/i;
const CLOSE = /^<!--[ \t]*(?:\/toc|tocstop)[ \t]*-->$/i;

/** What is between the marks of a table of contents: from the end of the line of the first to the start of the line of the second. */
export interface TocRange {
  from: number;
  to: number;
}

/** A change to the text of the document. */
export interface TocChange {
  from: number;
  to: number;
  insert: string;
}

/**
 * The tables of contents of a document: each pair of marks that is in no list, in no quote and
 * in no code. A mark that opens and is not closed, or that closes nothing, is a comment like any
 * other.
 */
export function findTocs(tree: Tree, doc: Text): TocRange[] {
  const found: TocRange[] = [];
  let open: number | null = null;
  tree.iterate({
    enter(node) {
      // The document and, when a front matter comes before it, the text that follows it.
      if (node.name === 'Document') return true;
      if (node.name === 'CommentBlock') {
        const text = doc.sliceString(node.from, node.to).trim();
        if (OPEN.test(text)) {
          open = doc.lineAt(node.from).to;
        } else if (open !== null && CLOSE.test(text)) {
          found.push({ from: open, to: doc.lineAt(node.from).from });
          open = null;
        }
      }
      return false; // a mark inside anything else is not one
    },
  });
  return found;
}

/**
 * The list of links to `headings`, one item for each, in their order. A heading is set under the
 * last one before it that is of a higher level, and never more than one step in: a list item two
 * steps in would be read as code. A heading without text, or one no link can reach, is left out.
 */
export function tocList(headings: readonly Heading[]): string {
  const lines: string[] = [];
  /** The levels of the headings the one being written is under. */
  const above: number[] = [];
  for (const heading of headings) {
    if (heading.text === '' || heading.anchor === '') continue;
    while (above.length > 0 && above[above.length - 1]! >= heading.level) above.pop();
    lines.push(`${'  '.repeat(above.length)}- [${escapeLinkText(heading.text)}](${linkDestination(`#${heading.anchor}`)})`);
    above.push(heading.level);
  }
  return lines.join('\n');
}

function headingsOf(tree: Tree, doc: Text): Heading[] {
  return collectHeadings(tree, (from, to) => doc.sliceString(from, to));
}

/**
 * The headings of the document once what is between the marks is written again: a heading
 * written there goes away, and with it what it added to the anchor of a later heading of the
 * same text.
 */
function headingsOutside(tree: Tree, doc: Text, ranges: readonly TocRange[]): Heading[] {
  const all = headingsOf(tree, doc);
  const kept = all.filter((heading) => !ranges.some((range) => heading.from >= range.from && heading.from < range.to));
  if (kept.length === all.length) return all;
  const anchors = uniqueAnchors(kept.map((heading) => heading.text));
  return kept.map((heading, index) => ({ ...heading, anchor: anchors[index]! }));
}

/** What goes between the marks: the list with an empty line on each side, as a list is written. */
function between(list: string): string {
  return list === '' ? '\n\n' : `\n\n${list}\n\n`;
}

/**
 * What brings the tables of contents of a document up to date: `tocs` says how many it has, and
 * `changes` holds one change for each that does not say what the headings after it say.
 */
export function tocUpdates(tree: Tree, doc: Text): { tocs: number; changes: TocChange[] } {
  const ranges = findTocs(tree, doc);
  if (ranges.length === 0) return { tocs: 0, changes: [] };
  const headings = headingsOutside(tree, doc, ranges);
  const changes: TocChange[] = [];
  for (const range of ranges) {
    const insert = between(tocList(headings.filter((heading) => heading.from >= range.to)));
    if (doc.sliceString(range.from, range.to) !== insert) changes.push({ from: range.from, to: range.to, insert });
  }
  return { tocs: ranges.length, changes };
}

/**
 * What brings the tables of contents up to date by themselves, a moment after something was
 * typed: the changes of `tocUpdates`, less those to a table of contents a cursor is in or a
 * selection touches. That one is being written by hand, and is left to the hand.
 */
export function tocFollowChanges(tree: Tree, doc: Text, selected: readonly { from: number; to: number }[]): TocChange[] {
  return tocUpdates(tree, doc).changes.filter((change) => !selected.some((range) => range.to >= change.from && range.from <= change.to));
}

/**
 * A new table of contents, marks included, of the headings that start after `position`; null
 * when there is none to list.
 */
export function newToc(tree: Tree, doc: Text, position: number): string | null {
  const list = tocList(headingsOf(tree, doc).filter((heading) => heading.from > position));
  return list === '' ? null : `${TOC_OPEN}${between(list)}${TOC_CLOSE}`;
}
