import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  deleteRow,
  editText,
  encodeScalar,
  insertRowAfter,
  isEditable,
  isMultiline,
  listItems,
  newFrontMatter,
  parseFrontMatter,
  setKey,
  setList,
  setValue,
  toggle,
  type FrontMatter,
  type Row,
} from '../src/webview/frontMatter';
import { applyChanges, type TextChange } from '../src/webview/tableModel';

/** A front matter block around these lines of YAML. */
const block = (...yaml: string[]): string => ['---', ...yaml, '---'].join('\n');

function read(...yaml: string[]): FrontMatter {
  const model = parseFrontMatter(block(...yaml));
  assert.ok(model, `not read: ${JSON.stringify(yaml)}`);
  return model;
}

/** What a row shows: its name, how far it is set in, and its value in a few words. */
function shown(row: Row): string {
  const name = row.kind === 'item' ? '-' : (row.key?.text ?? '?');
  const { value } = row;
  const said =
    value.kind === 'scalar'
      ? value.boolean === null
        ? `"${value.scalar.text}"`
        : `[${value.boolean ? 'x' : ' '}]`
      : value.kind === 'list'
        ? `(${value.items.map((item) => item.text).join('|')})`
        : value.kind === 'text'
          ? `${value.folded ? '>' : '|'}${JSON.stringify(value.shown)}`
          : value.kind === 'raw'
            ? `raw ${JSON.stringify(value.text)}`
            : value.kind;
  return `${'  '.repeat(row.depth)}${name}: ${said}`;
}

const rowsOf = (...yaml: string[]): string[] => read(...yaml).rows.map(shown);

/** The YAML after a change, without the two lines around it. */
function after(model: FrontMatter, change: TextChange | null): string[] {
  assert.ok(change, 'a change was expected');
  const result = applyChanges(model.source, [change]);
  assert.ok(result.startsWith('---\n') && result.endsWith('---'), 'the lines around the YAML are not touched');
  const body = result.slice(4, -3);
  return body === '' ? [] : body.replace(/\n$/, '').split('\n');
}

