import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EditorSelection, EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { blockKeymap, cursorOutOfClosedSection } from '../src/webview/livePreview/blockKeys';
import { blockField } from '../src/webview/livePreview/blocks';
import { showPosition } from '../src/webview/livePreview/effects';
import {
  foldAll,
  foldAtCursor,
  foldsOf,
  hasSection,
  headingFold,
  headingFolding,
  restoreFolds,
  toggleFold,
  unfoldAll,
  unfoldAtCursor,
} from '../src/webview/livePreview/folding';
import { FakeView, stateOf } from './support/preview';

const open = (doc: string, selection: number | [number, number] = 0): FakeView =>
  new FakeView(stateOf(doc, selection, [blockField, headingFolding]));

/** What folding the heading on the line that holds these words hides, as the text it is; null when it folds nothing. */
function hidden(state: EditorState, words: string): string | null {
  const line = state.doc.lineAt(state.doc.toString().indexOf(words));
  const range = headingFold(state, line.from, line.to);
  if (range) assert.equal(range.from, line.to, 'what is hidden starts where the line of the heading ends');
  return range ? state.doc.sliceString(range.from, range.to) : null;
}

/** The lines of the headings that are folded. */
const folded = (view: FakeView): string[] => foldsOf(view.state).map((range) => view.state.doc.lineAt(range.from).text);

/** Folds or unfolds the heading written on the line that holds these words. */
function toggle(view: FakeView, words: string): boolean {
  const line = view.state.doc.lineAt(view.text.indexOf(words));
  return toggleFold(view.asView, line.from, line.to);
}

const DOC = ['# A', '', 'a text', '', '## B', '', 'b text', 'more b', '', '## C', '', 'c text', '', '', '# D', '', 'd text', ''].join('\n');

describe('what a heading folds', () => {
  it('hides its section: up to the next heading of its level or of a higher one', () => {
    const { state } = open(DOC);
    assert.equal(hidden(state, '# A'), '\n\na text\n\n## B\n\nb text\nmore b\n\n## C\n\nc text');
    assert.equal(hidden(state, '## B'), '\n\nb text\nmore b');
    assert.equal(hidden(state, '## C'), '\n\nc text', 'the empty lines that end a section stay in sight');
    assert.equal(hidden(state, '# D'), '\n\nd text', 'the last one, up to the end of the document');
  });

  it('folds nothing on a line that starts no heading, nor for a heading with nothing under it', () => {
    assert.equal(hidden(open(DOC).state, 'a text'), null);
    assert.equal(hidden(open(DOC).state, 'more b'), null);
    assert.equal(hidden(open('## Empty\n## Next\n\ntext\n').state, '## Empty'), null);
    assert.equal(hidden(open('# Alone\n').state, '# Alone'), null);
    assert.equal(hidden(open('# Alone\n\n\n').state, '# Alone'), null, 'empty lines are nothing to hide');
    assert.equal(hidden(open('```\n# not a heading\n\ntext\n```\n').state, '# not'), null);
  });

  it('takes a heading that is underlined from the end of its first line', () => {
    const { state } = open('Title\n=====\n\ntext\n\nNext\n----\n\nmore\n');
    assert.equal(hidden(state, 'Title'), '\n=====\n\ntext\n\nNext\n----\n\nmore');
    assert.equal(hidden(state, '====='), null, 'the line that underlines it starts nothing');
    assert.equal(hidden(state, 'Next'), '\n----\n\nmore');
    assert.equal(hidden(open('Title\n=====\n').state, 'Title'), null, 'the underline alone is not a section');
  });

  it('keeps to where the heading stands: inside a quote, inside a list item', () => {
    const quote = open('> ## In the quote\n> quoted text\n>\n> ## Second\n> more\n\nAfter the quote.\n').state;
    assert.equal(hidden(quote, '## In the quote'), '\n> quoted text');
    assert.equal(hidden(quote, '## Second'), '\n> more');
    const item = open('- item\n\n  ## In the item\n\n  item text\n\n- next\n').state;
    assert.equal(hidden(item, '## In the item'), '\n\n  item text');
  });

  it('ends, for a heading inside a section that opens and closes, where what that section holds ends', () => {
    const doc = ['<details open>', '<summary>More</summary>', '', '## Inside', '', 'inside text', '', '</details>', '', 'After it.', ''].join('\n');
    const { state } = open(doc);
    assert.deepEqual(state.field(blockField).blocks.map((block) => block.kind), ['details', 'detailsEnd']);
    assert.equal(hidden(state, '## Inside'), '\n\ninside text', 'what ends the section stays in sight');
    // A heading that only has the end of the section under it has nothing to fold.
    const bare = open(['<details open>', '<summary>More</summary>', '', '## Inside', '', '</details>', ''].join('\n')).state;
    assert.equal(hidden(bare, '## Inside'), null);
    const underlined = open(['<details open>', '<summary>More</summary>', '', 'Inside', '------', '', '</details>', ''].join('\n')).state;
    assert.equal(hidden(underlined, 'Inside'), null, 'nor has one that is underlined: the line that underlines it is no section');
  });

  it('is told to have a section or not without looking for where the section ends', () => {
    // What the mark in the margin asks, for every heading on screen, each time the document changes.
    const docs = [
      DOC,
      'Title\n=====\n\ntext\n\nNext\n----\n\nmore\n',
      'Title\n=====\n',
      '> ## In the quote\n> quoted text\n>\n> ## Second\n> more\n\nAfter the quote.\n',
      '> ## Alone\n>\n> ## Next\n>\n',
      '- item\n\n  ## In the item\n\n  item text\n\n- next\n',
      '## Empty\n## Next\n\ntext\n',
      '# Alone\n\n\n',
      '```\n# not a heading\n\ntext\n```\n',
      ['<details open>', '<summary>More</summary>', '', '## Inside', '', 'inside text', '', '</details>', '', 'After it.', ''].join('\n'),
      ['<details open>', '<summary>More</summary>', '', '## Inside', '', '</details>', ''].join('\n'),
      ['<details open>', '<summary>More</summary>', '', 'Inside', '------', '', '</details>', ''].join('\n'),
      ['# Above', '', '<details>', '<summary>More</summary>', '', '## Inside', '', 'inside text', '', '</details>', '', '## After', ''].join('\n'),
    ];
    let headings = 0;
    for (const doc of docs) {
      const { state } = open(doc);
      for (let number = 1; number <= state.doc.lines; number++) {
        const line = state.doc.line(number);
        const range = headingFold(state, line.from, line.to);
        assert.equal(hasSection(state, line.from, line.to), range !== null, `${JSON.stringify(doc)}, line ${number}`);
        if (range) headings += 1;
      }
    }
    assert.equal(headings, 13, 'the documents have headings with a section, and headings without one');
  });
});

