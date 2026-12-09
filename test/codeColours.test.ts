import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { htmlLanguage } from '@codemirror/lang-html';
import { javascriptLanguage } from '@codemirror/lang-javascript';
import { StreamLanguage } from '@codemirror/language';
import { shell } from '@codemirror/legacy-modes/mode/shell';
import { Parser, type PartialParse } from '@lezer/common';
import type { Highlighter } from '@lezer/highlight';
import { COLOUR_BUDGET_MS, colouredCode, colourer, pageHighlighter } from '../src/webview/codeColours';
import { CODE_KINDS } from '../src/webview/codeKinds';
import { stopwatch } from './support/clock';

const js = javascriptLanguage.parser;
/** A highlighter that gives every word that has a kind the same names. */
const named = (names: string): Highlighter => ({ style: (tags) => (tags.length > 0 ? names : null) });
/** The code a page shows: what was written, without the parts and with its marks read back. */
const shown = (html: string): string =>
  html
    .replace(/<span class="[a-z -]+">|<\/span>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

/** A parser that cannot read anything. */
class Broken extends Parser {
  override createParse(): PartialParse {
    throw new Error('cannot read');
  }
}

describe('the code of a block with its colours', () => {
  it('puts each word that has a kind inside a part named after the kind', () => {
    assert.equal(
      colouredCode(js, 'const a = 1; // one'),
      '<span class="tok-keyword">const</span> a = <span class="tok-number">1</span>; <span class="tok-comment">// one</span>',
    );
    assert.equal(
      colouredCode(js, 'class A { m() { return f("s", null); } }'),
      '<span class="tok-keyword">class</span> <span class="tok-type">A</span> { <span class="tok-property">m</span>() { <span class="tok-keyword">return</span> ' +
        '<span class="tok-function">f</span>(<span class="tok-string">"s"</span>, <span class="tok-atom">null</span>); } }',
    );
    // What has no kind is written as it is.
    assert.equal(colouredCode(js, 'a + b'), 'a + b');
    assert.equal(colouredCode(js, ''), '');
  });

  it('escapes the code, inside the parts and between them', () => {
    assert.equal(
      colouredCode(js, 'a < b && "<script>alert(1)</script>" > c'),
      'a &lt; b &amp;&amp; <span class="tok-string">"&lt;script&gt;alert(1)&lt;/script&gt;"</span> &gt; c',
    );
    const page = colouredCode(htmlLanguage.parser, '<img src="x" onerror="alert(1)"><script>alert("</span>")</script>');
    // Every "<" of the page is the start or the end of a part of its own.
    assert.equal(/<(?!span class="tok-[a-z]+(?: tok-[a-z]+)*">|\/span>)/.test(page), false, page);
    assert.ok(page.includes('&lt;<span class="tok-meta">img</span>'));
    assert.ok(page.includes('&lt;/span&gt;'));
  });

  it('writes all of the code, in its order, whatever it is', () => {
    const samples = [
      '\n',
      'a',
      'const a = `line\nother ${b} end`;\n\n/* c\n d */',
      'function (',
      '"not ended',
      `${String.fromCodePoint(0x1f600)} = "${String.fromCodePoint(0xe9)}"`,
      '<<<>>>&&&"\'&amp;&lt;',
      'a\r\nb\tc',
      '  \n  ',
    ];
    for (const sample of samples) {
      assert.equal(shown(colouredCode(js, sample)), sample, JSON.stringify(sample));
      assert.equal(shown(colouredCode(htmlLanguage.parser, sample)), sample, JSON.stringify(sample));
    }
  });

  it('writes no name that is not one of its own', () => {
    const hostile = ['x" onclick="alert(1)', 'tok-keyword" onclick="x', 'tok-keyword"><script>', 'keyword', 'tok-', 'tok-Key', 'tok-k1', ' tok-keyword', 'tok-keyword ', 'tok-a  tok-b', 'tok-a\ttok-b', 'tok-a tok', ''];
    for (const names of hostile) assert.equal(colouredCode(js, 'const a = 1;', named(names)), 'const a = 1;', JSON.stringify(names));
    // Two names of its own are two names.
    assert.ok(colouredCode(js, 'const a = 1;', named('tok-keyword tok-meta')).startsWith('<span class="tok-keyword tok-meta">const</span>'));
  });

  it('has one name for each kind of word, and no word in two kinds', () => {
    const all = CODE_KINDS.flatMap(({ tags }) => tags);
    assert.equal(new Set(all).size, all.length);
    assert.equal(new Set(CODE_KINDS.map(({ kind }) => kind)).size, CODE_KINDS.length);
    for (const { kind, tags } of CODE_KINDS) for (const tag of tags) assert.equal(pageHighlighter.style([tag]), `tok-${kind}`);
  });

  it('colours code of a language that is read line by line, and code inside code', () => {
    const sh = StreamLanguage.define(shell).parser;
    assert.equal(
      colouredCode(sh, 'if true; then echo "a"; fi # c'),
      '<span class="tok-keyword">if</span> <span class="tok-atom">true</span>; <span class="tok-keyword">then</span> echo <span class="tok-string">"a"</span>; <span class="tok-keyword">fi</span> <span class="tok-comment"># c</span>',
    );
    const page = colouredCode(htmlLanguage.parser, '<script>let x = 1;</script><style>a { color: red }</style>');
    assert.ok(page.includes('<span class="tok-keyword">let</span> x = <span class="tok-number">1</span>;'), page);
    assert.ok(page.includes('<span class="tok-property">color</span>'), page);
  });

  it('colours a lot of code in good time', () => {
    const spent = stopwatch();
    const line = 'const value = compute(first, "second", 3) + other.property; // a comment\n';
    const code = line.repeat(1400);
    assert.equal(shown(colouredCode(js, code)), code);
    // A line with no end, and words with no end.
    for (const hard of ['"'.repeat(20001), `/*${'*'.repeat(50000)}`, 'a.'.repeat(30000), `${'a+'.repeat(30000)}a`]) {
      assert.equal(shown(colouredCode(js, hard)), hard, hard.slice(0, 8));
    }
    assert.ok(spent() < 5000, `took ${spent()} ms`);
  });
});

describe('what colours the blocks of code of a page', () => {
  it('leaves as it is written code that nests deeper than its parser can follow', () => {
    const spent = stopwatch();
    // With time to spare: how long the colours may take is another matter, looked at further down.
    const colour = colourer(new Map<string, Parser>([['js', js], ['html', htmlLanguage.parser]]), 600_000);
    const deep: [string, string][] = [
      ['js', '('.repeat(20000)],
      ['js', '{'.repeat(20000)],
      ['js', `${'['.repeat(20000)}${']'.repeat(20000)}`],
      ['js', `${'!'.repeat(30000)}a`],
      ['js', '`${'.repeat(5000)],
      ['html', '<div>'.repeat(20000)],
      ['html', '<b '.repeat(20000)],
    ];
    for (const [language, code] of deep) {
      const page = colour(language, code);
      // Either the code with its colours or nothing: never a failure, and never anything else.
      assert.ok(page === null || shown(page) === code, `${language}: ${code.slice(0, 8)}`);
    }
    // What comes after is coloured as ever.
    assert.equal(colour('js', 'let a;'), '<span class="tok-keyword">let</span> a;');
    assert.ok(spent() < 8000, `took ${spent()} ms`);
  });

  it('colours the code of the languages it has a parser for, and no other', () => {
    const colour = colourer(new Map([['js', js]]));
    assert.equal(colour('js', 'let a;'), '<span class="tok-keyword">let</span> a;');
    assert.equal(colour('python', 'a = 1'), null);
    assert.equal(colour('JS', 'let a;'), null);
  });

  it('leaves as it is written the code its parser cannot read', () => {
    const colour = colourer(new Map<string, Parser>([['broken', new Broken()], ['js', js]]));
    assert.equal(colour('broken', 'a'), null);
    assert.equal(colour('js', 'let a;'), '<span class="tok-keyword">let</span> a;');
  });

  it('stops when the colours took too long in all', () => {
    assert.ok(COLOUR_BUDGET_MS >= 1000 && COLOUR_BUDGET_MS <= 10000);
    // Each block takes 150 ms by this clock: the fourth starts past the 400 it is given.
    let time = 0;
    const colour = colourer(new Map([['js', js]]), 400, () => (time += 150));
    assert.notEqual(colour('js', 'let a;'), null);
    assert.notEqual(colour('js', 'let b;'), null);
    assert.notEqual(colour('js', 'let c;'), null);
    assert.equal(colour('js', 'let d;'), null);
    assert.equal(colour('js', 'let e;'), null);
    // The time of what could not be read counts too.
    time = 0;
    const other = colourer(new Map<string, Parser>([['broken', new Broken()], ['js', js]]), 100, () => (time += 150));
    assert.equal(other('broken', 'a'), null);
    assert.equal(other('js', 'let a;'), null);
  });
});