describe('reading a front matter', () => {
  it('lists the properties with what each one holds', () => {
    assert.deepEqual(
      rowsOf(
        'title: Hello world # a note',
        'empty:',
        'quoted: "a: b"',
        "single: 'it''s'",
        'draft: true',
        'count: 12',
        'tags: [a, "b c", d]',
        'authors:',
        '  - Ana',
        '  - João Lima',
        'meta:',
        '  kind: memory',
        '  when: 2026-11-23T19:35:00.000Z',
      ),
      [
        'title: "Hello world"',
        'empty: empty',
        'quoted: "a: b"',
        'single: "it\'s"',
        'draft: [x]',
        'count: "12"',
        'tags: (a|b c|d)',
        'authors: group',
        '  -: "Ana"',
        '  -: "João Lima"',
        'meta: group',
        '  kind: "memory"',
        '  when: "2026-11-23T19:35:00.000Z"',
      ],
    );
  });

  it('reads blocks of text: lines kept, or joined when the block says so', () => {
    assert.deepEqual(
      rowsOf('lit: |-', '  keep', '    this', '', '  too', 'desc: >', '  Folded text', '  on two lines', '', '  and a second paragraph', 'last: 1'),
      ['lit: |"keep\\n  this\\n\\ntoo"', 'desc: >"Folded text on two lines\\nand a second paragraph"', 'last: "1"'],
    );
    const model = read('desc: >', '  one', '  two', '', 'next: 1');
    const value = model.rows[0]!.value;
    assert.equal(value.kind, 'text');
    if (value.kind !== 'text') return;
    assert.equal(value.text, 'one\ntwo', 'as written, without the indentation');
    assert.equal(model.source.slice(value.from, value.to), '  one\n  two', 'the empty line after the block is not part of it');
    assert.equal(value.indent, '  ');
  });

  it('ends a block of text at its last line that has text', () => {
    const model = read('desc: |', '  one', '  ', '', 'next: 1');
    const value = model.rows[0]!.value;
    assert.equal(value.kind, 'text');
    if (value.kind !== 'text') return;
    assert.equal(value.text, 'one');
    assert.equal(model.source.slice(value.from, value.to), '  one', 'a line of spaces after it is not part of the text');
    assert.deepEqual(after(model, setValue(model, 0, 'one\ntwo')), ['desc: |', '  one', '  two', '  ', '', 'next: 1'], 'and stays where it is');
    assert.deepEqual(rowsOf('desc: |', '     ', '  one', 'next: 1'), ['desc: |"\\none"', 'next: "1"'], 'an empty line before the text is a line of the text');
  });

  it('takes away quotes and escapes, and joins a value written over several lines', () => {
    assert.deepEqual(rowsOf('a: "tab\\there \\"quoted\\" \\u00e9 \\x41 \\\\"', "b: 'two '' quotes'", 'c: plain text', '  that goes on', 'd: "first', '  second"'), [
      'a: "tab\there "quoted" é A \\"',
      'b: "two \' quotes"',
      'c: "plain text that goes on"',
      'd: "first second"',
    ]);
    assert.deepEqual(rowsOf('a: "line\\nbreak"'), ['a: "line\nbreak"']);
    assert.deepEqual(
      rowsOf('a: "first', '', '', '  second"', 'b: "join\\', '  ed"', 'c: "face \\U0001F600"'),
      ['a: "first\n\nsecond"', 'b: "joined"', `c: "face ${String.fromCodePoint(0x1f600)}"`],
      'between double quotes each empty line is a line break, and a line break after a backslash is nothing',
    );
  });

  it('shows as it is written a text between quotes with an escape YAML does not have', () => {
    assert.deepEqual(rowsOf('a: "bad \\q escape"', 'b: "\\u12"', 'c: "\\U00110000"', 'd: fine'), [
      'a: raw "\\"bad \\\\q escape\\""',
      'b: raw "\\"\\\\u12\\""',
      'c: raw "\\"\\\\U00110000\\""',
      'd: "fine"',
    ]);
  });

  it('reads true and false, however they are capitalised, and nothing else as a check box', () => {
    assert.deepEqual(rowsOf('a: true', 'b: False', 'c: TRUE', 'd: "true"', 'e: yes', 'f: on', 'g: truthy'), [
      'a: [x]',
      'b: [ ]',
      'c: [x]',
      'd: "true"',
      'e: "yes"',
      'f: "on"',
      'g: "truthy"',
    ]);
  });

  it('knows the lines of each row, the rows below it included', () => {
    const model = read('title: T', 'meta:', '  kind: memory', '  tags:', '    - a', '    - b', 'last: 1');
    const lines = (row: Row): string => model.source.slice(row.from, row.to);
    assert.deepEqual(
      model.rows.map((row) => [row.depth, row.indent.length, lines(row)]),
      [
        [0, 0, 'title: T'],
        [0, 0, 'meta:\n  kind: memory\n  tags:\n    - a\n    - b'],
        [1, 2, '  kind: memory'],
        [1, 2, '  tags:\n    - a\n    - b'],
        [2, 4, '    - a'],
        [2, 4, '    - b'],
        [0, 0, 'last: 1'],
      ],
    );
    assert.equal(model.source.slice(model.bodyFrom, model.bodyTo), 'title: T\nmeta:\n  kind: memory\n  tags:\n    - a\n    - b\nlast: 1\n');
  });

  it('is empty when there is nothing between the two lines', () => {
    assert.deepEqual(read().rows, []);
    assert.deepEqual(read('').rows, []);
    assert.deepEqual(read('', '  ', '').rows, []);
    assert.equal(parseFrontMatter('---\n---')?.bodyFrom, 4);
    assert.equal(parseFrontMatter('---\n---')?.bodyTo, 4);
  });

  it('shows as it is written what is not a field: references, tags, groups on one line, lists of groups', () => {
    assert.deepEqual(
      rowsOf('anch: &a value', 'ref: *a', 'tagged: !!str 12', 'map: {a: 1, b: 2}', 'nested: [a, [b, c]]', 'long: [a,', '  b]', 'people:', '  - name: x', '    v: 1', 'keep: |2', '    text', 'ok: 1'),
      [
        'anch: raw "&a value"',
        'ref: raw "*a"',
        'tagged: raw "!!str 12"',
        'map: raw "{a: 1, b: 2}"',
        'nested: raw "[a, [b, c]]"',
        'long: raw "[a,\\n  b]"',
        'people: raw "- name: x\\n  v: 1"',
        'keep: raw "|2\\n    text"',
        'ok: "1"',
      ],
    );
  });

  it('is not read when it is not a list of names and values', () => {
    for (const source of [
      'title: T',
      '---\ntitle: T',
      '---\ntitle: T\n---\n',
      '--- \ntitle: T\n---',
      '---\n- a\n- b\n---',
      '---\njust text\n---',
      '---\n[a, b]\n---',
      '---\na: [1, 2\nb: 2\n---',
      '---\na: "open\n---',
      '---\na: "ends with an escaped quote\\"\nb: 1\n---',
      "---\na: 'open\nb: 1\n---",
      '---\n? complex\n: value\n---',
      '---\n[a, b]: c\n---',
      '---\n&x a: 1\n---',
      '---\na: 1\n...\nb: 2\n---',
      '---\n%YAML 1.2\n---\na: 1\n---',
      '---\n\ta: 1\n---',
    ]) {
      assert.equal(parseFrontMatter(source), null, JSON.stringify(source));
    }
  });

  it('is not read when it holds nothing but comments, which the table does not show', () => {
    assert.equal(parseFrontMatter(block('# only a comment')), null);
    assert.equal(parseFrontMatter(block('', '# Title', '', '## Section', '')), null, 'as a document that opens with a rule and a heading does');
    assert.deepEqual(rowsOf('# kept, not shown', 'a: 1 # nor this'), ['a: "1"']);
  });

  it('answers the same reading for the same text', () => {
    const source = block('a: 1');
    assert.equal(parseFrontMatter(source), parseFrontMatter(source));
  });
});

