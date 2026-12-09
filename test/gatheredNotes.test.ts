import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { syntaxTree } from '@codemirror/language';
import { Compartment, type EditorState } from '@codemirror/state';
import { readingMode } from '../src/webview/environment';
import type { HtmlPart } from '../src/webview/htmlSubset';
import { footnoteField, scanFootnotes } from '../src/webview/livePreview/footnotes';
import { gatheredField } from '../src/webview/livePreview/gathered';
import { referenceField, scanReferences } from '../src/webview/livePreview/references';
import { gatheredNotes, MAX_NOTE_DEPTH, noteAt, noteLines, noteParts } from '../src/webview/noteParts';
import { changed, items, stateOf } from './support/preview';

/** The notes that go to the end of `doc`, each with the text it is written as. */
function gathered(doc: string): { number: number; label: string; text: string }[] {
  const state = stateOf(doc);
  return gatheredNotes(syntaxTree(state), (from, to) => state.sliceDoc(from, to), scanFootnotes(doc.split('\n'))).map((note) => ({
    number: note.number,
    label: note.label,
    text: doc.slice(note.from, note.to),
  }));
}

/** The lines of `doc` that are not shown where they are written, as they are written: a stretch for each note, in the order of the document. */
function hidden(doc: string): string[] {
  const state = stateOf(doc);
  const notes = gatheredNotes(syntaxTree(state), (from, to) => state.sliceDoc(from, to), scanFootnotes(doc.split('\n')));
  return noteLines(state.doc, notes).map(({ from, to }) => doc.slice(from, to));
}

/** What the first note written in `doc` holds. */
function parts(doc: string): HtmlPart[] {
  const state = stateOf(doc);
  const lines = doc.split('\n');
  const written = /\[\^[^\]\n]*\]:/.exec(doc);
  assert.ok(written, 'a note is written');
  const note = noteAt(syntaxTree(state), written.index);
  assert.ok(note, 'and it is read as one');
  return noteParts(note, doc, scanReferences(lines), scanFootnotes(lines));
}

const p = (...children: HtmlPart[]): HtmlPart => ({ tag: 'p', align: '', children });
const em = (text: string): HtmlPart => ({ tag: 'em', children: [text] });

/** A state in which the document is read (or, with `reading` false, edited), with its notes gathered. */
function reading(doc: string, on = true): EditorState {
  return stateOf(doc, 0, [referenceField, footnoteField, readingMode.of(on), gatheredField]);
}

/** What the field hides of the document, as it is written, and where the block of the notes stands. */
function shownBy(state: EditorState): { hidden: string[]; block: number[] } {
  const all = items(state.field(gatheredField).decorations);
  return {
    hidden: all.filter((item) => item.to > item.from).map((item) => state.sliceDoc(item.from, item.to)),
    block: all.filter((item) => item.to === item.from).map((item) => item.from),
  };
}

describe('the notes that go to the end of a document that is read', () => {
  it('are those the text refers to, in the order of their numbers', () => {
    const doc = 'First[^b] and second[^a], and first again[^b].\n\n[^a]: Note A.\n\n[^b]: Note B.\n';
    assert.deepEqual(gathered(doc), [
      { number: 1, label: 'b', text: '[^b]: Note B.' },
      { number: 2, label: 'a', text: '[^a]: Note A.' },
    ]);
    // Wherever they are written: before the text, in a quote, in an item of a list.
    const apart = '[^c]: First of all.\n\nx[^a] y[^b] z[^c]\n\n> [^a]: In a quote.\n\n- one\n- [^b]: In an item.\n';
    assert.deepEqual(gathered(apart), [
      { number: 1, label: 'a', text: '[^a]: In a quote.' },
      { number: 2, label: 'b', text: '[^b]: In an item.' },
      { number: 3, label: 'c', text: '[^c]: First of all.' },
    ]);
  });

  it('are not the ones nothing refers to, nor a second note of a label', () => {
    const doc = 'Text[^a].\n\n[^u]: Unused.\n\n[^A]: The note.\n\n[^a]: A second one.\n';
    assert.deepEqual(gathered(doc), [{ number: 1, label: 'a', text: '[^A]: The note.' }]);
    assert.deepEqual(gathered('[^u]: Unused.\n\nNo reference at all.\n'), []);
    assert.deepEqual(gathered('A reference[^x] to nothing.\n'), []);
    assert.deepEqual(gathered(''), []);
  });

  it('take all their lines with them: the paragraphs and the blocks a note goes on with', () => {
    const doc = 'x[^1]\n\n[^1]: First\nline two.\n\n    Second paragraph.\n\n    - a list\n\nAfter the note.\n';
    assert.deepEqual(gathered(doc), [{ number: 1, label: '1', text: '[^1]: First\nline two.\n\n    Second paragraph.\n\n    - a list' }]);
  });
});

