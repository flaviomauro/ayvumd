import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { resolveVideo } from '../src/webview/environment';
import { findBlocks } from '../src/webview/livePreview/blocks';
import { looksLikeVideo, parseVideo } from '../src/webview/video';
import { stateOf } from './support/preview';

const HOST = 'https://file+.vscode-resource.vscode-cdn.net';
const env = { baseUri: `${HOST}/home/user/project/docs`, rootUri: `${HOST}/home/user/project` };

describe('a video element in the document', () => {
  it('is read for its address and its title, whatever the order and the quotes', () => {
    assert.deepEqual(parseVideo('<video src="clips/a.mp4" controls></video>'), { source: 'clips/a.mp4', title: '' });
    assert.deepEqual(parseVideo("<video controls title='Demo' src='a b.webm'></video>"), { source: 'a b.webm', title: 'Demo' });
    assert.deepEqual(parseVideo('<VIDEO SRC=a.mp4 CONTROLS></VIDEO>'), { source: 'a.mp4', title: '' });
    assert.deepEqual(parseVideo('  <video src="a.mp4" controls>\n</video>  '), { source: 'a.mp4', title: '' });
    assert.deepEqual(parseVideo('<video src="a&amp;b.mp4" title="x &gt; y" width="320" loop muted></video>'), { source: 'a&b.mp4', title: 'x > y' });
    assert.deepEqual(parseVideo('<video title="a > b" src="a.mp4"></video>'), { source: 'a.mp4', title: 'a > b' }, 'a ">" inside quotes does not end the tag');
  });

  it('is nothing else: not without an address, not with content, not next to other text', () => {
    for (const html of [
      '<video controls></video>',
      '<video src="" controls></video>',
      '<video src="a.mp4">fallback text</video>',
      '<video src="a.mp4"><source src="b.webm"></video>',
      '<video src="a.mp4"></video> and more',
      'see <video src="a.mp4"></video>',
      '<video src="a.mp4">',
      '<videos src="a.mp4"></videos>',
      '<audio src="a.mp3"></audio>',
      '<iframe src="https://example.com"></iframe>',
      '',
    ]) {
      assert.equal(parseVideo(html), null, html);
    }
  });

  it('is told apart from other text by its first characters', () => {
    assert.equal(looksLikeVideo('<video '), true);
    assert.equal(looksLikeVideo('<VIDEO>'), true);
    assert.equal(looksLikeVideo('<video\n'), true);
    assert.equal(looksLikeVideo('<video'), true, 'a first line that holds the name alone');
    assert.equal(looksLikeVideo('<video src="a.mp4" controls></video>'), true, 'a whole first line');
    for (const start of ['<videos', '<vid', 'video s', 'A parag', '', ' <video ', '<videoplayer src="a">']) assert.equal(looksLikeVideo(start), false, start);
  });
});

describe('where a video may come from', () => {
  it('is a file next to the document or in the workspace', () => {
    assert.deepEqual(resolveVideo('clips/a.mp4', env), { kind: 'ok', url: `${HOST}/home/user/project/docs/clips/a.mp4` });
    assert.deepEqual(resolveVideo('../media/a b.webm', env), { kind: 'ok', url: `${HOST}/home/user/project/media/a%20b.webm` });
    assert.deepEqual(resolveVideo('/media/a.mp4', env), { kind: 'ok', url: `${HOST}/home/user/project/media/a.mp4` });
    assert.deepEqual(resolveVideo('clips\\a.mp4', env), { kind: 'ok', url: `${HOST}/home/user/project/docs/clips/a.mp4` });
  });

  it('is never the network, nor anything that is not a path', () => {
    assert.deepEqual(resolveVideo('https://example.com/a.mp4', env), { kind: 'remote' });
    assert.deepEqual(resolveVideo('http://example.com/a.mp4', env), { kind: 'remote' });
    assert.deepEqual(resolveVideo('//server/share/a.mp4', env), { kind: 'remote' });
    for (const source of ['data:video/mp4;base64,AAAA', 'blob:https://example.com/1', 'file:///etc/a.mp4', 'javascript:alert(1)', '', '   ']) {
      assert.deepEqual(resolveVideo(source, env), { kind: 'invalid' }, source);
    }
    assert.deepEqual(resolveVideo('a.mp4', { baseUri: null, rootUri: null }), { kind: 'invalid' });
  });
});

describe('video blocks', () => {
  it('are found when the element stands alone on its lines', () => {
    const element = '<video src="clips/a.mp4" controls title="A"></video>';
    const doc = `intro\n\n${element}\n\ntext`;
    assert.deepEqual(findBlocks(stateOf(doc)), [{ kind: 'video', from: 7, to: 7 + element.length, text: element }]);
    const split = 'x\n\n<video src="a.mp4" controls>\n</video>\n\ny';
    assert.deepEqual(
      findBlocks(stateOf(split)).map((block) => [block.kind, split.slice(block.from, block.to)]),
      [['video', '<video src="a.mp4" controls>\n</video>']],
    );
  });

  it('are found wherever they stand in a document, one after another', () => {
    const video = (name: string): string => `<video src="${name}.mp4" controls></video>`;
    const doc = [
      video('first'),
      '',
      'A paragraph\nof two lines.',
      '',
      '<video\n  src="spread.mp4" controls></video>',
      '',
      '- an item',
      '',
      `  ${video('nested')}`,
      '',
      video('after'),
      '',
      '<VIDEO src="capitals.mp4" controls></VIDEO>',
      '',
      '',
      video('last'),
    ].join('\n');
    assert.deepEqual(
      findBlocks(stateOf(doc)).map((block) => [block.kind, /src="(\w+)\.mp4"/.exec(block.text)?.[1], doc.slice(block.from, block.to).trim() === block.text]),
      ['first', 'spread', 'nested', 'after', 'capitals', 'last'].map((name) => ['video', name, true]),
    );
  });

  it('are found inside a list item and a quote, on lines of their own there', () => {
    const element = '<video src="a.mp4" controls></video>';
    for (const [doc, columns, quote] of [
      [`- item\n\n  ${element}\n`, 2, 0],
      [`> ${element}`, 0, 1],
      [`> text\n>\n> ${element}\n`, 0, 1],
    ] as const) {
      const [block, ...rest] = findBlocks(stateOf(doc));
      assert.deepEqual([block?.kind, block?.text, block?.nest, rest.length], ['video', element, { quote, columns, alert: '' }, 0], doc);
    }
  });

  it('are not found in running text, on the line of a list marker, or for other HTML', () => {
    for (const doc of [
      'see <video src="a.mp4" controls></video> here',
      '<video src="a.mp4" controls></video> trailing words',
      '- <video src="a.mp4" controls></video>',
      '<video controls></video>',
      '<audio src="a.mp3" controls></audio>',
      '<div>\n<video src="a.mp4"></video>\n</div>',
      '```html\n<video src="a.mp4" controls></video>\n```',
    ]) {
      assert.deepEqual(findBlocks(stateOf(doc)), [], doc);
    }
  });
});