describe('writing a value as YAML', () => {
  it('writes text bare when it reads back as the same text', () => {
    for (const text of ['Hello world', 'a-b', '-5', '12', 'true', 'https://example.com/a?b=1#c', 'it\'s', 'a "b" c', 'João', '2026-11-23', 'a:b', 'x.y', 'C:\\dir']) {
      assert.equal(encodeScalar(text, 'plain'), text, text);
      assert.deepEqual(rowsOf(`k: ${encodeScalar(text, 'plain')}`).length, 1, text);
    }
  });

  it('puts quotes around what would be read as something else', () => {
    const quoted: [string, string][] = [
      ['a: b', '"a: b"'],
      ['ends with:', '"ends with:"'],
      ['a #b', '"a #b"'],
      ['#tag', '"#tag"'],
      ['- item', '"- item"'],
      ['-', '"-"'],
      ['---', '"---"'],
      ['...', '"..."'],
      ['[x]', '"[x]"'],
      ['{x}', '"{x}"'],
      ['*star', '"*star"'],
      ['&and', '"&and"'],
      ['!bang', '"!bang"'],
      ['|pipe', '"|pipe"'],
      ['>more', '">more"'],
      ['@at', '"@at"'],
      ['`tick', '"`tick"'],
      ['%percent', '"%percent"'],
      ['?what', '"?what"'],
      [':colon', '":colon"'],
      ['"quoted"', '"\\"quoted\\""'],
      ["'single", '"\'single"'],
      [' spaced ', '" spaced "'],
      ['', '""'],
      ['two\nlines', '"two\\nlines"'],
      ['tab\there', '"tab\\there"'],
      ['back\\slash "q"', 'back\\slash "q"'],
    ];
    for (const [text, expected] of quoted) {
      assert.equal(encodeScalar(text, 'plain'), expected, JSON.stringify(text));
      const row = read(`k: ${expected}`).rows[0]!;
      assert.equal(row.value.kind === 'scalar' ? row.value.scalar.text : null, text, `read back: ${JSON.stringify(text)}`);
    }
  });

  it('keeps the quotes a value had', () => {
    assert.equal(encodeScalar('1.0', 'double'), '"1.0"');
    assert.equal(encodeScalar('say "hi"', 'double'), '"say \\"hi\\""');
    assert.equal(encodeScalar('1.0', 'single'), "'1.0'");
    assert.equal(encodeScalar("it's", 'single'), "'it''s'");
    assert.equal(encodeScalar('two\nlines', 'single'), '"two\\nlines"', 'single quotes cannot hold a line break as text');
  });

  it('writes an item of a list on one line between quotes when it has a comma or a bracket', () => {
    assert.equal(encodeScalar('a, b', 'plain', true), '"a, b"');
    assert.equal(encodeScalar('a[1]', 'plain', true), '"a[1]"');
    assert.equal(encodeScalar('a[1]', 'plain'), 'a[1]');
    assert.equal(encodeScalar('plain', 'plain', true), 'plain');
  });

  it('writes the characters a line cannot hold as escapes', () => {
    const bell = String.fromCharCode(7);
    const separator = String.fromCharCode(0x2028);
    assert.equal(encodeScalar(`a${bell}b${separator}c`, 'plain'), '"a\\x07b\\u2028c"');
    const row = read('k: "a\\x07b\\u2028c"').rows[0]!;
    assert.equal(row.value.kind === 'scalar' ? row.value.scalar.text : null, `a${bell}b${separator}c`);
  });
});

