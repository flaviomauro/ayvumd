// Reads the YAML front matter of a document as a list of properties, and computes the smallest
// text changes for each edit. Nothing here reformats the YAML: only the characters that must
// change are touched, and what cannot be shown as fields is kept as it is written.
// No dependency on the DOM or on the editor: the YAML is read with the parser the editor already
// has for highlighting it.

import { yamlLanguage } from '@codemirror/lang-yaml';
import type { SyntaxNode } from '@lezer/common';
import { guarded } from '../shared/parseGuard';
import type { TextChange } from './tableModel';

/** How a scalar is written: bare, between single quotes or between double quotes. */
export type Quote = 'plain' | 'single' | 'double';

export interface Scalar {
  /** The text the scalar stands for, without quotes and escapes. */
  text: string;
  from: number;
  to: number;
  quote: Quote;
}

export type Value =
  /** One value. `boolean` is what a bare true or false says, for a check box; null otherwise. */
  | { kind: 'scalar'; scalar: Scalar; boolean: boolean | null }
  /** Nothing written after the name. */
  | { kind: 'empty' }
  /** A list written on one line: [a, b]. */
  | { kind: 'list'; items: Scalar[]; from: number; to: number }
  /** A block of text ("|" keeps its lines, ">" joins them): `text` has its lines as written, without their indentation. */
  | { kind: 'text'; text: string; shown: string; folded: boolean; indent: string; from: number; to: number }
  /** A group of properties or a list with one item per line: the rows that follow, one level in. */
  | { kind: 'group' }
  /** YAML the table does not show as fields: shown as it is written, and edited as text. */
  | { kind: 'raw'; text: string; from: number; to: number };

export interface Row {
  /** A named property, or an item of a list with one item per line. */
  kind: 'pair' | 'item';
  depth: number;
  /** The name of a property; null for an item. */
  key: Scalar | null;
  value: Value;
  /** Where a value goes when there is none: right after the colon or the dash. */
  after: number;
  /** Start of the first line of the row and end of the last line that belongs to it, rows below it included. */
  from: number;
  to: number;
  /** The white space its first line starts with. */
  indent: string;
}

export interface FrontMatter {
  source: string;
  /** Where the YAML starts, after the opening line, and where the closing line starts. */
  bodyFrom: number;
  bodyTo: number;
  rows: Row[];
}

const OPENING = '---\n';
const CLOSING = '---';
const BOOLEAN = /^(?:true|True|TRUE|false|False|FALSE)$/;

/** What a backslash and the character after it stand for, between double quotes. */
const ESCAPES: Readonly<Record<string, number>> = {
  '0': 0,
  a: 7,
  b: 8,
  t: 9,
  '\t': 9,
  n: 10,
  v: 11,
  f: 12,
  r: 13,
  e: 27,
  ' ': 32,
  '"': 34,
  '/': 47,
  '\\': 92,
  N: 0x85,
  _: 0xa0,
  L: 0x2028,
  P: 0x2029,
};
const HEX_ESCAPES: Readonly<Record<string, number>> = { x: 2, u: 4, U: 8 };

/** Lines that follow each other are one line; an empty line between them is a line break. */
function fold(lines: readonly string[]): string {
  let text = '';
  let breaks = 0;
  let started = false;
  for (const line of lines) {
    if (line === '') {
      breaks++;
      continue;
    }
    text = started ? text + (breaks > 0 ? '\n'.repeat(breaks) : ' ') + line : line;
    started = true;
    breaks = 0;
  }
  return text;
}

/** The lines of a scalar that goes on over several lines, without the white space around the breaks. */
function foldedLines(text: string): string {
  if (!text.includes('\n')) return text;
  return fold(text.split('\n').map((line, index) => (index === 0 ? line.trimEnd() : line.trim())));
}

function decodeDouble(inner: string): string | null {
  let text = '';
  for (let index = 0; index < inner.length; index++) {
    const char = inner[index]!;
    if (char === '\n') {
      // A line break is a space; each empty line after it is a line break.
      text = text.replace(/[ \t]+$/, '');
      let breaks = 1;
      for (;;) {
        while (inner[index + 1] === ' ' || inner[index + 1] === '\t') index++;
        if (inner[index + 1] !== '\n') break;
        index++;
        breaks++;
      }
      text += breaks === 1 ? ' ' : '\n'.repeat(breaks - 1);
      continue;
    }
    if (char !== '\\') {
      text += char;
      continue;
    }
    const next = inner[++index];
    if (next === undefined) return null;
    if (next === '\n') {
      // An escaped line break joins the two lines.
      while (inner[index + 1] === ' ' || inner[index + 1] === '\t') index++;
      continue;
    }
    const digits = HEX_ESCAPES[next];
    if (digits !== undefined) {
      const hex = inner.slice(index + 1, index + 1 + digits);
      if (hex.length !== digits || !/^[0-9a-fA-F]+$/.test(hex)) return null;
      const code = Number.parseInt(hex, 16);
      if (code > 0x10ffff) return null;
      text += String.fromCodePoint(code);
      index += digits;
      continue;
    }
    const code = ESCAPES[next];
    if (code === undefined) return null;
    text += String.fromCharCode(code);
  }
  return text;
}

