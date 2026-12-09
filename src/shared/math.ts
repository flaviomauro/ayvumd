// Formulas as the Markdown of VS Code and of GitHub writes them: "$…$" in the text, "$$…$$" in
// the text or as a paragraph of its own. They are told to the Markdown parser here, so that what
// is between the dollars is read as one thing and not as emphasis, links or anything else.
//
// What opens and closes a formula follows the Markdown preview of VS Code, so that the same
// document reads the same in both: "$5 and $10" is money, "$x$" is a formula. One rule differs,
// on purpose: lines that start with "$$" are a formula only when a line that ends with "$$"
// closes them before an empty line. In the preview an opening "$$" takes everything that follows
// it; in an editor that would hide the rest of the document while the formula is being typed.

import type { SyntaxNode } from '@lezer/common';
import type { BlockContext, Line, MarkdownConfig } from '@lezer/markdown';

const DOLLAR = 36;
const BACKSLASH = 92;

/** Longest formula looked for in the text of a paragraph; a longer one stays as text. */
export const MAX_INLINE_MATH = 4000;
/** How many macros of the settings are passed on, and how long a name and an expansion may be. */
export const MAX_MACROS = 200;
export const MAX_MACRO_NAME = 100;
export const MAX_MACRO_LENGTH = 2000;

