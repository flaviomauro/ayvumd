// Renders the inline Markdown of a table cell, formulas included.
//
// The result is a small tree of plain objects, so that the parsing can be tested without a DOM.
// `toDom` turns it into nodes using only element creation and text nodes: document content never
// goes through an HTML parser. HTML written in the cell is read by hand, and only the elements of
// a closed list are drawn (see htmlSubset.ts); any other stays as the text it is written in. A
// cell may also hold a list written as HTML, which is the way a table of Markdown has to hold one.

import type { SyntaxNode } from '@lezer/common';
import { decodeEntity } from '../shared/entities';
import { normalizeNoteLabel } from '../shared/footnotes';
import { blockTex, texOf } from '../shared/math';
import { markdownParser } from '../shared/syntax';
import { addressNode, normalizeHref } from './destination';
import { resolveImage, type Environment } from './environment';
import { FORMAT_CLASS, formatOf, hrefOf, imageOf, listStart, readTag, type FormatTag, type HtmlTag } from './htmlSubset';
import { footnoteAddress, NO_FOOTNOTES, type Footnotes } from './livePreview/footnotes';
import { drawMath } from './math';
import { NO_REFERENCES, referenceAddress, type References } from './livePreview/references';

/** A list written as HTML: what each of its items holds. A numbered one may say the number it starts at. */
export interface ListNode<Item> {
  tag: 'ul' | 'ol';
  start?: number;
  items: Item[][];
}

export type InlineNode =
  | string
  | { tag: FormatTag; children: InlineNode[] }
  | { tag: 'a'; href: string; children: InlineNode[] }
  /** A picture; an `<img>` may also say how big it is drawn ("200px", "50%") and what a tooltip tells. */
  | { tag: 'img'; src: string; alt: string; title?: string; width?: string; height?: string }
  /** The number of a footnote, with the address of its note and the first line of it. */
  | { tag: 'note'; number: number; href: string; title: string }
  /** A formula, as it is written between its marks; `display` for one set on a line of its own. */
  | { tag: 'math'; tex: string; display: boolean }
  /** A list written as HTML in a cell of a table. */
  | ListNode<InlineNode>
  | { tag: 'br' };

interface Context {
  references: References;
  footnotes: Footnotes;
  /** True inside the text of a link, where an address is only text: a link cannot hold another. */
  inLink: boolean;
  /** True where a list written as HTML is read as one: in a cell of a table. */
  lists: boolean;
  /** How many things, one inside the other, what is being read is inside of. */
  depth: number;
}

/**
 * How deep what is written in a text may go, one thing inside the other. What goes deeper stays
 * as it is written: no text, however it is written, is followed without end.
 */
export const MAX_INLINE_DEPTH = 32;

/** What a tag that stands alone is: a line break or a picture. Null for a tag that opens or closes an element. */
function standalone(tag: HtmlTag): InlineNode | null {
  if (tag.closing) return null;
  if (tag.name === 'br') return { tag: 'br' };
  const image = imageOf(tag);
  return image ? { tag: 'img', ...image } : null;
}

/** By where a tag that opens an element starts, the tag that closes it. */
type Pairs = ReadonlyMap<number, SyntaxNode>;

/**
 * Pairs the tags among the parts of `node`: one that opens an element with the next of the same
 * name that closes one, an element of the same name opened in between being closed first. The
 * parts are gone over once, however many tags there are and whether they are ever closed.
 */
function pairTags(node: SyntaxNode, source: string): Pairs {
  const pairs = new Map<number, SyntaxNode>();
  /** By name, where the tags that nothing closed yet start. */
  const waiting = new Map<string, number[]>();
  for (let child = node.firstChild; child; child = child.nextSibling) {
    if (child.name !== 'HTMLTag') continue;
    const tag = readTag(source.slice(child.from, child.to));
    if (!tag) continue;
    const open = waiting.get(tag.name);
    if (tag.closing) {
      const from = open?.pop();
      if (from !== undefined) pairs.set(from, child);
    } else if (open) {
      open.push(child.from);
    } else {
      waiting.set(tag.name, [child.from]);
    }
  }
  return pairs;
}

/**
 * The list the tag `open` starts among the parts of `parent`, with the tag that closes it. Null
 * when it is not closed before `to`, has no item, or has anything but white space outside its
 * items: it then stays as the text it is written in. An item ends at its closing tag or at the
 * next item. The list is looked at whole before any of its items is read: what is written as
 * lists inside lists, and is none, is read once all the same.
 */
