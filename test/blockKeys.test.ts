import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EditorState } from '@codemirror/state';
import type { Command } from '@codemirror/view';
import { readingMode } from '../src/webview/environment';
import { blockKeymap, cursorAfterFrontMatter, typeNextToTable } from '../src/webview/livePreview/blockKeys';
import { blockField } from '../src/webview/livePreview/blocks';
import { editBlockSource } from '../src/webview/livePreview/effects';
import { FakeView, stateOf } from './support/preview';

const TABLE = '| A | B |\n|---|---|\n| 1 | 2 |';
const DIAGRAM = '```mermaid\ngraph LR\n```';
const DOC = `intro\n\n${TABLE}\n\nmiddle\n\n${DIAGRAM}\n\nend`;

const tableFrom = DOC.indexOf(TABLE);
const tableTo = tableFrom + TABLE.length;
const diagramFrom = DOC.indexOf(DIAGRAM);
const diagramTo = diagramFrom + DIAGRAM.length;

function viewAt(selection: number | [number, number], options: { readOnly?: boolean; doc?: string } = {}): FakeView {
  const readOnly = options.readOnly === true;
  return new FakeView(stateOf(options.doc ?? DOC, selection, [blockField, readingMode.of(readOnly), EditorState.readOnly.of(readOnly)]));
}

function key(name: string): Command {
  const binding = blockKeymap.find((candidate) => candidate.key === name);
  assert.ok(binding?.run, name);
  return binding.run;
}

const selectionOf = (view: FakeView): [number, number] => [view.state.selection.main.from, view.state.selection.main.to];
const tables = (view: FakeView): string[] =>
  view.state.field(blockField).blocks.filter((block) => block.kind === 'table').map((block) => block.text);

describe('Backspace and Delete next to a drawn block', () => {
  it('select a table instead of deleting into it', () => {
    for (const [name, position] of [
      ['Backspace', tableTo + 1],
      ['Backspace', tableTo],
      ['Delete', tableFrom - 1],
      ['Delete', tableFrom],
    ] as const) {
      const view = viewAt(position);
      assert.equal(key(name)(view.asView), true, `${name} at ${position}`);
      assert.deepEqual(selectionOf(view), [tableFrom, tableTo]);
      assert.equal(view.text, DOC, 'nothing was deleted');
      // With the table selected the key is no longer taken over: pressing it again deletes the table.
      assert.equal(key(name)(view.asView), false);
    }
  });

  it('open a diagram for editing, at the end the cursor came from', () => {
    const after = viewAt(diagramTo + 1);
    assert.equal(key('Backspace')(after.asView), true);
    assert.deepEqual(selectionOf(after), [diagramTo, diagramTo]);
    const before = viewAt(diagramFrom - 1);
    assert.equal(key('Delete')(before.asView), true);
    assert.deepEqual(selectionOf(before), [diagramFrom, diagramFrom]);
    assert.equal(after.text, DOC);
  });

  it('are left alone anywhere else', () => {
    for (const position of [0, 3, tableFrom - 2, tableTo + 2, DOC.indexOf('middle') + 2, DOC.length]) {
      assert.equal(key('Backspace')(viewAt(position).asView), false, `Backspace at ${position}`);
      assert.equal(key('Delete')(viewAt(position).asView), false, `Delete at ${position}`);
    }
    assert.equal(key('Backspace')(viewAt(tableFrom - 1).asView), false, 'Backspace before the table');
    assert.equal(key('Delete')(viewAt(tableTo + 1).asView), false, 'Delete after the table');
  });

  it('are left alone with a selection and in a document that cannot change', () => {
    assert.equal(key('Backspace')(viewAt([tableTo + 1, tableTo + 3]).asView), false);
    assert.equal(key('Backspace')(viewAt(tableTo + 1, { readOnly: true }).asView), false);
    assert.equal(key('Delete')(viewAt(tableFrom - 1, { readOnly: true }).asView), false);
  });

  it('are left alone next to a block that is open as text', () => {
    const table = viewAt(tableFrom + 3);
    table.dispatch({ effects: editBlockSource.of(tableFrom + 3) });
    table.dispatch({ selection: { anchor: tableTo } });
    assert.equal(table.state.field(blockField).sourceAt >= 0, true);
    assert.equal(key('Backspace')(table.asView), false, 'in the source of a table Backspace deletes a character');

    const diagram = viewAt(diagramTo);
    assert.equal(key('Backspace')(diagram.asView), false, 'the diagram is already open');
  });
});