describe('changing a value', () => {
  it('changes only the characters that differ', () => {
    const model = read('title: Hello world # note', 'n: 1');
    assert.deepEqual(setValue(model, 0, 'Hello big world'), { from: 17, to: 17, insert: 'big ' });
    assert.deepEqual(after(model, setValue(model, 0, 'Hello big world')), ['title: Hello big world # note', 'n: 1']);
    assert.deepEqual(after(model, setValue(model, 0, 'Bye')), ['title: Bye # note', 'n: 1']);
    assert.equal(setValue(model, 0, 'Hello world'), null, 'the same text is no change');
    assert.equal(setValue(model, 0, '  Hello world \n'), null, 'nor is white space around it');
  });

  it('adds quotes when the new text needs them and keeps the ones that were there', () => {
    const model = read('a: plain', 'b: "quoted"', "c: 'single'");
    assert.deepEqual(after(model, setValue(model, 0, 'now: with a colon')), ['a: "now: with a colon"', 'b: "quoted"', "c: 'single'"]);
    assert.deepEqual(after(model, setValue(model, 1, 'still')), ['a: plain', 'b: "still"', "c: 'single'"]);
    assert.deepEqual(after(model, setValue(model, 2, "it's")), ['a: plain', 'b: "quoted"', "c: 'it''s'"]);
  });

  it('writes a value where there was none, before a comment when there is one', () => {
    const model = read('a:', 'b:   # why', 'c: ', 'list:', '  -', '  - x');
    assert.deepEqual(after(model, setValue(model, 0, 'one')), ['a: one', 'b:   # why', 'c: ', 'list:', '  -', '  - x']);
    assert.deepEqual(after(model, setValue(model, 1, 'two')), ['a:', 'b: two # why', 'c: ', 'list:', '  -', '  - x']);
    assert.deepEqual(after(model, setValue(model, 2, 'three')), ['a:', 'b:   # why', 'c: three', 'list:', '  -', '  - x']);
    assert.deepEqual(after(model, setValue(model, 4, 'item')), ['a:', 'b:   # why', 'c: ', 'list:', '  - item', '  - x']);
    assert.equal(setValue(model, 0, '   '), null, 'nothing typed, nothing written');
  });

  it('removes a bare value that is emptied, and empties one between quotes', () => {
    const model = read('a: text # note', 'b: "text"', 'list:', '  - x');
    assert.deepEqual(after(model, setValue(model, 0, '')), ['a: # note', 'b: "text"', 'list:', '  - x']);
    assert.deepEqual(after(model, setValue(model, 1, '')), ['a: text # note', 'b: ""', 'list:', '  - x']);
    assert.deepEqual(after(model, setValue(model, 3, '')), ['a: text # note', 'b: "text"', 'list:', '  -']);
  });

  it('takes a line break typed in a cell of one line for a space', () => {
    const model = read('a: one');
    assert.deepEqual(after(model, setValue(model, 0, 'one\ntwo')), ['a: one two']);
  });

  it('changes nothing in a row whose value is not typed in place', () => {
    const model = read('group:', '  a: 1', 'ref: &x y', 'list: [a, b]');
    assert.deepEqual(
      [0, 2, 3, 99].map((row) => setValue(model, row, 'typed')),
      [null, null, null, null],
      'a group, YAML shown as written, a list on one line and a row that does not exist',
    );
  });

  it('keeps the line breaks of a value that has them', () => {
    const model = read('a: "one\\ntwo"', 'b: plain', '', '  second paragraph');
    assert.equal(isMultiline(model, 0), true);
    assert.equal(editText(model, 0, 1), 'one\ntwo');
    assert.equal(setValue(model, 0, 'one\ntwo\n'), null, 'the line break the page adds at the end is not a change');
    assert.deepEqual(after(model, setValue(model, 0, 'one\ntwo\nthree')), ['a: "one\\ntwo\\nthree"', 'b: plain', '', '  second paragraph']);
    assert.equal(editText(model, 1, 1), 'plain\nsecond paragraph');
    assert.equal(setValue(model, 1, 'plain\nsecond paragraph'), null);
    assert.deepEqual(after(model, setValue(model, 1, 'plain\nother paragraph')), ['a: "one\\ntwo"', 'b: "plain\\nother paragraph"']);
  });

  it('edits a block of text by its lines, touching only what changed', () => {
    const model = read('desc: >', '  Folded text', '  on two lines', '', 'next: 1');
    assert.equal(isMultiline(model, 0), true);
    assert.equal(editText(model, 0, 1), 'Folded text\non two lines');
    assert.equal(setValue(model, 0, 'Folded text\non two lines\n'), null);
    assert.deepEqual(setValue(model, 0, 'Folded text\non three lines'), { from: 32, to: 34, insert: 'hree' });
    assert.deepEqual(after(model, setValue(model, 0, 'Folded text\non three lines\nnow')), ['desc: >', '  Folded text', '  on three lines', '  now', '', 'next: 1']);
    const more = setValue(model, 0, 'Folded text\non two lines\n\nand more');
    assert.deepEqual(after(model, more), ['desc: >', '  Folded text', '  on two lines', '', '  and more', '', 'next: 1']);
    assert.deepEqual(after(model, setValue(model, 0, '')), ['desc:', '', 'next: 1'], 'emptied, the block goes away');
  });
});

