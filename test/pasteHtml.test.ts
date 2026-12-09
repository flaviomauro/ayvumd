import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { htmlToMarkdown, type HtmlNode } from '../src/webview/pasteHtml';
import { stopwatch } from './support/clock';
import { body, comment, el, text } from './support/dom';

const markdown = (...content: (HtmlNode | string)[]): string => htmlToMarkdown(body(...content)).markdown;
const rich = (...content: (HtmlNode | string)[]): boolean => htmlToMarkdown(body(...content)).rich;

describe('formatted text as Markdown: inside a line', () => {
  it('keeps emphasis, with the spaces at its ends left outside', () => {
    assert.equal(markdown('some ', el('b', 'bold'), ' and ', el('em', 'slanted'), ' words'), 'some **bold** and *slanted* words');
    assert.equal(markdown('a', el('strong', ' spaced '), 'b'), 'a **spaced** b');
    assert.equal(markdown(el('del', 'gone'), ' ', el('s', 'too')), '~~gone~~ ~~too~~');
    assert.equal(markdown(el('b', el('i', 'both'))), '***both***');
    assert.equal(markdown(el('b', 'one ', el('b', 'and the same'))), '**one and the same**');
    assert.equal(markdown(el('b', '  ')), '');
  });

  it('reads the emphasis a word processor writes as a style', () => {
    assert.equal(markdown(el('span', { style: 'font-weight:700' }, 'heavy')), '**heavy**');
    assert.equal(markdown(el('span', { style: 'font-weight: bold; color: red' }, 'heavy')), '**heavy**');
    assert.equal(markdown(el('span', { style: 'font-style:italic' }, 'leaning')), '*leaning*');
    assert.equal(markdown(el('span', { style: 'text-decoration: underline line-through' }, 'struck')), '~~struck~~');
    assert.equal(markdown(el('span', { style: 'font-weight:400' }, 'plain')), 'plain');
    // The wrapper a document editor puts around everything it copies is not bold.
    assert.equal(markdown(el('b', { style: 'font-weight:normal', id: 'docs-internal-guid-1' }, el('span', 'only text'))), 'only text');
    assert.equal(rich(el('b', { style: 'font-weight:normal' }, 'only text')), false);
  });

  it('keeps code as code, whatever is in it', () => {
    assert.equal(markdown('run ', el('code', 'npm test'), ' now'), 'run `npm test` now');
    assert.equal(markdown(el('code', 'a ` b')), '``a ` b``');
    assert.equal(markdown(el('code', '`quoted`')), '`` `quoted` ``');
    assert.equal(markdown(el('code', '**not bold** <b>')), '`**not bold** <b>`');
    assert.equal(markdown(el('kbd', 'Ctrl'), '+', el('kbd', 'C')), '`Ctrl`+`C`');
    assert.equal(markdown(el('code', '  ')), '');
  });

  it('keeps links to web addresses and nothing else as a link', () => {
    assert.equal(markdown(el('a', { href: 'https://example.com/a' }, 'the site')), '[the site](https://example.com/a)');
    assert.equal(markdown(el('a', { href: 'mailto:me@example.com' }, 'write')), '[write](mailto:me@example.com)');
    assert.equal(markdown(el('a', { href: 'https://example.com/a b' }, 'spaced')), 'spaced');
    assert.equal(markdown(el('a', { href: 'https://example.com/(x' }, 'odd')), '[odd](<https://example.com/(x>)');
    for (const href of ['javascript:alert(1)', 'file:///etc/passwd', 'vscode://x', 'command:x', '/relative', '#top', '', 'data:text/html,x']) {
      assert.equal(markdown(el('a', { href }, 'text')), 'text', href);
      assert.equal(rich(el('a', { href }, 'text')), false, href);
    }
    assert.equal(markdown(el('a', 'no address')), 'no address');
  });

  it('writes an address shown as itself the short way, and gives a link in a link one address', () => {
    assert.equal(markdown(el('a', { href: 'https://example.com/' }, 'https://example.com/')), '<https://example.com/>');
    assert.equal(
      markdown(el('a', { href: 'https://outer.example' }, 'out ', el('a', { href: 'https://inner.example' }, 'in'))),
      '[out in](https://outer.example)',
    );
    assert.equal(markdown(' ', el('a', { href: 'https://example.com' }, ' padded '), ' '), '[padded](https://example.com)');
    assert.equal(markdown(el('a', { href: 'https://example.com' }, '  ')), '');
  });

  it('keeps pictures that have a web address', () => {
    assert.equal(markdown(el('img', { src: 'https://example.com/p.png', alt: 'A [photo]' })), '![A \\[photo\\]](https://example.com/p.png)');
    assert.equal(markdown(el('img', { src: 'https://example.com/p.png' })), '![](https://example.com/p.png)');
    assert.equal(markdown(el('a', { href: 'https://example.com' }, el('img', { src: 'https://example.com/p.png', alt: 'logo' }))), '[![logo](https://example.com/p.png)](https://example.com)');
    // Without an address of the web a picture is its description; one made to count visits is nothing.
    assert.equal(markdown(el('img', { src: 'data:image/png;base64,AAAA', alt: 'inline' })), 'inline');
    assert.equal(markdown(el('img', { src: '/local.png', alt: 'local' })), 'local');
    assert.equal(markdown(el('img', { src: 'http://example.com/p.png', alt: 'plain http' })), '![plain http](http://example.com/p.png)');
    assert.equal(markdown('a', el('img', { src: 'https://t.example/pixel.gif', width: '1', height: '1' }), 'b'), 'ab');
  });

  it('escapes what Markdown would read as syntax', () => {
    assert.equal(markdown('2 * 3 * 4 and a_b and _c_'), '2 \\* 3 \\* 4 and a_b and \\_c\\_');
    assert.equal(markdown('use `ticks` and [brackets] and <tags>'), 'use \\`ticks\\` and \\[brackets\\] and \\<tags>');
    assert.equal(markdown('back\\slash &amp; and ~~tildes~~'), 'back\\\\slash \\&amp; and \\~\\~tildes\\~\\~');
    assert.equal(markdown(el('p', '# not a heading')), '\\# not a heading');
    assert.equal(markdown(el('p', '#hashtag')), '#hashtag');
    assert.equal(markdown(el('p', '- not a list')), '\\- not a list');
    assert.equal(markdown(el('p', '+ nor this')), '\\+ nor this');
    assert.equal(markdown(el('p', '> not a quote')), '\\> not a quote');
    assert.equal(markdown(el('p', '1. not numbered')), '1\\. not numbered');
    assert.equal(markdown(el('p', '2) either')), '2\\) either');
    assert.equal(markdown(el('p', '---')), '\\---');
    assert.equal(markdown(el('p', '3.14 is a number')), '3.14 is a number');
  });

  it('treats a no-break space and a run of white space as one space', () => {
    assert.equal(markdown(`a${String.fromCharCode(160)}b`), 'a b');
    assert.equal(markdown('a \n\t  b'), 'a b');
  });
});

