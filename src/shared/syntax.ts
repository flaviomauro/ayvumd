// The Markdown of this extension, wherever it is read: in the editor, in what is exported or
// copied, in a cell, and in the files the extension opens for their headings. It is CommonMark
// with the GitHub extensions (tables, task lists, strikethrough, bare links), footnotes and,
// where the settings leave them on, formulas between dollars. Blocks are inside other blocks
// only so far (see nesting.ts).
import type { Parser } from '@lezer/common';
import { GFM, parser, type MarkdownExtension } from '@lezer/markdown';
import { footnoteSyntax } from './footnotes';
import { pairMarksInLinearTime } from './markPairing';
import { mathSyntax } from './math';
import { nestingLimit } from './nesting';
import { unfailing } from './parseGuard';

// Whatever reads Markdown here pairs the marks of a paragraph in the time of their number.
pairMarksInLinearTime();

/** What this Markdown adds to CommonMark. `math` says whether what is between dollars is a formula. */
export function markdownSyntax(math: boolean): MarkdownExtension {
  return math ? [GFM, footnoteSyntax, mathSyntax, nestingLimit] : [GFM, footnoteSyntax, nestingLimit];
}

const withMath = unfailing(parser.configure(markdownSyntax(true)));
const withoutMath = unfailing(parser.configure(markdownSyntax(false)));

/**
 * The parser of a text that is not the document of an editor: a text that makes it fail is read
 * with no structure (see parseGuard.ts). The editor reads its document with a parser of its own,
 * which also reads the code of its blocks (see language.ts).
 */
export function markdownParser(math: boolean): Parser {
  return math ? withMath : withoutMath;
}
