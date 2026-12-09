// Runs the unit tests with Node's own test runner.
//
//   node scripts/test.mjs              every test
//   node scripts/test.mjs sync table   only the files whose name contains one of the words
//   node scripts/test.mjs --coverage   every test, followed by the coverage of the sources
//
// The tests are TypeScript: they are bundled first (into node_modules/.cache, never next to the
// sources) and the bundles are what Node runs, with source maps so failures point at the
// TypeScript lines.
//
// Coverage is computed here from what V8 recorded (see scripts/lib/coverage.mjs). Node's own
// report is not used: with bundled code it counts comments and type declarations as lines that
// did not run, and it confuses the copies of a module that several bundles contain.
import * as esbuild from 'esbuild';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Coverage, executableLines, printReport } from './lib/coverage.mjs';
import { anchorSourceMaps } from './lib/sourcemaps.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'node_modules', '.cache', 'markdown-visual', 'test');
const args = process.argv.slice(2);
const coverage = args.includes('--coverage');
const words = args.filter((arg) => !arg.startsWith('--'));

const entries = fs
  .readdirSync(path.join(root, 'test'))
  .filter((file) => file.endsWith('.test.ts') && (words.length === 0 || words.some((word) => file.includes(word))))
  .sort();
if (entries.length === 0) {
  console.error('No test file matches.');
  process.exit(1);
}

/** @type {import('esbuild').BuildOptions} */
const common = {
  absWorkingDir: root,
  outdir: out,
  outExtension: { '.js': '.mjs' },
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  sourcemap: 'linked',
  // Never loaded by the tests: the VS Code API, and the libraries that draw diagrams and formulas
  // (imported on demand only).
  external: ['vscode', 'mermaid', '@plantuml/core', 'math-library'],
  logLevel: 'warning',
};

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const nodeArgs = ['--test', '--test-reporter=spec', '--enable-source-maps'];

if (!coverage) {
  await esbuild.build({ ...common, entryPoints: entries.map((file) => path.join('test', file)) });
  // Failures then name the TypeScript files of the project, wherever `node_modules` really is.
  anchorSourceMaps(out);
  const files = entries.map((file) => path.join(out, file.replace(/\.ts$/, '.mjs')));
  const result = spawnSync(process.execPath, [...nodeArgs, ...files], { cwd: root, stdio: 'inherit' });
  process.exit(result.status ?? 1);
}

// One bundle with every test, so that each source is in it once, and nothing left out of it: a
// function no test reaches must show as not covered instead of disappearing.
const name = 'all.test';
await esbuild.build({
  ...common,
  stdin: {
    contents: entries.map((file) => `import './test/${file}';`).join('\n'),
    resolveDir: root,
    sourcefile: 'all.test.ts',
    loader: 'ts',
  },
  entryNames: name,
  treeShaking: false,
});
anchorSourceMaps(out);
const bundle = path.join(out, `${name}.mjs`);
const recorded = fs.mkdtempSync(path.join(os.tmpdir(), 'mve-coverage-'));
let status = 1;
try {
  const result = spawnSync(process.execPath, [...nodeArgs, bundle], {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, NODE_V8_COVERAGE: recorded },
  });
  status = result.status ?? 1;

  // Each process left one file; the bundle is known by its name.
  const sources = path.join(root, 'src') + path.sep;
  const covered = new Coverage((file) => file.startsWith(sources));
  const load = () => ({
    code: fs.readFileSync(bundle, 'utf8'),
    map: JSON.parse(fs.readFileSync(`${bundle}.map`, 'utf8')),
    mapFile: `${bundle}.map`,
  });
  for (const file of fs.readdirSync(recorded)) {
    const { result: scripts } = JSON.parse(fs.readFileSync(path.join(recorded, file), 'utf8'));
    for (const script of scripts ?? []) if (script.url.endsWith(`/${name}.mjs`)) covered.add(name, load, script.functions);
  }
  const rows = covered.rows();
  if (rows.length === 0) throw new Error('Node recorded no coverage for the tests.');
  const tested = printReport('Coverage of the sources the unit tests load', rows, root);

  // What no unit test loads: the pieces that need VS Code or a browser around them. They are
  // exercised by the integration tests (npm run e2e), which this report does not see.
  const walk = (directory) =>
    fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(directory, entry.name);
      return entry.isDirectory() ? walk(full) : entry.name.endsWith('.ts') ? [full] : [];
    });
  const others = [];
  const loaded = new Set(rows.map((row) => row.file));
  for (const file of walk(path.join(root, 'src'))) {
    if (loaded.has(file)) continue;
    const { map } = await esbuild.transform(fs.readFileSync(file, 'utf8'), { loader: 'ts', sourcemap: 'external', sourcefile: file });
    const lines = executableLines(JSON.parse(map))[0]?.size ?? 0;
    if (lines > 0) others.push({ file, lines: [0, lines], functions: [0, 0], branches: [0, 0] });
  }
  const rest = printReport('Not loaded by the unit tests (covered by the integration tests only)', others, root);
  const all = [tested.lines[0], tested.lines[1] + rest.lines[1]];
  console.log(`\nLines run by the unit tests: ${all[0]} of ${all[1]} in the whole of src (${((all[0] / all[1]) * 100).toFixed(1)}%).`);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  status = 1;
} finally {
  fs.rmSync(recorded, { recursive: true, force: true });
}
process.exit(status);