describe('formatted text as Markdown: blocks', () => {
  it('separates paragraphs and keeps line breaks', () => {
    assert.equal(markdown(el('p', 'One.'), el('p', 'Two.')), 'One.\n\nTwo.');
    assert.equal(markdown(el('div', 'One.'), el('div', 'Two.')), 'One.\n\nTwo.');
    assert.equal(markdown(el('p', 'first', el('br'), 'second')), 'first  \nsecond');
    assert.equal(markdown('first', el('br'), el('br'), 'second'), 'first\n\nsecond');
    assert.equal(markdown('loose text', el('p', 'in a paragraph'), 'more'), 'loose text\n\nin a paragraph\n\nmore');
    assert.equal(markdown(el('p', '  '), el('p')), '');
  });

  it('writes headings', () => {
    assert.equal(markdown(el('h1', 'Title'), el('p', 'Text.')), '# Title\n\nText.');
    assert.equal(markdown(el('h3', 'With ', el('code', 'code'), ' and ', el('b', 'bold'))), '### With `code` and **bold**');
    assert.equal(markdown(el('h6', 'Deep')), '###### Deep');
    assert.equal(markdown(el('h2', 'two', el('br'), 'lines')), '## two lines');
    assert.equal(markdown(el('h2', ' ')), '');
  });

  it('writes lists, nested ones included', () => {
    assert.equal(markdown(el('ul', el('li', 'one'), el('li', 'two'))), '- one\n- two');
    assert.equal(markdown(el('ol', el('li', 'one'), el('li', 'two'))), '1. one\n2. two');
    assert.equal(markdown(el('ol', { start: '5' }, el('li', 'five'), el('li', 'six'))), '5. five\n6. six');
    assert.equal(
      markdown(el('ul', el('li', 'fruit', el('ul', el('li', 'apple'), el('li', 'pear'))), el('li', 'bread'))),
      '- fruit\n  - apple\n  - pear\n- bread',
    );
    assert.equal(
      markdown(el('ol', el('li', 'first', el('ul', el('li', 'detail'))), el('li', 'second'))),
      '1. first\n   - detail\n2. second',
    );
    // A list written directly inside another, without an item around it.
    assert.equal(markdown(el('ul', el('li', 'one'), el('ul', el('li', 'inner')))), '- one\n  - inner');
    assert.equal(markdown(el('ul', el('li', el('p', 'para one'), el('p', 'para two')))), '- para one\n\n  para two');
    assert.equal(markdown(el('ul')), '');
    assert.equal(markdown(el('li', 'alone')), '- alone');
  });

  it('writes the check box of a task', () => {
    assert.equal(
      markdown(
        el('ul', el('li', el('input', { type: 'checkbox', checked: '' }), ' done'), el('li', el('input', { type: 'checkbox' }), ' to do')),
      ),
      '- [x] done\n- [ ] to do',
    );
    assert.equal(markdown(el('ul', el('li', el('p', el('input', { type: 'checkbox' }), 'inside a paragraph')))), '- [ ] inside a paragraph');
    assert.equal(markdown(el('ul', el('li', el('input', { type: 'text' }), 'a field'))), '- a field');
  });

  it('writes quotes, code blocks and rules', () => {
    assert.equal(markdown(el('blockquote', el('p', 'One.'), el('p', 'Two.'))), '> One.\n>\n> Two.');
    assert.equal(markdown(el('blockquote', 'said ', el('i', 'softly'))), '> said *softly*');
    assert.equal(markdown(el('pre', 'const a = 1;\nconst b = `x`;\n')), '```\nconst a = 1;\nconst b = `x`;\n```');
    assert.equal(markdown(el('pre', el('code', { class: 'hljs language-ts' }, 'let a: number;'))), '```ts\nlet a: number;\n```');
    assert.equal(markdown(el('pre', { class: 'highlight-source-shell' }, 'ls -la')), '```shell\nls -la\n```');
    assert.equal(markdown(el('pre', 'a ``` b')), '````\na ``` b\n````');
    assert.equal(markdown(el('pre', el('div', 'line one'), el('div', 'line two'))), '```\nline one\nline two\n```');
    assert.equal(markdown(el('pre', '<b>*not*</b> _escaped_')), '```\n<b>*not*</b> _escaped_\n```');
    assert.equal(markdown(el('pre', '   ')), '');
    assert.equal(markdown(el('p', 'above'), el('hr'), el('p', 'below')), 'above\n\n---\n\nbelow');
  });

  it('writes a table, as a spreadsheet copies its cells', () => {
    const sheet = el(
      'table',
      el('colgroup', el('col')),
      el('tbody', el('tr', el('td', 'Name'), el('td', 'Total')), el('tr', el('td', 'Ana'), el('td', '10')), el('tr', el('td', 'Rui'), el('td', '7'))),
    );
    assert.equal(markdown(sheet), '| Name | Total |\n| --- | --- |\n| Ana | 10 |\n| Rui | 7 |');
    assert.equal(rich(sheet), true);
  });

  it('keeps the alignment of the columns and what is inside the cells', () => {
    const table = el(
      'table',
      el('thead', el('tr', el('th', { align: 'left' }, 'A'), el('th', { style: 'text-align: center' }, 'B'), el('th', { align: 'right' }, 'C'))),
      el('tbody', el('tr', el('td', el('b', 'bold'), ' | pipe'), el('td', el('p', 'two'), el('p', 'paragraphs')), el('td', 'a', el('br'), 'b'))),
    );
    assert.equal(markdown(table), '| A | B | C |\n| :--- | :---: | ---: |\n| **bold** \\| pipe | two paragraphs | a b |');
  });

  it('fills the rows of a table that are short, and what a wide cell covers', () => {
    const table = el('table', el('tr', el('td', { colspan: '2' }, 'wide'), el('td', 'c')), el('tr', el('td', 'a')), el('tr'));
    assert.equal(markdown(table), '| wide |  | c |\n| --- | --- | --- |\n| a |  |  |\n|  |  |  |');
  });

  it('reads a table of one column, or one made to lay a page out, as text', () => {
    assert.equal(markdown(el('table', el('tr', el('td', 'one')), el('tr', el('td', 'two')))), 'one\n\ntwo');
    assert.equal(rich(el('table', el('tr', el('td', 'one')), el('tr', el('td', 'two')))), false);
    assert.equal(markdown(el('table', el('tr', el('td', el('p', 'A page.'), el('ul', el('li', 'item')))))), 'A page.\n\n- item');
  });

  it('writes the terms of a list of definitions in bold', () => {
    assert.equal(markdown(el('dl', el('dt', 'Term'), el('dd', 'What it means.'))), '**Term**\n\nWhat it means.');
  });
});

