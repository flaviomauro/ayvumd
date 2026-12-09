import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { joinSnippets, localSnippet, webSnippet } from '../src/host/drops';
import { fileKind, fileName, lineOfFragment, relativeTarget, withoutExtension } from '../src/host/links';

describe('what a dropped file is', () => {
  it('is told by its extension, in any case', () => {
    for (const path of ['a.png', 'A.JPG', 'b.jpeg', 'c.gif', 'd.webp', 'e.bmp', 'f.avif', 'g.svg']) assert.equal(fileKind(path), 'image', path);
    for (const path of ['a.mp4', 'b.M4V', 'c.webm', 'd.ogv', 'e.mov']) assert.equal(fileKind(path), 'video', path);
    for (const path of ['a.md', 'B.MARKDOWN', 'c.mdown', 'd.mkd']) assert.equal(fileKind(path), 'markdown', path);
    for (const path of ['a.pdf', 'b.txt', 'png', 'a.png.txt', 'README', 'a.mp3', '.md.bak']) assert.equal(fileKind(path), 'other', path);
  });

  it('has a name: the last part of its path, decoded', () => {
    assert.equal(fileName('/a/b/c d.md'), 'c d.md');
    assert.equal(fileName('../x/my%23pic.png'), 'my#pic.png');
    assert.equal(fileName('folder/sub/'), 'sub');
    assert.equal(fileName('100%.md'), '100%.md', 'a stray percent sign is kept');
    assert.equal(withoutExtension('notes.final.md'), 'notes.final');
    assert.equal(withoutExtension('README'), 'README');
    assert.equal(withoutExtension('.gitignore'), '.gitignore');
  });
});

describe('path from a document to a file', () => {
  it('goes down, up and across folders', () => {
    assert.equal(relativeTarget('/w/docs', '/w/docs/a.md'), 'a.md');
    assert.equal(relativeTarget('/w/docs', '/w/docs/img/a.png'), 'img/a.png');
    assert.equal(relativeTarget('/w/docs', '/w/a.md'), '../a.md');
    assert.equal(relativeTarget('/w/docs/guide', '/w/media/clips/a.mp4'), '../../media/clips/a.mp4');
    assert.equal(relativeTarget('/w/docs/', '/w/docs/a.md'), 'a.md');
    assert.equal(relativeTarget('/', '/a.md'), 'a.md');
  });

  it('leads to a folder too, the one of the document included', () => {
    assert.equal(relativeTarget('/w/docs', '/w/docs/img'), 'img');
    assert.equal(relativeTarget('/w/docs', '/w/docs'), '../docs');
    assert.equal(relativeTarget('/w/docs', '/w'), '../../w');
  });

  it('keeps names readable and encodes only what a link would misread', () => {
    assert.equal(relativeTarget('/w', '/w/my notes/ação (1).md'), 'my notes/ação (1).md');
    assert.equal(relativeTarget('/w', '/w/a#1.md'), 'a%231.md');
    assert.equal(relativeTarget('/w', '/w/what?.md'), 'what%3F.md');
    assert.equal(relativeTarget('/w', '/w/100%.md'), '100%25.md');
    assert.equal(relativeTarget('/w', '/w/back\\slash.md'), 'back%5Cslash.md');
  });

  it('tells two folders apart by more than their beginning', () => {
    assert.equal(relativeTarget('/w/doc', '/w/docs/a.md'), '../docs/a.md');
    assert.equal(relativeTarget('/w/Docs', '/w/docs/a.md'), '../docs/a.md');
  });

  it('handles the drives of Windows: the same drive in either case, no path between two drives', () => {
    assert.equal(relativeTarget('/c:/w/docs', '/C:/w/img/a.png'), '../img/a.png');
    assert.equal(relativeTarget('/C:/w', '/c:/w/a.md'), 'a.md');
    assert.equal(relativeTarget('/c:/w', '/d:/w/a.md'), null);
    assert.equal(relativeTarget('/c:/w', '/w/a.md'), null);
    assert.equal(relativeTarget('/w', ''), null);
  });
});

describe('line named by a link to a file', () => {
  it('is read from "L12", with or without a column or a range', () => {
    assert.deepEqual(lineOfFragment('L12'), { line: 11, column: 0 });
    assert.deepEqual(lineOfFragment('l1'), { line: 0, column: 0 });
    assert.deepEqual(lineOfFragment('L12,5'), { line: 11, column: 4 });
    assert.deepEqual(lineOfFragment('L12:5'), { line: 11, column: 4 });
    assert.deepEqual(lineOfFragment('L12-L20'), { line: 11, column: 0 });
    assert.deepEqual(lineOfFragment(' L3 '), { line: 2, column: 0 });
  });

  it('is nothing for any other fragment', () => {
    for (const fragment of ['', 'section', '12', 'L', 'L0', 'L12,0', 'L-1', 'Lx', 'L12abc', 'L99999999']) {
      assert.equal(lineOfFragment(fragment), null, fragment);
    }
  });
});

