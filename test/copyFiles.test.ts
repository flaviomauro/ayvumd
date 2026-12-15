import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { stopwatch } from './support/clock';
import {
  basename,
  destinationFor,
  dirname,
  extname,
  isInside,
  matchesGlob,
  mediaKind,
  normalizePath,
  numberedPath,
  reachedSafely,
  relativePath,
  resolveDestination,
  safeFileName,
  type CopyContext,
  type PathEntry,
} from '../src/host/copyFiles';

const NOW = new Date('2026-01-02T03:04:05.678Z');

function context(overrides: Partial<CopyContext> = {}): CopyContext {
  return {
    documentPath: '/home/me/project/docs/guide/intro.md',
    workspaceFolder: '/home/me/project',
    fileName: 'image.png',
    now: NOW,
    transforms: true,
    ...overrides,
  };
}

describe('kind of a pasted file', () => {
  it('is told by the type the clipboard names', () => {
    assert.equal(mediaKind('image/png'), 'image');
    assert.equal(mediaKind(' IMAGE/SVG+XML '), 'image');
    assert.equal(mediaKind('video/mp4'), 'video');
    assert.equal(mediaKind('audio/mpeg'), 'audio');
  });

  it('is none for what is not a picture, a video or sound', () => {
    for (const type of ['application/pdf', 'text/plain', '', 'imagepng', 'application/image/png']) {
      assert.equal(mediaKind(type), null, type);
    }
  });
});

describe('name of a pasted file', () => {
  it('keeps a plain name as it is', () => {
    assert.equal(safeFileName('image.png', 'image/png'), 'image.png');
    assert.equal(safeFileName('Captura de tela 2026.PNG', 'image/png'), 'Captura de tela 2026.PNG');
    assert.equal(safeFileName('relatório final.mp4', 'video/mp4'), 'relatório final.mp4');
  });

  it('takes the extension from the type when the name has none', () => {
    assert.equal(safeFileName('screenshot', 'image/png'), 'screenshot.png');
    assert.equal(safeFileName('photo', 'image/jpeg'), 'photo.jpg');
    assert.equal(safeFileName('clip', 'video/quicktime'), 'clip.mov');
    assert.equal(safeFileName('notes of 3.5 weeks', 'audio/mpeg'), 'notes of 3.5 weeks.mp3');
    assert.equal(safeFileName('song', 'audio/flac'), 'song.flac');
  });

  it('names a file that came without a name after what it is', () => {
    assert.equal(safeFileName('', 'image/png'), 'image.png');
    assert.equal(safeFileName('   ', 'video/mp4'), 'video.mp4');
    assert.equal(safeFileName('.png', 'image/png'), 'png.png');
  });

  it('always ends as a picture, a video or a sound file does', () => {
    // Whatever the name says, the file is saved as what the clipboard says it is.
    assert.equal(safeFileName('build.sh', 'image/png'), 'build.sh.png');
    assert.equal(safeFileName('settings.json', 'image/png'), 'settings.json.png');
    assert.equal(safeFileName('README.md', 'video/mp4'), 'README.md.mp4');
    assert.equal(safeFileName('page.html', 'image/svg+xml'), 'page.html.svg');
    assert.equal(safeFileName('tasks.JSON', 'audio/mpeg'), 'tasks.JSON.mp3');
    // An ending of its own kind is kept as it was written.
    for (const name of ['photo.HEIC', 'drawing.svg', 'scan.tif', 'old.jpeg', 'take.m4v', 'voice.oga', 'layers.psd']) {
      assert.equal(safeFileName(name, 'image/x-unknown'), name, name);
    }
  });

  it('is none when nothing says which kind of file it is', () => {
    assert.equal(safeFileName('thing', 'image/x-unknown'), null);
    assert.equal(safeFileName('run.exe', 'image/x-unknown'), null);
    assert.equal(safeFileName('page.html', 'text/html'), null);
    assert.equal(safeFileName('', 'application/pdf'), null);
    assert.equal(safeFileName('', ''), null);
  });

  it('never lets the name choose a folder', () => {
    assert.equal(safeFileName('../../etc/passwd.png', 'image/png'), 'passwd.png');
    assert.equal(safeFileName('C:\\Users\\me\\..\\secret.png', 'image/png'), 'secret.png');
    assert.equal(safeFileName('/abs/olute.gif', 'image/gif'), 'olute.gif');
    assert.equal(safeFileName('..', 'image/png'), 'image.png');
    assert.equal(safeFileName('a/', 'image/png'), 'image.png');
  });

  it('takes out what a file system refuses or reads as something else', () => {
    assert.equal(safeFileName('a<b>c:d"e|f?g*h.png', 'image/png'), 'a-b-c-d-e-f-g-h.png');
    assert.equal(safeFileName(`tab${String.fromCharCode(9)}and${String.fromCharCode(0)}null.png`, 'image/png'), 'tab-and-null.png');
    assert.equal(safeFileName('.hidden.png', 'image/png'), 'hidden.png');
    assert.equal(safeFileName('trailing. . .', 'image/png'), 'trailing.png');
    assert.equal(safeFileName('CON.png', 'image/png'), '_CON.png');
    assert.equal(safeFileName('lpt1', 'image/png'), '_lpt1.png');
    assert.equal(safeFileName('console.png', 'image/png'), 'console.png');
  });

  it('shortens a very long name and keeps its extension', () => {
    const name = safeFileName(`${'ã'.repeat(500)}.png`, 'image/png');
    assert.equal(name, `${'ã'.repeat(100)}.png`);
  });
});

