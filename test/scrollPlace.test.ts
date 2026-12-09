import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { characterOf, isPlace, lineOf, placeOf } from '../src/shared/scrollPlace';

describe('the place two editors of a document scroll to together', () => {
  it('is the number of a line and, after the point, how far into it', () => {
    assert.equal(placeOf(12, 0, 80), 12);
    assert.equal(placeOf(12, 0, 0), 12);
    assert.equal(lineOf(placeOf(12, 40, 80), 100), 12);
    assert.ok(placeOf(12, 40, 80) > 12.49 && placeOf(12, 40, 80) < 12.5);
    // The end of a line is still that line.
    assert.ok(placeOf(12, 80, 80) < 13);
    assert.ok(placeOf(12, 999, 80) < 13, 'a character the line does not have is its end');
    assert.equal(placeOf(12, -3, 80), 12);
  });

  it('gives back the line and the character it was made from', () => {
    for (const length of [0, 1, 2, 7, 80, 333, 4096, 100_000]) {
      for (const character of new Set([0, 1, Math.floor(length / 3), Math.floor(length / 2), Math.max(0, length - 1), length])) {
        if (character > length) continue;
        for (const line of [0, 1, 41, 99_999]) {
          const place = placeOf(line, character, length);
          assert.equal(lineOf(place, 200_000), line, `line ${line}, character ${character} of ${length}`);
          assert.equal(characterOf(place, length), character, `line ${line}, character ${character} of ${length}`);
        }
      }
    }
  });

  it('is, in a line of another length, as far into it in proportion', () => {
    // Half-way down a paragraph the visual editor shows on four lines: half-way along its text.
    assert.equal(characterOf(7.5, 399), 200);
    assert.equal(characterOf(7.25, 399), 100);
    assert.equal(characterOf(7, 399), 0);
    assert.equal(characterOf(7.999, 0), 0);
  });

  it('is a line of the document, whatever it is asked for', () => {
    assert.equal(lineOf(3.9, 10), 3);
    assert.equal(lineOf(10, 10), 9);
    assert.equal(lineOf(1e12, 10), 9);
    assert.equal(lineOf(0, 1), 0);
    assert.equal(lineOf(0.5, 0), 0, 'a document always has one line');
  });

  it('is told from what is not a place', () => {
    for (const value of [0, 1, 12.75, 1e9]) assert.ok(isPlace(value), String(value));
    for (const value of [-1, -0.001, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 60, '3', null, undefined, [], {}]) {
      assert.ok(!isPlace(value), String(value));
    }
  });
});
