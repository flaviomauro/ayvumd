import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { classifyLink, isMarkdownPath } from '../src/host/links';

describe('what a clicked link may do', () => {
  it('opens web and mail addresses outside, as written', () => {
    for (const url of ['https://example.com/a?b=1#c', 'http://example.com', 'HTTPS://EXAMPLE.COM/', 'mailto:someone@example.com']) {
      assert.deepEqual(classifyLink(url), { kind: 'external', url });
    }
    assert.deepEqual(classifyLink('  https://example.com  '), { kind: 'external', url: 'https://example.com' });
  });

  it('never follows any other scheme', () => {
    for (const href of [
      'javascript:alert(1)',
      'JaVaScRiPt:alert(1)',
      '  javascript:alert(1)',
      'command:workbench.action.terminal.new',
      'vscode://some.extension/path',
      'vscode-webview://x/y',
      'file:///etc/passwd',
      'data:text/html,<script>alert(1)</script>',
      'ftp://example.com/file',
      'blob:https://example.com/1',
      'smb://server/share',
    ]) {
      assert.deepEqual(classifyLink(href), { kind: 'blocked' }, href);
    }
  });

  it('blocks what names no target and addresses that borrow the scheme of the page', () => {
    for (const href of ['', '   ', '//example.com/x', '?query=only']) {
      assert.deepEqual(classifyLink(href), { kind: 'blocked' }, JSON.stringify(href));
    }
  });

  it('treats "#name" as a heading of the same document', () => {
    assert.deepEqual(classifyLink('#section-one'), { kind: 'anchor', id: 'section-one' });
    assert.deepEqual(classifyLink('#Se%C3%A7%C3%A3o%20um'), { kind: 'anchor', id: 'Seção um' });
    assert.deepEqual(classifyLink('#'), { kind: 'anchor', id: '' });
    assert.deepEqual(classifyLink('#100%'), { kind: 'anchor', id: '100%' }, 'a broken escape is kept as written');
  });

  it('reads the rest as a path: relative to the document, or to the workspace when it starts with "/"', () => {
    assert.deepEqual(classifyLink('other.md'), { kind: 'file', path: 'other.md', absolute: false, drive: false, fragment: '' });
    assert.deepEqual(classifyLink('../notes/My%20File.md?raw=1#Intro%20here'), {
      kind: 'file',
      path: '../notes/My File.md',
      absolute: false,
      drive: false,
      fragment: 'Intro here',
    });
    assert.deepEqual(classifyLink('/docs/guide.md'), { kind: 'file', path: '/docs/guide.md', absolute: true, drive: false, fragment: '' });
    assert.deepEqual(classifyLink('..\\up\\a.md'), { kind: 'file', path: '../up/a.md', absolute: false, drive: false, fragment: '' });
  });

  it('takes a single letter before a colon for a Windows drive, not for a scheme', () => {
    assert.deepEqual(classifyLink('C:\\notes\\a.md'), { kind: 'file', path: 'C:/notes/a.md', absolute: true, drive: true, fragment: '' });
    assert.deepEqual(classifyLink('d:/x.md#top'), { kind: 'file', path: 'd:/x.md', absolute: true, drive: true, fragment: 'top' });
    assert.deepEqual(classifyLink('c:relative.md'), { kind: 'file', path: 'c:relative.md', absolute: false, drive: false, fragment: '' });
  });

  it('keeps as a path, never as an address, text that only resembles a scheme', () => {
    // A tab inside the word would be dropped by a URL parser; here it stays an odd file name.
    const target = classifyLink('java\tscript:alert(1)');
    assert.equal(target.kind, 'file');
  });
});

describe('Markdown file names', () => {
  it('recognises the extensions the editor is offered for, in any case', () => {
    for (const path of ['a.md', '/x/y/README.MD', 'notes.markdown', 'a.mdown', 'a.mkd', 'a.mkdn', 'a.mdwn']) {
      assert.equal(isMarkdownPath(path), true, path);
    }
    for (const path of ['a.mdx', 'a.md.txt', 'md', 'a.txt', '', 'a.md/']) {
      assert.equal(isMarkdownPath(path), false, path);
    }
  });
});