describe('paths', () => {
  it('are taken apart', () => {
    assert.equal(dirname('/a/b/c.md'), '/a/b');
    assert.equal(dirname('/c.md'), '/');
    assert.equal(dirname('/a/b/'), '/a');
    assert.equal(dirname('c.md'), '');
    assert.equal(basename('/a/b/c.md'), 'c.md');
    assert.equal(basename('/a/b/'), 'b');
    assert.equal(extname('/a/b/c.tar.gz'), '.gz');
    assert.equal(extname('/a.b/c'), '');
    assert.equal(extname('.hidden'), '');
  });

  it('are made plain, never climbing above the root', () => {
    assert.equal(normalizePath('/a/b/../c/./d.png'), '/a/c/d.png');
    assert.equal(normalizePath('/a//b///c'), '/a/b/c');
    assert.equal(normalizePath('/../../etc/passwd'), '/etc/passwd');
    assert.equal(normalizePath('/c:/Users/me/../you/a.png'), '/c:/Users/you/a.png');
    assert.equal(normalizePath('/'), '/');
  });

  it('lead from a folder to a file', () => {
    assert.equal(relativePath('/a/b', '/a/b/c/d.md'), 'c/d.md');
    assert.equal(relativePath('/a/b', '/a/b'), '');
    assert.equal(relativePath('/a/b/c', '/a/x/y.md'), '../../x/y.md');
  });

  it('are inside a folder or not', () => {
    assert.equal(isInside('/a/b', '/a/b/c.png'), true);
    assert.equal(isInside('/a/b/', '/a/b/c/d.png'), true);
    assert.equal(isInside('/a/b', '/a/b'), false);
    assert.equal(isInside('/a/b', '/a/bc/d.png'), false);
    assert.equal(isInside('/a/b', '/a/c.png'), false);
  });
});

