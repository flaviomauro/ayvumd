import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { insertBracket } from '@codemirror/autocomplete';
import { EditorSelection, EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import type { AutoCloseMode, AutoSurroundMode } from '../src/shared/protocol';
import { WEBVIEW_STRINGS } from '../src/shared/strings';
import { addsCursor, followsLink, linkKey, surround, typingExtensions, type TypingSettings } from '../src/webview/typing';
import { FakeView, stateOf } from './support/preview';

const defaults: TypingSettings = { autoClose: 'languageDefined', autoSurround: 'languageDefined', cursorModifier: 'alt' };

interface Typed {
  text: string;
  ranges: [number, number][];
}

/** Types one character over the given selections; null when the typing is left to the editor. */
function typeOver(doc: string, ranges: [number, number][], character: string, mode: AutoSurroundMode = 'languageDefined'): Typed | null {
  const view = new FakeView(stateOf(doc, 0, [EditorState.allowMultipleSelections.of(true)]));
  view.dispatch({ selection: EditorSelection.create(ranges.map(([anchor, head]) => EditorSelection.range(anchor, head))) });
  const change = surround(view.state, character, mode);
  if (!change) return null;
  view.dispatch(change);
  return { text: view.text, ranges: view.state.selection.ranges.map((range) => [range.anchor, range.head]) };
}

describe('a mark typed over a selection', () => {
  it('goes around the selection, which stays selected', () => {
    assert.deepEqual(typeOver('some words', [[5, 10]], '*'), { text: 'some *words*', ranges: [[6, 11]] });
    assert.deepEqual(typeOver('some words', [[10, 5]], '_'), { text: 'some _words_', ranges: [[11, 6]] });
  });

  it('is any of the pairs VS Code has for Markdown', () => {
    const pairs: [string, string][] = [
      ['(', ')'],
      ['[', ']'],
      ['{', '}'],
      ['<', '>'],
      ['`', '`'],
      ['_', '_'],
      ['*', '*'],
      ["'", "'"],
      ['"', '"'],
      ['~', '~'],
      ['$', '$'],
    ];
    for (const [open, close] of pairs) {
      assert.equal(typeOver('a word', [[2, 6]], open)?.text, `a ${open}word${close}`, open);
    }
  });

  it('goes around every selection when there are several', () => {
    assert.deepEqual(typeOver('one two', [[0, 3], [4, 7]], '_'), { text: '_one_ _two_', ranges: [[1, 4], [7, 10]] });
  });

  it('is left to the editor when it is not such a mark, or when a cursor has nothing selected', () => {
    assert.equal(typeOver('some words', [[5, 10]], 'a'), null);
    assert.equal(typeOver('some words', [[5, 10]], ')'), null);
    assert.equal(typeOver('some words', [[5, 5]], '*'), null);
    assert.equal(typeOver('some words', [[0, 4], [7, 7]], '*'), null);
  });

  it('follows the setting of VS Code for what goes around a selection', () => {
    // Never: every mark is only a character, which takes the place of the selection.
    assert.equal(typeOver('some words', [[5, 10]], '*', 'never'), null);
    assert.deepEqual(typeOver('some words', [[5, 10]], '(', 'never'), { text: 'some (', ranges: [[6, 6]] });
    // Quotes only.
    assert.equal(typeOver('some words', [[5, 10]], '"', 'quotes')?.text, 'some "words"');
    assert.equal(typeOver('some words', [[5, 10]], '`', 'quotes')?.text, 'some `words`');
    assert.equal(typeOver('some words', [[5, 10]], '*', 'quotes'), null);
    assert.equal(typeOver('some words', [[5, 10]], '[', 'quotes')?.text, 'some [');
    // Everything but quotes.
    assert.equal(typeOver('some words', [[5, 10]], '[', 'brackets')?.text, 'some [words]');
    assert.equal(typeOver('some words', [[5, 10]], '*', 'brackets')?.text, 'some *words*');
    assert.equal(typeOver('some words', [[5, 10]], '"', 'brackets'), null);
  });

  it('changes nothing in a document that cannot be changed', () => {
    const state = stateOf('some words', [5, 10], [EditorState.readOnly.of(true)]);
    assert.equal(surround(state, '*', 'languageDefined'), null);
  });
});

/** Types a bracket at a cursor: the text and the cursor afterwards, or null when nothing special happens. */
function typeBracket(doc: string, at: number, character: string, autoClose: AutoCloseMode = 'languageDefined'): string | null {
  const state = stateOf(doc, at, typingExtensions({ ...defaults, autoClose }));
  const transaction = insertBracket(state, character);
  return transaction ? `${transaction.state.doc.toString()} @${transaction.state.selection.main.head}` : null;
}

describe('a bracket typed at a cursor', () => {
  it('closes itself, for the brackets VS Code closes in Markdown', () => {
    assert.equal(typeBracket('', 0, '('), '() @1');
    assert.equal(typeBracket('', 0, '['), '[] @1');
    assert.equal(typeBracket('', 0, '{'), '{} @1');
    assert.equal(typeBracket('', 0, '<'), '<> @1');
    assert.equal(typeBracket('call me', 4, '('), 'call() me @5');
  });

  it('does not close what Markdown writes one at a time', () => {
    for (const character of ['"', "'", '`', '*', '_', '~']) assert.equal(typeBracket('', 0, character), null, character);
  });

  it('has the same pairs inside a block of code in another language', () => {
    const code = '```js\n\n```';
    assert.equal(typeBracket(code, 6, '<'), '```js\n<>\n``` @7');
    assert.equal(typeBracket(code, 6, '"'), null);
  });

  it('closes before white space and before what follows a closing bracket, not before a word', () => {
    assert.equal(typeBracket('word', 0, '('), null);
    assert.equal(typeBracket(' word', 0, '('), '() word @1');
    assert.equal(typeBracket('a )', 2, '['), 'a []) @3');
    assert.equal(typeBracket('a.', 1, '('), 'a(). @2');
  });

  it('closes only before white space when the setting says so', () => {
    assert.equal(typeBracket('a )', 2, '[', 'beforeWhitespace'), null);
    assert.equal(typeBracket('a  b', 2, '(', 'beforeWhitespace'), 'a () b @3');
    assert.equal(typeBracket('', 0, '(', 'beforeWhitespace'), '() @1');
    assert.equal(typeBracket('a )', 2, '[', 'always'), 'a []) @3');
  });

  it('is stepped over when the closing bracket is typed after it closed itself', () => {
    const view = new FakeView(stateOf('', 0, typingExtensions(defaults)));
    view.dispatch(insertBracket(view.state, '(')!);
    assert.equal(view.text, '()');
    const over = insertBracket(view.state, ')');
    assert.ok(over, 'typing the closing bracket is handled');
    assert.equal(over.state.doc.toString(), '()');
    assert.equal(over.state.selection.main.head, 2);
  });

  it('is only a character when the setting turns closing off', () => {
    // What handles typed text: the language has its own for HTML tags, then the mark around a
    // selection, then the closing of brackets when it is on.
    const before = stateOf('', 0).facet(EditorView.inputHandler).length;
    const handlers = (autoClose: AutoCloseMode): number => stateOf('', 0, typingExtensions({ ...defaults, autoClose })).facet(EditorView.inputHandler).length;
    assert.equal(handlers('never'), before + 1);
    for (const mode of ['always', 'languageDefined', 'beforeWhitespace'] as const) assert.equal(handlers(mode), before + 2, mode);
  });
});

describe('several cursors', () => {
  it('are allowed in the editor', () => {
    const state = stateOf('one two', 0, typingExtensions(defaults));
    assert.equal(state.facet(EditorState.allowMultipleSelections), true);
    const next = state.update({ selection: EditorSelection.create([EditorSelection.cursor(0), EditorSelection.cursor(4)]) }).state;
    assert.equal(next.selection.ranges.length, 2);
    assert.equal(next.update(next.replaceSelection('x')).state.doc.toString(), 'xone xtwo');
  });

  const click = (keys: Partial<Record<'altKey' | 'metaKey' | 'ctrlKey' | 'shiftKey', boolean>>) => ({
    altKey: false,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    ...keys,
  });

  it('are added by a click with Alt, as VS Code does unless told otherwise', () => {
    assert.equal(addsCursor(click({ altKey: true }), 'alt', true), true);
    assert.equal(addsCursor(click({ altKey: true }), 'alt', false), true);
    assert.equal(addsCursor(click({}), 'alt', true), false);
    assert.equal(addsCursor(click({ metaKey: true }), 'alt', true), false);
    assert.equal(addsCursor(click({ ctrlKey: true }), 'alt', false), false);
    // With Shift as well the drag selects a rectangle.
    assert.equal(addsCursor(click({ altKey: true, shiftKey: true }), 'alt', true), false);
  });

  it('are added by a click with Cmd or Ctrl when the setting of VS Code says so', () => {
    assert.equal(addsCursor(click({ metaKey: true }), 'ctrlCmd', true), true);
    assert.equal(addsCursor(click({ ctrlKey: true }), 'ctrlCmd', true), false);
    assert.equal(addsCursor(click({ ctrlKey: true }), 'ctrlCmd', false), true);
    assert.equal(addsCursor(click({ metaKey: true }), 'ctrlCmd', false), false);
    assert.equal(addsCursor(click({ altKey: true }), 'ctrlCmd', true), false);
  });

  it('leave the other key to follow a link', () => {
    assert.equal(followsLink(click({ metaKey: true }), 'alt', true), true);
    assert.equal(followsLink(click({ ctrlKey: true }), 'alt', false), true);
    assert.equal(followsLink(click({ altKey: true }), 'alt', true), false);
    assert.equal(followsLink(click({ altKey: true }), 'ctrlCmd', true), true);
    assert.equal(followsLink(click({ altKey: true }), 'ctrlCmd', false), true);
    assert.equal(followsLink(click({ metaKey: true }), 'ctrlCmd', true), false);
    assert.equal(followsLink(click({ ctrlKey: true }), 'ctrlCmd', false), false);
    for (const modifier of ['alt', 'ctrlCmd'] as const) {
      for (const mac of [true, false]) {
        for (const keys of [{ altKey: true }, { metaKey: true }, { ctrlKey: true }]) {
          const both = addsCursor(click(keys), modifier, mac) && followsLink(click(keys), modifier, mac);
          assert.equal(both, false, `${modifier} ${mac} ${JSON.stringify(keys)}`);
        }
      }
    }
  });

  it('name the key that follows a link with a text the editor has', () => {
    assert.equal(linkKey('alt', true), 'key.cmd');
    assert.equal(linkKey('alt', false), 'key.ctrl');
    assert.equal(linkKey('ctrlCmd', true), 'key.option');
    assert.equal(linkKey('ctrlCmd', false), 'key.alt');
    for (const key of ['key.cmd', 'key.ctrl', 'key.option', 'key.alt']) assert.ok(key in WEBVIEW_STRINGS, key);
  });
});
