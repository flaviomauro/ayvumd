// The HTML the editor draws.
//
// Markdown lets any HTML through. The editor understands a closed list of elements and
// attributes, the ones documents use most, and leaves everything else as the text it is written
// in. The text is read here, by hand: it is never given to an HTML parser, and what is drawn is
// built element by element from this list, so that an element or an attribute that is not on it
// has no way into the page.
//
//   in the text      <b> <strong> <i> <em> <s> <del> <strike> <u> <ins> <mark> <small> <sub>
//                    <sup> <kbd> <code>, <br>, <img src alt title width height>, <a href>
//   on lines apart   the same, and <p> <div> <h1>-<h6> (with align), <details open>, <summary>,
//                    <ul>, <ol start>, <li>, <pre>, and <table align> with <caption>, <thead>,
//                    <tbody>, <tfoot>, <tr align>, <th> and <td> (with align, colspan, rowspan);
//                    <colgroup> and <col> are read and not drawn
//   in a table cell  the ones of the text, and <ul>, <ol start>, <li> (see inlineRender.ts)

import { decodeEntities } from '../shared/entities';
import type { InlineNode, ListNode } from './inlineRender';

export interface HtmlTag {
  /** In lower case. */
  name: string;
  closing: boolean;
  /** The values by name, in lower case, with their character references read; '' for a name alone. */
  attributes: ReadonlyMap<string, string>;
}

