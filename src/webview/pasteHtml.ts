// Turns the formatted text of a paste (a piece of a web page, of a document, of a spreadsheet)
// into Markdown.
//
// What is read is a tree the browser already built from the HTML of the clipboard, in a document
// of its own where nothing runs and nothing loads. Text goes in, text comes out: no HTML is ever
// put into the page or into the document, and only web addresses are kept as links.
import { escapeLinkText, linkDestination } from '../shared/markdownWrite';

/** The part of a DOM node that is read. */
export interface HtmlNode {
  /** 1 for an element, 3 for text. */
  readonly nodeType: number;
  /** The name of the tag, in upper case. */
  readonly nodeName: string;
  readonly nodeValue: string | null;
  readonly childNodes: ArrayLike<HtmlNode>;
  getAttribute?(name: string): string | null;
}

export interface Converted {
  markdown: string;
  /** True when the text has formatting worth keeping; without any, the plain text of the clipboard is pasted. */
  rich: boolean;
}

interface Block {
  text: string;
  list: boolean;
}

interface Context {
  bold: boolean;
  italic: boolean;
  strike: boolean;
  link: boolean;
  table: boolean;
  depth: number;
}

const ELEMENT = 1;
const TEXT = 3;
const MAX_DEPTH = 80;
const MAX_NODES = 200_000;
const MAX_TABLE_ROWS = 5000;
const MAX_TABLE_COLUMNS = 200;

/** Never read: what is not content, and what would only be content with its page around it. */
const SKIPPED = new Set([
  'SCRIPT', 'STYLE', 'HEAD', 'META', 'LINK', 'TITLE', 'NOSCRIPT', 'TEMPLATE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH',
  'CANVAS', 'AUDIO', 'VIDEO', 'BUTTON', 'SELECT', 'TEXTAREA', 'INPUT', 'COL', 'COLGROUP', 'CAPTION',
]);

/** Elements that are part of a line. Everything else starts lines of its own. */
const INLINE = new Set([
  'A', 'ABBR', 'B', 'BDI', 'BDO', 'BR', 'CITE', 'CODE', 'DEL', 'DFN', 'EM', 'FONT', 'I', 'IMG', 'INS', 'KBD', 'LABEL',
  'MARK', 'Q', 'S', 'SAMP', 'SMALL', 'SPAN', 'STRIKE', 'STRONG', 'SUB', 'SUP', 'TIME', 'TT', 'U', 'VAR', 'WBR',
]);

const NO_BREAK_SPACE = String.fromCharCode(160);

class TooLarge extends Error {}

function nameOf(node: HtmlNode): string {
  return node.nodeName.toUpperCase();
}

function attribute(node: HtmlNode, name: string): string {
  return node.getAttribute?.(name) ?? '';
}

function children(node: HtmlNode): HtmlNode[] {
  return Array.from(node.childNodes);
}

/** The text of a node and of everything inside it, as it is written, with a line break for each `<br>`. */
function rawText(node: HtmlNode, depth = 0): string {
  if (node.nodeType === TEXT) return node.nodeValue ?? '';
  if (node.nodeType !== ELEMENT || depth > MAX_DEPTH) return '';
  const name = nameOf(node);
  if (name === 'BR') return '\n';
  if (SKIPPED.has(name)) return '';
  let out = '';
  for (const child of children(node)) {
    const text = rawText(child, depth + 1);
    // A line of code written as a block of its own (a row, a division) is still a line.
    const block = child.nodeType === ELEMENT && !INLINE.has(nameOf(child));
    if (block && out !== '' && !out.endsWith('\n')) out += '\n';
    out += text;
    if (block && text !== '' && !out.endsWith('\n')) out += '\n';
  }
  return out;
}