function listOf(
  parent: SyntaxNode,
  open: SyntaxNode,
  tag: HtmlTag,
  source: string,
  context: Context,
  to: number,
  pairs: Pairs,
): { node: InlineNode; close: SyntaxNode } | null {
  const close = pairs.get(open.from);
  if (!close || close.to > to) return null;
  /** For each item, the tag that opens it and where it ends. */
  const found: { open: SyntaxNode; to: number }[] = [];
  /** The tag that opens the item being looked at, or null between two items. */
  let item: SyntaxNode | null = null;
  /** Where what is in no item starts. */
  let outside = open.to;
  for (let node = open.nextSibling; node && node.from < close.from; node = node.nextSibling) {
    if (node.name !== 'HTMLTag') continue;
    const inner = readTag(source.slice(node.from, node.to));
    if (!inner) continue;
    if (inner.name === 'li') {
      if (item) found.push({ open: item, to: node.from });
      else if (inner.closing || source.slice(outside, node.from).trim() !== '') return null;
      item = inner.closing ? null : node;
      outside = node.to;
    } else if (!inner.closing && (inner.name === 'ul' || inner.name === 'ol')) {
      // A list inside an item is read with the item: the tags of its own items are not for this one.
      const nested = pairs.get(node.from);
      if (!item || !nested || nested.to > close.from) return null;
      node = nested;
    }
  }
  if (item) found.push({ open: item, to: close.from });
  else if (source.slice(outside, close.from).trim() !== '') return null;
  if (found.length === 0) return null;
  const start = listStart(tag);
  const items = found.map((entry) => build(parent, source, context, entry.open.to, entry.to, entry.open.nextSibling, pairs));
  return { node: { tag: tag.name as 'ul' | 'ol', ...(start === undefined ? {} : { start }), items }, close };
}

/**
 * What `node` holds between `from` and `to`. `first` is the first of its parts that may be in
 * there, and `paired` its tags as they were paired when another part of the same node was read:
 * a part of a text is read without going over the whole of it again.
 */
function build(
  node: SyntaxNode,
  source: string,
  context: Context,
  from = node.from,
  to = node.to,
  first: SyntaxNode | null = node.firstChild,
  paired?: Pairs,
): InlineNode[] {
  const out: InlineNode[] = [];
  const { references } = context;
  const slice = (start: number, end: number): string => source.slice(start, end);
  /** At the deepest level, what would go one level deeper stays as it is written. */
  const deep = context.depth >= MAX_INLINE_DEPTH;
  const inner: Context = { ...context, depth: context.depth + 1 };
  let pairs = paired;
  let position = from;
  const text = (end: number): void => {
    if (end > position) out.push(source.slice(position, end));
  };
  for (let child = first; child && child.from < to; child = child.nextSibling) {
    // What is before `position` is inside an HTML element already taken as a whole.
    if (child.from < from || child.to > to || child.from < position) continue;
    text(child.from);
    position = child.to;
    switch (child.name) {
      case 'EmphasisMark':
      case 'StrikethroughMark':
      case 'CodeMark':
      case 'LinkMark':
      // The mark of a quote before a line a paragraph goes on in: it is not text of the paragraph.
      case 'QuoteMark':
        break;
      case 'Emphasis':
        out.push(deep ? slice(child.from, child.to) : { tag: 'em', children: build(child, source, inner) });
        break;
      case 'StrongEmphasis':
        out.push(deep ? slice(child.from, child.to) : { tag: 'strong', children: build(child, source, inner) });
        break;
      case 'Strikethrough':
        out.push(deep ? slice(child.from, child.to) : { tag: 'del', children: build(child, source, inner) });
        break;
      case 'InlineCode': {
        const marks = child.getChildren('CodeMark');
        const first = marks[0];
        const last = marks[marks.length - 1];
        let code = first && last && last !== first ? source.slice(first.to, last.from) : source.slice(child.from, child.to);
        // "`` a ` b ``": one space on each side only separates the content from the marks.
        if (code.startsWith(' ') && code.endsWith(' ') && code.trim() !== '') code = code.slice(1, -1);
        out.push({ tag: 'code', children: [code] });
        break;
      }
      case 'Link': {
        const url = addressNode(child);
        const marks = child.getChildren('LinkMark');
        const open = marks[0];
        const close = marks[1];
        // Without an address of its own, a link takes the one defined for its label in the document.
        const href = url ? source.slice(url.from, url.to) : referenceAddress(child, slice, references);
        if (href !== undefined && open && close && !deep) {
          out.push({ tag: 'a', href, children: build(child, source, { ...inner, inLink: true }, open.to, close.from) });
        } else {
          out.push(source.slice(child.from, child.to)); // "[text]" that leads nowhere stays as written
        }
        break;
      }
      case 'Image': {
        const url = addressNode(child);
        const marks = child.getChildren('LinkMark');
        const open = marks[0];
        const close = marks[1];
        const src = url ? source.slice(url.from, url.to) : referenceAddress(child, slice, references);
        if (src !== undefined && open && close) {
          out.push({ tag: 'img', src, alt: source.slice(open.to, close.from) });
        } else {
          out.push(source.slice(child.from, child.to));
        }
        break;
      }
      case 'Autolink': {
        const url = child.getChild('URL');
        const href = url ? source.slice(url.from, url.to) : source.slice(child.from, child.to);
        out.push(context.inLink ? href : { tag: 'a', href, children: [href] });
        break;
      }
      case 'URL': {
        const href = source.slice(child.from, child.to);
        out.push(context.inLink ? href : { tag: 'a', href, children: [href] });
        break;
      }
      case 'FootnoteReference': {
        const label = normalizeNoteLabel(source.slice(child.from + 2, child.to - 1));
        const note = context.footnotes.get(label);
        // A reference to a note that is written nowhere stays as it is written.
        if (note) out.push({ tag: 'note', number: note.number, href: footnoteAddress(label, false), title: note.text });
        else out.push(source.slice(child.from, child.to));
        break;
      }
      case 'InlineMath':
      case 'DisplayMath': {
        const tex = texOf(child, slice);
        // Marks with nothing but spaces between them stay as they are written.
        out.push(tex === '' ? source.slice(child.from, child.to) : { tag: 'math', tex, display: child.name === 'DisplayMath' });
        break;
      }
      case 'Escape':
        out.push(source.slice(child.from + 1, child.to));
        break;
      case 'Entity':
        out.push(decodeEntity(source.slice(child.from, child.to)));
        break;
      case 'HardBreak':
        out.push({ tag: 'br' });
        break;
      case 'HTMLTag': {
        const written = source.slice(child.from, child.to);
        const tag = readTag(written);
        const alone = tag ? standalone(tag) : null;
        if (!tag || tag.closing) {
          out.push(written); // not a tag, or one that closes nothing
        } else if (alone) {
          out.push(alone);
        } else {
          const format = formatOf(tag.name);
          const listed = context.lists && (tag.name === 'ul' || tag.name === 'ol');
          if (deep || !(format || listed || tag.name === 'a')) {
            out.push(written); // not on the list, or too deep
            break;
          }
          pairs ??= pairTags(node, source);
          const list = listed ? listOf(node, child, tag, source, inner, to, pairs) : null;
          const close = listed ? list?.close : pairs.get(child.from);
          if (!close || close.to > to) {
            out.push(written); // never closed, or a list that is not one
            break;
          }
          if (list) {
            out.push(list.node);
          } else {
            const href = hrefOf(tag);
            // A link that leads nowhere, or is inside another, is only what it holds.
            const linked = !format && href !== '' && !context.inLink;
            const held = build(node, source, linked ? { ...inner, inLink: true } : inner, child.to, close.from, child.nextSibling, pairs);
            if (format) out.push({ tag: format, children: held });
            else if (linked) out.push({ tag: 'a', href, children: held });
            else out.push(...held);
          }
          // What the element holds was read with it: the parts after the tag that closes it come next.
          position = close.to;
          child = close;
        }
        break;
      }
      default:
        out.push(source.slice(child.from, child.to));
    }
  }
  text(to);
  return out;
}

