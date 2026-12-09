import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EditorSelection, EditorState } from '@codemirror/state';
import { MAX_PASTED_FILES } from '../src/shared/protocol';
import {
  pasteContext,
  pasteLink,
  pasteMarkdown,
  pasteText,
  planPaste,
  singleUrl,
  type Clipboard,
  type ClipboardFile,
  type PasteContext,
  type PasteSettings,
} from '../src/webview/paste';
import type { HtmlNode } from '../src/webview/pasteHtml';
import { body, el } from './support/dom';
import { FakeView, stateOf, viewOf } from './support/preview';

function file(name: string, type: string, size = 10): ClipboardFile {
  return { name, type, size, arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)) };
}

function clipboard(data: Record<string, string>, files: ClipboardFile[] = []): Clipboard {
  return { types: [...Object.keys(data), ...(files.length > 0 ? ['Files'] : [])], getData: (type) => data[type] ?? '', files };
}

const settings: PasteSettings = { url: 'smartWithSelection', files: 'smart', markdown: true };
const inText: PasteContext = { literal: false, selection: false };
const overSelection: PasteContext = { literal: false, selection: true };
const inCode: PasteContext = { literal: true, selection: false };
const unread = (): HtmlNode | null => {
  throw new Error('the formatted text should not have been read');
};
const bold = (): HtmlNode => body('some ', el('b', 'bold'), ' text');

describe('a text that is one web address', () => {
  it('is recognised with nothing around it', () => {
    assert.equal(singleUrl('https://example.com'), 'https://example.com');
    assert.equal(singleUrl('  https://example.com/a/b?c=d#e \n'), 'https://example.com/a/b?c=d#e');
    assert.equal(singleUrl('HTTP://EXAMPLE.COM'), 'HTTP://EXAMPLE.COM');
    assert.equal(singleUrl('http://localhost:3000/x'), 'http://localhost:3000/x');
    assert.equal(singleUrl('mailto:someone@example.com'), 'mailto:someone@example.com');
  });

  it('is not seen in other text', () => {
    for (const text of [
      '',
      '   ',
      'https://',
      'https:///path',
      'example.com',
      'www.example.com',
      'see https://example.com',
      'https://example.com and more',
      'https://example.com\nhttps://example.org',
      'ftp://example.com/file',
      'file:///etc/passwd',
      'javascript:alert(1)',
      'vscode://extension/x',
      'mailto:nobody',
      'mailto:a@b@c',
      `https://example.com/${'a'.repeat(5000)}`,
    ]) {
      assert.equal(singleUrl(text), null, text.slice(0, 60));
    }
  });
});