describe('the lines of a note that are not shown where it is written', () => {
  it('are its lines, whole, and the empty line after them when one came before', () => {
    const doc = 'x[^1] y[^2]\n\n[^1]: One.\n\n[^2]: Two,\n    on two lines.\n\nThe end.\n';
    assert.deepEqual(hidden(doc), ['[^1]: One.\n', '[^2]: Two,\n    on two lines.\n']);
    // Right below other text there is one empty line where the note was: it stays.
    assert.deepEqual(hidden('x[^1]\n[^1]: Right below.\n\nThe end.\n'), ['[^1]: Right below.']);
    // At the start and at the end of the document.
    assert.deepEqual(hidden('[^1]: First of all.\n\nx[^1]\n'), ['[^1]: First of all.\n']);
    assert.deepEqual(hidden('x[^1]\n\n[^1]: Last of all.'), ['[^1]: Last of all.']);
    assert.deepEqual(hidden('x[^1]\n\n[^1]: Last of all.\n'), ['[^1]: Last of all.\n']);
    assert.deepEqual(hidden('No note at all.\n'), []);
  });

  it('leave one empty line, and not two, where notes written one below the other were', () => {
    // The empty line before the first stays, and the one after the last goes with it.
    assert.deepEqual(hidden('x[^1] y[^2]\n\n[^1]: One.\n[^2]: Two.\n\nAfter.\n'), ['[^1]: One.', '[^2]: Two.\n']);
    assert.deepEqual(hidden('x[^1] y[^2] z[^3]\n\n[^1]: One.\n[^2]: Two.\n[^3]: Three.\n\nAfter.\n'), ['[^1]: One.', '[^2]: Two.', '[^3]: Three.\n']);
    // In whatever order the text refers to them.
    assert.deepEqual(hidden('x[^2] y[^1]\n\n[^1]: One.\n[^2]: Two.\n\nAfter.\n'), ['[^1]: One.', '[^2]: Two.\n']);
    // Right below the text, the empty line after them is the only one there is: it stays.
    assert.deepEqual(hidden('x[^1] y[^2]\n[^1]: One.\n[^2]: Two.\n\nAfter.\n'), ['[^1]: One.', '[^2]: Two.']);
    // A note nothing refers to stays between them: each of the others is then by itself.
    assert.deepEqual(hidden('x[^1] y[^2]\n\n[^1]: One.\n[^u]: Unused.\n[^2]: Two.\n\nAfter.\n'), ['[^1]: One.', '[^2]: Two.']);
    // Below a note that took the empty line after it, the next one has the same gap above.
    assert.deepEqual(hidden('x[^1] y[^2]\n\n[^1]: One.\n\n[^2]: Two.\n\n\nAfter.\n'), ['[^1]: One.\n', '[^2]: Two.\n']);
  });

  it('are whole lines also where the note is in a quote or in an item of a list', () => {
    const quoted = 'x[^1]\n\n> Quoted.\n>\n> [^1]: In a quote,\n> on two lines.\n>\n> More.\n';
    assert.deepEqual(hidden(quoted), ['> [^1]: In a quote,\n> on two lines.\n>']);
    // Right below the text of the quote, the empty line of the quote after the note stays.
    assert.deepEqual(hidden('x[^1]\n\n> Quoted.\n> [^1]: Right below, in a quote.\n>\n> More.\n'), ['> [^1]: Right below, in a quote.']);
    assert.deepEqual(hidden('x[^1]\n\n> [^1]: Alone in a quote.\n\nAfter.\n'), ['> [^1]: Alone in a quote.\n']);
    assert.deepEqual(hidden('x[^1]\n\n- one\n- [^1]: In an item.\n- three\n'), ['- [^1]: In an item.']);
    assert.deepEqual(hidden('x[^1]\n\n- one\n\n  [^1]: In an item.\n\n- two\n'), ['  [^1]: In an item.\n']);
  });
});

