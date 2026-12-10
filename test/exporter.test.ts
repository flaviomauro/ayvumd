import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildExport, type ExportJob } from '../src/webview/exporter';
import { NO_FOOTNOTES } from '../src/webview/livePreview/footnotes';
import { NO_REFERENCES } from '../src/webview/livePreview/references';

/** An export of a document with nothing to draw: its pictures are asked of `images`. */
const job = (markdown: string, over: Partial<ExportJob> = {}): ExportJob => ({
  markdown,
  frontMatter: null,
  context: { references: NO_REFERENCES, footnotes: NO_FOOTNOTES, math: true, alertTitle: (kind) => kind },
  texts: { diagram: 'Diagram', back: 'Back to the text', details: 'Details' },
  language: '',
  fallbackTitle: 'notes',
  images: () => Promise.resolve([]),
  ...over,
});
const titleOf = (page: string): string => /<title>([^<]*)<\/title>/.exec(page)?.[1] ?? '(none)';

describe('an export put together', () => {
  it('is named by the front matter, then by the first heading, then by the file', async () => {
    assert.equal(titleOf(await buildExport(job('# Heading\n\nText', { frontMatter: '---\ntitle: From the front matter\ntags: [a]\n---' }))), 'From the front matter');
    assert.equal(titleOf(await buildExport(job('# Heading\n\nText', { frontMatter: '---\nTitle: "Quoted: yes"\n---' }))), 'Quoted: yes');
    assert.equal(titleOf(await buildExport(job('## Second\n\n# Heading\n\nText', { frontMatter: '---\nauthor: someone\n---' }))), 'Heading');
    // A title that is a list or a map is no name.
    assert.equal(titleOf(await buildExport(job('# Heading', { frontMatter: '---\ntitle:\n  - a\n  - b\n---' }))), 'Heading');
    assert.equal(titleOf(await buildExport(job('# Heading', { frontMatter: '---\nmeta:\n  title: Inner\n---' }))), 'Heading');
    assert.equal(titleOf(await buildExport(job('Only text.'))), 'notes');
    assert.equal(titleOf(await buildExport(job('Only text.', { frontMatter: '---\ntitle: ""\n---' }))), 'notes');
  });

  it('says the language it is told', async () => {
    assert.ok((await buildExport(job('Texto', { language: 'pt-BR' }))).includes('<html lang="pt-BR">'));
    assert.ok((await buildExport(job('Text'))).includes('<html>\n'));
  });

  it('asks for the pictures of the project once, and holds the ones that came', async () => {
    const asked: string[][] = [];
    const page = await buildExport(
      job('![a](img/a.png) ![b](<img/b c.png>) ![a](img/a.png) ![w](https://example.com/w.png) ![big](img/big.png)', {
        images: (addresses) => {
          asked.push(addresses);
          return Promise.resolve(['data:image/png;base64,AAAA', 'data:image/png;base64,BBBB', null]);
        },
      }),
    );
    assert.deepEqual(asked, [['img/a.png', 'img/b c.png', 'img/big.png']]);
    assert.ok(
      page.includes(
        '<p><img src="data:image/png;base64,AAAA" alt="a"> <img src="data:image/png;base64,BBBB" alt="b"> <img src="data:image/png;base64,AAAA" alt="a"> ' +
          '<img src="https://example.com/w.png" alt="w"> <img src="img/big.png" alt="big"></p>',
      ),
    );
  });

  it('names by their paths the pictures that did not come, and asks for none when there is none', async () => {
    // An answer that is late is an empty one.
    const late = await buildExport(job('![a](img/a.png) ![b](img/b.png)', { images: () => Promise.resolve([]) }));
    assert.ok(late.includes('<p><img src="img/a.png" alt="a"> <img src="img/b.png" alt="b"></p>'));
    // What is not an address that holds a picture is not written as one.
    const odd = await buildExport(job('![a](img/a.png)', { images: () => Promise.resolve([undefined as unknown as string]) }));
    assert.ok(odd.includes('<img src="img/a.png" alt="a">'));
    for (const answer of ['javascript:alert(1)', 'https://example.com/a.png', 'data:text/html;base64,AAAA', '']) {
      const page = await buildExport(job('![a](img/a.png)', { images: () => Promise.resolve([answer]) }));
      assert.ok(page.includes('<img src="img/a.png" alt="a">'), answer);
    }
    let asked = 0;
    await buildExport(job('No picture here, but ![one of the web](https://example.com/w.png).', { images: () => (asked++, Promise.resolve([])) }));
    assert.equal(asked, 0);
  });

  it('gives the blocks of code the colours of their languages, by the names the editor knows them by', async () => {
    const fence = '```';
    const block = (language: string, code: string): string => `${fence}${language}\n${code}\n${fence}`;
    const page = await buildExport(
      job([block('js', 'const a = 1;'), block('PY', 'x = None'), block('jsonc', '{"a": true}'), block('zzz', 'const a = 1;'), block('text', 'const b = 1;'), block('', 'const c = 1;')].join('\n\n')),
    );
    assert.ok(page.includes('<pre><code class="language-js"><span class="tok-keyword">const</span> a = <span class="tok-number">1</span>;</code></pre>'), page);
    // A name the editor reads as another ("py"), and one that holds the name of a language ("jsonc").
    assert.ok(page.includes('<pre><code class="language-PY">x = <span class="tok-atom">None</span></code></pre>'), page);
    assert.ok(page.includes('<pre><code class="language-jsonc">{<span class="tok-property">"a"</span>: <span class="tok-atom">true</span>}</code></pre>'), page);
    // A language that is not known, text that is no code, and a block that names nothing.
    assert.ok(page.includes('<pre><code class="language-zzz">const a = 1;</code></pre>'), page);
    assert.ok(page.includes('<pre><code class="language-text">const b = 1;</code></pre>'), page);
    assert.ok(page.includes('<pre><code>const c = 1;</code></pre>'), page);
  });

  it('escapes the code it colours, and writes as it is code that its parser cannot follow', async () => {
    const hostile = await buildExport(job('```html\n<script>alert(1)</script><img src=x onerror=alert(1)>\n```\n\n```js\n"</code></pre><script>alert(2)</script>"\n```'));
    assert.equal(/<script|<img|<\/code><\/pre><script/i.test(hostile), false, hostile);
    assert.ok(hostile.includes('&lt;<span class="tok-meta">script</span>&gt;'), hostile);
    assert.ok(hostile.includes('<span class="tok-string">"&lt;/code&gt;&lt;/pre&gt;&lt;script&gt;alert(2)&lt;/script&gt;"</span>'), hostile);
    // Code that nests deeper than a parser follows: the block is whole, and plain.
    const deep = '('.repeat(20000);
    const page = await buildExport(job(`\`\`\`js\n${deep}\n\`\`\`\n\n\`\`\`js\nlet a;\n\`\`\``));
    assert.ok(page.includes(`<pre><code class="language-js">${deep}</code></pre>`));
    assert.ok(page.includes('<pre><code class="language-js"><span class="tok-keyword">let</span> a;</code></pre>'));
  });

  it('makes, when asked, the page a PDF is made of', async () => {
    const page = await buildExport(job('[file](other.md) ![w](https://example.com/w.png)\n\n```js\nlet a;\n```', { pdf: { paper: 'Letter', remoteImages: false } }));
    assert.ok(page.includes('@page{size:letter;'), page);
    // It names no file beside it and fetches nothing; its code has its colours.
    assert.ok(page.includes('<p>file w</p>'), page);
    assert.ok(page.includes('<span class="tok-keyword">let</span> a;'), page);
    // Left out, the page is one of its own.
    const own = await buildExport(job('[file](other.md)'));
    assert.equal(own.includes('@page'), false);
    assert.ok(own.includes('<a href="other.md">file</a>'));
    // Remote images disabled on a standalone HTML page: CSP and output omit https:.
    const offline = await buildExport(job('![w](https://example.com/w.png)', { remoteImages: false }));
    assert.ok(offline.includes('img-src data: file:; media-src file:;'), offline);
    assert.equal(offline.includes('https://example.com/w.png'), false, offline);
  });

  it('fails when the pictures cannot be asked for, for who exports to say so', async () => {
    await assert.rejects(buildExport(job('![a](img/a.png)', { images: () => Promise.reject(new Error('gone')) })), /gone/);
  });
});
