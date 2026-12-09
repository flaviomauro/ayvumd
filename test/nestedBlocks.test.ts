import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { EditorState } from '@codemirror/state';
import type { Decoration } from '@codemirror/view';
import { readingMode } from '../src/webview/environment';
import { blockField, findBlocks, sectionOpen } from '../src/webview/livePreview/blocks';
import { toggleSection } from '../src/webview/livePreview/effects';
import { changed, items, stateOf } from './support/preview';

const TABLE = '| A | B |\n|---|---|\n| 1 | 2 |';
const DIAGRAM = '```mermaid\ngraph LR\n    A --> B\n```';

/** A block with `lead` in front of each of its lines, as it is written inside a list item or a quote. */
const led = (block: string, lead: string): string =>
  block
    .split('\n')
    .map((line) => `${lead}${line}`)
    .join('\n');

const open = (doc: string, selection: number | [number, number] = 0, reading = false): EditorState =>
  stateOf(doc, selection, [blockField, readingMode.of(reading)]);

const IN_ITEM = { quote: 0, columns: 2, alert: '' };
const IN_QUOTE = { quote: 1, columns: 0, alert: '' };

interface Drawn {
  from: number;
  to: number;
  name: string;
  widget: Record<string, unknown>;
}

function drawn(state: EditorState): Drawn[] {
  return items(state.field(blockField).decorations)
    .map(({ from, to, decoration }) => {
      const widget = ((decoration as Decoration).spec as { widget?: Record<string, unknown> & { constructor: { name: string } } }).widget;
      return { from, to, name: widget?.constructor.name ?? 'hidden', widget: widget ?? {} };
    });
}

describe('finding blocks inside lists and quotes', () => {
  it('finds a table in a list item: its lines as they are, and where it stands', () => {
    const table = led(TABLE, '   ');
    const doc = `1. Step:\n\n${table}\n\n2. Next\n`;
    const from = doc.indexOf(table);
    assert.deepEqual(findBlocks(open(doc)), [
      { kind: 'table', from, to: from + table.length, text: table, nest: { quote: 0, columns: 3, alert: '' } },
    ]);
  });

  it('finds a table in a quote, and says which alert the quote is', () => {
    const table = led(TABLE, '> ');
    const doc = `> Note:\n>\n${table}\n\nafter`;
    const from = doc.indexOf(table);
    assert.deepEqual(findBlocks(open(doc)), [{ kind: 'table', from, to: from + table.length, text: table, nest: IN_QUOTE }]);
    assert.deepEqual(findBlocks(open(`> [!WARNING]\n>\n${table}\n`))[0]?.nest, { quote: 1, columns: 0, alert: 'warning' });
    assert.deepEqual(findBlocks(open(`> [!note]\n>\n${table}\n`))[0]?.nest, { quote: 1, columns: 0, alert: 'note' });
    assert.deepEqual(findBlocks(open(`> [!OTHER]\n>\n${table}\n`))[0]?.nest, IN_QUOTE, 'any other mark is a plain quote');
  });

  it('reads the code of a nested diagram without the leads of its lines', () => {
    const inItem = '  ```mermaid\n  graph TD\n\n    A-->B\n  ```';
    const inQuote = '> ```puml\n> A -> B\n>   note\n> ```';
    const doc = `- Flow:\n\n${inItem}\n\n${inQuote}\n`;
    const blocks = findBlocks(open(doc));
    assert.deepEqual(
      blocks.map(({ kind, text, nest }) => [kind, text, nest]),
      [
        ['mermaid', 'graph TD\n\n  A-->B', IN_ITEM],
        ['plantuml', 'A -> B\n  note', IN_QUOTE],
      ],
    );
    assert.deepEqual([blocks[0]!.from, blocks[0]!.to], [doc.indexOf(inItem), doc.indexOf(inItem) + inItem.length], 'whole lines, leads included');
    assert.deepEqual([blocks[1]!.from, blocks[1]!.to], [doc.indexOf(inQuote), doc.indexOf(inQuote) + inQuote.length]);
    assert.deepEqual(findBlocks(open('- x\n\n  ```mermaid\n  ```\n'))[0]?.text, '', 'an empty one');
  });

  it('finds a video and a block of HTML in a list item, and reads them without their leads', () => {
    const doc = '- See:\n\n  <video src="a.mp4" controls></video>\n\n  <p align="center">\n    x\n  </p>\n';
    assert.deepEqual(
      findBlocks(open(doc)).map(({ kind, text, nest }) => [kind, text, nest]),
      [
        ['video', '<video src="a.mp4" controls></video>', IN_ITEM],
        ['html', '<p align="center">\n  x\n</p>', IN_ITEM],
      ],
    );
    const html = findBlocks(open(doc))[1]!;
    assert.deepEqual([html.from, html.to], [doc.indexOf('  <p'), doc.indexOf('  </p>') + 6], 'from the start of its first line to the end of its last');
  });

  it('finds a block of HTML in a quote', () => {
    const doc = '> text\n>\n> <p align="center">x</p>\n\nafter';
    assert.deepEqual(findBlocks(open(doc)), [
      { kind: 'html', from: doc.indexOf('> <p'), to: doc.indexOf('</p>') + 4, text: '<p align="center">x</p>', nest: IN_QUOTE },
    ]);
  });

  it('says how deep a block is when lists and quotes are inside one another', () => {
    const inQuoteInItem = `- Item\n\n${led(TABLE, '  > ')}\n`;
    assert.deepEqual(findBlocks(open(inQuoteInItem))[0]?.nest, { quote: 1, columns: 2, alert: '' });
    const inItemInQuote = `> - Item\n>\n${led(TABLE, '>   ')}\n`;
    assert.deepEqual(findBlocks(open(inItemInQuote))[0]?.nest, { quote: 1, columns: 2, alert: '' });
    const twoQuotes = `> > text\n> >\n${led(TABLE, '> > ')}\n`;
    assert.deepEqual(findBlocks(open(twoQuotes))[0]?.nest, { quote: 2, columns: 0, alert: '' });
    const deepItem = `- a\n  - b\n\n${led(TABLE, '    ')}\n`;
    assert.deepEqual(findBlocks(open(deepItem))[0]?.nest, { quote: 0, columns: 4, alert: '' });
  });

  it('leaves as text a block that starts on the line of a list marker', () => {
    for (const doc of [
      '- | A | B |\n  |---|---|\n  | 1 | 2 |\n',
      '1. ```mermaid\n   graph TD\n   ```\n',
      '- <p align="center">x</p>\n',
      '- <video src="a.mp4" controls></video>\n',
      '> - | A | B |\n>   |---|---|\n>   | 1 | 2 |\n',
    ]) {
      assert.deepEqual(findBlocks(open(doc)), [], JSON.stringify(doc));
    }
  });

  it('leaves as text a nested block of HTML whose lines do not all start alike', () => {
    assert.deepEqual(findBlocks(open('> <p align="center">\n>x\n> </p>\n')), [], 'a mark without its space');
    assert.deepEqual(findBlocks(open('- a\n\n   <p align="center">\n  x\n   </p>\n')), [], 'a line with less indentation');
  });
});