describe('Enter at the end of a table', () => {
  it('starts a paragraph below it, separated by an empty line', () => {
    const view = viewAt(tableTo);
    assert.equal(key('Enter')(view.asView), true);
    assert.equal(view.text, DOC.replace(`${TABLE}\n\nmiddle`, `${TABLE}\n\n\n\nmiddle`));
    assert.deepEqual(selectionOf(view), [tableTo + 2, tableTo + 2]);
    assert.deepEqual(tables(view), [TABLE], 'the table is as it was');
  });

  it('is an ordinary Enter anywhere else', () => {
    for (const position of [0, tableFrom, tableTo + 1, diagramTo, DOC.length]) {
      assert.equal(key('Enter')(viewAt(position).asView), false, `at ${position}`);
    }
    assert.equal(key('Enter')(viewAt(tableTo, { readOnly: true }).asView), false);
  });
});

describe('typing next to a table', () => {
  it('before it: the text gets a paragraph of its own above', () => {
    const view = viewAt(tableFrom);
    assert.equal(typeNextToTable(view.asView, tableFrom, tableFrom, 'x'), true);
    assert.equal(view.text, DOC.replace(TABLE, `x\n\n${TABLE}`));
    assert.deepEqual(selectionOf(view), [tableFrom + 1, tableFrom + 1]);
    assert.deepEqual(tables(view), [TABLE]);
  });

  it('after it: the text gets a paragraph of its own below', () => {
    const view = viewAt(tableTo);
    assert.equal(typeNextToTable(view.asView, tableTo, tableTo, 'x'), true);
    assert.equal(view.text, DOC.replace(TABLE, `${TABLE}\n\nx`));
    assert.deepEqual(selectionOf(view), [tableTo + 3, tableTo + 3]);
    assert.deepEqual(tables(view), [TABLE]);
  });

  it('on the empty line below it: an empty line is kept between the two', () => {
    const view = viewAt(tableTo + 1);
    assert.equal(typeNextToTable(view.asView, tableTo + 1, tableTo + 1, 'x'), true);
    assert.equal(view.text, DOC.replace(`${TABLE}\n\nmiddle`, `${TABLE}\n\nx\nmiddle`));
    assert.deepEqual(selectionOf(view), [tableTo + 3, tableTo + 3]);
    assert.deepEqual(tables(view), [TABLE]);
  });

  it('is ordinary typing anywhere else, for a replacement and for text with line breaks', () => {
    for (const position of [0, tableFrom - 1, tableTo + 2, diagramFrom, diagramTo, diagramTo + 1]) {
      const view = viewAt(position);
      assert.equal(typeNextToTable(view.asView, position, position, 'x'), false, `at ${position}`);
      assert.equal(view.text, DOC);
    }
    const view = viewAt(tableFrom);
    assert.equal(typeNextToTable(view.asView, tableFrom, tableFrom + 1, 'x'), false);
    assert.equal(typeNextToTable(view.asView, tableFrom, tableFrom, 'a\nb'), false);
  });

  it('is ordinary typing while the table is open as text', () => {
    const view = viewAt(tableFrom + 3);
    view.dispatch({ effects: editBlockSource.of(tableFrom + 3) });
    view.dispatch({ selection: { anchor: tableTo } });
    assert.equal(typeNextToTable(view.asView, tableTo, tableTo, 'x'), false);
  });
});