describe('changing the name of a property', () => {
  it('renames it, with quotes when the name needs them', () => {
    const model = read('title: T', 'meta:', '  kind: memory', '  type: project');
    assert.deepEqual(after(model, setKey(model, 0, 'heading')), ['heading: T', 'meta:', '  kind: memory', '  type: project']);
    assert.deepEqual(after(model, setKey(model, 2, 'node kind')), ['title: T', 'meta:', '  node kind: memory', '  type: project']);
    assert.deepEqual(after(model, setKey(model, 0, 'a: b')), ['"a: b": T', 'meta:', '  kind: memory', '  type: project']);
    assert.equal(parseFrontMatter(applyChanges(model.source, [setKey(model, 0, 'a: b')!]))?.rows[0]?.key?.text, 'a: b');
  });

  it('refuses an empty name, the same name, and the name of a neighbour', () => {
    const model = read('title: T', 'meta:', '  title: inner', '  type: project', 'tags:', '  - a');
    assert.equal(setKey(model, 0, '  '), null);
    assert.equal(setKey(model, 0, 'title'), null);
    assert.equal(setKey(model, 0, 'meta'), null, 'two properties of a group cannot share a name');
    assert.equal(setKey(model, 3, 'title'), null);
    assert.ok(setKey(model, 3, 'meta'), 'a name used one level up is free');
    assert.equal(setKey(model, 5, 'x'), null, 'an item has no name');
  });
});