describe('what a paste becomes: files', () => {
  it('saves a picture that came alone, as a screenshot does', () => {
    const picture = file('image.png', 'image/png');
    assert.deepEqual(planPaste(clipboard({}, [picture]), inText, settings, unread), { kind: 'files', files: [picture], skipped: 0 });
  });

  it('saves a file copied in a file manager, which comes with its name or its path as text', () => {
    const photo = file('photo.png', 'image/png');
    for (const text of ['photo.png', '/Users/someone/Pictures/photo.png', 'C:\\Users\\someone\\photo.png', ' photo.png \r\n']) {
      assert.deepEqual(planPaste(clipboard({ 'text/plain': text }, [photo]), inText, settings, unread), { kind: 'files', files: [photo], skipped: 0 }, text);
    }
  });

  it('takes pictures, videos and sound, and counts the rest as left out', () => {
    const files = [file('a.PNG', 'IMAGE/PNG'), file('clip.mp4', 'video/mp4'), file('voice.ogg', 'audio/ogg'), file('notes.pdf', 'application/pdf'), file('unknown', '')];
    const text = files.map((item) => item.name).join('\n');
    assert.deepEqual(planPaste(clipboard({ 'text/plain': text }, files), inText, settings, unread), { kind: 'files', files: files.slice(0, 3), skipped: 2 });
    const pdf = file('notes.pdf', 'application/pdf');
    assert.deepEqual(planPaste(clipboard({}, [pdf]), inText, settings, unread), { kind: 'files', files: [], skipped: 1 });
  });

  it('takes no more files, and no more bytes, than one paste may carry', () => {
    const many = Array.from({ length: MAX_PASTED_FILES + 5 }, (_unused, index) => file(`${index}.png`, 'image/png'));
    const plan = planPaste(clipboard({}, many), inText, settings, unread);
    assert.deepEqual(plan, { kind: 'files', files: many.slice(0, MAX_PASTED_FILES), skipped: 5 });

    const megabytes = 1024 * 1024;
    const heavy = [file('a.mp4', 'video/mp4', 30 * megabytes), file('b.mp4', 'video/mp4', 30 * megabytes), file('c.mp4', 'video/mp4', 30 * megabytes), file('d.png', 'image/png', megabytes)];
    assert.deepEqual(planPaste(clipboard({}, heavy), inText, settings, unread), { kind: 'files', files: [heavy[0], heavy[1], heavy[3]], skipped: 1 });
  });

  it('lets text win over a picture of the same thing, as a spreadsheet copies its cells', () => {
    const table = (): HtmlNode => body(el('table', el('tr', el('td', 'Name'), el('td', 'Total')), el('tr', el('td', 'Ana'), el('td', '10'))));
    const copied = clipboard({ 'text/plain': 'Name\tTotal\nAna\t10', 'text/html': '<table>...</table>' }, [file('image.png', 'image/png')]);
    assert.deepEqual(planPaste(copied, inText, settings, table), { kind: 'markdown', text: '| Name | Total |\n| --- | --- |\n| Ana | 10 |' });
    assert.deepEqual(planPaste(clipboard({ 'text/plain': 'some words' }, [file('image.png', 'image/png')]), inText, settings, unread), { kind: 'default' });
  });

  it('follows the setting of VS Code for pasted files', () => {
    const copied = clipboard({}, [file('image.png', 'image/png')]);
    assert.equal(planPaste(copied, inText, { ...settings, files: 'never' }, unread).kind, 'default');
    assert.equal(planPaste(copied, inCode, { ...settings, files: 'smart' }, unread).kind, 'default');
    assert.equal(planPaste(copied, inCode, { ...settings, files: 'always' }, unread).kind, 'files');
    assert.equal(planPaste(copied, inText, { ...settings, files: 'always' }, unread).kind, 'files');
  });
});

describe('what a paste becomes: a web address', () => {
  const address = clipboard({ 'text/plain': 'https://example.com/page' });

  it('is a link around the selected text, and plain text at a cursor', () => {
    assert.deepEqual(planPaste(address, overSelection, settings, unread), { kind: 'link', url: 'https://example.com/page' });
    assert.deepEqual(planPaste(address, inText, settings, unread), { kind: 'default' });
  });

  it('follows the setting of VS Code for pasted addresses', () => {
    assert.equal(planPaste(address, inText, { ...settings, url: 'smart' }, unread).kind, 'link');
    assert.equal(planPaste(address, inCode, { ...settings, url: 'smart' }, unread).kind, 'default');
    assert.equal(planPaste(address, { literal: true, selection: true }, settings, unread).kind, 'default');
    assert.equal(planPaste(address, inCode, { ...settings, url: 'always' }, unread).kind, 'link');
    assert.equal(planPaste(address, overSelection, { ...settings, url: 'never' }, unread).kind, 'default');
  });

  it('stays an address even when the clipboard also has it as formatted text', () => {
    const copied = clipboard({ 'text/plain': 'https://example.com/page', 'text/html': '<a href="https://example.com/page">https://example.com/page</a>' });
    assert.deepEqual(planPaste(copied, inText, settings, unread), { kind: 'default' });
    assert.deepEqual(planPaste(copied, overSelection, settings, unread), { kind: 'link', url: 'https://example.com/page' });
  });
});

