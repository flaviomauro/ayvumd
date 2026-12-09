import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { stopwatch } from './support/clock';
import {
  MAX_BLOCK_LENGTH,
  MAX_SPAN,
  cssSize,
  formatOf,
  hrefOf,
  imageOf,
  isVisible,
  listStart,
  parseFragment,
  readBlock,
  readOpener,
  readTag,
  tagEnd,
  type HtmlCell,
  type HtmlPart,
} from '../src/webview/htmlSubset';

/** A cell of a table written compactly: `<th=right cols=2 rows=3>…`, without the tag that closes it. */
function flatCell(cell: HtmlCell): string {
  const spans = `${cell.columns > 1 ? ` cols=${cell.columns}` : ''}${cell.rows > 1 ? ` rows=${cell.rows}` : ''}`;
  return `<${cell.header ? 'th' : 'td'}${cell.align ? `=${cell.align}` : ''}${spans}>${flat(cell.children)}`;
}

/**
 * The tree written compactly: `<strong>…</strong>`, `<a=href>…</a>`, `<img=src|alt|title|width|height>`,
 * `<p=center>…</p>`, `<ol=3><li>…<li>…</ol>` and
 * `<table=center><caption>…</caption><thead><tr><th>…<tbody><tr><td>…<tfoot><tr><td>…</table>`:
 * an item, a row, a cell and a part of a table are written without the tag that closes them.
 */
function flat(parts: readonly HtmlPart[]): string {
  return parts
    .map((part) => {
      if (typeof part === 'string') return part;
      if (part.tag === 'br') return '<br>';
      if (part.tag === 'note') return '<note>';
      if (part.tag === 'math') return '<math>';
      if (part.tag === 'img') return `<img=${part.src}|${part.alt}|${part.title ?? ''}|${part.width ?? ''}|${part.height ?? ''}>`;
      if (part.tag === 'a') return `<a=${part.href}>${flat(part.children)}</a>`;
      if (part.tag === 'details') {
        const summary = part.summary ? `<summary>${flat(part.summary)}</summary>` : '';
        return `<details${part.open ? ' open' : ''}>${summary}${flat(part.children)}</details>`;
      }
      if (part.tag === 'table') {
        const group = (name: string, rows: readonly HtmlCell[][]): string => (rows.length === 0 ? '' : `<${name}>${rows.map((cells) => `<tr>${cells.map(flatCell).join('')}`).join('')}`);
        const caption = part.caption ? `<caption>${flat(part.caption)}</caption>` : '';
        return `<table${part.centered ? '=center' : ''}>${caption}${group('thead', part.head)}${group('tbody', part.body)}${group('tfoot', part.foot)}</table>`;
      }
      if ('items' in part) {
        const items: readonly (readonly HtmlPart[])[] = part.items;
        return `<${part.tag}${part.start === undefined ? '' : `=${part.start}`}>${items.map((item) => `<li>${flat(item)}`).join('')}</${part.tag}>`;
      }
      const align = 'align' in part && part.align ? `=${part.align}` : '';
      return `<${part.tag}${align}>${flat(part.children)}</${part.tag}>`;
    })
    .join('');
}

const fragment = (html: string): string | null => {
  const parts = parseFragment(html);
  return parts ? flat(parts) : null;
};

const attributes = (source: string): [string, string][] | null => {
  const tag = readTag(source);
  return tag ? [...tag.attributes] : null;
};

describe('one tag of HTML', () => {
  it('is read for its name, in lower case, and for whether it closes', () => {
    assert.deepEqual(readTag('<kbd>'), { name: 'kbd', closing: false, attributes: new Map() });
    assert.deepEqual(readTag('</KBD>'), { name: 'kbd', closing: true, attributes: new Map() });
    assert.deepEqual(readTag('</kbd  >'), { name: 'kbd', closing: true, attributes: new Map() });
    assert.equal(readTag('<h1>')?.name, 'h1');
    assert.equal(readTag('<my-element>')?.name, 'my-element');
    for (const source of ['<br>', '<br/>', '<br />', '<BR />', '<br\n/>']) assert.equal(readTag(source)?.name, 'br', source);
  });

  it('is read for its attributes, however they are quoted', () => {
    assert.deepEqual(attributes('<img src="a b.png" alt=\'x "y"\' width=200 hidden>'), [
      ['src', 'a b.png'],
      ['alt', 'x "y"'],
      ['width', '200'],
      ['hidden', ''],
    ]);
    assert.deepEqual(attributes('<a HREF = "x.md"\n  Title="t">'), [
      ['href', 'x.md'],
      ['title', 't'],
    ]);
    assert.deepEqual(attributes('<a title="a > b" href="x">'), [
      ['title', 'a > b'],
      ['href', 'x'],
    ], 'a ">" inside quotes does not end the tag');
    assert.deepEqual(attributes('<img src="a&amp;b.png" alt="&lt;x&gt; &#65; &copy;">'), [
      ['src', 'a&b.png'],
      ['alt', `<x> A ${String.fromCodePoint(0xa9)}`],
    ]);
    assert.deepEqual(attributes('<img src="first.png" SRC="second.png">'), [['src', 'first.png']], 'the first of two counts');
    assert.deepEqual(attributes('<img src=a.png width=200/>'), [
      ['src', 'a.png'],
      ['width', '200/'],
    ], 'without a space, the "/" is part of a value that is not quoted, as in HTML');
    assert.deepEqual(attributes('</b>'), []);
  });

  it('is nothing unless it is exactly one well-formed tag', () => {
    const not = [
      '',
      '<',
      '<>',
      '</>',
      '< b>',
      '<b',
      'b>',
      '<b>x',
      'x<b>',
      '<1a>',
      '<b x=>',
      '<b "x">',
      '<b x="1>',
      '<b x=\'1">',
      '</b x>',
      '</b x="1">',
      '<a href="x"title="y">',
      '<a b>c>',
      '<a =b>',
      '<a b=c=d>',
      '<a b=`c`>',
      '<!-- c -->',
      '<!DOCTYPE html>',
      '<?php ?>',
    ];
    for (const source of not) assert.equal(readTag(source), null, JSON.stringify(source));
  });

  it('ends at its ">", unless another "<" comes first', () => {
    assert.equal(tagEnd('<b>x', 0), 3);
    assert.equal(tagEnd('a <b c="d">x', 2), 11);
    assert.equal(tagEnd('<a title="x > y">z', 0), 17);
    assert.equal(tagEnd("<a title='x > y'>z", 0), 17);
    assert.equal(tagEnd('<a title="x', 0), -1, 'never ends');
    assert.equal(tagEnd('<a', 0), -1);
    assert.equal(tagEnd('< a <b>', 0), -1, 'given up at the next "<"');
    assert.equal(tagEnd('<a title="x <b> y">', 0), -1, 'inside quotes too');
  });

  it('gives up fast on a text of many tags that never end', () => {
    // Each attempt stops at the next "<": the time grows with the text, not with its square.
    const text = '<a '.repeat(200_000);
    const spent = stopwatch();
    let from = 0;
    let ends = 0;
    while (from >= 0) {
      if (tagEnd(text, from) >= 0) ends += 1;
      from = text.indexOf('<', from + 1);
    }
    assert.equal(ends, 0);
    assert.ok(spent() < 1000, `took ${spent()} ms`);
  });
});

