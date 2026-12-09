import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  HEADER,
  applyChanges,
  cellText,
  deleteColumn,
  deleteRow,
  encodeCell,
  insertColumn,
  insertRow,
  moveColumn,
  moveRow,
  parseTable,
  reorderRows,
  setAlign,
  setCell,
  sortOrder,
  type Table,
  type TextChange,
} from '../src/webview/tableModel';

const SIMPLE = '| Name | Qty |\n|------|----:|\n| Pen  |   2 |\n| Ink  |  10 |';

function parse(source: string): Table {
  const table = parseTable(source);
  assert.ok(table, `not a table:\n${source}`);
  return table;
}

/** Cell texts of the whole table, header first. */
function grid(source: string): string[][] {
  const table = parse(source);
  const rows = [HEADER, ...table.rows.map((_, index) => index)];
  return rows.map((row) => Array.from({ length: table.columns }, (_, column) => cellText(table, row, column)));
}

function change(source: string, changes: (TextChange | null)[] | TextChange | null): string {
  const list = (Array.isArray(changes) ? changes : [changes]).filter((item): item is TextChange => item !== null);
  return applyChanges(source, list);
}

describe('table model: reading', () => {
  it('reads cells, alignment and size', () => {
    const table = parse(SIMPLE);
    assert.equal(table.columns, 2);
    assert.deepEqual(table.align, [null, 'right']);
    assert.deepEqual(grid(SIMPLE), [
      ['Name', 'Qty'],
      ['Pen', '2'],
      ['Ink', '10'],
    ]);
  });

  it('accepts rows without outer pipes and with indentation', () => {
    assert.deepEqual(grid('  a | b\n  --- | :-:\n  1 | 2'), [
      ['a', 'b'],
      ['1', '2'],
    ]);
    assert.deepEqual(parse('a | b\n--- | :-:').align, [null, 'center']);
  });

  it('keeps an escaped pipe inside its cell and shows it unescaped', () => {
    const source = '| a \\| b | c |\n|---|---|\n| `x \\| y` | z |';
    assert.deepEqual(grid(source), [
      ['a | b', 'c'],
      ['`x | y`', 'z'],
    ]);
  });

  it('treats a pipe after two backslashes as a separator', () => {
    assert.equal(parse('| a \\\\| b |\n|---|---|').columns, 2);
  });

  it('reads empty and missing cells as empty text', () => {
    assert.deepEqual(grid('| a | b | c |\n|---|---|---|\n|  | x |\n| y |'), [
      ['a', 'b', 'c'],
      ['', 'x', ''],
      ['y', '', ''],
    ]);
  });

  it('rejects text that is not a table', () => {
    assert.equal(parseTable('just a line'), null);
    assert.equal(parseTable('| a | b |\n| not | a delimiter |'), null);
    assert.equal(parseTable('| a | b |\n|---|'), null);
  });
});

describe('table model: editing cells', () => {
  it('replaces only the text of the cell', () => {
    const table = parse(SIMPLE);
    assert.equal(change(SIMPLE, setCell(table, 0, 0, 'Pencil')), SIMPLE.replace('Pen ', 'Pencil '));
    assert.equal(change(SIMPLE, setCell(table, HEADER, 1, 'Amount')), SIMPLE.replace('Qty', 'Amount'));
  });

  it('fills an empty cell and empties a filled one', () => {
    const source = '| a | b |\n|---|---|\n|  | x |';
    const filled = change(source, setCell(parse(source), 0, 0, 'new'));
    assert.deepEqual(grid(filled)[1], ['new', 'x']);
    const emptied = change(filled, setCell(parse(filled), 0, 1, ''));
    assert.deepEqual(grid(emptied)[1], ['new', '']);
  });

  it('adds the cells a short row is missing', () => {
    const source = '| a | b | c |\n|---|---|---|\n| 1 |\nx';
    const table = parse('| a | b | c |\n|---|---|---|\n| 1 |');
    const result = change(table.source, setCell(table, 0, 2, 'last'));
    assert.deepEqual(grid(result)[1], ['1', '', 'last']);
    assert.ok(source.startsWith('| a'));
    const open = parse('a | b | c\n---|---|---\n1');
    assert.deepEqual(grid(change(open.source, setCell(open, 0, 1, 'two')))[1], ['1', 'two', '']);
  });

  it('makes no change for the same empty value or an unknown cell', () => {
    const table = parse(SIMPLE);
    assert.equal(setCell(table, 9, 0, 'x'), null);
    assert.equal(setCell(table, 0, 9, 'x'), null);
    const empty = parse('| a |\n|---|\n|  |');
    assert.equal(setCell(empty, 0, 0, ''), null);
  });

  it('encodes what the user typed into one line of table source', () => {
    assert.equal(encodeCell('  a | b  '), 'a \\| b');
    assert.equal(encodeCell('already \\| escaped'), 'already \\| escaped');
    assert.equal(encodeCell('two\nlines'), 'two lines');
    assert.equal(encodeCell('   '), '');
  });

  it('round-trips a pipe typed by the user', () => {
    const table = parse(SIMPLE);
    const result = change(SIMPLE, setCell(table, 0, 0, encodeCell('a | b')));
    assert.deepEqual(grid(result)[1], ['a | b', '2']);
    assert.equal(parse(result).columns, 2);
  });
});

