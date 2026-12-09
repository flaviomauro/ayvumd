import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isInside, pathSuggestions, typedFolder } from '../src/host/suggestions';
import { MAX_FILE_NAME_LENGTH, MAX_SUGGESTIONS } from '../src/shared/protocol';

describe('what a folder offers to the address of a link', () => {
  it('lists folders first, then files, each in the order a list of files has', () => {
    const entries: [string, boolean][] = [
      ['notes.md', false],
      ['file10.md', false],
      ['media', true],
      ['File2.md', false],
      ['Archive', true],
      ['photo.PNG', false],
      ['clip.mp4', false],
      ['data.csv', false],
    ];
    assert.deepEqual(pathSuggestions(entries), [
      { name: 'Archive', kind: 'folder' },
      { name: 'media', kind: 'folder' },
      { name: 'clip.mp4', kind: 'video' },
      { name: 'data.csv', kind: 'other' },
      { name: 'File2.md', kind: 'markdown' },
      { name: 'file10.md', kind: 'markdown' },
      { name: 'notes.md', kind: 'markdown' },
      { name: 'photo.PNG', kind: 'image' },
    ]);
  });

  it('leaves out hidden names and the folder of installed dependencies', () => {
    const entries: [string, boolean][] = [
      ['.git', true],
      ['.env', false],
      ['node_modules', true],
      ['', false],
      ['x'.repeat(MAX_FILE_NAME_LENGTH + 1), false],
      ['src', true],
      ['node_modules.md', false],
    ];
    assert.deepEqual(
      pathSuggestions(entries).map((entry) => entry.name),
      ['src', 'node_modules.md'],
    );
  });

  it('is the same list whatever the order the entries came in, and never longer than the editor shows', () => {
    const names = Array.from({ length: MAX_SUGGESTIONS + 20 }, (_, index) => `file${index}.md`);
    const forward = pathSuggestions(names.map((name) => [name, false]));
    const backward = pathSuggestions([...names].reverse().map((name) => [name, false]));
    assert.equal(forward.length, MAX_SUGGESTIONS);
    assert.deepEqual(forward, backward);
    assert.deepEqual(
      forward.slice(0, 3).map((entry) => entry.name),
      ['file0.md', 'file1.md', 'file2.md'],
    );
    // Two names that differ only in the case of their letters keep one order.
    assert.deepEqual(pathSuggestions([['B.md', false], ['b.md', false]]), pathSuggestions([['b.md', false], ['B.md', false]]));
  });
});

describe('the folder typed so far in the address of a link', () => {
  it('is the folder of the document when nothing is typed, and a path from it otherwise', () => {
    assert.deepEqual(typedFolder(''), { path: '.', absolute: false });
    assert.deepEqual(typedFolder('guide/'), { path: 'guide/', absolute: false });
    assert.deepEqual(typedFolder('../other/'), { path: '../other/', absolute: false });
    assert.deepEqual(typedFolder('./'), { path: './', absolute: false });
  });

  it('starts at the workspace folder when it starts with a slash', () => {
    assert.deepEqual(typedFolder('/'), { path: '/', absolute: true });
    assert.deepEqual(typedFolder('/docs/img/'), { path: '/docs/img/', absolute: true });
  });

  it('is read as a link reads it: what was encoded is decoded, a backslash is a slash', () => {
    assert.deepEqual(typedFolder('my%20notes/'), { path: 'my notes/', absolute: false });
    assert.deepEqual(typedFolder('a%28b%29/'), { path: 'a(b)/', absolute: false });
    assert.deepEqual(typedFolder('docs\\img\\'), { path: 'docs/img/', absolute: false });
    assert.deepEqual(typedFolder('100%/'), { path: '100%/', absolute: false }, 'what is not an encoding stays as typed');
  });

  it('is nothing of the project when it names a scheme, another machine, a drive or a section', () => {
    for (const typed of ['https://example.com/', 'file:///etc/', 'mailto:someone', 'vscode://x/', '//server/share/', 'C:/Users/', 'c:\\notes\\', 'guide/#part']) {
      assert.equal(typedFolder(typed), null, typed);
    }
  });
});

describe('what the page may be told about', () => {
  it('is a folder and everything inside it', () => {
    assert.equal(isInside('/work/project', '/work/project'), true);
    assert.equal(isInside('/work/project', '/work/project/docs'), true);
    assert.equal(isInside('/work/project', '/work/project/docs/a/b.md'), true);
    assert.equal(isInside('/work/project/', '/work/project/docs'), true);
    assert.equal(isInside('/work/project/', '/work/project'), true);
    assert.equal(isInside('/', '/anything'), true);
  });

  it('is nothing above it or beside it, even with a name that starts the same', () => {
    assert.equal(isInside('/work/project', '/work'), false);
    assert.equal(isInside('/work/project', '/'), false);
    assert.equal(isInside('/work/project', '/work/project-two'), false);
    assert.equal(isInside('/work/project', '/work/projects/a.md'), false);
    assert.equal(isInside('/work/project', '/other/work/project'), false);
  });
});
