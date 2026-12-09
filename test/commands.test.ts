import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EditorState } from '@codemirror/state';
import type { Command } from '@codemirror/view';
import {
  indentListItem,
  insertBlock,
  insertCodeBlock,
  leadOf,
  insertLink,
  insertLinkTo,
  insertText,
  outdentListItem,
  setHeading,
  toggleBlockquote,
  toggleBold,
  toggleBulletList,
  toggleInlineCode,
  toggleItalic,
  toggleNumberedList,
  toggleStrikethrough,
  toggleTaskList,
} from '../src/webview/commands';
import { FakeView, stateOf, viewOf } from './support/preview';

/** Runs a command on `doc`; `|` marks the cursor, or the two ends of the selection. */
function run(command: Command, marked: string): string {
  const first = marked.indexOf('|');
  const second = marked.indexOf('|', first + 1);
  const doc = marked.replace(/\|/g, '');
  const view = viewOf(doc, second < 0 ? first : [first, second - 1]);
  assert.equal(command(view.asView), true);
  const { from, to } = view.state.selection.main;
  const text = view.text;
  return from === to ? `${text.slice(0, from)}|${text.slice(from)}` : `${text.slice(0, from)}|${text.slice(from, to)}|${text.slice(to)}`;
}

describe('formatting commands', () => {
  it('wraps the selection and keeps it selected', () => {
    assert.equal(run(toggleBold, 'a |word| b'), 'a **|word|** b');
    assert.equal(run(toggleItalic, 'a |word| b'), 'a *|word|* b');
    assert.equal(run(toggleStrikethrough, 'a |word| b'), 'a ~~|word|~~ b');
    assert.equal(run(toggleInlineCode, 'a |word| b'), 'a `|word|` b');
  });

  it('keeps the white space at the ends of the selection outside the marks', () => {
    assert.equal(run(toggleBold, 'a| word |b'), 'a **|word|** b');
  });

  it('removes the marks when the selection or the cursor is already inside them', () => {
    assert.equal(run(toggleBold, 'a **|word|** b'), 'a |word| b');
    assert.equal(run(toggleBold, 'a **wo|rd** b'), 'a wo|rd b');
    assert.equal(run(toggleItalic, 'a *wo|rd* b'), 'a wo|rd b');
    assert.equal(run(toggleInlineCode, 'a `wo|rd` b'), 'a wo|rd b');
  });

  it('opens an empty pair at the cursor and takes it back when repeated', () => {
    assert.equal(run(toggleBold, 'a | b'), 'a **|** b');
    assert.equal(run(toggleBold, 'a **|** b'), 'a | b');
    assert.equal(run(toggleItalic, 'x*|*y'), 'x|y');
  });

  it('does not take italic marks out of the middle of bold ones', () => {
    assert.equal(run(toggleItalic, 'a **|** b'), 'a ***|*** b');
  });

  it('writes a link around the selection, or an empty one', () => {
    assert.equal(run(insertLink, 'see |docs| now'), 'see [docs](|) now');
    assert.equal(run(insertLink, 'see | now'), 'see [|]() now');
  });

  it('sets, changes and removes the heading level of the selected lines', () => {
    assert.equal(run(setHeading(2), 'ti|tle'), '## ti|tle');
    assert.equal(run(setHeading(1), '### ti|tle'), '# ti|tle');
    assert.equal(run(setHeading(0), '## ti|tle'), 'ti|tle');
    assert.equal(run(setHeading(3), '|one\ntwo|'), '### |one\n### two|');
  });

  it('turns lines into list items and back', () => {
    assert.equal(run(toggleBulletList, '|one\ntwo|'), '- |one\n- two|');
    assert.equal(run(toggleBulletList, '- |one\n- two|'), '|one\ntwo|');
    assert.equal(run(toggleNumberedList, '|one\ntwo|'), '1. |one\n2. two|');
    assert.equal(run(toggleTaskList, 'o|ne'), '- [ ] o|ne');
    assert.equal(run(toggleTaskList, '- [x] o|ne'), 'o|ne');
  });

  it('changes the kind of an existing list, keeping indentation and check marks', () => {
    assert.equal(run(toggleNumberedList, '  - |one\n  - two|'), '  1. |one\n  2. two|');
    assert.equal(run(toggleBulletList, '1. o|ne'), '- o|ne');
    assert.equal(run(toggleTaskList, '- o|ne'), '- [ ] o|ne');
    assert.equal(run(toggleBulletList, '- [x] o|ne'), '- o|ne');
  });

  it('quotes and unquotes the selected lines', () => {
    assert.equal(run(toggleBlockquote, '|one\ntwo|'), '> |one\n> two|');
    assert.equal(run(toggleBlockquote, '> |one\n> two|'), '|one\ntwo|');
  });

  it('puts the selected lines in a code block, with the cursor where the language goes', () => {
    assert.equal(run(insertCodeBlock, 'a\n|b\nc|\nd'), 'a\n```|\nb\nc\n```\nd');
    assert.equal(run(insertCodeBlock, '|'), '```|\n\n```');
  });

  it('leaves a read-only editor untouched', () => {
    const view = new FakeView(stateOf('- text', 3, [EditorState.readOnly.of(true)]));
    for (const command of [toggleBold, insertLink, setHeading(1), toggleBulletList, toggleBlockquote, insertCodeBlock, indentListItem]) {
      assert.equal(command(view.asView), false);
    }
    assert.equal(view.text, '- text');
  });
});

