import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Text } from '@codemirror/state';
import { placeOf } from '../src/shared/scrollPlace';
import { heightOf, NEAR, offsetOfPlace, placeAt, type Stretch } from '../src/webview/scrollSync';

describe('where in the document a place is', () => {
  const lines = ['# Title', '', 'A paragraph long enough to take a few lines of the screen in a narrow editor.', '', 'The end.'];
  const doc = Text.of(lines);
  const startOf = (line: number): number => lines.slice(0, line).reduce((sum, text) => sum + text.length + 1, 0);

  it('is the start of the line of a place with nothing after the point', () => {
    for (let line = 0; line < lines.length; line++) assert.equal(offsetOfPlace(doc, line), startOf(line), `line ${line}`);
  });

  it('is the character of the line a text editor at that place starts at', () => {
    const { length } = lines[2]!;
    for (const character of [1, 17, 40, length - 1, length]) {
      assert.equal(offsetOfPlace(doc, placeOf(2, character, length)), startOf(2) + character, `character ${character}`);
    }
    // In a line with nothing in it there is nowhere further to be.
    assert.equal(offsetOfPlace(doc, 1.7), startOf(1));
  });

  it('is in the document, whatever the place', () => {
    assert.equal(offsetOfPlace(doc, 99), startOf(4));
    assert.equal(offsetOfPlace(doc, 99.99), doc.length);
    assert.equal(offsetOfPlace(doc, -3), 0);
    assert.equal(offsetOfPlace(Text.of(['']), 0.5), 0);
  });
});

describe('the place at the top of the view', () => {
  /** One line of the document on three lines of the screen. */
  const paragraph: Stretch = { top: 400, height: 66, firstLine: 20, lastLine: 20 };
  /** A table of eleven lines, drawn 330 pixels tall. */
  const table: Stretch = { top: 1000, height: 330, firstLine: 30, lastLine: 40 };

  it('is the line that starts there', () => {
    assert.equal(placeAt(paragraph, 400), 20);
    assert.equal(heightOf(paragraph, 20), 400);
    assert.equal(placeAt(table, 1000), 30);
    assert.equal(heightOf(table, 30), 1000);
  });

  it('is, further down a line that takes several lines of the screen, that line and how far into it', () => {
    assert.equal(placeAt(paragraph, 433), 20.5);
    assert.equal(placeAt(paragraph, 422), 20 + 1 / 3);
    assert.equal(heightOf(paragraph, 20.5), 433);
    assert.equal(heightOf(paragraph, 20.25), 416.5);
  });

  it('is, inside what stands for several lines, the one in proportion to how far down the view is', () => {
    assert.equal(placeAt(table, 1030), 31);
    assert.equal(placeAt(table, 1045), 31.5);
    assert.equal(placeAt(table, 1165), 35.5, 'half-way down');
    assert.equal(heightOf(table, 35), 1150);
    assert.equal(heightOf(table, 35.5), 1165);
    assert.equal(heightOf(table, 40), 1300, 'the last line starts one eleventh above the end');
  });

  it('is the next line from a few pixels above it', () => {
    assert.equal(placeAt(paragraph, 466 - NEAR), 21);
    assert.equal(placeAt(paragraph, 465.9), 21);
    assert.ok(placeAt(paragraph, 466 - NEAR - 0.5) < 21);
    assert.equal(placeAt(table, 1325), 41);
    // What is shorter than those few pixels is passed as soon as it is entered.
    assert.equal(placeAt({ top: 50, height: 5, firstLine: 7, lastLine: 7 }, 50), 7);
    assert.equal(placeAt({ top: 50, height: 5, firstLine: 7, lastLine: 7 }, 51), 8);
  });

  it('stays within the stretch for a height or a place outside it', () => {
    assert.equal(placeAt(table, 900), 30);
    assert.equal(placeAt(table, 5000), 41);
    assert.equal(heightOf(table, 12), 1000);
    assert.equal(heightOf(table, 99), 1330);
    // Something that takes no room on the page (hidden lines) is its first line.
    assert.equal(placeAt({ top: 50, height: 0, firstLine: 7, lastLine: 9 }, 50), 7);
    assert.equal(heightOf({ top: 50, height: 0, firstLine: 7, lastLine: 9 }, 9), 50);
  });

  it('comes back to the same place from the height that place is at', () => {
    const close = (actual: number, expected: number, message: string): void => assert.ok(Math.abs(actual - expected) < 1e-9, `${message}: ${actual}`);
    for (const height of [40, 66, 330, 333.333, 1001]) {
      for (const lines of [1, 2, 3, 7, 11]) {
        const stretch: Stretch = { top: 123.4, height, firstLine: 5, lastLine: 5 + lines - 1 };
        // As far down as a place is still told apart from the line that comes next.
        const last = stretch.firstLine + ((height - NEAR) / height) * lines;
        for (let place = stretch.firstLine; place < last - 0.01; place += 0.25) {
          close(placeAt(stretch, heightOf(stretch, place)), place, `${height} pixels, ${lines} lines, place ${place}`);
        }
      }
    }
  });
});