describe('what a note holds, for a page to show it', () => {
  it('is a paragraph with what is written in it', () => {
    assert.deepEqual(parts('x[^1]\n\n[^1]: Plain text.'), [p('Plain text.')]);
    assert.deepEqual(parts('x[^1]\n\n[^1]: With *style* and `code`.'), [p('With ', em('style'), ' and ', { tag: 'code', children: ['code'] }, '.')]);
    assert.deepEqual(parts('x[^1]\n\n[^1]: A [link](https://example.com).'), [p('A ', { tag: 'a', href: 'https://example.com', children: ['link'] }, '.')]);
    // A link by reference takes the address the document defines, and a note may refer to another.
    assert.deepEqual(parts('x[^1] y[^2]\n\n[^1]: See [there][r] and[^2].\n\n[^2]: Two.\n\n[r]: https://example.org'), [
      p('See ', { tag: 'a', href: 'https://example.org', children: ['there'] }, ' and', { tag: 'note', number: 2, href: '#^fn:2', title: 'Two.' }, '.'),
    ]);
    // A label alone on its line: the text below it, or none.
    assert.deepEqual(parts('x[^1]\n\n[^1]:\n    Starts below.'), [p('Starts below.')]);
    assert.deepEqual(parts('x[^1]\n\n[^1]:'), []);
  });

  it('is every paragraph and block the note goes on with', () => {
    const doc = 'x[^1]\n\n[^1]: First *paragraph*.\n\n    Second paragraph.\n\n    - a list\n    - of *two*\n\n    ```js\n    const x = 1;\n      indented();\n    ```\n\nAfter the note.';
    assert.deepEqual(parts(doc), [
      p('First ', em('paragraph'), '.'),
      p('Second paragraph.'),
      { tag: 'ul', items: [['a list'], ['of ', em('two')]] },
      { tag: 'pre', children: ['const x = 1;\n  indented();'] },
    ]);
  });

  it('has lists of lines and of paragraphs, numbered from where they start, and tasks with their boxes', () => {
    assert.deepEqual(parts('x[^1]\n\n[^1]: Steps:\n\n    3. three\n    4. four\n'), [p('Steps:'), { tag: 'ol', start: 3, items: [['three'], ['four']] }]);
    assert.deepEqual(parts('x[^1]\n\n[^1]: Loose:\n\n    - one\n\n    - two\n'), [p('Loose:'), { tag: 'ul', items: [[p('one')], [p('two')]] }]);
    assert.deepEqual(parts('x[^1]\n\n[^1]: Tasks:\n\n    - [ ] open\n    - [x] done\n'), [
      p('Tasks:'),
      { tag: 'ul', items: [[`${String.fromCodePoint(0x2610)} `, 'open'], [`${String.fromCodePoint(0x2611)} `, 'done']] },
    ]);
    assert.deepEqual(parts('x[^1]\n\n[^1]: Nested:\n\n    - one\n      - inside\n'), [p('Nested:'), { tag: 'ul', items: [['one', { tag: 'ul', items: [['inside']] }]] }]);
  });

  it('shows as it is written what is not drawn inside a note', () => {
    const table = parts('x[^1]\n\n[^1]: A table:\n\n    | a | b |\n    |---|---|\n    | 1 | 2 |\n');
    assert.deepEqual(table, [p('A table:'), { tag: 'pre', children: ['| a | b |\n|---|---|\n| 1 | 2 |'] }]);
    const html = parts('x[^1]\n\n[^1]: HTML:\n\n    <div onclick="x()">raw</div>\n');
    assert.deepEqual(html, [p('HTML:'), { tag: 'pre', children: ['<div onclick="x()">raw</div>'] }]);
    // A quote is a part of the note set apart, a heading a heading; a rule shows nothing.
    assert.deepEqual(parts('x[^1]\n\n[^1]: Says:\n\n    > quoted *text*\n\n    ## Sub\n\n    ---\n'), [
      p('Says:'),
      { tag: 'div', align: '', children: [p('quoted ', em('text'))] },
      { tag: 'h2', align: '', children: ['Sub'] },
    ]);
  });

  it('is read without the marks of the quote the note is in', () => {
    const quoted = 'x[^1]\n\n> [^1]: In a quote,\n> on *two* lines.\n>\n>     Second paragraph.\n';
    const read = parts(quoted);
    assert.equal(read.length, 2);
    assert.deepEqual(read[1], p('Second paragraph.'));
    const first = JSON.stringify(read[0]);
    assert.ok(first.includes('In a quote,') && first.includes('"two"'), first);
    assert.equal(first.includes('>'), false, 'no mark of the quote is text of the note');
  });

  it('follows blocks inside blocks only so far', () => {
    const levels = MAX_NOTE_DEPTH + 6;
    const lines = ['x[^1]', '', '[^1]: Deep:', ''];
    for (let level = 0; level < levels; level++) lines.push(`${' '.repeat(4 + 2 * level)}- level ${level}`);
    const read = parts(lines.join('\n'));
    const text = JSON.stringify(read);
    assert.ok(text.includes(`level ${MAX_NOTE_DEPTH - 2}`), 'the levels within the limit are items of lists');
    assert.ok(text.includes('"pre"'), 'what is deeper is shown as it is written');
    assert.ok(text.includes(`level ${levels - 1}`), 'and nothing of it is left out');
  });

  it('is found by where the note starts, and only there', () => {
    const doc = 'x[^1]\n\n[^1]: Note.\n\nText.';
    const state = stateOf(doc);
    assert.equal(noteAt(syntaxTree(state), doc.indexOf('[^1]:'))?.name, 'FootnoteDefinition');
    assert.equal(noteAt(syntaxTree(state), doc.indexOf('[^1]:') + 3), null);
    assert.equal(noteAt(syntaxTree(state), 0), null);
    assert.equal(noteAt(syntaxTree(state), doc.indexOf('Text.')), null);
  });
});