describe('changing a list written on one line', () => {
  it('reads the items typed with commas between them', () => {
    assert.deepEqual(listItems('a, b c ,, d\n e ,'), ['a', 'b c', 'd', 'e']);
    assert.deepEqual(listItems('  '), []);
  });

  it('adds, changes and removes items, keeping the others as they are written', () => {
    const model = read('tags: [a,"b c", d]');
    assert.equal(editText(model, 0, 1), 'a, b c, d');
    assert.equal(setList(model, 0, ['a', 'b c', 'd']), null, 'the same items are no change, however they are spaced');
    assert.deepEqual(after(model, setList(model, 0, ['a', 'b c', 'd', 'e'])), ['tags: [a, "b c", d, e]']);
    assert.deepEqual(after(model, setList(model, 0, ['a', 'x', 'd'])), ['tags: [a, "x", d]']);
    assert.deepEqual(after(model, setList(model, 0, ['a'])), ['tags: [a]']);
    assert.deepEqual(after(model, setList(model, 0, [])), ['tags: []']);
    assert.deepEqual(after(model, setList(model, 0, ['a', 'b c', 'd', 'x: y', '[z]'])), ['tags: [a, "b c", d, "x: y", "[z]"]']);
  });

  it('fills an empty list', () => {
    const model = read('tags: []');
    assert.deepEqual(after(model, setList(model, 0, ['one', 'two'])), ['tags: [one, two]']);
  });

  it('is not typed in place when an item has a comma', () => {
    const model = read('ok: [a, b]', 'no: [a, "b, c"]');
    assert.equal(isEditable(model, 0, 1), true);
    assert.equal(isEditable(model, 1, 1), false);
  });
});

describe('ticking a true or false', () => {
  it('writes the other word in the same letter case', () => {
    const model = read('a: true', 'b: False', 'c: TRUE', 'd: text');
    assert.deepEqual(after(model, toggle(model, 0)), ['a: false', 'b: False', 'c: TRUE', 'd: text']);
    assert.deepEqual(after(model, toggle(model, 1)), ['a: true', 'b: True', 'c: TRUE', 'd: text']);
    assert.deepEqual(after(model, toggle(model, 2)), ['a: true', 'b: False', 'c: FALSE', 'd: text']);
    assert.equal(toggle(model, 3), null);
    assert.equal(isEditable(model, 0, 1), false, 'a check box is ticked, not typed in');
  });
});