describe('table model: rows and columns', () => {
  it('inserts a row after the header, in the middle and at the end', () => {
    const table = parse(SIMPLE);
    assert.deepEqual(grid(change(SIMPLE, insertRow(table, HEADER))), [
      ['Name', 'Qty'],
      ['', ''],
      ['Pen', '2'],
      ['Ink', '10'],
    ]);
    assert.deepEqual(grid(change(SIMPLE, insertRow(table, 0)))[2], ['', '']);
    assert.deepEqual(grid(change(SIMPLE, insertRow(table, 1)))[3], ['', '']);
  });

  it('adds the first row to a table that has only a header', () => {
    const source = '| a | b |\n|---|---|';
    assert.deepEqual(grid(change(source, insertRow(parse(source), HEADER))), [
      ['a', 'b'],
      ['', ''],
    ]);
  });

  it('keeps the indentation of the table in a new row', () => {
    const source = '  | a |\n  |---|';
    assert.equal(change(source, insertRow(parse(source), HEADER)), `${source}\n  |  |`);
  });

  it('deletes a row and nothing else', () => {
    const table = parse(SIMPLE);
    assert.equal(change(SIMPLE, deleteRow(table, 0)), SIMPLE.replace('\n| Pen  |   2 |', ''));
    assert.equal(deleteRow(table, 5), null);
  });

  it('inserts a column at every position, leaving the other cells as they were', () => {
    const table = parse(SIMPLE);
    for (const index of [0, 1, 2]) {
      const result = change(SIMPLE, insertColumn(table, index));
      const parsed = parse(result);
      assert.equal(parsed.columns, 3, `column ${index}`);
      const expected = (row: string[]): string[] => [...row.slice(0, index), '', ...row.slice(index)];
      assert.deepEqual(grid(result), grid(SIMPLE).map(expected), `column ${index}`);
      assert.equal(parsed.align.filter((align) => align === 'right').length, 1);
    }
  });

  it('inserts a column in a table written without outer pipes', () => {
    const source = 'a | b\n--- | ---\n1 | 2';
    for (const index of [0, 1, 2]) {
      const result = change(source, insertColumn(parse(source), index));
      const expected = (row: string[]): string[] => [...row.slice(0, index), '', ...row.slice(index)];
      assert.deepEqual(grid(result), grid(source).map(expected), `column ${index}:\n${result}`);
    }
  });

  it('leaves a short row short when the new column is past its end', () => {
    const source = '| a | b |\n|---|---|\n| 1 |';
    const result = change(source, insertColumn(parse(source), 2));
    assert.deepEqual(grid(result), [
      ['a', 'b', ''],
      ['1', '', ''],
    ]);
    assert.ok(result.endsWith('\n| 1 |'));
  });

  it('deletes a column at every position', () => {
    const source = '| a | b | c |\n|---|:-:|---|\n| 1 | 2 | 3 |';
    for (const index of [0, 1, 2]) {
      const result = change(source, deleteColumn(parse(source), index));
      const expected = (row: string[]): string[] => row.filter((_, column) => column !== index);
      assert.deepEqual(grid(result), grid(source).map(expected), `column ${index}:\n${result}`);
    }
    const open = 'a | b | c\n---|---|---\n1 | 2 | 3';
    for (const index of [0, 1, 2]) {
      const result = change(open, deleteColumn(parse(open), index));
      const expected = (row: string[]): string[] => row.filter((_, column) => column !== index);
      assert.deepEqual(grid(result), grid(open).map(expected), `open table, column ${index}:\n${result}`);
    }
  });

  it('never deletes the only column', () => {
    assert.deepEqual(deleteColumn(parse('| a |\n|---|'), 0), []);
  });

  it('sets and clears the alignment of a column', () => {
    const table = parse(SIMPLE);
    assert.deepEqual(parse(change(SIMPLE, setAlign(table, 0, 'center'))).align, ['center', 'right']);
    assert.deepEqual(parse(change(SIMPLE, setAlign(table, 1, 'left'))).align, [null, 'left']);
    assert.deepEqual(parse(change(SIMPLE, setAlign(table, 1, null))).align, [null, null]);
    assert.equal(setAlign(table, 7, 'left'), null);
  });
});

