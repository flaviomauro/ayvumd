import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { scanFootnotes } from '../src/webview/livePreview/footnotes';
import { scanReferences } from '../src/webview/livePreview/references';
import { MAX_NESTING } from '../src/webview/markdownHtml';
import { MARKDOWN_SOURCE, markdownToHtml, PLAIN_COPY, webAddress, writeToClipboard, type CopyContext, type CopyTarget } from '../src/webview/richCopy';

const html = (markdown: string, context: Partial<CopyContext> = {}): string => markdownToHtml(markdown, { ...PLAIN_COPY, ...context });
/** The same with the link definitions and the notes of a whole document, of which `markdown` is a part. */
const within = (document: string, markdown: string): string => {
  const lines = document.split('\n');
  return html(markdown, { references: scanReferences(lines), footnotes: scanFootnotes(lines) });
};
const CELL = 'border:1px solid #999;padding:4px 8px';

describe('Markdown copied as formatted text', () => {
  it('writes headings, paragraphs and rules', () => {
    assert.equal(html('# One\n\n## Two ##\n\nText\nthat goes on.\n\nThree\n=====\n\nFour\n----\n\n***\n'), [
      '<h1>One</h1>',
      '<h2>Two</h2>',
      '<p>Text\nthat goes on.</p>',
      '<h1>Three</h1>',
      '<h2>Four</h2>',
      '<hr>',
    ].join('\n'));
    assert.equal(html('###### Six'), '<h6>Six</h6>');
    assert.equal(html('#'), '<h1></h1>');
  });

  it('writes what changes the look of text', () => {
    assert.equal(
      html('**bold**, *italic*, ***both***, ~~gone~~, `a < b` and <kbd>Ctrl</kbd>+<u>u</u>'),
      '<p><strong>bold</strong>, <em>italic</em>, <em><strong>both</strong></em>, <del>gone</del>, <code>a &lt; b</code> and <kbd>Ctrl</kbd>+<u>u</u></p>',
    );
    assert.equal(html('one  \ntwo\\\nthree'), '<p>one<br>two<br>three</p>');
    assert.equal(html('\\*not italic\\* &copy; &amp; 1 < 2 > 0'), `<p>*not italic* ${String.fromCodePoint(0xa9)} &amp; 1 &lt; 2 &gt; 0</p>`);
  });

  it('keeps the links that lead somewhere from anywhere, and the text of the others', () => {
    assert.equal(
      html('[site](https://example.com/a?b=1&c=2 "title"), <https://example.org>, www.example.net and [mail](mailto:someone@example.com)'),
      '<p><a href="https://example.com/a?b=1&amp;c=2">site</a>, <a href="https://example.org">https://example.org</a>, ' +
        '<a href="https://www.example.net">www.example.net</a> and <a href="mailto:someone@example.com">mail</a></p>',
    );
    // A file of the project, a section of the document: nothing to follow from a mail or a document.
    assert.equal(html('[guide](docs/guide.md), [above](#top), [up](../README.md "t") and [odd](<my file.md>)'), '<p>guide, above, up and odd</p>');
    // An address is never one that runs something.
    assert.equal(html('[x](javascript:alert(1)) [y](data:text/html,<b>) [z](vscode://file/a) [w](file:///etc/passwd)'), '<p>x y z w</p>');
    assert.equal(html('[**bold** link](https://example.com)'), '<p><a href="https://example.com"><strong>bold</strong> link</a></p>');
  });

  it('takes the address of a link by reference from the document the text is part of', () => {
    const document = 'See [the site][s] and [this].\n\n[s]: https://example.com/s\n[this]: <https://example.com/this page>\n';
    assert.equal(within(document, 'See [the site][s] and [this].'), '<p>See <a href="https://example.com/s">the site</a> and this.</p>');
    // Copied without the document knowing the label, it stays as it is written.
    assert.equal(html('See [the site][s].'), '<p>See [the site][s].</p>');
    // The definitions themselves are for the document, not for who reads it.
    assert.equal(within(document, document), '<p>See <a href="https://example.com/s">the site</a> and this.</p>');
  });

  it('keeps the pictures of the web and says what the others show', () => {
    assert.equal(
      html('![a chart](https://example.com/c.png) ![the logo](img/logo.png) ![](img/plain.png?raw=1) <img src="https://example.com/i.png" alt="i" width="120" title="tip">'),
      '<p><img src="https://example.com/c.png" alt="a chart"> the logo plain.png <img src="https://example.com/i.png" alt="i" title="tip" style="width:120px"></p>',
    );
    // The name of a file, however its folders are written.
    assert.equal(html('![](C:\\pics\\h.png) ![](..\\img\\i.png)'), '<p>h.png i.png</p>');
  });

  it('never writes what the document says as HTML of its own', () => {
    assert.equal(html('A <script>alert(1)</script> and <b>bold</b>'), '<p>A &lt;script&gt;alert(1)&lt;/script&gt; and <strong>bold</strong></p>');
    assert.equal(html('<script>alert(1)</script> and <b>bold</b>'), '<p>&lt;script&gt;alert(1)&lt;/script&gt; and &lt;b&gt;bold&lt;/b&gt;</p>');
    // Of an element of the list, nothing is taken that the list does not have.
    assert.equal(html('<b onclick="x()">bold</b>'), '<p><strong>bold</strong></p>');
    assert.equal(html('<div align="center" style="position:fixed" onclick="x()">c</div>'), '<div style="text-align:center">c</div>');
    assert.equal(html('<iframe src="https://example.com"></iframe>'), '<p>&lt;iframe src="https://example.com"&gt;&lt;/iframe&gt;</p>');
    assert.equal(html('![a "quoted" <alt>](https://example.com/p.png)'), '<p><img src="https://example.com/p.png" alt="a &quot;quoted&quot; &lt;alt&gt;"></p>');
    assert.equal(html('[t](https://example.com/"onmouseover="x)'), '<p><a href="https://example.com/&quot;onmouseover=&quot;x">t</a></p>');
    assert.equal(html('```"><script>\nx\n```'), '<pre><code>x</code></pre>');
  });

  it('writes lists as they are written: of lines or of paragraphs, numbered from where they start', () => {
    assert.equal(html('- one\n- two\n  - inner\n- three'), '<ul><li>one</li><li>two<ul><li>inner</li></ul></li><li>three</li></ul>');
    assert.equal(html('3. three\n4. four'), '<ol start="3"><li>three</li><li>four</li></ol>');
    assert.equal(html('1. one\n2. two'), '<ol><li>one</li><li>two</li></ol>');
    assert.equal(html('- one\n\n- two\n\n  more'), '<ul><li><p>one</p></li><li><p>two</p>\n<p>more</p></li></ul>');
    assert.equal(html('* a\n\n  ```\n  code\n  ```'), '<ul><li><p>a</p>\n<pre><code>code</code></pre></li></ul>');
  });

  it('writes the boxes of a task list as characters', () => {
    const empty = String.fromCodePoint(0x2610);
    const ticked = String.fromCodePoint(0x2611);
    assert.equal(html('- [ ] to do\n- [x] done\n- [X] **also** done\n- [x]not a task'), `<ul><li>${empty} to do</li><li>${ticked} done</li><li>${ticked} <strong>also</strong> done</li><li>[x]not a task</li></ul>`);
  });

  it('writes quotes, and alerts with their title', () => {
    assert.equal(html('> one\n> two\n>\n> three'), '<blockquote><p>one\n two</p>\n<p>three</p></blockquote>');
    assert.equal(html('> a\n> > b'), '<blockquote><p>a</p>\n<blockquote><p>b</p></blockquote></blockquote>');
    const alert = (kind: string): string => ({ note: 'Note', warning: 'Aviso' })[kind] ?? kind;
    assert.equal(html('> [!NOTE]\n> Read **this**.', { alertTitle: alert }), '<blockquote><p><strong>Note</strong></p><p>Read <strong>this</strong>.</p></blockquote>');
    assert.equal(html('> [!warning]\n>\n> - a\n> - b', { alertTitle: alert }), '<blockquote><p><strong>Aviso</strong></p><ul><li>a</li><li>b</li></ul></blockquote>');
    // Not alone on its line, the marker is text.
    assert.equal(html('> [!NOTE] text'), '<blockquote><p>[!NOTE] text</p></blockquote>');
  });

  it('writes code as it is, with its language, and a diagram as its code', () => {
    assert.equal(html('```ts title="x"\nconst a = 1 < 2 && "b";\n\n  indented();\n```'), '<pre><code class="language-ts">const a = 1 &lt; 2 &amp;&amp; "b";\n\n  indented();</code></pre>');
    assert.equal(html('~~~\nplain\n~~~'), '<pre><code>plain</code></pre>');
    assert.equal(html('    four in\n      six in'), '<pre><code>four in\n  six in</code></pre>');
    assert.equal(html('```mermaid\ngraph TD\n  A --> B\n```'), '<pre><code class="language-mermaid">graph TD\n  A --&gt; B</code></pre>');
    // Inside a quote, without the marks of the quote.
    assert.equal(html('> ```\n> a\n> b\n> ```'), '<blockquote><pre><code>a\nb</code></pre></blockquote>');
    assert.equal(html('```\n```'), '<pre><code></code></pre>');
  });

  it('writes tables with their alignment, and a cell that is missing as an empty one', () => {
    assert.equal(
      html('| Name | Qty | Note |\n| :-- | --: | :-: |\n| a \\| b | 1 | **x** |\n| c | 2 |\n'),
      '<table style="border-collapse:collapse"><thead><tr>' +
        `<th style="${CELL};text-align:left">Name</th><th style="${CELL};text-align:right">Qty</th><th style="${CELL};text-align:center">Note</th>` +
        '</tr></thead><tbody><tr>' +
        `<td style="${CELL};text-align:left">a | b</td><td style="${CELL};text-align:right">1</td><td style="${CELL};text-align:center"><strong>x</strong></td>` +
        '</tr><tr>' +
        `<td style="${CELL};text-align:left">c</td><td style="${CELL};text-align:right">2</td><td style="${CELL};text-align:center"></td>` +
        '</tr></tbody></table>',
    );
    assert.equal(html('a | b\n--|--'), `<table style="border-collapse:collapse"><thead><tr><th style="${CELL}">a</th><th style="${CELL}">b</th></tr></thead></table>`);
    assert.equal(
      html('| a |\n| - |\n| [l](https://example.com) `c` |'),
      `<table style="border-collapse:collapse"><thead><tr><th style="${CELL}">a</th></tr></thead><tbody><tr><td style="${CELL}"><a href="https://example.com">l</a> <code>c</code></td></tr></tbody></table>`,
    );
  });

  it('writes a formula as it is written, and dollars as dollars where formulas are not read', () => {
    assert.equal(html('The sum $a^2 + b^2 < c$ and $$x$$.'), '<p>The sum <code>$a^2 + b^2 &lt; c$</code> and <code>$$x$$</code>.</p>');
    assert.equal(html('$$\n\\frac{a}{b}\n$$'), '<pre><code>$$\n\\frac{a}{b}\n$$</code></pre>');
    assert.equal(html('It costs $5 or $10.'), '<p>It costs $5 or $10.</p>');
    assert.equal(html('The sum $a^2$.', { math: false }), '<p>The sum $a^2$.</p>');
  });

  it('writes the HTML of the document that is on the list, and the rest as text', () => {
    assert.equal(html('<div align="center">Centered <b>text</b></div>'), '<div style="text-align:center">Centered <strong>text</strong></div>');
    assert.equal(html('<h3 align="right">Title</h3>\n<p>Text<br>more</p>'), '<h3 style="text-align:right">Title</h3>\n<p>Text<br>more</p>');
    assert.equal(
      html('<details>\n<summary>More</summary>\n\nInside the *section*.\n\n</details>\n\nAfter.'),
      '<p><strong>More</strong></p>\n<p>Inside the <em>section</em>.</p>\n<p>After.</p>',
    );
    assert.equal(html('<details open>\n\nNo name.\n\n</details>'), '<p>No name.</p>');
    assert.equal(html('<video src="a.mp4" controls></video>'), '<p>&lt;video src="a.mp4" controls&gt;&lt;/video&gt;</p>');
    assert.equal(html('<!-- a comment -->\n\nText'), '<p>Text</p>');
  });

  it('keeps as text the lines of a block of HTML that are read as nothing', () => {
    assert.equal(html('<details>\n<summary>S</summary>\n<script>alert(1)</script>\n</details>'), '<p><strong>S</strong></p><p>&lt;script&gt;alert(1)&lt;/script&gt;</p>');
    // A comment is read, as something that is not seen.
    assert.equal(html('<details>\n<summary>S</summary>\n<!-- hidden -->\n</details>'), '<p><strong>S</strong></p>');
    assert.equal(html('<div>\n<!-- hidden -->\ntext\n</div>'), '<div>\n\ntext\n</div>');
  });

  it('writes a table written as HTML with its caption, its parts, and the columns and rows a cell takes', () => {
    assert.equal(
      html('<table><tr><th>A</th><td align="right" colspan="2">b</td></tr></table>'),
      `<table style="border-collapse:collapse"><tbody><tr><th style="${CELL}">A</th><td colspan="2" style="${CELL};text-align:right">b</td></tr></tbody></table>`,
    );
    assert.equal(
      html('<table align="center">\n<caption>Cap <i>x</i></caption>\n<thead><tr><th>H</th></tr></thead>\n<tbody><tr><td rowspan="2">1</td></tr></tbody>\n<tfoot><tr><td>F</td></tr></tfoot>\n</table>'),
      '<table style="border-collapse:collapse;margin-left:auto;margin-right:auto"><caption>Cap <em>x</em></caption>' +
        `<thead><tr><th style="${CELL}">H</th></tr></thead><tbody><tr><td rowspan="2" style="${CELL}">1</td></tr></tbody><tfoot><tr><td style="${CELL}">F</td></tr></tfoot></table>`,
    );
    // What a cell holds: blocks, a list, text kept as it is written, and a picture of the web.
    assert.equal(
      html('<table>\n<tr><td>\n<p align="center">p</p>\n<ul><li>i</ul>\n<pre>\na  b\n</pre>\n<img src="https://example.com/i.png" alt="i">\n</td></tr>\n</table>'),
      `<table style="border-collapse:collapse"><tbody><tr><td style="${CELL}"><p style="text-align:center">p</p>\n<ul><li>i</li></ul>\n<pre>a  b\n</pre>\n<img src="https://example.com/i.png" alt="i"></td></tr></tbody></table>`,
    );
    assert.equal(html('> <table>\n> <tr><td>q</td></tr>\n> </table>'), `<blockquote><table style="border-collapse:collapse"><tbody><tr><td style="${CELL}">q</td></tr></tbody></table></blockquote>`);
    // Nothing of a table goes with it but its alignment and the columns and rows of a cell, as numbers.
    assert.equal(
      html('<table onclick="x()" style="position:fixed"><tr bgcolor="red"><td colspan="2&quot; onclick=&quot;x" rowspan="3" style="position:fixed" onmouseover="x()">c</td></tr></table>'),
      `<table style="border-collapse:collapse"><tbody><tr><td rowspan="3" style="${CELL}">c</td></tr></tbody></table>`,
    );
    // One with something that is not on the list is text, as it is in the editor.
    assert.equal(html('<table><tr><td><span>x</span></td></tr></table>'), '<p>&lt;table&gt;&lt;tr&gt;&lt;td&gt;&lt;span&gt;x&lt;/span&gt;&lt;/td&gt;&lt;/tr&gt;&lt;/table&gt;</p>');
  });

  it('writes a list written as HTML, on lines of its own and in a cell of a table', () => {
    assert.equal(html('<ul>\n<li>one\n<li>two <b>b</b>\n</ul>'), '<ul><li>one</li><li>two <strong>b</strong></li></ul>');
    assert.equal(html('<ol start="3"><li>c<ul><li>d</li></ul></li></ol>'), '<ol start="3"><li>c<ul><li>d</li></ul></li></ol>');
    assert.equal(html('<ul onclick="x()" style="x"><li onclick="x()" value="7">a</li></ul>'), '<ul><li>a</li></ul>');
    assert.equal(
      html('| a |\n| - |\n| <ul><li>**x**</li><li>[y](https://example.com)</li></ul> |'),
      `<table style="border-collapse:collapse"><thead><tr><th style="${CELL}">a</th></tr></thead><tbody><tr><td style="${CELL}"><ul><li><strong>x</strong></li><li><a href="https://example.com">y</a></li></ul></td></tr></tbody></table>`,
    );
    assert.equal(
      html('| a |\n| - |\n| before <ol start="2"><li>b</li></ol> |'),
      `<table style="border-collapse:collapse"><thead><tr><th style="${CELL}">a</th></tr></thead><tbody><tr><td style="${CELL}">before <ol start="2"><li>b</li></ol></td></tr></tbody></table>`,
    );
    // In the text of a paragraph the tags of a list are text.
    assert.equal(html('See <ul><li>x</li></ul>'), '<p>See &lt;ul&gt;&lt;li&gt;x&lt;/li&gt;&lt;/ul&gt;</p>');
  });

  it('writes text kept as it is written with its line breaks, the empty ones too', () => {
    assert.equal(html('<pre>\n  a &lt; b\n\n<b>bold</b>\n</pre>'), '<pre>  a &lt; b\n\n<strong>bold</strong>\n</pre>');
    assert.equal(html('<pre onclick="x()" style="x">p</pre>'), '<pre>p</pre>');
  });

  it('reads the blocks of a quote without the marks of the quote', () => {
    assert.equal(html('> <p align="center">x</p>\n> more'), '<blockquote><p style="text-align:center">x</p>\nmore</blockquote>');
    assert.equal(html('> > <div>a\n> > b</div>'), '<blockquote><blockquote><div>a\nb</div></blockquote></blockquote>');
    assert.equal(html('> Title\n> ====='), '<blockquote><h1>Title</h1></blockquote>');
    assert.equal(html('> $$\n> a^2\n> $$', { math: true }), '<blockquote><pre><code>$$\na^2\n$$</code></pre></blockquote>');
    assert.equal(html('> ```js\n> const a = 1;\n> ```'), '<blockquote><pre><code class="language-js">const a = 1;</code></pre></blockquote>');
    // A section written in a quote keeps its name and what it holds.
    assert.equal(
      html('> <details>\n> <summary>Q</summary>\n>\n> inside\n>\n> </details>\n\noutside'),
      '<blockquote><p><strong>Q</strong></p>\ninside\n</blockquote>\n<p>outside</p>',
    );
    // No more marks are taken than there are quotes: one more is of the text.
    assert.equal(html('> <div>a\n> > b</div>'), '<blockquote><div>a\n&gt; b</div></blockquote>');
  });

  it('does not follow blocks inside blocks without end', () => {
    const deep = html(`${'>'.repeat(5000)} x`);
    assert.equal(deep.split('<blockquote>').length - 1, MAX_NESTING);
    assert.equal(deep.split('</blockquote>').length - 1, MAX_NESTING);
    assert.ok(deep.includes('&gt;&gt;&gt;'), 'what is deeper is written as its text');
    assert.ok(deep.includes(' x'));
    // A document of any use is nowhere near.
    assert.equal(html('> > > - > deep'), '<blockquote><blockquote><blockquote><ul><li><blockquote><p>deep</p></blockquote></li></ul></blockquote></blockquote></blockquote>');
  });

  it('numbers the notes as the document does, and writes a note with its number', () => {
    const document = 'First[^b] and second[^a], and first again[^b].\n\n[^a]: Note A.\n[^b]: Note B, with *style*\n    on two lines.\n';
    assert.equal(within(document, 'First[^b] and second[^a], and first again[^b].'), '<p>First<sup>1</sup> and second<sup>2</sup>, and first again<sup>1</sup>.</p>');
    // Copied alone, the notes are all there is: in the order of their numbers, not as they are written.
    assert.equal(within(document, '[^a]: Note A.\n[^b]: Note B, with *style*\n    on two lines.'), '<p><sup>1</sup> Note B, with <em>style</em>\n    on two lines.</p>\n<p><sup>2</sup> Note A.</p>');
    // A reference to a note that is written nowhere stays as it is written.
    assert.equal(html('Nothing[^x] here.'), '<p>Nothing[^x] here.</p>');
  });

  it('gathers the notes the text refers to at the end, below a rule, wherever they are written', () => {
    const document = '[^a]: Note A.\n\n# Title\n\nFirst[^b] and second[^a].\n\n[^b]: Note B.\n\nThe end.\n';
    assert.equal(
      within(document, document),
      ['<h1>Title</h1>', '<p>First<sup>1</sup> and second<sup>2</sup>.</p>', '<p>The end.</p>', '<hr>', '<p><sup>1</sup> Note B.</p>', '<p><sup>2</sup> Note A.</p>'].join('\n'),
    );
    // A part of the document: the notes that are in it go to its end, the others are not there.
    assert.equal(within(document, 'First[^b] and second[^a].\n\n[^b]: Note B.\n\nThe end.'), '<p>First<sup>1</sup> and second<sup>2</sup>.</p>\n<p>The end.</p>\n<hr>\n<p><sup>1</sup> Note B.</p>');
    // A note nothing refers to is no footnote of the text: it stays where it is, with its label.
    // And of two notes with one label the first is the note; the other stays where it is.
    const loose = 'Text[^a].\n\n[^u]: Unused.\n\n[^a]: The note.\n\n[^a]: A second one.\n\nMore.\n';
    assert.equal(within(loose, loose), ['<p>Text<sup>1</sup>.</p>', '<p><sup>u</sup> Unused.</p>', '<p><sup>1</sup> A second one.</p>', '<p>More.</p>', '<hr>', '<p><sup>1</sup> The note.</p>'].join('\n'));
    // Out of a quote and out of a list, which are not left behind empty; what else they hold stays.
    const nested = 'x[^1] y[^2] z[^3]\n\n> [^1]: In a quote.\n\n- [^2]: In a list.\n\n> Quoted.\n>\n> [^3]: Beside text.\n';
    assert.equal(
      within(nested, nested),
      [
        '<p>x<sup>1</sup> y<sup>2</sup> z<sup>3</sup></p>',
        '<blockquote><p>Quoted.</p></blockquote>',
        '<hr>',
        '<p><sup>1</sup> In a quote.</p>',
        '<p><sup>2</sup> In a list.</p>',
        '<p><sup>3</sup> Beside text.</p>',
      ].join('\n'),
    );
    const items = 'x[^1]\n\n- one\n- [^1]: In an item.\n- three\n';
    assert.equal(within(items, items), '<p>x<sup>1</sup></p>\n<ul><li>one</li><li>three</li></ul>\n<hr>\n<p><sup>1</sup> In an item.</p>');
    // A quote and an item that are empty as they are written stay as they are.
    assert.equal(html('>\n\n- \n'), '<blockquote></blockquote>\n<ul><li></li></ul>');
    // Written twice by the same writer, each time has its own notes.
    assert.equal(within(document, document), within(document, document));
  });

  it('writes the paragraphs and the blocks a note goes on with after its first', () => {
    const long = 'x[^1]\n\n[^1]: First *paragraph*.\n\n    Second paragraph.\n\n    - a list\n    - of two\n\n    ```js\n    const x = 1;\n    ```\n\nAfter the note.';
    assert.equal(
      within(long, long),
      [
        '<p>x<sup>1</sup></p>',
        '<p>After the note.</p>',
        '<hr>',
        '<p><sup>1</sup> First <em>paragraph</em>.</p>',
        '<p>Second paragraph.</p>',
        '<ul><li>a list</li><li>of two</li></ul>',
        '<pre><code class="language-js">const x = 1;</code></pre>',
      ].join('\n'),
    );
    // A label alone on its line, with the text below it or with none; and a note that starts with a list.
    const below = 'x[^1]\n\n[^1]:\n    Starts below.';
    assert.equal(within(below, below), '<p>x<sup>1</sup></p>\n<hr>\n<p><sup>1</sup> Starts below.</p>');
    assert.equal(within('x[^1]\n\n[^1]:', '[^1]:'), '<p><sup>1</sup></p>');
    assert.equal(within('x[^1]\n\n[^1]: - a list', '[^1]: - a list\n    - right away'), '<p><sup>1</sup></p>\n<ul><li>a list</li><li>right away</li></ul>');
    // In a quote, without the marks of the quote; a note nothing refers to, with its label.
    const quoted = 'x[^1]\n\n> [^1]: Quoted note\n>\n>     second paragraph';
    assert.equal(within(quoted, '> [^1]: Quoted note\n>\n>     second paragraph'), '<p><sup>1</sup> Quoted note</p>\n<p>second paragraph</p>');
    assert.equal(html('> [^u]: Unused, quoted\n>\n>     second paragraph'), '<blockquote><p><sup>u</sup> Unused, quoted</p>\n<p>second paragraph</p></blockquote>');
    assert.equal(html('[^u]: Unused\n\n    second paragraph'), '<p><sup>u</sup> Unused</p>\n<p>second paragraph</p>');
  });

  it('reads what is copied as it is, whatever it starts and ends in', () => {
    assert.equal(html(''), '');
    assert.equal(html('  \n\n'), '');
    assert.equal(html('just **two** words'), '<p>just <strong>two</strong> words</p>');
    assert.equal(html('# One\r\n\r\nTwo\r\nlines\r\n'), '<h1>One</h1>\n<p>Two\nlines</p>');
    // The end of an item and the start of the next, copied from the middle of a list.
    assert.equal(html('of one\n- the next'), '<p>of one</p>\n<ul><li>the next</li></ul>');
  });
});