describe('the closed list of HTML', () => {
  it('knows the elements that only change the look of text', () => {
    const expected: [string, string][] = [
      ['b', 'strong'],
      ['strong', 'strong'],
      ['i', 'em'],
      ['em', 'em'],
      ['s', 'del'],
      ['del', 'del'],
      ['strike', 'del'],
      ['u', 'u'],
      ['ins', 'ins'],
      ['mark', 'mark'],
      ['small', 'small'],
      ['sub', 'sub'],
      ['sup', 'sup'],
      ['kbd', 'kbd'],
      ['code', 'code'],
    ];
    for (const [name, drawn] of expected) assert.equal(formatOf(name), drawn, name);
  });

  it('knows no other, a name that every object has included', () => {
    for (const name of ['span', 'font', 'script', 'style', 'B', 'constructor', 'toString', '__proto__', 'hasOwnProperty', '']) {
      assert.equal(formatOf(name), undefined, name);
    }
  });

  it('reads a size as a number of pixels or as a share of the width', () => {
    assert.equal(cssSize('200'), '200px');
    assert.equal(cssSize('200px'), '200px');
    assert.equal(cssSize('200PX'), '200px');
    assert.equal(cssSize(' 12 '), '12px');
    assert.equal(cssSize('50%'), '50%');
    assert.equal(cssSize('0'), '0px');
    assert.equal(cssSize('007'), '7px');
    for (const value of ['', 'auto', '1e3', '-5', '12.5', '200pt', '123456', 'calc(1px)', '100%;color:red', '10 20', '50 %', 'px']) {
      assert.equal(cssSize(value), '', JSON.stringify(value));
    }
  });

  it('takes five attributes from an image, and nothing else', () => {
    const tag = readTag('<img src=" docs/logo.png " alt="Logo" title="The logo" width="120" height="40%" onerror="alert(1)" style="x" class="y" id="z" srcset="evil.png 2x">');
    assert.deepEqual(imageOf(tag!), { src: 'docs/logo.png', alt: 'Logo', title: 'The logo', width: '120px', height: '40%' });
    assert.deepEqual(imageOf(readTag('<img src=a.png width=wide>')!), { src: 'a.png', alt: '', title: '', width: '', height: '' });
  });

  it('finds no image in a tag without an address, nor in any other tag', () => {
    for (const source of ['<img>', '<img src="">', '<img src="  ">', '<img alt="x">', '</img>', '<image src="a.png">', '<video src="a.mp4">']) {
      assert.equal(imageOf(readTag(source)!), null, source);
    }
  });

  it('takes the address from a link', () => {
    assert.equal(hrefOf(readTag('<a href=" other.md#part " target="_blank" onclick="x()">')!), 'other.md#part');
    assert.equal(hrefOf(readTag('<a name="top">')!), '');
    assert.equal(hrefOf(readTag('<a>')!), '');
  });

  it('takes from a numbered list the number it starts at, when it is not the first', () => {
    assert.equal(listStart(readTag('<ol start="3">')!), 3);
    assert.equal(listStart(readTag('<OL START=" 10 " type="a" reversed>')!), 10);
    assert.equal(listStart(readTag('<ol start="0">')!), 0);
    assert.equal(listStart(readTag('<ol start="-2">')!), -2);
    for (const source of ['<ol>', '<ol start>', '<ol start="1">', '<ol start="two">', '<ol start="1.5">', '<ol start="1e3">', '<ol start="12345678901">', '<ul start="5">', '<li start="5">']) {
      assert.equal(listStart(readTag(source)!), undefined, source);
    }
  });
});