/** The scalar a node of the tree holds, or null when the node is not one the table can show. */
function scalarOf(yaml: string, node: SyntaxNode, base: number): Scalar | null {
  const raw = yaml.slice(node.from, node.to);
  const span = { from: base + node.from, to: base + node.to };
  if (node.name === 'Literal') return { text: foldedLines(raw), quote: 'plain', ...span };
  if (node.name !== 'QuotedLiteral' || raw.length < 2 || raw[0] !== raw[raw.length - 1]) return null;
  const inner = raw.slice(1, -1);
  if (raw[0] === "'") return { text: foldedLines(inner).replace(/''/g, "'"), quote: 'single', ...span };
  if (raw[0] !== '"') return null;
  const text = decodeDouble(inner);
  return text === null ? null : { text, quote: 'double', ...span };
}

/** True for a character a line of YAML cannot hold as it is. */
function isControl(code: number): boolean {
  return code < 0x20 || code === 0x7f || code === 0x85 || code === 0x2028 || code === 0x2029;
}

function hasControl(text: string): boolean {
  for (let index = 0; index < text.length; index++) if (isControl(text.charCodeAt(index))) return true;
  return false;
}

/** True when the text can be written bare and be read back as the same text. */
function isPlainSafe(text: string, inList: boolean): boolean {
  if (text === '' || text !== text.trim() || hasControl(text)) return false;
  const first = text[0]!;
  if ('?:,[]{}#&*!|>\'"%@`'.includes(first)) return false;
  if (first === '-' && (text.length === 1 || text[1] === ' ')) return false;
  // At the start of a line these two would end the YAML.
  if (text.startsWith('---') || text.startsWith('...')) return false;
  if (text.includes(': ') || text.includes(' #') || text.endsWith(':')) return false;
  return !inList || !/[,[\]{}]/.test(text);
}

function doubleQuoted(text: string): string {
  let inner = '';
  for (let index = 0; index < text.length; index++) {
    const char = text[index]!;
    const code = text.charCodeAt(index);
    if (char === '"' || char === '\\') inner += `\\${char}`;
    else if (char === '\n') inner += '\\n';
    else if (char === '\t') inner += '\\t';
    else if (char === '\r') inner += '\\r';
    else if (isControl(code)) inner += code < 0x100 ? `\\x${code.toString(16).padStart(2, '0')}` : `\\u${code.toString(16).padStart(4, '0')}`;
    else inner += char;
  }
  return `"${inner}"`;
}

/**
 * A text as YAML writes it. The way it was written before is kept when it can be: a value that
 * was between quotes stays between quotes, and a bare one gets quotes only when it needs them.
 */
export function encodeScalar(text: string, quote: Quote, inList = false): string {
  if (quote === 'single' && !hasControl(text)) return `'${text.replace(/'/g, "''")}'`;
  if (quote === 'plain' && isPlainSafe(text, inList)) return text;
  return doubleQuoted(text);
}

/** The smallest change that has the same effect: what the old and the new text share at both ends is left alone. */
function narrowed(source: string, change: TextChange): TextChange | null {
  const before = source.slice(change.from, change.to);
  const after = change.insert;
  if (before === after) return null;
  const most = Math.min(before.length, after.length);
  let start = 0;
  while (start < most && before.charCodeAt(start) === after.charCodeAt(start)) start++;
  let end = 0;
  while (end < most - start && before.charCodeAt(before.length - 1 - end) === after.charCodeAt(after.length - 1 - end)) end++;
  // Never between the two halves of a character written as a pair.
  const isHigh = (code: number): boolean => code >= 0xd800 && code <= 0xdbff;
  if (start > 0 && isHigh(before.charCodeAt(start - 1))) start--;
  if (end > 0 && isHigh(before.charCodeAt(before.length - 1 - end))) end--;
  return { from: change.from + start, to: change.to - end, insert: after.slice(start, after.length - end) };
}

