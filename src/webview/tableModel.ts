// Reads a GFM table from its source text and computes the smallest text changes for each edit.
// Nothing here reformats the table: only the characters that must change are touched.
// No dependency on the DOM or on the editor.

export type Align = 'left' | 'center' | 'right' | null;

export interface Span {
  from: number;
  to: number;
}

export interface Cell extends Span {
  /** True when the cell has no content; the span is then the whole space between the pipes. */
  empty: boolean;
}

export interface Row extends Span {
  /** Start of the row after its indentation and, inside a quote, the marks of the quote. */
  start: number;
  /** End of the row before trailing white space. */
  end: number;
  leading: boolean;
  trailing: boolean;
  /** Space between the pipes for each cell, untrimmed. */
  segments: Span[];
  cells: Cell[];
}

export interface Table {
  source: string;
  header: Row;
  delimiter: Row;
  rows: Row[];
  align: Align[];
  columns: number;
}

export interface TextChange extends Span {
  insert: string;
}

/** Index of the header row in the functions below. */
export const HEADER = -1;

function isSpace(char: string | undefined): boolean {
  return char === ' ' || char === '\t';
}

/**
 * True for what a row may have before its first cell: its indentation and, in a table that is
 * inside a quote, the marks of the quote. No cell starts with ">" there: such a line would be a
 * quote, not a row.
 */
function isLead(char: string | undefined): boolean {
  return char === ' ' || char === '\t' || char === '>';
}

function parseRow(source: string, from: number, to: number): Row {
  let start = from;
  while (start < to && isLead(source[start])) start++;
  let end = to;
  while (end > start && isSpace(source[end - 1])) end--;

  const pipes: number[] = [];
  for (let index = start; index < end; index++) {
    if (source[index] !== '|') continue;
    let backslashes = 0;
    while (index - backslashes - 1 >= start && source[index - backslashes - 1] === '\\') backslashes++;
    if (backslashes % 2 === 0) pipes.push(index);
  }

  const leading = pipes[0] === start;
  const trailing = pipes.length > (leading ? 1 : 0) && pipes[pipes.length - 1] === end - 1;
  const segments: Span[] = [];
  let segmentStart = leading ? start + 1 : start;
  for (const pipe of leading ? pipes.slice(1) : pipes) {
    segments.push({ from: segmentStart, to: pipe });
    segmentStart = pipe + 1;
  }
  if (!trailing && (segmentStart < end || segments.length === 0)) segments.push({ from: segmentStart, to: end });

  const cells = segments.map((segment): Cell => {
    let cellFrom = segment.from;
    let cellTo = segment.to;
    while (cellFrom < cellTo && isSpace(source[cellFrom])) cellFrom++;
    while (cellTo > cellFrom && isSpace(source[cellTo - 1])) cellTo--;
    return cellFrom === cellTo
      ? { from: segment.from, to: segment.to, empty: true }
      : { from: cellFrom, to: cellTo, empty: false };
  });
  return { from, to, start, end, leading, trailing, segments, cells };
}

/** Returns null when the text is not a header row, a delimiter row and zero or more rows. */
export function parseTable(source: string): Table | null {
  const lines: Span[] = [];
  let lineStart = 0;
  for (let index = 0; index <= source.length; index++) {
    if (index === source.length || source[index] === '\n') {
      lines.push({ from: lineStart, to: index });
      lineStart = index + 1;
    }
  }
  if (lines.length < 2) return null;
  const [headerLine, delimiterLine, ...rowLines] = lines as [Span, Span, ...Span[]];
  const header = parseRow(source, headerLine.from, headerLine.to);
  const delimiter = parseRow(source, delimiterLine.from, delimiterLine.to);
  if (header.cells.length === 0 || delimiter.cells.length !== header.cells.length) return null;

  const align: Align[] = [];
  for (const cell of delimiter.cells) {
    const marker = source.slice(cell.from, cell.to).trim();
    if (!/^:?-+:?$/.test(marker)) return null;
    const left = marker.startsWith(':');
    const right = marker.endsWith(':');
    align.push(left && right ? 'center' : right ? 'right' : left ? 'left' : null);
  }
  return {
    source,
    header,
    delimiter,
    rows: rowLines.map((line) => parseRow(source, line.from, line.to)),
    align,
    columns: header.cells.length,
  };
}