describe('a file of the project dropped on the editor', () => {
  it('becomes an image when it is a picture, described by its name', () => {
    assert.deepEqual(localSnippet('image', 'img/sales chart.png', ''), { text: '![sales chart](<img/sales chart.png>)', block: false });
    assert.deepEqual(localSnippet('image', '../a.svg', ''), { text: '![a](../a.svg)', block: false });
  });

  it('becomes a player when it is a video, on lines of its own', () => {
    assert.deepEqual(localSnippet('video', 'clips/demo.mp4', ''), {
      text: '<video src="clips/demo.mp4" controls title="demo"></video>',
      block: true,
    });
  });

  it('becomes a link that shows the title of a Markdown document, or its name', () => {
    assert.deepEqual(localSnippet('markdown', 'guide/setup.md', 'Setting Up'), { text: '[Setting Up](guide/setup.md)', block: false });
    assert.deepEqual(localSnippet('markdown', 'guide/setup.md', ''), { text: '[setup](guide/setup.md)', block: false });
    assert.deepEqual(localSnippet('markdown', 'a%231.md', '  A [draft]  '), { text: '[A \\[draft\\]](a%231.md)', block: false });
  });

  it('becomes a link that shows the name for any other file, and for a folder', () => {
    assert.deepEqual(localSnippet('other', 'files/report 2026.pdf', ''), { text: '[report 2026.pdf](<files/report 2026.pdf>)', block: false });
    assert.deepEqual(localSnippet('folder', 'docs/api', ''), { text: '[api](docs/api/)', block: false });
    assert.deepEqual(localSnippet('folder', 'docs/api/', ''), { text: '[api](docs/api/)', block: false });
  });
});

describe('a web address dropped on the editor', () => {
  it('becomes a link that shows the title that came with it', () => {
    assert.deepEqual(webSnippet('https://example.com/docs', 'Example Docs'), { text: '[Example Docs](https://example.com/docs)', block: false });
    assert.deepEqual(webSnippet('  https://example.com/docs  ', '  Example\n  Docs  '), { text: '[Example Docs](https://example.com/docs)', block: false });
  });

  it('names the section when the address has one', () => {
    assert.equal(webSnippet('https://example.com/docs#install', 'Example Docs')?.text, '[Example Docs (#install)](https://example.com/docs#install)');
    assert.equal(webSnippet('https://example.com/docs#se%C3%A7%C3%A3o-2', 'Docs')?.text, '[Docs (#seção-2)](https://example.com/docs#se%C3%A7%C3%A3o-2)');
    assert.equal(webSnippet('https://example.com/docs#:~:text=some%20words', 'Docs')?.text, '[Docs](https://example.com/docs#:~:text=some%20words)');
    assert.equal(webSnippet('https://example.com/docs#', 'Docs')?.text, '[Docs](https://example.com/docs#)');
  });

  it('is shown as itself when no title came with it', () => {
    assert.equal(webSnippet('https://example.com/docs#install', '')?.text, '<https://example.com/docs#install>');
    assert.equal(webSnippet('https://example.com/docs', 'https://example.com/docs')?.text, '<https://example.com/docs>');
    assert.equal(webSnippet('https://example.com', 'https://example.com/')?.text, '<https://example.com>');
  });

  it('becomes an image when it is the address of a picture', () => {
    assert.equal(webSnippet('https://example.com/img/logo.png', '')?.text, '![logo](https://example.com/img/logo.png)');
    assert.equal(webSnippet('https://example.com/img/logo.PNG?v=2', 'The logo')?.text, '![The logo](https://example.com/img/logo.PNG?v=2)');
    assert.equal(webSnippet('https://example.com/a%20b.jpg', '')?.text, '![a b](https://example.com/a%20b.jpg)');
  });

  it('is written so that Markdown reads it whole', () => {
    assert.equal(webSnippet('https://example.com/a b', 'Spaced')?.text, '[Spaced](https://example.com/a%20b)');
    assert.equal(webSnippet('https://en.wikipedia.org/wiki/A_(b)', 'A (b)')?.text, '[A (b)](https://en.wikipedia.org/wiki/A_(b))');
    assert.equal(webSnippet('https://example.com/x', 'a [b] *c*')?.text, '[a \\[b\\] \\*c\\*](https://example.com/x)');
  });

  it('is refused when it is not an address of the web', () => {
    for (const address of ['', 'not an address', 'javascript:alert(1)', 'file:///etc/passwd', 'ftp://example.com/a', 'vscode://x/y', 'data:text/html,x', '//example.com/a']) {
      assert.equal(webSnippet(address, 'Title'), null, address);
    }
  });

  it('never keeps more of a title than a line can show', () => {
    const text = webSnippet('https://example.com/x', 'word '.repeat(200))!.text;
    assert.ok(text.length < 260, String(text.length));
  });
});

describe('several things dropped at once', () => {
  it('go into the line one after the other, and the videos below, each on its own lines', () => {
    const result = joinSnippets([
      { text: '![a](a.png)', block: false },
      { text: '<video src="v.mp4" controls></video>', block: true },
      { text: '[b](b.md)', block: false },
      { text: '<video src="w.mp4" controls></video>', block: true },
    ]);
    assert.deepEqual(result, {
      inline: '![a](a.png) [b](b.md)',
      blocks: ['<video src="v.mp4" controls></video>', '<video src="w.mp4" controls></video>'],
    });
    assert.deepEqual(joinSnippets([]), { inline: '', blocks: [] });
  });
});