describe('HTML on lines of its own', () => {
  it('is text, with its character references read', () => {
    assert.equal(fragment('just text'), 'just text');
    assert.equal(fragment('a &amp; b &lt;c&gt; &copy;'), `a & b <c> ${String.fromCodePoint(0xa9)}`);
    assert.equal(fragment('a > b'), 'a > b', 'a ">" alone is text');
    assert.equal(fragment(''), '');
  });

  it('is the elements of the list, one inside the other', () => {
    assert.equal(fragment('<b>bold <i>and <u>more</u></i></b> <kbd>Ctrl</kbd>+<KBD>C</KBD>'), '<strong>bold <em>and <u>more</u></em></strong> <kbd>Ctrl</kbd>+<kbd>C</kbd>');
    assert.equal(fragment('H<sub>2</sub>O x<sup>2</sup> <mark>m</mark> <small>s</small> <ins>n</ins> <del>d</del> <s>s</s> <strike>k</strike> <code>c</code>'), 'H<sub>2</sub>O x<sup>2</sup> <mark>m</mark> <small>s</small> <ins>n</ins> <del>d</del> <del>s</del> <del>k</del> <code>c</code>');
    assert.equal(fragment('one<br>two<br/>three<BR />four'), 'one<br>two<br>three<br>four');
  });

  it('is pictures, with the size they ask for', () => {
    assert.equal(fragment('<img src="logo.png" alt="Logo" width="120">'), '<img=logo.png|Logo||120px|>');
    assert.equal(fragment('<img src=a.png height=50% title="t"/>'), '<img=a.png||t||50%>');
  });

  it('is links, of which one that leads nowhere or is inside another is only what it holds', () => {
    assert.equal(fragment('<a href="https://example.com"><img src="badge.svg"></a>'), '<a=https://example.com><img=badge.svg||||></a>');
    assert.equal(fragment('<a name="top"></a>text'), 'text');
    assert.equal(fragment('<a id="x">named</a>'), 'named');
    assert.equal(fragment('<a href="a.md">one <a href="b.md">two</a></a>'), '<a=a.md>one two</a>');
    assert.equal(fragment('<a href="a.md"><b><a href="b.md">two</a></b></a>'), '<a=a.md><strong>two</strong></a>');
  });

  it('is paragraphs, divisions and headings, with the side they are aligned to', () => {
    assert.equal(fragment('<p align="center">\n  <img src="logo.png" width="100">\n</p>'), '<p=center>\n  <img=logo.png|||100px|>\n</p>');
    assert.equal(fragment('<div align=right><p>a</p><p align="LEFT">b</p></div>'), '<div=right><p>a</p><p=left>b</p></div>');
    assert.equal(fragment('<h1 align="center">Title</h1><h2>a</h2><h3>b</h3><h4>c</h4><h5>d</h5><h6>e</h6>'), '<h1=center>Title</h1><h2>a</h2><h3>b</h3><h4>c</h4><h5>d</h5><h6>e</h6>');
    assert.equal(fragment('<p align="justify" style="color:red" class="x" onclick="y()">t</p>'), '<p>t</p>', 'no other side, and no other attribute');
    assert.equal(fragment('<div><div><div>deep</div></div></div>'), '<div><div><div>deep</div></div></div>');
  });

  it('is sections that open and close, with their summary', () => {
    assert.equal(fragment('<details><summary>More</summary>text <b>here</b></details>'), '<details><summary>More</summary>text <strong>here</strong></details>');
    assert.equal(fragment('<details open>\n<summary><b>Title</b></summary>\n<p>a</p>\n</details>'), '<details open><summary><strong>Title</strong></summary>\n\n<p>a</p>\n</details>', 'the summary is told apart from what the section holds');
    assert.equal(fragment('<details>no summary</details>'), '<details>no summary</details>');
    assert.equal(fragment('<details><summary><h3>Heading</h3></summary>x</details>'), '<details><summary><h3>Heading</h3></summary>x</details>', 'a summary may be a heading');
    assert.equal(fragment('<details><summary>a</summary><details><summary>b</summary>c</details></details>'), '<details><summary>a</summary><details><summary>b</summary>c</details></details>');
  });

  it('is lists, of which a numbered one may say where it starts', () => {
    assert.equal(fragment('<ul><li>one</li><li>two <b>bold</b></li></ul>'), '<ul><li>one<li>two <strong>bold</strong></ul>');
    assert.equal(fragment('<ol start="3">\n  <li>three</li>\n  <li>four</li>\n</ol>'), '<ol=3><li>three<li>four</ol>', 'white space between the items is not text');
    assert.equal(fragment('<OL START="10"><LI>ten</LI></OL>'), '<ol=10><li>ten</ol>');
    assert.equal(fragment('<ol start="1"><li>x</li></ol><ol start="two"><li>y</li></ol>'), '<ol><li>x</ol><ol><li>y</ol>');
    assert.equal(fragment('<ul start="5" type="square"><li value="9">x</li></ul>'), '<ul><li>x</ul>', 'a list of marks starts nowhere, and an item has no number of its own');
  });

  it('is items that hold text, blocks and other lists', () => {
    assert.equal(fragment('<ul><li>a<ul><li>b</li></ul></li><li>c</li></ul>'), '<ul><li>a<ul><li>b</ul><li>c</ul>');
    assert.equal(fragment('<ul><li><p>para</p><div align="center">x</div><h3>t</h3></li></ul>'), '<ul><li><p>para</p><div=center>x</div><h3>t</h3></ul>');
    assert.equal(fragment('<ol><li><details><summary>S</summary>in</details></li><li><img src="a.png"></li></ol>'), '<ol><li><details><summary>S</summary>in</details><li><img=a.png||||></ol>');
    assert.equal(fragment('<div><ul><li>in a division</li></ul></div>'), '<div><ul><li>in a division</ul></div>');
    assert.equal(fragment('<details><summary>S</summary><ul><li>in a section</li></ul></details>'), '<details><summary>S</summary><ul><li>in a section</ul></details>');
  });

  it('lets an item end at the next item and with its list, as HTML does', () => {
    assert.equal(fragment('<ul>\n<li>one\n<li>two\n</ul>'), '<ul><li>one\n<li>two\n</ul>');
    assert.equal(fragment('<ul><li>a<ul><li>b<li>c</ul><li>d</ul>'), '<ul><li>a<ul><li>b<li>c</ul><li>d</ul>');
    assert.equal(fragment('<ol><li>a</li><li>b</ol>'), '<ol><li>a<li>b</ol>');
  });

  it('is nothing when a list holds anything but its items, or an item is not in a list', () => {
    const not = [
      '<ul>text<li>x</li></ul>',
      '<ul><li>x</li>text</ul>',
      '<ul><p>x</p></ul>',
      '<ul><b>x</b></ul>',
      '<ul><ul><li>x</li></ul></ul>',
      '<ul><br><li>x</li></ul>',
      '<ul><img src="a.png"></ul>',
      '<li>x</li>',
      '<p><li>x</li></p>',
      '<div><li>x</li></div>',
      '<ul><li>x</ul></li>',
      '<ol><li>x</ul>',
      '<ul><li>x',
      '<ul><li><b>x<li>y</b></ul>',
      '<p><ul><li>x</li></ul></p>',
      '<b><ul><li>x</li></ul></b>',
      '<h2><ol><li>x</li></ol></h2>',
      '<a href="x"><ul><li>x</li></ul></a>',
      '<details><summary><ul><li>x</li></ul></summary></details>',
      '<ul><li><span>x</span></li></ul>',
    ];
    for (const html of not) assert.equal(fragment(html), null, html);
    assert.equal(fragment('<ul><!-- nothing yet --></ul>'), '<ul></ul>', 'a comment is not something a list holds');
  });

  it('is text kept as it is written, with its line breaks and with what changes its look', () => {
    assert.equal(fragment('<pre>\nline one\n  line two\n</pre>'), '<pre>line one\n  line two\n</pre>', 'the line break after the tag only sets the text apart from it');
    assert.equal(fragment('<pre>\r\nx</pre>'), '<pre>x</pre>');
    assert.equal(fragment('<pre>\n\nx</pre>'), '<pre>\nx</pre>', 'the first line break, and no other');
    assert.equal(fragment('<pre>a <b>b</b> &lt;c&gt;\n<a href="x.md">d</a></pre>'), '<pre>a <strong>b</strong> <c>\n<a=x.md>d</a></pre>');
    assert.equal(fragment('<pre><code>x = 1\n</code></pre>'), '<pre><code>x = 1\n</code></pre>');
    assert.equal(fragment('<div><pre>in a division</pre></div><ul><li><pre>in an item</pre></li></ul>'), '<div><pre>in a division</pre></div><ul><li><pre>in an item</pre></ul>');
    for (const html of ['<pre><p>x</p></pre>', '<pre><div>x</div></pre>', '<pre><pre>x</pre></pre>', '<pre><ul><li>x</li></ul></pre>', '<p><pre>x</pre></p>', '<b><pre>x</pre></b>', '<pre>x', '<pre><span>x</span></pre>']) {
      assert.equal(fragment(html), null, html);
    }
  });

  it('is tables: rows of cells, with a caption, a heading and a foot', () => {
    assert.equal(fragment('<table><tr><td>x</td></tr></table>'), '<table><tbody><tr><td>x</table>');
    assert.equal(
      fragment(
        [
          '<table align="center">',
          '  <caption>Sales in <b>2024</b></caption>',
          '  <thead align="right"><tr><th>Item</th><th align="left">Price</th></tr></thead>',
          '  <tbody>',
          '    <tr align="center"><td rowspan="2">A</td><td>1</td></tr>',
          '    <tr><td colspan=2 align=right>2</td></tr>',
          '  </tbody>',
          '  <tfoot><tr><td>Total</td><td>3</td></tr></tfoot>',
          '</table>',
        ].join('\n'),
      ),
      '<table=center><caption>Sales in <strong>2024</strong></caption><thead><tr><th=right>Item<th=left>Price<tbody><tr><td=center rows=2>A<td=center>1<tr><td=right cols=2>2<tfoot><tr><td>Total<td>3</table>',
    );
    assert.equal(fragment('<TABLE ALIGN="Center"><TR><TH>h</TH></TR></TABLE>'), '<table=center><tbody><tr><th>h</table>');
    assert.equal(fragment('<table align="right" width="100%" border="1"><tr><td>x</td></tr></table>'), '<table><tbody><tr><td>x</table>', 'a table stands in the middle or where it is written');
    // Its parts are kept in the order of a table, whatever the order they are written in.
    assert.equal(
      fragment('<table><tfoot><tr><td>f</td></tr></tfoot><tr><td>b1</td></tr><tbody><tr><td>b2</td></tr></tbody><thead><tr><th>h</th></tr></thead><tbody><tr><td>b3</td></tr></tbody></table>'),
      '<table><thead><tr><th>h<tbody><tr><td>b1<tr><td>b2<tr><td>b3<tfoot><tr><td>f</table>',
    );
  });

  it('is cells that hold text, blocks, lists and other tables, and take the columns and rows they say', () => {
    assert.equal(
      fragment('<table><tr><td><p align="center">p</p><ul><li>i</li></ul><pre>t</pre></td><th><table><tr><td>in</td></tr></table></th></tr></table>'),
      '<table><tbody><tr><td><p=center>p</p><ul><li>i</ul><pre>t</pre><th><table><tbody><tr><td>in</table></table>',
    );
    assert.equal(fragment('<table><tr><td colspan="3" rowspan="2">a</td><td COLSPAN=" 4 ">b</td></tr></table>'), '<table><tbody><tr><td cols=3 rows=2>a<td cols=4>b</table>');
    assert.equal(
      fragment('<table><tr><td colspan="5000" rowspan="99999999999999999999">a</td></tr></table>'),
      `<table><tbody><tr><td cols=${MAX_SPAN} rows=${MAX_SPAN}>a</table>`,
      'no cell takes more than a table may have',
    );
    for (const span of ['0', '1', '-2', '2.5', 'two', '', '2px', '1e3']) {
      assert.equal(fragment(`<table><tr><td colspan="${span}" rowspan="${span}">a</td></tr></table>`), '<table><tbody><tr><td>a</table>', span);
    }
  });

  it('lets a cell, a row and a part of a table end where the next starts, as HTML does', () => {
    assert.equal(fragment('<table>\n<tr><th>A<th>B\n<tr><td>1<td>2\n</table>'), '<table><tbody><tr><th>A<th>B\n<tr><td>1<td>2\n</table>');
    assert.equal(fragment('<table><thead><tr><th>h<tbody><tr><td>b<tfoot><tr><td>f</table>'), '<table><thead><tr><th>h<tbody><tr><td>b<tfoot><tr><td>f</table>');
    assert.equal(fragment('<table><tbody><tr><td>a</tbody></table>'), '<table><tbody><tr><td>a</table>');
    assert.equal(fragment('<table><tr><td>a<table><tr><td>in</table><td>b</table>'), '<table><tbody><tr><td>a<table><tbody><tr><td>in</table><td>b</table>', 'the table inside ends alone');
    assert.equal(fragment('<table><tr><td>a<ul><li>i</ul><td>b</table>'), '<table><tbody><tr><td>a<ul><li>i</ul><td>b</table>');
  });

  it('reads the columns of a table, and draws nothing for them', () => {
    assert.equal(fragment('<table><colgroup><col span="2" width="40"><col></colgroup><tr><td>x</td></tr></table>'), '<table><tbody><tr><td>x</table>');
    assert.equal(fragment('<table><col width="100"><col/><tr><td>x</td></tr></table>'), '<table><tbody><tr><td>x</table>');
    assert.equal(fragment('<table><caption>c</caption><colgroup><col><thead><tr><th>h</table>'), '<table><caption>c</caption><thead><tr><th>h</table>', 'they end where a row or a part of the table starts');
    const not = [
      '<col>',
      '<colgroup><col></colgroup>',
      '<table><tr><col><td>x</td></tr></table>',
      '<table><tr><td><col>x</td></tr></table>',
      '<table><colgroup>text</colgroup></table>',
      '<table><colgroup><tr><td>x</td></tr></colgroup></table>',
      '<table><colgroup><b>x</b></colgroup></table>',
      '<table></col></table>',
    ];
    for (const html of not) assert.equal(fragment(html), null, html);
  });

  it('is nothing when a table holds anything but its parts, or a part is where it may not be', () => {
    const not = [
      '<table>text<tr><td>x</td></tr></table>',
      '<table><tr>text<td>x</td></tr></table>',
      '<table><tr><td>x</td>text</tr></table>',
      '<table><tbody>text</tbody></table>',
      '<table><td>x</td></table>',
      '<table><tbody><td>x</td></tbody></table>',
      '<table><p>x</p></table>',
      '<table><tr><p>x</p></tr></table>',
      '<table><br></table>',
      '<table><tr><td>x</td></tr><caption>late</caption></table>',
      '<table><caption>a</caption><caption>b</caption></table>',
      '<table><caption><p>x</p></caption></table>',
      '<table><caption>c<tr><td>x</td></tr></table>',
      '<table><thead><thead><tr><th>h</th></tr></thead></thead></table>',
      '<table><tr><td>x</td></tr>',
      '<table><tr><td>x</td></tr></tbody></table>',
      '<table><tr><td>a</td><td>b</tr><tr><td>c</tbody></table>',
      '<table><tr><td><span>x</span></td></tr></table>',
      '<tr><td>x</td></tr>',
      '<td>x</td>',
      '<th>x</th>',
      '<tbody><tr><td>x</td></tr></tbody>',
      '<caption>x</caption>',
      '<div><tr><td>x</td></tr></div>',
      '<ul><li><td>x</td></li></ul>',
      '<p><table><tr><td>x</td></tr></table></p>',
      '<b><table><tr><td>x</td></tr></table></b>',
      '<a href="x"><table><tr><td>x</td></tr></table></a>',
      '<details><summary><table><tr><td>x</td></tr></table></summary></details>',
      '<table><tr><td><summary>x</summary></td></tr></table>',
      '<table><tr><td>x</td></table></tr>',
    ];
    for (const html of not) assert.equal(fragment(html), null, html);
  });

  it('does not show comments', () => {
    assert.equal(fragment('a<!-- hidden <b> -->b'), 'ab');
    assert.equal(fragment('<p><!-- one --><!-- two -->x</p>'), '<p>x</p>');
    assert.equal(fragment('<table><!-- a --><tr><!-- b --><td>x<!-- c --></td></tr></table>'), '<table><tbody><tr><td>x</table>');
  });

  it('is nothing when an element is not on the list', () => {
    const not = [
      '<span>x</span>',
      '<script>alert(1)</script>',
      '<style>p { color: red }</style>',
      '<iframe src="https://example.com"></iframe>',
      '<svg onload="alert(1)"></svg>',
      '<dl><dt>x</dt><dd>y</dd></dl>',
      '<blockquote>x</blockquote>',
      '<center>x</center>',
      '<font color="red">x</font>',
      '<hr>',
      '<textarea>x</textarea>',
      '<video src="a.mp4"></video>',
      '<object data="x"></object>',
      '<form action="x"><input></form>',
      '<p>fine</p><blink>x</blink>',
      '<constructor>x</constructor>',
      '<b>x</b><!DOCTYPE html>',
      '<?xml version="1.0"?>',
    ];
    for (const html of not) assert.equal(fragment(html), null, html);
  });

  it('is nothing when an element is not closed, or is closed out of turn', () => {
    const not = [
      '<b>x',
      'x</b>',
      '<b><i>x</b></i>',
      '<p>one<p>two',
      '<div>x</p>',
      '<details><summary>x</details>',
      '</br>',
      '<b>x</B >y</b>',
    ];
    for (const html of not) assert.equal(fragment(html), null, html);
  });

  it('is nothing when a "<" does not start a tag, or a comment does not end', () => {
    for (const html of ['a < b', 'x <', '<b x="1>y</b>', 'a <!-- never ends', '<img src="a.png" alt="a<b">']) {
      assert.equal(fragment(html), null, html);
    }
  });

  it('is nothing when an element is where it may not be', () => {
    const not = [
      '<b><p>x</p></b>',
      '<a href="x"><div>y</div></a>',
      '<p><p>x</p></p>',
      '<p><div>x</div></p>',
      '<h1><p>x</p></h1>',
      '<p><details>x</details></p>',
      '<summary>alone</summary>',
      '<div><summary>x</summary></div>',
      '<details>text first<summary>x</summary></details>',
      '<details><summary>a</summary><summary>b</summary></details>',
      '<details><summary><p>x</p></summary></details>',
      '<details><summary><div>x</div></summary></details>',
      '<details><summary><details>x</details></summary></details>',
      '<img alt="no address">',
    ];
    for (const html of not) assert.equal(fragment(html), null, html);
  });

  it('is nothing when it has too many elements or goes too deep', () => {
    assert.notEqual(fragment('<br>'.repeat(2000)), null);
    assert.equal(fragment('<br>'.repeat(2001)), null);
    const nested = (depth: number): string => `${'<div>'.repeat(depth)}x${'</div>'.repeat(depth)}`;
    assert.notEqual(fragment(nested(32)), null);
    assert.equal(fragment(nested(33)), null);
    // A tag that is not written counts for nothing: a row and a cell that end by themselves are two elements, not four.
    const rows = (count: number): string => `<table>${'<tr><td>x'.repeat(count)}</table>`;
    assert.notEqual(fragment(rows(999)), null);
    assert.equal(fragment(rows(1000)), null);
    // A list inside a list is two levels down: the list and its item.
    const lists = (depth: number): string => `${'<ul><li>'.repeat(depth)}x${'</ul>'.repeat(depth)}`;
    assert.notEqual(fragment(lists(16)), null);
    assert.equal(fragment(lists(17)), null);
  });

  it('reads in good time a table and a list written to take forever', () => {
    const spent = stopwatch();
    assert.equal(fragment(`<table>${'<tr><td>'.repeat(5000)}`), null);
    assert.equal(fragment(`${'<ul><li>'.repeat(5000)}x`), null);
    assert.equal(fragment(`<table><tr>${'<td><table><tr>'.repeat(3000)}`), null);
    assert.notEqual(fragment(`<ul>${'<li>x'.repeat(1998)}</ul>`), null);
    assert.ok(spent() < 1000, `took ${spent()} ms`);
  });

  it('produces nothing but text and the elements of the list, with the attributes of the list', () => {
    const known: Record<string, string[]> = {
      strong: ['children', 'tag'],
      em: ['children', 'tag'],
      del: ['children', 'tag'],
      u: ['children', 'tag'],
      ins: ['children', 'tag'],
      mark: ['children', 'tag'],
      small: ['children', 'tag'],
      sub: ['children', 'tag'],
      sup: ['children', 'tag'],
      kbd: ['children', 'tag'],
      code: ['children', 'tag'],
      br: ['tag'],
      img: ['alt', 'height', 'src', 'tag', 'title', 'width'],
      a: ['children', 'href', 'tag'],
      p: ['align', 'children', 'tag'],
      div: ['align', 'children', 'tag'],
      h1: ['align', 'children', 'tag'],
      h2: ['align', 'children', 'tag'],
      details: ['children', 'open', 'summary', 'tag'],
      pre: ['children', 'tag'],
      ul: ['items', 'tag'],
      ol: ['items', 'start', 'tag'],
      table: ['body', 'caption', 'centered', 'foot', 'head', 'tag'],
    };
    const cell = ['align', 'children', 'columns', 'header', 'rows'];
    let cells = 0;
    const check = (parts: readonly HtmlPart[]): void => {
      for (const part of parts) {
        if (typeof part === 'string') continue;
        assert.ok(Object.hasOwn(known, part.tag), part.tag);
        assert.deepEqual(Object.keys(part).sort(), known[part.tag], part.tag);
        if (part.tag === 'table') {
          if (part.caption) check(part.caption);
          for (const one of [...part.head, ...part.body, ...part.foot].flat()) {
            assert.deepEqual(Object.keys(one).sort(), cell);
            cells += 1;
            check(one.children);
          }
        }
        if ('items' in part) for (const item of part.items) check(item);
        if ('summary' in part && part.summary) check(part.summary);
        if ('children' in part) check(part.children);
      }
    };
    const parts = parseFragment(
      '<div align="center" onclick="evil()" style="position:fixed" class="x" id="y" data-z="1">' +
        '<h1 contenteditable>T</h1><h2 hidden>U</h2>' +
        '<p dir="rtl"><b class="c">b</b><i>i</i><s>s</s><u>u</u><ins>n</ins><mark>m</mark><small>l</small><sub>1</sub><sup>2</sup><kbd>k</kbd><code>c</code><br clear="all">' +
        '<img src="a.png" onerror="evil()" onload="evil()" srcset="b.png 2x" usemap="#m" loading="eager">' +
        '<a href="javascript:evil()" target="_blank" ping="https://example.com" download>go</a></p>' +
        '<details ontoggle="evil()" name="n"><summary accesskey="s">S</summary>text</details>' +
        '<table onclick="evil()" style="position:fixed" border="1" width="100%" bgcolor="red" id="t" class="c"><caption style="x" onclick="evil()">c</caption>' +
        '<colgroup span="2" style="x"><col style="width:100px" onload="evil()"></colgroup>' +
        '<thead style="x" onclick="evil()"><tr style="x" bgcolor="red" onclick="evil()"><th scope="col" style="x" width="10" onclick="evil()" abbr="a">h</th></tr></thead>' +
        '<tbody><tr><td colspan="2" rowspan="2" headers="x" style="x" nowrap onmouseover="evil()">d</td></tr></tbody>' +
        '<tfoot><tr><td valign="top" height="900" background="https://example.com/t.png">f</td></tr></tfoot></table>' +
        '<ul type="square" style="x" onclick="evil()"><li value="3" style="x" onclick="evil()">i</li></ul>' +
        '<ol start="4" reversed type="a" onclick="evil()"><li>j</li></ol>' +
        '<pre style="x" onclick="evil()" contenteditable>p</pre>' +
        '</div>',
    );
    assert.ok(parts);
    check(parts);
    assert.equal(cells, 3);
    // An address is kept as it is written: what a click on it may do is decided when it is followed.
    assert.match(flat(parts), /<a=javascript:evil\(\)>go<\/a>/);
  });

  it('is seen when it has text, a picture, a line break, a section, an item of a list or a cell of a table', () => {
    const seen = (html: string): boolean => isVisible(parseFragment(html)!);
    for (const html of ['x', '<p>x</p>', '<img src="a.png">', '<br>', '<div><p><b>x</b></p></div>', '<details></details>', '<a href="x">y</a>']) {
      assert.equal(seen(html), true, html);
    }
    for (const html of ['<ul><li>x</li></ul>', '<ol><li></li></ol>', '<table><tr><td>x</td></tr></table>', '<table><tr><td></td></tr></table>', '<table><caption>c</caption></table>', '<pre>x</pre>', '<div><ul><li>x</ul></div>']) {
      assert.equal(seen(html), true, html);
    }
    for (const html of ['', '  \n ', '<p></p>', '<div> <p> </p> </div>', '<a name="top"></a>', '<b></b>', '<!-- c -->', '<a href="x"></a>']) {
      assert.equal(seen(html), false, html);
    }
    for (const html of ['<ul></ul>', '<ol>\n</ol>', '<table></table>', '<table><tr></tr></table>', '<table><thead></thead><tbody></tbody></table>', '<table><caption> </caption></table>', '<table><colgroup><col></colgroup></table>', '<pre></pre>', '<pre>\n</pre>']) {
      assert.equal(seen(html), false, html);
    }
  });
});