describe('around the front matter', () => {
  const FRONT = '---\ntitle: Hello\n---';
  const FRONT_DOC = `${FRONT}\n\ntext\n`;
  const after = FRONT.length + 1;
  const guarded = (doc: string, selection: number): FakeView => new FakeView(stateOf(doc, selection, [blockField, cursorAfterFrontMatter]));

  it('Backspace right after it selects it instead of opening it again', () => {
    for (const position of [after, FRONT.length]) {
      const view = viewAt(position, { doc: FRONT_DOC });
      assert.equal(key('Backspace')(view.asView), true, `at ${position}`);
      assert.deepEqual(selectionOf(view), [0, FRONT.length]);
      assert.equal(view.text, FRONT_DOC, 'nothing was deleted');
      assert.equal(key('Backspace')(view.asView), false, 'pressed again, it deletes the selection');
    }
    assert.equal(key('Backspace')(viewAt(after + 3, { doc: FRONT_DOC }).asView), false);
    assert.equal(key('Backspace')(viewAt(after, { doc: FRONT_DOC, readOnly: true }).asView), false);
  });

  it('text typed at the end of its closing line starts a paragraph below it', () => {
    const view = viewAt(FRONT.length, { doc: FRONT });
    assert.equal(typeNextToTable(view.asView, FRONT.length, FRONT.length, 'x'), true);
    assert.equal(view.text, `${FRONT}\n\nx`);
    assert.deepEqual(selectionOf(view), [FRONT.length + 3, FRONT.length + 3]);
    // Wherever in it the text arrives, it goes below: nothing can be written before a front matter.
    const top = viewAt(0, { doc: FRONT_DOC });
    assert.equal(typeNextToTable(top.asView, 0, 0, 'x'), true);
    assert.equal(top.text, `${FRONT}\n\nx\n\ntext\n`);
  });

  it('typing below it, or in it while it is shown as text, is left alone', () => {
    assert.equal(typeNextToTable(viewAt(after, { doc: FRONT_DOC }).asView, after, after, 'x'), false);
    const text = viewAt(6, { doc: FRONT_DOC });
    text.dispatch({ effects: editBlockSource.of(6) });
    assert.equal(typeNextToTable(text.asView, 6, 6, 'x'), false);
    const broken = '---\ntitle: [a\n---\n\ntext\n';
    assert.equal(typeNextToTable(viewAt(8, { doc: broken }).asView, 8, 8, 'x'), false, 'YAML that is not drawn is typed in as text');
  });

  it('a cursor placed before it or in it goes to the first place after it', () => {
    const view = guarded(FRONT_DOC, FRONT_DOC.length);
    for (const position of [0, 7, FRONT.length]) {
      view.dispatch({ selection: { anchor: FRONT_DOC.length } });
      view.dispatch({ selection: { anchor: position } });
      assert.deepEqual(selectionOf(view), [after, after], `from ${position}`);
    }
    view.dispatch({ selection: { anchor: after + 2 } });
    assert.deepEqual(selectionOf(view), [after + 2, after + 2], 'below it, the cursor stays where it is put');
    view.dispatch({ selection: { anchor: 0, head: FRONT.length } });
    assert.deepEqual(selectionOf(view), [0, FRONT.length], 'a selection may cover it');
  });

  it('a cursor is left where it is put while the front matter is text', () => {
    const view = guarded(FRONT_DOC, FRONT_DOC.length);
    view.dispatch({ selection: { anchor: 6 }, effects: editBlockSource.of(6) });
    assert.deepEqual(selectionOf(view), [6, 6]);
    view.dispatch({ selection: { anchor: 9 } });
    assert.deepEqual(selectionOf(view), [9, 9]);
    const broken = guarded('---\ntitle: [a\n---\n\ntext\n', 20);
    broken.dispatch({ selection: { anchor: 5 } });
    assert.deepEqual(selectionOf(broken), [5, 5]);
    const none = guarded('# Title\n\ntext\n', 9);
    none.dispatch({ selection: { anchor: 0 } });
    assert.deepEqual(selectionOf(none), [0, 0]);
  });

  it('a change that leaves the cursor in it moves the cursor out, and the end of the document is a place after it', () => {
    const view = guarded(`text\n`, 0);
    view.dispatch({ changes: { from: 0, insert: `${FRONT}\n\n` } });
    assert.deepEqual(selectionOf(view), [after, after], 'the front matter was written above the cursor, at the start');
    const last = guarded(FRONT, FRONT.length);
    last.dispatch({ selection: { anchor: 3 } });
    assert.deepEqual(selectionOf(last), [FRONT.length, FRONT.length], 'a document that ends with the closing line');
  });
});