describe('formatted text as Markdown: what is left out', () => {
  it('never copies scripts, styles, forms or what belongs to the page', () => {
    const page = body(
      el('style', 'p { color: red }'),
      el('script', 'alert(1)'),
      el('meta', { charset: 'utf-8' }),
      comment('StartFragment'),
      el('p', 'kept'),
      el('iframe', { src: 'https://example.com' }, 'frame'),
      el('button', 'Press'),
      el('svg', el('text', 'drawing')),
      el('textarea', 'typed'),
      comment('EndFragment'),
    );
    assert.deepEqual(htmlToMarkdown(page), { markdown: 'kept', rich: false });
  });

  it('reads an element it does not know for what is inside it', () => {
    assert.equal(markdown(el('google-sheets-html-origin', el('table', el('tr', el('td', 'a'), el('td', 'b'))))), '| a | b |\n| --- | --- |');
    assert.equal(markdown(el('o:p', ' '), el('p', 'text')), 'text');
    assert.equal(markdown(el('section', el('article', el('p', 'deep')))), 'deep');
  });

  it('lets something made of lines out of an element that belongs to a line', () => {
    const copied = el('b', { style: 'font-weight:normal' }, el('p', 'One.'), el('p', 'Two.'));
    assert.equal(markdown(copied), 'One.\n\nTwo.');
    assert.equal(markdown(el('span', el('h2', 'Title'), 'text')), '## Title\n\ntext');
  });

  it('says whether there is formatting worth keeping', () => {
    assert.equal(rich('only words'), false);
    assert.equal(rich(el('p', 'one'), el('p', 'two')), false);
    assert.equal(rich(el('span', { style: 'color: red' }, 'coloured')), false);
    assert.equal(rich(el('p', 'first', el('br'), 'second')), false);
    for (const node of [el('b', 'x'), el('i', 'x'), el('code', 'x'), el('a', { href: 'https://example.com' }, 'x'), el('h1', 'x'), el('ul', el('li', 'x')), el('pre', 'x'), el('hr'), el('blockquote', 'x')]) {
      assert.equal(rich(node), true, node.nodeName);
    }
    assert.deepEqual(htmlToMarkdown(body()), { markdown: '', rich: false });
    assert.deepEqual(htmlToMarkdown(el('b', 'bold alone')), { markdown: '**bold alone**', rich: true });
    assert.deepEqual(htmlToMarkdown(text('just text')), { markdown: 'just text', rich: false });
  });

  it('gives up on a tree too deep or too large instead of taking forever', () => {
    let deep: HtmlNode = el('b', 'bottom');
    for (let level = 0; level < 500; level++) deep = el('div', deep);
    const spent = stopwatch();
    assert.equal(typeof htmlToMarkdown(body(deep)).markdown, 'string');

    const wide = el('ul', ...Array.from({ length: 5000 }, (_unused, index) => el('li', `item ${index}`)));
    assert.equal(htmlToMarkdown(body(wide)).markdown.split('\n').length, 5000);

    // Built without spreading: that many arguments in one call is more than the engine takes.
    const huge: HtmlNode = { ...el('p'), childNodes: Array.from({ length: 200_001 }, () => el('span', 'x')) };
    assert.deepEqual(htmlToMarkdown(body(huge)), { markdown: '', rich: false });
    assert.ok(spent() < 5000, `took ${spent()} ms`);
  });
});
