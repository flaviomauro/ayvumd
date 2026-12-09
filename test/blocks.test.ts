import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EditorSelection, type EditorState } from '@codemirror/state';
import type { Decoration } from '@codemirror/view';
import { readingMode } from '../src/webview/environment';
import { blockAt, blockField, blocksNear, findBlocks, isDrawn, type Block } from '../src/webview/livePreview/blocks';
import { editBlockSource, refreshBlocks } from '../src/webview/livePreview/effects';
import { changed, items, stateOf } from './support/preview';

const TABLE = '| A | B |\n|---|---|\n| 1 | 2 |';
const DIAGRAM = '```mermaid\ngraph LR\n    A --> B\n```';
const DOC = `# Title\n\n${TABLE}\n\ntext\n\n${DIAGRAM}\n\nend`;

const tableFrom = DOC.indexOf(TABLE);
const tableTo = tableFrom + TABLE.length;
const diagramFrom = DOC.indexOf(DIAGRAM);
const diagramTo = diagramFrom + DIAGRAM.length;

const open = (selection: number | [number, number] = 0, reading = false, doc = DOC): EditorState =>
  stateOf(doc, selection, [blockField, readingMode.of(reading)]);

interface Drawn {
  from: number;
  to: number;
  /** "replace" when the widget stands in place of the text, "widget" when it is added next to it. */
  how: 'replace' | 'widget';
  widget: Record<string, unknown> & { constructor: { name: string } };
}

function drawn(state: EditorState): Drawn[] {
  return items(state.field(blockField).decorations).map(({ from, to, decoration }) => {
    const spec = (decoration as Decoration).spec as { widget: Drawn['widget'] };
    return { from, to, how: from === to ? 'widget' : 'replace', widget: spec.widget };
  });
}

const atomic = (state: EditorState): [number, number][] =>
  items(state.field(blockField).atomic).map(({ from, to }) => [from, to]);

describe('finding tables and diagrams', () => {
  it('finds the blocks at the top level, from the start of their first line to the end of the last', () => {
    assert.deepEqual(findBlocks(open()), [
      { kind: 'table', from: tableFrom, to: tableTo, text: TABLE },
      { kind: 'mermaid', from: diagramFrom, to: diagramTo, text: 'graph LR\n    A --> B' },
    ]);
  });

  it('recognises a diagram by the first word of the fence, in any case', () => {
    const kinds = (info: string): string[] => findBlocks(open(0, false, `\`\`\`${info}\ngraph LR\n\`\`\``)).map((block) => block.kind);
    for (const info of ['mermaid', 'Mermaid', 'MERMAID', 'mermaid {init: {}}', ' mermaid']) assert.deepEqual(kinds(info), ['mermaid'], info);
    for (const info of ['mermaidx', 'js', 'text mermaid', '']) assert.deepEqual(kinds(info), [], info);
    assert.deepEqual(findBlocks(open(0, false, '~~~mermaid\npie\n~~~')).map((block) => block.text), ['pie']);
  });

  it('recognises PlantUML by either of its two names', () => {
    const kinds = (info: string): string[] => findBlocks(open(0, false, `\`\`\`${info}\nA -> B\n\`\`\``)).map((block) => block.kind);
    for (const info of ['plantuml', 'PlantUML', 'puml', 'PUML', 'plantuml {scale: 2}', ' puml ']) assert.deepEqual(kinds(info), ['plantuml'], info);
    for (const info of ['plantumlx', 'uml', 'pumls', 'text plantuml']) assert.deepEqual(kinds(info), [], info);
    assert.deepEqual(findBlocks(open(0, false, '```puml\n@startuml\nA -> B\n@enduml\n```')), [
      { kind: 'plantuml', from: 0, to: 36, text: '@startuml\nA -> B\n@enduml' },
    ]);
  });

  it('reads an empty diagram and one whose fence is not closed yet', () => {
    assert.deepEqual(findBlocks(open(0, false, '```mermaid\n```')), [{ kind: 'mermaid', from: 0, to: 14, text: '' }]);
    const unclosed = findBlocks(open(0, false, 'x\n\n```mermaid\ngraph TD'));
    assert.deepEqual(unclosed, [{ kind: 'mermaid', from: 3, to: 22, text: 'graph TD' }]);
  });

  it('leaves ordinary code blocks alone, at the top level and inside a list or a quote', () => {
    const doc = '```js\nlet a;\n```\n\n- item\n\n  ```js\n  let b;\n  ```\n\n> ```text\n> c\n> ```\n';
    assert.deepEqual(findBlocks(open(0, false, doc)), []);
  });

  it('gives a block at the top level no place inside lists and quotes', () => {
    for (const block of findBlocks(open())) assert.equal('nest' in block, false, block.kind);
    assert.equal('nest' in findBlocks(open(0, false, `  ${TABLE.replace(/\n/g, '\n  ')}`))[0]!, false, 'even when its lines are indented');
  });

  it('finds nothing in a document without blocks', () => {
    assert.deepEqual(findBlocks(open(0, false, '')), []);
    assert.deepEqual(findBlocks(open(0, false, 'just a paragraph\n\n- and a list')), []);
  });
});