describe('table model: a table inside a quote or a list item', () => {
  const QUOTED = '> | Name | Qty |\n> |------|----:|\n> | Pen  |   2 |\n> | Ink  |  10 |';
  const BARE = '> Name | Qty\n> --- | ---\n> Pen | 2';
  /** True when every line of the source still starts with the lead. */
  const led = (source: string, lead: string): boolean => source.split('\n').every((line) => line.startsWith(lead));

  it('reads the cells without the marks of the quote', () => {
    assert.deepEqual(grid(QUOTED), [
      ['Name', 'Qty'],
      ['Pen', '2'],
      ['Ink', '10'],
    ]);
    assert.deepEqual(parse(QUOTED).align, [null, 'right']);
    assert.deepEqual(grid(BARE), [
      ['Name', 'Qty'],
      ['Pen', '2'],
    ]);
    assert.deepEqual(grid('>| A |\n>|---|\n>| 1 |'), [['A'], ['1']], 'a mark without its space');
    assert.deepEqual(grid('  > | A |\n  > |---|\n  > | 1 |'), [['A'], ['1']], 'a quote in a list item');
    assert.deepEqual(grid('>   | A |\n>   |---|\n>   | 1 |'), [['A'], ['1']], 'a list item in a quote');
    assert.deepEqual(grid('> > | A |\n> > |---|\n> > | 1 |'), [['A'], ['1']], 'a quote in a quote');
    assert.deepEqual(grid('| a > b | > |\n|---|---|\n| > c | d |'), [
      ['a > b', '>'],
      ['> c', 'd'],
    ], 'the sign is text anywhere else');
  });

  it('changes a cell and nothing else', () => {
    const table = parse(QUOTED);
    assert.equal(change(QUOTED, setCell(table, 0, 0, 'Pencil')), QUOTED.replace('Pen', 'Pencil'));
    assert.equal(change(QUOTED, setCell(table, HEADER, 1, 'Count')), QUOTED.replace('Qty', 'Count'));
    assert.equal(change(BARE, setCell(parse(BARE), 0, 0, 'Ink')), BARE.replace('Pen', 'Ink'));
  });

  it('starts a new row with what the header starts with', () => {
    assert.equal(change(QUOTED, insertRow(parse(QUOTED), 1)), `${QUOTED}\n> |  |  |`);
    assert.equal(change(QUOTED, insertRow(parse(QUOTED), HEADER)), QUOTED.replace('----:|\n', '----:|\n> |  |  |\n'));
    const inItem = '   | a |\n   |---|\n   | 1 |';
    assert.equal(change(inItem, insertRow(parse(inItem), 0)), `${inItem}\n   |  |`);
    const deep = '  > | a |\n  > |---|';
    assert.equal(change(deep, insertRow(parse(deep), HEADER)), `${deep}\n  > |  |`);
  });

  it('deletes a row together with its mark', () => {
    assert.equal(change(QUOTED, deleteRow(parse(QUOTED), 0)), QUOTED.replace('\n> | Pen  |   2 |', ''));
    assert.equal(change(QUOTED, deleteRow(parse(QUOTED), 1)), QUOTED.replace('\n> | Ink  |  10 |', ''));
  });

  it('inserts and deletes columns after the marks', () => {
    for (const source of [QUOTED, BARE]) {
      const columns = parse(source).columns;
      for (let index = 0; index <= columns; index++) {
        const result = change(source, insertColumn(parse(source), index));
        const expected = (row: string[]): string[] => [...row.slice(0, index), '', ...row.slice(index)];
        assert.deepEqual(grid(result), grid(source).map(expected), `insert at ${index}:\n${result}`);
        assert.equal(led(result, '> '), true, `every line keeps its mark:\n${result}`);
      }
      for (let index = 0; index < columns; index++) {
        const result = change(source, deleteColumn(parse(source), index));
        assert.deepEqual(grid(result), grid(source).map((row) => row.filter((_, column) => column !== index)), `delete ${index}:\n${result}`);
        assert.equal(led(result, '> '), true, `every line keeps its mark:\n${result}`);
      }
    }
  });

  it('sets the alignment of a column', () => {
    const result = change(QUOTED, setAlign(parse(QUOTED), 0, 'center'));
    assert.deepEqual(parse(result).align, ['center', 'right']);
    assert.equal(led(result, '> '), true);
  });
});

