import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  FIRST_WIDTH,
  MAX_ASKS,
  MAX_WIDTH,
  MIN_WIDTH,
  firstAsk,
  nextAsk,
  placeToShow,
  rowsBelow,
  rowsBetween,
  rowsKept,
  startsAt,
  widthSeen,
  type Asking,
  type TextLines,
  type TextPlace,
} from '../src/shared/screenRows';

/** Lines of these lengths. */
function ofLengths(lengths: readonly number[]): TextLines {
  return { count: lengths.length, length: (line) => lengths[line]! };
}

function at(line: number, character = 0): TextPlace {
  return { line, character };
}

/** Numbers that look drawn by lot and are the same in every run. */
function lot(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** Where the rows of a line start in an editor that wraps it between words, into rows of at most `columns` characters. */
function rowStarts(text: string, columns: number): number[] {
  const starts = [0];
  let start = 0;
  while (text.length - start > columns) {
    let end = start + columns;
    const space = text.lastIndexOf(' ', end);
    if (space > start) end = space + 1;
    starts.push(end);
    start = end;
  }
  return starts;
}

/**
 * A text editor as VS Code has it, as far as this goes: it wraps its lines between words and,
 * asked to show a place at the top, starts so many rows above the row that place is in.
 */
class WrappingEditor {
  readonly rows: TextPlace[] = [];
  readonly lines: TextLines;

  constructor(
    readonly texts: readonly string[],
    columns: number,
    readonly kept: number,
  ) {
    texts.forEach((text, line) => rowStarts(text, columns).forEach((character) => this.rows.push({ line, character })));
    this.lines = { count: texts.length, length: (line) => texts[line]!.length };
  }

  /** The row a place is in, counted from zero. */
  rowOf(place: TextPlace): number {
    let low = 0;
    let high = this.rows.length - 1;
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      const start = this.rows[middle]!;
      if (start.line < place.line || (start.line === place.line && start.character <= place.character)) low = middle;
      else high = middle - 1;
    }
    return low;
  }

  /** Where it starts once asked to show a place at the top. */
  shows(asked: TextPlace): TextPlace {
    return this.rows[Math.max(0, this.rowOf(asked) - this.kept)]!;
  }
}

/** Has an editor start at a place, asking it as often as it takes: where it ends, what is then known of its rows, and all it was asked. */
function bring(editor: WrappingEditor, wanted: TextPlace, width: number): { top: TextPlace; width: number; asked: TextPlace[] } {
  let asking: Asking = firstAsk(editor.lines, wanted, editor.kept, width);
  const asked = [asking.asked];
  let top = editor.shows(asking.asked);
  for (;;) {
    const told = nextAsk(editor.lines, asking, top);
    if (!told.again) return { top, width: told.width, asked };
    asking = told.again;
    asked.push(asking.asked);
    assert.ok(asked.length <= MAX_ASKS, 'it is not asked more often than that');
    top = editor.shows(asking.asked);
  }
}

const WORDS = 'abcdefghijklmnop';

/** Documents put together by lot: of short lines, of long paragraphs, of both, and of short lines around one very long paragraph. */
function documents(next: () => number, count: number): string[][] {
  const word = (): string => WORDS.slice(0, 1 + Math.floor(next() * 12));
  const sentence = (words: number): string => Array.from({ length: words }, word).join(' ');
  const made: string[][] = [];
  for (let doc = 0; doc < count; doc++) {
    const texts: string[] = [];
    for (let line = 0; line < 120; line++) {
      const draw = next();
      if (doc % 4 === 0) texts.push(draw < 0.4 ? '' : sentence(1 + Math.floor(next() * 6)));
      else if (doc % 4 === 1) texts.push(draw < 0.3 ? '' : sentence(20 + Math.floor(next() * 200)));
      else if (doc % 4 === 2) texts.push(draw < 0.3 ? '' : draw < 0.6 ? sentence(1 + Math.floor(next() * 8)) : sentence(10 + Math.floor(next() * 120)));
      else texts.push(line === 60 ? sentence(1500) : draw < 0.5 ? '' : `Paragraph ${line} has a few words in it.`);
    }
    made.push(texts);
  }
  return made;
}