describe('list nesting', () => {
  it('nests an item under the one above, aligned with its text', () => {
    assert.equal(run(indentListItem, '- one\n- t|wo'), '- one\n  - t|wo');
    assert.equal(run(indentListItem, '1. one\n2. t|wo'), '1. one\n   2. t|wo');
    assert.equal(run(indentListItem, '10. one\n11. t|wo'), '10. one\n    11. t|wo');
  });

  it('moves the lines that belong to the item along with it', () => {
    assert.equal(run(indentListItem, '- one\n- t|wo\n  more\n  - child'), '- one\n  - t|wo\n    more\n    - child');
  });

  it('leaves the first item of a list where it is', () => {
    assert.equal(run(indentListItem, '- o|ne\n- two'), '- o|ne\n- two');
  });

  it('moves a nested item back to the level of its parent', () => {
    assert.equal(run(outdentListItem, '- one\n  - t|wo\n    - child'), '- one\n- t|wo\n  - child');
    assert.equal(run(outdentListItem, '- o|ne'), '- o|ne');
  });

  it('does nothing outside a list, so the key keeps its usual meaning', () => {
    const view = viewOf('plain text', 3);
    assert.equal(indentListItem(view.asView), false);
    assert.equal(outdentListItem(view.asView), false);
  });
});