describe('what a paste becomes: formatted text', () => {
  const copied = clipboard({ 'text/plain': 'some bold text', 'text/html': '<p>some <b>bold</b> text</p>' });

  it('is Markdown when there is formatting to keep', () => {
    assert.deepEqual(planPaste(copied, inText, settings, bold), { kind: 'markdown', text: 'some **bold** text' });
    assert.deepEqual(planPaste(copied, overSelection, settings, bold), { kind: 'markdown', text: 'some **bold** text' });
    const upper = { ...copied, types: ['Text/Plain', 'TEXT/HTML'] };
    assert.equal(planPaste(upper, inText, settings, bold).kind, 'markdown');
  });

  it('is plain text when there is none, or when nothing can be read', () => {
    assert.deepEqual(planPaste(copied, inText, settings, () => body('some bold text')), { kind: 'default' });
    assert.deepEqual(planPaste(copied, inText, settings, () => null), { kind: 'default' });
    assert.deepEqual(planPaste(clipboard({ 'text/plain': 'only text' }), inText, settings, unread), { kind: 'default' });
    assert.deepEqual(planPaste(clipboard({ 'text/plain': 'text', 'text/html': '' }), inText, settings, unread), { kind: 'default' });
    assert.deepEqual(planPaste(clipboard({}), inText, settings, unread), { kind: 'default' });
    assert.deepEqual(planPaste(clipboard({ 'text/plain': '  \n ', 'text/html': '<b> </b>' }), inText, settings, unread), { kind: 'default' });
  });

  it('is never read where text is taken literally, when turned off, or when it is code copied in VS Code', () => {
    assert.deepEqual(planPaste(copied, inCode, settings, unread), { kind: 'default' });
    assert.deepEqual(planPaste(copied, inText, { ...settings, markdown: false }, unread), { kind: 'default' });
    const code = clipboard({ 'text/plain': 'const a = 1;', 'text/html': '<div style="color: #000">const a = 1;</div>', 'vscode-editor-data': '{"mode":"typescript"}' });
    assert.deepEqual(planPaste(code, inText, settings, unread), { kind: 'default' });
  });

  it('is not read when it was copied here as formatted text: the Markdown it was made from is pasted', () => {
    const own = clipboard({ 'text/plain': '**bold** and a [link](guide.md)', 'text/html': '<p><strong>bold</strong> and a link</p>', 'application/x-markdown-source': '1' });
    assert.deepEqual(planPaste(own, inText, settings, unread), { kind: 'default' });
    // A copy that does not say so is known by the editor that made it, whatever the system did to its line breaks.
    const unmarked = clipboard({ 'text/plain': '**bold**\r\n\r\n- item', 'text/html': '<p><strong>bold</strong></p><ul><li>item</li></ul>' });
    assert.deepEqual(planPaste(unmarked, { ...inText, copied: '**bold**\n\n- item' }, settings, unread), { kind: 'default' });
    assert.equal(planPaste(unmarked, { ...inText, copied: 'something else' }, settings, () => body(el('p', el('strong', 'bold')))).kind, 'markdown');
  });

  it('is not read at all when it is larger than a paste is expected to be', () => {
    const huge = clipboard({ 'text/plain': 'text', 'text/html': `<b>${'x'.repeat(2 * 1024 * 1024)}</b>` });
    assert.deepEqual(planPaste(huge, inText, settings, unread), { kind: 'default' });
  });
});

describe('where a paste goes', () => {
  const at = (doc: string, selection: number | [number, number]): PasteContext => pasteContext(stateOf(doc, selection));

  it('is ordinary text, with or without a selection', () => {
    assert.deepEqual(at('plain text', 3), { literal: false, selection: false });
    assert.deepEqual(at('plain text', [0, 5]), { literal: false, selection: true });
    assert.deepEqual(at('', 0), { literal: false, selection: false });
    assert.deepEqual(at('# Title\n\n- item **bold**', 20), { literal: false, selection: false });
  });

  it('is literal inside code', () => {
    assert.equal(at('```js\nconst a = 1;\n```', 10).literal, true);
    assert.equal(at('a `code` b', 5).literal, true);
    assert.equal(at('    indented code', 8).literal, true);
  });

  it('is literal inside HTML, a link, a picture and the front matter', () => {
    assert.equal(at('<div>\nhello\n</div>', 8).literal, true);
    assert.equal(at('a <span class="x"> b', 8).literal, true);
    assert.equal(at('[text](https://example.com)', 3).literal, true);
    assert.equal(at('[text](https://example.com)', 15).literal, true);
    assert.equal(at('![alt](image.png)', 4).literal, true);
    assert.equal(at('<https://example.com>', 6).literal, true);
    assert.equal(at('---\ntitle: x\n---\n\ntext', 8).literal, true);
    assert.equal(at('---\ntitle: x\n---\n\ntext', 20).literal, false);
  });

  it('is outside such a part at its very edge', () => {
    assert.equal(at('a `code` b', 2).literal, false);
    assert.equal(at('a `code` b', 8).literal, false);
    assert.equal(at('[text](https://example.com) after', 27).literal, false);
    assert.equal(at('before [text](https://example.com)', 7).literal, false);
  });
});

