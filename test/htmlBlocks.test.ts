import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EditorSelection, type EditorState } from '@codemirror/state';
import type { Command } from '@codemirror/view';
import { readingMode } from '../src/webview/environment';
import { blockKeymap, cursorOutOfClosedSection } from '../src/webview/livePreview/blockKeys';
import { blockField, findBlocks, isDrawn, scanBlocks, sectionOpen } from '../src/webview/livePreview/blocks';
import { showPosition, toggleSection } from '../src/webview/livePreview/effects';
import { changed, FakeView, items, stateOf } from './support/preview';

const BANNER = '<p align="center">\n  <img src="logo.png" width="80">\n</p>';
const START = '<details>\n<summary>More</summary>';
const TABLE = '| A |\n|---|\n| 1 |';
const END = '</details>';
const SECTION = `${START}\n\nHidden **text**.\n\n${TABLE}\n\n${END}`;
const DOC = `# Title\n\n${BANNER}\n\n${SECTION}\n\nafter`;

const bannerFrom = DOC.indexOf(BANNER);
const bannerTo = bannerFrom + BANNER.length;
const startFrom = DOC.indexOf(START);
const startTo = startFrom + START.length;
const endFrom = DOC.indexOf(END);
const endTo = endFrom + END.length;
const inside = DOC.indexOf('Hidden') + 3;

const open = (selection: number | [number, number] = 0, reading = false, doc = DOC): EditorState =>
  stateOf(doc, selection, [blockField, cursorOutOfClosedSection, readingMode.of(reading)]);

/** What stands for the blocks, written as "how:Widget:text it covers". Lines that are only hidden have no widget. */
function drawn(state: EditorState): string[] {
  const doc = state.doc.toString();
  return items(state.field(blockField).decorations).map(({ from, to, decoration }) => {
    const widget = (decoration.spec as { widget?: { constructor: { name: string } } }).widget;
    const how = !widget ? 'hidden' : from === to ? 'below' : 'replace';
    return `${how}:${widget?.constructor.name ?? ''}:${JSON.stringify(doc.slice(from, to))}`;
  });
}

function widgetOf(state: EditorState, name: string): Record<string, unknown> {
  for (const { decoration } of items(state.field(blockField).decorations)) {
    const widget = (decoration.spec as { widget?: Record<string, unknown> & { constructor: { name: string } } }).widget;
    if (widget?.constructor.name === name) return widget;
  }
  throw new Error(`no ${name} is drawn`);
}

const atomic = (state: EditorState): [number, number][] => items(state.field(blockField).atomic).map(({ from, to }) => [from, to]);
const kinds = (doc: string): string[] => findBlocks(open(0, false, doc)).map((block) => block.kind);
/** True when the section of DOC is open in this state. */
const isOpen = (state: EditorState): boolean => {
  const { blocks, chosen } = state.field(blockField);
  const section = blocks.find((block) => block.kind === 'details');
  assert.ok(section);
  return sectionOpen(chosen, section);
};
const toggle = (state: EditorState, position = startFrom): EditorState => state.update({ effects: toggleSection.of(position) }).state;