describe('sections inside lists and quotes', () => {
  const IN_LIST = '- Item\n\n  <details>\n  <summary>S</summary>\n\n  inside\n\n  </details>\n\nafter';
  const IN_A_QUOTE = '> <details>\n> <summary>Q</summary>\n>\n> quoted\n>\n> </details>\n\nafter';

  it('pair their start and their end inside the same list item', () => {
    const blocks = findBlocks(open(IN_LIST));
    const end = IN_LIST.indexOf('  </details>') + 12;
    assert.deepEqual(blocks, [
      { kind: 'details', from: IN_LIST.indexOf('  <details>'), to: IN_LIST.indexOf('</summary>') + 10, text: '<details>\n<summary>S</summary>', open: false, end, nest: IN_ITEM },
      { kind: 'detailsEnd', from: IN_LIST.indexOf('  </details>'), to: end, text: '</details>', nest: IN_ITEM },
    ]);
  });

  it('are read in a quote, where what they hold is HTML to the parser', () => {
    const blocks = findBlocks(open(IN_A_QUOTE));
    assert.deepEqual(
      blocks.map(({ kind, text, nest }) => [kind, text, nest]),
      [
        ['details', '<details>\n<summary>Q</summary>', IN_QUOTE],
        // The lines between the start and the end are one run of HTML, empty lines included.
        ['html', '\nquoted\n', IN_QUOTE],
        ['detailsEnd', '</details>', IN_QUOTE],
      ],
    );
    assert.equal(blocks[0]!.end, IN_A_QUOTE.indexOf('> </details>') + 12);
    assert.deepEqual(
      [blocks[1]!.from, blocks[1]!.to],
      [IN_A_QUOTE.indexOf('>\n> quoted'), IN_A_QUOTE.indexOf('> </details>') - 1],
      'the lines of the document, leads included',
    );
  });

  it('do not pair a start in a list item with an end outside it', () => {
    assert.deepEqual(findBlocks(open('- Item\n\n  <details>\n  <summary>S</summary>\n\n  inside\n\n</details>\n')), []);
    assert.deepEqual(findBlocks(open('<details>\n<summary>S</summary>\n\n- Item\n\n  </details>\n')), []);
  });

  it('pair apart from a section around the list they are in', () => {
    const doc = '<details>\n<summary>Outer</summary>\n\n- Item\n\n  <details>\n  <summary>Inner</summary>\n\n  deep\n\n  </details>\n\n</details>\n';
    const blocks = findBlocks(open(doc));
    assert.deepEqual(blocks.map((block) => block.kind), ['details', 'details', 'detailsEnd', 'detailsEnd']);
    assert.equal(blocks[0]!.end, doc.lastIndexOf('</details>') + 10, 'the outer one ends at the last line');
    assert.equal(blocks[1]!.end, doc.indexOf('  </details>') + 12, 'the inner one at the line inside the item');
    assert.equal('nest' in blocks[0]!, false);
    assert.deepEqual(blocks[1]!.nest, IN_ITEM);
  });

  it('are closed until opened, and hide their lines whole', () => {
    let state = open(IN_LIST);
    const [start] = state.field(blockField).blocks;
    assert.equal(sectionOpen(state.field(blockField).chosen, start!), false);
    assert.deepEqual(state.field(blockField).folded, [{ from: start!.to + 1, to: start!.end }]);
    assert.deepEqual(
      drawn(state).map(({ name, widget }) => [name, widget.nest]),
      [
        ['SectionWidget', IN_ITEM],
        ['hidden', undefined],
      ],
    );
    state = state.update({ effects: toggleSection.of(start!.from) }).state;
    assert.deepEqual(state.field(blockField).folded, []);
    assert.deepEqual(drawn(state).map(({ name, widget }) => [name, widget.open ?? null]), [
      ['SectionWidget', true],
      ['hidden', null],
    ]);
    assert.equal(state.doc.toString(), IN_LIST, 'the document is as it was');
  });
});