/** A whole tag: "<", an optional "/", a name, and whatever goes up to the ">" that ends the text. */
const SHAPE = /^<(\/?)([A-Za-z][A-Za-z0-9-]*)(?=[\s/>])([^]*)>$/;
/** One attribute, after the white space that sets it apart: a name alone or a name and a value. */
const ATTRIBUTE = /\s+([A-Za-z_:][-\w:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/y;

/**
 * Reads one tag, such as `<kbd>`, `</kbd>` or `<img src="a.png" width=200 />`. Null for text
 * that is not exactly one well-formed tag.
 */
export function readTag(source: string): HtmlTag | null {
  const shape = SHAPE.exec(source);
  if (!shape) return null;
  const closing = shape[1] === '/';
  const rest = shape[3]!;
  const attributes = new Map<string, string>();
  let at = 0;
  while (!closing) {
    ATTRIBUTE.lastIndex = at;
    const match = ATTRIBUTE.exec(rest);
    if (!match) break;
    const name = match[1]!.toLowerCase();
    // As in HTML, of two attributes with the same name the first is the one that counts.
    if (!attributes.has(name)) attributes.set(name, decodeEntities(match[2] ?? match[3] ?? match[4] ?? ''));
    at = ATTRIBUTE.lastIndex;
  }
  // Nothing but white space may be left, and the "/" some write before the end of an opening tag.
  if (!(closing ? /^\s*$/ : /^\s*\/?$/).test(rest.slice(at))) return null;
  return { name: shape[2]!.toLowerCase(), closing, attributes };
}

/**
 * Where the tag that starts at `from` ends, just after its ">". -1 when it has no end or holds
 * another "<": a tag is given up at the next "<", so reading a text never looks at a character
 * more than a few times, however the text is written.
 */
export function tagEnd(text: string, from: number): number {
  let quote = 0;
  for (let at = from + 1; at < text.length; at++) {
    const code = text.charCodeAt(at);
    if (code === 60) return -1;
    if (quote !== 0) {
      if (code === quote) quote = 0;
    } else if (code === 34 || code === 39) {
      quote = code;
    } else if (code === 62) {
      return at + 1;
    }
  }
  return -1;
}

// ---------------------------------------------------------------------------------------------
// The closed list

/** What an element that only changes the look of text is drawn as. */
export type FormatTag = 'strong' | 'em' | 'del' | 'u' | 'ins' | 'mark' | 'small' | 'sub' | 'sup' | 'kbd' | 'code';

// Maps, not plain objects: a name the document gives is looked up here, and "constructor" must not be found.
const FORMATS: ReadonlyMap<string, FormatTag> = new Map([
  ['b', 'strong'],
  ['strong', 'strong'],
  ['i', 'em'],
  ['em', 'em'],
  ['s', 'del'],
  ['del', 'del'],
  ['strike', 'del'],
  ['u', 'u'],
  ['ins', 'ins'],
  ['mark', 'mark'],
  ['small', 'small'],
  ['sub', 'sub'],
  ['sup', 'sup'],
  ['kbd', 'kbd'],
  ['code', 'code'],
]);

/** The class each of them is drawn with, in the text and in what is built for a table or a block. */
export const FORMAT_CLASS: Readonly<Record<FormatTag, string>> = {
  strong: 'mv-strong',
  em: 'mv-em',
  del: 'mv-strike',
  u: 'mv-u',
  ins: 'mv-u',
  mark: 'mv-mark',
  small: 'mv-small',
  sub: 'mv-sub',
  sup: 'mv-sup',
  kbd: 'mv-kbd',
  code: 'mv-code',
};

/** What an element with this name changes the look of text into; undefined for any other element. */
export function formatOf(name: string): FormatTag | undefined {
  return FORMATS.get(name);
}

export type BlockTag = 'p' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

const BLOCKS: ReadonlyMap<string, BlockTag> = new Map([
  ['p', 'p'],
  ['div', 'div'],
  ['h1', 'h1'],
  ['h2', 'h2'],
  ['h3', 'h3'],
  ['h4', 'h4'],
  ['h5', 'h5'],
  ['h6', 'h6'],
]);

export type Align = '' | 'left' | 'center' | 'right';

function alignOf(tag: HtmlTag): Align {
  const value = (tag.attributes.get('align') ?? '').trim().toLowerCase();
  return value === 'left' || value === 'center' || value === 'right' ? value : '';
}

export interface HtmlImage {
  src: string;
  alt: string;
  title: string;
  /** As a style takes them ("200px", "50%"); '' when not given, or given as anything else. */
  width: string;
  height: string;
}

/** A size as HTML writes it ("200", "200px", "50%") in the form a style takes; '' for anything else. */
export function cssSize(value: string): string {
  const match = /^(\d{1,5})(px|%)?$/i.exec(value.trim());
  if (!match) return '';
  return `${Number(match[1])}${match[2] === '%' ? '%' : 'px'}`;
}

/** The picture an `<img>` tag asks for: nothing is taken from the tag but these five attributes. */
export function imageOf(tag: HtmlTag): HtmlImage | null {
  const src = (tag.attributes.get('src') ?? '').trim();
  if (tag.closing || tag.name !== 'img' || src === '') return null;
  return {
    src,
    alt: tag.attributes.get('alt') ?? '',
    title: tag.attributes.get('title') ?? '',
    width: cssSize(tag.attributes.get('width') ?? ''),
    height: cssSize(tag.attributes.get('height') ?? ''),
  };
}

/** The address an `<a>` tag leads to; '' for one that only names a place in the document. */
export function hrefOf(tag: HtmlTag): string {
  return (tag.attributes.get('href') ?? '').trim();
}

/** The number a numbered list starts at, when it says one that is not 1. */
export function listStart(tag: HtmlTag): number | undefined {
  const value = (tag.attributes.get('start') ?? '').trim();
  if (tag.name !== 'ol' || !/^-?\d{1,9}$/.test(value)) return undefined;
  const start = Number(value);
  return start === 1 ? undefined : start;
}

/** The most columns or rows one cell of a table takes. */
export const MAX_SPAN = 1000;

/** How many columns ("colspan") or rows ("rowspan") a cell takes: 1, unless it says a larger number. */
function spanOf(tag: HtmlTag, name: 'colspan' | 'rowspan'): number {
  const value = (tag.attributes.get(name) ?? '').trim();
  return /^\d+$/.test(value) ? Math.min(MAX_SPAN, Math.max(1, Number(value))) : 1;
}

// ---------------------------------------------------------------------------------------------
// HTML on lines of its own

export interface HtmlDetails {
  tag: 'details';
  open: boolean;
  /** Null without a summary: the section is then given the usual name of one. */
  summary: HtmlPart[] | null;
  children: HtmlPart[];
}

/** Text shown as it is written, with its line breaks and its spaces ("<pre>"). */
export interface HtmlPre {
  tag: 'pre';
  children: InlineNode[];
}

export interface HtmlCell {
  /** True for a cell of a heading ("<th>"). */
  header: boolean;
  align: Align;
  /** How many columns and how many rows the cell takes. */
  columns: number;
  rows: number;
  children: HtmlPart[];
}

export interface HtmlTable {
  tag: 'table';
  /** True for a table that asks to stand in the middle. */
  centered: boolean;
  /** Null without a caption. */
  caption: HtmlPart[] | null;
  /** The rows of its heading, of its body and of its foot: each row is the cells it holds. */
  head: HtmlCell[][];
  body: HtmlCell[][];
  foot: HtmlCell[][];
}

export type HtmlPart = InlineNode | { tag: BlockTag; align: Align; children: HtmlPart[] } | HtmlDetails | ListNode<HtmlPart> | HtmlPre | HtmlTable;

/** A text bigger than this is left as it is written, and so is one with more elements or deeper than these. */
export const MAX_BLOCK_LENGTH = 20_000;
const MAX_ELEMENTS = 2000;
const MAX_DEPTH = 32;

/**
 * What may be written at a place: text and its elements only, those and headings, or anything on
 * the list. `none` is for an element that holds only its own parts (a list its items, a table
 * its rows, a row its cells): between them there is only white space.
 */
type Allowed = 'text' | 'headings' | 'blocks' | 'none';

interface Open {
  name: string;
  /** Where what is inside the element goes. */
  children: HtmlPart[];
  allowed: Allowed;
  /** True inside a link, which cannot hold another. */
  link: boolean;
  details?: HtmlDetails;
  /** In a list: the list an item is added to. */
  list?: ListNode<HtmlPart>;
  /** In a table itself: the table a caption, a group of rows or its columns belong to. */
  table?: HtmlTable;
  /** In a table and in each of its groups of rows: where a row goes. */
  rows?: HtmlCell[][];
  /** In a row: where a cell goes. */
  cells?: HtmlCell[];
  /** In a group of rows and in a row: the side their cells are aligned to when they say none. */
  align?: Align;
  /** True in the columns of a table ("<colgroup>"), which hold nothing but "<col>". */
  columns?: boolean;
}

/** The parts of a table a new group of rows ends, when they were not closed. */
const TABLE_PARTS: ReadonlySet<string> = new Set(['td', 'th', 'tr', 'thead', 'tbody', 'tfoot', 'colgroup']);
const CELLS: ReadonlySet<string> = new Set(['td', 'th']);
const ROW_PARTS: ReadonlySet<string> = new Set(['td', 'th', 'tr']);
const ITEMS: ReadonlySet<string> = new Set(['li']);

/**
 * What HTML lets go without a closing tag: an item of a list ends at the next item and with the
 * list, a cell at the next cell, a row at the next row, and all of them with what they are in.
 * By the tag that opens, and by the tag that closes, the elements it ends when they are open.
 */
const ENDED_BY_OPENING: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  ['li', ITEMS],
  ['td', CELLS],
  ['th', CELLS],
  ['tr', new Set(['td', 'th', 'tr', 'colgroup'])],
  ['thead', TABLE_PARTS],
  ['tbody', TABLE_PARTS],
  ['tfoot', TABLE_PARTS],
]);
const ENDED_BY_CLOSING: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  ['ul', ITEMS],
  ['ol', ITEMS],
  ['tr', CELLS],
  ['thead', ROW_PARTS],
  ['tbody', ROW_PARTS],
  ['tfoot', ROW_PARTS],
  ['table', TABLE_PARTS],
]);

