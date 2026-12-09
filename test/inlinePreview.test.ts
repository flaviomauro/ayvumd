import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { destination, normalizeHref } from '../src/webview/destination';
import { MAX_INLINE_DEPTH } from '../src/webview/inlineRender';
import { columnsOf } from '../src/webview/livePreview/inline';
import { stopwatch } from './support/clock';
import { preview } from './support/preview';

describe('live preview: inline syntax', () => {
  it('hides the marks of emphasis, code and strikethrough away from the cursor', () => {
    const doc = 'a **bold** *it* _it2_ ~~gone~~ `code` end';
    assert.equal(preview(doc, null).text, 'a bold it it2 gone code end');
    const classes = preview(doc, null).marks.map((mark) => mark.class);
    for (const expected of ['mv-strong', 'mv-em', 'mv-strike', 'mv-code']) assert.ok(classes.includes(expected), expected);
  });

  it('shows the marks of the element the cursor touches, and only of that one', () => {
    const doc = 'a **bold** and *it*';
    assert.equal(preview(doc, 5).text, 'a **bold** and it');
    assert.equal(preview(doc, 2).text, 'a **bold** and it', 'touching the start counts');
    assert.equal(preview(doc, 10).text, 'a **bold** and it', 'touching the end counts');
    assert.equal(preview(doc, 12).text, 'a bold and it');
  });

  it('shows the marks of everything a selection covers', () => {
    assert.equal(preview('a **bold** and *it*', [0, 19]).text, 'a **bold** and *it*');
  });

  it('never shows marks in reading mode', () => {
    assert.equal(preview('a **bold** `c`', 5, true).text, 'a bold c');
  });

  it('hides the backslash of an escape', () => {
    assert.equal(preview('1 \\* 2 \\| 3', null).text, '1 * 2 | 3');
  });

  it('draws a link as its text and keeps the address for the click', () => {
    const result = preview('see [the docs](https://example.com/a "t") now', null);
    assert.equal(result.text, 'see the docs now');
    assert.deepEqual(
      result.marks.filter((mark) => mark.class === 'mv-link'),
      [{ text: 'the docs', class: 'mv-link', href: 'https://example.com/a' }],
    );
  });

  it('takes the address of a link from its target, not from an address shown in its text', () => {
    const result = preview('see [https://shown.example/a b](https://real.example/c) now', null);
    assert.deepEqual(
      result.marks.filter((mark) => mark.class === 'mv-link').map((mark) => mark.href),
      ['https://real.example/c'],
    );
    assert.equal(preview('x ![https://shown.example/a](img/b.png) y', null).text, 'x <img img/b.png> y');
  });

  it('shows the whole link while the cursor is in it', () => {
    assert.equal(preview('see [docs](https://e.com) now', 7).text, 'see [docs](https://e.com) now');
  });

  it('draws a link and an image written over more than one line, one line at a time', () => {
    // The address may come on the line below, and so may the title, the label or part of the text.
    const link = preview('see [the\ndocs](\nhttps://e.com/a\n"t") now', null);
    assert.equal(link.text, 'see the\ndocs\n\n now');
    assert.deepEqual(
      link.marks.filter((mark) => mark.class === 'mv-link'),
      [{ text: 'the\ndocs', class: 'mv-link', href: 'https://e.com/a' }],
    );
    assert.equal(preview('a [broken](address\n) one', null).text, 'a broken\n one', 'as Enter in the address leaves it');
    assert.equal(preview('go [there][a\nb] now\n\n[a b]: https://e.com', null).text, 'go there\n now\n\n[a b]: https://e.com');
    assert.equal(preview('x ![a\nb](img/b.png) y', null).text, 'x <img img/b.png>\n y');
    assert.equal(preview('x ![a](\nimg/b.png\n) y', null, true).text, 'x <img img/b.png>\n\n y', 'in reading mode too');
    // With the cursor in it, all of it is shown as it is written.
    assert.equal(preview('see [docs](\nhttps://e.com) now', 7).text, 'see [docs](\nhttps://e.com) now');
  });

  it('leaves bracketed text that is not a link alone', () => {
    const result = preview('a [note] and [[wiki]] b', null);
    assert.equal(result.text, 'a [note] and [[wiki]] b');
    assert.equal(result.marks.filter((mark) => mark.class === 'mv-link').length, 0);
  });

  it('draws a reference link as its text and takes the address from the definition', () => {
    const doc = 'go [there][ref] now, [Ref][] or [REF]\n\n[ref]: https://e.com/a "title"';
    const result = preview(doc, null);
    assert.equal(result.text, 'go there now, Ref or REF\n\n[ref]: https://e.com/a "title"');
    assert.deepEqual(
      result.marks.filter((mark) => mark.class === 'mv-link'),
      [
        { text: 'there', class: 'mv-link', href: 'https://e.com/a' },
        { text: 'Ref', class: 'mv-link', href: 'https://e.com/a' },
        { text: 'REF', class: 'mv-link', href: 'https://e.com/a' },
      ],
    );
  });

  it('reads the address of a reference the way it reads any other', () => {
    const hrefs = (doc: string): (string | undefined)[] =>
      preview(doc, null)
        .marks.filter((mark) => mark.class === 'mv-link')
        .map((mark) => mark.href);
    assert.deepEqual(hrefs('[a]\n\n[a]: <my notes/b c.md>'), ['my notes/b c.md']);
    assert.deepEqual(hrefs('[a][b]\n\n[b]: other.md#part-two'), ['other.md#part-two']);
    assert.deepEqual(hrefs('[a][b]\n\n[b]: www.example.com'), ['https://www.example.com']);
  });

  it('leaves a reference that is not defined as the text it is', () => {
    const result = preview('a [text][nowhere] and [alone] and [x][] b\n\n[other]: https://e.com', null);
    assert.equal(result.text, 'a [text][nowhere] and [alone] and [x][] b\n\n[other]: https://e.com');
    assert.equal(result.marks.filter((mark) => mark.class === 'mv-link').length, 0);
  });

  it('shows the whole reference link while the cursor is in it', () => {
    assert.equal(preview('go [there][ref] now\n\n[ref]: https://e.com', 6).text, 'go [there][ref] now\n\n[ref]: https://e.com');
  });

  it('draws an image that takes its address from a definition', () => {
    assert.equal(preview('x ![alt][pic] y\n\n[pic]: img/a.png', null).text, 'x <img img/a.png> y\n\n[pic]: img/a.png');
    assert.equal(preview('x ![alt][none] y', null).text, 'x ![alt][none] y');
  });

  it('turns bare and bracketed addresses into links', () => {
    const result = preview('<https://a.example> and https://b.example and www.c.example', null);
    assert.equal(result.text, 'https://a.example and https://b.example and www.c.example');
    assert.deepEqual(
      result.marks.filter((mark) => mark.class === 'mv-link').map((mark) => mark.href),
      ['https://a.example', 'https://b.example', 'https://www.c.example'],
    );
  });

  it('replaces an image reference by the image, and shows both while it is edited', () => {
    assert.equal(preview('x ![alt](img/a.png) y', null).text, 'x <img img/a.png> y');
    assert.equal(preview('x ![alt](img/a.png) y', 6).text, 'x ![alt](img/a.png)<img img/a.png> y');
  });

  it('marks as source the HTML it does not draw, instead of interpreting it', () => {
    const result = preview('a <span>x</span> <!-- c --> <?pi?>', null);
    assert.equal(result.text, 'a <span>x</span> <!-- c --> <?pi?>');
    for (const text of ['<span>', '</span>', '<!-- c -->', '<?pi?>']) {
      assert.ok(result.marks.some((mark) => mark.class === 'mv-html' && mark.text === text), text);
    }
    assert.equal(preview('<div>\nblock\n</div>', null).lines[1], 'mv-htmlblock');
  });

  it('draws emphasis inside emphasis only so far, and leaves what is deeper as it is written', () => {
    const nesting = (levels: number, open = '*a ', close = ' a*'): string => `${open.repeat(levels)}x${close.repeat(levels)}`;
    const drawn = (doc: string, name: string): number => preview(doc, null).marks.filter((mark) => mark.class === name).length;
    // As deep as is drawn: every mark is hidden.
    assert.equal(preview(nesting(MAX_INLINE_DEPTH), null).text, `${'a '.repeat(MAX_INLINE_DEPTH)}x${' a'.repeat(MAX_INLINE_DEPTH)}`);
    assert.equal(drawn(nesting(MAX_INLINE_DEPTH), 'mv-em'), MAX_INLINE_DEPTH);
    // Eight levels more: they are text, marks and all.
    const deeper = preview(nesting(MAX_INLINE_DEPTH + 8), null);
    assert.equal(deeper.text, `${'a '.repeat(MAX_INLINE_DEPTH)}${'*a '.repeat(8)}x${' a*'.repeat(8)}${' a'.repeat(MAX_INLINE_DEPTH)}`);
    assert.equal(deeper.marks.filter((mark) => mark.class === 'mv-em').length, MAX_INLINE_DEPTH);
    // The same for what is bold or struck through, for one kind inside another, and inside a link.
    assert.equal(drawn(nesting(MAX_INLINE_DEPTH + 8, '**a ', ' a**'), 'mv-strong'), MAX_INLINE_DEPTH);
    assert.equal(drawn(nesting(MAX_INLINE_DEPTH + 8, '~~a ', ' a~~'), 'mv-strike'), MAX_INLINE_DEPTH);
    const mixed = nesting(MAX_INLINE_DEPTH / 2 + 8, '*a **b ', ' b** a*');
    assert.equal(drawn(mixed, 'mv-em') + drawn(mixed, 'mv-strong'), MAX_INLINE_DEPTH);
    const linked = preview(`[${nesting(MAX_INLINE_DEPTH + 8)}](https://e.com)`, null);
    assert.equal(linked.marks.filter((mark) => mark.class === 'mv-em').length, MAX_INLINE_DEPTH - 1, 'the link is one of the levels');
    assert.equal(linked.marks.filter((mark) => mark.class === 'mv-link').length, 1);
    // What comes after such a paragraph is drawn as ever.
    assert.equal(preview(`${nesting(100)}\n\nthen **bold**`, null).text.endsWith('then bold'), true);
    assert.equal(drawn(`${nesting(100)} and *again*`, 'mv-em'), MAX_INLINE_DEPTH + 1);
  });

  it('draws text nested deep, within what a tree may be, in the time of its length', () => {
    const spent = stopwatch();
    // Not right at the 2,000 levels a tree may have: the Markdown parser itself runs out of stack
    // a little above them, sooner or later with the stack it is given.
    const result = preview(`${'*a '.repeat(1500)}x${' a*'.repeat(1500)}`, null);
    assert.equal(result.marks.filter((mark) => mark.class === 'mv-em').length, MAX_INLINE_DEPTH);
    assert.ok(spent() < 3000, `drawn in ${spent()} ms`);
  });
});