describe('drawing blocks inside lists and quotes', () => {
  const table = led(TABLE, '  ');
  const diagram = led(DIAGRAM, '> ');
  const DOC = `- item\n\n${table}\n\n${diagram}\n\nend`;
  const tableFrom = DOC.indexOf(table);
  const diagramFrom = DOC.indexOf(diagram);

  it('replaces their lines, leads included, and tells each drawing where it stands', () => {
    const [first, second] = drawn(open(DOC));
    assert.deepEqual([first!.from, first!.to, first!.name], [tableFrom, tableFrom + table.length, 'TableWidget']);
    assert.equal(first!.widget.source, table, 'a table is given its lines as they are');
    assert.deepEqual(first!.widget.nest, IN_ITEM);
    assert.deepEqual([second!.from, second!.to, second!.name], [diagramFrom, diagramFrom + diagram.length, 'DiagramWidget']);
    assert.equal(second!.widget.code, 'graph LR\n    A --> B');
    assert.deepEqual(second!.widget.nest, IN_QUOTE);
  });

  it('opens a nested diagram when the cursor is on its lines, with the drawing below', () => {
    const state = open(DOC, diagramFrom + 14);
    const [, second] = drawn(state);
    assert.deepEqual([second!.from, second!.to, second!.widget.live], [diagramFrom + diagram.length, diagramFrom + diagram.length, true]);
    assert.deepEqual(second!.widget.nest, IN_QUOTE, 'which stands where the block does');
  });

  it('keeps a block that a change does not touch, and reads again one it does', () => {
    let state = open(DOC);
    const [before] = state.field(blockField).blocks;
    state = changed(state, { changes: { from: 3, insert: 'x' } });
    const [moved] = state.field(blockField).blocks;
    assert.deepEqual([moved!.from, moved!.text, moved!.nest], [before!.from + 1, before!.text, IN_ITEM]);
    const at = state.doc.toString().indexOf('| 1 |') + 2;
    state = changed(state, { changes: { from: at, to: at + 1, insert: '99' } });
    assert.equal(state.field(blockField).blocks[0]!.text, table.replace('| 1 |', '| 99 |'));
    assert.equal(drawn(state)[0]!.widget.source, table.replace('| 1 |', '| 99 |'));
  });

  it('draws a different widget when only the place of the block changes', () => {
    // The same table, one level deeper: what stands for it has to be drawn again.
    const one = drawn(open(`- a\n\n${led(TABLE, '  ')}\n`))[0]!.widget as { eq(other: unknown): boolean };
    const same = drawn(open(`- b\n\n${led(TABLE, '  ')}\n`))[0]!.widget;
    const deeper = drawn(open(`- a\n  - b\n\n${led(TABLE, '    ')}\n`))[0]!.widget;
    assert.deepEqual((same as { nest: unknown }).nest, IN_ITEM);
    assert.equal((deeper as { source: string }).source === (one as unknown as { source: string }).source, false, 'the lines differ by their leads');
    const quoted = drawn(open(`> ${DIAGRAM.replace(/\n/g, '\n> ')}\n`))[0]!.widget as { eq(other: unknown): boolean };
    const plain = drawn(open(`${DIAGRAM}\n`))[0]!.widget;
    assert.equal(quoted.eq(plain), false, 'the same code at the top level is another drawing');
    assert.equal(quoted.eq(drawn(open(`> ${DIAGRAM.replace(/\n/g, '\n> ')}\n\nmore`))[0]!.widget), true);
  });

  it('is told about reading mode like any other', () => {
    const [first, second] = drawn(open(DOC, diagramFrom + 14, true));
    assert.equal(first!.widget.reading, true);
    assert.deepEqual([second!.from, second!.to, second!.widget.locked], [diagramFrom, diagramFrom + diagram.length, true]);
  });
});