describe('looking blocks up by position', () => {
  const blocks: Block[] = [
    { kind: 'table', from: 10, to: 20, text: '' },
    { kind: 'mermaid', from: 30, to: 40, text: '' },
    { kind: 'table', from: 41, to: 50, text: '' },
  ];

  it('finds the block that contains a position, boundaries included', () => {
    assert.equal(blockAt(blocks, 9), undefined);
    assert.equal(blockAt(blocks, 10), blocks[0]);
    assert.equal(blockAt(blocks, 15), blocks[0]);
    assert.equal(blockAt(blocks, 20), blocks[0]);
    assert.equal(blockAt(blocks, 21), undefined);
    assert.equal(blockAt(blocks, 40), blocks[1]);
    assert.equal(blockAt(blocks, 41), blocks[2]);
    assert.equal(blockAt(blocks, 51), undefined);
    assert.equal(blockAt([], 0), undefined);
  });

  it('finds the neighbours of a position', () => {
    assert.deepEqual(blocksNear(blocks, 0), [blocks[0]]);
    assert.deepEqual(blocksNear(blocks, 25), [blocks[0], blocks[1]]);
    assert.deepEqual(blocksNear(blocks, 30), [blocks[1], blocks[2]]);
    assert.deepEqual(blocksNear(blocks, 60), [blocks[2]]);
    assert.deepEqual(blocksNear([], 5), []);
  });
});

describe('drawing tables and diagrams', () => {
  it('replaces both by their drawing while the cursor is elsewhere', () => {
    const blocks = drawn(open(0));
    assert.deepEqual(
      blocks.map(({ from, to, how, widget }) => [from, to, how, widget.constructor.name]),
      [
        [tableFrom, tableTo, 'replace', 'TableWidget'],
        [diagramFrom, diagramTo, 'replace', 'DiagramWidget'],
      ],
    );
    assert.equal(blocks[0]!.widget.source, TABLE);
    assert.equal(blocks[0]!.widget.reading, false);
    assert.equal(blocks[0]!.widget.selected, false);
    assert.equal(blocks[1]!.widget.code, 'graph LR\n    A --> B');
    assert.equal(blocks[1]!.widget.live, false);
    assert.equal(blocks[1]!.widget.locked, false);
  });

  it('makes the cursor step over a table together with the line breaks around it', () => {
    assert.deepEqual(atomic(open(0)), [[tableFrom - 1, tableTo + 1]]);
    assert.deepEqual(atomic(open(0, false, TABLE)), [[0, TABLE.length]], 'clipped to the document');
  });

  it('shows the code of a diagram the cursor is in, with the drawing below it', () => {
    const [table, diagram] = drawn(open(diagramFrom + 12));
    assert.equal(table!.how, 'replace');
    assert.deepEqual([diagram!.from, diagram!.to, diagram!.how], [diagramTo, diagramTo, 'widget']);
    assert.equal(diagram!.widget.live, true);
    for (const position of [diagramFrom, diagramTo]) {
      assert.equal(drawn(open(position))[1]!.how, 'widget', `boundary ${position}`);
    }
  });

  it('keeps a diagram drawn while a selection only passes through it', () => {
    assert.equal(drawn(open([diagramFrom - 3, diagramTo + 2]))[1]!.how, 'replace');
    assert.equal(drawn(open([diagramFrom + 2, diagramTo + 2]))[1]!.how, 'replace', 'starts inside, ends after');
    assert.equal(drawn(open([diagramFrom + 2, diagramFrom + 9]))[1]!.how, 'widget', 'entirely inside');
  });

  it('marks a table that a selection covers entirely', () => {
    assert.equal(drawn(open([0, DOC.length]))[0]!.widget.selected, true);
    assert.equal(drawn(open([tableFrom, tableTo]))[0]!.widget.selected, true);
    assert.equal(drawn(open([0, 3]))[0]!.widget.selected, false);
  });

  it('draws a PlantUML block the same way, telling the widget which engine to use', () => {
    const doc = 'text\n\n```plantuml\nA -> B\n```\n';
    const [closed] = drawn(open(0, false, doc));
    assert.deepEqual([closed!.how, closed!.widget.constructor.name, closed!.widget.kind, closed!.widget.code], ['replace', 'DiagramWidget', 'plantuml', 'A -> B']);
    const [opened] = drawn(open(doc.indexOf('A -> B'), false, doc));
    assert.deepEqual([opened!.how, opened!.widget.kind, opened!.widget.live], ['widget', 'plantuml', true]);
    assert.equal(drawn(open(0))[1]!.widget.kind, 'mermaid');
  });

  it('opens nothing in reading mode and tells the widgets so', () => {
    const [table, diagram] = drawn(open(diagramFrom + 12, true));
    assert.equal(table!.widget.reading, true);
    assert.equal(diagram!.how, 'replace');
    assert.equal(diagram!.widget.locked, true);
  });
});