function blank(parts: readonly HtmlPart[]): boolean {
  return parts.every((part) => typeof part === 'string' && part.trim() === '');
}

/** What an opening tag starts inside a list, a table or one of the parts of a table: only what those are made of. */
function startPart(tag: HtmlTag, parent: Open): Open | null {
  const { name } = tag;
  if (name === 'li' && parent.list) {
    const item: HtmlPart[] = [];
    parent.list.items.push(item);
    return { name, children: item, allowed: 'blocks', link: false };
  }
  if (parent.table) {
    const { table } = parent;
    // The caption is the first thing of its table, and there is one only.
    if (name === 'caption' && table.caption === null && table.head.length + table.body.length + table.foot.length === 0) {
      table.caption = [];
      return { name, children: table.caption, allowed: 'text', link: false };
    }
    if (name === 'thead' || name === 'tbody' || name === 'tfoot') {
      const rows = name === 'thead' ? table.head : name === 'tbody' ? table.body : table.foot;
      return { name, children: [], allowed: 'none', link: false, rows, align: alignOf(tag) };
    }
    if (name === 'colgroup') return { name, children: [], allowed: 'none', link: false, columns: true };
  }
  if (name === 'tr' && parent.rows) {
    const cells: HtmlCell[] = [];
    parent.rows.push(cells);
    return { name, children: [], allowed: 'none', link: false, cells, align: alignOf(tag) || parent.align || '' };
  }
  if ((name === 'td' || name === 'th') && parent.cells) {
    const cell: HtmlCell = {
      header: name === 'th',
      align: alignOf(tag) || parent.align || '',
      columns: spanOf(tag, 'colspan'),
      rows: spanOf(tag, 'rowspan'),
      children: [],
    };
    parent.cells.push(cell);
    return { name, children: cell.children, allowed: 'blocks', link: false };
  }
  return null;
}