describe('table model: moving rows and columns', () => {
  const THREE = '| Name | Qty | Note |\n|:-----|----:|------|\n| Pen  |   2 | blue |\n| Ink  |  10 | red  |\n| Pad  |   7 |      |';
  /** The grid with two of its columns swapped. */
  const swapped = (rows: string[][], left: number): string[][] =>
    rows.map((row) => row.map((_, column) => row[column === left ? left + 1 : column === left + 1 ? left : column]!));

  it('swaps a row with the one above or below it, each line as it is written', () => {
    const up = change(THREE, moveRow(parse(THREE), 1, -1));
    assert.equal(up, '| Name | Qty | Note |\n|:-----|----:|------|\n| Ink  |  10 | red  |\n| Pen  |   2 | blue |\n| Pad  |   7 |      |');
    assert.equal(change(THREE, moveRow(parse(THREE), 0, 1)), up, 'the row above going down is the same swap');
    assert.equal(change(THREE, moveRow(parse(THREE), 1, 1)), '| Name | Qty | Note |\n|:-----|----:|------|\n| Pen  |   2 | blue |\n| Pad  |   7 |      |\n| Ink  |  10 | red  |');
    assert.equal(change(up, moveRow(parse(up), 0, 1)), THREE, 'and back');
  });

  it('writes only the two lines that change places', () => {
    const moved = moveRow(parse(THREE), 2, -1);
    assert.deepEqual([moved?.from, moved?.to], [THREE.indexOf('| Ink'), THREE.length]);
    const same = '| a |\n|---|\n| x |\n| x |';
    assert.deepEqual(moveRow(parse(same), 0, 1), { from: same.indexOf('| x |'), to: same.length, insert: '| x |\n| x |' }, 'two rows written alike still change places');
  });

  it('moves no row past the ends of the table, nor the header', () => {
    const table = parse(THREE);
    assert.equal(moveRow(table, 0, -1), null, 'the first row stays under the header');
    assert.equal(moveRow(table, 2, 1), null);
    assert.equal(moveRow(table, HEADER, 1), null);
    assert.equal(moveRow(table, HEADER, -1), null);
    assert.equal(moveRow(table, 3, -1), null);
    assert.equal(moveRow(parse('| a |\n|---|'), 0, 1), null, 'a table without rows');
  });

  it('keeps the marks of a quote and the indentation of each line', () => {
    const quoted = '> | a | b |\n> |---|---|\n> | 1 | 2 |\n> | 3 | 4 |';
    assert.equal(change(quoted, moveRow(parse(quoted), 0, 1)), '> | a | b |\n> |---|---|\n> | 3 | 4 |\n> | 1 | 2 |');
    const indented = '   | a |\n   |---|\n   | 1 |\n   | 2 |';
    assert.equal(change(indented, moveRow(parse(indented), 1, -1)), '   | a |\n   |---|\n   | 2 |\n   | 1 |');
  });

  it('swaps a column with its neighbour in every row, the alignment going with it', () => {
    const right = change(THREE, moveColumn(parse(THREE), 0, 1));
    assert.equal(right, '| Qty | Name | Note |\n|----:|:-----|------|\n|   2 | Pen  | blue |\n|  10 | Ink  | red  |\n|   7 | Pad  |      |');
    assert.deepEqual(parse(right).align, ['right', 'left', null]);
    assert.equal(change(THREE, moveColumn(parse(THREE), 1, -1)), right, 'the column on the right going left is the same swap');
    assert.equal(change(right, moveColumn(parse(right), 1, -1)), THREE, 'and back, to the character');
    const last = change(THREE, moveColumn(parse(THREE), 1, 1));
    assert.equal(last, '| Name | Note | Qty |\n|:-----|------|----:|\n| Pen  | blue |   2 |\n| Ink  | red  |  10 |\n| Pad  |      |   7 |');
  });

  it('moves no column past the sides of the table', () => {
    const table = parse(THREE);
    assert.deepEqual(moveColumn(table, 0, -1), []);
    assert.deepEqual(moveColumn(table, 2, 1), []);
    assert.deepEqual(moveColumn(table, 3, -1), []);
    assert.deepEqual(moveColumn(table, -1, 1), []);
    assert.deepEqual(moveColumn(parse('| a |\n|---|\n| 1 |'), 0, 1), [], 'a table of one column');
  });

  it('moves a column of a table written without outer pipes', () => {
    const bare = 'a | b | c\n--- | :-: | ---:\n1 | 2 | 3';
    assert.equal(change(bare, moveColumn(parse(bare), 0, 1)), 'b | a | c\n:-: | --- | ---:\n2 | 1 | 3');
    assert.equal(change(bare, moveColumn(parse(bare), 1, 1)), 'a | c | b\n--- | ---: | :-:\n1 | 3 | 2');
    const two = '  a | b\n  --- | ---\n  1 | 2';
    assert.equal(change(two, moveColumn(parse(two), 0, 1)), '  b | a\n  --- | ---\n  2 | 1', 'the indentation stays where it is');
    const quoted = '> a | b\n> --- | ---\n> 1 | 2';
    assert.equal(change(quoted, moveColumn(parse(quoted), 1, -1)), '> b | a\n> --- | ---\n> 2 | 1');
  });

  it('gives a row the pipe that an empty cell at its edge cannot be written without', () => {
    const bare = 'a | b | c\n---|---|---\n1 |  | 3';
    const first = change(bare, moveColumn(parse(bare), 0, 1));
    assert.equal(first.split('\n')[2], '|  | 1 | 3');
    assert.deepEqual(grid(first), swapped(grid(bare), 0));
    const last = change(bare, moveColumn(parse(bare), 1, 1));
    assert.equal(last.split('\n')[2], '1 | 3 |  |');
    assert.deepEqual(grid(last), swapped(grid(bare), 1));
  });

  it('moves what a short row holds, behind an empty cell', () => {
    const short = '| a | b | c |\n|---|---|---|\n| 1 | 2 |\n| 3 |\n| 4 |  |\n| 5 | 6';
    const moved = change(short, moveColumn(parse(short), 1, 1));
    assert.equal(moved, '| a | c | b |\n|---|---|---|\n| 1 |  | 2 |\n| 3 |\n| 4 |  |\n| 5 |  | 6');
    assert.deepEqual(grid(moved), swapped(grid(short), 1));
    const single = 'a | b\n---|---\n1';
    const first = change(single, moveColumn(parse(single), 0, 1));
    assert.equal(first.split('\n')[2], '|  | 1');
    assert.deepEqual(grid(first), swapped(grid(single), 0));
  });

  it('keeps an escaped pipe and what a longer row holds past the header', () => {
    const source = '| a \\| b | c |\n|---|---|\n| `x \\| y` | z | extra |';
    const moved = change(source, moveColumn(parse(source), 0, 1));
    assert.equal(moved, '| c | a \\| b |\n|---|---|\n| z | `x \\| y` | extra |');
    assert.deepEqual(grid(moved), swapped(grid(source), 0));
  });

  it('swaps the cells of every pair of columns, however the table is written', () => {
    const tables = [
      THREE,
      'a | b | c\n--- | --- | ---\n1 | 2 | 3\n4 | 5 | 6',
      '| a | b | c\n|---|---|---\n| 1 | 2 | 3\n| 4 |   | 6',
      'a | b | c |\n---|---|---|\n1 | 2 | 3 |\n | 5 |  |',
      '|a|b|c|d|\n|-|-|-|-|\n|1|2|3|4|\n||6||8|\n|9|',
      '> | a | b |\n> |:-:|--:|\n> | 1 | 2 |',
    ];
    for (const source of tables) {
      const table = parse(source);
      for (let left = 0; left + 1 < table.columns; left++) {
        const moved = change(source, moveColumn(table, left, 1));
        assert.deepEqual(grid(moved), swapped(grid(source), left), `columns ${left} and ${left + 1} of\n${source}`);
        const align = [...table.align];
        [align[left], align[left + 1]] = [align[left + 1]!, align[left]!];
        assert.deepEqual(parse(moved).align, align);
        assert.deepEqual(grid(change(moved, moveColumn(parse(moved), left + 1, -1))), grid(source), 'and back');
      }
    }
  });
});