describe('live preview: HTML written in the text', () => {
  const classOf = (doc: string, text: string): string[] =>
    preview(doc, null)
      .marks.filter((mark) => mark.text === text)
      .map((mark) => mark.class);

  it('draws the elements that change the look of text, without their tags', () => {
    const doc = 'Press <kbd>Ctrl</kbd>+<kbd>C</kbd>: H<sub>2</sub>O, x<sup>2</sup>, <u>u</u> <ins>n</ins> <mark>m</mark> <small>l</small> <b>b</b> <strong>g</strong> <i>i</i> <em>e</em> <s>s</s> <del>d</del> <strike>k</strike> <code>c</code>';
    assert.equal(preview(doc, null).text, 'Press Ctrl+C: H2O, x2, u n m l b g i e s d k c');
    const expected: [string, string][] = [
      ['Ctrl', 'mv-kbd'],
      ['C', 'mv-kbd'],
      ['2', 'mv-sub'],
      ['u', 'mv-u'],
      ['n', 'mv-u'],
      ['m', 'mv-mark'],
      ['l', 'mv-small'],
      ['b', 'mv-strong'],
      ['g', 'mv-strong'],
      ['i', 'mv-em'],
      ['e', 'mv-em'],
      ['s', 'mv-strike'],
      ['d', 'mv-strike'],
      ['k', 'mv-strike'],
      ['c', 'mv-code'],
    ];
    for (const [text, name] of expected) assert.ok(classOf(doc, text).includes(name), `${text}: ${name}`);
    assert.deepEqual(classOf('x<sup>2</sup>', '2'), ['mv-sup']);
  });

  it('shows the tags of the element the cursor touches, and only of that one', () => {
    const doc = 'a <kbd>Ctrl</kbd> b <kbd>C</kbd>';
    assert.equal(preview(doc, 9).text, 'a <kbd>Ctrl</kbd> b C', 'inside the content');
    assert.equal(preview(doc, 2).text, 'a <kbd>Ctrl</kbd> b C', 'touching the opening tag');
    assert.equal(preview(doc, 17).text, 'a <kbd>Ctrl</kbd> b C', 'touching the closing tag');
    assert.equal(preview(doc, 19).text, 'a Ctrl b C');
    assert.equal(preview(doc, [0, doc.length]).text, doc, 'a selection shows all it covers');
    const shown = preview(doc, 9).marks;
    assert.ok(shown.some((mark) => mark.class === 'mv-html' && mark.text === '<kbd>'));
    assert.ok(shown.some((mark) => mark.class === 'mv-kbd' && mark.text === 'Ctrl'), 'the content keeps its look');
  });

  it('never shows the tags in reading mode', () => {
    assert.equal(preview('a <kbd>Ctrl</kbd> H<sub>2</sub>O', 9, true).text, 'a Ctrl H2O');
  });

  it('reads Markdown inside an element, and an element inside Markdown', () => {
    assert.equal(preview('<kbd>**Ctrl**</kbd> and **<kbd>C</kbd>** and [<b>x</b>](y.md)', null).text, 'Ctrl and C and x');
    assert.deepEqual(classOf('<b>a <b>b</b> c</b>', 'a <b>b</b> c'), ['mv-strong'], 'an element of the same name inside is closed first');
    assert.equal(preview('<b>a <b>b</b> c</b>', null).text, 'a b c');
  });

  it('draws an element written over more than one line', () => {
    const result = preview('a <b>one\ntwo</b> b', null);
    assert.equal(result.text, 'a one\ntwo b');
    assert.deepEqual(result.marks.filter((mark) => mark.class === 'mv-strong').map((mark) => mark.text), ['one\ntwo']);
  });

  it('leaves as written a tag without the one that goes with it', () => {
    assert.equal(preview('a <b>never closed', null).text, 'a <b>never closed');
    assert.equal(preview('never opened</b> b', null).text, 'never opened</b> b');
    assert.equal(preview('<b>a <i>b</b> c', null).text, 'a <i>b c', 'the element that is closed is drawn; the tag left open inside it is not');
    // An element is two tags at the same level: one inside the bold text and the other outside are not.
    assert.equal(preview('**a <kbd>b** c</kbd>', null).text, 'a <kbd>b c</kbd>');
    assert.equal(preview('<constructor>x</constructor> <toString>y</toString>', null).text, '<constructor>x</constructor> <toString>y</toString>');
  });

  it('breaks the line at a "<br>" in the middle of a line, and only hides one at the end of a line', () => {
    assert.equal(preview('one<br>two<br/>three<BR />four', null).text, 'one<br>two<br>three<br>four');
    assert.equal(preview('one<br>\ntwo<br>  \nthree', null).text, 'one\ntwo  \nthree');
    assert.equal(preview('one<br>two', 4).text, 'one<br>two', 'shown as written under the cursor');
    assert.ok(preview('one<br>two', 4).marks.some((mark) => mark.class === 'mv-html' && mark.text === '<br>'));
    assert.deepEqual(preview('one<br>two', 4, true).marks, [], 'and drawn in reading mode');
  });

  it('replaces an "<img>" by the image, with the size it asks for', () => {
    assert.equal(preview('x <img src="img/a.png" alt="A" width="120"> y', null).text, 'x <img img/a.png 120pxx> y');
    assert.equal(preview('x <img src=a.png width=50% height=40> y', null).text, 'x <img a.png 50%x40px> y');
    assert.equal(preview('x <img src="a.png"> y', null).text, 'x <img a.png> y');
    assert.equal(preview('x <img src="a.png" width="120"> y', 5).text, 'x <img src="a.png" width="120"><img a.png 120pxx> y', 'both while it is edited');
    assert.equal(preview('x <img alt="no address"> y', null).text, 'x <img alt="no address"> y');
    assert.equal(preview('x <img\n  src="a.png"\n  width="10"> y', null).text, 'x <img a.png 10pxx>\n\n y', 'a tag written over more than one line');
  });

  it('draws an "<a href>" as a link, and hides one that only names a place', () => {
    const result = preview('see <a href="other.md#part" target="_blank">the <b>docs</b></a> now', null);
    assert.equal(result.text, 'see the docs now');
    assert.deepEqual(
      result.marks.filter((mark) => mark.class === 'mv-link'),
      [{ text: 'the <b>docs</b>', class: 'mv-link', href: 'other.md#part' }],
    );
    assert.equal(preview('<a name="top"></a>Title <a id="x">named</a>', null).text, 'Title named');
    assert.deepEqual(preview('<a name="top"></a>Title <a id="x">named</a>', null).marks.filter((mark) => mark.class === 'mv-link'), []);
    assert.equal(preview('<a name="top"></a>Title', 3).text, '<a name="top"></a>Title');
  });

  it('draws elements inside elements only so far, and leaves the tags of what is deeper as they are written', () => {
    const levels = MAX_INLINE_DEPTH + 8;
    const doc = `${'<b><i>'.repeat(levels / 2)}x${'</i></b>'.repeat(levels / 2)}`;
    const result = preview(doc, null);
    assert.equal(result.marks.filter((mark) => mark.class === 'mv-strong' || mark.class === 'mv-em').length, MAX_INLINE_DEPTH);
    assert.equal(result.text, `${'<b><i>'.repeat(4)}x${'</i></b>'.repeat(4)}`);
    // Markdown inside elements inside Markdown: each kind is counted for itself.
    assert.equal(preview(`${'<u>'.repeat(40)}*x*${'</u>'.repeat(40)}`, null).marks.filter((mark) => mark.class === 'mv-em').length, 1);
  });

  it('draws the same elements in a heading, a list item and a quote', () => {
    assert.equal(preview('# Use <kbd>Tab</kbd>', null).text, 'Use Tab');
    assert.equal(preview('- H<sub>2</sub>O<br>water', null).text, '• H2O<br>water');
    assert.equal(preview('> x<sup>2</sup>', null).text, 'x2');
  });
});