/** A letter of the English alphabet, a digit or an underscore: what may not touch the "$" of a formula from outside. */
function isWord(code: number): boolean {
  return code === 95 || (code >= 48 && code <= 57) || (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
}

/** Where `mark` first is at or after `from` with no backslash escaping it, or -1. */
function unescaped(text: string, mark: string, from: number): number {
  for (let at = text.indexOf(mark, from); at >= 0; at = text.indexOf(mark, at + mark.length)) {
    let slashes = 0;
    while (text.charCodeAt(at - slashes - 1) === BACKSLASH) slashes += 1;
    if (slashes % 2 === 0) return at;
  }
  return -1;
}

export interface MathSpan {
  /** Where the formula ends in the text, after the mark that closes it. */
  end: number;
  /** True for "$$…$$", which is set on a line of its own; false for "$…$". */
  display: boolean;
}

/**
 * The formula that starts with the "$" at `from` in `text`, or null when that "$" starts none.
 * `previous` is the code of the character before it, -1 when there is none.
 *
 * "$…$": the opening "$" comes after nothing, a space or a sign, the closing one before nothing,
 * a space or a sign, and neither touches another "$". Only the first "$" that follows is tried.
 * "$$…$$": two dollars, never three, with something between the pairs.
 */
export function mathSpanAt(text: string, from: number, previous: number): MathSpan | null {
  if (previous === DOLLAR || previous === BACKSLASH) return null;
  if (text.charCodeAt(from + 1) === DOLLAR) {
    if (text.charCodeAt(from + 2) === DOLLAR) return null;
    const close = unescaped(text, '$$', from + 2);
    if (close <= from + 2) return null; // never closed, or nothing in it
    const before = text.charCodeAt(close - 1);
    if (before === DOLLAR || before === BACKSLASH || text.charCodeAt(close + 2) === DOLLAR) return null;
    return { end: close + 2, display: true };
  }
  if (isWord(previous)) return null;
  const close = unescaped(text, '$', from + 1);
  if (close < 0) return null;
  const after = text.charCodeAt(close + 1);
  if (after === DOLLAR || isWord(after)) return null;
  return { end: close + 1, display: false };
}

/** True when `content` starts with the "$$" that opens a formula of its own. */
function startsMath(content: string): boolean {
  return content.charCodeAt(0) === DOLLAR && content.charCodeAt(1) === DOLLAR;
}

/** The length of `content` without the white space at its end. */
function trimmedLength(content: string): number {
  let end = content.length;
  while (end > 0 && content.charCodeAt(end - 1) <= 32) end -= 1;
  return end;
}

/**
 * True when a paragraph is a formula of its own: it starts with "$$" and ends with the "$$" that
 * closes it, with no other "$$" in between ("$$a$$ and $$b$$" is text with two formulas in it).
 */
export function isMathBlock(content: string): boolean {
  if (!startsMath(content)) return false;
  const end = trimmedLength(content);
  return end >= 4 && content.indexOf('$$', 2) === end - 2;
}

/**
 * What is between the marks of a formula that is a paragraph of its own. `source` is the
 * paragraph, without what its lines start with inside a list or a quote.
 */
export function blockTex(source: string): string {
  const text = source.trim();
  return text.length < 4 ? '' : text.slice(2, -2).trim();
}

/**
 * The TeX of a formula written in the text: what is between its marks. A formula that goes on
 * to the next line inside a quote has the ">" of that line in the middle of it; the mark is
 * left out.
 */
export function texOf(node: SyntaxNode, slice: (from: number, to: number) => string): string {
  const marks = node.getChildren('MathMark');
  const open = marks[0];
  const close = marks[marks.length - 1];
  if (!open || !close || close === open) return '';
  let tex = '';
  let position = open.to;
  for (let child = open.nextSibling; child && child.from < close.from; child = child.nextSibling) {
    if (child.name !== 'QuoteMark') continue;
    tex += slice(position, child.from);
    position = child.to;
  }
  return (tex + slice(position, close.from)).trim();
}

/**
 * The macros of the settings (`markdown.math.macros`) that can be passed on to the library that
 * draws: a name and the text it stands for, both strings of a reasonable length. Anything else
 * the setting may hold is left out.
 */
export function mathMacros(value: unknown): Record<string, string> {
  const macros: Record<string, string> = {};
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return macros;
  let count = 0;
  for (const [name, expansion] of Object.entries(value)) {
    if (count >= MAX_MACROS) break;
    if (name === '' || name.length > MAX_MACRO_NAME || typeof expansion !== 'string' || expansion.length > MAX_MACRO_LENGTH) continue;
    // Defined as a property of its own, whatever the name: "__proto__" is a name like any other.
    Object.defineProperty(macros, name, { value: expansion, enumerable: true, writable: true, configurable: true });
    count += 1;
  }
  return macros;
}

/**
 * How many of the lists and quotes around the block being read the line belongs to. The parser
 * keeps the number on the line for its own readers of blocks (it is how a fenced block knows
 * that the quote it is in ended) without declaring it; where it is not found, every line is
 * taken to belong.
 */
function depthOf(line: Line): number {
  const depth = (line as Line & { depth?: unknown }).depth;
  return typeof depth === 'number' ? depth : Number.MAX_SAFE_INTEGER;
}

/** True when the text of a line, from where its content starts, opens with "$$". */
function opensMath(line: Line): boolean {
  return line.next === DOLLAR && line.text.charCodeAt(line.pos + 1) === DOLLAR;
}

/**
 * Reads the lines that start with "$$" as a formula of its own. All on one line, "$$…$$" is one
 * and anything else is left to be read as text. Over several lines, the formula goes on to the
 * first line that ends with "$$"; its lines are taken as they are, so that one which starts
 * with "+", "-" or ">" is not read as a list or a quote. An empty line, or the end of the list
 * item or of the quote it is in, comes before that when the formula was never closed: what was
 * read is then a paragraph of plain text, and nothing beyond it is touched.
 */
function parseMathBlock(cx: BlockContext, line: Line): boolean {
  if (!opensMath(line)) return false;
  const first = line.text.slice(line.pos);
  const from = cx.lineStart + line.pos;
  const open = cx.elt('MathMark', from, from + 2);
  if (first.indexOf('$$', 2) >= 0) {
    if (!isMathBlock(first)) return false;
    const end = from + trimmedLength(first);
    cx.addElement(cx.elt('MathBlock', from, from + first.length, [open, cx.elt('MathMark', end - 2, end)]));
    cx.nextLine();
    return true;
  }
  const parts = [open];
  let text = first;
  let closed = false;
  while (cx.nextLine() && depthOf(line) >= cx.depth && line.pos < line.text.length) {
    // The marks a quote has in front of the line belong to the tree, as they do in a code block.
    for (const marker of line.markers) parts.push(marker);
    text += `\n${line.text}`;
    const end = trimmedLength(line.text);
    if (end - line.pos >= 2 && line.text.charCodeAt(end - 1) === DOLLAR && line.text.charCodeAt(end - 2) === DOLLAR) {
      parts.push(cx.elt('MathMark', cx.lineStart + end - 2, cx.lineStart + end));
      closed = true;
      cx.nextLine();
      break;
    }
  }
  if (closed) {
    cx.addElement(cx.elt('MathBlock', from, cx.prevLineEnd(), parts));
  } else {
    // Never closed: a paragraph. Where its lines are the lines of the document as they are (no
    // quote puts a mark in front of them), it is read as any paragraph is.
    const marks = parts.slice(1);
    cx.addElement(cx.elt('Paragraph', from, cx.prevLineEnd(), marks.length > 0 ? marks : cx.parser.parseInline(text, from)));
  }
  return true;
}

/**
 * The syntax of formulas, for the Markdown parser. `InlineMath` is "$…$" and `DisplayMath` is
 * "$$…$$" in the text of a paragraph; `MathBlock` is "$$…$$" on lines of its own. Each has a
 * `MathMark` at both ends.
 */
export const mathSyntax: MarkdownConfig = {
  defineNodes: [{ name: 'MathBlock', block: true }, 'InlineMath', 'DisplayMath', 'MathMark'],
  parseBlock: [
    {
      name: 'MathBlock',
      parse: parseMathBlock,
      // A line that starts with "$$" is looked at on its own, even right below other text.
      endLeaf: (_cx, line) => opensMath(line),
      // Four spaces in, the line is code: that is decided first.
      after: 'IndentedCode',
    },
  ],
  parseInline: [
    {
      name: 'InlineMath',
      parse(cx, next, pos) {
        if (next !== DOLLAR) return -1;
        // A little more than a formula may take is read, for what follows its closing mark to be seen.
        const text = cx.slice(pos, Math.min(cx.end, pos + MAX_INLINE_MATH + 3));
        const span = mathSpanAt(text, 0, pos > cx.offset ? cx.char(pos - 1) : -1);
        if (!span || span.end > MAX_INLINE_MATH) return -1;
        const end = pos + span.end;
        const size = span.display ? 2 : 1;
        return cx.addElement(
          cx.elt(span.display ? 'DisplayMath' : 'InlineMath', pos, end, [cx.elt('MathMark', pos, pos + size), cx.elt('MathMark', end - size, end)]),
        );
      },
    },
  ],
};