interface Tally {
  /** Places at the start of a line, and how many of them the editor ended at. */
  starts: number;
  exact: number;
  /** How many of them it was at when asked once. */
  atOnce: number;
  /** Places inside a line, and how many of them the editor ended within a row of. */
  inside: number;
  near: number;
  /** How many rows off it ended, at most. */
  farthest: number;
}

/**
 * Brings editors by lot to places by lot, sixty in each document, and counts how it went. What is
 * known of the rows of an editor is kept from one place to the next, as the extension keeps it.
 */
function tally(seed: number, options: { kept?: number; columns?: (next: () => number) => number; width?: number; skip?: number }): Tally {
  const next = lot(seed);
  const counted: Tally = { starts: 0, exact: 0, atOnce: 0, inside: 0, near: 0, farthest: 0 };
  for (const texts of documents(next, 80)) {
    const columns = options.columns ? options.columns(next) : 24 + Math.floor(next() * 100);
    const editor = new WrappingEditor(texts, columns, options.kept ?? 5);
    let width = options.width ?? FIRST_WIDTH;
    for (let trial = 0; trial < 60; trial++) {
      const from = editor.rows[Math.floor(next() * (editor.rows.length - 2 * editor.kept - 2))]!;
      const start = next() < 0.5;
      const into = next();
      const wanted = start ? at(from.line) : at(from.line, Math.floor(into * (texts[from.line]!.length + 1)));
      // Too near the end of the document there is nothing to ask for: that has a test of its own.
      if (editor.rowOf(wanted) + 2 * editor.kept >= editor.rows.length) continue;
      const brought = bring(editor, wanted, width);
      width = brought.width;
      if (trial < (options.skip ?? 0)) continue;
      const off = Math.abs(editor.rowOf(brought.top) - editor.rowOf(wanted));
      counted.farthest = Math.max(counted.farthest, off);

      if (wanted.character === 0) {
        counted.starts += 1;
        if (off === 0) counted.exact += 1;
        if (brought.asked.length === 1) counted.atOnce += 1;
      } else {
        counted.inside += 1;
        if (off <= 1) counted.near += 1;
      }
    }
  }
  return counted;
}

const share = (part: number, whole: number): number => Math.round((10000 * part) / whole) / 100;