describe('inserting blocks', () => {
  const TABLE = '| a | b |\n| --- | --- |\n|  |  |';

  /** Inserts `block` where "@" is in `marked`: the bar is a character of the tables. */
  function insert(
    marked: string,
    block: string,
    cursor: 'firstLineEnd' | 'firstContentLine' | 'after',
    nested = true,
  ): { text: string; start: number; anchor: number } {
    const mark = marked.includes('@') ? '@' : '|';
    const at = marked.indexOf(mark);
    const view = viewOf(marked.replace(mark, ''), at);
    const start = insertBlock(view.asView, block, cursor, nested);
    return { text: view.text, start, anchor: view.state.selection.main.anchor };
  }

  it('fills an empty document', () => {
    const { text, start } = insert('|', TABLE, 'after');
    assert.equal(text, `${TABLE}\n`);
    assert.equal(start, 0);
  });

  it('separates the block from the text around it with empty lines', () => {
    const { text, start } = insert('before|\nafter', '```mermaid\ngraph TD\n```', 'firstContentLine');
    assert.equal(text, 'before\n\n```mermaid\ngraph TD\n```\n\nafter');
    assert.equal(text.slice(start, start + 10), '```mermaid');
  });

  it('uses the empty line the cursor is on', () => {
    const { text } = insert('before\n\n|\n\nafter', TABLE, 'after');
    assert.equal(text, `before\n\n${TABLE}\n\nafter`);
  });

  it('puts the cursor on the first line inside a diagram block', () => {
    const { text, anchor } = insert('|', '```mermaid\ngraph TD\n```', 'firstContentLine');
    assert.equal(text.slice(anchor, anchor + 8), 'graph TD');
  });

  it('puts the cursor at the end of the first line, where the language of a block of code is written', () => {
    const { text, anchor } = insert('before\n\n@', '```\n\n```', 'firstLineEnd');
    assert.equal(text, 'before\n\n```\n\n```\n');
    assert.equal(anchor, 11);
  });

  it('writes a block in the quote the cursor is in, with the mark of the quote on every line', () => {
    const { text, start, anchor } = insert('> @', TABLE, 'after');
    assert.equal(text, '> | a | b |\n> | --- | --- |\n> |  |  |');
    assert.equal(start, 0, 'the line the block starts on');
    assert.equal(anchor, text.length);
    // Next to text of the same quote, an empty line of the quote comes between them.
    const between = insert('> before\n> @\n> after', TABLE, 'after');
    assert.equal(between.text, '> before\n>\n> | a | b |\n> | --- | --- |\n> |  |  |\n>\n> after');
    assert.equal(between.text.slice(between.start, between.start + 11), '> | a | b |');
    assert.equal(insert('> before\n>\n> @\n>\n> after', TABLE, 'after').text, '> before\n>\n> | a | b |\n> | --- | --- |\n> |  |  |\n>\n> after', 'unless one is there already');
    // The cursor on the first line inside the block, or on a new line of the quote below it.
    const formula = insert('> @', '$$\n\n$$', 'firstContentLine');
    assert.equal(formula.text, '> $$\n> \n> $$');
    assert.equal(formula.anchor, 7);
    const rule = insert('> @', '---\n', 'after');
    assert.equal(rule.text, '> ---\n> ');
    assert.equal(rule.anchor, rule.text.length);
    assert.equal(insert('> > @', '---\n', 'after').text, '> > ---\n> > ', 'a quote inside a quote');
  });

  it('writes a block below the line of the marker of a list item, out of the list', () => {
    // A block that starts on the line of a marker is not drawn, and one below a marker left alone ends at its first empty line.
    const table = insert('- @', TABLE, 'after');
    assert.equal(table.text, `- \n\n${TABLE}\n`);
    assert.equal(table.start, 4, 'the line the block starts on');
    assert.equal(insert('- [ ] @', '$$\n\n$$', 'firstContentLine').text, '- [ ] \n\n$$\n\n$$\n');
    assert.equal(insert('> - @', '---\n', 'after').text, '> - \n\n---\n\n');
    // A quote in an item starts on the line of the marker: the block is written in the quote.
    assert.equal(insert('- > @', '---\n', 'after').text, '- > ---\n  > ');
  });

  it('tells what a line that holds nothing else is set in by', () => {
    const lead = (doc: string): unknown => {
      const view = viewOf(doc, doc.length);
      return leadOf(view.state, view.state.doc.lineAt(doc.length));
    };
    assert.deepEqual(lead('> '), { text: '> ', next: '> ', item: false });
    assert.deepEqual(lead('>'), { text: '>', next: '>', item: false });
    assert.deepEqual(lead('  - '), { text: '  - ', next: '    ', item: true });
    assert.deepEqual(lead('10. '), { text: '10. ', next: '    ', item: true });
    assert.deepEqual(lead('- [ ] '), { text: '- [ ] ', next: '  ', item: true }, 'the box of a task sets nothing in');
    assert.deepEqual(lead('> - '), { text: '> - ', next: '>   ', item: true });
    assert.deepEqual(lead('- > '), { text: '- > ', next: '  > ', item: false });
    assert.deepEqual(lead('- item\n\n  '), { text: '  ', next: '  ', item: false }, 'white space that reaches the text of the item above');
    for (const other of ['', 'text', '- text', '> text', '  ', 'text\n\n  ', '- item\n\n ']) assert.equal(lead(other), null, JSON.stringify(other));
  });

  it('writes a block in the list item an empty line is set in for, and at the start of the line otherwise', () => {
    assert.equal(insert('- item\n\n  @', TABLE, 'after').text, '- item\n\n  | a | b |\n  | --- | --- |\n  |  |  |');
    assert.equal(insert('- item\n  @', TABLE, 'after').text, '- item\n\n  | a | b |\n  | --- | --- |\n  |  |  |', 'an empty line comes between the text and the block');
    assert.equal(insert('- item\n  - nested\n\n    @', '```\n\n```', 'firstLineEnd').text, '- item\n  - nested\n\n    ```\n    \n    ```');
    // White space that sets the line in no item is not kept: four columns of it would make code of the block.
    assert.equal(insert('text\n\n    @', TABLE, 'after').text, `text\n\n${TABLE}\n`);
    assert.equal(insert('- item\n\n @', TABLE, 'after').text, `- item\n\n${TABLE}\n`, 'one column does not reach the text of the item');
    assert.equal(insert('> - item\n\n    @', TABLE, 'after').text, `> - item\n\n${TABLE}\n`, 'nor does white space go on with a quote');
  });

  it('writes a block at the start of the line when told to, whatever the line is in', () => {
    assert.equal(insert('> @', 'block', 'after', false).text, '> \n\nblock\n');
  });
});