/** What Markdown would read as syntax is escaped, so that the text is shown as it was. */
function escapeText(text: string, table: boolean): string {
  const escaped = text
    .replace(/[\\`*[\]<]/g, '\\$&')
    // An underscore inside a word is only an underscore; at the edge of a word it would start emphasis.
    .replace(/(?<![\p{L}\p{N}])_|_(?![\p{L}\p{N}])/gu, '\\_')
    .replace(/&(?=#?\w+;)/g, '\\&')
    .replace(/~(?=~)|(?<=~)~/g, '\\~');
  return table ? escaped.replace(/\|/g, '\\|') : escaped;
}

/** A line that would start a heading, a list, a quote or a rule is kept a line of text. */
function escapeLineStart(line: string): string {
  if (/^(?:#{1,6}(?:\s|$)|>|[-+](?:\s|$)|[=-]{3,}\s*$)/.test(line)) return `\\${line}`;
  return line.replace(/^(\d{1,9})([.)])(?=\s|$)/, '$1\\$2');
}

/** Puts `mark` around the text, leaving the spaces at its ends outside: emphasis cannot start or end with one. */
function wrap(inner: string, mark: string): string {
  const core = inner.trim();
  if (core === '') return inner;
  const start = inner.indexOf(core);
  return `${inner.slice(0, start)}${mark}${core}${mark}${inner.slice(start + core.length)}`;
}

function inlineCode(text: string): string {
  const code = text.replace(/\s+/g, ' ');
  if (code.trim() === '') return '';
  const longest = Math.max(0, ...(code.match(/`+/g) ?? []).map((run) => run.length));
  const fence = '`'.repeat(longest + 1);
  const padded = code.startsWith('`') || code.endsWith('`') ? ` ${code} ` : code;
  return `${fence}${padded}${fence}`;
}

/** A web address a link may point at: `http`, `https` or `mailto`, written in full. */
function webAddress(value: string, mail: boolean): string | null {
  const address = value.trim();
  if (address === '' || address.length > 4096) return null;
  return (mail ? /^(?:https?:\/\/|mailto:)\S+$/i : /^https?:\/\/\S+$/i).test(address) ? address : null;
}

function styleOf(node: HtmlNode): { bold: boolean; normal: boolean; italic: boolean; strike: boolean } {
  const style = attribute(node, 'style').toLowerCase();
  const weight = /font-weight\s*:\s*([a-z0-9]+)/.exec(style)?.[1] ?? '';
  return {
    bold: weight === 'bold' || weight === 'bolder' || /^[6-9]00$/.test(weight),
    normal: weight === 'normal' || /^[1-4]00$/.test(weight),
    italic: /font-style\s*:\s*italic/.test(style),
    strike: /text-decoration[^;]*line-through/.test(style),
  };
}