describe('HTML on lines of its own', () => {
  it('is a block when everything in it is on the list', () => {
    assert.deepEqual(findBlocks(open())[0], { kind: 'html', from: bannerFrom, to: bannerTo, text: BANNER });
    assert.deepEqual(kinds('<img src="a.png" width="50%">'), ['html']);
    assert.deepEqual(kinds('text\n\n<h1 align="center">Name</h1>\n\ntext'), ['html']);
    assert.deepEqual(kinds('  <div align="center">\n    <b>x</b>\n  </div>'), ['html']);
    assert.deepEqual(kinds('<details><summary>S</summary>all on one line</details>'), ['html']);
  });

  it('is a block when it is a table, a list or text kept as it is written', () => {
    const table = '<table>\n  <tr><th>A</th><td colspan="2">b</td></tr>\n</table>';
    assert.deepEqual(findBlocks(open(0, false, `text\n\n${table}\n\ntext`)), [{ kind: 'html', from: 6, to: 6 + table.length, text: table }]);
    assert.deepEqual(kinds('<ul>\n<li>one\n<li>two\n</ul>'), ['html']);
    assert.deepEqual(kinds('<ol start="3"><li>three</li></ol>'), ['html']);
    assert.deepEqual(kinds('<pre>\nkept\n\n  as it is\n</pre>'), ['html'], 'with the empty lines it holds');
    assert.deepEqual(kinds(`${TABLE}\n\n${table}`), ['table', 'html'], 'beside a table of Markdown, which is edited cell by cell');
    // An empty line ends a block of HTML, as Markdown has it: what is left on each side is not a table.
    assert.deepEqual(kinds('<table>\n<tr><td>\n\ntext\n\n</td></tr>\n</table>'), []);
    // A section inside what the lines around it open is drawn with them, not told apart.
    const listed = '<ul>\n<li>\n<details>\n<summary>S</summary>\ntext\n</details>\n</li>\n</ul>\n\nafter';
    const state = open(listed.length, false, listed);
    assert.deepEqual(state.field(blockField).blocks.map((block) => block.kind), ['html']);
    assert.equal(drawn(state)[0], 'replace:HtmlWidget:"<ul>\\n<li>\\n<details>\\n<summary>S</summary>\\ntext\\n</details>\\n</li>\\n</ul>"');
  });

  it('is not one otherwise, nor when it starts on the line of a list marker', () => {
    for (const doc of [
      '<table>\n<tr><td><span>x</span></td></tr>\n</table>',
      '<table>\n<tr><td>never closed',
      '<ul>\n</ul>',
      '<div>\n\ntext\n\n</div>',
      '<script>alert(1)</script>',
      '<a name="top"></a>',
      '<!-- a comment -->',
      `- ${BANNER.replace(/\n/g, '\n  ')}\n`,
      'a paragraph with <b>bold</b> in it',
    ]) {
      assert.deepEqual(kinds(doc), [], JSON.stringify(doc));
    }
  });

  it('is one inside a list item or a quote too, read without what its lines start with there', () => {
    for (const doc of [`- item\n\n  ${BANNER.replace(/\n/g, '\n  ')}\n`, `> ${BANNER.replace(/\n/g, '\n> ')}\n`]) {
      assert.deepEqual(findBlocks(open(0, false, doc)).map((block) => [block.kind, block.text]), [['html', BANNER]], JSON.stringify(doc));
    }
    const table = '<table>\n<tr><td>x</td></tr>\n</table>';
    for (const doc of [`- item\n\n  ${table.replace(/\n/g, '\n  ')}\n`, `> ${table.replace(/\n/g, '\n> ')}\n`, `1. one\n\n   ${table.replace(/\n/g, '\n   ')}\n`]) {
      assert.deepEqual(findBlocks(open(0, false, doc)).map((block) => [block.kind, block.text]), [['html', table]], JSON.stringify(doc));
    }
  });

  it('leaves a video to what draws videos', () => {
    assert.deepEqual(kinds('<video src="a.mp4" controls></video>'), ['video']);
    assert.deepEqual(kinds('<video src="a.mp4" controls></video>\n<p>x</p>'), ['video', 'html'], 'a paragraph on the line below is a block of its own');
    assert.deepEqual(kinds('<p><video src="a.mp4" controls></video></p>'), [], 'inside other HTML it is not on the list');
  });

  it('is replaced by its drawing while the cursor is elsewhere', () => {
    const state = open(0);
    assert.equal(drawn(state)[0], `replace:HtmlWidget:${JSON.stringify(BANNER)}`);
    const widget = widgetOf(state, 'HtmlWidget');
    assert.deepEqual([widget.source, widget.live, widget.locked], [BANNER, false, false]);
    assert.equal(isDrawn(state, state.field(blockField).blocks[0]!), true);
  });

  it('is shown as written under the cursor, with its drawing below', () => {
    for (const position of [bannerFrom, bannerFrom + 10, bannerTo]) {
      const state = open(position);
      assert.equal(drawn(state)[0], 'below:HtmlWidget:""', `at ${position}`);
      assert.equal(widgetOf(state, 'HtmlWidget').live, true);
      assert.equal(isDrawn(state, state.field(blockField).blocks[0]!), false);
    }
    assert.equal(drawn(open([bannerFrom - 3, bannerTo + 2]))[0], `replace:HtmlWidget:${JSON.stringify(BANNER)}`, 'a selection that passes through keeps it drawn');
  });

  it('opens nothing in reading mode', () => {
    const state = open(bannerFrom + 10, true);
    assert.equal(drawn(state)[0], `replace:HtmlWidget:${JSON.stringify(BANNER)}`);
    assert.equal(widgetOf(state, 'HtmlWidget').locked, true);
  });

  it('is read again when its text changes, and follows the text typed before it', () => {
    let state = changed(open(0), { changes: { from: 0, insert: 'More. ' } });
    assert.deepEqual(state.field(blockField).blocks[0], { kind: 'html', from: bannerFrom + 6, to: bannerTo + 6, text: BANNER });
    const at = bannerFrom + 6 + BANNER.indexOf('80');
    state = changed(state, { changes: { from: at, to: at + 2, insert: '120' } });
    assert.equal(state.field(blockField).blocks[0]!.text, BANNER.replace('80', '120'));
    state = changed(state, { changes: { from: bannerFrom + 6, insert: '<x-unknown>' } });
    assert.notEqual(state.field(blockField).blocks[0]!.kind, 'html', 'what is not on the list any more is text again');
  });
});

