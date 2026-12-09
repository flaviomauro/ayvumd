// Markdown written as HTML, as text: what "Copy as Formatted Text" puts on the clipboard and
// what "Export to HTML" saves.
//
// The HTML is written here from what the Markdown is read as: only the elements below are ever
// written, with no attribute taken from the document but an address that passed a check, and the
// text of the document is always escaped. What each use writes differently (a link, a picture,
// a heading, a diagram) is a method of its own, for that use to write in its way.
import type { SyntaxNode, Tree } from '@lezer/common';
import { normalizeNoteLabel } from '../shared/footnotes';
import { texOf } from '../shared/math';
import { unread } from '../shared/parseGuard';
import { markdownParser } from '../shared/syntax';
import { normalizeHref } from './destination';
import { isVisible, MAX_BLOCK_LENGTH, parseFragment, readBlock, readOpener, type Align, type HtmlCell, type HtmlPart, type HtmlTable, type Piece } from './htmlSubset';
import { renderInline, renderNode, type InlineNode, type ListNode } from './inlineRender';
import { alertOf, type AlertKind } from './livePreview/alerts';
import type { Footnotes } from './livePreview/footnotes';
import type { References } from './livePreview/references';
import { cellText, HEADER, parseTable } from './tableModel';

export interface WriterContext {
  /** The link definitions and the notes of the whole document: what is written may refer to them. */
  references: References;
  footnotes: Footnotes;
  /** Whether what is written between dollars is a formula. */
  math: boolean;
  /** The title an alert of this kind is given. */
  alertTitle: (kind: AlertKind) => string;
}

/**
 * Reads Markdown for a writer: the same Markdown the editor reads, without its front matter. Text
 * that cannot be read comes back with no structure, for `HtmlWriter.whole` to write as it is.
 */
export function parseMarkdown(source: string, math: boolean): Tree {
  return markdownParser(math).parse(source);
}

/** A box of a task list, empty and ticked. Written by their numbers: this file holds only plain characters. */
const BOX = String.fromCodePoint(0x2610);
const TICKED_BOX = String.fromCodePoint(0x2611);

const ESCAPES: Readonly<Record<string, string>> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

export function escapeText(text: string): string {
  return text.replace(/[&<>]/g, (char) => ESCAPES[char]!);
}

