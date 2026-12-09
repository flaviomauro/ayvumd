// The colours of a block of code in a page of its own: the code as the text of the page, with
// each word that has a kind (a keyword, a string, a comment…) inside a part named after its kind.
// The style sheet of the page gives each kind its colour.
//
// The names of the kinds are the ones of codeKinds.ts, never anything of the document; what is
// written as a name is checked all the same, and the code is always escaped.
import type { Parser } from '@lezer/common';
import { highlightTree, tagHighlighter, type Highlighter } from '@lezer/highlight';
import { CODE_KINDS } from './codeKinds';
import { escapeText } from './markdownHtml';

/** The name a part of the page has for each kind: "tok-keyword", "tok-string"… */
export const pageHighlighter: Highlighter = tagHighlighter(CODE_KINDS.map(({ kind, tags }) => ({ tag: [...tags], class: `tok-${kind}` })));

/** What may be written as the names of a part: words of plain letters, each starting with "tok-". */
const NAMES = /^tok-[a-z]+(?: tok-[a-z]+)*$/;

/** The longest the colours of the code of one page may take, in all: past it the blocks that are left are plain. */
export const COLOUR_BUDGET_MS = 4000;

/**
 * `code` as what an element of a page holds: escaped, with the words the parser of its language
 * gives a kind inside `<span class="tok-…">`. What has no kind is plain text.
 */
export function colouredCode(parser: Parser, code: string, highlighter: Highlighter = pageHighlighter): string {
  const tree = parser.parse(code);
  let out = '';
  let position = 0;
  highlightTree(tree, highlighter, (from, to, names) => {
    // The words come in order, one after the other; one that does not is written as plain text.
    if (from < position || to <= from || to > code.length) return;
    const word = escapeText(code.slice(from, to));
    out += escapeText(code.slice(position, from)) + (NAMES.test(names) ? `<span class="${names}">${word}</span>` : word);
    position = to;
  });
  return out + escapeText(code.slice(position));
}

/**
 * What colours the blocks of code of one page: given the name of a language and code, the code
 * with its colours, or null for a language that has no parser here, for code its parser cannot
 * read, and for everything once the colours took more than `budget` milliseconds in all.
 */
export function colourer(
  parsers: ReadonlyMap<string, Parser>,
  budget = COLOUR_BUDGET_MS,
  now: () => number = () => performance.now(),
): (language: string, code: string) => string | null {
  let spent = 0;
  return (language, code) => {
    const parser = parsers.get(language);
    if (!parser || spent > budget) return null;
    const started = now();
    try {
      return colouredCode(parser, code);
    } catch {
      return null;
    } finally {
      spent += now() - started;
    }
  };
}
