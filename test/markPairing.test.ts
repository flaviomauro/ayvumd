import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Parser, Tree } from '@lezer/common';
import { InlineContext, parser, Strikethrough, Subscript, Superscript, type MarkdownConfig } from '@lezer/markdown';
import { pairingOfParser, pairMarks, pairMarksInLinearTime } from '../src/shared/markPairing';
import { markdownParser, markdownSyntax } from '../src/shared/syntax';
import { stopwatch } from './support/clock';

const reader = InlineContext.prototype as unknown as { resolveMarkers: unknown };

/** What `read` gives with the parser's own pairing in the place of the one of this extension. */
function withPairingOfParser<T>(read: () => T): T {
  assert.ok(pairingOfParser, 'the pairing of the parser was kept');
  reader.resolveMarkers = pairingOfParser;
  try {
    return read();
  } finally {
    reader.resolveMarkers = pairMarks;
  }
}

/** A tree written out: every node with where it starts and ends, around what is in it. */
function written(tree: Tree): string {
  const out: string[] = [];
  tree.iterate({
    enter: (node) => void out.push(`${node.name}(${node.from}-${node.to}`),
    leave: () => void out.push(')'),
  });
  return out.join('');
}

/**
 * A mark that comes in pairs, is no emphasis and may be of any length: one or more "+" on each
 * side of what was "inserted". The marks the parser has besides emphasis are all of one length,
 * and nothing in them tells a pairing that gave them the rule of three from one that did not.
 */
const PLUS = { resolve: 'Inserted', mark: 'InsertedMark' };
const inserted: MarkdownConfig = {
  defineNodes: ['Inserted', 'InsertedMark'],
  parseInline: [
    {
      name: 'Inserted',
      parse(cx, next, pos) {
        if (next !== 43 /* + */) return -1;
        let end = pos + 1;
        while (cx.char(end) === 43) end += 1;
        return cx.addDelimiter(PLUS, pos, end, !/\s|^$/.test(cx.slice(end, end + 1)), !/\s|^$/.test(cx.slice(pos - 1, pos)));
      },
    },
  ],
};

/** The Markdown of the extension, CommonMark alone, and the other marks that come in pairs. */
const READERS: Readonly<Record<string, Parser>> = {
  'the Markdown of the extension': parser.configure(markdownSyntax(true)),
  CommonMark: parser,
  'strikethrough, subscript and superscript': parser.configure([Strikethrough, Subscript, Superscript]),
  'a mark of any length that is no emphasis': parser.configure([inserted]),
};

/** Fails with the text that the two pairings read differently, when there is one. */
function sameAsParser(texts: Iterable<string>, readers: readonly Parser[] = Object.values(READERS)): number {
  let read = 0;
  for (const text of texts) {
    for (const markdown of readers) {
      const mine = written(markdown.parse(text));
      const its = withPairingOfParser(() => written(markdown.parse(text)));
      if (mine !== its) assert.equal(mine, its, JSON.stringify(text));
      read += 1;
    }
  }
  return read;
}