describe('editing a table as text', () => {
  const inTable = tableFrom + 4;

  it('shows the source while the cursor stays in the table and draws it again afterwards', () => {
    let state = open(0);
    state = state.update({ selection: { anchor: inTable }, effects: editBlockSource.of(inTable) }).state;
    assert.deepEqual(drawn(state).map((block) => block.widget.constructor.name), ['DiagramWidget']);
    assert.deepEqual(atomic(state), [], 'the cursor moves freely inside the source');
    assert.equal(state.field(blockField).sourceAt, inTable);

    state = changed(state, { changes: { from: inTable, insert: 'x' }, selection: { anchor: inTable + 1 } });
    assert.deepEqual(drawn(state).map((block) => block.widget.constructor.name), ['DiagramWidget'], 'typing keeps the source open');

    state = state.update({ selection: { anchor: 0 } }).state;
    assert.equal(state.field(blockField).sourceAt, -1);
    assert.deepEqual(drawn(state).map((block) => block.widget.constructor.name), ['TableWidget', 'DiagramWidget']);
  });

  it('ignores the request when the position is not in a table', () => {
    const state = open(0).update({ selection: { anchor: 3 }, effects: editBlockSource.of(3) }).state;
    assert.equal(state.field(blockField).sourceAt, -1);
    assert.equal(drawn(state).length, 2);
  });
});

describe('keeping the drawings up to date', () => {
  it('follows the blocks when text is typed before them', () => {
    const state = changed(open(0), { changes: { from: 0, insert: 'More. ' } });
    assert.deepEqual(
      state.field(blockField).blocks.map(({ kind, from, to, text }) => [kind, from, to, text]),
      [
        ['table', tableFrom + 6, tableTo + 6, TABLE],
        ['mermaid', diagramFrom + 6, diagramTo + 6, 'graph LR\n    A --> B'],
      ],
    );
    assert.deepEqual(drawn(state).map(({ from, to }) => [from, to]), [
      [tableFrom + 6, tableTo + 6],
      [diagramFrom + 6, diagramTo + 6],
    ]);
  });

  it('reads again a block whose text changed', () => {
    const at = DOC.indexOf('| 1 |') + 2;
    const state = changed(open(0), { changes: { from: at, to: at + 1, insert: '99' } });
    assert.equal(state.field(blockField).blocks[0]!.text, TABLE.replace('| 1 |', '| 99 |'));
    assert.equal(drawn(state)[0]!.widget.source, TABLE.replace('| 1 |', '| 99 |'));
  });

  it('notices blocks that appear and disappear', () => {
    let state = open(0, false, 'text\n');
    assert.equal(drawn(state).length, 0);
    state = changed(state, { changes: { from: state.doc.length, insert: `\n${DIAGRAM}\n` } });
    assert.deepEqual(drawn(state).map((block) => block.widget.constructor.name), ['DiagramWidget']);
    state = changed(state, { changes: { from: 0, to: state.doc.length, insert: 'plain' } });
    assert.equal(drawn(state).length, 0);
  });

  it('rebuilds nothing when the cursor moves without opening or closing a block', () => {
    const before = open(0);
    const after = before.update({ selection: EditorSelection.cursor(3) }).state;
    assert.equal(after.field(blockField), before.field(blockField));
    const opened = after.update({ selection: EditorSelection.cursor(diagramFrom + 5) }).state;
    assert.notEqual(opened.field(blockField), after.field(blockField));
    const moved = opened.update({ selection: EditorSelection.cursor(diagramFrom + 9) }).state;
    assert.equal(moved.field(blockField), opened.field(blockField), 'moving inside the open diagram');
  });

  it('rebuilds the widgets on request, for a change of colour theme', () => {
    const before = open(0);
    const after = before.update({ effects: refreshBlocks.of(null) }).state;
    assert.notEqual(after.field(blockField), before.field(blockField));
    assert.equal(after.field(blockField).blocks, before.field(blockField).blocks, 'the blocks themselves are kept');
  });
});