/** What an opening tag starts inside `parent`, or null when the list has no such element there. */
function start(tag: HtmlTag, parent: Open): Open | null {
  const { name } = tag;
  if (parent.allowed === 'none') return startPart(tag, parent);
  const format = FORMATS.get(name);
  if (format) {
    const node = { tag: format, children: [] as InlineNode[] };
    parent.children.push(node);
    return { name, children: node.children, allowed: 'text', link: parent.link };
  }
  if (name === 'a') {
    const href = hrefOf(tag);
    // One that leads nowhere, or is inside another link, is only what it holds.
    if (href === '' || parent.link) return { name, children: parent.children, allowed: 'text', link: parent.link };
    const node = { tag: 'a' as const, href, children: [] as InlineNode[] };
    parent.children.push(node);
    return { name, children: node.children, allowed: 'text', link: true };
  }
  const block = BLOCKS.get(name);
  // A summary may be a heading; a paragraph or a division goes only where anything does.
  if (block && (parent.allowed === 'blocks' || (parent.allowed === 'headings' && block !== 'p' && block !== 'div'))) {
    const node = { tag: block, align: alignOf(tag), children: [] as HtmlPart[] };
    parent.children.push(node);
    return { name, children: node.children, allowed: block === 'div' ? 'blocks' : 'text', link: false };
  }
  if (parent.allowed === 'blocks') {
    if (name === 'ul' || name === 'ol') {
      const first = listStart(tag);
      const list: ListNode<HtmlPart> = { tag: name, ...(first === undefined ? {} : { start: first }), items: [] };
      parent.children.push(list);
      return { name, children: [], allowed: 'none', link: false, list };
    }
    if (name === 'table') {
      const table: HtmlTable = { tag: 'table', centered: alignOf(tag) === 'center', caption: null, head: [], body: [], foot: [] };
      parent.children.push(table);
      // A row written in the table itself is one of its body.
      return { name, children: [], allowed: 'none', link: false, table, rows: table.body };
    }
    if (name === 'pre') {
      const node: HtmlPre = { tag: 'pre', children: [] };
      parent.children.push(node);
      return { name, children: node.children, allowed: 'text', link: false };
    }
  }
  if (name === 'details' && parent.allowed === 'blocks') {
    const node: HtmlDetails = { tag: 'details', open: tag.attributes.has('open'), summary: null, children: [] };
    parent.children.push(node);
    return { name, children: node.children, allowed: 'blocks', link: false, details: node };
  }
  // The summary is the first thing of its section, and there is one only.
  if (name === 'summary' && parent.details && parent.details.summary === null && blank(parent.children)) {
    const summary: HtmlPart[] = [];
    parent.details.summary = summary;
    return { name, children: summary, allowed: 'headings', link: false };
  }
  return null;
}