class Reader {
  readonly rows: Row[] = [];
  /** True once a text between quotes was found that is never closed: the YAML after it is not what it seems. */
  broken = false;

  constructor(
    private readonly yaml: string,
    /** Where the YAML starts in the source of the block. */
    private readonly base: number,
  ) {}

  private lineStart(position: number): number {
    return this.yaml.lastIndexOf('\n', position - 1) + 1;
  }

  private lineEnd(position: number): number {
    const end = this.yaml.indexOf('\n', position);
    return end < 0 ? this.yaml.length : end;
  }

  /** The white space before `position` on its line, or null when something else is written there. */
  private indentAt(position: number): string | null {
    const indent = this.yaml.slice(this.lineStart(position), position);
    return /^ *$/.test(indent) ? indent : null;
  }

  /**
   * YAML shown as it is written. Its lines after the first lose the indentation of the row
   * (`indent` columns), or of the value itself when it starts on a line of its own.
   */
  private raw(node: SyntaxNode, indent: number): Value {
    const column = node.from - this.lineStart(node.from);
    const own = this.indentAt(node.from) !== null;
    const less = own ? column : indent;
    const lines = this.yaml.slice(node.from, node.to).split('\n');
    const text = lines.map((line, index) => (index === 0 ? line : line.slice(Math.min(less, line.length - line.trimStart().length)))).join('\n');
    return { kind: 'raw', text, from: this.base + node.from, to: this.base + node.to };
  }

  /** The scalar of a node. A text between quotes that is never closed runs to the end of the YAML, line break included. */
  private read(node: SyntaxNode): Scalar | null {
    if (node.name === 'QuotedLiteral' && node.to === this.yaml.length) this.broken = true;
    return scalarOf(this.yaml, node, this.base);
  }

  private scalar(node: SyntaxNode, indent: number): Value {
    const scalar = this.read(node);
    if (!scalar) return this.raw(node, indent);
    const bare = scalar.quote === 'plain' && BOOLEAN.test(scalar.text);
    return { kind: 'scalar', scalar, boolean: bare ? scalar.text.toLowerCase() === 'true' : null };
  }

  private list(node: SyntaxNode, indent: number): Value {
    if (this.yaml.slice(node.from, node.to).includes('\n')) return this.raw(node, indent);
    const items: Scalar[] = [];
    for (let child = node.firstChild; child; child = child.nextSibling) {
      if (child.name !== 'Item') continue;
      const only = child.firstChild;
      const scalar = only && !only.nextSibling ? this.read(only) : null;
      if (!scalar) return this.raw(node, indent);
      items.push(scalar);
    }
    return { kind: 'list', items, from: this.base + node.from, to: this.base + node.to };
  }

  private block(node: SyntaxNode, indent: number): Value {
    const raw = (): Value => this.raw(node, indent);
    const header = node.getChild('BlockLiteralHeader');
    const content = node.getChild('BlockLiteralContent');
    const mark = header ? this.yaml.slice(header.from, header.to) : '';
    // An explicit indentation ("|2") says that the first line may start with spaces of its own.
    if (!header || !content || content.from === content.to || /\d/.test(mark)) return raw();
    const lines = this.yaml.slice(content.from, content.to).split('\n');
    const first = lines.find((line) => line.trim() !== '');
    if (first === undefined) return raw();
    const inset = first.slice(0, first.length - first.trimStart().length);
    const bare: string[] = [];
    for (const line of lines) {
      if (line.trim() === '') bare.push('');
      else if (inset !== '' && line.startsWith(inset)) bare.push(line.slice(inset.length));
      else return raw();
    }
    // The block ends at its last line that has text: the empty lines after it are left alone.
    let end = content.to;
    while (bare.length > 1 && bare[bare.length - 1] === '') {
      bare.pop();
      end -= lines.pop()!.length + 1;
    }
    const folded = mark.startsWith('>');
    return {
      kind: 'text',
      text: bare.join('\n'),
      shown: folded ? foldBlock(bare) : bare.join('\n'),
      folded,
      indent: inset,
      from: this.base + content.from,
      to: this.base + end,
    };
  }