describe('the front matter', () => {
  const FRONT = '---\ntitle: Hello\ntags: [a, b]\n---';
  const WITH_FRONT = `${FRONT}\n\n# Title\n\n${TABLE}\n`;
  const end = WITH_FRONT.length;
  const names = (state: EditorState): string[] => drawn(state).map((block) => block.widget.constructor.name);

  it('is a block from its opening line to the line that closes it', () => {
    const blocks = findBlocks(open(end, false, WITH_FRONT));
    assert.deepEqual(blocks[0], { kind: 'frontmatter', from: 0, to: FRONT.length, text: FRONT });
    assert.deepEqual(blocks.map((block) => block.kind), ['frontmatter', 'table']);
    assert.deepEqual(findBlocks(open(0, false, '---\n---\n\ntext')), [{ kind: 'frontmatter', from: 0, to: 7, text: '---\n---' }], 'it may be empty');
    assert.deepEqual(findBlocks(open(0, false, `${FRONT}\n`)), [{ kind: 'frontmatter', from: 0, to: FRONT.length, text: FRONT }]);
  });

  it('is not one until it is closed, nor when the document does not open with it', () => {
    for (const doc of ['---\ntitle: T\n\n# T\n', '---\n', '# T\n\n---\ntitle: T\n---\n', '--- \ntitle: T\n---\n', 'text\n---\ntitle: T\n---\n']) {
      assert.deepEqual(
        findBlocks(open(0, false, doc)).filter((block) => block.kind === 'frontmatter'),
        [],
        JSON.stringify(doc),
      );
    }
  });

  it('is drawn as a table of properties, which the cursor steps over', () => {
    const state = open(end, false, WITH_FRONT);
    const [front, table] = drawn(state);
    assert.deepEqual([front!.from, front!.to, front!.how, front!.widget.constructor.name], [0, FRONT.length, 'replace', 'FrontMatterWidget']);
    assert.equal(front!.widget.source, FRONT);
    assert.equal(front!.widget.reading, false);
    assert.equal(front!.widget.selected, false);
    assert.equal(table!.widget.constructor.name, 'TableWidget');
    assert.deepEqual(atomic(state)[0], [0, FRONT.length + 1]);
    assert.equal(isDrawn(state, state.field(blockField).blocks[0]!), true);
  });

  it('is drawn in reading mode too, and marked when a selection covers it', () => {
    assert.equal(drawn(open(end, true, WITH_FRONT))[0]!.widget.reading, true);
    assert.equal(drawn(open([0, FRONT.length + 2], false, WITH_FRONT))[0]!.widget.selected, true);
    assert.equal(drawn(open([2, FRONT.length + 2], false, WITH_FRONT))[0]!.widget.selected, false);
  });

  it('stays as text when its YAML is not a list of names and values', () => {
    for (const doc of ['---\ntitle: [a, b\n---\n\ntext\n', '---\n- a\n- b\n---\n\ntext\n', '---\ntitle: "open\n---\n\ntext\n']) {
      const state = open(doc.length, false, doc);
      const [block] = state.field(blockField).blocks;
      assert.equal(block?.kind, 'frontmatter', JSON.stringify(doc));
      assert.deepEqual(names(state), [], 'nothing stands in place of it');
      assert.deepEqual(atomic(state), [], 'and the cursor moves freely inside it');
      assert.equal(isDrawn(state, block!), false);
    }
  });

  it('is shown as text on request, until the cursor leaves it', () => {
    let state = open(end, false, WITH_FRONT);
    state = state.update({ selection: { anchor: 6 }, effects: editBlockSource.of(6) }).state;
    assert.deepEqual(names(state), ['TableWidget']);
    assert.equal(state.field(blockField).sourceAt, 6);
    assert.equal(isDrawn(state, state.field(blockField).blocks[0]!), false);

    state = changed(state, { changes: { from: 6, insert: 'x' }, selection: { anchor: 7 } });
    assert.deepEqual(names(state), ['TableWidget'], 'typing keeps the text open');

    state = state.update({ selection: { anchor: state.doc.length } }).state;
    assert.equal(state.field(blockField).sourceAt, -1);
    assert.deepEqual(names(state), ['FrontMatterWidget', 'TableWidget']);
    assert.equal(drawn(state)[0]!.widget.source, '---\ntixtle: Hello\ntags: [a, b]\n---');
  });

  it('is drawn again when what was typed in its text closes it or makes it readable', () => {
    let state = open(0, false, '---\ntitle: T\n\ntext\n');
    assert.deepEqual(names(state), []);
    state = changed(state, { changes: { from: 13, insert: '---\n' }, selection: { anchor: state.doc.length + 4 } });
    assert.deepEqual(names(state), ['FrontMatterWidget']);
    assert.equal(drawn(state)[0]!.widget.source, '---\ntitle: T\n---');
  });
});
