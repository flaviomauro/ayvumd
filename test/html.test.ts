import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { bundleSource, contentSecurityPolicy, escapeHtml, LOADER, renderHtml, type HtmlOptions } from '../src/host/html';

/** What VS Code announces as `webview.cspSource`. */
const CSP_SOURCE = "'self' https://*.vscode-cdn.net";
const LOCAL = 'https://file+.vscode-resource.vscode-cdn.net';
const NONCE = 'q83vASNFZ4mrze8BI0VniavN';

const options = (over: Partial<HtmlOptions> = {}): HtmlOptions => ({
  cspSource: CSP_SOURCE,
  distUri: `${LOCAL}/home/user/.vscode/extensions/local.sample-0.1.0/dist`,
  allowRemoteImages: false,
  language: 'en',
  title: 'Title',
  nonce: NONCE,
  ...over,
});

// --- A small reading of the Content Security Policy rules, enough to check sources against URLs ---

/** The grammar of a source that names a host: scheme, host (optionally "*."), port, path. */
const HOST_SOURCE = /^(?:([a-z][a-z0-9+.-]*):\/\/)?(\*|(?:\*\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*)(?::(\d+|\*))?(\/[^\s;,]*)?$/i;

/** True when a browser would let `url` load under the host source `source`. */
function allows(source: string, url: string): boolean {
  const parts = HOST_SOURCE.exec(source);
  if (!parts) return false; // a browser ignores a source it cannot parse
  const [, scheme, host, , path] = parts;
  const target = new URL(url);
  if (scheme && `${scheme.toLowerCase()}:` !== target.protocol) return false;
  const name = target.hostname.toLowerCase();
  const pattern = host!.toLowerCase();
  if (pattern.startsWith('*.')) {
    if (!name.endsWith(pattern.slice(1))) return false;
  } else if (pattern !== '*' && pattern !== name) {
    return false;
  }
  if (!path) return true;
  const wanted = path.split('/').map(decodeURIComponent);
  const actual = target.pathname.split('/').map(decodeURIComponent);
  const exact = !path.endsWith('/');
  if (exact) return wanted.length === actual.length && wanted.every((piece, index) => piece === actual[index]);
  wanted.pop(); // what follows the last "/" may be anything
  return wanted.length <= actual.length && wanted.every((piece, index) => piece === actual[index]);
}

function directive(policy: string, name: string): string[] {
  const found = policy.split(';').map((part) => part.trim().split(/\s+/)).find((words) => words[0] === name);
  assert.ok(found, `directive ${name} is missing`);
  return found.slice(1);
}

const allowsAny = (sources: readonly string[], url: string): boolean => sources.some((source) => allows(source, url));

describe('source of the extension bundle', () => {
  it('is a source a browser accepts, although the address of the folder is not', () => {
    const given = options();
    assert.equal(HOST_SOURCE.test(`${given.distUri}/`), false, 'the "+" in the host makes the plain address invalid');
    const source = bundleSource(given);
    assert.equal(source, 'https://*.vscode-cdn.net/home/user/.vscode/extensions/local.sample-0.1.0/dist/');
    assert.equal(HOST_SOURCE.test(source), true);
  });

  it('allows the files of the bundle and nothing else served from the same host', () => {
    const given = options();
    const source = bundleSource(given);
    assert.equal(allows(source, `${given.distUri}/webview.js`), true);
    assert.equal(allows(source, `${given.distUri}/webview.css`), true);
    assert.equal(allows(source, `${given.distUri}/chunks/diagram-ABC123.js`), true);
    assert.equal(allows(source, `${LOCAL}/home/user/project/evil.js`), false, 'a file of the workspace');
    assert.equal(allows(source, `${LOCAL}/home/user/.vscode/extensions/local.sample-0.1.0/distant/x.js`), false);
    assert.equal(allows(source, `${LOCAL}/home/user/.vscode/extensions/other/dist/x.js`), false);
    assert.equal(allows(source, 'https://example.com/home/user/.vscode/extensions/local.sample-0.1.0/dist/x.js'), false);
  });

  it('handles a Windows drive, a remote machine and spaces in the path', () => {
    for (const distUri of [
      `${LOCAL}/c%3A/Users/Some%20One/.vscode/extensions/local.sample-0.1.0/dist`,
      'https://vscode-remote+ssh-002dremote-002bbox.vscode-resource.vscode-cdn.net/home/u/.vscode-server/extensions/x/dist',
      `${LOCAL}/home/user/dist/`,
    ]) {
      const source = bundleSource(options({ distUri }));
      assert.equal(HOST_SOURCE.test(source), true, source);
      assert.ok(source.startsWith('https://*.vscode-cdn.net/'), source);
      assert.ok(source.endsWith('/dist/'), source);
      assert.equal(allows(source, `${distUri.replace(/\/$/, '')}/webview.js`), true, source);
    }
  });

  it('names the host itself when it is one a policy may name', () => {
    const source = bundleSource(options({ distUri: 'https://assets.example.net/extension/1.0/dist' }));
    assert.equal(source, 'https://assets.example.net/extension/1.0/dist/');
    assert.equal(allows(source, 'https://assets.example.net/extension/1.0/dist/webview.js'), true);
  });

  it('falls back to what VS Code announces when the address cannot be narrowed safely', () => {
    for (const distUri of [
      `${LOCAL}/home/a;b/dist`, // would end the directive
      `${LOCAL}/home/a,b/dist`,
      `${LOCAL}/home/it's/dist`,
      `${LOCAL}/home/a b/dist`,
      `${LOCAL}/home/"quoted"/dist`,
      'https://file+.elsewhere.example/home/user/dist', // not covered by the announced pattern
      'vscode-webview://abc/dist',
      'http://localhost:3000/dist',
      LOCAL,
      '',
    ]) {
      assert.equal(bundleSource(options({ distUri })), CSP_SOURCE, distUri);
    }
  });
});

describe('content security policy', () => {
  it('forbids everything by default and lists only what the editor needs', () => {
    const policy = contentSecurityPolicy(options());
    assert.deepEqual(directive(policy, 'default-src'), ["'none'"]);
    assert.deepEqual(directive(policy, 'base-uri'), ["'none'"]);
    assert.deepEqual(directive(policy, 'form-action'), ["'none'"]);
    const names = policy.split(';').map((part) => part.trim().split(/\s+/)[0]);
    assert.deepEqual(names, ['default-src', 'base-uri', 'form-action', 'img-src', 'media-src', 'font-src', 'style-src', 'script-src']);
  });

  it('runs the loader and the scripts of the bundle: no other inline script, no eval, nothing from the workspace', () => {
    const given = options();
    const scripts = directive(contentSecurityPolicy(given), 'script-src');
    assert.deepEqual(scripts, [`'nonce-${NONCE}'`, bundleSource(given)]);
    assert.equal(allowsAny(scripts, `${given.distUri}/webview.js`), true);
    assert.equal(allowsAny(scripts, `${LOCAL}/home/user/project/notes/payload.js`), false);
    for (const word of ["'unsafe-inline'", "'unsafe-eval'", "'strict-dynamic'", "'self'", 'https:', '*', 'data:']) {
      assert.equal(scripts.includes(word), false, word);
    }
  });

  it('refuses a value for the inline script that is missing, short or not plain', () => {
    for (const nonce of ['', 'short', "abc' 'unsafe-inline", 'has space in it 1234567890', 'semi;colon;1234567890abcdef']) {
      assert.throws(() => contentSecurityPolicy(options({ nonce })), /random value/, JSON.stringify(nonce));
    }
    assert.doesNotThrow(() => contentSecurityPolicy(options({ nonce: 'AbCd+/_-0123456789==' })));
  });

  it('loads style sheets from the bundle and accepts the styles created at run time', () => {
    const given = options();
    assert.deepEqual(directive(contentSecurityPolicy(given), 'style-src'), [bundleSource(given), "'unsafe-inline'"]);
  });

  it('loads pictures of the workspace and data URIs, and remote ones only when turned on', () => {
    const local = directive(contentSecurityPolicy(options()), 'img-src');
    assert.deepEqual(local, ["'self'", 'https://*.vscode-cdn.net', 'data:']);
    assert.equal(allowsAny(local, `${LOCAL}/home/user/project/img/a.png`), true);
    assert.equal(allowsAny(local, 'https://example.com/a.png'), false);
    const remote = directive(contentSecurityPolicy(options({ allowRemoteImages: true })), 'img-src');
    assert.deepEqual(remote, ["'self'", 'https://*.vscode-cdn.net', 'data:', 'https:']);
    assert.equal(remote.includes('http:'), false);
  });
});

describe('content security policy: fonts', () => {
  it('takes fonts from the data written into a style sheet and from nowhere else', () => {
    for (const given of [options(), options({ allowRemoteImages: true })]) {
      const fonts = directive(contentSecurityPolicy(given), 'font-src');
      assert.deepEqual(fonts, ['data:']);
      assert.equal(allowsAny(fonts, `${LOCAL}/home/user/project/fonts/a.woff2`), false);
      assert.equal(allowsAny(fonts, `${given.distUri}/a.woff2`), false);
      assert.equal(allowsAny(fonts, 'https://example.com/a.woff2'), false);
    }
  });
});

describe('content security policy: videos', () => {
  it('plays the videos of the workspace and none from anywhere else', () => {
    for (const given of [options(), options({ allowRemoteImages: true })]) {
      const media = directive(contentSecurityPolicy(given), 'media-src');
      assert.deepEqual(media, ["'self'", 'https://*.vscode-cdn.net']);
      assert.equal(allowsAny(media, `${LOCAL}/home/user/project/clips/a.mp4`), true);
      assert.equal(allowsAny(media, 'https://example.com/a.mp4'), false);
      for (const word of ['https:', 'http:', 'data:', 'blob:', '*']) assert.equal(media.includes(word), false, word);
    }
  });
});

describe('page of the editor', () => {
  it('escapes everything that is put into the markup', () => {
    assert.equal(escapeHtml(`<a href="x" title='y'>&</a>`), '&#60;a href=&#34;x&#34; title=&#39;y&#39;&#62;&#38;&#60;/a&#62;');
    const html = renderHtml(options({ title: '"><script>alert(1)</script>', language: 'en"><x' }));
    assert.equal(html.includes('<script>alert(1)</script>'), false);
    assert.equal(html.includes('lang="en"><x'), false);
  });

  it('carries the policy once and one script: the loader, with the value the policy admits', () => {
    const given = options();
    const html = renderHtml(given);
    assert.equal(html.split('http-equiv="Content-Security-Policy"').length - 1, 1);
    assert.ok(html.includes(`content="${escapeHtml(contentSecurityPolicy(given))}"`));
    assert.deepEqual(html.match(/<script\b[^>]*>/g), [`<script nonce="${NONCE}" data-dist="${given.distUri}" data-attempt="0">`]);
    assert.equal(html.split('</script>').length - 1, 1);
    assert.ok(html.includes(`>${LOADER}</script>`));
    assert.equal(/\son[a-z]+\s*=/i.test(html), false, 'no inline event handler');
    assert.equal(/<style\b/i.test(html), false, 'no inline style sheet');
    assert.equal(/<link\b/i.test(html), false, 'the style sheet is added by the loader');
  });

  it('has a loader that is the same for every document and cannot end its own element', () => {
    // Everything that varies reaches the loader through attributes, which are escaped.
    assert.equal(LOADER.includes('</'), false);
    assert.equal(LOADER.includes('<!--'), false);
    const other = renderHtml(options({ distUri: 'https://assets.example.net/x/dist', attempt: 3, title: 'Other' }));
    assert.ok(other.includes(`>${LOADER}</script>`));
    assert.ok(other.includes('data-dist="https://assets.example.net/x/dist" data-attempt="3"'));
    for (const piece of ["dist + '/webview.js'", "dist + '/webview.css'", "type: 'loadFailed'", 'acquireVsCodeApi()']) {
      assert.ok(LOADER.includes(piece), piece);
    }
  });

  it('is a different document for every attempt to load it', () => {
    const first = renderHtml(options());
    assert.equal(first, renderHtml(options({ attempt: 0 })));
    assert.ok(first.includes('<body data-attempt="0">'));
    const second = renderHtml(options({ attempt: 2 }));
    assert.ok(second.includes('<body data-attempt="2">'));
    assert.notEqual(second, first, 'VS Code loads the page again only when the document differs');
  });

  it('places the policy before anything that loads', () => {
    const html = renderHtml(options());
    const policy = html.indexOf('Content-Security-Policy');
    assert.ok(policy > 0 && policy < html.indexOf('<script'));
  });
});