  /**
   * The value written by `node` (none, for nothing written) in a row at this depth, set in by
   * `indent` columns. The rows of a group are added to the list.
   */
  private value(node: SyntaxNode | null, depth: number, indent: number): Value {
    if (!node) return { kind: 'empty' };
    switch (node.name) {
      case 'Literal':
      case 'QuotedLiteral':
        return this.scalar(node, indent);
      case 'FlowSequence':
        return this.list(node, indent);
      case 'BlockLiteral':
        return this.block(node, indent);
      case 'BlockMapping':
      case 'BlockSequence': {
        const mark = this.rows.length;
        const read = node.name === 'BlockMapping' ? this.mapping(node, depth + 1) : this.sequence(node, depth + 1);
        if (read) return { kind: 'group' };
        this.rows.length = mark;
        return this.raw(node, indent);
      }
      default:
        return this.raw(node, indent);
    }
  }

  /** Adds a row for each property of a mapping. False when the mapping is not a plain list of names and values. */
  mapping(node: SyntaxNode, depth: number): boolean {
    for (let child = node.firstChild; child; child = child.nextSibling) {
      if (child.name === 'Comment') continue;
      if (child.name !== 'Pair') return false;
      const keyNode = child.getChild('Key');
      const colon = child.getChild(':');
      const name = keyNode?.firstChild;
      const key = name && !name.nextSibling ? this.read(name) : null;
      const indent = keyNode ? this.indentAt(keyNode.from) : null;
      if (!keyNode || !colon || !name || !key || indent === null || this.yaml.slice(name.from, name.to).includes('\n')) return false;
      const row: Row = {
        kind: 'pair',
        depth,
        key,
        value: { kind: 'empty' },
        after: this.base + colon.to,
        from: this.base + this.lineStart(keyNode.from),
        to: this.base + this.lineEnd(child.to),
        indent,
      };
      this.rows.push(row);
      let written = colon.nextSibling;
      while (written?.name === 'Comment') written = written.nextSibling;
      row.value = this.value(written, depth, indent.length);
    }
    return true;
  }

  /** Adds a row for each item of a list. False when an item is more than one value. */
  private sequence(node: SyntaxNode, depth: number): boolean {
    let dash: SyntaxNode | null = null;
    for (let child = node.firstChild; child; child = child.nextSibling) {
      if (child.name === 'Comment') continue;
      if (child.name === '-') {
        dash = child;
        continue;
      }
      const indent = dash ? this.indentAt(dash.from) : null;
      const only = child.firstChild;
      if (child.name !== 'Item' || !dash || indent === null || (only && only.nextSibling)) return false;
      const isScalar = only !== null && (only.name === 'Literal' || only.name === 'QuotedLiteral');
      if (only && !isScalar) return false;
      const value: Value = only ? this.scalar(only, indent.length) : { kind: 'empty' };
      if (value.kind === 'raw') return false;
      this.rows.push({
        kind: 'item',
        depth,
        key: null,
        value,
        after: this.base + dash.to,
        from: this.base + this.lineStart(dash.from),
        to: this.base + this.lineEnd(Math.max(dash.to, child.to)),
        indent,
      });
      dash = null;
    }
    return true;
  }
}

/** A block of folded text as it reads: lines join, empty lines and lines set further in keep their breaks. */
function foldBlock(lines: readonly string[]): string {
  let text = '';
  let breaks = 0;
  let previous: string | null = null;
  for (const line of lines) {
    if (line === '') {
      breaks++;
      continue;
    }
    if (previous === null) text = line;
    else if (breaks > 0) text += '\n'.repeat(breaks) + line;
    else text += (line.startsWith(' ') || previous.startsWith(' ') ? '\n' : ' ') + line;
    previous = line;
    breaks = 0;
  }
  return text;
}

let last: { source: string; model: FrontMatter | null } | null = null;

/**
 * The properties of a front matter block: `source` runs from its opening line to its closing
 * line. Null when it is not a list of names and values the table can show (broken YAML, a list
 * or a single value at the top, names that are not plain text, nothing but comments): the block
 * is then left as text.
 */
export function parseFrontMatter(source: string): FrontMatter | null {
  // One document has one front matter, and it is asked for again each time the view is drawn.
  if (last?.source === source) return last.model;
  const model = read(source);
  last = { source, model };
  return model;
}