describe('the rows of the screen a text takes', () => {
  // An empty line, one of two rows and a half, a short one and one that is exactly a row.
  const lines = ofLengths([0, 250, 30, 100]);

  it('finds the place so many rows below another', () => {
    assert.deepEqual(rowsBelow(lines, at(0), 1, 100), at(1));
    assert.deepEqual(rowsBelow(lines, at(0), 2, 100), at(1, 100));
    assert.deepEqual(rowsBelow(lines, at(0), 3, 100), at(1, 200));
    assert.deepEqual(rowsBelow(lines, at(0), 4, 100), at(2));
    assert.deepEqual(rowsBelow(lines, at(0), 5, 100), at(3));
    // As far into its row as the place is into its own.
    assert.deepEqual(rowsBelow(lines, at(1, 30), 1, 100), at(1, 130));
    assert.deepEqual(rowsBelow(lines, at(1, 30), 2, 100), at(1, 230));
    assert.deepEqual(rowsBelow(lines, at(1, 30), 3, 100), at(2));
    // Narrower rows are more rows.
    assert.deepEqual(rowsBelow(lines, at(1), 4, 50), at(1, 200));
    assert.deepEqual(rowsBelow(lines, at(1), 5, 50), at(2));
    // In an editor that does not wrap its lines, a row is a line.
    assert.deepEqual(rowsBelow(lines, at(0), 2, Number.POSITIVE_INFINITY), at(2));
    assert.deepEqual(rowsBelow(lines, at(1, 30), 1, Number.POSITIVE_INFINITY), at(2));
  });

  it('goes no further than the end of the text, and nowhere for no rows', () => {
    assert.deepEqual(rowsBelow(lines, at(0), 6, 100), at(3, 100));
    assert.deepEqual(rowsBelow(lines, at(0), 99, 100), at(3, 100));
    assert.deepEqual(rowsBelow(lines, at(3, 40), 1, 100), at(3, 100));
    assert.deepEqual(rowsBelow(lines, at(1, 30), 0, 100), at(1, 30));
    assert.deepEqual(rowsBelow(lines, at(1, 30), -2, 100), at(1, 30));
    assert.deepEqual(rowsBelow(lines, at(1, 30), 1.9, 100), at(1, 130));
    // A place that is not in the text is taken to the nearest that is.
    assert.deepEqual(rowsBelow(lines, at(-3, 7), 0, 100), at(0));
    assert.deepEqual(rowsBelow(lines, at(9, 7), 0, 100), at(3, 7));
    assert.deepEqual(rowsBelow(lines, at(2, 500), 0, 100), at(2, 30));
    assert.deepEqual(rowsBelow(lines, at(2, -4), 1, 100), at(3));
    assert.deepEqual(rowsBelow(lines, at(2, -4), 0, 100), at(2));
  });

  it('counts the rows from one place down to another', () => {
    assert.equal(rowsBetween(lines, at(0), at(1), 100), 1);
    assert.equal(rowsBetween(lines, at(0), at(1, 99), 100), 1);
    assert.equal(rowsBetween(lines, at(0), at(1, 100), 100), 2);
    assert.equal(rowsBetween(lines, at(0), at(3), 100), 5);
    assert.equal(rowsBetween(lines, at(1, 30), at(1, 129), 100), 0);
    assert.equal(rowsBetween(lines, at(1, 30), at(1, 130), 100), 1);
    assert.equal(rowsBetween(lines, at(1, 30), at(2), 100), 3);
    assert.equal(rowsBetween(lines, at(1, 200), at(3, 50), 100), 2);
    assert.equal(rowsBetween(lines, at(0), at(3), 50), 7);
    // The end of a line that fills its rows is in the last of them, not in one more.
    assert.equal(rowsBetween(lines, at(0), at(3, 99), 100), 5);
    assert.equal(rowsBetween(lines, at(0), at(3, 100), 100), 5);
    assert.equal(rowsBetween(lines, at(3), at(3, 100), 100), 0);
    assert.equal(rowsBetween(lines, at(3, 20), at(3, 100), 40), 1);
    assert.equal(rowsBetween(lines, at(3), at(3, 100), 50), 1);
    assert.equal(rowsBetween(lines, at(1), at(1, 250), 100), 2);
    assert.equal(rowsBetween(lines, at(0), at(3), Number.POSITIVE_INFINITY), 3);
    assert.equal(rowsBetween(lines, at(1, 10), at(1, 240), Number.POSITIVE_INFINITY), 0);
    // Nothing when the second is not below the first.
    assert.equal(rowsBetween(lines, at(1, 30), at(1, 30), 100), 0);
    assert.equal(rowsBetween(lines, at(2), at(1, 200), 100), 0);
    assert.equal(rowsBetween(lines, at(1, 200), at(1, 20), 100), 0);
  });

  it('counts as many rows down to a place as it took to find the place, whatever the text', () => {
    const next = lot(20261201);
    let checked = 0;
    for (let round = 0; round < 4000; round++) {
      const lengths = Array.from({ length: 2 + Math.floor(next() * 30) }, () => (next() < 0.3 ? 0 : Math.floor(next() * 400)));
      const text = ofLengths(lengths);
      const width = next() < 0.1 ? Number.POSITIVE_INFINITY : MIN_WIDTH + Math.floor(next() * 150);
      const line = Math.floor(next() * lengths.length);
      const from = at(line, Math.floor(next() * (lengths[line]! + 1)));
      const rows = Math.floor(next() * 12);
      const below = rowsBelow(text, from, rows, width);
      const last = lengths.length - 1;
      assert.ok(below.line <= last && below.character <= lengths[below.line]!, 'the place found is in the text');
      // At the end of the text there were not that many rows to go.
      if (below.line === last && below.character === lengths[last]) continue;
      assert.equal(rowsBetween(text, from, below, width), rows, JSON.stringify({ lengths, width, from, rows, below }));
      // Rows only get fewer as they get wider.
      assert.ok(rowsBetween(text, from, below, width + 1 + Math.floor(next() * 50)) <= rows);
      assert.ok(rowsBetween(text, from, below, Math.max(MIN_WIDTH, width - 1 - Math.floor(next() * 50))) >= rows);
      checked += 1;
    }
    assert.ok(checked > 2500, `most places were not at the end of the text: ${checked}`);
  });

  it('keeps above a place as many rows as the editor is set to, and no more than half of those it shows', () => {
    assert.equal(rowsKept(5, 40), 5);
    assert.equal(rowsKept(5, 10), 5);
    assert.equal(rowsKept(5, 9), 4);
    assert.equal(rowsKept(5, 7), 3);
    assert.equal(rowsKept(5, 1), 0);
    assert.equal(rowsKept(0, 40), 0);
    assert.equal(rowsKept(12, 40), 12);
    assert.equal(rowsKept(30, 40), 20);
    assert.equal(rowsKept(5.9, 40), 5);
    assert.equal(rowsKept(5, Number.POSITIVE_INFINITY), 5);
    // What is no number of rows keeps none.
    assert.equal(rowsKept(-3, 40), 0);
    assert.equal(rowsKept(5, -40), 0);
    assert.equal(rowsKept(Number.NaN, 40), 0);
    assert.equal(rowsKept(5, Number.NaN), 0);
    assert.equal(rowsKept(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY), 0);
  });
});

