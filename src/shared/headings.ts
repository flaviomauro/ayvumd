// The headings of a Markdown document and the addresses ("anchors") a link uses to reach them.
//
// The same code reads the tree the editor keeps for the open document and the tree the extension
// parses for another file. A link written from the list of sections of a file therefore names
// its section exactly as the editor that opens the file will look for it.
import type { SyntaxNode, Tree } from '@lezer/common';
import { decodeEntity } from './entities';

export interface Heading {
  /** Position where the heading starts. */
  from: number;
  /** 1 for the largest heading, 6 for the smallest. */
  level: number;
  /** The heading as it is read, without the marks of Markdown. */
  text: string;
  /** What a link writes after "#" to reach it; no two headings of a document share one. */
  anchor: string;
}

type Slice = (from: number, to: number) => string;

/**
 * The anchor of a heading as GitHub derives it from the text, which is also what the Markdown
 * preview of VS Code understands: lower case, with everything that is not a letter, a digit, a
 * hyphen or an underscore removed and each space turned into a hyphen.
 */
export function slug(heading: string): string {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '')
    .replace(/ /g, '-');
}

/** One anchor per heading, in document order: a repeated one gets "-1", "-2"... as on GitHub. */
export function uniqueAnchors(texts: readonly string[]): string[] {
  const occurrences = new Map<string, number>();
  return texts.map((text) => {
    const original = slug(text);
    let anchor = original;
    while (occurrences.has(anchor)) {
      const count = (occurrences.get(original) ?? 0) + 1;
      occurrences.set(original, count);
      anchor = `${original}-${count}`;
    }
    occurrences.set(anchor, 0);
    return anchor;
  });
}

/**
 * How deep emphasis inside emphasis, or inside a link, is followed in a heading. What goes deeper
 * is taken as it is written: no text, however it is written, is followed without end.
 */
const MAX_TEXT_NESTING = 32;

/** The text between `from` and `to` of a node, as a reader sees it: marks dropped, escapes resolved. */
function plainText(node: SyntaxNode, slice: Slice, from = node.from, to = node.to, depth = 0): string {
  let out = '';
  let position = from;
  for (let child = node.firstChild; child; child = child.nextSibling) {
    if (child.from < from || child.to > to) continue;
    out += slice(position, child.from);
    position = child.to;
    switch (child.name) {
      case 'HeaderMark':
      case 'EmphasisMark':
      case 'StrikethroughMark':
      case 'CodeMark':
      case 'LinkMark':
      case 'LinkLabel':
      case 'LinkTitle':
      // A picture has no text, and raw HTML is not shown.
      case 'Image':
      case 'HTMLTag':
      case 'Comment':
      case 'ProcessingInstruction':
        break;
      case 'Emphasis':
      case 'StrongEmphasis':
      case 'Strikethrough':
        out += depth < MAX_TEXT_NESTING ? plainText(child, slice, child.from, child.to, depth + 1) : slice(child.from, child.to);
        break;
      case 'InlineCode': {
        const marks = child.getChildren('CodeMark');
        const first = marks[0];
        const last = marks[marks.length - 1];
        out += first && last && last !== first ? slice(first.to, last.from) : slice(child.from, child.to);
        break;
      }
      case 'Link': {
        const [open, close] = child.getChildren('LinkMark');
        out += open && close && depth < MAX_TEXT_NESTING ? plainText(child, slice, open.to, close.from, depth + 1) : slice(child.from, child.to);
        break;
      }
      case 'Autolink': {
        const url = child.getChild('URL');
        out += url ? slice(url.from, url.to) : '';
        break;
      }
      case 'Escape':
        out += slice(child.from + 1, child.to);
        break;
      case 'Entity':
        out += decodeEntity(slice(child.from, child.to));
        break;
      case 'HardBreak':
        out += ' ';
        break;
      default:
        out += slice(child.from, child.to);
    }
  }
  return out + slice(position, to);
}

/** Parts of a document that cannot hold a heading: there is no need to look inside them. */
const WITHOUT_HEADINGS = new Set([
  'Paragraph',
  'Table',
  'FencedCode',
  'CodeBlock',
  'HTMLBlock',
  'CommentBlock',
  'ProcessingInstructionBlock',
  'LinkReference',
  'HorizontalRule',
  'Frontmatter',
]);

/** Every heading of the document, in order, those inside lists and quotes included. */
export function collectHeadings(tree: Tree, slice: Slice): Heading[] {
  const found: Omit<Heading, 'anchor'>[] = [];
  tree.iterate({
    enter(node) {
      const level = /^(?:ATX|Setext)Heading([1-6])$/.exec(node.name)?.[1];
      if (!level) return !WITHOUT_HEADINGS.has(node.name);
      found.push({ from: node.from, level: Number(level), text: plainText(node.node, slice).replace(/\s+/g, ' ').trim() });
      return false;
    },
  });
  const anchors = uniqueAnchors(found.map((heading) => heading.text));
  return found.map((heading, index) => ({ ...heading, anchor: anchors[index]! }));
}

/** An anchor without the differences that do not tell two headings apart. */
function loose(value: string): string {
  return slug(value)
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * The heading a link points at. `fragment` is what the link has after "#", already decoded.
 * An anchor written as this editor writes it is matched exactly; one written by hand or by
 * another tool ("My Section", "my-section" for "My & Section") is matched by its words.
 */
export function findHeading(headings: readonly Heading[], fragment: string): Heading | undefined {
  const wanted = fragment.trim().toLowerCase();
  if (wanted === '') return undefined;
  const exact = headings.find((heading) => heading.anchor === wanted);
  if (exact) return exact;
  const words = loose(wanted);
  return words === '' ? undefined : headings.find((heading) => loose(heading.anchor) === words);
}