function parse(html: string, allowed: Allowed): HtmlPart[] | null {
  const root: HtmlPart[] = [];
  const stack: Open[] = [{ name: '', children: root, allowed, link: false }];
  let elements = 0;
  let at = 0;
  /** Takes the text up to `to`; false when there may be none where it is written. */
  const text = (to: number): boolean => {
    if (to <= at) return true;
    const top = stack[stack.length - 1]!;
    let written = html.slice(at, to);
    if (top.allowed === 'none') return written.trim() === '';
    // The line break right after "<pre>" only sets the text apart from the tag.
    if (top.name === 'pre' && top.children.length === 0) written = written.replace(/^\r?\n/, '');
    if (written !== '') top.children.push(decodeEntities(written));
    return true;
  };
  for (let from = html.indexOf('<'); from >= 0; from = html.indexOf('<', at)) {
    if (!text(from)) return null;
    if (html.startsWith('<!--', from)) {
      // A comment is not shown.
      const end = html.indexOf('-->', from + 4);
      if (end < 0) return null;
      at = end + 3;
      continue;
    }
    const end = tagEnd(html, from);
    const tag = end < 0 ? null : readTag(html.slice(from, end));
    if (!tag || ++elements > MAX_ELEMENTS) return null;
    at = end;
    const ended = (tag.closing ? ENDED_BY_CLOSING : ENDED_BY_OPENING).get(tag.name);
    if (ended) while (stack.length > 1 && ended.has(stack[stack.length - 1]!.name)) stack.pop();
    const parent = stack[stack.length - 1]!;
    if (tag.closing) {
      if (stack.length === 1 || parent.name !== tag.name) return null;
      stack.pop();
    } else if (tag.name === 'col') {
      // The columns of a table are read, and nothing is drawn for them.
      if (!parent.columns && !parent.table) return null;
    } else if (parent.allowed === 'none') {
      const opened = startPart(tag, parent);
      if (!opened || stack.length > MAX_DEPTH) return null;
      stack.push(opened);
    } else if (tag.name === 'br') {
      parent.children.push({ tag: 'br' });
    } else if (tag.name === 'img') {
      const image = imageOf(tag);
      if (!image) return null;
      parent.children.push({ tag: 'img', ...image });
    } else {
      const opened = start(tag, parent);
      if (!opened || stack.length > MAX_DEPTH) return null;
      stack.push(opened);
    }
  }
  if (!text(html.length)) return null;
  return stack.length === 1 ? root : null;
}

/**
 * Reads HTML written on lines of its own. Null when something in it is not on the list, is not
 * closed, or is closed out of turn: such a text is left as it is written.
 */
export function parseFragment(html: string): HtmlPart[] | null {
  return parse(html, 'blocks');
}

/** True when something of this would be seen: text, a picture, a line break, a section, an item of a list or a cell of a table. */
export function isVisible(parts: readonly HtmlPart[]): boolean {
  return parts.some((part) => {
    if (typeof part === 'string') return part.trim() !== '';
    if (part.tag === 'table') {
      return [part.head, part.body, part.foot].some((rows) => rows.some((cells) => cells.length > 0)) || (part.caption !== null && isVisible(part.caption));
    }
    if ('items' in part) return part.items.length > 0;
    return !('children' in part) || part.tag === 'details' || isVisible(part.children);
  });
}

// ---------------------------------------------------------------------------------------------
// Sections that open and close

/**
 * What the lines of a block of HTML are, each with the place it takes in the text of the block:
 *  - `open`: the start of a section, "<details>" with the "<summary>" that may follow it;
 *  - `close`: the "</details>" that ends one;
 *  - `html`: lines that can be drawn as they are.
 * The content of a section is usually Markdown, written between two blocks of HTML: that is why
 * its two ends are told apart from the rest. Lines that are none of these are not in the list.
 * A section written inside a list, a table or a division is not told apart: what is around it
 * cannot be read without it, and the block is then one piece, drawn whole.
 */
export type Piece = { kind: 'html'; from: number; to: number } | { kind: 'open'; from: number; to: number; open: boolean } | { kind: 'close'; from: number; to: number };

export interface Opener {
  /** True when the section says it starts open. */
  open: boolean;
  /** Empty without a summary. */
  summary: HtmlPart[];
}