describe('a section that opens and closes', () => {
  it('is the lines that start it and the line that ends it', () => {
    const blocks = findBlocks(open());
    assert.deepEqual(blocks.slice(1), [
      { kind: 'details', from: startFrom, to: startTo, text: START, open: false, end: endTo },
      { kind: 'table', from: DOC.indexOf(TABLE), to: DOC.indexOf(TABLE) + TABLE.length, text: TABLE },
      { kind: 'detailsEnd', from: endFrom, to: endTo, text: END },
    ]);
  });

  it('needs both of its ends', () => {
    assert.deepEqual(kinds('<details>\n<summary>S</summary>\n\ntext\n'), []);
    assert.deepEqual(kinds('text\n\n</details>\n'), []);
    assert.deepEqual(kinds('</details>\n\ntext\n\n<details>\n<summary>S</summary>\n'), [], 'an end before a start');
    assert.deepEqual(kinds('<details>\n\na\n\n</details>\n\n</details>\n'), ['details', 'detailsEnd'], 'an end too many is text');
    assert.deepEqual(kinds('<details>\n\n<details>\n\na\n\n</details>\n'), ['details', 'detailsEnd'], 'a start too many is text');
  });

  it('starts closed: its summary is drawn, and what it holds is hidden with the line that ends it', () => {
    const state = open(0);
    assert.deepEqual(drawn(state).slice(1), [`replace:SectionWidget:${JSON.stringify(START)}`, `hidden::${JSON.stringify(DOC.slice(startTo + 1, endTo))}`]);
    const widget = widgetOf(state, 'SectionWidget');
    assert.deepEqual([widget.source, widget.open, widget.locked], [START, false, false]);
    assert.equal(isOpen(state), false);
    assert.deepEqual(state.field(blockField).folded, [{ from: startTo + 1, to: endTo }]);
    // The cursor steps from the end of the summary to the start of the line after the section.
    assert.deepEqual(atomic(state), [[startTo, endTo + 1]]);
  });

  it('starts open when its text says so: only the line that ends it is hidden', () => {
    const doc = DOC.replace('<details>', '<details open>');
    const state = open(0, false, doc);
    assert.deepEqual(drawn(state).slice(1), [
      `replace:SectionWidget:${JSON.stringify(START.replace('<details>', '<details open>'))}`,
      `replace:TableWidget:${JSON.stringify(TABLE)}`,
      `hidden::${JSON.stringify(END)}`,
    ]);
    assert.equal(widgetOf(state, 'SectionWidget').open, true);
    assert.deepEqual(state.field(blockField).folded, []);
  });

  it('opens and closes on request', () => {
    let state = toggle(open(0));
    assert.equal(isOpen(state), true);
    assert.deepEqual(drawn(state).slice(1), [`replace:SectionWidget:${JSON.stringify(START)}`, `replace:TableWidget:${JSON.stringify(TABLE)}`, `hidden::${JSON.stringify(END)}`]);
    assert.equal(widgetOf(state, 'SectionWidget').open, true);
    state = toggle(state, startFrom + 4);
    assert.equal(isOpen(state), false, 'any position of its first lines names it');
    assert.equal(drawn(state).length, 3);
    assert.equal(toggle(state, 3).field(blockField), state.field(blockField), 'a request for a place that starts no section changes nothing');
    assert.equal(toggle(state, endFrom).field(blockField), state.field(blockField));
  });

  it('opens for the cursor, which is never inside what is hidden', () => {
    const closed = open(0);
    assert.equal(isOpen(closed.update({ selection: { anchor: inside } }).state), true);
    assert.equal(isOpen(closed.update({ selection: { anchor: endTo } }).state), true, 'the end of the line that closes it is hidden too');
    assert.equal(isOpen(closed.update({ selection: { anchor: startTo + 1 } }).state), true);
    assert.equal(isOpen(closed.update({ selection: { anchor: 3, head: inside } }).state), true, 'the moving end of a selection counts');
    for (const position of [startFrom, startTo, endTo + 1, 0]) {
      assert.equal(isOpen(closed.update({ selection: { anchor: position } }).state), false, `at ${position}`);
    }
    assert.equal(isOpen(open(inside)), true, 'a document opened with the cursor in it');
  });

  it('opens for a place that is shown, as when a link leads into it', () => {
    const closed = open(0);
    assert.equal(isOpen(closed.update({ effects: showPosition.of(inside) }).state), true);
    assert.equal(isOpen(closed.update({ effects: showPosition.of(3) }).state), false);
    assert.equal(isOpen(closed.update({ effects: showPosition.of(startFrom + 2) }).state), false, 'its summary is always in sight');
  });

  it('sends the cursor out when it closes, to the first place after it', () => {
    let state = toggle(open(0)).update({ selection: { anchor: inside } }).state;
    state = toggle(state);
    assert.equal(isOpen(state), false);
    assert.equal(state.selection.main.head, endTo + 1);

    // At the end of the document nothing comes after: the cursor goes before the section.
    const last = DOC.slice(0, endTo);
    state = toggle(open(0, false, last)).update({ selection: { anchor: inside } }).state;
    state = toggle(state);
    assert.deepEqual([isOpen(state), state.selection.main.head], [false, startFrom - 1]);

    // A document that is nothing but the section: the cursor stays on its first lines.
    const only = SECTION;
    state = toggle(open(0, false, only), 0).update({ selection: { anchor: only.indexOf('Hidden') } }).state;
    state = toggle(state, 0);
    assert.deepEqual([sectionOpen(state.field(blockField).chosen, state.field(blockField).blocks[0]!), state.selection.main.head], [false, START.length]);

    // A cursor outside is left where it is, and so is one in a section that opens.
    state = toggle(toggle(open(3)));
    assert.equal(state.selection.main.head, 3);
  });

  it('opens when its first or its last line is written in, so that what is typed is seen', () => {
    const closed = open(0);
    const type = (at: number, insert: string): EditorState => changed(closed, { changes: { from: at, insert } });
    assert.equal(isOpen(type(startFrom + START.indexOf('More'), 'Much ')), true, 'the summary');
    assert.equal(isOpen(type(endTo, ' ')), true, 'the line that ends it');
    assert.equal(isOpen(type(endFrom - 1, 'x')), false, 'what it holds, typed from another editor of the document');
    // Text after the summary, on its line, makes the line something else: no section starts there any more.
    assert.deepEqual(type(startTo, '!').field(blockField).blocks.map((block) => block.kind), ['html', 'table']);
    assert.equal(isOpen(type(0, 'x')), false, 'text before the section');
    assert.equal(isOpen(type(DOC.length, 'x')), false, 'text after it');

    // A section typed in the editor: the line that ends it is the last thing written.
    let state = open(0, false, `${START}\n\ntext\n\n`);
    assert.deepEqual(findBlocks(state), []);
    state = changed(state, { changes: { from: state.doc.length, insert: END } });
    assert.deepEqual(state.field(blockField).blocks.map((block) => block.kind), ['details', 'detailsEnd']);
    assert.equal(sectionOpen(state.field(blockField).chosen, state.field(blockField).blocks[0]!), true);
  });

  it('keeps the state it was left in while text is typed elsewhere', () => {
    let state = toggle(open(0));
    state = changed(state, { changes: { from: 0, insert: 'Intro.\n\n' } });
    assert.equal(isOpen(state), true, 'it moved with the text');
    state = toggle(state, startFrom + 8);
    state = changed(state, { changes: { from: state.doc.length, insert: ' more' } });
    assert.equal(isOpen(state), false);
  });

  it('is as its text says again when the document is replaced whole', () => {
    let state = toggle(open(0));
    assert.equal(isOpen(state), true);
    state = changed(state, { changes: { from: 0, to: state.doc.length, insert: DOC } });
    assert.equal(isOpen(state), false);
    assert.equal(state.field(blockField).chosen.size, 0);
  });

  it('forgets the state of a section whose start is deleted', () => {
    let state = toggle(open(0));
    state = changed(state, { changes: { from: startFrom - 1, to: startTo } });
    assert.equal(state.field(blockField).chosen.size, 0);
  });

  it('shows the text of its first lines under the cursor, and of the line that ends it', () => {
    const first = open(startFrom + 3);
    assert.deepEqual(drawn(first).slice(1), [`hidden::${JSON.stringify(DOC.slice(startTo + 1, endTo))}`], 'the summary is text; what it holds stays hidden');
    assert.equal(isDrawn(first, first.field(blockField).blocks[1]!), false);
    const last = toggle(open(0)).update({ selection: { anchor: endFrom + 2 } }).state;
    assert.deepEqual(drawn(last).slice(1), [`replace:SectionWidget:${JSON.stringify(START)}`, `replace:TableWidget:${JSON.stringify(TABLE)}`]);
  });

  it('opens and closes in reading mode, where nothing is shown as text', () => {
    let state = open(startFrom + 3, true);
    assert.equal(drawn(state)[1], `replace:SectionWidget:${JSON.stringify(START)}`);
    assert.equal(widgetOf(state, 'SectionWidget').locked, true);
    state = toggle(state);
    assert.deepEqual(drawn(state).slice(1), [`replace:SectionWidget:${JSON.stringify(START)}`, `replace:TableWidget:${JSON.stringify(TABLE)}`, `hidden::${JSON.stringify(END)}`]);
  });

  it('hides a section inside it, which keeps a state of its own', () => {
    const inner = '<details>\n<summary>Inner</summary>\n\ndeep\n\n</details>';
    const doc = `<details>\n<summary>Outer</summary>\n\nshallow\n\n${inner}\n\n</details>\n\nend`;
    const innerFrom = doc.indexOf(inner);
    let state = open(doc.length, false, doc);
    assert.deepEqual(state.field(blockField).blocks.map((block) => [block.kind, block.end]), [
      ['details', doc.lastIndexOf('</details>') + 10],
      ['details', innerFrom + inner.length],
      ['detailsEnd', undefined],
      ['detailsEnd', undefined],
    ]);
    assert.equal(state.field(blockField).folded.length, 1, 'only the outer one hides lines');
    assert.equal(drawn(state).length, 2);

    state = toggle(state, 0);
    assert.deepEqual(state.field(blockField).folded, [{ from: innerFrom + 35, to: innerFrom + inner.length }], 'the inner one is still closed');
    assert.deepEqual(drawn(state).map((entry) => entry.split(':')[0]), ['replace', 'replace', 'hidden', 'hidden']);

    state = toggle(state, innerFrom);
    assert.deepEqual(state.field(blockField).folded, []);
    state = toggle(state, 0);
    assert.equal(state.field(blockField).folded.length, 1);
    state = toggle(state, 0);
    assert.deepEqual(state.field(blockField).folded, [], 'the inner one is as it was left');

    // The cursor in the inner one opens both.
    const deep = open(doc.indexOf('deep') + 2, false, doc);
    assert.deepEqual(deep.field(blockField).folded, []);
  });

  it('may end, and the next one start, in the same block of HTML', () => {
    const doc = '<details>\n<summary>A</summary>\n\none\n\n</details>\n<details open>\n<summary>B</summary>\n\ntwo\n\n</details>\n';
    const state = open(doc.length, false, doc);
    assert.deepEqual(state.field(blockField).blocks.map((block) => [block.kind, block.open]), [
      ['details', false],
      ['detailsEnd', undefined],
      ['details', true],
      ['detailsEnd', undefined],
    ]);
    assert.deepEqual(drawn(state).map((entry) => entry.split(':').slice(0, 2).join(':')), ['replace:SectionWidget', 'hidden:', 'replace:SectionWidget', 'hidden:']);
  });

  it('draws the lines of HTML it holds, and hides them when it closes', () => {
    const doc = '<details>\n<summary>S</summary>\nplain <b>text</b>\n</details>\n\nend';
    const state = open(doc.length, false, doc);
    assert.deepEqual(state.field(blockField).blocks.map((block) => block.kind), ['details', 'html', 'detailsEnd']);
    assert.deepEqual(drawn(state), ['replace:SectionWidget:"<details>\\n<summary>S</summary>"', 'hidden::"plain <b>text</b>\\n</details>"']);
    assert.deepEqual(drawn(toggle(state, 0)).map((entry) => entry.split(':').slice(0, 2).join(':')), ['replace:SectionWidget', 'replace:HtmlWidget', 'hidden:']);
  });
});

