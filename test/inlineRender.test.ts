import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parser } from '@lezer/markdown';
import { stopwatch } from './support/clock';
import { MAX_INLINE_DEPTH, renderInline, renderNode, type InlineNode } from '../src/webview/inlineRender';

/**
 * The tree written compactly: `<strong>…</strong>`, `<a=href>…</a>`, `<img=src|alt>` (with its size, if it has one),
 * `<math=tex>` (`<math!=tex>` on a line of its own), `<br>`, and `<ol=3><li>…<li>…</ol>` for a list, each item
 * without the tag that closes it.
 */
function flat(nodes: readonly InlineNode[]): string {
  return nodes
    .map((node) => {
      if (typeof node === 'string') return node;
      if ('items' in node) return `<${node.tag}${node.start === undefined ? '' : `=${node.start}`}>${node.items.map((item) => `<li>${flat(item)}`).join('')}</${node.tag}>`;
      if (node.tag === 'br') return '<br>';
      if (node.tag === 'img') return `<img=${node.src}|${node.alt}${node.width || node.height ? `|${node.width}x${node.height}` : ''}>`;
      if (node.tag === 'note') return `<note=${node.number}|${node.href}|${node.title}>`;
      if (node.tag === 'math') return `<math${node.display ? '!' : ''}=${node.tex}>`;
      if (node.tag === 'a') return `<a=${node.href}>${flat(node.children)}</a>`;
      return `<${node.tag}>${flat(node.children)}</${node.tag}>`;
    })
    .join('');
}

const render = (source: string): string => flat(renderInline(source));