/** Every text of up to `length` characters of `alphabet`. */
function* allTexts(alphabet: string, length: number): Generator<string> {
  yield '';
  let last = [''];
  for (let size = 1; size <= length; size++) {
    const next: string[] = [];
    for (const start of last) for (const char of alphabet) next.push(start + char);
    yield* next;
    last = next;
  }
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

const PIECES = [
  '*', '*', '**', '**', '***', '****', '_', '_', '__', '___', '~', '~~', '~~', '^', '+', '++',
  ' ', ' ', ' ', 'a', 'a', 'b', 'é', '.', ',', '!', '(', ')', '[', ']', '](u)', '![', '`', '\\', '<b>', '</b>', '$', '[^1]', '\n', 'http://a.b ',
];

describe('pairing the marks of a paragraph', () => {
  it('takes the place of the pairing of the parser, once', () => {
    assert.equal(reader.resolveMarkers, pairMarks);
    assert.equal(pairMarksInLinearTime(), true);
    assert.equal(reader.resolveMarkers, pairMarks, 'asked again, it is still the one in place');
    assert.notEqual(pairingOfParser, pairMarks);
    assert.equal(typeof pairingOfParser, 'function');
  });

  it('gives what the parser gives for every short text of asterisks, underscores, letters, spaces and points', () => {
    // Runs of one to nine asterisks around and between words: every case of the rule of three.
    assert.ok(sameAsParser(allTexts('*a ', 9), [parser]) > 29_000);
    assert.ok(sameAsParser(allTexts('*_a .', 6), [parser]) > 19_000);
    // The other marks that come in pairs, with emphasis around and inside them.
    assert.ok(sameAsParser(allTexts('~*a ^', 6), [READERS['strikethrough, subscript and superscript']!]) > 19_000);
    // They are paired whatever their lengths: the rule of three is for emphasis alone.
    assert.ok(sameAsParser(allTexts('+a *', 7), [READERS['a mark of any length that is no emphasis']!]) > 21_000);
  });

  it('gives what the parser gives for texts put together by lot, with links, code and notes among the marks', () => {
    const next = lot(20261201);
    const texts: string[] = [];
    for (let index = 0; index < 12_000; index++) {
      let text = '';
      for (let pieces = 1 + Math.floor(next() * 40); pieces > 0; pieces--) text += PIECES[Math.floor(next() * PIECES.length)];
      texts.push(text);
    }
    assert.equal(sameAsParser(texts), 48_000);
  });

  it('gives what the parser gives for marks that nest, of one length and of several', () => {
    const nested = (open: (level: number) => string, close: (level: number) => string, levels: number): string =>
      `${Array.from({ length: levels }, (_, level) => `${open(level)}a `).join('')}b${Array.from({ length: levels }, (_, level) => ` a${close(levels - 1 - level)}`).join('')}`;
    const marks = ['*', '_', '**', '__', '***', '~~'];
    const texts = [
      nested(() => '*', () => '*', 300),
      nested((level) => (level % 2 ? '_' : '*'), (level) => (level % 2 ? '_' : '*'), 300),
      nested((level) => marks[level % marks.length]!, (level) => marks[level % marks.length]!, 240),
      // What opens is longer or shorter than what closes: the rest of a mark opens or closes again.
      nested((level) => '*'.repeat(1 + (level % 4)), (level) => '*'.repeat(1 + ((level + 1) % 4)), 200),
      nested((level) => '*'.repeat(1 + (level % 3)), () => '**', 200),
      // Marks that may both open and close, one after the other.
      'a*'.repeat(400),
      'a**b*'.repeat(300),
      '*a*'.repeat(400),
      // A link among them, and marks inside the link.
      `${'*a '.repeat(150)}[*b* c](u)${' a*'.repeat(150)}`,
    ];
    assert.equal(sameAsParser(texts), texts.length * 4);
  });

  it('reads a paragraph of tens of thousands of marks in the time of its length', () => {
    const markdown = markdownParser(true);
    const shapes: Readonly<Record<string, (marks: number) => string>> = {
      'marks that nest': (marks) => `${'*a '.repeat(marks / 2)}b${' a*'.repeat(marks / 2)}`,
      'marks that nest, of two kinds': (marks) => `${'*a _a '.repeat(marks / 4)}b${' a_ a*'.repeat(marks / 4)}`,
      'closing marks with nothing to close': (marks) => 'a* '.repeat(marks),
      'opening marks that nothing closes, and then closing ones of another kind': (marks) => `${'*a '.repeat(marks / 2)}${'a_ '.repeat(marks / 2)}`,
    };
    for (const [shape, make] of Object.entries(shapes)) {
      const text = make(60_000);
      const spent = stopwatch();
      const tree = markdown.parse(text);
      // With the pairing of the parser these take from three to twelve seconds.
      assert.ok(spent() < 1000, `${shape}: ${spent()} ms`);
      assert.equal(tree.length, text.length, shape);
    }
  });
});