/** Converts the tree under `root`. The whole of it is read once; a tree too large or too deep is given up. */
export function htmlToMarkdown(root: HtmlNode): Converted {
  let rich = false;
  let visited = 0;

  const visit = (): void => {
    visited += 1;
    if (visited > MAX_NODES) throw new TooLarge();
  };

  /** True when an element that belongs to a line holds something that starts lines of its own. */
  const holdsBlocks = (node: HtmlNode, depth: number): boolean => {
    if (depth > MAX_DEPTH) return false;
    for (const child of children(node)) {
      if (child.nodeType !== ELEMENT) continue;
      const name = nameOf(child);
      if (SKIPPED.has(name)) continue;
      if (!INLINE.has(name) || holdsBlocks(child, depth + 1)) return true;
    }
    return false;
  };

  const isInline = (node: HtmlNode, context: Context): boolean =>
    node.nodeType === TEXT || (node.nodeType === ELEMENT && INLINE.has(nameOf(node)) && !holdsBlocks(node, context.depth));

  /** The Markdown of what is part of a line. A line break is "\n"; text is already escaped. */
  const inline = (node: HtmlNode, context: Context): string => {
    visit();
    if (node.nodeType === TEXT) {
      const text = (node.nodeValue ?? '').split(NO_BREAK_SPACE).join(' ').replace(/[ \t\n\r\f]+/g, ' ');
      return escapeText(text, context.table);
    }
    if (node.nodeType !== ELEMENT || context.depth > MAX_DEPTH) return '';
    const name = nameOf(node);
    if (SKIPPED.has(name)) return '';
    const inner = (changes: Partial<Context> = {}): string => {
      const next = { ...context, ...changes, depth: context.depth + 1 };
      return children(node)
        .map((child) => inline(child, next))
        .join('');
    };
    switch (name) {
      case 'BR':
        return '\n';
      case 'WBR':
        return '';
      case 'CODE':
      case 'KBD':
      case 'SAMP':
      case 'TT': {
        const code = inlineCode(rawText(node));
        if (code !== '') rich = true;
        return context.table ? code.replace(/\|/g, '\\|') : code;
      }
      case 'IMG': {
        const source = webAddress(attribute(node, 'src'), false);
        const description = attribute(node, 'alt');
        // A picture of one dot is there to count visits, not to be seen.
        const dot = ['0', '1'].includes(attribute(node, 'width')) || ['0', '1'].includes(attribute(node, 'height'));
        if (!source || dot) return escapeText(description, context.table);
        rich = true;
        return `![${escapeLinkText(description)}](${linkDestination(source)})`;
      }
      case 'A': {
        const address = context.link ? null : webAddress(attribute(node, 'href'), true);
        const text = inner(address ? { link: true } : {});
        if (!address || text.trim() === '') return text;
        rich = true;
        const shown = text.trim().replace(/\n/g, ' ');
        const start = text.indexOf(text.trim());
        const link =
          shown === escapeText(address, context.table) && !/[\s<>]/.test(address) ? `<${address}>` : `[${shown}](${linkDestination(address)})`;
        return `${text.slice(0, start)}${link}${text.slice(start + text.trim().length)}`;
      }
      default:
        break;
    }

    const style = styleOf(node);
    const bold = (name === 'B' || name === 'STRONG' ? !style.normal : style.bold) && !context.bold;
    const italic = (['I', 'EM', 'CITE', 'DFN', 'VAR'].includes(name) || style.italic) && !context.italic;
    const strike = (['DEL', 'S', 'STRIKE'].includes(name) || style.strike) && !context.strike;
    let text = inner({
      bold: context.bold || bold,
      italic: context.italic || italic,
      strike: context.strike || strike,
    });
    if (text.trim() === '') return text;
    if (strike) text = wrap(text, '~~');
    if (italic) text = wrap(text, '*');
    if (bold) text = wrap(text, '**');
    if (bold || italic || strike) rich = true;
    return text;
  };

  /** The text of a line with everything inside it, blocks included, as one line. */
  const flat = (node: HtmlNode, context: Context): string => {
    const next = { ...context, depth: context.depth + 1 };
    return children(node)
      .map((child) => {
        if (child.nodeType === ELEMENT && SKIPPED.has(nameOf(child))) return '';
        return isInline(child, next) ? inline(child, next) : ` ${flat(child, next)} `;
      })
      .join('')
      .replace(/\s+/g, ' ')
      .trim();
  };

  /** The paragraphs a run of text makes: two line breaks in a row end one. */
  const paragraphs = (text: string): Block[] => {
    const out: Block[] = [];
    for (const part of text.split(/\n(?:[ ]*\n)+/)) {
      const lines = part.split('\n').map((line) => line.replace(/ {2,}/g, ' ').trim());
      while (lines.length > 0 && lines[0] === '') lines.shift();
      while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
      // Two spaces at the end of a line are how Markdown keeps a line break.
      if (lines.length > 0) out.push({ text: lines.map(escapeLineStart).join('  \n'), list: false });
    }
    return out;
  };

  const blocksOf = (parent: HtmlNode, context: Context): Block[] => {
    const out: Block[] = [];
    let run = '';
    const flush = (): void => {
      out.push(...paragraphs(run));
      run = '';
    };
    const next = { ...context, depth: context.depth + 1 };
    for (const child of children(parent)) {
      if (child.nodeType !== ELEMENT && child.nodeType !== TEXT) continue;
      if (isInline(child, next)) {
        run += inline(child, next);
      } else if (!SKIPPED.has(nameOf(child))) {
        flush();
        out.push(...block(child, next));
      }
    }
    flush();
    return out;
  };

  const join = (blocks: readonly Block[]): string => blocks.map((each) => each.text).join('\n\n');

  const listItem = (item: HtmlNode, marker: string, context: Context): string => {
    // A check box first in the item makes it a task.
    let task = '';
    const first = children(item).find((child) => child.nodeType === ELEMENT || (child.nodeValue ?? '').trim() !== '');
    const candidates = first && first.nodeType === ELEMENT ? [first, ...children(first)] : [];
    const box = candidates.find((node) => node.nodeType === ELEMENT && nameOf(node) === 'INPUT' && attribute(node, 'type').toLowerCase() === 'checkbox');
    if (box) task = box.getAttribute?.('checked') === null || box.getAttribute?.('checked') === undefined ? '[ ] ' : '[x] ';

    const blocks = blocksOf(item, context);
    let body = '';
    blocks.forEach((each, index) => {
      // A list inside the item follows its text closely; anything else is a paragraph of the item.
      if (index > 0) body += each.list ? '\n' : '\n\n';
      body += each.text;
    });
    const indent = ' '.repeat(marker.length + 1);
    const lines = body.split('\n');
    return lines.map((line, index) => (index === 0 ? `${marker} ${task}${line}`.trimEnd() : line === '' ? '' : `${indent}${line}`)).join('\n');
  };

  const list = (node: HtmlNode, ordered: boolean, context: Context): Block[] => {
    let number = Number.parseInt(attribute(node, 'start'), 10);
    if (!Number.isSafeInteger(number) || number < 0) number = 1;
    const items: string[] = [];
    for (const child of children(node)) {
      if (child.nodeType !== ELEMENT) continue;
      visit();
      const name = nameOf(child);
      if (name === 'LI') {
        items.push(listItem(child, ordered ? `${number}.` : '-', context));
        number += 1;
      } else if (name === 'UL' || name === 'OL') {
        // A list written directly inside another belongs to the item before it.
        const nested = join(list(child, name === 'OL', context));
        const indent = ordered ? '   ' : '  ';
        if (nested !== '') items.push(nested.split('\n').map((line) => (line === '' ? '' : `${indent}${line}`)).join('\n'));
      }
    }
    if (items.length === 0) return [];
    rich = true;
    return [{ text: items.join('\n'), list: true }];
  };

  const table = (node: HtmlNode, context: Context): Block[] => {
    const rows: HtmlNode[] = [];
    const collect = (parent: HtmlNode): void => {
      for (const child of children(parent)) {
        if (child.nodeType !== ELEMENT) continue;
        const name = nameOf(child);
        if (name === 'TR') rows.push(child);
        else if (name === 'THEAD' || name === 'TBODY' || name === 'TFOOT') collect(child);
      }
    };
    collect(node);
    const cellContext = { ...context, table: true, depth: context.depth + 1 };
    const alignments: string[] = [];
    const grid = rows.slice(0, MAX_TABLE_ROWS).map((row) => {
      visit();
      const cells: string[] = [];
      for (const cell of children(row)) {
        if (cell.nodeType !== ELEMENT || (nameOf(cell) !== 'TD' && nameOf(cell) !== 'TH')) continue;
        visit();
        const at = cells.length;
        if (alignments[at] === undefined) {
          const side = attribute(cell, 'align').toLowerCase() || (/text-align\s*:\s*([a-z]+)/.exec(attribute(cell, 'style').toLowerCase())?.[1] ?? '');
          if (side === 'left' || side === 'center' || side === 'right') alignments[at] = side;
        }
        cells.push(flat(cell, cellContext));
        // A cell that spans several columns is followed by empty ones, so that the rest stays in place.
        const span = Math.min(MAX_TABLE_COLUMNS, Number.parseInt(attribute(cell, 'colspan'), 10) || 1);
        for (let extra = 1; extra < span; extra++) cells.push('');
      }
      return cells.slice(0, MAX_TABLE_COLUMNS);
    });
    const width = Math.max(0, ...grid.map((cells) => cells.length));
    // One column is a list of lines, and a table used to lay a page out has one cell: both are read as text.
    if (grid.length === 0 || width < 2) return blocksOf(node, context);

    const line = (cells: readonly string[]): string =>
      `| ${Array.from({ length: width }, (_unused, index) => cells[index] ?? '').join(' | ')} |`;
    const rule = Array.from({ length: width }, (_unused, index) => {
      const side = alignments[index];
      return side === 'center' ? ':---:' : side === 'right' ? '---:' : side === 'left' ? ':---' : '---';
    });
    rich = true;
    return [{ text: [line(grid[0] ?? []), `| ${rule.join(' | ')} |`, ...grid.slice(1).map(line)].join('\n'), list: false }];
  };

  const block = (node: HtmlNode, context: Context): Block[] => {
    visit();
    if (context.depth > MAX_DEPTH) return paragraphs(escapeText(rawText(node).replace(/\s+/g, ' '), context.table));
    const name = nameOf(node);
    switch (name) {
      case 'H1':
      case 'H2':
      case 'H3':
      case 'H4':
      case 'H5':
      case 'H6': {
        const title = flat(node, context);
        if (title === '') return [];
        rich = true;
        return [{ text: `${'#'.repeat(Number(name.charAt(1)))} ${title}`, list: false }];
      }
      case 'UL':
      case 'OL':
        return list(node, name === 'OL', context);
      case 'LI':
        rich = true;
        return [{ text: listItem(node, '-', context), list: true }];
      case 'BLOCKQUOTE': {
        const quoted = join(blocksOf(node, context));
        if (quoted === '') return [];
        rich = true;
        return [{ text: quoted.split('\n').map((line) => (line === '' ? '>' : `> ${line}`)).join('\n'), list: false }];
      }
      case 'PRE': {
        const code = rawText(node).replace(/\r\n?/g, '\n').replace(/\n+$/, '');
        if (code.trim() === '') return [];
        const holder = [node, ...children(node)].find((each) => each.nodeType === ELEMENT && /(?:^|\s)(?:language|lang|highlight-source)-/.test(attribute(each, 'class')));
        const language = holder ? (/(?:^|\s)(?:language|lang|highlight-source)-([A-Za-z0-9_+#.-]{1,40})/.exec(attribute(holder, 'class'))?.[1] ?? '') : '';
        const longest = Math.max(2, ...(code.match(/`+/g) ?? []).map((run) => run.length));
        const fence = '`'.repeat(longest + 1);
        rich = true;
        return [{ text: `${fence}${language}\n${code}\n${fence}`, list: false }];
      }
      case 'HR':
        rich = true;
        return [{ text: '---', list: false }];
      case 'TABLE':
        return table(node, context);
      case 'DT': {
        const term = flat(node, context);
        if (term === '') return [];
        rich = true;
        return [{ text: wrap(term, '**'), list: false }];
      }
      default:
        return blocksOf(node, context);
    }
  };

  try {
    const start: Context = { bold: false, italic: false, strike: false, link: false, table: false, depth: 0 };
    const markdown = join(isInline(root, start) ? paragraphs(inline(root, start)) : blocksOf(root, start));
    return { markdown, rich: rich && markdown.trim() !== '' };
  } catch (error) {
    if (error instanceof TooLarge) return { markdown: '', rich: false };
    throw error;
  }
}