const CLOSER = /^[ \t]*<\/details\s*>[ \t]*$/i;
const SUMMARY_END = /<\/summary\s*>/gi;

function skipBlanks(text: string, at: number): number {
  while (at < text.length && (text.charCodeAt(at) === 32 || text.charCodeAt(at) === 9)) at++;
  return at;
}

/** True when a tag of this name opens at `at`. */
function opens(text: string, at: number, name: string): boolean {
  const after = at + 1 + name.length;
  return text.charCodeAt(at) === 60 && text.slice(at + 1, after).toLowerCase() === name && /[\s/>]/.test(text.charAt(after));
}

/**
 * The start of a section, when the line from `from` to `lineEnd` is one: "<details>" alone, or
 * followed by its summary on the same line or on the next. `to` is the end of its last line.
 */
function openerAt(text: string, from: number, lineEnd: number): (Opener & { to: number }) | null {
  const at = skipBlanks(text, from);
  if (!opens(text, at, 'details')) return null;
  const end = tagEnd(text, at);
  if (end < 0 || end > lineEnd) return null;
  const tag = readTag(text.slice(at, end));
  if (!tag) return null;
  const open = tag.attributes.has('open');
  let summaryAt = skipBlanks(text, end);
  if (summaryAt === lineEnd) {
    // Nothing else on the line: the summary, if there is one, opens the next.
    summaryAt = lineEnd < text.length ? skipBlanks(text, lineEnd + 1) : text.length;
    if (!opens(text, summaryAt, 'summary')) return { to: lineEnd, open, summary: [] };
  } else if (!opens(text, summaryAt, 'summary')) {
    return null;
  }
  const inner = tagEnd(text, summaryAt);
  if (inner < 0 || !readTag(text.slice(summaryAt, inner))) return null;
  SUMMARY_END.lastIndex = inner;
  const closing = SUMMARY_END.exec(text);
  if (!closing) return null;
  // The summary ends its line: what a section holds starts on a line of its own.
  const after = closing.index + closing[0].length;
  const line = text.indexOf('\n', after);
  const to = line < 0 ? text.length : line;
  if (text.slice(after, to).trim() !== '') return null;
  const summary = parse(text.slice(inner, closing.index), 'headings');
  return summary ? { to, open, summary } : null;
}

/** Reads the lines that start a section, as `readBlock` found them. */
export function readOpener(text: string): Opener | null {
  const line = text.indexOf('\n');
  const opener = openerAt(text, 0, line < 0 ? text.length : line);
  return opener && opener.to === text.length ? { open: opener.open, summary: opener.summary } : null;
}

/** Tells apart, in a block of HTML, the lines that start or end a section and the ones that can be drawn. */
export function readBlock(text: string): Piece[] {
  const pieces: Piece[] = [];
  if (text.length > MAX_BLOCK_LENGTH) return pieces;
  /** Start of the lines seen since the last piece, or -1. */
  let run = -1;
  /** True when lines beside the start or the end of a section could not be read. */
  let broken = false;
  const flush = (to: number): void => {
    if (run < 0) return;
    const parts = parseFragment(text.slice(run, to));
    if (parts === null) broken = true;
    else if (isVisible(parts)) pieces.push({ kind: 'html', from: run, to });
    run = -1;
  };
  let from = 0;
  while (from <= text.length) {
    const line = text.indexOf('\n', from);
    const lineEnd = line < 0 ? text.length : line;
    const opener = openerAt(text, from, lineEnd);
    if (opener) {
      flush(from - 1);
      pieces.push({ kind: 'open', from, to: opener.to, open: opener.open });
      from = opener.to + 1;
      continue;
    }
    if (CLOSER.test(text.slice(from, lineEnd))) {
      flush(from - 1);
      pieces.push({ kind: 'close', from, to: lineEnd });
    } else if (run < 0) {
      run = from;
    }
    from = lineEnd + 1;
  }
  flush(text.length);
  if (broken && pieces.some((piece) => piece.kind !== 'html')) {
    // The lines around a section do not stand without it when it is inside what they open.
    const whole = parseFragment(text);
    if (whole && isVisible(whole)) return [{ kind: 'html', from: 0, to: text.length }];
  }
  return pieces;
}