describe('globs of the destination setting', () => {
  it('match names, folders and sets of characters', () => {
    assert.equal(matchesGlob('**/*.md', '/home/me/docs/a.md'), true);
    assert.equal(matchesGlob('**/*.md', '/a.md'), true);
    assert.equal(matchesGlob('**/*.md', '/home/me/docs/a.txt'), false);
    assert.equal(matchesGlob('**/docs/*.md', '/home/me/docs/a.md'), true);
    assert.equal(matchesGlob('**/docs/*.md', '/home/me/docs/deep/a.md'), false);
    assert.equal(matchesGlob('**/docs/**/*.md', '/home/me/docs/deep/er/a.md'), true);
    assert.equal(matchesGlob('**/docs/**/*.md', '/home/me/docs/a.md'), true);
    assert.equal(matchesGlob('/home/me/**', '/home/me/docs/a.md'), true);
    assert.equal(matchesGlob('/home/you/**', '/home/me/docs/a.md'), false);
    assert.equal(matchesGlob('**/?.md', '/home/a.md'), true);
    assert.equal(matchesGlob('**/?.md', '/home/ab.md'), false);
    assert.equal(matchesGlob('**/[a-c]*.md', '/home/beta.md'), true);
    assert.equal(matchesGlob('**/[!a-c]*.md', '/home/beta.md'), false);
    assert.equal(matchesGlob('**/[!a-c]*.md', '/home/delta.md'), true);
    assert.equal(matchesGlob('**/*.{md,markdown}', '/home/a.markdown'), true);
    assert.equal(matchesGlob('**/*.{md,markdown}', '/home/a.mdx'), false);
    assert.equal(matchesGlob('**/.notes/*.md', '/home/.notes/a.md'), true);
  });

  it('take a character that only looks like part of a pattern as the character it is', () => {
    assert.equal(matchesGlob('**/a+b(1).md', '/x/a+b(1).md'), true);
    assert.equal(matchesGlob('**/a+b(1).md', '/x/aab1.md'), false);
    assert.equal(matchesGlob('**/a.md', '/x/abmd'), false);
    assert.equal(matchesGlob('**/[.md', '/x/[.md'), true);
    assert.equal(matchesGlob('**/{a.md', '/x/{a.md'), true);
  });

  it('answer at once for a pattern written to take forever', () => {
    const spent = stopwatch();
    const glob = `**/${'*a'.repeat(200)}*b`;
    const path = `/${'a'.repeat(3000)}c`;
    for (let round = 0; round < 5; round++) assert.equal(matchesGlob(glob, path), false);
    assert.equal(matchesGlob(`**/${'{a,b}'.repeat(30)}`, `/${'a'.repeat(30)}`), false, 'too many choices to try');
    assert.equal(matchesGlob('*'.repeat(501), '/a'), false, 'too long to be read');
    assert.ok(spent() < 2000, `took ${spent()} ms`);
  });
});

