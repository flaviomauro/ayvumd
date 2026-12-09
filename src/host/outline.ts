// The sections of a Markdown file that is not open in the editor, read from its text.
// No dependency on the VS Code API.
import { collectHeadings, type Heading } from '../shared/headings';
import { markdownParser } from '../shared/syntax';

/**
 * Where the document proper starts: after the YAML front matter, when the text opens with one
 * ("---" alone on the first line, closed by another such line). 0 when it does not. This is
 * how the editor reads a document, down to the case of a front matter that is never closed:
 * everything after the opening line then belongs to it.
 */
export function frontMatterEnd(text: string): number {
  if (!text.startsWith('---\n')) return 0;
  const close = text.indexOf('\n---\n', 3);
  return close >= 0 ? close + 5 : text.length;
}

/**
 * The headings of a Markdown text, with the anchors links use to reach them. `math` says whether
 * what is between dollars is a formula, as the editor that opens the text will read it. A text
 * that cannot be read (see parseGuard.ts) has none.
 */
export function headingsOf(text: string, math = true): Heading[] {
  const normalized = text.replace(/\r\n?/g, '\n');
  const start = frontMatterEnd(normalized);
  const body = normalized.slice(start);
  return collectHeadings(markdownParser(math).parse(body), (from, to) => body.slice(from, to)).map((heading) => ({
    ...heading,
    from: heading.from + start,
  }));
}

/**
 * What sets a sub-section in from its section in a list of headings. A list of VS Code drops
 * ordinary spaces at the start of an entry; these are no-break spaces, which it keeps.
 */
const INDENT = String.fromCharCode(0xa0).repeat(3);

/** A heading as an entry of a list: set in according to its level (1 for the top one). */
export function listLabel(level: number, text: string): string {
  return `${INDENT.repeat(Math.max(0, level - 1))}${text}`;
}

/** What a document calls itself: its first heading of the top level, or nothing. */
export function titleOf(headings: readonly Heading[]): string {
  return headings.find((heading) => heading.level === 1 && heading.text !== '')?.text ?? '';
}

/** A heading in the structure of a document: the headings of its sub-sections are under it. */
export interface StructureNode {
  /** Its place among the headings of the document, counted from zero. */
  index: number;
  /** 1 for the largest heading, 6 for the smallest. */
  level: number;
  /** The heading as it is read; may be empty. */
  text: string;
  /** Line of the heading, counted from zero. */
  line: number;
  children: StructureNode[];
  /** The heading of the section it is in; undefined for one that is in none. */
  parent: StructureNode | undefined;
}

/** The structure of a document: the headings that are in no section, and all of them in the order of the document. */
export interface Structure {
  roots: StructureNode[];
  all: StructureNode[];
}

/** The most headings a structure holds: the ones past it are left out, and `all` is that long. */
export const MAX_STRUCTURE_HEADINGS = 5000;

/**
 * The headings of a document as a tree: each is under the nearest heading before it that is
 * larger (of a smaller level). Where a document skips levels, a heading is under what there is:
 * a third level right after a first is a sub-section of that first.
 */
export function structureOf(headings: readonly { level: number; text: string; line: number }[]): Structure {
  const roots: StructureNode[] = [];
  const all: StructureNode[] = [];
  /** The sections open at this point of the document, the outer one first. */
  const open: StructureNode[] = [];
  for (const heading of headings.slice(0, MAX_STRUCTURE_HEADINGS)) {
    while (open.length > 0 && open[open.length - 1]!.level >= heading.level) open.pop();
    const parent = open[open.length - 1];
    const node: StructureNode = { index: all.length, level: heading.level, text: heading.text, line: heading.line, children: [], parent };
    (parent ? parent.children : roots).push(node);
    all.push(node);
    open.push(node);
  }
  return { roots, all };
}

/** The heading of the section a line is in: the last one at or before the line. Undefined before the first. */
export function sectionAt(all: readonly StructureNode[], line: number): StructureNode | undefined {
  let low = 0;
  let high = all.length;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (all[middle]!.line <= line) low = middle + 1;
    else high = middle;
  }
  return all[low - 1];
}

/**
 * The line a heading is on now, for one that was the `index`th of its document, on `line`, when
 * a list of the headings was made: the document may have changed since. It is the heading at the
 * same place when that one reads the same; else the heading that reads the same nearest to where
 * it was; else the line it was on.
 */
export function lineNow(headings: readonly { text: string; line: number }[], was: { index: number; line: number; text: string }): number {
  const same = headings[was.index];
  if (same && same.text === was.text) return same.line;
  let nearest: number | undefined;
  for (const heading of headings) {
    if (heading.text !== was.text) continue;
    if (nearest === undefined || Math.abs(heading.line - was.line) < Math.abs(nearest - was.line)) nearest = heading.line;
  }
  return nearest ?? was.line;
}
