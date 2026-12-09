import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { stopwatch } from './support/clock';
import { CODE_KINDS } from '../src/webview/codeKinds';
import {
  EXPORT_POLICY,
  exportPolicy,
  exportHtml,
  exportNeeds,
  headingTitle,
  localAddress,
  MAX_COLOURED_BLOCK,
  MAX_COLOURED_LENGTH,
  MAX_EXPORT_DIAGRAMS,
  MAX_EXPORT_FORMULAS,
  MAX_EXPORT_IMAGES,
  MAX_EXPORT_LANGUAGES,
  pdfPolicy,
  type ExportOptions,
  type ExportResources,
} from '../src/webview/exportHtml';
import { scanFootnotes } from '../src/webview/livePreview/footnotes';
import { scanReferences } from '../src/webview/livePreview/references';

/** What an export is told about a document: its link definitions and its notes, as the editor has them. */
const options = (markdown: string, over: Partial<ExportOptions> = {}): ExportOptions => {
  const lines = markdown.split('\n');
  return {
    references: scanReferences(lines),
    footnotes: scanFootnotes(lines),
    math: true,
    alertTitle: (kind) => kind.toUpperCase(),
    title: 'Title',
    language: '',
    texts: { diagram: 'Diagram', back: 'Back to the text', details: 'Details' },
    ...over,
  };
};

/** Nothing was read and nothing was drawn. */
const NOTHING: ExportResources = { image: () => null, diagram: () => null, formula: () => null };
/** Everything was: a picture holds its own address, a diagram its code and a formula its length. */
const EVERYTHING: ExportResources = {
  image: (address) => `data:image/png;base64,${Buffer.from(address).toString('base64')}`,
  diagram: (kind, code) => ({ url: `data:image/svg+xml;base64,${Buffer.from(`${kind}:${code}`).toString('base64')}`, width: 120.4, height: 80.6 }),
  formula: (tex, display) => `<math display="${display ? 'block' : 'inline'}"><mi>${tex.length}</mi></math>`,
};
const held = (address: string): string => `data:image/png;base64,${Buffer.from(address).toString('base64')}`;
/** The colours of the code of two languages are known: a block of one of them holds the length of its code, as a keyword. */
const COLOURED: ExportResources = {
  ...NOTHING,
  code: (language, code) => (language === 'js' || language === 'python' ? `<span class="tok-keyword">${code.length}</span>` : null),
};