describe('a document that is read', () => {
  const DOC = 'First[^b] and second[^a].\n\n[^a]: Note A.\n\n[^b]: Note B,\n    on two lines.\n\nThe end.\n';

  it('shows its notes at its end and not where they are written', () => {
    const state = reading(DOC);
    assert.deepEqual(
      state.field(gatheredField).notes.map((note) => [note.number, note.label, note.source]),
      [
        [1, 'b', '[^b]: Note B,\n    on two lines.'],
        [2, 'a', '[^a]: Note A.'],
      ],
    );
    assert.deepEqual(shownBy(state), { hidden: ['[^a]: Note A.\n', '[^b]: Note B,\n    on two lines.\n'], block: [DOC.length] });
    // The cursor skips what is not shown.
    assert.deepEqual(
      items(state.field(gatheredField).atomic).map((item) => state.sliceDoc(item.from, item.to)),
      ['\n[^a]: Note A.\n\n', '\n[^b]: Note B,\n    on two lines.\n\n'],
    );
  });

  it('is left as it is written while it is edited', () => {
    const state = reading(DOC, false);
    assert.deepEqual(state.field(gatheredField).notes, []);
    assert.deepEqual(shownBy(state), { hidden: [], block: [] });
    assert.equal(state.field(gatheredField).atomic.size, 0);
  });

  it('gathers its notes when it starts being read, and puts them back when it is edited again', () => {
    const mode = new Compartment();
    const edited = stateOf(DOC, 0, [referenceField, footnoteField, mode.of(readingMode.of(false)), gatheredField]);
    assert.deepEqual(shownBy(edited), { hidden: [], block: [] });
    const read = edited.update({ effects: mode.reconfigure(readingMode.of(true)) }).state;
    assert.deepEqual(shownBy(read), { hidden: ['[^a]: Note A.\n', '[^b]: Note B,\n    on two lines.\n'], block: [DOC.length] });
    const again = read.update({ effects: mode.reconfigure(readingMode.of(false)) }).state;
    assert.deepEqual(shownBy(again), { hidden: [], block: [] });
    assert.deepEqual(again.field(gatheredField).notes, []);
  });

  it('has nothing at its end when the text refers to no note', () => {
    for (const doc of ['# Title\n\nText.\n', '[^u]: Unused.\n\nText.\n', 'A reference[^x] to nothing.\n', '']) {
      assert.deepEqual(shownBy(reading(doc)), { hidden: [], block: [] }, JSON.stringify(doc));
    }
  });

  it('follows the document when it is changed from elsewhere', () => {
    const state = reading(DOC);
    // A reference written before the others renumbers them.
    const renumbered = changed(state, { changes: { from: 0, insert: 'Zero[^a]. ' } });
    assert.deepEqual(
      renumbered.field(gatheredField).notes.map((note) => [note.number, note.label]),
      [
        [1, 'a'],
        [2, 'b'],
      ],
    );
    // A note that is no longer referred to goes back to where it is written.
    const from = DOC.indexOf('[^b]');
    const unreferred = changed(state, { changes: { from, to: from + 4 } });
    assert.deepEqual(
      unreferred.field(gatheredField).notes.map((note) => note.label),
      ['a'],
    );
    assert.deepEqual(shownBy(unreferred).hidden, ['[^a]: Note A.\n']);
    // With the last reference gone, nothing is gathered and nothing is hidden.
    const none = changed(unreferred, { changes: { from: 0, to: unreferred.doc.toString().indexOf('\n') } });
    assert.deepEqual(shownBy(none), { hidden: [], block: [] });
    // What changes neither the notes nor what was read keeps what was built.
    const moved = state.update({ selection: { anchor: 3 } }).state;
    assert.equal(moved.field(gatheredField), state.field(gatheredField));
  });
});