function read(source: string): FrontMatter | null {
  const closes = source === OPENING + CLOSING || source.endsWith(`\n${CLOSING}`);
  if (!source.startsWith(OPENING) || !closes) return null;
  const bodyFrom = OPENING.length;
  const bodyTo = source.length - CLOSING.length;
  const yaml = source.slice(bodyFrom, bodyTo);
  // Guarded: YAML that its parser fails on, or nests without end, has no tree, and stays as text.
  const tree = guarded(yamlLanguage.parser).parse(yaml);
  let broken = false;
  tree.iterate({
    enter(node) {
      if (node.type.isError) broken = true;
      return !broken;
    },
  });
  if (broken) return null;

  const reader = new Reader(yaml, bodyFrom);
  let documents = 0;
  for (let child = tree.topNode.firstChild; child; child = child.nextSibling) {
    if (child.name === 'Comment') continue;
    if (child.name !== 'Document' || ++documents > 1) return null;
    for (let part = child.firstChild; part; part = part.nextSibling) {
      if (part.name === 'Comment') continue;
      if (part.name !== 'BlockMapping' || reader.rows.length > 0 || !reader.mapping(part, 0)) return null;
    }
  }
  if (reader.broken) return null;
  // Comments are kept and not shown. A block that holds nothing else would be drawn as an empty
  // table with its text out of sight: it stays as text.
  if (reader.rows.length === 0 && yaml.trim() !== '') return null;
  return { source, bodyFrom, bodyTo, rows: reader.rows };
}

/** Text of a cell as the user edits it: the name (column 0) or the value (column 1). */
export function editText(model: FrontMatter, index: number, column: number): string {
  const row = model.rows[index];
  if (!row) return '';
  if (column === 0) return row.key?.text ?? '';
  const { value } = row;
  if (value.kind === 'scalar') return value.scalar.text;
  if (value.kind === 'list') return value.items.map((item) => item.text).join(', ');
  return value.kind === 'text' ? value.text : '';
}

/** True when a cell can be edited in place. A check box, a group and raw YAML cannot. */
export function isEditable(model: FrontMatter, index: number, column: number): boolean {
  const row = model.rows[index];
  if (!row) return false;
  if (column === 0) return row.kind === 'pair';
  const { value } = row;
  if (value.kind === 'scalar') return value.boolean === null;
  // The items of a list are typed with commas between them: one that has a comma cannot be.
  if (value.kind === 'list') return value.items.every((item) => !/[,\n]/.test(item.text));
  return value.kind === 'empty' || value.kind === 'text';
}

/** True when the value of a row is edited on several lines: a block of text, or a value with line breaks in it. */
export function isMultiline(model: FrontMatter, index: number): boolean {
  const value = model.rows[index]?.value;
  return value?.kind === 'text' || (value?.kind === 'scalar' && value.scalar.text.includes('\n'));
}

/** What was typed in a cell of one line: the line breaks a paste may bring are spaces. */
function oneLine(text: string): string {
  return text.replace(/\s*[\r\n]+\s*/g, ' ').trim();
}

/** What was typed in a cell of several lines, without the line breaks the page adds at its end. */
function severalLines(text: string): string {
  return text.replace(/\r\n?/g, '\n').replace(/\n+$/, '');
}

/** The rows that have the same parent as row `index`, by their index. */
function siblings(model: FrontMatter, index: number): number[] {
  const { rows } = model;
  const depth = rows[index]!.depth;
  let first = index;
  while (first > 0 && rows[first - 1]!.depth >= depth) first--;
  const found: number[] = [];
  for (let at = first; at < rows.length && rows[at]!.depth >= depth; at++) {
    if (rows[at]!.depth === depth) found.push(at);
  }
  return found;
}

/** Change that renames a property. Null when nothing changes or the name is not one it may have. */
export function setKey(model: FrontMatter, index: number, text: string): TextChange | null {
  const row = model.rows[index];
  const name = oneLine(text);
  if (!row?.key || name === '' || name === row.key.text) return null;
  // Two properties of a group cannot have the same name.
  if (siblings(model, index).some((at) => at !== index && model.rows[at]!.key?.text === name)) return null;
  return narrowed(model.source, { from: row.key.from, to: row.key.to, insert: encodeScalar(name, row.key.quote) });
}

/** Change that writes a value where there is none: after the colon or the dash, before a comment if there is one. */
function writeAfter(model: FrontMatter, row: Row, encoded: string): TextChange {
  const { source } = model;
  const lineEnd = source.indexOf('\n', row.after);
  const rest = source.slice(row.after, lineEnd < 0 ? source.length : lineEnd);
  const spaces = rest.length - rest.trimStart().length;
  const comment = rest.length > spaces;
  return { from: row.after, to: row.after + spaces, insert: comment ? ` ${encoded} ` : ` ${encoded}` };
}

/**
 * Change that sets the value of a row: one value, or a block of text. An empty text removes a
 * bare value and empties one written between quotes. Null when nothing changes.
 */