describe('writing a pasted address', () => {
  const url = 'https://example.com/page';

  it('puts a link around the selected text and the cursor after it', () => {
    const view = viewOf('see the docs here', [8, 12]);
    assert.equal(pasteLink(view.asView, url), true);
    assert.equal(view.text, `see the [docs](${url}) here`);
    assert.equal(view.state.selection.main.head, 8 + `[docs](${url})`.length);
    assert.equal(view.state.selection.main.empty, true);
  });

  it('writes an empty link at a cursor and waits inside it for the text', () => {
    const view = viewOf('ab', 1);
    pasteLink(view.asView, url);
    assert.equal(view.text, `a[](${url})b`);
    assert.equal(view.state.selection.main.head, 2);
  });

  it('keeps the selected text as it is, and writes an address with odd characters so that it is read whole', () => {
    const view = viewOf('**bold** words', [0, 8]);
    pasteLink(view.asView, 'https://example.com/a(b');
    assert.equal(view.text, '[**bold**](<https://example.com/a(b>) words');
  });

  it('replaces a selection of several lines, which cannot be the text of a link', () => {
    const view = viewOf('one\ntwo\nthree', [0, 7]);
    pasteLink(view.asView, url);
    assert.equal(view.text, `${url}\nthree`);
    assert.equal(view.state.selection.main.head, url.length);
  });

  it('links every selection when there are several', () => {
    const view = new FakeView(stateOf('one two', 0, [EditorState.allowMultipleSelections.of(true)]));
    view.dispatch({ selection: EditorSelection.create([EditorSelection.range(0, 3), EditorSelection.range(4, 7)]) });
    pasteLink(view.asView, url);
    assert.equal(view.text, `[one](${url}) [two](${url})`);
  });

  it('writes nothing in a document that cannot be changed', () => {
    const view = new FakeView(stateOf('text', [0, 4], [EditorState.readOnly.of(true)]));
    assert.equal(pasteLink(view.asView, url), false);
    assert.equal(pasteText(view.asView, 'more'), false);
    assert.equal(pasteMarkdown(view.asView, '- a\n- b'), false);
    assert.equal(view.text, 'text');
  });
});

describe('writing pasted text', () => {
  it('writes it over the selection exactly as it is, with the line breaks of the document', () => {
    const view = viewOf('abc', [1, 2]);
    assert.equal(pasteText(view.asView, '*x*\r\n<y>\rz'), true);
    assert.equal(view.text, 'a*x*\n<y>\nzc');
    assert.equal(view.state.selection.main.head, 10);
  });

  it('writes Markdown that fits in a line where the cursor is', () => {
    const view = viewOf('a  b', 2);
    assert.equal(pasteMarkdown(view.asView, '**bold** and `code`'), true);
    assert.equal(view.text, 'a **bold** and `code` b');
  });

  it('sets a table, a list or several paragraphs apart from the text they are pasted into', () => {
    const table = '| a | b |\n| --- | --- |\n| 1 | 2 |';
    const middle = viewOf('before after', 6);
    pasteMarkdown(middle.asView, table);
    assert.equal(middle.text, `before\n\n${table}\n\nafter`);
    assert.equal(middle.state.selection.main.head, 'before\n\n'.length + table.length);

    const end = viewOf('text', 4);
    pasteMarkdown(end.asView, '- one\n- two');
    assert.equal(end.text, 'text\n\n- one\n- two');

    const start = viewOf('text', 0);
    pasteMarkdown(start.asView, 'First.\n\nSecond.');
    assert.equal(start.text, 'First.\n\nSecond.\n\ntext');

    const selected = viewOf('keep this gone and that', [10, 14]);
    pasteMarkdown(selected.asView, '- one\n- two');
    assert.equal(selected.text, 'keep this\n\n- one\n- two\n\nand that');
  });

  it('adds only the empty lines that are missing', () => {
    const table = '| a | b |\n| --- | --- |';
    const empty = viewOf('', 0);
    pasteMarkdown(empty.asView, table);
    assert.equal(empty.text, table);

    const between = viewOf('above\n\n\nbelow', 6);
    pasteMarkdown(between.asView, table);
    assert.equal(between.text, `above\n\n${table}\n\nbelow`);

    const tight = viewOf('above\n\nbelow', 6);
    pasteMarkdown(tight.asView, table);
    assert.equal(tight.text, `above\n\n${table}\n\nbelow`);

    const alone = viewOf('above\n\n\n\nbelow', 7);
    pasteMarkdown(alone.asView, table);
    assert.equal(alone.text, `above\n\n${table}\n\nbelow`);
  });

  it('treats one line that starts a block as a block', () => {
    for (const block of ['## Title', '- item', '1. item', '> quote', '| a | b |']) {
      const view = viewOf('before after', 6);
      pasteMarkdown(view.asView, block);
      assert.equal(view.text, `before\n\n${block}\n\nafter`, block);
    }
  });
});
