import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { stopwatch } from './support/clock';
import { MAX_DROPPED, MAX_LINK_LENGTH, MAX_TITLE_LENGTH } from '../src/shared/protocol';
import { carriesReferences, readDrop, titleFromHtml, type Transfer } from '../src/webview/drop';

/** What a browser hands over on a drop: data by type, and the files that came from outside. */
function transfer(data: Record<string, string>, files = 0): Transfer {
  return { types: [...Object.keys(data), ...(files > 0 ? ['Files'] : [])], getData: (type) => data[type] ?? '', files: { length: files } };
}

describe('telling what a drag brings', () => {
  it('accepts files and addresses', () => {
    for (const types of [['Files'], ['text/uri-list', 'text/plain'], ['application/vnd.code.uri-list'], ['resourceurls', 'codefiles'], ['text/x-moz-url'], ['TEXT/URI-LIST']]) {
      assert.equal(carriesReferences(types), true, types.join());
    }
  });

  it('leaves plain text to the editor', () => {
    for (const types of [[], ['text/plain'], ['text/plain', 'text/html'], ['application/json'], ['codefiles']]) {
      assert.equal(carriesReferences(types), false, types.join());
    }
  });
});

describe('reading what was dropped', () => {
  it('takes every file dragged from the Explorer of VS Code', () => {
    const dropped = readDrop(
      transfer({
        'application/vnd.code.uri-list': 'file:///w/img/a.png\r\nfile:///w/docs/b.md\r\n',
        'text/uri-list': 'file:///w/img/a.png',
        'text/plain': '/w/img/a.png\n/w/docs/b.md',
      }),
    );
    assert.deepEqual(dropped, { uris: ['file:///w/img/a.png', 'file:///w/docs/b.md'], title: '', outside: 0 });
  });

  it('falls back to the other lists a drag may carry', () => {
    assert.deepEqual(readDrop(transfer({ resourceurls: '["file:///w/a.png","file:///w/b.png"]' })).uris, ['file:///w/a.png', 'file:///w/b.png']);
    assert.deepEqual(readDrop(transfer({ resourceurls: 'not json', 'text/uri-list': 'file:///w/a.png' })).uris, ['file:///w/a.png']);
    assert.deepEqual(readDrop(transfer({ resourceurls: '{"a":1}', 'text/uri-list': '# a comment\nfile:///w/a.png\n' })).uris, ['file:///w/a.png']);
    assert.deepEqual(readDrop(transfer({ 'text/x-moz-url': 'https://example.com/a\nThe Page' })), { uris: ['https://example.com/a'], title: 'The Page', outside: 0 });
  });

  it('takes the title that came with a single web address', () => {
    const link = transfer({
      'text/uri-list': 'https://example.com/docs#install',
      'text/plain': 'https://example.com/docs#install',
      'text/html': '<meta charset="utf-8"><a href="https://example.com/docs#install">Installing &amp; <b>running</b></a>',
    });
    assert.deepEqual(readDrop(link), { uris: ['https://example.com/docs#install'], title: 'Installing & running', outside: 0 });
    const several = transfer({ 'application/vnd.code.uri-list': 'https://a.example\nhttps://b.example', 'text/html': '<a href="https://a.example">A</a>' });
    assert.equal(readDrop(several).title, '', 'a title names one address, not several');
  });

  it('counts the files that came from outside, which have no address', () => {
    assert.deepEqual(readDrop(transfer({}, 2)), { uris: [], title: '', outside: 2 });
    assert.deepEqual(readDrop(transfer({ 'text/uri-list': 'https://example.com/a.png' }, 1)), { uris: ['https://example.com/a.png'], title: '', outside: 0 });
  });

  it('ignores what is not an address, repeats, and what is too long', () => {
    const dropped = readDrop(transfer({ 'text/uri-list': `relative/path\n/absolute/path\n\nfile:///w/a.md\nfile:///w/a.md\nhttps://${'x'.repeat(MAX_LINK_LENGTH)}` }));
    assert.deepEqual(dropped.uris, ['file:///w/a.md']);
    assert.deepEqual(readDrop(transfer({ 'text/plain': 'just words' })), { uris: [], title: '', outside: 0 });
  });

  it('bounds how much it passes on', () => {
    const many = Array.from({ length: MAX_DROPPED + 20 }, (_, index) => `file:///w/${index}.md`).join('\n');
    assert.equal(readDrop(transfer({ 'application/vnd.code.uri-list': many })).uris.length, MAX_DROPPED);
    const long = readDrop(transfer({ 'text/uri-list': 'https://example.com', 'text/html': `<a href="x">${'t'.repeat(MAX_TITLE_LENGTH * 2)}</a>` }));
    assert.equal(long.title.length, MAX_TITLE_LENGTH);
  });
});