describe('removing and inserting rows', () => {
  it('removes a property with everything below it', () => {
    const model = read('title: T', 'meta:', '  kind: memory', '  tags:', '    - a', '    - b', 'last: 1');
    assert.deepEqual(after(model, deleteRow(model, 0)), ['meta:', '  kind: memory', '  tags:', '    - a', '    - b', 'last: 1']);
    assert.deepEqual(after(model, deleteRow(model, 1)), ['title: T', 'last: 1']);
    assert.deepEqual(after(model, deleteRow(model, 3)), ['title: T', 'meta:', '  kind: memory', 'last: 1']);
    assert.deepEqual(after(model, deleteRow(model, 4)), ['title: T', 'meta:', '  kind: memory', '  tags:', '    - b', 'last: 1']);
    assert.deepEqual(after(model, deleteRow(model, 6)), ['title: T', 'meta:', '  kind: memory', '  tags:', '    - a', '    - b']);
    assert.equal(deleteRow(model, 7), null);
  });

  it('leaves an empty front matter when the last property goes', () => {
    const model = read('only: 1');
    assert.deepEqual(after(model, deleteRow(model, 0)), []);
    assert.deepEqual(parseFrontMatter(applyChanges(model.source, [deleteRow(model, 0)!]))?.rows, []);
  });

  it('inserts a property after a row and what belongs to it, at the same level', () => {
    const model = read('title: T', 'meta:', '  kind: memory', '  tags:', '    - a', 'last: 1');
    const top = insertRowAfter(model, 1, 'property');
    assert.deepEqual(after(model, top?.change ?? null), ['title: T', 'meta:', '  kind: memory', '  tags:', '    - a', 'property:', 'last: 1']);
    assert.equal(top?.row, 5, 'the new row comes after the rows of the group');
    const inner = insertRowAfter(model, 2, 'property');
    assert.deepEqual(after(model, inner?.change ?? null), ['title: T', 'meta:', '  kind: memory', '  property:', '  tags:', '    - a', 'last: 1']);
    assert.equal(inner?.row, 3);
    const end = insertRowAfter(model, 5, 'property');
    assert.deepEqual(after(model, end?.change ?? null), ['title: T', 'meta:', '  kind: memory', '  tags:', '    - a', 'last: 1', 'property:']);
    assert.equal(end?.row, 6);
    assert.equal(insertRowAfter(model, 9, 'property'), null);
  });

  it('gives the new property a name its neighbours do not have', () => {
    const model = read('property: 1', 'property2: 2', 'meta:', '  property: 3');
    assert.deepEqual(after(model, insertRowAfter(model, 0, 'property')?.change ?? null), ['property: 1', 'property3:', 'property2: 2', 'meta:', '  property: 3']);
    assert.deepEqual(after(model, insertRowAfter(model, 3, 'property')?.change ?? null), ['property: 1', 'property2: 2', 'meta:', '  property: 3', '  property2:']);
  });

  it('inserts an item after an item', () => {
    const model = read('tags:', '  - a', '  - b', 'last: 1');
    const added = insertRowAfter(model, 1, 'property');
    assert.deepEqual(after(model, added?.change ?? null), ['tags:', '  - a', '  -', '  - b', 'last: 1']);
    assert.equal(added?.row, 2);
    const read2 = parseFrontMatter(applyChanges(model.source, [added!.change]));
    assert.deepEqual(read2?.rows.map(shown), ['tags: group', '  -: "a"', '  -: empty', '  -: "b"', 'last: "1"']);
  });

  it('inserts the first property of an empty front matter', () => {
    for (const model of [read(), read('', '')]) {
      const added = insertRowAfter(model, -1, 'property');
      assert.equal(added?.row, 0);
      const result = parseFrontMatter(applyChanges(model.source, [added!.change]));
      assert.deepEqual(result?.rows.map(shown), ['property: empty']);
    }
    assert.deepEqual(after(read('', ''), insertRowAfter(read('', ''), -1, 'property')?.change ?? null), ['', '', 'property:'], 'after the empty lines it had');
  });

  it('starts a document with a front matter of one property', () => {
    assert.equal(newFrontMatter('property'), '---\nproperty:\n---\n');
    assert.deepEqual(parseFrontMatter(newFrontMatter('property').trimEnd())?.rows.map(shown), ['property: empty']);
    assert.equal(newFrontMatter('a: b'), '---\n"a: b":\n---\n');
  });
});

describe('what can be typed in place', () => {
  it('is a name, a value, a list of one line and a block of text', () => {
    const model = read('title: T', 'empty:', 'draft: true', 'tags: [a, b]', 'meta:', '  kind: x', 'list:', '  - item', 'desc: |', '  text', 'ref: *a');
    const editable = model.rows.map((_, index) => [isEditable(model, index, 0), isEditable(model, index, 1)]);
    assert.deepEqual(editable, [
      [true, true], // title
      [true, true], // empty
      [true, false], // draft: a check box
      [true, true], // tags
      [true, false], // meta: a group
      [true, true], // kind
      [true, false], // list: a group
      [false, true], // an item has no name
      [true, true], // desc
      [true, false], // ref: raw YAML
    ]);
    assert.equal(isEditable(model, 99, 0), false);
    assert.equal(editText(model, 0, 0), 'title');
    assert.equal(editText(model, 7, 0), '');
    assert.equal(editText(model, 1, 1), '');
    assert.equal(editText(model, 99, 1), '');
    assert.equal(isMultiline(model, 0), false);
    assert.equal(isMultiline(model, 8), true);
  });
});