describe('destination of a pasted file', () => {
  it('is the value of the first glob that matches the document', () => {
    const setting = { 'notes/*.md': 'first/', '**/docs/**': 'second/', '**/*.md': 'third/' };
    assert.equal(destinationFor(setting, '/w/docs/guide/a.md', ['/w']), 'second/');
    assert.equal(destinationFor(setting, '/w/notes/a.md', ['/w']), 'first/');
    assert.equal(destinationFor(setting, '/w/other/a.md', ['/w']), 'third/');
    assert.equal(destinationFor(setting, '/w/other/a.txt', ['/w']), undefined);
  });

  it('counts a glob that starts with "/" from the workspace folders', () => {
    const setting = { '/docs/*.md': 'assets/' };
    assert.equal(destinationFor(setting, '/w/docs/a.md', ['/w']), 'assets/');
    assert.equal(destinationFor(setting, '/other/docs/a.md', ['/w', '/other/']), 'assets/');
    assert.equal(destinationFor(setting, '/w/sub/docs/a.md', ['/w']), undefined);
    assert.equal(destinationFor(setting, '/w/docs/a.md', []), undefined);
  });

  it('ignores a setting that is not what it should be', () => {
    for (const setting of [undefined, null, 'images/', 5, ['**/*.md', 'images/'], { '**/*.md': 5 }, { '**/*.md': 'x'.repeat(2001) }]) {
      assert.equal(destinationFor(setting, '/w/a.md', ['/w']), undefined, JSON.stringify(setting)?.slice(0, 40));
    }
  });

  it('is next to the document when the destination is only a name', () => {
    assert.equal(resolveDestination('', context()), '/home/me/project/docs/guide/image.png');
    assert.equal(resolveDestination('${fileName}', context()), '/home/me/project/docs/guide/image.png');
    assert.equal(resolveDestination('  pasted.png  ', context()), '/home/me/project/docs/guide/pasted.png');
  });

  it('is a folder when the destination ends with "/", and is counted from the workspace when it starts with one', () => {
    assert.equal(resolveDestination('images/', context()), '/home/me/project/docs/guide/images/image.png');
    assert.equal(resolveDestination('../images/', context()), '/home/me/project/docs/images/image.png');
    assert.equal(resolveDestination('/assets/', context()), '/home/me/project/assets/image.png');
    assert.equal(resolveDestination('/assets/', context({ workspaceFolder: undefined })), '/home/me/project/docs/guide/assets/image.png');
  });

  it('fills in the variables VS Code documents', () => {
    const variables: Record<string, string> = {
      documentDirName: '/home/me/project/docs/guide',
      documentRelativeDirName: 'docs/guide',
      documentFileName: 'intro.md',
      documentBaseName: 'intro',
      documentExtName: 'md',
      documentFilePath: '/home/me/project/docs/guide/intro.md',
      documentRelativeFilePath: 'docs/guide/intro.md',
      documentWorkspaceFolder: '/home/me/project',
      fileName: 'image.png',
      fileExtName: 'png',
      unixTime: String(NOW.getTime()),
      isoTime: '2026-01-02T03:04:05.678Z',
    };
    for (const [name, value] of Object.entries(variables)) {
      const expected = value.startsWith('/') ? `${value}/x` : `/home/me/project/docs/guide/${value}/x`;
      assert.equal(resolveDestination(`\${${name}}/x`, context()), expected, name);
    }
    assert.equal(
      resolveDestination('${documentWorkspaceFolder}/img/${documentBaseName}-${unixTime}.${fileExtName}', context()),
      `/home/me/project/img/intro-${NOW.getTime()}.png`,
    );
    assert.equal(resolveDestination('${fileName/image//}', context()), '/home/me/project/docs/guide/.png');
  });

  it('gives a document outside a workspace its own folder as the workspace', () => {
    const outside = context({ workspaceFolder: undefined });
    assert.equal(resolveDestination('${documentWorkspaceFolder}/a.png', outside), '/home/me/project/docs/guide/a.png');
    assert.equal(resolveDestination('${documentRelativeDirName}/a.png', outside), '/home/me/project/docs/guide/a.png');
    assert.equal(resolveDestination('${documentRelativeFilePath}.png', outside), '/home/me/project/docs/guide/intro.md.png');
  });

  it('leaves a name it does not know and a dollar sign that was escaped as they are', () => {
    assert.equal(resolveDestination('${nothing}/a.png', context()), '/home/me/project/docs/guide/${nothing}/a.png');
    assert.equal(resolveDestination('\\${fileName}.png', context()), '/home/me/project/docs/guide/${fileName}.png');
  });

  it('rewrites a variable with a pattern, only with settings that are trusted', () => {
    const destination = 'img/${fileName/(.*)\\.(.*)/$2-$1/}';
    assert.equal(resolveDestination(destination, context()), '/home/me/project/docs/guide/img/png-image');
    assert.equal(resolveDestination(destination, context({ transforms: false })), '/home/me/project/docs/guide/img/image.png');
    // A pattern that cannot be read leaves the value as it is.
    assert.equal(resolveDestination('img/${fileName/(/x/}', context()), '/home/me/project/docs/guide/img/image.png');
    // A "/" of the pattern or of the replacement is written "\/".
    assert.equal(resolveDestination('${documentRelativeDirName/\\//_/}/a.png', context()), '/home/me/project/docs/guide/docs_guide/a.png');
  });

  it('cannot be made to climb above the root', () => {
    assert.equal(resolveDestination('../../../../../../../../etc/', context()), '/etc/image.png');
  });
});