describe('title of a dragged link', () => {
  it('is the text of the link, as text', () => {
    assert.equal(titleFromHtml('<a href="https://e.com">Example Domain</a>'), 'Example Domain');
    assert.equal(titleFromHtml('<html><body><!--StartFragment--><a href="x"  class="k">  Two\n  lines </a><!--EndFragment--></body></html>'), 'Two lines');
    assert.equal(titleFromHtml('<A HREF="x">Tom &amp; Jerry &#233; &lt;3</A>'), 'Tom & Jerry é <3');
    assert.equal(titleFromHtml('<a href="x"><span>nested <i>markup</i></span><script>alert(1)</script></a>'), 'nested markupalert(1)');
  });

  it('is the description of a picture that is a link', () => {
    assert.equal(titleFromHtml('<a href="x"><img src="logo.png" alt="The logo"></a>'), 'The logo');
    assert.equal(titleFromHtml("<a href='x'><img alt='Single &quot;quoted&quot;' src='l.png'></a>"), 'Single "quoted"');
    assert.equal(titleFromHtml('<a href="x"><img src="logo.png"></a>'), '');
    assert.equal(titleFromHtml('<a href="x"><img src="first.png"><img src="second.png" alt="The second"></a>'), 'The second');
  });

  it('reads a ">" inside a quoted value as part of the value', () => {
    assert.equal(titleFromHtml('<a href="x" title="a > b">The text</a>'), 'The text');
    assert.equal(titleFromHtml('<a href="x"><b title="1 > 0">bold</b> and plain</a>'), 'bold and plain');
    assert.equal(titleFromHtml(`<a href="x"><img alt="more > less" src='p.png'></a>`), 'more > less');
    // Quotes in the text between tags are text.
    assert.equal(titleFromHtml(`<a href="x">it's "quoted" <i>here</i></a>`), `it's "quoted" here`);
  });

  it('is empty when the HTML has no link', () => {
    assert.equal(titleFromHtml(''), '');
    assert.equal(titleFromHtml('<p>some text</p>'), '');
    assert.equal(titleFromHtml('<img src="a.png" alt="alone">'), '');
    assert.equal(titleFromHtml('<a href="x">never closed'), '');
    assert.equal(titleFromHtml('<a href="x'), '');
    assert.equal(titleFromHtml('<abbr>not a link</abbr>'), '');
  });

  it('keeps as text a tag that is never closed', () => {
    assert.equal(titleFromHtml('<a href="x">1 < 2</a>'), '1 < 2');
    assert.equal(titleFromHtml('<a href="x">a <b>b</b> < c</a>'), 'a b < c');
  });

  it('reads only the beginning of a very long piece of HTML', () => {
    assert.equal(titleFromHtml(`${'<p>x</p>'.repeat(5000)}<a href="x">far away</a>`), '');
  });

  it('takes one pass over text made of unfinished tags', () => {
    // Each of these made a pattern start over from every "<": tens to hundreds of milliseconds
    // for what is read of a drag, seconds on a busy machine. Read by position they take well
    // under a millisecond, so the limit below is not a matter of how fast the machine is.
    const hostile = [
      '<a '.repeat(200_000),
      `<a href="x">${'<'.repeat(200_000)}</a>`,
      `<a href="x">${'<img '.repeat(50_000)}</a>`,
      `<a href="x">${'<img alt="'.repeat(20_000)}</a>`,
      `<a href="x">${'</a '.repeat(50_000)}`,
      `<a href="x">${'&amp'.repeat(50_000)}</a>`,
      `<a href="x">${'&'.repeat(200_000)}</a>`,
      `<a href="x"${' '.repeat(200_000)}`,
    ];
    const spent = stopwatch();
    for (let round = 0; round < 20; round++) for (const html of hostile) titleFromHtml(html);
    assert.ok(spent() < 1000, `twenty rounds of every hostile text within a second: took ${spent()} ms`);
  });
});
