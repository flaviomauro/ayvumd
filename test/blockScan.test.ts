// After a change, the editor reads again only the lines the change reached, and keeps what it
// found on the others (see `scanBlocks`). What it then holds must be, block for block, what
// reading the whole document again gives: these tests change documents in many ways, some of them
// made up by chance (the same at every run), and compare the two after every change.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ensureSyntaxTree, syntaxTree } from '@codemirror/language';
import { Compartment, EditorState, type ChangeSpec } from '@codemirror/state';
import { Tree } from '@lezer/common';
import { mathMode } from '../src/webview/environment';
import { language, languageFor } from '../src/webview/language';
import { blockField, scanBlocks } from '../src/webview/livePreview/blocks';
import { parsed } from './support/preview';

/** Numbers between 0 and 1 that look made up by chance and are the same at every run. */
function chance(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

/** What documents are made of here: every kind of block that is drawn, alone and inside lists and quotes, and what is not drawn. */
const PIECES: readonly string[] = [
  'A paragraph of text.',
  '# Heading',
  'Two lines\nof one paragraph.',
  '| A | B |\n|---|---|\n| 1 | 2 |',
  '```mermaid\ngraph LR\n    A --> B\n```',
  '```js\nconst a = 1;\n```',
  '```plantuml\nA -> B\n```',
  '$$\nx = 1\n$$',
  '<div class="x">\nhtml <b>here</b>\n</div>',
  '<details>\n<summary>S</summary>',
  '</details>',
  '<details open>\n<summary>T</summary>\n\ninside\n\n</details>',
  '- item\n- another\n\n  | A | B |\n  |---|---|\n  | 1 | 2 |\n\n- last',
  '- <details>\n  <summary>In</summary>\n\n  text\n\n  </details>',
  '> quote\n>\n> ```mermaid\n> pie\n> ```',
  '> [!NOTE]\n> | A |\n> |---|\n> | 1 |',
  '<video src="a.mp4" controls></video>',
  '1. one\n2. two',
  '---',
  '    indented code',
  'text with spaces after it   ',
  '[ref]: other.md',
  '<p>one</p>\n<details>\n<summary>Two</summary>\n</details>\n<p>three</p>',
];

/** What is written into them: single characters, what opens and closes blocks, and whole pieces. */
const WRITTEN: readonly string[] = [
  'x',
  ' ',
  '\n',
  '\n\n',
  '```',
  '```mermaid\n',
  '|',
  '<details>\n',
  '</details>\n',
  '$$',
  '> ',
  '- ',
  '  ',
  '---\n',
  '<div>',
  '# ',
  'text\n\n',
  ...PIECES.map((piece) => `${piece}\n\n`),
];

function documentOf(next: () => number, pieces: number): string {
  const pick = <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)]!;
  const parts: string[] = next() < 0.3 ? ['---\ntitle: x\n---'] : [];
  for (let index = 0; index < pieces; index++) parts.push(pick(PIECES));
  // Mostly an empty line between two pieces, as documents are written; sometimes none.
  return parts.reduce((doc, part) => (doc === '' ? part : `${doc}${next() < 0.85 ? '\n\n' : '\n'}${part}`), '');
}

/** A change made up by chance: something written, taken out or written over, at one place or at two. */
function changeOf(next: () => number, length: number): ChangeSpec {
  const pick = <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)]!;
  const at = (): number => Math.floor(next() * (length + 1));
  const stretch = (most: number): { from: number; to: number } => {
    const from = at();
    return { from, to: Math.min(length, from + Math.floor(next() * most)) };
  };
  const kind = next();
  if (kind < 0.45) return { from: at(), insert: pick(WRITTEN) };
  if (kind < 0.7) return stretch(30);
  if (kind < 0.85) return { ...stretch(60), insert: pick(WRITTEN) };
  if (kind < 0.95) {
    // Two places at once, as a replacement of every match makes.
    const middle = at();
    const first = Math.floor(next() * (middle + 1));
    const second = middle + Math.floor(next() * (length - middle + 1));
    return [
      { from: first, to: Math.min(middle, first + Math.floor(next() * 20)), insert: pick(WRITTEN) },
      { from: second, to: Math.min(length, second + Math.floor(next() * 20)), insert: pick(WRITTEN) },
    ];
  }
  return kind < 0.975 ? { from: 0, to: length } : { from: 0, to: length, insert: documentOf(next, 6) };
}