function rowOf(table: Table, row: number): Row | undefined {
  return row === HEADER ? table.header : table.rows[row];
}

/** Text of a cell as the user edits it: the source with escaped pipes shown as plain pipes. */
export function cellText(table: Table, row: number, column: number): string {
  const cell = rowOf(table, row)?.cells[column];
  if (!cell || cell.empty) return '';
  return table.source.slice(cell.from, cell.to).replace(/\\\|/g, '|');
}

/** Source text for what the user typed in a cell: one line, with pipes escaped. */
export function encodeCell(text: string): string {
  return text
    .replace(/\r?\n|\r/g, ' ')
    .replace(/\\?\|/g, '\\|')
    .trim();
}

/** Change that sets the content of a cell. `text` must already be encoded. */
export function setCell(table: Table, row: number, column: number, text: string): TextChange | null {
  const line = rowOf(table, row);
  if (!line || column < 0 || column >= table.columns) return null;
  const cell = line.cells[column];
  if (cell) {
    if (!cell.empty) return { from: cell.from, to: cell.to, insert: text };
    return text === '' ? null : { from: cell.from, to: cell.to, insert: ` ${text} ` };
  }
  // The row is shorter than the header: add the missing cells at its end.
  if (text === '') return null;
  const missing = column - line.cells.length;
  const insert = `${line.trailing ? '' : ' |'}${'  |'.repeat(missing)} ${text} |`;
  return { from: line.end, to: line.end, insert };
}

function emptyRow(table: Table): string {
  const indent = table.source.slice(table.header.from, table.header.start);
  return `${indent}|${'  |'.repeat(table.columns)}`;
}

/** Inserts an empty row after body row `after`; `HEADER` inserts the first body row. */
export function insertRow(table: Table, after: number): TextChange {
  const line = after === HEADER ? table.delimiter : (table.rows[after] ?? table.rows[table.rows.length - 1] ?? table.delimiter);
  return { from: line.to, to: line.to, insert: `\n${emptyRow(table)}` };
}

export function deleteRow(table: Table, row: number): TextChange | null {
  const line = table.rows[row];
  return line ? { from: line.from - 1, to: line.to, insert: '' } : null;
}

/**
 * Writes the body rows in another order: `order[n]` is the row that becomes row `n`. Each row
 * goes as it is written. Null when `order` does not name every row once.
 */
export function reorderRows(table: Table, order: readonly number[]): TextChange | null {
  const { rows, source } = table;
  if (order.length !== rows.length || new Set(order).size !== rows.length) return null;
  // Only the lines between the first and the last row that change places are written.
  let first = 0;
  while (first < order.length && order[first] === first) first++;
  if (first === order.length) return null;
  let last = order.length - 1;
  while (order[last] === last) last--;
  const lines: string[] = [];
  for (let index = first; index <= last; index++) {
    const row = rows[order[index]!];
    if (!row) return null;
    lines.push(source.slice(row.from, row.to));
  }
  return { from: rows[first]!.from, to: rows[last]!.to, insert: lines.join('\n') };
}

/** Swaps body row `row` with the one above it (-1) or below it (1); null when there is none. */
export function moveRow(table: Table, row: number, direction: -1 | 1): TextChange | null {
  const other = row + direction;
  if (row < 0 || other < 0 || row >= table.rows.length || other >= table.rows.length) return null;
  const order = table.rows.map((_, index) => index);
  order[row] = other;
  order[other] = row;
  return reorderRows(table, order);
}

function allRows(table: Table): { line: Row; kind: 'header' | 'delimiter' | 'row' }[] {
  return [
    { line: table.header, kind: 'header' },
    { line: table.delimiter, kind: 'delimiter' },
    ...table.rows.map((line) => ({ line, kind: 'row' as const })),
  ];
}