/** How much a colour stands out from another, as the guidelines for accessible pages measure it: from 1 to 21. */
function contrast(first: string, second: string): number {
  const light = (colour: string): number => {
    const hex = colour.length === 4 ? [...colour.slice(1)].map((digit) => digit + digit).join('') : colour.slice(1);
    const [red, green, blue] = [0, 2, 4].map((at) => {
      const part = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
      return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
  };
  const [high, low] = [light(first), light(second)].sort((a, b) => b - a);
  return (high! + 0.05) / (low! + 0.05);
}

const page = (markdown: string, resources = NOTHING, over: Partial<ExportOptions> = {}): string => exportHtml(markdown, options(markdown, over), resources);
/** What the page shows: what is between the marks of its main part. */
const body = (markdown: string, resources = NOTHING, over: Partial<ExportOptions> = {}): string => {
  const text = page(markdown, resources, over);
  const from = text.indexOf('<main>\n');
  const to = text.lastIndexOf('\n</main>');
  assert.ok(from > 0 && to > from, 'the page has a main part');
  return text.slice(from + 7, to);
};

// ---------------------------------------------------------------------------------------------
// What a page may be made of

const ELEMENTS = new Set([
  ...['html', 'head', 'meta', 'title', 'style', 'body', 'main'],
  ...['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'blockquote', 'pre', 'hr', 'br'],
  ...['ul', 'ol', 'li', 'input', 'table', 'caption', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td'],
  ...['a', 'img', 'video', 'figure', 'details', 'summary'],
  ...['strong', 'em', 'del', 'u', 'ins', 'mark', 'small', 'sub', 'sup', 'kbd', 'code', 'span'],
  ...['math', 'mi'],
]);
/** The names an element of the page may have: the ones the style sheet knows, and the language a block of code names. */
const CLASS =
  /^(?:language-[A-Za-z0-9_+#.-]+|alert alert-(?:note|tip|important|warning|caution)|alert-title|task|centered|diagram|math|footnotes|footnote|footnote-ref|footnote-back|tok-[a-z]+(?: tok-[a-z]+)*)$/;
const ATTRIBUTES = new Set([
  ...['charset', 'http-equiv', 'content', 'name', 'lang'],
  ...['id', 'class', 'style', 'title', 'aria-label'],
  ...['href', 'src', 'alt', 'width', 'height', 'controls', 'open', 'start', 'type', 'disabled', 'checked', 'display', 'colspan', 'rowspan'],
]);
/** What an address of the page may start with: nothing that runs, and nothing that is not a picture inside it. */
const ADDRESS = /^(?:https?:\/\/|mailto:|#|data:image\/(?:png|jpe?g|gif|webp|bmp|avif|svg\+xml)[;,]|(?![a-zA-Z][a-zA-Z0-9+.-]*:)(?!\/\/))/;
/** The only things a style written on an element says. */
const STYLE = /^(?:text-align:(?:left|center|right)|(?:(?:width|height):[\d.]+(?:px|%|em|rem)?;?)+)$/;

/** Fails when the page has an element, an attribute or an address that an export never writes. */
function checkPage(text: string, about: string): void {
  // The style sheets are the ones of the exporter: its own and, with a formula that is drawn,
  // the one that draws formulas. What the document says never reaches them.
  const sheets = [...text.matchAll(/<style>\n([\s\S]*?)\n<\/style>\n/g)];
  assert.ok(sheets.length === 1 || sheets.length === 2, `${about}: ${sheets.length} style sheets`);
  if (sheets[1]) assert.ok(sheets[1][1]!.startsWith('/* Formulas are drawn by'), `${about}: a style sheet of the document`);
  const rest = sheets.reduce((left, sheet) => left.replace(sheet[0], ''), text);
  assert.equal(rest.includes('<style'), false, `${about}: a style sheet out of place`);
  for (const tag of rest.matchAll(/<\/?([a-zA-Z][^\s/>]*)((?:"[^"]*"|[^">])*)>/g)) {
    const name = tag[1]!.toLowerCase();
    assert.ok(ELEMENTS.has(name), `${about}: <${name}>`);
    for (const attribute of tag[2]!.matchAll(/([^\s="]+)(?:="([^"]*)")?/g)) {
      const key = attribute[1]!.toLowerCase();
      const value = attribute[2] ?? '';
      assert.ok(ATTRIBUTES.has(key), `${about}: <${name} ${key}>`);
      if (key === 'href' || key === 'src') assert.match(value.replace(/&amp;/g, '&'), ADDRESS, `${about}: ${key}="${value}"`);
      if (key === 'style') assert.match(value, STYLE, `${about}: style="${value}"`);
      if (key === 'class') assert.match(value, CLASS, `${about}: class="${value}"`);
      // Only the words of code are parts of a line, and each says its kind.
      if (name === 'span') assert.equal(key, 'class', `${about}: <span ${key}>`);
    }
  }
  // Every "<" that is left is the start of one of the elements above, the doctype, or a comment of nothing.
  assert.equal(/<(?![a-zA-Z/]|!DOCTYPE html>)/.test(rest), false, `${about}: a stray "<"`);
}

/**
 * Fails when a page made for a PDF has an address that what makes the PDF would follow to a
 * file, or to the web for anything but a picture it was told to fetch.
 */
function checkPdfPage(text: string, remoteImages: boolean): void {
  const main = text.slice(text.indexOf('<main>'));
  for (const found of main.matchAll(/<([a-z]+)\b[^>]*?\s(href|src)="([^"]*)"/g)) {
    const [, element, attribute, value] = found;
    // A link is not followed when the PDF is made: it may lead to the web, to an address of mail or to a place of the page.
    if (attribute === 'href') assert.match(value!, /^(?:https?:\/\/|mailto:|#)/, `<${element} href="${value}">`);
    else assert.match(value!, remoteImages ? /^(?:data:image\/|https:\/\/)/ : /^data:image\//, `<${element} src="${value}">`);
  }
  assert.equal(/<video|<audio|<source/.test(main), false, 'something to play');
  assert.equal(/<details(?! open)/.test(main), false, 'a section that is closed');
}

describe('a document exported to HTML', () => {
  it('is a page of its own: what a browser needs to open it, and the document in it', () => {
    const text = page('# One\n\nText.', NOTHING, { title: 'My notes' });
    assert.ok(text.startsWith('<!DOCTYPE html>\n<html>\n<head>\n<meta charset="utf-8">\n'));
    assert.ok(text.includes(`<meta http-equiv="Content-Security-Policy" content="${EXPORT_POLICY}">`));
    assert.ok(text.includes('<meta name="viewport" content="width=device-width, initial-scale=1">'));
    assert.ok(text.includes('<title>My notes</title>'));
    assert.ok(text.includes('<body>\n<main>\n<h1 id="one">One</h1>\n<p>Text.</p>\n</main>\n</body>\n</html>\n'));
    assert.ok(text.endsWith('</html>\n'));
    checkPage(text, 'a small page');
  });

  it('says its language only when the document does', () => {
    assert.ok(page('Text').includes('<html>\n'));
    assert.ok(page('Texto', NOTHING, { language: 'pt-BR' }).includes('<html lang="pt-BR">\n'));
  });

  it('follows the reader in light and dark, and is dark on white on paper', () => {
    const text = page('Text');
    assert.ok(text.includes('color-scheme:light dark'));
    assert.ok(text.includes('@media (prefers-color-scheme:dark)'));
    assert.ok(text.includes('@media print'));
    // Nothing of the style sheet comes from anywhere but the page: no file and no address.
    const sheet = /<style>\n([\s\S]*?)\n<\/style>/.exec(text)![1]!;
    assert.equal(/url\(|@import|@font-face|expression\(|https?:/i.test(sheet), false);
  });

  it('tells the browser that nothing in it may run or reach out, but its pictures', () => {
    const policy: string = EXPORT_POLICY;
    assert.equal(policy, "default-src 'none'; img-src data: https: file:; media-src https: file:; style-src 'unsafe-inline'; font-src data:");
    // Without remote images on, the page reaches no address of the web; and never over plain http.
    assert.equal(exportPolicy(false), "default-src 'none'; img-src data: file:; media-src file:; style-src 'unsafe-inline'; font-src data:");
    assert.equal(/http:/.test(exportPolicy(true)) || /http:/.test(exportPolicy(false)), false);
    // Nothing is named that would let a script, a frame, a form or a connection in; a font is one written in the page.
    for (const name of ['script-src', 'connect-src', 'frame-src', 'object-src', 'form-action', 'unsafe-eval', 'font-src data: http', 'font-src http']) {
      assert.equal(policy.includes(name), false, name);
    }
  });

  it('loads pictures and videos of the web only over https, and only where remote images are on', () => {
    const markdown = '![w](https://example.com/w.png) ![p](http://example.com/p.png)\n\n<video src="https://example.com/v.mp4"></video>\n\n<video src="http://example.com/v.mp4"></video>';
    const on = body(markdown, NOTHING, { remoteImages: true });
    assert.ok(on.includes('<img src="https://example.com/w.png"'), on);
    assert.ok(on.includes('<video controls src="https://example.com/v.mp4">'), on);
    assert.equal(/<(?:img|video)[^>]* src="http:/.test(on), false, 'plain http');
    const off = body(markdown, NOTHING, { remoteImages: false });
    assert.equal(/<(?:img|video)[^>]* src="https?:/.test(off), false, off);
    assert.ok(page(markdown, NOTHING, { remoteImages: false }).includes(`content="${exportPolicy(false)}"`));
  });

  it('escapes the name of the page, whatever the document calls itself', () => {
    const text = page('Text', NOTHING, { title: 'A </title><script>alert(1)</script> & "t"' });
    assert.ok(text.includes('<title>A &lt;/title&gt;&lt;script&gt;alert(1)&lt;/script&gt; &amp; "t"</title>'));
    checkPage(text, 'a hostile title');
    const tagged = page('Text', NOTHING, { language: 'x" onload="alert(1)' });
    assert.ok(tagged.includes('<html lang="x&quot; onload=&quot;alert(1)">'));
  });

  it('gives each heading the anchor the editor gives it, and leads the links of the document to them', () => {
    assert.equal(
      body('# One\n\n## Two words\n\n## Two words\n\nSee [two](#two-words), [again](#two-words-1), [Two Words](#Two-Words) and [none](#nothing).'),
      [
        '<h1 id="one">One</h1>',
        '<h2 id="two-words">Two words</h2>',
        '<h2 id="two-words-1">Two words</h2>',
        '<p>See <a href="#two-words">two</a>, <a href="#two-words-1">again</a>, <a href="#two-words">Two Words</a> and <a href="#nothing">none</a>.</p>',
      ].join('\n'),
    );
    assert.equal(body('Title\n=====\n\n### A `code` & more'), '<h1 id="title">Title</h1>\n<h3 id="a-code--more">A <code>code</code> &amp; more</h3>');
  });

  it('keeps the links of the web and the ones to files beside the document, and no other', () => {
    assert.equal(
      body('[web](https://example.com/a?b=1&c=2) [mail](mailto:someone@example.com) [file](docs/guide.md#part) [up](../README.md) [spaced](<my file.md>) [back](..\\notes\\x.md)'),
      '<p><a href="https://example.com/a?b=1&amp;c=2">web</a> <a href="mailto:someone@example.com">mail</a> <a href="docs/guide.md#part">file</a> ' +
        '<a href="../README.md">up</a> <a href="my%20file.md">spaced</a> <a href="../notes/x.md">back</a></p>',
    );
    // An address that runs something, one of another program, a drive, another machine: only what the link says.
    assert.equal(
      body('[js](javascript:alert(1)) [data](data:text/html,x) [vs](vscode://x) [f](file:///etc/passwd) [win](C:\\x\\y.md) [unc](//host/share/x.md) [cmd](command:workbench.action.quit)'),
      '<p>js data vs f win unc cmd</p>',
    );
    assert.equal(body('[t](https://example.com/"onmouseover="x)'), '<p><a href="https://example.com/&quot;onmouseover=&quot;x">t</a></p>');
    // By reference too.
    assert.equal(body('[the guide][g] and [it][j]\n\n[g]: docs/guide.md\n[j]: javascript:alert(1)'), '<p><a href="docs/guide.md">the guide</a> and it</p>');
  });

  it('holds the pictures of the project that were read, and names the others by their path', () => {
    const markdown = '![a](img/a.png) ![b](https://example.com/b.png) ![f](<img/my pic.png> "tip") <img src="img/a.png" width="40">';
    assert.equal(
      body(markdown, EVERYTHING),
      `<p><img src="${held('img/a.png')}" alt="a"> <img src="https://example.com/b.png" alt="b"> ` +
        `<img src="${held('img/my pic.png')}" alt="f"> <img src="${held('img/a.png')}" alt="" style="width:40px"></p>`,
    );
    assert.equal(
      body(markdown),
      '<p><img src="img/a.png" alt="a"> <img src="https://example.com/b.png" alt="b"> <img src="img/my%20pic.png" alt="f"> <img src="img/a.png" alt="" style="width:40px"></p>',
    );
  });

  it('keeps a picture written into the document, and says in words what the others show', () => {
    assert.equal(
      body('![c](data:image/png;base64,AAAA) ![d](data:text/html;base64,AAAA) ![e](file:///x.png) ![g](vscode-resource://x.png) ![](C:\\pics\\h.png)'),
      '<p><img src="data:image/png;base64,AAAA" alt="c"> d e g h.png</p>',
    );
    assert.equal(body('![a "q" <b>](img/a"b.png)'), '<p><img src="img/a&quot;b.png" alt="a &quot;q&quot; &lt;b&gt;"></p>');
    // Asked for, a picture is asked for by the address the document has for it, read as the editor reads it.
    const asked: string[] = [];
    body('![a](<img/my pic.png>) ![b](img/b%20c.png) ![w](https://example.com/w.png) ![d](data:image/png;base64,AAAA)', { ...NOTHING, image: (address) => (asked.push(address), null) });
    assert.deepEqual(asked, ['img/my pic.png', 'img/b%20c.png']);
  });

  it('leads from a note to the text and back, with the notes at the end of the page', () => {
    assert.equal(
      body('Text[^a] and again[^a] and[^b].\n\n[^a]: First *note*.\n[^b]: Second.\n[^a]: Repeated.\n[^c]: Unused.\n\nThe end.'),
      [
        '<p>Text<sup class="footnote-ref"><a href="#fn:1" id="fnref:1">1</a></sup> and again<sup class="footnote-ref"><a href="#fn:1">1</a></sup> and<sup class="footnote-ref"><a href="#fn:2" id="fnref:2">2</a></sup>.</p>',
        // A second note of a label and a note nothing refers to are no footnotes: they stay where they are.
        '<p><sup>1</sup> Repeated.</p>',
        '<p><sup>c</sup> Unused.</p>',
        '<p>The end.</p>',
        '<div class="footnotes">',
        `<p class="footnote" id="fn:1"><sup>1</sup> First <em>note</em>. <a class="footnote-back" href="#fnref:1" aria-label="Back to the text">${String.fromCodePoint(0x21a9)}</a></p>`,
        `<p class="footnote" id="fn:2"><sup>2</sup> Second. <a class="footnote-back" href="#fnref:2" aria-label="Back to the text">${String.fromCodePoint(0x21a9)}</a></p>`,
        '</div>',
      ].join('\n'),
    );
    // In the order of their numbers, which is the order the text refers to them, wherever they are written.
    const apart = body('[^b]: Written first.\n\nText[^a] and[^b].\n\n> [^a]: Written in a quote.\n\nThe end.');
    assert.ok(apart.endsWith(['<p>The end.</p>', '<div class="footnotes">', '<p class="footnote" id="fn:1"><sup>1</sup> Written in a quote. '].join('\n').concat(apart.slice(apart.indexOf('<a class="footnote-back" href="#fnref:1"')))), apart);
    assert.ok(apart.indexOf('id="fn:1"') < apart.indexOf('id="fn:2"'), 'the first the text refers to comes first');
    assert.equal(apart.includes('<blockquote>'), false, 'the quote that held only a note is not left behind');
    assert.equal(apart.split('id="fn:').length, 3, 'each note is written once');
    // A page that is all notes.
    assert.ok(body('[^a]: Alone.\n\nx[^a]').endsWith('</div>'));
    assert.ok(body('x[^a]\n\n[^a]: Alone.').startsWith('<p>x<sup class="footnote-ref">'));
    // The anchors of the notes are none a heading can have: a heading called "fn:1" is "fn1".
    assert.ok(body('# fn:1\n\nText[^a].\n\n[^a]: Note.').startsWith('<h1 id="fn1">fn:1</h1>'));
  });

  it('keeps the paragraphs and the blocks of a long note together, where the reference leads', () => {
    const back = `<a class="footnote-back" href="#fnref:1" aria-label="Back to the text">${String.fromCodePoint(0x21a9)}</a>`;
    const reference = '<p>x<sup class="footnote-ref"><a href="#fn:1" id="fnref:1">1</a></sup></p>';
    assert.equal(
      body('x[^1]\n\n[^1]: First *paragraph*.\n\n    Second paragraph.\n\n    - a list\n\nAfter the note.'),
      [
        reference,
        '<p>After the note.</p>',
        '<div class="footnotes">',
        `<div class="footnote" id="fn:1"><p><sup>1</sup> First <em>paragraph</em>. ${back}</p>`,
        '<p>Second paragraph.</p>',
        '<ul><li>a list</li></ul></div>',
        '</div>',
      ].join('\n'),
    );
    // A label alone on its line: the text below it, or none.
    const notes = (...written: string[]): string => ['<div class="footnotes">', ...written, '</div>'].join('\n');
    assert.equal(body('x[^1]\n\n[^1]:\n    Starts below.'), `${reference}\n${notes(`<p class="footnote" id="fn:1"><sup>1</sup> Starts below. ${back}</p>`)}`);
    assert.equal(body('x[^1]\n\n[^1]:'), `${reference}\n${notes(`<p class="footnote" id="fn:1"><sup>1</sup> ${back}</p>`)}`);
    // What a note holds is drawn as anywhere else: a table, a diagram, a formula, a picture.
    const drawn = body('x[^1]\n\n[^1]: Note:\n\n    | a |\n    |---|\n    | 1 |\n\n    ```mermaid\n    graph TD; A-->B\n    ```\n\n    $$\n    x^2\n    $$\n\n    ![p](img/p.png)\n', EVERYTHING);
    for (const part of ['<div class="footnote" id="fn:1"><p><sup>1</sup> Note: ', '<table>', '<figure class="diagram">', '<div class="math">', '<img src="data:image/png;base64,']) {
      assert.ok(drawn.includes(part), part);
    }
    assert.ok(drawn.endsWith('</div>\n</div>'));
    // And what it needs is asked for, like the rest of the document.
    const needy = 'x[^1]\n\n[^1]: Note:\n\n    ```mermaid\n    graph TD; A-->B\n    ```\n\n    ![p](img/p.png)\n';
    const needs = exportNeeds(needy, options(needy));
    assert.deepEqual(needs.images, ['img/p.png']);
    assert.deepEqual(needs.diagrams, [{ kind: 'mermaid', code: 'graph TD; A-->B' }]);
  });

  it('shows the tasks of a list as boxes that cannot be ticked', () => {
    assert.equal(
      body('- [ ] open\n- [x] done\n- plain\n\n1. [ ] numbered\n\n- [ ] loose\n\n- [x] loose done'),
      [
        '<ul><li class="task"><input type="checkbox" disabled> open</li><li class="task"><input type="checkbox" disabled checked> done</li><li>plain</li></ul>',
        '<ol><li class="task"><input type="checkbox" disabled> numbered</li></ol>',
        '<ul><li class="task"><p><input type="checkbox" disabled> loose</p></li><li class="task"><p><input type="checkbox" disabled checked> loose done</p></li></ul>',
      ].join('\n'),
    );
  });

  it('holds the diagrams and the formulas that were drawn', () => {
    const drawn = (kind: string, code: string): string => `data:image/svg+xml;base64,${Buffer.from(`${kind}:${code}`).toString('base64')}`;
    assert.equal(
      body('```mermaid\ngraph TD; A-->B\n```\n\n```PlantUML\nA -> B\n```\n\n```puml\nB -> C\n```\n\n```math\na^2\n```\n\n$$\nb^2\n$$\n\nInline $c$ and $$dd$$ here.', EVERYTHING),
      [
        `<figure class="diagram"><img src="${drawn('mermaid', 'graph TD; A-->B')}" alt="Diagram" width="120" height="81"></figure>`,
        `<figure class="diagram"><img src="${drawn('plantuml', 'A -> B')}" alt="Diagram" width="120" height="81"></figure>`,
        `<figure class="diagram"><img src="${drawn('plantuml', 'B -> C')}" alt="Diagram" width="120" height="81"></figure>`,
        '<div class="math"><math display="block"><mi>3</mi></math></div>',
        '<div class="math"><math display="block"><mi>3</mi></math></div>',
        '<p>Inline <math display="inline"><mi>1</mi></math> and <math display="block"><mi>2</mi></math> here.</p>',
      ].join('\n'),
    );
    // A drawing whose size is not known is as large as it is.
    assert.equal(
      body('```mermaid\nx\n```', { ...NOTHING, diagram: () => ({ url: 'data:image/svg+xml;base64,AAAA', width: 0, height: 0 }) }),
      '<figure class="diagram"><img src="data:image/svg+xml;base64,AAAA" alt="Diagram"></figure>',
    );
  });

  it('carries the style sheet that draws its formulas, when one is drawn and only then', () => {
    const STYLE = '.katex{font:normal 1.21em KaTeX_Main,serif}';
    const drawing: ExportResources = { ...EVERYTHING, formulaStyle: STYLE };
    const sheet = `<style>\n/* Formulas are drawn by the style sheet and the fonts of KaTeX: MIT License and SIL Open Font License 1.1. */\n${STYLE}\n</style>\n</head>`;
    assert.ok(page('Inline $c$ here.', drawing).includes(sheet));
    assert.ok(page('$$\nb^2\n$$', drawing).includes(sheet));
    assert.ok(page('```math\na^2\n```', drawing).includes(sheet));
    checkPage(page('Inline $c$ here.', drawing), 'a formula that is drawn');
    // No formula, or none that was drawn: the page is not made larger for nothing.
    assert.equal(page('No formula, only $5 and $10.', drawing).includes(STYLE), false);
    assert.equal(page('Inline $c$ here.', { ...NOTHING, formulaStyle: STYLE }).includes(STYLE), false);
    assert.equal(page('Inline $c$ here.', drawing, { math: false }).includes(STYLE), false);
    // Without a style sheet to carry, the drawing goes by itself.
    assert.equal(page('Inline $c$ here.', EVERYTHING).split('<style>').length, 2);
    assert.equal(page('Inline $c$ here.', { ...EVERYTHING, formulaStyle: '  ' }).split('<style>').length, 2);
    // A style sheet that would end the part of the page it is written in is not written.
    const hostile = page('Inline $c$ here.', { ...EVERYTHING, formulaStyle: '.a{}</style><script>alert(1)</script>' });
    assert.equal(hostile.includes('alert(1)'), false);
    assert.equal(hostile.split('<style>').length, 2);
    checkPage(hostile, 'a style sheet that ends its part');
  });

  it('writes as code the diagrams and the formulas that were not drawn, and code as code', () => {
    assert.equal(
      body('```js\nconst a = 1 < 2;\n```\n\n```mermaid\ngraph TD; A-->B\n```\n\n```mermaid\n```\n\n```math\na^2\n```\n\n$$\nb^2\n$$\n\nInline $c$.'),
      [
        '<pre><code class="language-js">const a = 1 &lt; 2;</code></pre>',
        '<pre><code class="language-mermaid">graph TD; A--&gt;B</code></pre>',
        '<pre><code class="language-mermaid"></code></pre>',
        '<pre><code>$$\na^2\n$$</code></pre>',
        '<pre><code>$$\nb^2\n$$</code></pre>',
        '<p>Inline <code>$c$</code>.</p>',
      ].join('\n'),
    );
    // Where formulas are not read, dollars are dollars and "math" is a language like another.
    assert.equal(body('$5 and $10\n\n```math\na^2\n```', EVERYTHING, { math: false }), '<p>$5 and $10</p>\n<pre><code class="language-math">a^2</code></pre>');
    assert.equal(body('```"><script>\nx\n```'), '<pre><code>x</code></pre>');
  });

  it('gives a block of code the colours of its language, when they are known', () => {
    const asked: [string, string][] = [];
    const resources: ExportResources = {
      ...NOTHING,
      code: (language, code) => {
        asked.push([language, code]);
        return language === 'js' ? `<span class="tok-keyword">${code.length}</span>` : null;
      },
    };
    const markdown = [
      '```JS title="x"\nconst a = 1;\n```',
      '```zzz\nADD 1 TO A.\n```',
      '```\nnone <b>\n```',
      '    indented',
      '```js\n```',
      '```js\n   \n```',
      '```mermaid\ngraph TD; A-->B\n```',
      '> ```js\n> let b;\n> ```',
    ].join('\n\n');
    assert.equal(
      body(markdown, resources),
      [
        '<pre><code class="language-JS"><span class="tok-keyword">12</span></code></pre>',
        '<pre><code class="language-zzz">ADD 1 TO A.</code></pre>',
        '<pre><code>none &lt;b&gt;</code></pre>',
        '<pre><code>indented</code></pre>',
        '<pre><code class="language-js"></code></pre>',
        '<pre><code class="language-js">   </code></pre>',
        '<pre><code class="language-mermaid">graph TD; A--&gt;B</code></pre>',
        '<blockquote><pre><code class="language-js"><span class="tok-keyword">6</span></code></pre></blockquote>',
      ].join('\n'),
    );
    // Asked by the name in small letters, with the code as it is written: not for a block with
    // no name or no code, and not for a diagram, whose name is no language.
    assert.deepEqual(asked, [
      ['js', 'const a = 1;'],
      ['zzz', 'ADD 1 TO A.'],
      ['js', 'let b;'],
    ]);
    checkPage(page(markdown, resources), 'code with colours');
    // With nothing to tell the colours, code is code.
    assert.equal(body('```js\nconst a = 1;\n```'), '<pre><code class="language-js">const a = 1;</code></pre>');
  });

  it('is, for a PDF, a page that reaches nothing, names no file beside it and has its sections open', () => {
    const markdown = [
      '[web](https://example.com/a) [section](#part) [file](other.md) [mail](mailto:a@example.com) [none](#nothing)',
      '![web](https://example.com/w.png) ![plain](http://example.com/p.png) ![read](img/a.png) ![missing](img/b.png "t") ![data](data:image/png;base64,AAAA)',
      '## Part',
      '<details>\n<summary>S</summary>\n\nInside.\n\n</details>',
      '<details><summary>One line</summary>In it.</details>',
      '<video src="https://example.com/v.mp4" title="Film"></video>',
      '<video src="media/clip.mp4"></video>',
    ].join('\n\n');
    const resources: ExportResources = { ...NOTHING, image: (address) => (address === 'img/a.png' ? held(address) : null) };
    const written = (remoteImages: boolean): string => body(markdown, resources, { pdf: { paper: 'A4', remoteImages } });
    assert.equal(
      written(false),
      [
        // A link to a file beside the document would lead nowhere from a PDF: its text stays.
        '<p><a href="https://example.com/a">web</a> <a href="#part">section</a> file <a href="mailto:a@example.com">mail</a> <a href="#nothing">none</a></p>',
        // Of the pictures, the ones the page holds: the others are named by what they show.
        `<p>web plain <img src="${held('img/a.png')}" alt="read"> missing <img src="data:image/png;base64,AAAA" alt="data"></p>`,
        '<h2 id="part">Part</h2>',
        // Paper opens nothing: every section is open.
        '<details open><summary>S</summary>\n<p>Inside.</p>\n</details>',
        '<details open><summary>One line</summary>In it.</details>',
        // And it plays nothing: a video of the web is a link to it, one of the project its name.
        '<p><a href="https://example.com/v.mp4">Film</a></p>',
        '<p>media/clip.mp4</p>',
      ].join('\n'),
    );
    // Where the editor loads the pictures of the web, so does what makes the PDF: over https, and no other way.
    assert.ok(written(true).includes('<p><img src="https://example.com/w.png" alt="web"> plain <img src="data:'));

    assert.equal(pdfPolicy(false), "default-src 'none'; img-src data:; style-src 'unsafe-inline'; font-src data:");
    assert.equal(pdfPolicy(true), "default-src 'none'; img-src data: https:; style-src 'unsafe-inline'; font-src data:");
    for (const remoteImages of [false, true]) {
      const text = page(markdown, resources, { pdf: { paper: 'A4', remoteImages } });
      assert.ok(text.includes(`<meta http-equiv="Content-Security-Policy" content="${pdfPolicy(remoteImages)}">`));
      checkPage(text, 'a page for a PDF');
      checkPdfPage(text, remoteImages);
    }
    // The page of its own is as it was.
    assert.ok(page(markdown, resources).includes(`content="${EXPORT_POLICY}"`));
    assert.ok(body(markdown, resources).includes('<a href="other.md">file</a>'));
    assert.ok(body(markdown, resources).includes('<details><summary>S</summary>'));
  });

  it('is, for a PDF, made for the paper it is told, with the colours of the light page and its backgrounds', () => {
    const sheetOf = (text: string): string => /<style>\n([\s\S]*?)\n<\/style>/.exec(text)![1]!;
    const a4 = sheetOf(page('Text', NOTHING, { pdf: { paper: 'A4', remoteImages: false } }));
    const letter = sheetOf(page('Text', NOTHING, { pdf: { paper: 'Letter', remoteImages: false } }));
    const own = sheetOf(page('Text'));
    assert.match(a4, /^@page\{size:A4;margin:18mm 16mm 20mm;@bottom-center\{content:counter\(page\) " \/ " counter\(pages\);/m);
    assert.match(letter, /^@page\{size:letter;margin:/m);
    assert.equal(own.includes('@page'), false);
    // What a page for a PDF adds comes after the sheet of every page: on paper it is the light page, backgrounds and all.
    assert.ok(a4.startsWith(`${own}\n@page`));
    const light = /^:root\{color-scheme:light dark;([^}]*)\}/m.exec(own)![1]!;
    assert.ok(a4.endsWith(`@media print{:root{${light}}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-size:14px}}`));
    // The page of its own is dark on white on paper, and says nothing of backgrounds.
    assert.equal(own.includes('print-color-adjust'), false);
    assert.match(own, /@media print\{:root\{--fg:#000;/);
    // On any paper a line of code that is too long is broken, and a table is as wide as the paper at most.
    assert.match(own, /@media print\{[^\n]*pre\{white-space:pre-wrap;overflow-wrap:anywhere\}table\{display:table;width:auto\}/);
    // Nothing of the sheet comes from anywhere but the page.
    assert.equal(/url\(|@import|@font-face|expression\(|https?:/i.test(a4), false);
  });

  it('leaves without colours a block that is too long, and the blocks past what one page colours', () => {
    const fence = '```';
    const block = (length: number): string => `${fence}js\n${'a'.repeat(length)}\n${fence}`;
    const spans = (markdown: string): number => body(markdown, COLOURED).split('<span').length - 1;
    assert.equal(spans(block(MAX_COLOURED_BLOCK)), 1);
    assert.equal(spans(block(MAX_COLOURED_BLOCK + 1)), 0);
    // The blocks that fit are coloured, in the order of the document; a small one after them is not.
    const fit = Math.floor(MAX_COLOURED_LENGTH / MAX_COLOURED_BLOCK);
    const many = [...Array.from({ length: fit }, () => block(MAX_COLOURED_BLOCK)), block(10), block(MAX_COLOURED_BLOCK)].join('\n\n');
    const written = body(many, COLOURED).split('<pre>').slice(1);
    assert.equal(written.length, fit + 2);
    assert.deepEqual(
      written.map((text) => text.includes('<span')),
      [...Array.from({ length: fit }, () => true), false, false],
    );
  });

  it('has a colour for each kind of word of code, that stands out from the background of a block', () => {
    const sheet = /<style>\n([\s\S]*?)\n<\/style>/.exec(page('Text'))![1]!;
    const places: Record<string, RegExp> = {
      light: /^:root\{([^}]*)\}/m,
      dark: /@media \(prefers-color-scheme:dark\)\{:root\{([^}]*)\}/,
      paper: /@media print\{:root\{([^}]*)\}/,
    };
    for (const [place, pattern] of Object.entries(places)) {
      const colours = new Map([...pattern.exec(sheet)![1]!.matchAll(/(--[a-z-]+):(#[0-9a-f]{3}(?:[0-9a-f]{3})?)(?=;|$)/g)].map((found) => [found[1]!, found[2]!]));
      const background = colours.get('--soft')!;
      for (const name of ['--fg', '--muted', '--code-keyword', '--code-string', '--code-constant', '--code-type', '--code-function', '--code-tag']) {
        const colour = colours.get(name);
        assert.ok(colour, `${place}: ${name}`);
        assert.ok(contrast(colour, background) >= 4.5, `${place}: ${name} ${colour} on ${background} is ${contrast(colour, background).toFixed(2)}`);
      }
    }
    // Each kind has a rule, and each rule a colour of the page.
    for (const { kind } of CODE_KINDS) assert.match(sheet, new RegExp(`\\.tok-${kind}[,{]`), kind);
    for (const rule of sheet.matchAll(/^\.tok-[^{]*\{([^}]*)\}$/gm)) assert.match(rule[1]!, /^color:var\(--[a-z-]+\)(?:;font-style:italic)?$/, rule[0]);
    for (const used of sheet.matchAll(/var\((--code-[a-z]+)\)/g)) assert.ok(places.light!.exec(sheet)![1]!.includes(`${used[1]}:`), used[1]);
  });

  it('writes an alert with its kind and its title, and a quote as a quote', () => {
    assert.equal(
      body('> [!NOTE]\n> Text of the note.\n\n> [!WARNING]\n> Careful.\n>\n> More.\n\n> plain quote'),
      [
        '<div class="alert alert-note"><p class="alert-title">NOTE</p><p>Text of the note.</p></div>',
        '<div class="alert alert-warning"><p class="alert-title">WARNING</p><p>Careful.</p>\n<p>More.</p></div>',
        '<blockquote><p>plain quote</p></blockquote>',
      ].join('\n'),
    );
    assert.equal(body('> [!TIP]\n> x', NOTHING, { alertTitle: () => '<b>"T"</b>' }), '<div class="alert alert-tip"><p class="alert-title">&lt;b&gt;"T"&lt;/b&gt;</p><p>x</p></div>');
  });

  it('writes a table with the alignment of its columns, the look left to the style sheet', () => {
    assert.equal(
      body('| a | b |\n|:--|--:|\n| 1 | **2** |\n| 3 |\n'),
      '<table><thead><tr><th style="text-align:left">a</th><th style="text-align:right">b</th></tr></thead>' +
        '<tbody><tr><td style="text-align:left">1</td><td style="text-align:right"><strong>2</strong></td></tr><tr><td style="text-align:left">3</td><td style="text-align:right"></td></tr></tbody></table>',
    );
    assert.equal(body('| a |\n|---|'), '<table><thead><tr><th>a</th></tr></thead></table>');
  });

  it('writes a table, a list and text kept as it is written, of HTML, with nothing of theirs but what is on the list', () => {
    assert.equal(
      body('<table align="center" border="1" onclick="x()"><caption>C</caption><tr style="x"><th align="left" scope="col">A</th><td colspan="2" rowspan="3" bgcolor="red">b</td></tr></table>'),
      '<table class="centered"><caption>C</caption><tbody><tr><th style="text-align:left">A</th><td colspan="2" rowspan="3">b</td></tr></tbody></table>',
    );
    assert.equal(
      body('<table>\n<thead><tr><th>H</th></tr></thead>\n<tbody><tr><td>1</td></tr></tbody>\n<tfoot><tr><td>F</td></tr></tfoot>\n</table>'),
      '<table><thead><tr><th>H</th></tr></thead><tbody><tr><td>1</td></tr></tbody><tfoot><tr><td>F</td></tr></tfoot></table>',
    );
    assert.equal(body('<ol start="3">\n<li>c\n<li>d <ul><li>e</li></ul>\n</ol>'), '<ol start="3"><li>c</li><li>d <ul><li>e</li></ul></li></ol>');
    assert.equal(body('<pre>\n a &amp; b\n\n<b>c</b>\n</pre>'), '<pre> a &amp; b\n\n<strong>c</strong>\n</pre>');
    assert.equal(body('| a |\n|---|\n| <ul><li>x</li><li>*y*</li></ul> |'), '<table><thead><tr><th>a</th></tr></thead><tbody><tr><td><ul><li>x</li><li><em>y</em></li></ul></td></tr></tbody></table>');
    // A section inside a cell is written as one, and a picture of the project as any other.
    assert.equal(
      body('<table>\n<tr><td>\n<details>\n<summary>S</summary>\ninside\n</details>\n</td></tr>\n</table>'),
      '<table><tbody><tr><td><details><summary>S</summary>\n\ninside\n</details></td></tr></tbody></table>',
    );
    assert.equal(
      body('<table><tr><td><img src="img/a.png" alt="A"></td></tr></table>', EVERYTHING),
      `<table><tbody><tr><td><img src="${held('img/a.png')}" alt="A"></td></tr></tbody></table>`,
    );
    assert.deepEqual(
      exportNeeds('<table><tr><td><img src="img/a.png"></td></tr></table>\n\n<ul><li><img src="img/b.png"></ul>\n\n| a |\n|---|\n| <ul><li>![c](img/c.png)</li></ul> |', options('')).images,
      ['img/a.png', 'img/b.png', 'img/c.png'],
    );
  });

  it('writes the sections that open and close as sections, each closed where it started', () => {
    assert.equal(body('<details>\n<summary>More <b>here</b></summary>\nInner text\n</details>'), '<details><summary>More <strong>here</strong></summary>Inner text</details>');
    assert.equal(
      body('<details open>\n<summary>Name</summary>\n\nA **paragraph**.\n\n- item\n\n</details>\n\nAfter.'),
      '<details open><summary>Name</summary>\n<p>A <strong>paragraph</strong>.</p>\n<ul><li>item</li></ul>\n</details>\n<p>After.</p>',
    );
    // Without a name it has the usual one.
    assert.equal(body('<details>\n\ntext\n\n</details>'), '<details><summary>Details</summary>\n<p>text</p>\n</details>');
    // One that nothing ends is ended where the document ends; a mark that ends nothing is not written.
    assert.equal(body('<details>\n<summary>Name</summary>\n\nA paragraph.'), '<details><summary>Name</summary>\n<p>A paragraph.</p></details>');
    assert.equal(body('Text\n\n</details>\n\nMore'), '<p>Text</p>\n<p>More</p>');
    // Inside an item of a list it starts and ends in the item, whatever comes after.
    assert.equal(
      body('- <details>\n  <summary>L</summary>\n\n  inside **bold**\n\n- next\n\n</details>'),
      '<ul><li><details><summary>L</summary>\n<p>inside <strong>bold</strong></p></details></li><li><p>next</p></li></ul>',
    );
    assert.equal(
      body('> <details>\n> <summary>Q</summary>\n>\n> inside\n\noutside'),
      '<blockquote><details><summary>Q</summary>\ninside</details></blockquote>\n<p>outside</p>',
    );
    // One inside another.
    assert.equal(
      body('<details>\n<summary>A</summary>\n\n<details>\n<summary>B</summary>\n\ninner\n\n</details>\n\n</details>'),
      '<details><summary>A</summary>\n<details><summary>B</summary>\n<p>inner</p>\n</details>\n</details>',
    );
  });

  it('writes a video as a player, of a file beside the page or of the web', () => {
    assert.equal(
      body('<video src="clips/a b.mp4" title="A &quot;clip&quot;" controls></video>\n\n<video src="https://example.com/v.mp4"></video>\n\n<video src="clips/c.mp4"\n  controls>\n</video>'),
      '<video controls src="clips/a%20b.mp4" title="A &quot;clip&quot;"></video>\n<video controls src="https://example.com/v.mp4"></video>\n<video controls src="clips/c.mp4"></video>',
    );
    assert.equal(body('> <video src="clips/a.mp4"></video>'), '<blockquote><video controls src="clips/a.mp4"></video></blockquote>');
    // One that plays nothing a page may play stays as it is written.
    assert.equal(
      body('<video src="javascript:alert(1)"></video>\n\n<video src="mailto:a@example.com"></video>\n\n<video src="C:\\clips\\a.mp4"></video>'),
      '<p>&lt;video src="javascript:alert(1)"&gt;&lt;/video&gt;</p>\n<p>&lt;video src="mailto:a@example.com"&gt;&lt;/video&gt;</p>\n<p>&lt;video src="C:\\clips\\a.mp4"&gt;&lt;/video&gt;</p>',
    );
    // In the middle of a line it is not a block: text with something in it.
    assert.equal(body('See <video src="a.mp4"></video> here'), '<p>See &lt;video src="a.mp4"&gt;&lt;/video&gt; here</p>');
  });

  it('never writes what the document says as HTML of its own', () => {
    const hostile = [
      '<script>alert(1)</script>',
      'A <script>alert(1)</script> and <b onclick="x()">bold</b>',
      '<div align="center" style="position:fixed" onclick="x()">c</div>',
      '<iframe src="https://example.com"></iframe>',
      '<img src=x onerror=alert(1)>',
      'text <img src="x" onerror="alert(1)" style="background:url(https://example.com/t)"> <a href="javascript:x" onclick="y()">j</a>',
      '<a href="jav&#x61;script:alert(1)">j</a> <a href=" javascript:alert(1)">k</a>',
      '<style>body{background:url(https://example.com/t)}</style>',
      '<link rel="stylesheet" href="https://example.com/x.css">',
      '<meta http-equiv="refresh" content="0;url=https://example.com">',
      '<base href="https://example.com/">',
      '<form action="https://example.com"><input name="q"><button>go</button></form>',
      '<object data="x.swf"></object><embed src="x.swf">',
      '<svg onload="alert(1)"><script>alert(1)</script></svg>',
      '<math><mtext><script>alert(1)</script></mtext></math>',
      '<details open ontoggle="alert(1)">\n<summary onclick="x()">S</summary>\n\ntext\n\n</details>',
      '<video src="a.mp4" onloadstart="alert(1)" autoplay></video>',
      '<table onclick="alert(1)" style="background:url(https://example.com/t)"><caption onclick="x()">c</caption><tr onclick="x()"><td colspan="2" rowspan="2" onmouseover="x()" style="position:fixed" background="https://example.com/t.png">cell</td></tr></table>',
      '<table><tr><td colspan="2&quot; onclick=&quot;alert(1)" rowspan=\'3" onclick="x\'>x</td></tr></table>',
      '<table><tr><td><a href="javascript:alert(1)">j</a><img src="x" onerror="alert(1)"><script>alert(1)</script></td></tr></table>',
      '<table><tr><td><a href="javascript:alert(1)" onclick="x()">j</a><img src="x" onerror="alert(1)"></td></tr></table>',
      '<ul onclick="alert(1)"><li style="x" onclick="x()">a</li></ul>\n\n<ol start="3&quot; onclick=&quot;x" type="a"><li value="2">b</li></ol>',
      '<pre onclick="alert(1)" style="x">p <b onclick="x()">b</b></pre>\n\n<pre><script>alert(1)</script></pre>',
      '| a |\n|---|\n| <ul onclick="alert(1)"><li onclick="x()">a <script>x</script></li></ul> |',
      '# <script>x</script> "q"\n\n[t](https://example.com/"onmouseover="x) ![a "q" <b>](img/a"b.png)',
      '![x](data:image/svg+xml,<svg onload=alert(1)>)',
      '[x]: javascript:alert(1)\n\n[link][x] ![pic][x]',
      '```mermaid"><script>alert(1)</script>\nx\n```',
      '```js"><script>alert(1)</script>\n<script>alert(1)</script>\n```\n\n```python onclick="x()"\n</code></pre><script>alert(1)</script>\n```',
      '| <script>a</script> | b |\n|---|---|\n| <img src=x onerror=y> | [l](javascript:z) |',
      '> [!NOTE]\n> <script>alert(1)</script>',
      '- [ ] <script>alert(1)</script>',
      'Text[^a].\n\n[^a]: <script>alert(1)</script> [x](javascript:y)',
      '</main></body><script>alert(1)</script>',
      '<!-- --><script>alert(1)</script>',
      '<![CDATA[<script>alert(1)</script>]]>',
      '<?php echo 1 ?>',
    ];
    for (const markdown of hostile) {
      // Every element, attribute and address of the page is one an export writes: none is the document's.
      for (const resources of [NOTHING, EVERYTHING, COLOURED]) checkPage(page(markdown, resources), markdown);
      // And so is the page a PDF is made of, which leads to no file and fetches nothing it was not told to.
      for (const remoteImages of [false, true]) {
        for (const resources of [NOTHING, EVERYTHING]) {
          const text = page(markdown, resources, { pdf: { paper: 'A4', remoteImages } });
          checkPage(text, markdown);
          checkPdfPage(text, remoteImages);
        }
      }
    }
  });

  it('asks once for each picture, diagram and formula, in the order of the document', () => {
    const markdown =
      '![a](img/a.png) ![a](img/a.png) ![b](<img/my b.png>) ![w](https://example.com/w.png)\n\n```mermaid\ngraph TD; A-->B\n```\n\n```mermaid\ngraph TD; A-->B\n```\n\n' +
      '```plantuml\nA -> B\n```\n\n$x$ and $x$ and $$x$$\n\n$$\ny\n$$\n';
    assert.deepEqual(exportNeeds(markdown, options(markdown)), {
      images: ['img/a.png', 'img/my b.png'],
      diagrams: [
        { kind: 'mermaid', code: 'graph TD; A-->B' },
        { kind: 'plantuml', code: 'A -> B' },
      ],
      formulas: [
        { tex: 'x', display: false },
        { tex: 'x', display: true },
        { tex: 'y', display: true },
      ],
      languages: [],
    });
    assert.deepEqual(exportNeeds('Text only.', options('')), { images: [], diagrams: [], formulas: [], languages: [] });
    assert.deepEqual(exportNeeds('$x$', options('', { math: false })), { images: [], diagrams: [], formulas: [], languages: [] });
  });

  it('asks once for the language of each block of code, by its name in small letters', () => {
    const markdown = '```JS\na\n```\n\n```js {1}\nb\n```\n\n```Python3\nc\n```\n\n```\nd\n```\n\n    e\n\n```c++\n```\n\n```math\nf\n```\n\n```mermaid\ngraph TD; A-->B\n```\n\n```PlantUML\nA -> B\n```';
    assert.deepEqual(exportNeeds(markdown, options(markdown)).languages, ['js', 'python3']);
    // Where formulas are not read, "math" is a language like another.
    assert.deepEqual(exportNeeds(markdown, options(markdown, { math: false })).languages, ['js', 'python3', 'math']);
    // A block that is too long to be coloured asks for nothing.
    const long = `\`\`\`ruby\n${'a'.repeat(MAX_COLOURED_BLOCK + 1)}\n\`\`\`\n\n\`\`\`go\nb\n\`\`\``;
    assert.deepEqual(exportNeeds(long, options(long)).languages, ['go']);
  });

  it('asks for no more than one export takes', () => {
    const pictures = Array.from({ length: MAX_EXPORT_IMAGES + 5 }, (_, index) => `![p](img/${index}.png)`).join('\n');
    assert.equal(exportNeeds(pictures, options('')).images.length, MAX_EXPORT_IMAGES);
    const diagrams = Array.from({ length: MAX_EXPORT_DIAGRAMS + 5 }, (_, index) => `\`\`\`mermaid\ngraph TD; A-->B${index}\n\`\`\``).join('\n\n');
    assert.equal(exportNeeds(diagrams, options('')).diagrams.length, MAX_EXPORT_DIAGRAMS);
    const formulas = Array.from({ length: MAX_EXPORT_FORMULAS + 5 }, (_, index) => `$x_{${index}}$`).join('\n\n');
    assert.equal(exportNeeds(formulas, options('')).formulas.length, MAX_EXPORT_FORMULAS);
    const languages = Array.from({ length: MAX_EXPORT_LANGUAGES + 5 }, (_, index) => `\`\`\`lang${index}\nx\n\`\`\``).join('\n\n');
    assert.equal(exportNeeds(languages, options('')).languages.length, MAX_EXPORT_LANGUAGES);
  });

  it('reads line ends of any kind', () => {
    assert.equal(body('# One\r\n\r\nText\r\nmore.\r\n'), '<h1 id="one">One</h1>\n<p>Text\nmore.</p>');
    assert.equal(body(''), '');
  });

  it('exports in good time a document written to take forever', () => {
    const spent = stopwatch();
    const cases = [
      `${'>'.repeat(5000)} x`,
      Array.from({ length: 400 }, (_, index) => `${' '.repeat(index * 2)}- x`).join('\n'),
      '<details>\n\n'.repeat(3000),
      '</details>\n\n'.repeat(3000),
      '<'.repeat(20000),
      `${'*_'.repeat(3000)}x${'_*'.repeat(3000)}`,
      '['.repeat(20000),
      '![a](a.png) '.repeat(5000),
      '$a$ '.repeat(5000),
      `> <div>\n${'> x\n'.repeat(5000)}`,
      '[^a]'.repeat(5000),
    ];
    for (const markdown of cases) {
      const text = page(markdown);
      checkPage(text, markdown.slice(0, 20));
      exportNeeds(markdown, options(''));
    }
    // Each section that was started was ended.
    const sections = page('<details>\n\n'.repeat(3000));
    assert.equal(sections.split('<details>').length, sections.split('</details>').length);
    assert.ok(spent() < 5000, `took ${spent()} ms`);
  });
});

describe('the name a document gives itself', () => {
  it('is its first heading of the first level, or its first heading', () => {
    assert.equal(headingTitle('## Second\n\n# First *one*\n', true), 'First one');
    assert.equal(headingTitle('### Only `code`\n\n#### Deeper', true), 'Only code');
    assert.equal(headingTitle('Setext\n======\n', false), 'Setext');
    assert.equal(headingTitle('text only', true), '');
    assert.equal(headingTitle('', true), '');
  });
});

describe('a path of the project written into a page', () => {
  it('is kept as the document has it, with what a browser needs escaped', () => {
    for (const [raw, expected] of [
      ['a.md', 'a.md'],
      ['./a b.md', './a%20b.md'],
      ['<a b.md>', 'a%20b.md'],
      ['../x/y.png?raw=1#f', '../x/y.png?raw=1#f'],
      ['a\\b.md', 'a/b.md'],
      ['/from/the/root.md', '/from/the/root.md'],
    ] as const) {
      assert.equal(localAddress(raw), expected, raw);
    }
  });

  it('is none for an address of any other kind', () => {
    for (const raw of ['', '#top', '//host/x', 'C:\\a', 'c:/a', 'mailto:a@example.com', 'https://example.com', 'javascript:alert(1)', 'data:text/html,x', 'a\tb', 'file:///a']) {
      assert.equal(localAddress(raw), null, raw);
    }
  });
});