describe('writing a link to a document', () => {
  const link = (marked: string, target = 'docs/guide.md#part', text = 'The Guide'): string => run((view) => insertLinkTo(view, target, text), marked);

  it('shows the given text when nothing is selected', () => {
    assert.equal(link('see | now'), 'see [The Guide](docs/guide.md#part)| now');
    assert.equal(link('|'), '[The Guide](docs/guide.md#part)|');
  });

  it('turns the selected words into the text of the link, as they are', () => {
    assert.equal(link('see |the **full** guide| now'), 'see [the **full** guide](docs/guide.md#part)| now');
  });

  it('writes a target with spaces so that Markdown reads it whole', () => {
    assert.equal(link('|', 'my notes/a b.md', 'A [draft]'), '[A \\[draft\\]](<my notes/a b.md>)|');
    assert.equal(link('|here|', 'my notes/a b.md'), '[here](<my notes/a b.md>)|');
  });

  it('keeps a selection that cannot be the text of a link, and writes after it', () => {
    assert.equal(link('|one\ntwo| end'), 'one\ntwo[The Guide](docs/guide.md#part)| end');
    assert.equal(link('a|   |b'), 'a   [The Guide](docs/guide.md#part)|b');
  });

  it('does nothing to a document that cannot be changed', () => {
    const view = new FakeView(stateOf('text', 0, [EditorState.readOnly.of(true)]));
    assert.equal(insertLinkTo(view.asView, 'a.md', 'A'), false);
    assert.equal(insertText(view.asView, 'x'), false);
    assert.equal(view.text, 'text');
  });
});

describe('writing text at the cursor', () => {
  const drop = (marked: string, text = '[b](b.md)'): string => run((view) => insertText(view, text), marked);

  it('puts it at the cursor, which ends up after it', () => {
    assert.equal(drop('see | now', '![a](a.png)'), 'see ![a](a.png)| now');
    assert.equal(drop('|'), '[b](b.md)|');
    assert.equal(drop('line\n|\nline'), 'line\n[b](b.md)|\nline');
  });

  it('keeps it apart from the word it would touch', () => {
    assert.equal(drop('|word'), '[b](b.md)| word');
    assert.equal(drop('word|'), 'word [b](b.md)|');
    assert.equal(drop('wo|rd'), 'wo [b](b.md)| rd');
    assert.equal(drop('## Title|'), '## Title [b](b.md)|');
    assert.equal(drop('a |[link](x.md)'), 'a [b](b.md)| [link](x.md)');
    assert.equal(drop('end.|'), 'end. [b](b.md)|');
  });

  it('adds no space next to punctuation that expects none', () => {
    assert.equal(drop('see |.'), 'see [b](b.md)|.');
    assert.equal(drop('(|)'), '([b](b.md)|)');
    assert.equal(drop('see "|" there'), 'see "[b](b.md)|" there');
    assert.equal(drop('a |, b'), 'a [b](b.md)|, b');
  });

  it('keeps what is selected and writes after it', () => {
    assert.equal(drop('see |this| now'), 'see this [b](b.md)| now');
  });
});