describe('keeping blocks of HTML up to date', () => {
  // What reads a document uses again what it read before only where a change is far enough: some
  // hundred characters of text stand between the blocks here.
  const FAR = 'A paragraph that is long enough for that. '.repeat(5).trim();

  it('reads again only the ones a change touches', () => {
    const doc = `${BANNER}\n\n${FAR}\n\n${START}\n\n${FAR}\n\n${END}`;
    const before = open(0, false, doc);
    const [banner, start, end] = before.field(blockField).scan.found;
    assert.deepEqual([banner!.kind, start!.kind, end!.kind], ['html', 'details', 'detailsEnd']);
    const after = changed(before, { changes: { from: doc.indexOf('More'), insert: 'Much ' } });
    const { found } = after.field(blockField).scan;
    assert.equal(found.length, 3);
    assert.equal(found[0], banner, 'the one before the change is the one that was found before');
    assert.notEqual(found[1]!.text, start!.text, 'the one that was written in was read again');
    assert.deepEqual(found[2], { ...end!, from: end!.from + 5, to: end!.to + 5 }, 'the one after it only moved');
  });

  it('keeps what it found when a change is elsewhere', () => {
    // The last line of a document is always read again when it has no line after it: one has here.
    const doc = `<div>one</div>\n\n${FAR}\n\ntext\n\n<div>two</div>\n\nlast`;
    const before = open(0, false, doc);
    const { found, blocks } = before.field(blockField).scan;
    assert.deepEqual(found.map((block) => block.text), ['<div>one</div>', '<div>two</div>']);
    // Written over, a character for a character: nothing moves, and nothing that was found changes.
    const after = changed(before, { changes: { from: doc.indexOf('text'), to: doc.indexOf('text') + 1, insert: 'T' } });
    assert.equal(after.field(blockField).scan.found, found);
    assert.equal(after.field(blockField).blocks, blocks);
    assert.notEqual(after.field(blockField).scan.tree, before.field(blockField).scan.tree, 'the document was read again all the same');
  });

  it('reads again a block that grew without being touched', () => {
    // The line after a block of HTML becomes part of it when it is no longer empty.
    const doc = '<p>one</p>\n\n<p>two</p>';
    const before = open(0, false, doc);
    assert.deepEqual(before.field(blockField).blocks.map((block) => block.text), ['<p>one</p>', '<p>two</p>']);
    const after = changed(before, { changes: { from: 11, insert: '<b>x</b>' } });
    assert.deepEqual(after.field(blockField).blocks.map((block) => block.text), ['<p>one</p>\n<b>x</b>\n<p>two</p>']);
  });

  it('rebuilds nothing when the cursor moves without opening or closing anything', () => {
    const before = open(0);
    const after = before.update({ selection: EditorSelection.cursor(3) }).state;
    assert.equal(after.field(blockField), before.field(blockField));
    assert.notEqual(after.update({ selection: EditorSelection.cursor(bannerFrom + 2) }).state.field(blockField), after.field(blockField));
  });

  it('finds the same blocks whether it reads the document anew or follows a change', () => {
    let state = open(0);
    for (const change of [
      { from: 0, insert: 'Intro.\n\n' },
      { from: 20, to: 30, insert: '<b>' },
      { from: 5, insert: '\n\n<details open>\n\nx\n\n</details>\n\n' },
      { from: 60, to: 90 },
    ]) {
      state = changed(state, { changes: change });
      const { blocks } = state.field(blockField);
      assert.deepEqual(blocks, scanBlocks(state).blocks, JSON.stringify(change));
    }
  });
});

