import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Text } from '@codemirror/state';
import { offsetAt, positionAt } from '../src/webview/place';

// Lines 0 to 4; the third is empty and the last has no line break after it.
const lines = ['# Title', 'first line', '', 'a longer line of text', 'end'];
const doc = Text.of(lines);
const start = (line: number): number => lines.slice(0, line).join('\n').length + (line > 0 ? 1 : 0);

describe('a place told in lines and characters', () => {
  it('is the position of that character in the document', () => {
    assert.equal(offsetAt(doc, 0, 0), 0);
    assert.equal(offsetAt(doc, 0, 7), 7, 'the end of the first line');
    assert.equal(offsetAt(doc, 1, 0), 8, 'the line break counts for one, whatever the document has on disk');
    assert.equal(offsetAt(doc, 3, 9), start(3) + 9);
    assert.equal(doc.sliceString(offsetAt(doc, 3, 2), offsetAt(doc, 3, 8)), 'longer');
    assert.equal(offsetAt(doc, 2, 0), start(2), 'an empty line has one place');
    assert.equal(offsetAt(doc, 4, 3), doc.length);
  });

  it('is brought into the document when the document no longer has it', () => {
    assert.equal(offsetAt(doc, 0, 99), 7, 'beyond the end of a line: its end');
    assert.equal(offsetAt(doc, 2, 5), start(2), 'and never into the next line');
    assert.equal(offsetAt(doc, 99, 0), start(4), 'beyond the last line: the last line');
    assert.equal(offsetAt(doc, 99, 99), doc.length);
    assert.equal(offsetAt(doc, -3, 4), 4, 'before the first line: the first line');
    assert.equal(offsetAt(doc, 1, -2), start(1));
    const empty = Text.of(['']);
    assert.equal(offsetAt(empty, 0, 0), 0);
    assert.equal(offsetAt(empty, 5, 5), 0);
  });

  it('is told back as the same line and character', () => {
    assert.deepEqual(positionAt(doc, 0), [0, 0]);
    assert.deepEqual(positionAt(doc, 7), [0, 7]);
    assert.deepEqual(positionAt(doc, 8), [1, 0]);
    assert.deepEqual(positionAt(doc, start(2)), [2, 0]);
    assert.deepEqual(positionAt(doc, doc.length), [4, 3]);
    for (let line = 0; line < lines.length; line++) {
      for (let character = 0; character <= lines[line]!.length; character++) {
        assert.deepEqual(positionAt(doc, offsetAt(doc, line, character)), [line, character], `${line}:${character}`);
      }
    }
  });

  it('counts characters the way VS Code does: by UTF-16 units', () => {
    // An accented letter is one unit; a character outside the basic plane is two, in both editors.
    const accented = Text.of(['ação e 😀 fim']);
    assert.equal(offsetAt(accented, 0, 4), 4);
    assert.equal(accented.sliceString(offsetAt(accented, 0, 7), offsetAt(accented, 0, 9)), '😀');
    assert.deepEqual(positionAt(accented, 10), [0, 10]);
    assert.equal(accented.sliceString(offsetAt(accented, 0, 10)), 'fim');
  });
});