describe('what a text editor is asked to show for it to start at a place', () => {
  it('is the middle of the row that many rows below the place', () => {
    const short = ofLengths(Array.from({ length: 30 }, () => 20));
    assert.deepEqual(placeToShow(short, at(10), 5, 80), at(15, 10));
    const long = ofLengths([1000, 520, 20]);
    assert.deepEqual(placeToShow(long, at(0), 5, 100), at(0, 550));
    assert.deepEqual(placeToShow(long, at(0), 3, 100), at(0, 350));
    // Inside a row, the place is in that row: the one so many rows below it is the same.
    assert.deepEqual(placeToShow(long, at(0, 130), 5, 100), at(0, 650));
    assert.deepEqual(placeToShow(long, at(0, 199), 5, 100), at(0, 650));
    assert.deepEqual(placeToShow(long, at(0, 200), 5, 100), at(0, 750));
    // The last row of a line is as long as what is left of the line.
    assert.deepEqual(placeToShow(long, at(1), 5, 100), at(1, 510));
    assert.deepEqual(placeToShow(long, at(0, 900), 6, 100), at(1, 510));
    // At the end of the text, the last row.
    assert.deepEqual(placeToShow(long, at(1, 300), 9, 100), at(2, 10));
  });

  it('is the place itself for an editor that keeps no rows, and a line start for one that does not wrap', () => {
    const long = ofLengths([1000, 520, 20, 0, 0, 0, 0, 0]);
    assert.deepEqual(placeToShow(long, at(0, 130), 0, 100), at(0, 130));
    assert.deepEqual(placeToShow(long, at(0, 130), 5, Number.POSITIVE_INFINITY), at(5));
    assert.deepEqual(placeToShow(long, at(1), 2, Number.POSITIVE_INFINITY), at(3));
    assert.deepEqual(firstAsk(long, at(1), 2, Number.POSITIVE_INFINITY), { wanted: at(1), asked: at(3), kept: 2, width: Number.POSITIVE_INFINITY, asks: 1 });
    assert.deepEqual(firstAsk(long, at(0), 5, 100), { wanted: at(0), asked: at(0, 550), kept: 5, width: 100, asks: 1 });
  });
});