describe('the lines of a block of HTML', () => {
  const pieces = (text: string): string[] =>
    readBlock(text).map((piece) => `${piece.kind}${piece.kind === 'open' && piece.open ? '+' : ''}:${JSON.stringify(text.slice(piece.from, piece.to))}`);

  it('are drawn as one piece when everything in them is on the list', () => {
    assert.deepEqual(pieces('<p align="center">\n  <img src="logo.png" width="100">\n</p>'), ['html:"<p align=\\"center\\">\\n  <img src=\\"logo.png\\" width=\\"100\\">\\n</p>"']);
    assert.deepEqual(pieces('<img src="a.png" width="50%">'), ['html:"<img src=\\"a.png\\" width=\\"50%\\">"']);
    assert.deepEqual(pieces('<br>'), ['html:"<br>"']);
    assert.deepEqual(pieces('<details><summary>S</summary>text</details>'), ['html:"<details><summary>S</summary>text</details>"'], 'a section written on one line');
    assert.deepEqual(pieces('<table>\n<tr><td>x</td></tr>\n</table>'), ['html:"<table>\\n<tr><td>x</td></tr>\\n</table>"']);
    assert.deepEqual(pieces('<ul>\n<li>one\n<li>two\n</ul>'), ['html:"<ul>\\n<li>one\\n<li>two\\n</ul>"']);
    assert.deepEqual(pieces('<pre>\nkept\n\n  as it is\n</pre>'), ['html:"<pre>\\nkept\\n\\n  as it is\\n</pre>"'], 'with the empty lines it may hold');
  });

  it('are not drawn when something is not on the list, or nothing would be seen', () => {
    const not = [
      '<table>\n<tr><td><span>x</span></td></tr>\n</table>',
      '<table>\n</table>',
      '<table>\n<tr><td>never closed',
      '<ul>\n</ul>',
      '<ul>\n<li>never closed',
      '<div>',
      '</div>',
      '<script>\nalert(1)\n</script>',
      '<a name="top"></a>',
      '<div></div>',
      '',
      '<p>one\n<span>two</span></p>',
    ];
    for (const text of not) assert.deepEqual(pieces(text), [], JSON.stringify(text));
  });

  it('are the start of a section: "<details>" and the summary after it', () => {
    assert.deepEqual(pieces('<details>\n<summary>Title</summary>'), ['open:"<details>\\n<summary>Title</summary>"']);
    assert.deepEqual(pieces('<details><summary>Title</summary>'), ['open:"<details><summary>Title</summary>"']);
    assert.deepEqual(pieces('<details open>\n  <summary>\n    <b>Title</b>\n  </summary>'), ['open+:"<details open>\\n  <summary>\\n    <b>Title</b>\\n  </summary>"']);
    assert.deepEqual(pieces('<details>'), ['open:"<details>"']);
    assert.deepEqual(pieces('  <DETAILS OPEN="" class="x">  \n  <SUMMARY id="s">T</SUMMARY>  '), ['open+:"  <DETAILS OPEN=\\"\\" class=\\"x\\">  \\n  <SUMMARY id=\\"s\\">T</SUMMARY>  "']);
    assert.deepEqual(pieces('<details> <summary><h2>Big</h2></summary>'), ['open:"<details> <summary><h2>Big</h2></summary>"']);
  });

  it('are the end of a section: "</details>" alone on its line', () => {
    assert.deepEqual(pieces('</details>'), ['close:"</details>"']);
    assert.deepEqual(pieces('  </DETAILS >  '), ['close:"  </DETAILS >  "']);
    assert.deepEqual(pieces('</details> x'), []);
    assert.deepEqual(pieces('x </details>'), []);
  });

  it('may be the end of one section and the start of the next', () => {
    assert.deepEqual(pieces('</details>\n<details>\n<summary>B</summary>'), ['close:"</details>"', 'open:"<details>\\n<summary>B</summary>"']);
  });

  it('may hold, between the two ends, lines that are drawn and lines that are not', () => {
    assert.deepEqual(pieces('<details>\n<summary>T</summary>\nplain <b>text</b>\n</details>'), [
      'open:"<details>\\n<summary>T</summary>"',
      'html:"plain <b>text</b>"',
      'close:"</details>"',
    ]);
    assert.deepEqual(pieces('<details>\n<table><tr><td>x</td></tr></table>\n</details>\n<p>after</p>'), [
      'open:"<details>"',
      'html:"<table><tr><td>x</td></tr></table>"',
      'close:"</details>"',
      'html:"<p>after</p>"',
    ]);
    assert.deepEqual(pieces('<details>\n<span>x</span>\n</details>\n<p>after</p>'), ['open:"<details>"', 'close:"</details>"', 'html:"<p>after</p>"']);
    assert.deepEqual(pieces('<details>\n<!-- hidden -->\n</details>'), ['open:"<details>"', 'close:"</details>"'], 'a comment is read, and not seen');
    assert.deepEqual(pieces('<p>before</p>\n<details>\n<summary>T</summary>'), ['html:"<p>before</p>"', 'open:"<details>\\n<summary>T</summary>"']);
  });

  it('are one piece, drawn whole, when a section is inside what the lines around it open', () => {
    const whole = (text: string): string[] => [`html:${JSON.stringify(text)}`];
    for (const text of [
      '<ul>\n<li>\n<details>\n<summary>S</summary>\ntext\n</details>\n</li>\n</ul>',
      '<table>\n<tr><td>\n<details>\n<summary>S</summary>\ntext\n</details>\n</td></tr>\n</table>',
      '<div align="center">\n<details open>\n<summary>S</summary>\ntext\n</details>\n</div>',
      '<ul>\n<li>one\n<details>\n<summary>S</summary>\n</details>\n</ul>',
    ]) {
      assert.deepEqual(pieces(text), whole(text), JSON.stringify(text));
    }
    // Not when the block cannot be read whole: the section is then told apart, as it is anywhere.
    assert.deepEqual(pieces('<div align="center">\n<details>\n<summary>S</summary>'), ['open:"<details>\\n<summary>S</summary>"']);
    assert.deepEqual(pieces('<ul>\n<li>\n<details>\n<summary>S</summary>\n<span>x</span>\n</details>\n</li>\n</ul>'), ['open:"<details>\\n<summary>S</summary>"', 'close:"</details>"']);
    assert.deepEqual(pieces('</details>\n</li>\n</ul>'), ['close:"</details>"']);
  });

  it('are not the start of a section when something else is on the line, or the summary cannot be read', () => {
    const not = [
      '<details>text',
      '<details><summary>T</summary>text',
      '<details>\n<summary>T</summary> text',
      '<details><summary>never closed',
      '<details><summary><span>x</span></summary>',
      '<details><summary><p>x</p></summary>',
      '<details\nopen>',
      '<details open',
      '<detailsx>',
      '<details><summary x="1>T</summary>',
    ];
    for (const text of not) assert.deepEqual(pieces(text).filter((piece) => piece.startsWith('open')), [], JSON.stringify(text));
  });

  it('are left alone when the block is very long', () => {
    const long = `<p>${'x'.repeat(MAX_BLOCK_LENGTH)}</p>`;
    assert.deepEqual(readBlock(long), []);
    assert.equal(readBlock(`<p>${'x'.repeat(MAX_BLOCK_LENGTH - 7)}</p>`).length, 1);
  });

  it('give the start of a section its summary and whether it starts open', () => {
    const opener = (text: string): string | null => {
      const read = readOpener(text);
      return read ? `${read.open ? 'open' : 'closed'}|${flat(read.summary)}` : null;
    };
    assert.equal(opener('<details>\n<summary>Title <b>x</b></summary>'), 'closed|Title <strong>x</strong>');
    assert.equal(opener('<details open><summary>T</summary>'), 'open|T');
    assert.equal(opener('<details>'), 'closed|');
    assert.equal(opener('<details>\n<summary>T</summary>\nmore'), null, 'the lines of the start, and no other');
    assert.equal(opener('<p>x</p>'), null);
    assert.equal(opener(''), null);
  });
});