describe('folding and unfolding', () => {
  it('folds the heading of a line, and unfolds it when asked again', () => {
    const view = open(DOC);
    assert.equal(toggle(view, '## B'), true);
    assert.deepEqual(folded(view), ['## B']);
    assert.equal(view.text, DOC, 'the document is not changed');
    assert.equal(toggle(view, '## B'), true);
    assert.deepEqual(folded(view), []);
    assert.equal(toggle(view, 'a text'), false, 'a line with nothing to fold');
  });

  it('takes a cursor that would be left in what is hidden to the end of the heading', () => {
    const view = open(DOC, DOC.indexOf('more b'));
    toggle(view, '## B');
    assert.deepEqual(folded(view), ['## B']);
    assert.equal(view.state.selection.main.head, DOC.indexOf('## B') + 4);
    // A cursor elsewhere stays where it is.
    const other = open(DOC, DOC.indexOf('a text'));
    toggle(other, '## B');
    assert.equal(other.state.selection.main.head, DOC.indexOf('a text'));
  });

  it('keeps a section folded inside one that is folded and unfolded again', () => {
    const view = open(DOC);
    toggle(view, '## C');
    toggle(view, '# A');
    assert.deepEqual(folded(view), ['# A', '## C']);
    toggle(view, '# A');
    assert.deepEqual(folded(view), ['## C']);
  });

  it('folds, from the keyboard, the section the cursor is in, and then the one around it', () => {
    const view = open(DOC, DOC.indexOf('more b') + 2);
    assert.equal(foldAtCursor(view.asView), true);
    assert.deepEqual(folded(view), ['## B']);
    assert.equal(view.state.selection.main.head, DOC.indexOf('## B') + 4, 'the cursor is at the end of the heading');
    assert.equal(foldAtCursor(view.asView), true);
    assert.deepEqual(folded(view), ['# A', '## B']);
    assert.equal(view.state.selection.main.head, 3);
    assert.equal(foldAtCursor(view.asView), false, 'with nothing left to fold, the key is not taken');
    // Unfolding acts on the heading the cursor is on.
    assert.equal(unfoldAtCursor(view.asView), true);
    assert.deepEqual(folded(view), ['## B']);
    assert.equal(unfoldAtCursor(view.asView), false);
  });

  it('leaves the keys to a section that opens and closes first, and folds the heading above it after that', () => {
    const doc = ['# A', '', '<details>', '<summary>More</summary>', '', 'inside', '', '</details>', '', 'after', ''].join('\n');
    const view = new FakeView(stateOf(doc, doc.indexOf('inside') + 2, [blockField, cursorOutOfClosedSection, headingFolding]));
    const press = (name: string): boolean => {
      const binding = blockKeymap.find((candidate) => candidate.key === name);
      assert.ok(binding?.run, name);
      return binding.run(view.asView);
    };
    const closed = (): number => view.state.field(blockField).folded.length;
    assert.equal(press('Ctrl-Shift-['), true);
    assert.deepEqual([closed(), folded(view)], [1, []], 'the section the cursor is in closes first');
    assert.equal(press('Ctrl-Shift-['), true);
    assert.deepEqual([closed(), folded(view)], [1, ['# A']], 'then the heading it is under folds');
    assert.equal(view.state.selection.main.head, 3);
    assert.equal(press('Ctrl-Shift-['), false, 'and nothing is left for the key');
    // The other way: the heading the cursor is on unfolds, and the section stays closed.
    assert.equal(press('Ctrl-Shift-]'), true);
    assert.deepEqual([closed(), folded(view)], [1, []]);
    assert.equal(press('Ctrl-Shift-]'), false);
    assert.equal(view.text, doc, 'the document is not changed');
  });

  it('finds the section of a cursor that is on an empty line, or on the heading itself', () => {
    const between = open(DOC, DOC.indexOf('b text') - 1);
    foldAtCursor(between.asView);
    assert.deepEqual(folded(between), ['## B']);
    const onHeading = open(DOC, DOC.indexOf('## C') + 1);
    foldAtCursor(onHeading.asView);
    assert.deepEqual(folded(onHeading), ['## C']);
    const before = open('text\n\n# First\n\nmore\n', 2);
    assert.equal(foldAtCursor(before.asView), false, 'before the first heading there is no section');
  });

  it('folds every heading, and unfolds them all', () => {
    const view = open(DOC, DOC.indexOf('c text'));
    foldAll(view.asView);
    assert.deepEqual(folded(view), ['# A', '## B', '## C', '# D']);
    assert.equal(view.state.selection.main.head, 3, 'the cursor goes to the heading that stays in sight');
    foldAll(view.asView);
    assert.equal(foldsOf(view.state).length, 4, 'asked again, nothing is folded twice');
    unfoldAll(view.asView);
    assert.deepEqual(folded(view), []);
    unfoldAll(view.asView);
    assert.deepEqual(folded(view), []);
  });

  it('puts back the folds a page had, and leaves out the ones that no longer are', () => {
    const view = open(DOC);
    const end = (words: string): number => DOC.indexOf(words) + words.length;
    restoreFolds(view.asView, [end('## C'), end('# A'), end('# A'), end('a text'), 5, DOC.length]);
    assert.deepEqual(folded(view), ['# A', '## C']);
    const none = open(DOC);
    restoreFolds(none.asView, []);
    assert.deepEqual(folded(none), []);
  });
});