export function escapeAttribute(text: string): string {
  return text.replace(/[&<>"]/g, (char) => ESCAPES[char]!);
}

/** True for an address that is one word: no space and no character that is not seen. */
export function isOneWord(address: string): boolean {
  for (let index = 0; index < address.length; index++) {
    if (address.charCodeAt(index) <= 32 || address.charCodeAt(index) === 127) return false;
  }
  return address !== '';
}

/**
 * The address as it may be written anywhere, or null: one of the web or of mail, which means the
 * same wherever what is written goes. A file of the project, a section of the document and any
 * other kind of address mean nothing there.
 */
export function webAddress(raw: string): string | null {
  const href = normalizeHref(raw);
  return /^(?:https?:\/\/[^/?#]|mailto:.)/i.test(href) && isOneWord(href) ? href : null;
}

/** The name of a file, without the folders before it and without what follows "?" or "#". */
export function fileName(address: string): string {
  const path = normalizeHref(address).split(/[?#]/)[0]!.replace(/\\/g, '/');
  return path.slice(path.lastIndexOf('/') + 1);
}

/** How deep blocks are followed inside other blocks (a quote in a quote, a list in a list); what is deeper is written as its text. */
export const MAX_NESTING = 64;

export type ImageNode = Extract<InlineNode, { tag: 'img' }>;
export type NoteNode = Extract<InlineNode, { tag: 'note' }>;

/**
 * Writes Markdown as HTML. As it is, it writes for a place that knows nothing of the document:
 * a link or a picture is written only with an address of the web, a formula as it is typed, a
 * diagram as its code and a section that opens and closes as its name and what it holds.
 */
export class HtmlWriter {
  /** How many blocks the ones being written are inside of. */
  private depth = 0;
  /** The notes the text refers to, as they are written, by their numbers: they go to the end of what is written (see `whole`). */
  private readonly gathered = new Map<number, string>();

  constructor(
    protected readonly source: string,
    protected readonly context: WriterContext,
  ) {}

  protected slice(node: { from: number; to: number }): string {
    return this.source.slice(node.from, node.to);
  }

  /**
   * The text of a block without what a quote puts before each of its lines: the first line of a
   * block starts after the marks, the others are written with them.
   */
  protected unquoted(node: SyntaxNode): string {
    const text = this.slice(node);
    let quotes = 0;
    for (let parent = node.parent; parent; parent = parent.parent) if (parent.name === 'Blockquote') quotes += 1;
    if (quotes === 0 || !text.includes('\n')) return text;
    // No more marks than there are quotes around the block: one more would be of the text itself.
    const lead = new RegExp(`^(?:[ \\t]*>[ \\t]?){1,${quotes}}`);
    return text
      .split('\n')
      .map((line, index) => (index === 0 ? line : line.replace(lead, '')))
      .join('\n');
  }

  // -------------------------------------------------------------------------------------------
  // What is written in the text

  /** A link around what it holds; what it holds alone, when the address is not one to write. */
  protected link(href: string, inner: string): string {
    const address = webAddress(href);
    return address ? `<a href="${escapeAttribute(address)}">${inner}</a>` : inner;
  }

  /** The element of a picture at `src`, an address already checked. */
  protected imageElement(src: string, node: ImageNode): string {
    const size = [node.width ? `width:${node.width}` : '', node.height ? `height:${node.height}` : ''].filter((part) => part !== '').join(';');
    let out = `<img src="${escapeAttribute(src)}" alt="${escapeAttribute(node.alt)}"`;
    if (node.title) out += ` title="${escapeAttribute(node.title)}"`;
    if (size !== '') out += ` style="${escapeAttribute(size)}"`;
    return `${out}>`;
  }

  /** What stands for a picture that cannot be shown where this goes: what it shows, said in words. */
  protected imageText(node: ImageNode): string {
    return escapeText(node.alt.trim() || fileName(node.src));
  }

  protected picture(node: ImageNode): string {
    const src = webAddress(node.src);
    return src ? this.imageElement(src, node) : this.imageText(node);
  }

  /** The number that refers to a note. */
  protected noteMark(node: NoteNode): string {
    return `<sup>${node.number}</sup>`;
  }

  /** A formula in the text: as it is written, between its marks. */
  protected formula(tex: string, display: boolean): string {
    const mark = display ? '$$' : '$';
    return `<code>${escapeText(`${mark}${tex}${mark}`)}</code>`;
  }

  /** The HTML of text and of what is written in it. */
  inline(nodes: readonly InlineNode[]): string {
    let out = '';
    for (const node of nodes) {
      if (typeof node === 'string') out += escapeText(node);
      else if (node.tag === 'br') out += '<br>';
      else if (node.tag === 'img') out += this.picture(node);
      else if (node.tag === 'note') out += this.noteMark(node);
      else if (node.tag === 'math') out += this.formula(node.tex, node.display);
      else if ('items' in node) out += this.listed(node, (item) => this.inline(item));
      else if (node.tag === 'a') out += this.link(node.href, this.inline(node.children));
      // One of a fixed set of names, never a name taken from the document.
      else out += `<${node.tag}>${this.inline(node.children)}</${node.tag}>`;
    }
    return out;
  }

  protected inlineOf(node: SyntaxNode, from = node.from, to = node.to): string {
    return this.inline(renderNode(node, this.source, this.context.references, this.context.footnotes, from, to)).trim();
  }

  // -------------------------------------------------------------------------------------------
  // HTML written in the document

  /** A paragraph, a division or a heading written as HTML: one of a fixed set of names, and of three ways to align. */
  protected aligned(tag: string, align: Align, inner: string): string {
    return `<${tag}${align === '' ? '' : ` style="text-align:${align}"`}>${inner}</${tag}>`;
  }

  /** A section that opens and closes, read whole from a block of HTML: its name, then what it holds. */
  protected section(summary: string | null, inner: string, _open: boolean): string {
    return `${summary === null ? '' : `<p><strong>${summary}</strong></p>`}${inner}`;
  }

  /** A list written as HTML, around what each of its items holds: one of two names, and a number. */
  protected listed<Item>(list: ListNode<Item>, write: (item: Item[]) => string): string {
    const start = list.tag === 'ol' && list.start !== undefined ? ` start="${list.start}"` : '';
    return `<${list.tag}${start}>${list.items.map((item) => `<li>${write(item).trim()}</li>`).join('')}</${list.tag}>`;
  }

  /** The element of a table written as HTML, around its caption and its rows; `centered` when it asks to stand in the middle. */
  protected tableBox(inner: string, centered: boolean): string {
    return `<table style="border-collapse:collapse${centered ? ';margin-left:auto;margin-right:auto' : ''}">${inner}</table>`;
  }

  /** A table written as HTML: its caption, and its rows in the part of the table each one is of. */
  private htmlTable(table: HtmlTable): string {
    const spans = (cell: HtmlCell): string => `${cell.columns > 1 ? ` colspan="${cell.columns}"` : ''}${cell.rows > 1 ? ` rowspan="${cell.rows}"` : ''}`;
    const group = (name: 'thead' | 'tbody' | 'tfoot', rows: readonly HtmlCell[][]): string => {
      if (rows.length === 0) return '';
      const written = rows.map((cells) => `<tr>${cells.map((cell) => this.cell(cell.header ? 'th' : 'td', cell.align, this.parts(cell.children).trim(), spans(cell))).join('')}</tr>`);
      return `<${name}>${written.join('')}</${name}>`;
    };
    const caption = table.caption ? `<caption>${this.parts(table.caption).trim()}</caption>` : '';
    return this.tableBox(`${caption}${group('thead', table.head)}${group('tbody', table.body)}${group('tfoot', table.foot)}`, table.centered);
  }

  /** The HTML of what a block of HTML of the document is read as (see htmlSubset.ts). */
  protected parts(parts: readonly HtmlPart[]): string {
    let out = '';
    for (const part of parts) {
      if (typeof part === 'string') out += this.inline([part]);
      else if (part.tag === 'details') out += this.section(part.summary ? this.parts(part.summary) : null, this.parts(part.children), part.open);
      else if (part.tag === 'table') out += this.htmlTable(part);
      else if (part.tag === 'pre') out += `<pre>${this.inline(part.children)}</pre>`;
      else if ('items' in part) out += this.listed(part, (item: HtmlPart[]) => this.parts(item));
      else if ('align' in part) out += this.aligned(part.tag, part.align, this.parts(part.children));
      else out += this.inline([part]);
    }
    return out;
  }

  /** The lines that start a section whose content comes next in the document, as what it is. */
  protected sectionStart(summary: string, _open: boolean): string {
    return summary === '' ? '' : `<p><strong>${summary}</strong></p>`;
  }

  /** The line that ends such a section. */
  protected sectionEnd(): string {
    return '';
  }

  /** One of the pieces a block of HTML is made of. */
  protected piece(piece: Piece, text: string): string {
    if (piece.kind === 'html') {
      const parts = parseFragment(text);
      return parts ? this.parts(parts) : this.written(text);
    }
    if (piece.kind === 'close') return this.sectionEnd();
    const opener = readOpener(text);
    return this.sectionStart(this.parts(opener?.summary ?? []), piece.open);
  }

  protected html(node: SyntaxNode): string {
    const text = this.unquoted(node);
    if (text.length > MAX_BLOCK_LENGTH) return this.written(text);
    let out = '';
    let at = 0;
    /** The lines between two pieces: as they are written, unless they are read as something that is not seen (a comment). */
    const between = (to: number): void => {
      const lines = text.slice(at, to);
      if (lines.trim() === '') return;
      const parts = parseFragment(lines);
      if (parts === null || isVisible(parts)) out += this.written(lines);
    };
    for (const piece of readBlock(text)) {
      between(piece.from);
      out += this.piece(piece, text.slice(piece.from, piece.to));
      at = piece.to;
    }
    between(text.length);
    return out;
  }

  // -------------------------------------------------------------------------------------------
  // Blocks

  /** The text of the document as it is written, where it is read as nothing else. */
  protected written(text: string): string {
    return text.trim() === '' ? '' : `<p>${escapeText(text.trim()).replace(/\n/g, '<br>')}</p>`;
  }

  /** The lines of code of a block: what is between its marks, without what a quote or a list puts before each line. */
  private code(node: SyntaxNode): string {
    return node
      .getChildren('CodeText')
      .map((text) => this.slice(text))
      .join('');
  }

  protected headingElement(_node: SyntaxNode, level: number, inner: string): string {
    return `<h${level}>${inner}</h${level}>`;
  }

  private heading(node: SyntaxNode, level: number): string {
    const marks = node.getChildren('HeaderMark');
    const setext = node.name.startsWith('Setext');
    const from = setext ? node.from : (marks[0]?.to ?? node.from);
    // The line under a heading starts, inside a quote, with the mark of the quote: the text ends on the line before.
    const under = setext && marks[0] ? this.source.lastIndexOf('\n', marks[0].from) : -1;
    const to = setext ? (under < 0 ? (marks[0]?.from ?? node.to) : under) : marks.length > 1 ? marks[marks.length - 1]!.from : node.to;
    return this.headingElement(node, level, this.inlineOf(node, from, Math.max(from, to)));
  }

  /**
   * A cell of a table, of the header or of a row, with the way it is aligned. `spans` is what a
   * cell of a table written as HTML says of the columns and rows it takes, as attributes.
   */
  protected cell(tag: 'th' | 'td', align: Align, inner: string, spans = ''): string {
    const style = 'border:1px solid #999;padding:4px 8px';
    return `<${tag}${spans} style="${align ? `${style};text-align:${align}` : style}">${inner}</${tag}>`;
  }

  protected tableElement(head: string, body: string): string {
    return `<table style="border-collapse:collapse"><thead>${head}</thead>${body === '' ? '' : `<tbody>${body}</tbody>`}</table>`;
  }

  private table(node: SyntaxNode): string {
    const text = this.slice(node);
    const table = parseTable(text);
    if (!table) return this.written(text);
    const cell = (tag: 'th' | 'td', row: number, column: number): string => {
      const inner = this.inline(renderInline(cellText(table, row, column), this.context.references, this.context.footnotes, this.context.math));
      return this.cell(tag, table.align[column] ?? '', inner);
    };
    const columns = Array.from({ length: table.columns }, (_, column) => column);
    const head = `<tr>${columns.map((column) => cell('th', HEADER, column)).join('')}</tr>`;
    const body = table.rows.map((_, row) => `<tr>${columns.map((column) => cell('td', row, column)).join('')}</tr>`).join('');
    return this.tableElement(head, body);
  }

  /** A quote that opens with the mark of an alert: its title, then what it says. */
  protected alert(_kind: AlertKind, title: string, inner: string): string {
    return `<blockquote><p><strong>${escapeText(title)}</strong></p>${inner}</blockquote>`;
  }

  private quote(node: SyntaxNode): string {
    const text = this.slice(node);
    const line = text.indexOf('\n');
    const alert = alertOf(line < 0 ? text : text.slice(0, line));
    if (!alert) {
      const notes = this.gathered.size;
      const inner = this.blocks(node);
      // A quote that held nothing but notes, which went to the end, is not left behind empty.
      return inner === '' && this.gathered.size > notes ? '' : `<blockquote>${inner}</blockquote>`;
    }
    // The marker of the alert is the first line of its first paragraph: the title takes its place.
    return this.alert(alert.kind, this.context.alertTitle(alert.kind), this.blocks(node, node.from + alert.to));
  }

  /** A task of a list: whether it is done, and what it is. */
  protected task(ticked: boolean, inner: string): string {
    return `${ticked ? TICKED_BOX : BOX} ${inner}`;
  }

  /** An item of a list, around what it holds; `task` when it is a task. */
  protected item(inner: string, _task: boolean): string {
    return `<li>${inner}</li>`;
  }

  private list(node: SyntaxNode): string {
    const ordered = node.name === 'OrderedList';
    const items = node.getChildren('ListItem');
    const first = items[0]?.getChild('ListMark');
    const number = ordered && first ? Number.parseInt(this.slice(first), 10) : 1;
    const start = ordered && Number.isSafeInteger(number) && number !== 1 ? ` start="${number}"` : '';
    // A list written with blank lines between its items is one of paragraphs; any other, of lines.
    const loose = /\n[ \t>]*\n/.test(this.slice(node).trimEnd());
    const tag = ordered ? 'ol' : 'ul';
    const written: string[] = [];
    for (const item of items) {
      const notes = this.gathered.size;
      const inner = this.blocks(item, item.from, !loose);
      // An item that held nothing but a note, which went to the end, is not left behind empty.
      if (inner === '' && this.gathered.size > notes) continue;
      written.push(this.item(inner, item.getChild('Task') !== null));
    }
    return written.length === 0 ? '' : `<${tag}${start}>${written.join('')}</${tag}>`;
  }

  /** A block of code between fences: `language` is what its first line names, and may be empty. */
  protected fenced(language: string, code: string): string {
    return this.codeBlock(language, escapeText(code));
  }

  /** The element of a block of code: `inner` is its code as the page holds it, already escaped. */
  protected codeBlock(language: string, inner: string): string {
    return `<pre><code${language === '' ? '' : ` class="language-${language}"`}>${inner}</code></pre>`;
  }

  /** A formula on lines of its own: as it is written, between its marks. */
  protected formulaBlock(tex: string): string {
    return `<pre><code>${escapeText(`$$\n${tex}\n$$`)}</code></pre>`;
  }

  /**
   * A note as it is written where it stands, after `mark`: its number or, for one nothing refers
   * to, its label. `inner` is what its first paragraph holds, which stands on the line of the
   * mark, and `rest` the blocks that follow it; either may be empty.
   */
  private noteWhereItIs(mark: string, inner: string, rest: string): string {
    return `<p><sup>${mark}</sup>${inner === '' ? '' : ` ${inner}`}</p>${rest === '' ? '' : `\n${rest}`}`;
  }

  /** A note the text refers to, by the number `number`, as it is written among the notes at the end. */
  protected noteElement(number: number, inner: string, rest: string): string {
    return this.noteWhereItIs(String(number), inner, rest);
  }

  /**
   * What was written, with the notes the text refers to after it, in the order of their numbers:
   * below a rule, when something was written before them.
   */
  protected withNotes(body: string, notes: readonly string[]): string {
    return `${body === '' ? '' : `${body}\n<hr>\n`}${notes.join('\n')}`;
  }

  private note(node: SyntaxNode): string {
    const label = node.getChild('FootnoteLabel');
    if (!label) return this.written(this.unquoted(node));
    const name = this.source.slice(label.from + 2, label.to - 2);
    // The first block of a note is usually a paragraph, on the line of the label or right below it.
    let first = label.nextSibling;
    while (first && (first.name === 'QuoteMark' || first.name === 'ListMark')) first = first.nextSibling;
    const opening = first?.name === 'Paragraph' ? first : null;
    const inner = opening ? this.inlineOf(opening) : '';
    const rest = this.blocks(node, opening ? opening.to : label.to);
    const number = this.context.footnotes.get(normalizeNoteLabel(name))?.number;
    // A note nothing refers to stays where it is written, with its label; and so does a second
    // note of a label, which is no note of the document. The others are gathered at the end, as
    // a page that is read has them.
    if (number === undefined) return this.noteWhereItIs(escapeText(name), inner, rest);
    if (this.gathered.has(number)) return this.noteWhereItIs(String(number), inner, rest);
    this.gathered.set(number, this.noteElement(number, inner, rest));
    return '';
  }

  /** A paragraph, from `from` on: what it holds, as a line of its item when `tight`. */
  protected paragraph(node: SyntaxNode, from: number, tight: boolean): string {
    const text = this.inlineOf(node, from);
    return text === '' || tight ? text : `<p>${text}</p>`;
  }

  /**
   * All of what was read: its blocks or, for text that could not be read and came back with no
   * structure (see parseGuard.ts), the text as it is written. Nothing of it is left out.
   */
  whole(tree: Tree): string {
    if (unread(tree)) return this.written(this.source);
    const body = this.blocks(tree.topNode);
    const notes = [...this.gathered].sort(([one], [other]) => one - other).map(([, note]) => note);
    this.gathered.clear();
    return notes.length === 0 ? body : this.withNotes(body, notes);
  }

  /**
   * The blocks `parent` holds, from `from` on. With `tight`, a paragraph is written as a line of
   * its item, as in a list written without blank lines.
   */
  blocks(parent: SyntaxNode, from = parent.from, tight = false): string {
    // A document written to be followed without end is not: no text needs so many levels.
    if (this.depth >= MAX_NESTING) return this.written(this.source.slice(from, parent.to));
    this.depth += 1;
    try {
      return this.children(parent, from, tight);
    } finally {
      this.depth -= 1;
    }
  }

  private children(parent: SyntaxNode, from: number, tight: boolean): string {
    const out: string[] = [];
    for (let node = parent.firstChild; node; node = node.nextSibling) {
      if (node.to <= from) continue;
      const start = Math.max(node.from, from);
      const heading = /^(?:ATX|Setext)Heading([1-6])$/.exec(node.name);
      if (heading) {
        out.push(this.heading(node, Number(heading[1])));
        continue;
      }
      switch (node.name) {
        case 'Paragraph':
          out.push(this.paragraph(node, start, tight));
          break;
        case 'Task': {
          const marker = node.getChild('TaskMarker');
          const ticked = marker ? /[xX]/.test(this.slice(marker)) : false;
          const text = this.task(ticked, this.inlineOf(node, marker?.to ?? node.from));
          out.push(tight ? text : `<p>${text}</p>`);
          break;
        }
        case 'Blockquote':
          out.push(this.quote(node));
          break;
        case 'BulletList':
        case 'OrderedList':
          out.push(this.list(node));
          break;
        case 'FencedCode': {
          const info = node.getChild('CodeInfo');
          out.push(this.fenced(info ? (/^[A-Za-z0-9_+#.-]+/.exec(this.slice(info))?.[0] ?? '') : '', this.code(node)));
          break;
        }
        case 'CodeBlock':
          out.push(this.fenced('', this.code(node)));
          break;
        case 'MathBlock': {
          const tex = texOf(node, (from, to) => this.source.slice(from, to));
          if (tex !== '') out.push(this.formulaBlock(tex));
          break;
        }
        case 'HorizontalRule':
          out.push('<hr>');
          break;
        case 'Table':
          out.push(this.table(node));
          break;
        case 'HTMLBlock':
          out.push(this.html(node));
          break;
        case 'FootnoteDefinition':
          out.push(this.note(node));
          break;
        // What marks a block, and what is written for the document and not for who reads it.
        case 'QuoteMark':
        case 'ListMark':
        case 'FootnoteLabel':
        case 'LinkReference':
        case 'CommentBlock':
        case 'ProcessingInstructionBlock':
          break;
        default:
          out.push(this.written(this.unquoted(node)));
      }
    }
    return out.filter((block) => block !== '').join(tight ? '' : '\n');
  }
}