export function setValue(model: FrontMatter, index: number, text: string): TextChange | null {
  const row = model.rows[index];
  if (!row) return null;
  const { value } = row;
  const { source } = model;
  if (value.kind === 'empty') {
    const typed = oneLine(text);
    return typed === '' ? null : writeAfter(model, row, encodeScalar(typed, 'plain'));
  }
  if (value.kind === 'scalar') {
    const { scalar } = value;
    // A value that has line breaks keeps the ones typed; in any other, a line break is a space.
    const typed = scalar.text.includes('\n') ? severalLines(text) : oneLine(text);
    if (typed === scalar.text) return null;
    if (typed === '' && scalar.quote === 'plain') return { from: row.after, to: scalar.to, insert: '' };
    return narrowed(source, { from: scalar.from, to: scalar.to, insert: encodeScalar(typed, scalar.quote) });
  }
  if (value.kind === 'text') {
    const typed = severalLines(text);
    if (typed === value.text) return null;
    if (typed.trim() === '') return { from: row.after, to: value.to, insert: '' };
    const content = typed
      .split('\n')
      .map((line) => (line.trim() === '' ? '' : value.indent + line))
      .join('\n');
    return narrowed(source, { from: value.from, to: value.to, insert: content });
  }
  return null;
}

/** The items typed in the cell of a list: separated by commas, without the empty ones. */
export function listItems(text: string): string[] {
  return text
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter((item) => item !== '');
}

/** Change that sets the items of a list written on one line. An item that stays keeps the way it is written. */
export function setList(model: FrontMatter, index: number, items: readonly string[]): TextChange | null {
  const value = model.rows[index]?.value;
  if (value?.kind !== 'list') return null;
  const { source } = model;
  if (items.length === value.items.length && items.every((text, at) => value.items[at]!.text === text)) return null;
  const written = items.map((text, at) => {
    const before = value.items[at];
    if (before?.text === text) return source.slice(before.from, before.to);
    return encodeScalar(text, before?.quote ?? 'plain', true);
  });
  return narrowed(source, { from: value.from + 1, to: value.to - 1, insert: written.join(', ') });
}

/** Change that ticks or unticks a true-or-false value, in the letter case it is written in. */
export function toggle(model: FrontMatter, index: number): TextChange | null {
  const value = model.rows[index]?.value;
  if (value?.kind !== 'scalar' || value.boolean === null) return null;
  const { scalar } = value;
  const word = value.boolean ? 'false' : 'true';
  const shout = scalar.text === scalar.text.toUpperCase();
  const capital = scalar.text[0] === scalar.text[0]!.toUpperCase();
  const insert = shout ? word.toUpperCase() : capital ? word[0]!.toUpperCase() + word.slice(1) : word;
  return { from: scalar.from, to: scalar.to, insert };
}

/** Change that removes a row, with the rows below it that belong to it. */
export function deleteRow(model: FrontMatter, index: number): TextChange | null {
  const row = model.rows[index];
  return row ? { from: row.from, to: Math.min(model.bodyTo, row.to + 1), insert: '' } : null;
}

/**
 * Inserts a row after row `index`, at the same level: a property called `name` (made different
 * from its neighbours with a number when needed), or an item when the row is one. With no row
 * at all (`index` -1 on an empty front matter) it inserts the first property. Answers the change
 * and the index the new row will have.
 */
export function insertRowAfter(model: FrontMatter, index: number, name: string): { change: TextChange; row: number } | null {
  const { rows } = model;
  if (rows.length === 0) return { change: { from: model.bodyTo, to: model.bodyTo, insert: `${encodeScalar(name, 'plain')}:\n` }, row: 0 };
  const row = rows[index];
  if (!row) return null;
  let next = index + 1;
  while (next < rows.length && rows[next]!.depth > row.depth) next++;
  let line = `${row.indent}-`;
  if (row.kind === 'pair') {
    const taken = new Set(siblings(model, index).map((at) => rows[at]!.key?.text));
    let unique = name;
    for (let count = 2; taken.has(unique); count++) unique = `${name}${count}`;
    line = `${row.indent}${encodeScalar(unique, 'plain')}:`;
  }
  const at = Math.min(model.bodyTo, row.to + 1);
  return { change: { from: at, to: at, insert: `${line}\n` }, row: next };
}

/** A front matter with one property, to start a document with. */
export function newFrontMatter(name: string): string {
  return `${OPENING}${encodeScalar(name, 'plain')}:\n${CLOSING}\n`;
}
