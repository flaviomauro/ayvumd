// Serves the bench: the editor view in an ordinary browser, with a stand-in for the extension host.
//
//   npm run build && npm run harness      then open http://127.0.0.1:5179/
//
// The server listens on the loopback address only and serves nothing but the bench, the built
// editor (`dist/`), one generated picture and one short video. MARKDOWN_VISUAL_DIST names another
// folder the editor was built into (see scripts/build.mjs).
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { solidPng } from './lib/png.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'node_modules', '.cache', 'markdown-visual', 'harness');
const port = Number(process.env.PORT ?? 5179);

fs.mkdirSync(out, { recursive: true });
await esbuild.build({
  absWorkingDir: root,
  entryPoints: ['test/harness/harness.ts'],
  outfile: path.join(out, 'harness.js'),
  bundle: true,
  platform: 'browser',
  format: 'esm',
  target: 'chrome128',
  sourcemap: 'inline',
  logLevel: 'warning',
});

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.map': 'application/json',
  '.png': 'image/png',
  '.mp4': 'video/mp4',
};
const fixed = new Map([
  ['/', path.join(root, 'test', 'harness', 'index.html')],
  ['/harness.css', path.join(root, 'test', 'harness', 'harness.css')],
  ['/harness.js', path.join(out, 'harness.js')],
  ['/files/clip.mp4', path.join(root, 'test', 'fixtures', 'clip.mp4')],
]);
const dist = fs.realpathSync(path.resolve(root, process.env.MARKDOWN_VISUAL_DIST ?? 'dist'));
const picture = solidPng(96, 48, [38, 127, 153]);

const server = http.createServer((request, response) => {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');
  const send = (status, type, body) => {
    response.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    response.end(body);
  };
  if (request.method !== 'GET') return send(405, 'text/plain', 'Method not allowed');
  if (pathname === '/files/pixel.png') return send(200, 'image/png', picture);

  let file = fixed.get(pathname);
  if (!file && pathname.startsWith('/dist/')) {
    // Only files that really are inside `dist`.
    const candidate = path.resolve(dist, decodeURIComponent(pathname.slice('/dist/'.length)));
    if (candidate.startsWith(dist + path.sep)) file = candidate;
  }
  if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) return send(404, 'text/plain', 'Not found');
  send(200, TYPES[path.extname(file)] ?? 'application/octet-stream', fs.readFileSync(file));
});

server.listen(port, '127.0.0.1', () => console.log(`Bench at http://127.0.0.1:${port}/`));