/**
 * Parses inline Markdown. Text that would be a block construct ("# x", "- y") is kept literal.
 * `references` are the link definitions of the document the text belongs to, and `footnotes`
 * its notes. With `math`, what is written between dollars is a formula.
 */
export function renderInline(
  source: string,
  references: References = NO_REFERENCES,
  footnotes: Footnotes = NO_FOOTNOTES,
  math = true,
): InlineNode[] {
  if (source.trim() === '') return [];
  // Text that cannot be read comes back with no structure, and is then left as it is written.
  const parser = markdownParser(math);
  const context: Context = { references, footnotes, inLink: false, lists: true, depth: 0 };
  if (LIST_FIRST.test(source)) {
    // At the start of a line Markdown reads such a tag as a block of HTML, and nothing in it as
    // Markdown. A cell is text: read after a letter, which is then left out, it is read as text.
    // The white space around what the cell holds goes too: a list starts and ends its own lines.
    const text = `x${source.trim()}`;
    const whole = parser.parse(text).topNode.firstChild;
    if (whole?.name === 'Paragraph' && !whole.nextSibling) return build(whole, text, context, 1);
  }
  const paragraph = parser.parse(source).topNode.firstChild;
  // "$$…$$" that is all a cell holds is read as a formula of its own.
  if (paragraph?.name === 'MathBlock' && !paragraph.nextSibling) {
    const tex = blockTex(source);
    return [tex === '' ? source : { tag: 'math', tex, display: true }];
  }
  if (!paragraph || paragraph.name !== 'Paragraph' || paragraph.nextSibling) {
    // A tag that is all a cell holds is read as a block of HTML; a picture or a line break is still one.
    const tag = readTag(source.trim());
    return [(tag ? standalone(tag) : null) ?? source];
  }
  return [...(paragraph.from > 0 ? [source.slice(0, paragraph.from)] : []), ...build(paragraph, source, context)];
}

