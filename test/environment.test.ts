import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { resolveImage } from '../src/webview/environment';

const HOST = 'https://file+.vscode-resource.vscode-cdn.net';
const env = { baseUri: `${HOST}/home/user/project/docs`, rootUri: `${HOST}/home/user/project`, allowRemoteImages: false };
const remoteOn = { ...env, allowRemoteImages: true };

describe('where an image may come from', () => {
  it('resolves a path against the folder of the document', () => {
    assert.deepEqual(resolveImage('img/a.png', env), { kind: 'ok', url: `${HOST}/home/user/project/docs/img/a.png` });
    assert.deepEqual(resolveImage('./img/a.png', env), { kind: 'ok', url: `${HOST}/home/user/project/docs/img/a.png` });
    assert.deepEqual(resolveImage('../shared/a.png', env), { kind: 'ok', url: `${HOST}/home/user/project/shared/a.png` });
    assert.deepEqual(resolveImage('img\\a.png', env), { kind: 'ok', url: `${HOST}/home/user/project/docs/img/a.png` });
    assert.deepEqual(resolveImage('  img/a.png  ', env), { kind: 'ok', url: `${HOST}/home/user/project/docs/img/a.png` });
  });

  it('accepts a folder address with or without the final slash', () => {
    const withSlash = { ...env, baseUri: `${env.baseUri}/` };
    assert.deepEqual(resolveImage('a.png', withSlash), resolveImage('a.png', env));
  });

  it('encodes what the path contains and accepts the form in angle brackets', () => {
    assert.deepEqual(resolveImage('my pictures/á b.png', env), {
      kind: 'ok',
      url: `${HOST}/home/user/project/docs/my%20pictures/%C3%A1%20b.png`,
    });
    assert.deepEqual(resolveImage('<my pictures/a.png>', env), {
      kind: 'ok',
      url: `${HOST}/home/user/project/docs/my%20pictures/a.png`,
    });
    assert.deepEqual(resolveImage('chart\\(1\\).png', env), { kind: 'ok', url: `${HOST}/home/user/project/docs/chart(1).png` });
  });

  it('does not load a picture from another machine named the Windows way', () => {
    // In Markdown each of the two leading backslashes has to be escaped: \\\\server\share\a.png
    assert.deepEqual(resolveImage('\\\\\\\\server\\share\\a.png', remoteOn), { kind: 'remote' });
  });

  it('resolves a path that starts with "/" against the workspace folder', () => {
    assert.deepEqual(resolveImage('/assets/logo.png', env), { kind: 'ok', url: `${HOST}/home/user/project/assets/logo.png` });
    assert.deepEqual(resolveImage('\\assets\\logo.png', env), { kind: 'ok', url: `${HOST}/home/user/project/assets/logo.png` });
    assert.deepEqual(resolveImage('/assets/logo.png', { ...env, rootUri: null }), { kind: 'invalid' });
  });

  it('has nothing to resolve against in a document without a folder', () => {
    assert.deepEqual(resolveImage('a.png', { ...env, baseUri: null }), { kind: 'invalid' });
    assert.deepEqual(resolveImage('', env), { kind: 'invalid' });
    assert.deepEqual(resolveImage('<>', env), { kind: 'invalid' });
  });

  it('accepts data URIs of pictures only', () => {
    const png = 'data:image/png;base64,iVBORw0KGgo=';
    assert.deepEqual(resolveImage(png, env), { kind: 'ok', url: png });
    assert.deepEqual(resolveImage('DATA:IMAGE/SVG+XML,%3Csvg/%3E', env), { kind: 'ok', url: 'DATA:IMAGE/SVG+XML,%3Csvg/%3E' });
    for (const source of ['data:text/html,<script>alert(1)</script>', 'data:application/javascript,alert(1)', 'data:image/png']) {
      assert.deepEqual(resolveImage(source, env), { kind: 'invalid' }, source);
    }
  });

  it('loads a remote picture only over https and only when that is turned on', () => {
    const url = 'https://example.com/a.png';
    assert.deepEqual(resolveImage(url, env), { kind: 'remote' });
    assert.deepEqual(resolveImage(url, remoteOn), { kind: 'ok', url });
    assert.deepEqual(resolveImage('http://example.com/a.png', remoteOn), { kind: 'remote' });
    assert.deepEqual(resolveImage('//example.com/a.png', remoteOn), { kind: 'remote' });
  });

  it('refuses every other scheme', () => {
    for (const source of ['file:///etc/passwd', 'javascript:alert(1)', 'vscode-resource:/etc/passwd', 'blob:x', 'ftp://example.com/a.png']) {
      assert.deepEqual(resolveImage(source, remoteOn), { kind: 'invalid' }, source);
    }
  });

  it('never leaves the place the document is served from', () => {
    // Read by a URL parser, each of these would name another scheme or host.
    for (const source of ['C:\\Users\\someone\\a.png', 'c:a.png', 'java\tscript:alert(1)', 'htt\nps://example.com/a.png']) {
      assert.deepEqual(resolveImage(source, remoteOn), { kind: 'invalid' }, JSON.stringify(source));
    }
    const climbing = resolveImage('../../../../../../etc/passwd', env);
    assert.deepEqual(climbing, { kind: 'ok', url: `${HOST}/etc/passwd` }, 'same host; VS Code decides what is readable');
  });
});
