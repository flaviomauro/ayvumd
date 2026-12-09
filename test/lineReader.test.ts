import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Text } from '@codemirror/state';
import { lineReader } from '../src/webview/lineReader';

/** The text from `position` to the end of its line, looked up the plain way. */
function expected(doc: Text, position: number): string {
  if (position >= doc.length) return '';
  const line = doc.lineAt(position);
  return line.text.slice(position - line.from);
}

describe('the reader that goes forward through a document', () => {
  it('reads from a position to the end of its line', () => {
    const doc = Text.of(['first line', '', 'third', '  indented']);
    const read = lineReader(doc);
    assert.equal(read(0), 'first line');
    assert.equal(read(12), 'third', 'after a line that is empty');
    assert.equal(read(20), 'indented', 'from the middle of a line');
  });

  it('reads nothing at the end of a line, on an empty line and past the end', () => {
    const doc = Text.of(['one', '', 'two']);
    const read = lineReader(doc);
    assert.equal(read(3), '', 'the end of the first line');
    assert.equal(read(4), '', 'the empty line');
    assert.equal(read(5), 'two');
    assert.equal(read(8), '', 'the end of the document');
    assert.equal(read(40), '', 'past it');
    assert.equal(lineReader(Text.of(['']))(0), '', 'a document with nothing in it');
  });

  it('reads the same line again, and a line before it, by looking it up', () => {
    const doc = Text.of(['alpha beta', 'gamma', 'delta']);
    const read = lineReader(doc);
    assert.equal(read(11), 'gamma');
    assert.equal(read(13), 'mma', 'further on the line already read');
    assert.equal(read(6), 'beta', 'on a line before it');
    assert.equal(read(11), 'gamma');
    assert.equal(read(17), 'delta', 'and goes on forward after that');
  });

  it('agrees with a lookup at every position of a document of many lines', () => {
    // More lines than one leaf of the document holds, of every length from none to many.
    const lines = Array.from({ length: 700 }, (_, index) => 'x'.repeat(index % 23) + (index % 7 === 0 ? '' : ` line ${index}`));
    const doc = Text.of(lines);
    const each = lineReader(doc);
    for (let position = 0; position <= doc.length; position += 1) {
      assert.equal(each(position), expected(doc, position), `position ${position}`);
    }
    // And with jumps of every size, as the starts of the blocks of a document are apart.
    for (const step of [2, 3, 17, 64, 257, 1031, 4099]) {
      const read = lineReader(doc);
      for (let position = 0; position <= doc.length; position += step) {
        assert.equal(read(position), expected(doc, position), `step ${step}, position ${position}`);
      }
    }
  });
});