/** A cell that starts with the tag of a list. */
const LIST_FIRST = /^\s*<[ou]l[\s>]/i;

/**
 * The same for a part of a document that was read already: what `node` holds between `from` and
 * `to` (a paragraph, the text of a heading after its marks, a cell). `source` is the text the
 * document was read from.
 */
export function renderNode(
  node: SyntaxNode,
  source: string,
  references: References = NO_REFERENCES,
  footnotes: Footnotes = NO_FOOTNOTES,
  from = node.from,
  to = node.to,
): InlineNode[] {
  return build(node, source, { references, footnotes, inLink: false, lists: false, depth: 0 }, from, to);
}

/** The element of a list, with one item for each of `items`: `fill` puts in an item what it holds. */
export function listElement<Item>(list: ListNode<Item>, fill: (item: Item[]) => Node): HTMLElement {
  // One of two names, never a name taken from the document.
  const element = document.createElement(list.tag);
  element.className = 'mv-html-list';
  if (list.start !== undefined && element instanceof HTMLOListElement) element.start = list.start;
  for (const item of list.items) {
    const entry = document.createElement('li');
    entry.append(fill(item));
    element.append(entry);
  }
  return element;
}

function isList(node: InlineNode | undefined): boolean {
  return typeof node === 'object' && 'items' in node;
}

/** `onResize` is called when a picture arrives or fails: what holds it has changed its height. */
export function toDom(nodes: readonly InlineNode[], env: Environment, onResize?: () => void): DocumentFragment {
  const fragment = document.createDocumentFragment();
  for (const [index, node] of nodes.entries()) {
    if (typeof node === 'string') {
      // A list starts and ends its own lines. Where spaces are kept as they are written, the
      // ones beside a list would be a line of their own, or an indent: they are not shown.
      let shown = node;
      if (isList(nodes[index - 1])) shown = shown.trimStart();
      if (isList(nodes[index + 1])) shown = shown.trimEnd();
      if (shown !== '') fragment.append(shown);
    } else if (node.tag === 'br') {
      fragment.append(document.createElement('br'));
    } else if (node.tag === 'img') {
      fragment.append(imageElement(node.src, node.alt, env, onResize, node));
    } else if (node.tag === 'note') {
      // Like a link: the address is followed by the editor, on a click.
      const mark = document.createElement('sup');
      mark.className = 'mv-footnote-ref';
      mark.dataset.href = node.href;
      mark.title = node.title;
      mark.textContent = String(node.number);
      fragment.append(mark);
    } else if (node.tag === 'math') {
      const formula = document.createElement('span');
      formula.className = node.display ? 'mv-math mv-math-display' : 'mv-math';
      drawMath(formula, node.tex, node.display, { settle: onResize, report: env.report });
      fragment.append(formula);
    } else if ('items' in node) {
      fragment.append(listElement(node, (item) => toDom(item, env, onResize)));
    } else if (node.tag === 'a') {
      // Not a real anchor: the webview must never navigate. The click is handled by the editor.
      const link = document.createElement('span');
      const href = normalizeHref(node.href);
      link.className = 'mv-link';
      link.dataset.href = href;
      link.title = href;
      link.append(toDom(node.children, env, onResize));
      fragment.append(link);
    } else {
      // One of a fixed set of names, never a name taken from the document.
      const element = document.createElement(node.tag);
      element.className = FORMAT_CLASS[node.tag];
      element.append(toDom(node.children, env, onResize));
      fragment.append(element);
    }
  }
  return fragment;
}

/** How a picture is shown besides what it is: a tooltip, and a size as a style takes it. */
export interface ImageLook {
  title?: string;
  width?: string;
  height?: string;
}

/** An image, or a short note when it may not or cannot be loaded. */
export function imageElement(source: string, alt: string, env: Environment, onResize?: () => void, look: ImageLook = {}): HTMLElement {
  const target = resolveImage(source, env);
  const missing = (key: string): HTMLElement => {
    const note = document.createElement('span');
    note.className = 'mv-image-missing';
    note.textContent = `${env.strings[key] ?? key}: ${alt || source}`;
    return note;
  };
  if (target.kind !== 'ok') return missing(target.kind === 'remote' ? 'image.remoteBlocked' : 'image.notFound');
  const image = document.createElement('img');
  image.className = 'mv-image';
  image.alt = alt;
  image.draggable = false;
  image.addEventListener('load', () => onResize?.());
  image.addEventListener('error', () => {
    image.replaceWith(missing('image.notFound'));
    onResize?.();
  });
  if (look.title) image.title = look.title;
  // A size given for the picture comes before the size the page gives to all of them.
  if (look.width) image.style.width = look.width;
  if (look.height) image.style.height = look.height;
  image.src = target.url;
  return image;
}