describe('what is folded and the cursor', () => {
  const B = DOC.indexOf('## B') + 4;
  const AFTER_B = DOC.indexOf('more b') + 'more b'.length;

  it('opens when the cursor is put inside it, as a search or a link does', () => {
    const view = open(DOC);
    toggle(view, '## B');
    view.dispatch({ selection: { anchor: DOC.indexOf('more b') + 1 } });
    assert.deepEqual(folded(view), []);
    // At the end of the heading the cursor is not inside.
    toggle(view, '## B');
    view.dispatch({ selection: { anchor: B } });
    assert.deepEqual(folded(view), ['## B']);
  });

  it('opens for a place of it that is asked to be shown, and not for its heading', () => {
    const view = open(DOC);
    toggle(view, '# A');
    toggle(view, '# D');
    view.dispatch({ effects: showPosition.of(DOC.indexOf('# A')) });
    assert.deepEqual(folded(view), ['# A', '# D'], 'the heading is already in sight');
    view.dispatch({ effects: showPosition.of(DOC.indexOf('## C')) });
    assert.deepEqual(folded(view), ['# D']);
  });

  it('is stepped over by the cursor, with the line break that ends it', () => {
    const view = open(DOC);
    toggle(view, '## B');
    const [range] = foldsOf(view.state);
    const skipped: [number, number][] = [];
    for (const ranges of view.state.facet(EditorView.atomicRanges)) {
      ranges(view.asView).between(0, DOC.length, (from, to) => void skipped.push([from, to]));
    }
    assert.deepEqual(skipped, [[range!.from, range!.to + 1]]);
    assert.deepEqual([range!.from, range!.to], [B, AFTER_B]);
  });
});