describe('name tried for a file that must not replace another', () => {
  it('is the name, then the name with a number before the extension', () => {
    assert.equal(numberedPath('/a/b/image.png', 0), '/a/b/image.png');
    assert.equal(numberedPath('/a/b/image.png', 1), '/a/b/image-1.png');
    assert.equal(numberedPath('/a/b/image.png', 12), '/a/b/image-12.png');
    assert.equal(numberedPath('/a/b/archive.tar.gz', 2), '/a/b/archive.tar-2.gz');
    assert.equal(numberedPath('/a/b/noextension', 3), '/a/b/noextension-3');
    assert.equal(numberedPath('/image.png', 1), '/image-1.png');
  });
});

describe('a place for a file when the settings that chose it are not trusted', () => {
  /** A file system that has these entries and nothing else, and remembers what it was asked. */
  function tree(entries: Record<string, PathEntry>): { asked: string[]; entryAt: (path: string) => Promise<PathEntry> } {
    const asked: string[] = [];
    return {
      asked,
      entryAt: (path) => {
        asked.push(path);
        return Promise.resolve(entries[path] ?? 'none');
      },
    };
  }
  const safe = (root: string, target: string, entries: Record<string, PathEntry> = {}): Promise<boolean> => reachedSafely(root, target, tree(entries).entryAt);

  it('is inside the folder, however deep, whether it exists or not', async () => {
    assert.equal(await safe('/w', '/w/image.png'), true);
    assert.equal(await safe('/w/', '/w/image.png'), true);
    assert.equal(await safe('/w', '/w/assets/intro/image.png', { '/w/assets': 'other' }), true);
    assert.equal(await safe('/w', '/w/assets/image.png', { '/w/assets': 'other', '/w/assets/image.png': 'other' }), true);
    assert.equal(await safe('/', '/image.png'), true);
    assert.equal(await safe('/c:/Users/me/project', '/c:/Users/me/project/docs/image.png'), true);
  });

  it('is never outside the folder', async () => {
    for (const target of ['/x/image.png', '/w2/image.png', '/image.png', '/w', '/w/', '/w/../x/image.png', '/w/a/../../etc/passwd', '/w/./image.png', '/w//image.png', 'w/image.png', '']) {
      assert.equal(await safe('/w', target, { '/w/a': 'other' }), false, target);
    }
    assert.equal(await safe('/w/docs', '/w/image.png'), false);
  });

  it('is never reached through a link, which could lead out of the folder', async () => {
    assert.equal(await safe('/w', '/w/assets/image.png', { '/w/assets': 'link' }), false);
    assert.equal(await safe('/w', '/w/a/b/c/image.png', { '/w/a': 'other', '/w/a/b': 'link', '/w/a/b/c': 'other' }), false);
    // The file itself may be a link, and writing to it would write where it leads.
    assert.equal(await safe('/w', '/w/image.png', { '/w/image.png': 'link' }), false);
  });

  it('asks about each folder on the way, and no further than the first that does not exist', async () => {
    const files = tree({ '/w/a': 'other' });
    assert.equal(await reachedSafely('/w', '/w/a/b/c/image.png', files.entryAt), true);
    assert.deepEqual(files.asked, ['/w/a', '/w/a/b']);
    const whole = tree({ '/w/a': 'other', '/w/a/image.png': 'other' });
    assert.equal(await reachedSafely('/w', '/w/a/image.png', whole.entryAt), true);
    assert.deepEqual(whole.asked, ['/w/a', '/w/a/image.png']);
  });

  it('refuses a name written with the other separator', async () => {
    assert.equal(await safe('/w', '/w/a\\..\\..\\image.png'), false);
    assert.equal(await safe('/w', '/w/a/b\\c.png', { '/w/a': 'other' }), false);
  });
});