describe('how wide the rows of a text editor are, by where it starts', () => {
  it('stays what it was taken to be when that tells what the editor did', () => {
    const lines = ofLengths([250, 250, 250]);
    // Three rows of the first line and two of the second.
    assert.equal(widthSeen(lines, at(0), at(1, 230), 5, 100), 100);
    assert.equal(widthSeen(lines, at(0), at(1, 230), 5, 90), 90);
    assert.equal(widthSeen(lines, at(0), at(1, 230), 5, 115), 115);
  });

  it('is the nearest width that tells it, when the rows are wider or narrower than taken', () => {
    const wider = ofLengths([300, 300, 300]);
    // With rows of 100 the first line is three rows, and character 220 of the second is in its third.
    assert.equal(widthSeen(wider, at(0), at(1, 220), 5, 40), 100);
    assert.equal(widthSeen(wider, at(0), at(1, 220), 5, 99), 100);
    assert.equal(widthSeen(wider, at(0), at(1, 220), 5, 100), 100);
    // Four rows of the first line and one of the second: rows of 100 to 133 characters.
    const narrower = ofLengths([400, 200]);
    assert.equal(widthSeen(narrower, at(0), at(1, 150), 5, 300), 133);
    assert.equal(widthSeen(narrower, at(0), at(1, 150), 5, 134), 133);
    assert.equal(widthSeen(narrower, at(0), at(1, 150), 5, 133), 133);
    assert.equal(widthSeen(narrower, at(0), at(1, 150), 5, 120), 120);
    assert.equal(widthSeen(narrower, at(0), at(1, 150), 5, 100), 100);
    assert.equal(widthSeen(narrower, at(0), at(1, 150), 5, 60), 100);
    // In one line: five rows and something, between where it starts and what it was asked.
    const one = ofLengths([5000]);
    assert.equal(widthSeen(one, at(0, 1000), at(0, 1550), 5, 150), 110);
    assert.equal(widthSeen(one, at(0, 1000), at(0, 1550), 5, 60), 92);
    assert.equal(widthSeen(one, at(0, 1000), at(0, 1550), 5, 100), 100);
    // One row and something: the row may be as wide as all there is between the two.
    assert.equal(widthSeen(one, at(0, 1000), at(0, 1150), 1, 400), 150);
    // The lines between the two count, and so does what is left of the line it starts in.
    assert.equal(widthSeen(ofLengths([10, 500, 10, 10, 10, 10]), at(0), at(5, 5), 5, 80), 500);
    assert.equal(widthSeen(ofLengths([700, 10, 10, 10, 10]), at(0), at(4, 5), 5, 80), 350);
    assert.equal(widthSeen(ofLengths([700, 10, 10, 10, 10]), at(0, 300), at(4, 5), 5, 80), 200);
  });

  it('stays what it was when no width tells what the editor did', () => {
    const short = ofLengths(Array.from({ length: 20 }, () => 3));
    // More lines than rows: lines of the editor are folded, or it was scrolled meanwhile.
    assert.equal(widthSeen(short, at(0), at(9), 5, 80), 80);
    // Fewer rows than it keeps, however narrow: it is at the start of the document.
    assert.equal(widthSeen(short, at(0), at(2), 5, 80), 80);
    assert.equal(widthSeen(short, at(4), at(4), 5, 80), 80);
    assert.equal(widthSeen(short, at(6), at(4), 5, 80), 80);
  });

  it('is no more than what is before the row an editor starts at, inside a line', () => {
    const one = ofLengths([20000]);
    // The first row of the line ends where the second starts.
    assert.equal(widthSeen(one, at(0, 90), at(0, 590), 5, 300), 90);
    assert.equal(widthSeen(one, at(0, 90), at(0, 590), 5, Number.POSITIVE_INFINITY), 90);
    // Further into the line that says little; a row is not that wide.
    assert.equal(widthSeen(one, at(0, 700), at(0, 1250), 5, Number.POSITIVE_INFINITY), 110);
    assert.equal(widthSeen(one, at(0, 5000), at(0, 5450), 5, Number.POSITIVE_INFINITY), FIRST_WIDTH);
    assert.equal(widthSeen(one, at(0, 5000), at(0, 5450), 5, 9000), FIRST_WIDTH);
    assert.equal(widthSeen(one, at(0, MAX_WIDTH + 1), at(0, MAX_WIDTH + 451), 5, 9000), FIRST_WIDTH);
    assert.equal(widthSeen(one, at(0, MAX_WIDTH), at(0, MAX_WIDTH + 450), 5, 9000), 90);
    // Rows are not narrower than a few characters.
    assert.equal(widthSeen(one, at(0, 3), at(0, 43), 5, 100), MIN_WIDTH);
    assert.equal(widthSeen(one, at(0, 3), at(0, 20), 5, 100), MIN_WIDTH);
  });

  it('is without end once a row is seen to hold more than a row can', () => {
    const lines = ofLengths([10, 10, 10, 10, 10, 5000, 10]);
    // Five lines above what it was asked, which is far into the sixth: that line is one row.
    assert.equal(widthSeen(lines, at(0), at(5, 240), 5, 80), 241);
    assert.equal(widthSeen(lines, at(0), at(5, MAX_WIDTH - 1), 5, 80), MAX_WIDTH);
    assert.equal(widthSeen(lines, at(0), at(5, MAX_WIDTH), 5, 80), Number.POSITIVE_INFINITY);
    assert.equal(widthSeen(lines, at(0), at(5, 3200), 5, 80), Number.POSITIVE_INFINITY);
    // An editor that does not wrap, taken not to wrap, is told by every width that wide.
    assert.equal(widthSeen(lines, at(0), at(5, 3200), 5, Number.POSITIVE_INFINITY), Number.POSITIVE_INFINITY);
  });

  it('is found in a few steps whatever it is given, also what is no place', () => {
    const one = ofLengths([20000]);
    assert.equal(widthSeen(one, at(0, 10), at(0, Number.POSITIVE_INFINITY), 5, Number.POSITIVE_INFINITY), Number.POSITIVE_INFINITY);
    assert.equal(widthSeen(one, at(0, 10), at(0, Number.POSITIVE_INFINITY), 5, 40), Number.POSITIVE_INFINITY);
    assert.equal(widthSeen(one, at(0), at(0, Number.NaN), 5, 80), 80);
    assert.equal(widthSeen(ofLengths([Number.POSITIVE_INFINITY, 10]), at(0), at(1, 5), 5, 80), Number.POSITIVE_INFINITY);
    // A line longer than any row can be wide is searched no further than that.
    let asked = 0;
    const counting: TextLines = { count: 2, length: () => ((asked += 1), 10 ** 12) };
    assert.equal(widthSeen(counting, at(0), at(1, 5), 5, 80), Number.POSITIVE_INFINITY);
    assert.ok(asked < 200, `the lines were asked for ${asked} times`);
  });
});

