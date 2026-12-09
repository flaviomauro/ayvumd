// The colours of the editor are given block by block, the blocks reached by where they are (see
// colouring.ts). They must be the ones the library gives when it walks the whole tree.
import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';
import { syntaxTree } from '@codemirror/language';
import type { Tree } from '@lezer/common';
import { classHighlighter, highlightTree, type Highlighter } from '@lezer/highlight';
import { colourTree } from '../src/webview/colouring';
import { codeColours, codeLanguageNamed } from '../src/webview/language';
import { unread } from '../src/shared/parseGuard';
import { stateOf } from './support/preview';

type Span = [from: number, to: number, classes: string];

function byTheLibrary(tree: Tree, highlighter: Highlighter, from?: number, to?: number): Span[] {
  const spans: Span[] = [];
  highlightTree(tree, highlighter, (spanFrom, spanTo, classes) => spans.push([spanFrom, spanTo, classes]), from, to);
  return spans;
}

function byPlace(tree: Tree, highlighter: Highlighter, from?: number, to?: number): Span[] {
  const spans: Span[] = [];
  colourTree(tree, highlighter, (spanFrom, spanTo, classes) => spans.push([spanFrom, spanTo, classes]), from, to);
  return spans;
}

const FRONT = '---\ntitle: "A title"\ntags: [one, two]\ncount: 3\n---';
const PIECES: readonly string[] = [
  '# A heading with `code` and *emphasis*',
  'A paragraph with **bold**, a [link](other.md "its title"), an entity &amp; and <span class="x">inline HTML</span>.',
  '<!-- a comment -->',
  '<div class="box" data-n="1">\n<style>\n.box { color: red; }\n</style>\n<script>\nconst n = 1; // one\n</script>\n</div>',
  '```js\nconst answer = 42; // the answer\nfunction ask(question) { return `${question}?`; }\n```',
  '```python\ndef ask(question):\n    return question + "?"  # asked\n```',
  '```\nno language\n```',
  '> A quote with *emphasis*\n> and a second line.',
  '- one\n- two\n  - nested with `code`\n- [ ] a task',
  '1. first\n2. second',
  '| A | B |\n|---|---|\n| `1` | **2** |',
  'Setext heading\n===',
  '---',
  '[ref]: https://example.com "A reference"',
  '    indented code',
  '![a picture](picture.png "shown")',
];

/** A document of every piece, twice over, with or without a front matter. */
function documentOf(front: boolean): string {
  return [...(front ? [FRONT] : []), ...PIECES, ...PIECES].join('\n\n');
}

describe('the colours of the editor, given by where the blocks are', () => {
  before(async () => {
    // The languages of blocks of code are loaded when a block first needs one: here, beforehand.
    await codeLanguageNamed('js')!.load();
    await codeLanguageNamed('python')!.load();
  });

  // The colours of the editor, and a set that names nearly everything, what is inside a quote or a heading included.
  const highlighters: [string, Highlighter][] = [
    ['the colours of the editor', codeColours],
    ['a name for nearly everything', classHighlighter],
  ];

  for (const [named, highlighter] of highlighters) {
    for (const front of [true, false]) {
      const doc = documentOf(front);
      const told = `${named}, ${front ? 'with' : 'without'} a front matter`;

      it(`are the ones the library gives for a whole document: ${told}`, () => {
        const tree = syntaxTree(stateOf(doc));
        assert.equal(unread(tree), false);
        const expected = byTheLibrary(tree, highlighter);
        assert.ok(expected.length > 40, `${expected.length} parts have a colour`);
        assert.deepEqual(byPlace(tree, highlighter), expected);
      });

      it(`are the ones the library gives for any part of it: ${told}`, () => {
        const tree = syntaxTree(stateOf(doc));
        let parts = 0;
        // Every stretch that starts and ends at one of these places: the ends of the document,
        // the middle of words, of marks and of blocks of code, the empty lines between blocks.
        const places: number[] = [];
        for (let at = 0; at <= doc.length; at += 23) places.push(at);
        places.push(doc.length);
        for (const from of places) {
          for (const to of places) {
            if (to < from) continue;
            const expected = byTheLibrary(tree, highlighter, from, to);
            assert.deepEqual(byPlace(tree, highlighter, from, to), expected, `from ${from} to ${to}`);
            parts += expected.length;
          }
        }
        assert.ok(parts > 1000, `${parts} parts were compared`);
      });
    }
  }

  it('give code its colours, and the marks of Markdown theirs', () => {
    const doc = '# Title\n\n```js\nconst answer = 42;\n```\n';
    const tree = syntaxTree(stateOf(doc));
    const coloured = byPlace(tree, classHighlighter).map(([from, to, classes]) => [doc.slice(from, to), classes]);
    assert.deepEqual(coloured.find(([text]) => text === 'const'), ['const', 'tok-keyword']);
    assert.deepEqual(coloured.find(([text]) => text === '42'), ['42', 'tok-number']);
    assert.ok(coloured.some(([text, classes]) => text === '#' && String(classes).includes('tok-meta')), JSON.stringify(coloured));
  });

  it('give nothing for a document that was read with no structure, or that is empty', () => {
    assert.deepEqual(byPlace(syntaxTree(stateOf('')), classHighlighter), []);
    const deep = `${'> '.repeat(4000)}text`;
    const tree = syntaxTree(stateOf(deep));
    assert.deepEqual(byPlace(tree, classHighlighter), byTheLibrary(tree, classHighlighter));
  });

  it('do not walk the blocks before the ones that are asked for', () => {
    // Ten thousand paragraphs, and the colours of the last one: the tree is asked for a handful
    // of its nodes, where the library asks for every one of them.
    const doc = `${'A paragraph.\n\n'.repeat(10_000)}The last one has \`code\` in it.`;
    const tree = syntaxTree(stateOf(doc));
    const from = doc.length - 40;
    assert.deepEqual(byPlace(tree, classHighlighter, from, doc.length), byTheLibrary(tree, classHighlighter, from, doc.length));
    const time = (run: () => void): number => {
      const started = performance.now();
      for (let round = 0; round < 20; round++) run();
      return performance.now() - started;
    };
    const library = time(() => byTheLibrary(tree, classHighlighter, from, doc.length));
    const place = time(() => byPlace(tree, classHighlighter, from, doc.length));
    assert.ok(place * 5 < library, `by place ${place.toFixed(2)} ms, by the library ${library.toFixed(2)} ms, for twenty times`);
  });
});