/** Inserts an empty column so that it becomes column `index` (0 to the number of columns). */
export function insertColumn(table: Table, index: number): TextChange[] {
  const changes: TextChange[] = [];
  for (const { line, kind } of allRows(table)) {
    const count = line.segments.length;
    if (index > count) continue; // a short row keeps missing its last cells
    const content = kind === 'delimiter' ? ' --- ' : '  ';
    if (index < count) {
      const at = line.segments[index]!.from;
      // Without a leading pipe an empty first cell cannot be written, so the row gets one.
      const first = index === 0 && !line.leading;
      changes.push({ from: at, to: at, insert: first ? `|${content}| ` : `${content}|` });
    } else if (line.trailing) {
      changes.push({ from: line.end, to: line.end, insert: `${content}|` });
    } else {
      // Likewise an empty last cell needs a closing pipe.
      changes.push({ from: line.end, to: line.end, insert: ` |${content}|` });
    }
  }
  return changes;
}

export function deleteColumn(table: Table, index: number): TextChange[] {
  if (table.columns <= 1 || index < 0 || index >= table.columns) return [];
  const changes: TextChange[] = [];
  for (const { line } of allRows(table)) {
    const segment = line.segments[index];
    if (!segment) continue;
    const pipeAfter = table.source[segment.to] === '|' && segment.to < line.end;
    if (pipeAfter) changes.push({ from: segment.from, to: segment.to + 1, insert: '' });
    else changes.push({ from: Math.max(line.start, segment.from - 1), to: segment.to, insert: '' });
  }
  return changes;
}

/** Swaps cell `index` of a row with the next one; null when the row has nothing to swap there. */
function swapCells(source: string, line: Row, index: number): TextChange | null {
  const first = line.segments[index];
  const second = line.segments[index + 1];
  if (!first) return null; // the row stops before these cells
  const atStart = index === 0 && !line.leading;
  if (!second) {
    // The row stops at the first of the two: what it holds goes one cell on, behind an empty one.
    if (line.cells[index]?.empty !== false) return null;
    return { from: first.from, to: first.from, insert: atStart ? '|  | ' : '  |' };
  }
  const atEnd = index + 2 === line.segments.length && !line.trailing;
  const one = source.slice(first.from, first.to);
  const other = source.slice(second.from, second.to);
  // Between two pipes a cell goes with the spaces around it, which keep the columns aligned.
  if (!atStart && !atEnd) return { from: first.from, to: second.to, insert: `${other}|${one}` };
  // A row without a pipe at that end takes the text of the cell alone, and the pipe that an empty
  // first or last cell cannot be written without.
  const becomesFirst = other.trim();
  const becomesSecond = one.trim();
  const head = !atStart ? ` ${becomesFirst} ` : becomesFirst === '' ? '|  ' : `${becomesFirst} `;
  const tail = !atEnd ? ` ${becomesSecond} ` : becomesSecond === '' ? '  |' : ` ${becomesSecond}`;
  return { from: first.from, to: second.to, insert: `${head}|${tail}` };
}

/**
 * Swaps column `column` with the one to its left (-1) or to its right (1), in the header, in the
 * delimiter row (the alignment goes with its column) and in every row. Nothing when there is no
 * such column.
 */
export function moveColumn(table: Table, column: number, direction: -1 | 1): TextChange[] {
  const left = direction < 0 ? column - 1 : column;
  if (left < 0 || left + 1 >= table.columns) return [];
  const changes: TextChange[] = [];
  for (const { line } of allRows(table)) {
    const change = swapCells(table.source, line, left);
    if (change) changes.push(change);
  }
  return changes;
}

export function setAlign(table: Table, column: number, align: Align): TextChange | null {
  const cell = table.delimiter.cells[column];
  if (!cell) return null;
  const marker = align === 'left' ? ':---' : align === 'center' ? ':---:' : align === 'right' ? '---:' : '---';
  return { from: cell.from, to: cell.to, insert: marker };
}

/** Applies changes (ascending, not overlapping) to a text. Used by the tests and the preview. */
export function applyChanges(source: string, changes: readonly TextChange[]): string {
  let result = '';
  let position = 0;
  for (const change of changes) {
    result += source.slice(position, change.from) + change.insert;
    position = change.to;
  }
  return result + source.slice(position);
}