describe('having a text editor start at a place', () => {
  it('is done when the editor starts at the start of the line, or within a row of a place inside one', () => {
    assert.equal(startsAt(at(7), at(7), 80), true);
    assert.equal(startsAt(at(7, 80), at(7), 80), false);
    assert.equal(startsAt(at(7, 1), at(7), 80), false);
    assert.equal(startsAt(at(6), at(7), 80), false);
    assert.equal(startsAt(at(8), at(7), 80), false);
    assert.equal(startsAt(at(7, 160), at(7, 200), 80), true);
    assert.equal(startsAt(at(7, 240), at(7, 200), 80), true);
    assert.equal(startsAt(at(7, 120), at(7, 200), 80), true);
    assert.equal(startsAt(at(7, 119), at(7, 200), 80), false);
    assert.equal(startsAt(at(7, 280), at(7, 200), 80), true);
    assert.equal(startsAt(at(7, 281), at(7, 200), 80), false);
    assert.equal(startsAt(at(8, 200), at(7, 200), 80), false);
    assert.equal(startsAt(at(7), at(7, 200), Number.POSITIVE_INFINITY), true);
  });

  it('asks again with what was learnt, and no more once the editor is there', () => {
    const lines = ofLengths([300, 300, 300, 300, 300, 300]);
    // Taken to have rows of 40 characters, an editor with rows of 100 is asked for too little.
    const first = firstAsk(lines, at(1), 5, 40);
    assert.deepEqual(first.asked, at(1, 220));
    // It starts five rows above the third row of the second line: at the first line.
    const second = nextAsk(lines, first, at(0));
    assert.deepEqual(second, { again: { wanted: at(1), asked: at(2, 250), kept: 5, width: 100, asks: 2, started: at(0) }, width: 100 });
    // Now it starts at the place.
    assert.deepEqual(nextAsk(lines, second.again!, at(1)), { again: null, width: 100 });
  });

  it('asks nothing more of an editor that keeps no rows, that was asked often enough or that would be asked the same', () => {
    const lines = ofLengths([300, 300, 300, 300, 300, 300]);
    assert.deepEqual(nextAsk(lines, { wanted: at(1), asked: at(1), kept: 0, width: 40, asks: 1 }, at(0)), { again: null, width: 40 });
    // Where such an editor starts tells nothing of its rows, and it is where it was asked to be.
    assert.deepEqual(nextAsk(lines, { wanted: at(1), asked: at(2), kept: 0, width: 300, asks: 1 }, at(0, 90)), { again: null, width: 300 });
    // What it did still tells how wide its rows are.
    const often: Asking = { wanted: at(1), asked: at(1, 220), kept: 5, width: 40, asks: MAX_ASKS };
    assert.deepEqual(nextAsk(lines, often, at(0)), { again: null, width: 100 });
    assert.notEqual(nextAsk(lines, { ...often, asks: MAX_ASKS - 1 }, at(0)).again, null);
    // At the end of the document there is nothing further down to ask for.
    const last = firstAsk(lines, at(5), 5, 100);
    assert.deepEqual(last.asked, at(5, 300));
    assert.deepEqual(nextAsk(lines, last, at(4)), { again: null, width: 100 });
  });

  it('asks nothing more of an editor that starts within a row of a place inside a line', () => {
    const one = ofLengths([5000]);
    const first = firstAsk(one, at(0, 1030), 5, 100);
    assert.deepEqual(first.asked, at(0, 1550));
    // It starts a little before the place: its rows are a little wider than taken, and that is all.
    assert.deepEqual(nextAsk(one, first, at(0, 940)), { again: null, width: 102 });
    // More than a row before it, it is asked for what is further down.
    assert.deepEqual(nextAsk(one, first, at(0, 900)), { again: { wanted: at(0, 1030), asked: at(0, 1580), kept: 5, width: 109, asks: 2, started: at(0, 900) }, width: 109 });
  });

  it('counts from what it asked before when the editor did not move, and only to go further down', () => {
    // An editor that does not wrap its lines, taken to have rows of 850 characters: the sixth
    // line is taken for two rows, and asking for further into it changes nothing.
    const lines = ofLengths([10, 45, 714, 170, 0, 933, 134, 0]);
    const first = firstAsk(lines, at(1), 5, 850);
    assert.deepEqual(first.asked, at(5, 891));
    const second = nextAsk(lines, first, at(0));
    assert.deepEqual(second, { again: { wanted: at(1), asked: at(5, 912), kept: 5, width: 892, asks: 2, started: at(0) }, width: 892 });
    // Still at the first line: what is a row below what was asked is the next line.
    const third = nextAsk(lines, second.again!, at(0));
    assert.deepEqual(third, { again: { wanted: at(1), asked: at(6), kept: 5, width: 913, asks: 3, started: at(0) }, width: 913 });
    // There it is, and its sixth line is one row.
    assert.deepEqual(nextAsk(lines, third.again!, at(1)), { again: null, width: 933 });
    // An editor that moved is asked anew, from the place.
    assert.deepEqual(nextAsk(lines, { ...second.again!, started: at(0, 5) }, at(0)).again?.asked, at(5, 923));
    // One that stays below the place has rows narrower than taken: counting down from what was asked would take it further away.
    const even = ofLengths([300, 300, 300, 300, 300, 300]);
    const below: Asking = { wanted: at(1), asked: at(3, 50), kept: 5, width: 300, asks: 2, started: at(2) };
    assert.deepEqual(nextAsk(even, below, at(2)), { again: { wanted: at(1), asked: at(2, 37), kept: 5, width: 74, asks: 3, started: at(2) }, width: 74 });
  });

  it('brings an editor that wraps its lines between words to the place, in one ask most of the time', () => {
    const counted = tally(7, {});
    assert.ok(counted.starts > 2000 && counted.inside > 2000, 'places of both kinds were tried');
    // Lines that start a paragraph, a heading, an item: the editor starts at that very line.
    assert.ok(share(counted.exact, counted.starts) >= 99.8, `at the start of a line: ${share(counted.exact, counted.starts)}%`);
    assert.ok(share(counted.atOnce, counted.starts) >= 95, `asked once: ${share(counted.atOnce, counted.starts)}%`);
    // Inside a paragraph, the row with the place or the one next to it.
    assert.ok(share(counted.near, counted.inside) >= 99.8, `inside a line: ${share(counted.near, counted.inside)}%`);
    assert.ok(counted.farthest <= 2, `never far: ${counted.farthest} rows`);
  });

  it('does so whatever number of rows the editor keeps above', () => {
    for (const [kept, least] of [
      [1, 99.9],
      [3, 99.9],
      [8, 99.9],
      [12, 99.6],
    ] as const) {
      const counted = tally(11 + kept, { kept });
      assert.ok(share(counted.exact, counted.starts) >= least, `keeping ${kept}, at the start of a line: ${share(counted.exact, counted.starts)}%`);
      assert.ok(share(counted.near, counted.inside) >= 99.5, `keeping ${kept}, inside a line: ${share(counted.near, counted.inside)}%`);
      assert.ok(counted.farthest <= 3, `keeping ${kept}, never far: ${counted.farthest} rows`);
    }
  });

  it('finds out that an editor taken to wrap its lines does not, and that one taken not to does', () => {
    // It is found out at the first place that has a long line below it, in the asks for that place.
    const unwrapped = tally(3, { columns: () => Number.POSITIVE_INFINITY });
    assert.ok(share(unwrapped.exact, unwrapped.starts) >= 99.8, `an editor that does not wrap: ${share(unwrapped.exact, unwrapped.starts)}%`);
    assert.equal(unwrapped.near, unwrapped.inside);
    assert.ok(unwrapped.farthest <= 1, `never far: ${unwrapped.farthest} rows`);
    const wrapped = tally(5, { width: Number.POSITIVE_INFINITY });
    assert.ok(share(wrapped.exact, wrapped.starts) >= 99.9, `an editor that wraps: ${share(wrapped.exact, wrapped.starts)}%`);
    assert.ok(share(wrapped.near, wrapped.inside) >= 99.8, `inside a line: ${share(wrapped.near, wrapped.inside)}%`);
    assert.ok(wrapped.farthest <= 2, `never far: ${wrapped.farthest} rows`);
  });

  it('is exact from the first ask for an editor known not to wrap its lines', () => {
    const counted = tally(13, { columns: () => Number.POSITIVE_INFINITY, width: Number.POSITIVE_INFINITY });
    assert.equal(counted.exact, counted.starts);
    assert.equal(counted.atOnce, counted.starts);
    assert.equal(counted.farthest, 0);
  });

  it('leaves an editor where it can get to, at the start and at the end of the document', () => {
    const next = lot(17);
    const [texts] = documents(next, 1);
    const editor = new WrappingEditor(texts!, 60, 5);
    // The first line: the editor is asked for the sixth row, and starts at the first.
    const first = bring(editor, at(0), FIRST_WIDTH);
    assert.deepEqual(first.top, at(0));
    assert.equal(first.asked.length, 1);
    // The last line: nothing is five rows below it. The editor starts as near as it gets.
    const last = bring(editor, at(texts!.length - 1), FIRST_WIDTH);
    assert.deepEqual(last.asked.at(-1), placeToShow(editor.lines, at(texts!.length - 1), 5, last.width));
    assert.equal(editor.rowOf(last.top), editor.rows.length - 1 - 5);
  });
});