describe('what is folded and changes to the document', () => {
  const B = DOC.indexOf('## B') + 4;
  const AFTER_B = DOC.indexOf('more b') + 'more b'.length;
  const foldedB = (selection: number | [number, number]): FakeView => {
    const view = open(DOC, selection);
    toggle(view, '## B');
    assert.deepEqual(folded(view), ['## B']);
    return view;
  };

  it('opens instead of being deleted by a key pressed next to it', () => {
    // Backspace at the start of the line after the section: what the cursor steps over would go.
    const after = foldedB(AFTER_B + 1);
    after.dispatch({ changes: { from: B, to: AFTER_B + 1 }, userEvent: 'delete.backward' });
    assert.equal(after.text, DOC, 'nothing is deleted');
    assert.deepEqual(folded(after), []);
    assert.equal(after.state.selection.main.head, AFTER_B, 'the cursor is at the end of what was hidden');
    // Delete at the end of the heading.
    const before = foldedB(B);
    before.dispatch({ changes: { from: B, to: AFTER_B + 1 }, userEvent: 'delete.forward' });
    assert.equal(before.text, DOC);
    assert.deepEqual(folded(before), []);
    assert.equal(before.state.selection.main.head, B, 'the cursor stays where it was');
    // With several cursors, the same: no cursor deletes what cannot be seen.
    const elsewhere = DOC.indexOf('d text') + 2;
    const several = new FakeView(
      stateOf(DOC, 0, [blockField, headingFolding, EditorState.allowMultipleSelections.of(true)]).update({
        selection: EditorSelection.create([EditorSelection.cursor(AFTER_B + 1), EditorSelection.cursor(elsewhere)]),
      }).state,
    );
    toggle(several, '## B');
    assert.deepEqual(folded(several), ['## B']);
    several.dispatch({ changes: [{ from: B, to: AFTER_B + 1 }, { from: elsewhere - 1, to: elsewhere }], userEvent: 'delete.backward' });
    assert.equal(several.text, DOC, 'nothing is deleted, at the other cursor either');
    assert.deepEqual(folded(several), []);
    assert.deepEqual(several.state.selection.ranges.map((range) => range.head), [AFTER_B, elsewhere]);
  });

  it('is deleted with what was selected by hand around it', () => {
    const view = foldedB([DOC.indexOf('a text'), DOC.indexOf('## C')]);
    view.dispatch({ changes: { from: DOC.indexOf('a text'), to: DOC.indexOf('## C') }, userEvent: 'delete.selection' });
    assert.equal(view.text, DOC.replace(DOC.slice(DOC.indexOf('a text'), DOC.indexOf('## C')), ''));
    assert.deepEqual(folded(view), []);
  });

  it('stays folded while the heading is written in, at its end too', () => {
    const view = foldedB(B);
    view.dispatch({ changes: { from: B, insert: '!' }, selection: { anchor: B + 1 }, userEvent: 'input.type' });
    assert.deepEqual(folded(view), ['## B!']);
    view.dispatch({ changes: { from: B - 1, to: B }, userEvent: 'delete.backward' });
    assert.deepEqual(folded(view), ['## !']);
    assert.equal(view.state.doc.sliceString(foldsOf(view.state)[0]!.from, foldsOf(view.state)[0]!.to), '\n\nb text\nmore b');
  });

  it('opens when a line is broken at the end of its heading, or something is written in it', () => {
    const broken = foldedB(B);
    broken.dispatch({ changes: { from: B, insert: '\n' }, selection: { anchor: B + 1 }, userEvent: 'input' });
    assert.deepEqual(folded(broken), []);
    // A change made elsewhere to what is hidden: by another editor of the document, by a formatter.
    const inside = foldedB(0);
    inside.dispatch({ changes: { from: DOC.indexOf('b text'), insert: 'new ' } });
    assert.deepEqual(folded(inside), []);
    // Written at the very end of what is hidden.
    const atEnd = foldedB(0);
    atEnd.dispatch({ changes: { from: AFTER_B, insert: '.' } });
    assert.deepEqual(folded(atEnd), []);
  });

  it('follows the document when what changes is somewhere else', () => {
    const view = foldedB(0);
    view.dispatch({ changes: { from: 0, insert: 'Intro.\n\n' } });
    assert.deepEqual(folded(view), ['## B']);
    view.dispatch({ changes: { from: view.text.indexOf('c text'), insert: 'the ' } });
    assert.deepEqual(folded(view), ['## B']);
    const [range] = foldsOf(view.state);
    assert.equal(view.state.doc.sliceString(range!.from, range!.to), '\n\nb text\nmore b');
  });
});