describe('inline Markdown of a table cell', () => {
  it('keeps plain text and renders nothing for an empty cell', () => {
    assert.deepEqual(renderInline(''), []);
    assert.deepEqual(renderInline('   '), []);
    assert.deepEqual(renderInline('just text'), ['just text']);
  });

  it('renders emphasis, strong, strikethrough and code', () => {
    assert.equal(render('**b** *i* _j_ ~~s~~ `c`'), '<strong>b</strong> <em>i</em> <em>j</em> <del>s</del> <code>c</code>');
    assert.equal(render('**a *b* c**'), '<strong>a <em>b</em> c</strong>');
    assert.equal(render('***both***'), '<em><strong>both</strong></em>');
  });

  it('takes the content of a code span literally', () => {
    assert.equal(render('`**not bold**`'), '<code>**not bold**</code>');
    assert.equal(render('`` a ` b ``'), '<code>a ` b</code>');
    assert.equal(render('` `'), '<code> </code>', 'a space alone is content');
    assert.equal(render('`<b>`'), '<code><b></code>');
  });

  it('renders links with their text, without the title', () => {
    assert.equal(render('[text](https://example.com)'), '<a=https://example.com>text</a>');
    assert.equal(render('[a **b**](other.md "Title")'), '<a=other.md>a <strong>b</strong></a>');
    assert.equal(render('<https://example.com/x>'), '<a=https://example.com/x>https://example.com/x</a>');
    assert.equal(render('see https://example.com/x now'), 'see <a=https://example.com/x>https://example.com/x</a> now');
  });

  it('leaves a bracket without target as written', () => {
    assert.equal(render('[text]'), '[text]');
    assert.equal(render('a [b] c'), 'a [b] c');
  });

  it('renders images with their alternative text', () => {
    assert.equal(render('![logo](img/logo.png)'), '<img=img/logo.png|logo>');
    assert.equal(render('x ![](a.png) y'), 'x <img=a.png|> y');
  });

  it('removes the backslash of an escape and decodes entities', () => {
    assert.equal(render('\\*not\\* \\| pipe'), '*not* | pipe');
    assert.equal(render('&amp; &lt; &gt; &quot; &#65; &#x42; &nbsp;|'), `& < > " A B ${String.fromCharCode(0xa0)}|`);
    assert.equal(render('&unknown; &#0; &#x110000;'), '&unknown; &#0; &#x110000;', 'what is not an entity stays as written');
  });

  it('turns <br> into a line break', () => {
    assert.equal(render('a<br>b<br/>c<BR />d'), 'a<br>b<br>c<br>d');
  });

  it('draws the HTML elements that only change the look of text', () => {
    assert.equal(render('<kbd>Ctrl</kbd>+<KBD>C</KBD>'), '<kbd>Ctrl</kbd>+<kbd>C</kbd>');
    assert.equal(render('H<sub>2</sub>O x<sup>2</sup>'), 'H<sub>2</sub>O x<sup>2</sup>');
    assert.equal(render('<b>b</b> <strong>s</strong> <i>i</i> <em>e</em> <s>s</s> <del>d</del> <strike>k</strike>'), '<strong>b</strong> <strong>s</strong> <em>i</em> <em>e</em> <del>s</del> <del>d</del> <del>k</del>');
    assert.equal(render('<u>u</u> <ins>n</ins> <mark>m</mark> <small>l</small> <code>a|b</code>'), '<u>u</u> <ins>n</ins> <mark>m</mark> <small>l</small> <code>a|b</code>');
  });

  it('reads Markdown inside an HTML element, and an element inside Markdown', () => {
    assert.equal(render('<kbd>**Ctrl**</kbd> and **<kbd>C</kbd>**'), '<kbd><strong>Ctrl</strong></kbd> and <strong><kbd>C</kbd></strong>');
    assert.equal(render('<b>a <i>b</i> [c](d.md)</b>'), '<strong>a <em>b</em> <a=d.md>c</a></strong>');
    assert.equal(render('<b>a <b>b</b> c</b>'), '<strong>a <strong>b</strong> c</strong>', 'an element of the same name inside is closed first');
  });

  it('draws an image of HTML, with the size it asks for', () => {
    assert.equal(render('<img src="logo.png" alt="Logo" width="120">'), '<img=logo.png|Logo|120pxx>');
    assert.equal(render('x <img src=a.png height=40 width=50%> y'), 'x <img=a.png||50%x40px> y');
    assert.equal(render('<img alt="no address">'), '<img alt="no address">');
    assert.equal(render('  <img src="a.png">  '), '<img=a.png|>', 'alone in its cell');
    assert.equal(render('<br>'), '<br>');
    assert.equal(render('</br>'), '</br>');
    assert.equal(render('<p>x</p>'), '<p>x</p>', 'what would be a block outside a cell stays as written');
    const [image] = renderInline('<img src=x onerror=alert(1) onload=alert(2) style="position:fixed">');
    assert.deepEqual(image, { tag: 'img', src: 'x', alt: '', title: '', width: '', height: '' }, 'nothing is taken from the tag but its five attributes');
  });

  it('draws a link of HTML, of which one that leads nowhere is only what it holds', () => {
    assert.equal(render('<a href="other.md" target="_blank">go <b>there</b></a>'), '<a=other.md>go <strong>there</strong></a>');
    assert.equal(render('<a name="top"></a>text'), 'text');
    assert.equal(render('<a id="x">named</a>'), 'named');
    assert.equal(render('[one <a href="b.md">two</a>](a.md)'), '<a=a.md>one two</a>', 'a link cannot hold another');
    assert.equal(render('<a href="a.md">one https://example.com/x</a>'), '<a=a.md>one https://example.com/x</a>');
  });

  it('draws a list of HTML, which is the way a cell holds one', () => {
    assert.equal(render('<ul><li>one</li><li>two</li></ul>'), '<ul><li>one<li>two</ul>');
    assert.equal(render('Before <ul><li>**a**</li><li>[b](c.md) and `d`</li></ul> after'), 'Before <ul><li><strong>a</strong><li><a=c.md>b</a> and <code>d</code></ul> after');
    assert.equal(render('<ol start="3"><li>c</li><li>d</li></ol>'), '<ol=3><li>c<li>d</ol>');
    assert.equal(render('<OL START=1><LI>x</LI></OL> <ul start="7"><li>y</li></ul>'), '<ol><li>x</ol> <ul><li>y</ul>');
    assert.equal(render('<ul> <li>a</li> <li>b</li> </ul>'), '<ul><li>a<li>b</ul>', 'white space between the items is not text');
    assert.equal(render('  <ul><li>x</li></ul>  '), '<ul><li>x</ul>', 'alone in its cell');
    assert.equal(render('<ul><li><b>b</b> <img src="a.png"><br>next</li></ul>'), '<ul><li><strong>b</strong> <img=a.png|><br>next</ul>');
    assert.equal(render('<ul><li>$x^2$</li></ul>'), '<ul><li><math=x^2></ul>');
    assert.deepEqual(
      renderInline('<ol start="2" type="a" onclick="evil()" style="x"><li value="9" onclick="evil()">a</li></ol>'),
      [{ tag: 'ol', start: 2, items: [['a']] }],
      'nothing is taken from the tags of a list but the number it starts at',
    );
  });

  it('lets an item of such a list end at the next item, and hold another list', () => {
    assert.equal(render('<ul><li>one<li>two</ul>'), '<ul><li>one<li>two</ul>');
    assert.equal(render('<ul><li>a<ul><li>b</li><li>c</li></ul></li><li>d</li></ul>'), '<ul><li>a<ul><li>b<li>c</ul><li>d</ul>');
    assert.equal(render('<ol><li>a<ul><li>b</ul><li>c</ol>'), '<ol><li>a<ul><li>b</ul><li>c</ol>');
    assert.equal(render('<ul><li>a</li><li><ol start="2"><li>b</li></ol></li></ul>'), '<ul><li>a<li><ol=2><li>b</ol></ul>');
  });

  it('keeps as text a list that is not closed, has no item, or holds something outside its items', () => {
    for (const source of [
      '<ul><li>x</li>',
      '<ul></ul>',
      '<ul> </ul>',
      '<ul>text<li>x</li></ul>',
      '<ul><li>x</li>text</ul>',
      '<ul></li><li>x</li></ul>',
      '<ol><li>x</ul>',
      '<ul><li>x</li></ol>',
      '<li>x</li>',
      'a <ul><li>x</li> b',
    ]) {
      const nodes = renderInline(source);
      assert.ok(nodes.every((node) => typeof node === 'string'), source);
      assert.equal(nodes.join(''), source);
    }
    assert.deepEqual(renderInline('<ul><ul><li>x</li></ul></ul>'), ['<ul>', { tag: 'ul', items: [['x']] }, '</ul>'], 'the list inside is one; the tags around it are text');
    assert.equal(render('<ul><li>**a**'), '<ul><li><strong>a</strong>', 'what such a text holds is still read');
  });

  it('reads a list in a cell only: in the text of a paragraph its tags are text', () => {
    const text = 'See <ul><li>**one**</li></ul> here';
    const paragraph = parser.parse(text).topNode.firstChild;
    assert.ok(paragraph);
    assert.equal(flat(renderNode(paragraph, text)), 'See <ul><li><strong>one</strong></li></ul> here');
  });

  it('follows elements one inside the other down to a depth, and leaves what goes deeper as it is written', () => {
    const depthOf = (nodes: readonly InlineNode[]): number =>
      Math.max(
        0,
        ...nodes.map((node) => {
          if (typeof node === 'string') return 0;
          if ('items' in node) return 1 + Math.max(0, ...node.items.map(depthOf));
          return 'children' in node ? 1 + depthOf(node.children) : 0;
        }),
      );
    const texts = (nodes: readonly InlineNode[]): string[] =>
      nodes.flatMap((node) => {
        if (typeof node === 'string') return [node];
        if ('items' in node) return node.items.flatMap(texts);
        return 'children' in node ? texts(node.children) : [];
      });
    const elements = (depth: number): string => `${'<b>'.repeat(depth)}x${'</b>'.repeat(depth)}`;
    const lists = (depth: number): string => `${'<ul><li>'.repeat(depth)}x${'</li></ul>'.repeat(depth)}`;
    const marks = (depth: number): string => `${'*a _b '.repeat(depth / 2)}x${' b_ a*'.repeat(depth / 2)}`;

    assert.equal(depthOf(renderInline(elements(MAX_INLINE_DEPTH))), MAX_INLINE_DEPTH);
    assert.deepEqual(texts(renderInline(elements(MAX_INLINE_DEPTH))), ['x']);
    const deeper = renderInline(elements(MAX_INLINE_DEPTH + 2));
    assert.equal(depthOf(deeper), MAX_INLINE_DEPTH);
    assert.deepEqual(texts(deeper), ['<b>', '<b>', 'x', '</b>', '</b>']);

    assert.equal(depthOf(renderInline(lists(MAX_INLINE_DEPTH))), MAX_INLINE_DEPTH);
    const deeperLists = renderInline(lists(MAX_INLINE_DEPTH + 1));
    assert.equal(depthOf(deeperLists), MAX_INLINE_DEPTH);
    assert.deepEqual(texts(deeperLists), ['<ul>', '<li>', 'x', '</li>', '</ul>']);

    assert.equal(depthOf(renderInline(marks(MAX_INLINE_DEPTH))), MAX_INLINE_DEPTH);
    assert.equal(depthOf(renderInline(marks(MAX_INLINE_DEPTH + 8))), MAX_INLINE_DEPTH);
  });

  it('reads in good time a cell written to take forever', () => {
    const spent = stopwatch();
    const cells = [
      `${'<b>'.repeat(5000)}x`,
      `${'<b>'.repeat(2500)}x${'</b>'.repeat(2500)}`,
      `${'<ul><li>'.repeat(2500)}x${'</li></ul>'.repeat(2500)}`,
      // Lists that are none, one inside the other: each has text outside its items.
      `${'<ul><li>'.repeat(2000)}x${'</li>y</ul>'.repeat(2000)}`,
      `<ul>${'<li>x'.repeat(4000)}</ul>`,
      `${'<ul><li>x</li></ul>'.repeat(1000)}`,
      `${'<a href="x">'.repeat(2500)}x${'</a>'.repeat(2500)}`,
    ];
    for (const cell of cells) assert.ok(renderInline(cell).length > 0);
    assert.ok(spent() < 3000, `took ${spent()} ms`);
  });

  it('keeps as text any other HTML, and a tag without the one that goes with it', () => {
    for (const source of [
      '<span>x</span>',
      '<script>alert(1)</script>',
      '<svg onload=alert(1)>',
      '<b>never closed',
      'never opened</b>',
      '<b>a <i>b</b> c',
      '<constructor>x</constructor>',
      '<br',
    ]) {
      const nodes = renderInline(source);
      if (source === '<b>a <i>b</b> c') {
        assert.equal(flat(nodes), '<strong>a <i>b</strong> c', 'the element that is closed is drawn; the tag left open inside it is text');
        continue;
      }
      assert.ok(nodes.every((node) => typeof node === 'string'), source);
      assert.equal(nodes.join(''), source);
    }
  });

  it('keeps as text what would be a block outside a cell', () => {
    for (const source of ['# heading', '- item', '> quote', '1. one', '```', '---', '    indented']) {
      assert.deepEqual(renderInline(source), [source], source);
    }
  });

  it('produces nothing but text and the known elements', () => {
    const known = new Set(['em', 'strong', 'del', 'code', 'a', 'img', 'br', 'u', 'ins', 'mark', 'small', 'sub', 'sup', 'kbd', 'ul', 'ol']);
    const check = (nodes: readonly InlineNode[]): void => {
      for (const node of nodes) {
        if (typeof node === 'string') continue;
        assert.ok(known.has(node.tag), node.tag);
        if ('items' in node) for (const item of node.items) check(item);
        if ('children' in node) check(node.children);
      }
    };
    check(renderInline('<ul onclick="evil()"><li>a <span>s</span> <b>b</b></li><li><script>x</script><ol><li><iframe src=x></iframe></li></ol></li></ul>'));
    check(renderInline('**a** <i>b</i> [c](javascript:alert(1)) ![d](e) `f` ~~g~~ <https://h> &amp; \\* <br> <svg onload=x>'));
    check(renderInline('<kbd>k</kbd> <sub>1</sub> <sup>2</sup> <u>u</u> <ins>n</ins> <mark>m</mark> <small>s</small> <img src=a.png> <a href="x">y</a> <object data=x></object> <iframe src=x></iframe>'));
  });
});