// ---------------------------------------------------------------------------------------------
// The order of the rows

/** The separator of decimals in the language of the interface, which settles what "1,234" is. */
function decimalOf(locale: string | undefined): '.' | ',' {
  try {
    const decimal = new Intl.NumberFormat(locale).formatToParts(1.5).find((part) => part.type === 'decimal')?.value;
    return decimal === ',' ? ',' : '.';
  } catch {
    return '.'; // not the name of a language
  }
}

function collatorOf(locale: string | undefined): Intl.Collator {
  try {
    return new Intl.Collator(locale, { numeric: true });
  } catch {
    return new Intl.Collator(undefined, { numeric: true });
  }
}

/**
 * The number a run of digits, points and commas stands for; null when it is not written as one.
 * Digits are grouped by three or not at all, and the separator written last, once, is the one of
 * the decimals. "1,234" alone can be read both ways: `decimal` settles it.
 */
function numberOf(token: string, decimal: '.' | ','): number | null {
  const separators = token.replace(/\d/g, '');
  if (separators === '') return Number(token);
  const last = separators[separators.length - 1]!;
  let fraction: boolean;
  if (separators.includes('.') && separators.includes(',')) {
    if (separators.slice(0, -1).includes(last)) return null;
    fraction = true;
  } else if (separators.length > 1) {
    fraction = false;
  } else {
    fraction = last === decimal || !/^[1-9]\d{0,2}[.,]\d{3}$/.test(token);
  }
  const at = fraction ? token.lastIndexOf(last) : token.length;
  const whole = token.slice(0, at);
  if (/[.,]/.test(whole) && !/^\d{1,3}(?:[.,]\d{3})+$/.test(whole)) return null;
  return Number(`${whole.replace(/[.,]/g, '')}${fraction ? `.${token.slice(at + 1)}` : ''}`);
}

// A sign, a currency ("$", "R$", "US$"), the number, and what follows it without another digit:
// a unit, a percent sign. The sign may come before or after the currency.
const QUANTITY = /^([+\-\u2212]?)\s*(?:[A-Za-z]{0,3}\p{Sc})?\s*([+\-\u2212]?)\s*(\d+(?:[.,]\d+)*)(\D*)$/u;

/** The number a cell starts with, when that is what the cell is: "12", "-3,5", "R$ 1.200,00", "40 %", "1.5 GB". */
function quantityOf(text: string, decimal: '.' | ','): number | null {
  const match = QUANTITY.exec(text);
  if (!match) return null;
  const [, before, after, token] = match;
  if (before !== '' && after !== '') return null;
  const value = numberOf(token!, decimal);
  if (value === null) return null;
  return before === '' && after === '' ? value : before === '+' || after === '+' ? value : -value;
}

/**
 * The order that sorts rows by the texts of one of their cells: `order[n]` is the row that
 * becomes row `n`. Numbers come before texts and are compared as numbers; texts are compared as
 * the language `locale` orders them, the digits in them as numbers ("item 2" before "item 10").
 * Rows whose cell is empty come last in either direction, and rows that compare equal stay in the
 * order they are in.
 */
export function sortOrder(texts: readonly string[], descending: boolean, locale?: string): number[] {
  const decimal = decimalOf(locale);
  const collator = collatorOf(locale);
  const keys = texts.map((text) => {
    const trimmed = text.trim();
    return { text: trimmed, number: trimmed === '' ? null : quantityOf(trimmed, decimal) };
  });
  const sign = descending ? -1 : 1;
  return keys
    .map((_, index) => index)
    .sort((one, other) => {
      const a = keys[one]!;
      const b = keys[other]!;
      if (a.text === '' || b.text === '') return a.text === b.text ? 0 : a.text === '' ? 1 : -1;
      if (a.number !== null && b.number !== null && a.number !== b.number) return sign * (a.number - b.number);
      if ((a.number === null) !== (b.number === null)) return sign * (a.number === null ? 1 : -1);
      return sign * collator.compare(a.text, b.text);
    });
}
