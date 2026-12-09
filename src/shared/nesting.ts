// How deep blocks may be inside other blocks.
//
// A quote may hold a quote and a list a list, and Markdown sets no end to it: a line of eight
// thousand ">" is eight thousand quotes, each inside the one before. The tree of such a text is
// as deep (see parseGuard.ts for what that does), and reading it gets slow as well: the time a
// line of "- - - -" takes grows with the square of its length, seconds for a few tens of
// thousands of characters. No document written to be read goes far. Past MAX_BLOCK_NESTING
// blocks, a mark that would open one more is text. The Markdown preview of VS Code stops at the
// same number.
import type { BlockContext, Line, MarkdownConfig } from '@lezer/markdown';

/** How many blocks that hold blocks (quotes, lists and their items, notes) a line may be inside of. */
export const MAX_BLOCK_NESTING = 100;

const GREATER_THAN = 62;
const HYPHEN = 45;
const PLUS = 43;
const ASTERISK = 42;
const ZERO = 48;
const NINE = 57;

/** True for what may open a quote or a list: ">", a bullet, or the number of a numbered item. */
function opensBlock(next: number): boolean {
  return next === GREATER_THAN || next === HYPHEN || next === PLUS || next === ASTERISK || (next >= ZERO && next <= NINE);
}

/** Past the limit, a line that could open a quote or a list is a paragraph of its own, its marks being text. */
function atTheLimit(cx: BlockContext, line: Line): boolean {
  // `depth` counts the document itself as well.
  if (cx.depth <= MAX_BLOCK_NESTING || !opensBlock(line.next)) return false;
  const from = cx.lineStart + line.pos;
  cx.addElement(cx.elt('Paragraph', from, cx.lineStart + line.text.length, cx.parser.parseInline(line.text.slice(line.pos), from)));
  cx.nextLine();
  return true;
}

/**
 * The limit, for the Markdown parser: it is asked before what opens quotes and lists. What does
 * not hold blocks (a heading, a block of code, a table) is read as ever, however deep it is.
 */
export const nestingLimit: MarkdownConfig = {
  parseBlock: [{ name: 'NestingLimit', parse: atTheLimit, before: 'Blockquote' }],
};