describe('a copy put on the clipboard', () => {
  type Listener = (event: ClipboardEvent) => void;

  /** A page that, asked to copy, asks what to, when something is selected in it. As a browser does. */
  class FakePage implements CopyTarget {
    readonly listeners = new Map<string, Listener[]>();
    readonly data = new Map<string, string>();
    /** What the page was told while it was asked. */
    readonly seen: string[] = [];
    prevented = false;
    stopped = false;
    /** Whether something is selected: nothing is, but for the time of a copy. */
    selected = false;
    held = 0;

    constructor(private readonly behaviour: 'asks' | 'refuses' | 'throws' | 'has no clipboard' = 'asks') {}

    addEventListener(type: string, listener: Listener, capture: boolean): void {
      assert.equal(capture, true, 'asked before the editor is');
      this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
    }

    removeEventListener(type: string, listener: Listener, capture: boolean): void {
      assert.equal(capture, true);
      this.listeners.set(type, (this.listeners.get(type) ?? []).filter((other) => other !== listener));
    }

    private ask(type: string, clipboardData: unknown): boolean {
      let prevented = false;
      const event = {
        clipboardData,
        preventDefault: () => {
          prevented = true;
        },
        stopImmediatePropagation: () => {
          this.stopped = true;
        },
      } as unknown as ClipboardEvent;
      for (const listener of this.listeners.get(type) ?? []) listener(event);
      this.seen.push(type);
      return prevented;
    }

    holdSelection(): () => void {
      this.held += 1;
      this.selected = true;
      return () => {
        this.selected = false;
      };
    }

    execCommand(command: string): boolean {
      assert.equal(command, 'copy');
      if (this.behaviour === 'throws') throw new Error('not allowed');
      // With nothing selected there is nothing to copy, and the page is not asked.
      if (this.behaviour === 'refuses' || !this.selected) return false;
      const clipboard = this.behaviour === 'has no clipboard' ? null : { setData: (type: string, value: string) => void this.data.set(type, value) };
      this.prevented = this.ask('copy', clipboard);
      return true;
    }

    get listening(): number {
      return [...this.listeners.values()].reduce((sum, list) => sum + list.length, 0);
    }
  }

  const copy = { html: '<p><strong>bold</strong></p>', text: '**bold**' };

  it('is given to the browser when it asks what to copy, with nothing selected too', () => {
    const page = new FakePage();
    assert.equal(writeToClipboard(page, copy), true);
    assert.deepEqual(page.seen, ['copy']);
    assert.equal(page.held, 1, 'something was selected for the browser to copy');
    assert.equal(page.selected, false, 'and the selection was put back');
    assert.deepEqual([...page.data], [
      ['text/html', copy.html],
      ['text/plain', copy.text],
      [MARKDOWN_SOURCE, '1'],
    ]);
    assert.equal(page.prevented, true, 'the browser copies what it was given, not what is selected');
    assert.equal(page.stopped, true, 'the editor is not asked: it would answer with what is selected');
    assert.equal(page.listening, 0, 'the next copy is the usual one');
  });

  it('is not said to be there when the browser does not take it', () => {
    for (const behaviour of ['refuses', 'throws', 'has no clipboard'] as const) {
      const page = new FakePage(behaviour);
      assert.equal(writeToClipboard(page, copy), false, behaviour);
      assert.equal(page.data.size, 0, behaviour);
      assert.equal(page.listening, 0, behaviour);
      assert.equal(page.selected, false, `${behaviour}: the selection is put back all the same`);
    }
  });
});

describe('an address that means the same wherever a copy is pasted', () => {
  it('is one of the web or of mail', () => {
    assert.equal(webAddress('https://example.com/a b'), null);
    assert.equal(webAddress('<https://example.com/a>'), 'https://example.com/a');
    assert.equal(webAddress('HTTP://EXAMPLE.COM'), 'HTTP://EXAMPLE.COM');
    assert.equal(webAddress('www.example.com/x'), 'https://www.example.com/x');
    assert.equal(webAddress('mailto:someone@example.com'), 'mailto:someone@example.com');
    for (const other of ['', 'guide.md', '#top', '/abs/path.md', '//example.com/x', 'ftp://example.com', 'javascript:alert(1)', 'data:text/html,x', 'vscode://x', 'file:///x', 'https://', 'mailto:', 'https:/x']) {
      assert.equal(webAddress(other), null, other);
    }
  });
});