/** What the editor holds for a document is what reading the whole of it again gives. */
function check(state: EditorState, told: () => string): void {
  const kept = state.field(blockField).scan;
  const read = scanBlocks(state);
  try {
    assert.equal(kept.tree, syntaxTree(state), 'what is kept is of the tree of the document');
    assert.deepEqual(kept.found, read.found);
    assert.deepEqual(kept.blocks, read.blocks);
    assert.equal(state.field(blockField).blocks, kept.blocks);
  } catch (error) {
    throw new Error(`${told()}: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  }
}

describe('what the editor finds in a document after a change', () => {
  it('is what reading the whole document again gives, whatever was changed', () => {
    let changes = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const next = chance(seed);
      let state = parsed(EditorState.create({ doc: documentOf(next, 4 + Math.floor(next() * 14)), extensions: [language, blockField] }));
      check(state, () => `seed ${seed}, as opened: ${JSON.stringify(state.doc.toString())}`);
      for (let step = 1; step <= 50; step++) {
        const before = state.doc.toString();
        const change = changeOf(next, state.doc.length);
        const told = (): string => `seed ${seed}, step ${step}: ${JSON.stringify(change)} in ${JSON.stringify(before)}`;
        state = state.update({ changes: change }).state;
        check(state, told);
        // The tree came whole with the change, or comes in a transaction of its own.
        state = parsed(state);
        check(state, told);
        changes += 1;
      }
    }
    assert.equal(changes, 3000);
  });

  it('is the same list, and the same blocks, when nothing that was found moved', () => {
    // What reads a document uses again what it read before only where a change is far enough:
    // some hundred characters of text come first.
    const far = 'A paragraph that is long enough for that. '.repeat(5).trim();
    const doc = `${far}\n\n${PIECES[3]}\n\ntext\n\n${PIECES[4]}\n\nmore text`;
    const before = parsed(EditorState.create({ doc, extensions: [language, blockField] }));
    const typed = before.update({ changes: { from: doc.indexOf('more'), to: doc.indexOf('more') + 4, insert: 'MORE' } }).state;
    assert.equal(typed.field(blockField).scan.found, before.field(blockField).scan.found);
    assert.equal(typed.field(blockField).decorations, before.field(blockField).decorations, 'nothing is drawn again');
    // Written before a block, the ones before it are the same and the ones after it are moved.
    const moved = before.update({ changes: { from: doc.indexOf('text'), insert: 'some ' } }).state;
    const [table, diagram] = before.field(blockField).scan.found;
    const [sameTable, movedDiagram] = moved.field(blockField).scan.found;
    assert.equal(sameTable, table);
    assert.deepEqual(movedDiagram, { ...diagram!, from: diagram!.from + 5, to: diagram!.to + 5 });
  });

  it('pairs a start and an end of a section that are far apart, as they come and go', () => {
    const filler = Array.from({ length: 200 }, (_, index) => `Paragraph ${index}.`).join('\n\n');
    const doc = `<details>\n<summary>S</summary>\n\n${filler}\n\n</details>\n\nend`;
    let state = parsed(EditorState.create({ doc, extensions: [language, blockField] }));
    const kinds = (): string[] => state.field(blockField).blocks.map((block) => block.kind);
    assert.deepEqual(kinds(), ['details', 'detailsEnd']);
    const end = doc.indexOf('</details>');
    // The end is no longer one: the start, far above, is left as text.
    state = parsed(state.update({ changes: { from: end, to: end + 2, insert: '' } }).state);
    check(state, () => 'the end taken away');
    assert.deepEqual(kinds(), []);
    assert.deepEqual(state.field(blockField).scan.found.map((block) => block.kind), ['details'], 'the start is still known');
    assert.equal('end' in state.field(blockField).scan.found[0]!, false, 'and what was found is not written on: it is told its end in a copy');
    // And it is one again: the two go together, the start told where the section ends now.
    state = parsed(state.update({ changes: { from: end, insert: '</' } }).state);
    check(state, () => 'the end put back');
    assert.deepEqual(kinds(), ['details', 'detailsEnd']);
    assert.equal(state.field(blockField).blocks[0]!.end, end + '</details>'.length);
    // Written in the middle, the end moves and the start, untouched, is told so.
    state = parsed(state.update({ changes: { from: doc.indexOf('Paragraph 100.'), insert: 'One more.\n\n' } }).state);
    check(state, () => 'written in the middle');
    assert.equal(state.field(blockField).blocks[0]!.end, end + '</details>'.length + 11);
  });

  it('follows a long document as more of it is read, and as it is changed before all of it is', () => {
    const next = chance(7);
    const doc = documentOf(next, 2500);
    assert.ok(doc.length > 60_000, `${doc.length} characters`);
    let state = EditorState.create({ doc, extensions: [language, blockField] });
    assert.ok(syntaxTree(state).length < doc.length, 'only the start of the document is read at first');
    check(state, () => 'as opened');
    for (const share of [0.2, 0.5, 0.8, 1]) {
      ensureSyntaxTree(state, Math.floor(state.doc.length * share), 10_000);
      state = state.update({}).state;
      check(state, () => `read up to ${share} of it`);
      for (const at of [0.01, share / 2, 0.99]) {
        const change = { from: Math.floor(state.doc.length * at), insert: next() < 0.5 ? 'x' : '\n\n```mermaid\npie\n```\n\n' };
        state = state.update({ changes: change }).state;
        check(state, () => `read up to ${share} of it, then ${JSON.stringify(change)}`);
      }
    }
    state = parsed(state);
    check(state, () => 'read to its end');
    assert.ok(state.field(blockField).blocks.length > 500);
  });

  it('drops what a shorter reading of the document no longer holds', () => {
    const doc = documentOf(chance(11), 1200);
    // The same document read further and further: each tree holds the nodes of the one before, and more.
    const readings: EditorState[] = [EditorState.create({ doc, extensions: [language, blockField] })];
    assert.ok(syntaxTree(readings[0]!).length < doc.length / 4, 'only the start of the document is read at first');
    for (const share of [0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1]) {
      const last = readings[readings.length - 1]!;
      ensureSyntaxTree(last, Math.floor(doc.length * share), 10_000);
      readings.push(last.update({}).state);
    }
    const lengths = readings.map((state) => syntaxTree(state).length);
    assert.deepEqual(lengths, [...lengths].sort((one, other) => one - other));
    assert.equal(lengths[lengths.length - 1], doc.length);
    // Read from a longer one, a shorter one holds what it holds by itself, and nothing more:
    // what the editor does when a change leaves it, for a moment, less of the document read.
    for (let shorter = 0; shorter < readings.length; shorter++) {
      for (let longer = shorter + 1; longer < readings.length; longer++) {
        const state = readings[shorter]!;
        const back = scanBlocks(state, { scan: readings[longer]!.field(blockField).scan, changes: state.changes().desc });
        const told = `the reading up to ${lengths[shorter]} from the one up to ${lengths[longer]}`;
        assert.equal(back.tree, syntaxTree(state), told);
        assert.deepEqual(back.found, scanBlocks(state).found, told);
        assert.deepEqual(back.blocks, state.field(blockField).blocks, told);
      }
    }
    assert.ok(readings[readings.length - 1]!.field(blockField).blocks.length > readings[0]!.field(blockField).blocks.length + 100);
  });

  it('reads a whole node again when one of its lines is said to be written in, whatever is said', () => {
    // What reads a document builds anew every node that has a line written in, so the lines read
    // again are whole nodes by themselves. The editor does not count on it: were a node used
    // again with one of its lines written in, its blocks must not be found twice, nor lost. Here
    // nothing is written: each document is read from itself, told that one character of it was
    // written over with the same character - the first and the last of every line of each kind
    // of block, the spaces before it and after it included.
    const far = 'A paragraph that is long enough for that. '.repeat(5).trim();
    let asked = 0;
    for (const piece of PIECES) {
      const doc = `${far}\n\n  ${piece}  \n\n${far}\n`;
      const state = parsed(EditorState.create({ doc, extensions: [language, blockField] }));
      const { scan } = state.field(blockField);
      const whole = scanBlocks(state);
      assert.deepEqual(scan.found, whole.found);
      const first = far.length + 2;
      const last = first + 2 + piece.length + 2;
      const places = new Set<number>([first, last - 1]);
      for (let at = first; at < last; at++) {
        if (doc[at] !== '\n') continue;
        if (at > first) places.add(at - 1);
        places.add(at + 1);
      }
      for (const at of places) {
        const changes = state.changes({ from: at, to: at + 1, insert: doc.slice(at, at + 1) }).desc;
        const read = scanBlocks(state, { scan, changes });
        const told = `the character at ${at} of ${JSON.stringify(doc.slice(first, last))}`;
        assert.deepEqual(read.found, whole.found, told);
        assert.deepEqual(read.blocks, whole.blocks, told);
        asked += 1;
      }
    }
    assert.ok(asked > 100, `${asked} characters`);
  });

  it('keeps the tree it read last, when there is nothing to read again', () => {
    const state = parsed(EditorState.create({ doc: `${PIECES[3]}\n\ntext\n`, extensions: [language, blockField] }));
    const { scan } = state.field(blockField);
    // The same nodes under another tree: what the document is read as when more of it was read and nothing new was found.
    const read = scanBlocks(state, { scan: { ...scan, tree: syntaxTree(EditorState.create({ doc: 'other', extensions: [language] })) }, changes: state.changes().desc });
    assert.equal(read.tree, syntaxTree(state));
    assert.equal(read.found, scan.found);
    assert.equal(read.blocks, scan.blocks);
  });

  it('reads a block again when something is written on one of its lines, outside it', () => {
    // After the spaces that follow its last line, and before the spaces its first line starts with.
    const far = 'A paragraph that is long enough for that. '.repeat(5).trim();
    for (const piece of PIECES) {
      const doc = `${far}\n\n ${piece}  \n\n${far}\n`;
      const first = far.length + 2;
      const last = first + 1 + piece.length + 2;
      for (const [where, at] of [
        ['the start of its first line', first],
        ['the end of its last line', last],
      ] as const) {
        for (const written of ['x', '|', '`', ' ']) {
          let state = parsed(EditorState.create({ doc, extensions: [language, blockField] }));
          const told = (): string => `${JSON.stringify(written)} at ${where} of ${JSON.stringify(piece)}`;
          state = state.update({ changes: { from: at, insert: written } }).state;
          check(state, told);
          state = parsed(state);
          check(state, told);
          // And taken away again.
          state = parsed(state.update({ changes: { from: at, to: at + written.length } }).state);
          check(state, told);
        }
      }
    }
  });

  it('keeps a section in a list item apart from one in another list item, wherever the two stand', () => {
    const far = 'A paragraph that is long enough for that. '.repeat(5).trim();
    // The end of a section, with no start, in a list item.
    const item = '- text\n\n  </details>';
    // What follows something written is used again only when it is longer than what was written: it is here.
    const doc = `${far}\n\nword\n\n${far}\n\n${item}\n\nend\n\n${far}\n\n${far}\n\nmore\n`;
    let state = parsed(EditorState.create({ doc, extensions: [language, blockField] }));
    const [end] = state.field(blockField).scan.found;
    assert.deepEqual(state.field(blockField).scan.found.map((block) => block.kind), ['detailsEnd']);
    assert.deepEqual(state.field(blockField).blocks, []);
    // Another list is written far above it: a start that has no end, in an item that starts
    // exactly where that item started. The list that was there is not read again, only moved
    // (it is the same node as before); the two are in different items, and do not go together.
    const at = doc.indexOf(item);
    const list = state.field(blockField).scan.row.nodes.find((_node, index) => state.field(blockField).scan.row.starts[index] === at);
    const written = `\n${far}\n\n- other\n\n  <details>\n  <summary>S</summary>\n\nbetween\n`;
    state = state.update({ changes: { from: doc.indexOf(far, 1) - 1, insert: written } }).state;
    check(state, () => 'a list written above');
    state = parsed(state);
    check(state, () => 'a list written above, the document read to its end');
    const { found, row } = state.field(blockField).scan;
    assert.ok(list && row.nodes.includes(list), 'the list that was there is the same node');
    assert.deepEqual(found.map((block) => [block.kind, block.from]), [['details', at + 9], ['detailsEnd', end!.from + written.length]]);
    assert.equal(found[1]!.text, end!.text);
    assert.deepEqual(state.field(blockField).blocks, []);
  });

  // The next three read a document from something made up: what it would have been read as before
  // a change that the parser of today never makes. They hold the editor to what it does then.
  it('drops what stood where nothing stands now, with nothing new around it', () => {
    const far = 'A paragraph that is long enough for that. '.repeat(5).trim();
    const doc = `${far}\n\n\n\n${far}\n`;
    const state = parsed(EditorState.create({ doc, extensions: [language, blockField] }));
    const { scan } = state.field(blockField);
    assert.deepEqual(scan.found, []);
    // Before, a node stood on the empty lines between the two paragraphs, and a block was found there.
    const gone = far.length + 2;
    const before = {
      ...scan,
      row: { nodes: [scan.row.nodes[0]!, Tree.empty, scan.row.nodes[1]!], starts: [scan.row.starts[0]!, gone, scan.row.starts[1]!] },
      found: [{ kind: 'html' as const, from: gone, to: gone, text: '' }],
    };
    const read = scanBlocks(state, { scan: before, changes: state.changes().desc });
    assert.deepEqual(read.found, []);
    assert.deepEqual(read.blocks, []);
  });

  it('finds every block of the nodes that are new, the first as well as the last', () => {
    const far = 'A paragraph that is long enough for that. '.repeat(5).trim();
    const doc = `${far}\n\n${PIECES[3]}\n\n${PIECES[4]}\n\n${far}\n`;
    const state = parsed(EditorState.create({ doc, extensions: [language, blockField] }));
    const { scan } = state.field(blockField);
    assert.deepEqual(scan.found.map((block) => block.kind), ['table', 'mermaid']);
    assert.equal(scan.row.nodes.length, 4);
    // Before, the table and the diagram were not there, and nothing was found.
    const before = { ...scan, row: { nodes: [scan.row.nodes[0]!, scan.row.nodes[3]!], starts: [scan.row.starts[0]!, scan.row.starts[3]!] }, found: [], blocks: [] };
    const read = scanBlocks(state, { scan: before, changes: state.changes().desc });
    assert.deepEqual(read.found, scan.found);
  });

  it('keeps what is far from lines that were written over, however many lines they are', () => {
    const far = 'A paragraph that is long enough for that. '.repeat(5).trim();
    // Three paragraphs, with empty lines between them: what is written over is more than one node.
    const doc = `${PIECES[3]}\n\n${far}\n\nfirst line\n\nsecond line\n\nthird line\n\n${far}\n\n${PIECES[4]}\n`;
    const state = parsed(EditorState.create({ doc, extensions: [language, blockField] }));
    const { scan } = state.field(blockField);
    const from = doc.indexOf('first line');
    const to = doc.indexOf('third line') + 'third line'.length;
    const read = scanBlocks(state, { scan, changes: state.changes({ from, to, insert: doc.slice(from, to) }).desc });
    assert.equal(read.found, scan.found, 'the three lines are read again, and nothing else');
  });

  it('reads the document again when formulas are no longer drawn, and nothing else changed', () => {
    const doc = '$$\nx = 1\n$$\n\n```math\ny\n```\n\n```mermaid\npie\n```';
    const drawn = new Compartment();
    const on = parsed(EditorState.create({ doc, extensions: [language, drawn.of(mathMode.of(true)), blockField] }));
    assert.deepEqual(on.field(blockField).blocks.map((block) => block.kind), ['math', 'math', 'mermaid']);
    // The same tree, read with formulas off: a block of code named "math" is code again.
    const off = on.update({ effects: drawn.reconfigure(mathMode.of(false)) }).state;
    assert.equal(syntaxTree(off), syntaxTree(on));
    assert.deepEqual(off.field(blockField).blocks.map((block) => block.kind), ['math', 'mermaid']);
    check(off, () => 'formulas off');
    check(off.update({ effects: drawn.reconfigure(mathMode.of(true)) }).state, () => 'formulas on again');
  });

  it('reads the whole document again when formulas are no longer drawn', () => {
    const doc = '$$\nx = 1\n$$\n\n```math\ny\n```\n\n```mermaid\npie\n```';
    const on = parsed(EditorState.create({ doc, extensions: [language, mathMode.of(true), blockField] }));
    assert.deepEqual(on.field(blockField).blocks.map((block) => block.kind), ['math', 'math', 'mermaid']);
    const off = parsed(EditorState.create({ doc, extensions: [languageFor(false), mathMode.of(false)] }));
    const read = scanBlocks(off, { scan: on.field(blockField).scan, changes: on.changes().desc });
    assert.deepEqual(read.blocks.map((block) => block.kind), ['mermaid']);
    assert.deepEqual(read.blocks, scanBlocks(off).blocks);
  });
});