describe('live preview: lines', () => {
  it('styles headings and hides their marks unless the cursor is on the line', () => {
    const doc = '# One\n\n## Two ##\n\ntext';
    const away = preview(doc, null);
    assert.equal(away.text, 'One\n\nTwo\n\ntext');
    assert.equal(away.lines[1], 'mv-heading mv-h1');
    assert.equal(away.lines[3], 'mv-heading mv-h2');
    assert.equal(preview(doc, 3).text, '# One\n\nTwo\n\ntext');
  });

  it('styles the text of an underlined heading and hides the underline', () => {
    const away = preview('Title\n=====\n\nSub\n---', null);
    assert.equal(away.text, 'Title\n\n\nSub\n');
    assert.equal(away.lines[1], 'mv-heading mv-h1');
    assert.equal(away.lines[2], 'mv-setext-mark');
    assert.equal(away.lines[4], 'mv-heading mv-h2');
    assert.equal(preview('Title\n=====', 2).text, 'Title\n=====');
  });

  it('replaces bullets and keeps the width of the list prefix for hanging lines', () => {
    const doc = '- one\n  - two\n    more\n\n10. ten';
    const away = preview(doc, null);
    assert.equal(away.text, '• one\n  • two\n    more\n\n10. ten');
    assert.equal(away.lines[1], '{--mv-cols:2}');
    assert.equal(away.lines[2], '{--mv-cols:4}');
    assert.equal(away.lines[3], '{--mv-cols:4}', 'a continuation line hangs under the text of its item');
    assert.equal(away.lines[5], '{--mv-cols:4}', 'a numbered marker keeps its own width');
  });

  it('shows the bullet as written when the cursor is on it', () => {
    assert.equal(preview('- one\n- two', 0).text, '- one\n• two');
    assert.equal(preview('- one\n- two', 3).text, '• one\n• two');
  });

  it('draws task markers as check boxes', () => {
    const away = preview('- [ ] open\n- [x] done', null);
    assert.equal(away.text, '• ☐ open\n• ☑ done');
    assert.equal(away.lines[1], '{--mv-cols:6}');
    assert.equal(preview('- [ ] open', 3).text, '• [ ] open');
  });

  it('hides quote marks and records the nesting depth', () => {
    const away = preview('> one\n> > two\n\ntext', null);
    assert.equal(away.text, 'one\ntwo\n\ntext');
    assert.equal(away.lines[1], 'mv-quote {--mv-quote:1}');
    assert.equal(away.lines[2], 'mv-quote {--mv-quote:2}');
    assert.equal(preview('> one\n> two', 3).text, '> one\ntwo');
  });

  it('draws a rule, and shows it as written under the cursor', () => {
    assert.equal(preview('a\n\n---\n\nb', null).text, 'a\n\n―\n\nb');
    assert.equal(preview('a\n\n---\n\nb', 4).text, 'a\n\n---\n\nb');
  });

  it('replaces the fences of a code block by a language label', () => {
    const doc = 'x\n\n```java\nint a;\n```\n\ny';
    const away = preview(doc, null);
    assert.equal(away.text, 'x\n\n«java»\nint a;\n\n\ny');
    assert.equal(away.lines[3], 'mv-codeblock mv-code-first mv-fence');
    assert.equal(away.lines[4], 'mv-codeblock');
    assert.equal(away.lines[5], 'mv-codeblock mv-code-last mv-fence');
    const inside = preview(doc, 14);
    assert.equal(inside.text, doc);
    assert.equal(inside.lines[3], 'mv-codeblock mv-code-first');
  });

  it('keeps the inside of a code block literal', () => {
    assert.equal(preview('```\n**not bold** [x](y)\n```', null).text, '«»\n**not bold** [x](y)\n');
  });

  it('handles a code block that is not closed', () => {
    // Without a closing fence the block runs to the end of the document.
    const away = preview('```js\nlet a\n\nb', 0, true);
    assert.equal(away.text, '«js»\nlet a\n\nb');
    assert.equal(away.lines[4], 'mv-codeblock mv-code-last');
  });

  it('styles indented code', () => {
    assert.equal(preview('text\n\n    code', null).lines[3], 'mv-codeblock mv-code-first mv-code-last');
  });

  it('shows front matter as a block of its own, not as headings', () => {
    const away = preview('---\ntitle: x\n---\n\n# Real', null);
    assert.equal(away.lines[1], 'mv-frontmatter');
    assert.equal(away.lines[2], 'mv-frontmatter');
    assert.equal(away.lines[3], 'mv-frontmatter');
    assert.equal(away.lines[5], 'mv-heading mv-h1');
    assert.equal(away.text, '---\ntitle: x\n---\n\nReal');
  });

  it('combines quote and list on the same line', () => {
    assert.equal(preview('> - item', null).lines[1], 'mv-quote {--mv-cols:2;--mv-quote:1}');
  });
});