describe('table model: the order of the rows', () => {
  const ROWS = '| k |\n|---|\n| a |\n| b |\n| c |\n| d |';
  const sorted = (texts: string[], descending = false, locale = 'en'): string[] => sortOrder(texts, descending, locale).map((index) => texts[index]!);

  it('writes the rows in the order asked for', () => {
    assert.equal(change(ROWS, reorderRows(parse(ROWS), [3, 0, 2, 1])), '| k |\n|---|\n| d |\n| a |\n| c |\n| b |');
    assert.equal(change(ROWS, reorderRows(parse(ROWS), [3, 2, 1, 0])), '| k |\n|---|\n| d |\n| c |\n| b |\n| a |');
    const quoted = '> | k |\n> |---|\n> | b |\n> | a |';
    assert.equal(change(quoted, reorderRows(parse(quoted), [1, 0])), '> | k |\n> |---|\n> | a |\n> | b |', 'each line with its mark');
  });

  it('writes only from the first to the last row that changes places', () => {
    const moved = reorderRows(parse(ROWS), [0, 2, 1, 3]);
    assert.deepEqual(moved, { from: ROWS.indexOf('| b |'), to: ROWS.indexOf('| c |') + 5, insert: '| c |\n| b |' });
    assert.equal(reorderRows(parse(ROWS), [0, 1, 2, 3]), null, 'nothing when they are in that order');
    assert.equal(reorderRows(parse('| k |\n|---|'), []), null);
  });

  it('takes nothing but every row named once', () => {
    const table = parse(ROWS);
    assert.equal(reorderRows(table, [1, 0]), null);
    assert.equal(reorderRows(table, [1, 0, 2, 3, 4]), null);
    assert.equal(reorderRows(table, [1, 1, 2, 3]), null);
    assert.equal(reorderRows(table, [1, 0, 2, 7]), null);
    assert.equal(reorderRows(table, [1, 0, 2, -1]), null);
  });

  it('orders texts as a reader does: whatever the case, the digits in them as numbers', () => {
    assert.deepEqual(sorted(['pear', 'Apple', 'banana', 'apple']), ['apple', 'Apple', 'banana', 'pear']);
    assert.deepEqual(sorted(['item 10', 'item 2', 'item 1']), ['item 1', 'item 2', 'item 10']);
    assert.deepEqual(sorted(['pear', 'Apple', 'banana'], true), ['pear', 'banana', 'Apple']);
    assert.deepEqual(sortOrder(['pear', 'Apple', 'banana'], false, 'en'), [1, 2, 0], 'as the rows to write, by their numbers');
  });

  it('orders numbers by their value', () => {
    assert.deepEqual(sorted(['10', '9', '-3', '2.5', '007', '+4']), ['-3', '2.5', '+4', '007', '9', '10']);
    assert.deepEqual(sorted(['10', '9', '-3', '2.5'], true), ['10', '9', '2.5', '-3']);
    assert.deepEqual(sorted(['1,5', '1,25', '0,5', '\u22122']), ['\u22122', '0,5', '1,25', '1,5'], 'with a comma for the decimals, and a minus sign that is not a hyphen');
    assert.deepEqual(sorted(['0.5', '0.25', '0.125']), ['0.125', '0.25', '0.5']);
  });

  it('reads a number with what comes with it: a currency, a percent sign, a unit', () => {
    assert.deepEqual(sorted(['12%', '5 %', '100%']), ['5 %', '12%', '100%']);
    assert.deepEqual(sorted(['R$ 10,00', 'R$ 9,50', '-R$ 1,00', 'R$ -2,00']), ['R$ -2,00', '-R$ 1,00', 'R$ 9,50', 'R$ 10,00']);
    assert.deepEqual(sorted(['$1,234.50', '$999.99', 'US$ 5']), ['US$ 5', '$999.99', '$1,234.50']);
    assert.deepEqual(sorted(['1.5 GB', '1.25 GB', '12 GB']), ['1.25 GB', '1.5 GB', '12 GB']);
    assert.deepEqual(sorted(['3 kg', '3 g', '2 kg']), ['2 kg', '3 g', '3 kg'], 'the same number: by the text');
  });

  it('reads the separators of thousands, in either way of writing them', () => {
    assert.deepEqual(sorted(['1,234,567', '999', '12,500.5']), ['999', '12,500.5', '1,234,567']);
    assert.deepEqual(sorted(['1.234.567', '999', '12.500,5']), ['999', '12.500,5', '1.234.567']);
    assert.deepEqual(sorted(['1.234,56', '999,99'], false, 'en'), ['999,99', '1.234,56'], 'whatever the language of the interface');
  });

  it('lets the language settle what one separator before three digits is', () => {
    assert.deepEqual(sorted(['1,234', '999', '12,500'], false, 'en'), ['999', '1,234', '12,500'], 'thousands in English');
    assert.deepEqual(sorted(['1,234', '999', '12,500'], false, 'pt-BR'), ['1,234', '12,500', '999'], 'decimals in Portuguese');
    assert.deepEqual(sorted(['1.234', '999', '12.500'], false, 'pt-BR'), ['999', '1.234', '12.500']);
    assert.deepEqual(sorted(['1.234', '999', '12.500'], false, 'en'), ['1.234', '12.500', '999']);
    assert.deepEqual(sorted(['0,125', '0,5'], false, 'en'), ['0,125', '0,5'], 'a zero before it is no group of thousands');
    assert.deepEqual(sorted(['1,5', '1,25'], false, 'en'), ['1,25', '1,5'], 'nor are one or two digits after it');
  });

  it('puts numbers before texts, and empty cells last in either direction', () => {
    const texts = ['b', '', '2', 'a', '10', ' '];
    assert.deepEqual(sortOrder(texts, false, 'en'), [2, 4, 3, 0, 1, 5]);
    assert.deepEqual(sortOrder(texts, true, 'en'), [0, 3, 4, 2, 1, 5]);
  });

  it('leaves rows that compare equal in the order they are in', () => {
    assert.deepEqual(sortOrder(['x', 'b', 'x', 'a', 'x'], false, 'en'), [3, 1, 0, 2, 4]);
    assert.deepEqual(sortOrder(['x', 'b', 'x', 'a', 'x'], true, 'en'), [0, 2, 4, 1, 3]);
    assert.deepEqual(sortOrder(['1', '1.0', '1,0'], false, 'en'), [0, 1, 2].sort((a, b) => ['1', '1.0', '1,0'][a]!.localeCompare(['1', '1.0', '1,0'][b]!, 'en', { numeric: true })));
    assert.deepEqual(sortOrder([], false, 'en'), []);
    assert.deepEqual(sortOrder(['only'], true, 'en'), [0]);
  });

  it('does not take for a number what only has digits in it', () => {
    assert.deepEqual(sorted(['2024-03-01', '2023-12-31', '2024-01-15']), ['2023-12-31', '2024-01-15', '2024-03-01'], 'dates written year first');
    assert.deepEqual(sorted(['1.2.10', '1.2.3', '1.10.0']), ['1.2.3', '1.2.10', '1.10.0'], 'versions');
    assert.deepEqual(sorted(['10:30', '9:05', '10:05']), ['9:05', '10:05', '10:30'], 'times');
    assert.deepEqual(sorted(['1,23.4', '1,2'], false, 'en'), ['1,2', '1,23.4'], 'digits grouped any other way than by three');
    assert.deepEqual(sorted(['--5', '-5', '+-5']), sorted(['+-5', '--5', '-5']), 'two signs');
  });

  it('orders texts as the language of the interface does', () => {
    assert.deepEqual(sorted(['z', '\u00f6', 'a'], false, 'de'), ['a', '\u00f6', 'z']);
    assert.deepEqual(sorted(['z', '\u00f6', 'a'], false, 'sv'), ['a', 'z', '\u00f6']);
    assert.deepEqual(sorted(['b', 'a'], false, 'not a language'), ['a', 'b'], 'and as usual when it is told no language');
    assert.deepEqual(sortOrder(['b', 'a'], false), [1, 0], 'or none at all');
  });
});