const key = (name: string): Command => {
  const binding = blockKeymap.find((candidate) => candidate.key === name);
  assert.ok(binding?.run, name);
  return binding.run;
};
const viewAt = (position: number, doc = DOC): FakeView => new FakeView(open(position, false, doc));

describe('the keys that fold and unfold', () => {
  const FOLD = 'Ctrl-Shift-[';
  const UNFOLD = 'Ctrl-Shift-]';

  it('are the ones VS Code has for it, on every system', () => {
    const bindings = blockKeymap.filter((binding) => binding.key === FOLD || binding.key === UNFOLD);
    assert.deepEqual(bindings.map((binding) => [binding.key, binding.mac]), [
      [FOLD, 'Cmd-Alt-['],
      [UNFOLD, 'Cmd-Alt-]'],
    ]);
  });

  it('are also found by the brace they type with Shift, where the brackets are on other keys', () => {
    // On Windows and on Linux only: on a Mac the keys are held with Option, which types something else.
    const byBrace = blockKeymap.filter((binding) => binding.key === undefined);
    assert.deepEqual(
      byBrace.map((binding) => [binding.win, binding.linux, binding.mac, binding.run]),
      [
        ['Ctrl-{', 'Ctrl-{', undefined, key(FOLD)],
        ['Ctrl-}', 'Ctrl-}', undefined, key(UNFOLD)],
      ],
    );
  });

  it('open the closed section whose first lines the cursor is on', () => {
    const view = viewAt(startFrom + 3);
    assert.equal(isOpen(view.state), false);
    assert.equal(key(UNFOLD)(view.asView), true);
    assert.equal(isOpen(view.state), true);
    assert.equal(view.state.selection.main.head, startFrom + 3, 'the cursor stays where it is');
    assert.equal(key(UNFOLD)(view.asView), false, 'nothing to open any more: the key is left alone');
  });

  it('close the section the cursor is in, and leave the cursor at the end of its first lines', () => {
    for (const position of [inside, endTo, startFrom + 3]) {
      const view = viewAt(position);
      if (position === startFrom + 3) assert.equal(key(UNFOLD)(view.asView), true);
      assert.equal(isOpen(view.state), true, `at ${position}`);
      assert.equal(key(FOLD)(view.asView), true);
      assert.deepEqual([isOpen(view.state), view.state.selection.main.head], [false, startTo], `at ${position}`);
      assert.equal(view.text, DOC);
    }
  });

  it('are left alone where there is no section to open or to close', () => {
    // In a document without a heading: under one, the keys go on to fold what the heading holds
    // (see folding.test.ts).
    const plain = DOC.slice(bannerFrom);
    const at = (words: string): number => plain.indexOf(words);
    for (const position of [0, 3, at(END) + END.length + 1, plain.length]) {
      const view = viewAt(position, plain);
      assert.equal(key(FOLD)(view.asView), false, `fold at ${position}`);
      assert.equal(key(UNFOLD)(view.asView), false, `unfold at ${position}`);
    }
    assert.equal(key(FOLD)(viewAt(at(START) + 3, plain).asView), false, 'on the first lines of one that is closed already');
    assert.equal(key(FOLD)(new FakeView(stateOf(plain, at('Hidden') + 3)).asView), false, 'in an editor without the blocks');
    assert.equal(key(UNFOLD)(new FakeView(stateOf(plain, at('Hidden') + 3)).asView), false);
  });

  it('close the inner section first, then the one around it', () => {
    const inner = '<details>\n<summary>Inner</summary>\n\ndeep\n\n</details>';
    const doc = `<details>\n<summary>Outer</summary>\n\nshallow\n\n${inner}\n\n</details>\n\nend`;
    const view = viewAt(doc.indexOf('deep') + 2, doc);
    assert.deepEqual(view.state.field(blockField).folded, []);
    assert.equal(key(FOLD)(view.asView), true);
    assert.equal(view.state.selection.main.head, doc.indexOf(inner) + 34, 'at the end of the summary of the inner one');
    assert.equal(view.state.field(blockField).folded.length, 1);
    assert.equal(key(FOLD)(view.asView), true);
    assert.equal(view.state.selection.main.head, 34, 'at the end of the summary of the outer one');
    assert.deepEqual(view.state.field(blockField).folded, [{ from: 35, to: doc.lastIndexOf('</details>') + 10 }]);
  });
});

describe('Backspace and Delete next to a section', () => {

  it('open a closed section at its end instead of deleting into what is hidden', () => {
    const view = viewAt(endTo + 1);
    assert.equal(key('Backspace')(view.asView), true);
    assert.equal(view.state.selection.main.head, endTo);
    assert.equal(isOpen(view.state), true);
    assert.equal(view.text, DOC, 'nothing was deleted');
  });

  it('show the text of its first lines instead of deleting into them', () => {
    const view = viewAt(startFrom - 1);
    assert.equal(key('Delete')(view.asView), true);
    assert.equal(view.state.selection.main.head, startFrom);
    assert.equal(isOpen(view.state), false);
    assert.equal(view.text, DOC);
  });

  it('open a block of HTML for editing, at the end the cursor came from', () => {
    const view = viewAt(bannerTo + 1);
    assert.equal(key('Backspace')(view.asView), true);
    assert.equal(view.state.selection.main.head, bannerTo);
    assert.equal(view.text, DOC);
  });
});