describe('live preview: helpers', () => {
  it('counts columns with tabs going to the next multiple of four', () => {
    assert.equal(columnsOf('  - '), 4);
    assert.equal(columnsOf('\t- '), 6);
    assert.equal(columnsOf(' \t'), 4);
  });

  it('completes addresses written without a scheme', () => {
    assert.equal(normalizeHref('www.example.com'), 'https://www.example.com');
    assert.equal(normalizeHref('WWW.Example.com/x'), 'https://WWW.Example.com/x');
    assert.equal(normalizeHref('<www.example.com/a b>'), 'https://www.example.com/a b');
    assert.equal(normalizeHref('notes/a.md'), 'notes/a.md');
    assert.equal(normalizeHref('wwwroot/a.md'), 'wwwroot/a.md');
  });

  it('reads a destination the way Markdown writes it', () => {
    assert.equal(destination('  a.md  '), 'a.md');
    assert.equal(destination('<my file.md>'), 'my file.md');
    assert.equal(destination('a\\(1\\).png'), 'a(1).png', 'escaped punctuation loses its backslash');
    assert.equal(destination('a\\\\b.png'), 'a\\b.png', 'an escaped backslash is one backslash');
    assert.equal(destination('img\\a.png'), 'img\\a.png', 'a backslash before a letter is a backslash');
    assert.equal(destination('<>'), '');
    assert.equal(destination('<'), '<');
    assert.equal(destination(''), '');
  });

  it('gives a link the address it means, not the text it was written with', () => {
    const marks = preview('[a](<my file.md>) [b](c\\_d.md) [w](www.example.com)', null).marks;
    assert.deepEqual(
      marks.filter((mark) => mark.href).map((mark) => mark.href),
      ['my file.md', 'c_d.md', 'https://www.example.com'],
    );
  });
});
