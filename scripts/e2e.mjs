// Runs the integration tests (test/e2e) inside the VS Code installed on this machine.
//
//   npm run build && npm run e2e      tests the working copy
//   npm run e2e -- --coverage         the same, followed by the coverage of the sources: what ran
//                                     in the extension host and in the editor page
//   npm run e2e -- --vsix             tests the packaged .vsix: checks what it holds, unpacks it into
//                                     a temporary folder and runs the tests on that copy
//   npm run e2e -- --vsix --install   the same, on the copy VS Code itself installs into a throwaway
//                                     profile, as a user would. Where an organization restricts the
//                                     extensions that may be installed, VS Code refuses the package
//   npm run e2e -- --focus            waits, before the tests, until the VS Code window that opens is
//                                     the focused window of the system (click it). The tests of undo
//                                     and redo and of the shortcuts VS Code passes on to the editor
//                                     are skipped otherwise: those go to whatever has the keyboard focus
//   npm run e2e -- --keep             does not remove the temporary folder afterwards (profile, logs);
//                                     with --coverage it also keeps a journal of what the editor
//                                     pages did (recording.log): the files they asked for, what they
//                                     printed, what they looked like inside
//   npm run e2e -- --trace            the same as --keep, with the most detailed logs VS Code writes
//   npm run e2e -- --only=words       runs only the tests whose name has these words; several
//                                     pieces of names go with "|" between them ("--only=one|other")
//   npm run e2e -- --profile=folder   writes into that folder where the processor time of the editor
//                                     pages goes (files the developer tools of Chromium open): one
//                                     for the first moments of each page, and one for each stretch
//                                     a test marks (the typing of the long-document test)
//   npm run e2e -- --display=pointer  leaves the window of the tests where VS Code opens it: on the
//                                     display the mouse pointer is on. Without it, on a Mac that
//                                     has a display of its own and another one, the window is put
//                                     on that other one
//
// VS Code is started with a profile and an extensions folder of its own, in a temporary folder
// that is removed afterwards, with every other extension disabled: your settings, extensions and
// open windows are not touched. A VS Code window opens while the tests run. What is done in that
// window with the mouse or the keyboard reaches the editors being tested, and can fail a test: on
// a Mac that has a second display the window is put there, out of the way (see `runVSCode`).
//
// Set VSCODE_EXECUTABLE when VS Code is not in its usual place. MARKDOWN_VISUAL_DIST names another
// folder the extension was built into (see scripts/build.mjs): the working copy is then tested
// with that build, and `dist` is neither read nor written.
import * as esbuild from 'esbuild';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { freePort, placeFirstWindow, profileFrames, recordFrames } from './lib/cdp.mjs';
import { Coverage, printReport } from './lib/coverage.mjs';
import { displays, isOn, otherDisplay, placeOn } from './lib/displays.mjs';
import { solidPng } from './lib/png.mjs';
import { unzip } from './lib/zip.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.resolve(root, process.env.MARKDOWN_VISUAL_DIST ?? 'dist');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const useVsix = process.argv.includes('--vsix');
const install = process.argv.includes('--install');
const withCoverage = process.argv.includes('--coverage');
const profileInto = process.argv.find((argument) => argument.startsWith('--profile='))?.slice('--profile='.length);
const trace = process.argv.includes('--trace');
const keep = trace || process.argv.includes('--keep');
const wantedDisplay = process.argv.find((argument) => argument.startsWith('--display='))?.slice('--display='.length) ?? 'other';
if (wantedDisplay !== 'other' && wantedDisplay !== 'pointer') {
  console.error('--display is "other" (a display that is not the one of the computer, when there is one) or "pointer" (the display the mouse pointer is on).');
  process.exit(1);
}
if (useVsix && withCoverage) {
  console.error('Coverage needs the source maps of the development build; it cannot be measured on the package.');
  process.exit(1);
}
if (profileInto !== undefined && (profileInto === '' || withCoverage)) {
  console.error('--profile takes the folder the profiles are written into, and does not go with --coverage: both read the pages through the same port.');
  process.exit(1);
}
if (install && !useVsix) {
  console.error('--install goes with --vsix: it is the package that VS Code installs.');
  process.exit(1);
}
const TIMEOUT_MS = 240_000;

function findVSCode() {
  const candidates = [
    process.env.VSCODE_EXECUTABLE,
    process.platform === 'darwin' && '/Applications/Visual Studio Code.app/Contents/MacOS/Code',
    process.platform === 'darwin' && '/Applications/Visual Studio Code.app/Contents/MacOS/Electron',
    process.platform === 'win32' && path.join(process.env.LOCALAPPDATA ?? '', 'Programs', 'Microsoft VS Code', 'Code.exe'),
    process.platform === 'win32' && path.join(process.env.ProgramFiles ?? '', 'Microsoft VS Code', 'Code.exe'),
    process.platform === 'linux' && '/usr/share/code/code',
    process.platform === 'linux' && '/usr/lib/code/code',
    process.platform === 'linux' && '/opt/visual-studio-code/code',
  ].filter(Boolean);
  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) {
    console.error('VS Code was not found. Set VSCODE_EXECUTABLE to its executable.');
    process.exit(1);
  }
  return found;
}

/** The command line entry of VS Code, run with the application's own runtime. */
function cli(executable, args) {
  const resources =
    process.platform === 'darwin'
      ? path.resolve(path.dirname(executable), '..', 'Resources', 'app')
      : path.join(path.dirname(executable), 'resources', 'app');
  return spawnSync(executable, [path.join(resources, 'out', 'cli.js'), ...args], {
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
    encoding: 'utf8',
  });
}

const PACKAGED = new RegExp(
  '^(?:extension\\.vsixmanifest|\\[Content_Types\\]\\.xml|extension/(?:' +
    'package\\.json|package\\.nls(?:\\.[A-Za-z-]+)?\\.json|README\\.md|CHANGELOG\\.md|LICENSE(?:\\.md|\\.txt)?|' +
    '(?:dist|l10n|media)/[^\\\\]+))$',
);
const REQUIRED = [
  'extension.vsixmanifest',
  '[Content_Types].xml',
  'extension/package.json',
  'extension/dist/extension.js',
  'extension/dist/webview.js',
  'extension/dist/mermaid.js',
  'extension/dist/plantuml/plantuml.js',
  'extension/dist/webview.css',
  // Every translation of the project: the ones of the manifest and the ones of the texts of the code.
  ...fs.readdirSync(root).filter((name) => /^package\.nls(?:\..+)?\.json$/.test(name)).map((name) => `extension/${name}`),
  ...fs.readdirSync(path.join(root, 'l10n')).map((name) => `extension/l10n/${name}`),
];

/**
 * What is wrong with the files of a package: something that should not be in it (sources, source
 * maps, a path of the machine that built it) or something missing. Empty when all is well.
 */
function packageProblems(entries) {
  const problems = [];
  const names = entries.map((entry) => entry.name);
  for (const name of names) {
    if (!PACKAGED.test(name) || name.split('/').includes('..')) problems.push(`a file that does not belong in it: ${name}`);
    else if (name.endsWith('.map')) problems.push(`a source map: ${name}`);
  }
  for (const name of REQUIRED) if (!names.includes(name)) problems.push(`${name} is missing`);
  if (new Set(names).size !== names.length) problems.push('the same file is in it twice');
  const places = new Set(
    [root, fs.realpathSync(root), os.homedir()].flatMap((place) => [place, place.split(path.sep).join('/')]),
  );
  for (const { name, data } of entries) {
    for (const place of places) {
      if (data.includes(place)) problems.push(`${name} mentions a folder of this machine: ${place}`);
    }
  }
  return problems;
}

/** Writes the files of a package into `target`; returns the folder of the extension inside it. */
function unpack(entries, target) {
  for (const { name, data } of entries) {
    const file = path.resolve(target, name);
    if (!file.startsWith(target + path.sep)) throw new Error(`The package has a file that leaves it: ${name}`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, data);
  }
  return path.join(target, 'extension');
}

const executable = findVSCode();
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'mve-'));
const userData = path.join(temp, 'u');
const extensions = path.join(temp, 'x');
const workspace = path.join(temp, 'w');
const report = path.join(temp, 'result.json');
const hostCoverage = path.join(temp, 'host-coverage.json');
let status = 1;

/** The size VS Code gives a new window that shows a folder, on a display that has the room. */
const WINDOW = { width: 1440, height: 900 };

/**
 * Runs VS Code and waits for it to close. Its output is kept for the case nothing is reported.
 *
 * With a display, the window is put on it as soon as it opens. VS Code opens a window that runs
 * tests on the display the mouse pointer is on, and takes another place for it neither from a
 * setting nor from the command line; so it is started with the pipes of the debugging protocol
 * (see scripts/lib/cdp.mjs), and its window is moved through them. Where VS Code is given a
 * debugging port, the one the coverage is read through, the window is moved through that port
 * instead: given both, VS Code opens the pipes only.
 */
function runVSCode(args, env, display = null, port = null) {
  return new Promise((resolve) => {
    const piped = display !== null && port === null;
    const child = piped
      ? spawn(executable, [...args, '--remote-debugging-pipe'], { env, stdio: ['ignore', 'pipe', 'pipe', 'pipe', 'pipe'] })
      : spawn(executable, args, { env, stdio: ['ignore', 'pipe', 'pipe'] });
    if (display) {
      void placeFirstWindow(piped ? { child } : { port }, placeOn(display, WINDOW)).then((where) => {
        console.log(
          where && isOn(display, where)
            ? `The window of the tests is on the display ${display.name}.`
            : `The window of the tests could not be put on the display ${display.name}: it is where VS Code opened it.`,
        );
      });
    }
    let output = '';
    child.stdout.on('data', (chunk) => (output += chunk));
    child.stderr.on('data', (chunk) => (output += chunk));
    const timer = setTimeout(() => child.kill(), TIMEOUT_MS);
    child.on('error', (error) => {
      clearTimeout(timer);
      resolve({ status: null, output: `${output}\n${String(error)}` });
    });
    child.on('exit', (code) => {
      clearTimeout(timer);
      resolve({ status: code, output });
    });
  });
}

try {
  // The suite, bundled next to the other build caches.
  const suite = path.join(root, 'node_modules', '.cache', 'markdown-visual', 'e2e', 'suite.js');
  await esbuild.build({
    absWorkingDir: root,
    entryPoints: ['test/e2e/suite.ts'],
    outfile: suite,
    bundle: true,
    platform: 'node',
    format: 'cjs',
    target: 'node20',
    external: ['vscode'],
    sourcemap: 'inline',
    logLevel: 'warning',
  });

  // A small workspace to work on.
  fs.mkdirSync(path.join(workspace, 'img'), { recursive: true });
  fs.writeFileSync(path.join(workspace, 'img', 'pixel.png'), solidPng(64, 32, [38, 127, 153]));
  fs.writeFileSync(
    path.join(workspace, 'sample.md'),
    [
      '# Sample',
      '',
      'Text with **bold** and a [link](other.md).',
      '',
      '## Items',
      '',
      '- [ ] open',
      '- [x] done',
      '',
      '| Item    | Qty |',
      '|---------|----:|',
      '| Pen     |   2 |',
      '',
      '```mermaid',
      'graph LR',
      '    A --> B',
      '```',
      '',
      '```js',
      'const answer = 42;',
      '```',
      '',
      '![local](img/pixel.png) ![remote](https://example.invalid/x.png)',
      '',
      'End.',
      '',
    ].join('\n'),
  );
  fs.writeFileSync(path.join(workspace, 'crlf.md'), ['# Windows', '', 'first', 'second', ''].join('\r\n'));
  fs.writeFileSync(path.join(workspace, 'other.md'), '# Other\n\nA second document.\n');
  fs.writeFileSync(path.join(workspace, 'reading.md'), '# Reading\n\n- [ ] a task\n');
  fs.writeFileSync(path.join(workspace, 'late.md'), '# Late\n\nThis page starts after its files failed to arrive.\n');
  fs.writeFileSync(path.join(workspace, 'silent.md'), '# Silent\n\nThis page starts after one that never answered.\n');
  fs.writeFileSync(path.join(workspace, 'lost.md'), '# Lost\n\nThis document is opened again after a page that never got its files.\n');
  fs.writeFileSync(
    path.join(workspace, 'ui.md'),
    [
      '# Interface',
      '',
      'Paragraph one.',
      '',
      '| Name | Qty |',
      '| --- | --- |',
      '| a1 | b1 |',
      '| a2 | b2 |',
      '',
      'Paragraph two with a [link](other.md).',
      '',
      '- [ ] task',
      '- item',
      '',
      '```mermaid',
      'graph LR',
      '    A --> B',
      '```',
      '',
      'Last line.',
      '',
    ].join('\n'),
  );

  // Documents that link to each other, with a PlantUML diagram and a video.
  const filler = Array.from({ length: 80 }, (_, index) => `Line ${index + 1} of filler text.`).join('\n\n');
  fs.mkdirSync(path.join(workspace, 'guide'), { recursive: true });
  fs.mkdirSync(path.join(workspace, 'media'), { recursive: true });
  // H.264 in an MP4 file, which is what VS Code plays; it has no decoder for WebM.
  fs.copyFileSync(path.join(root, 'test', 'fixtures', 'clip.mp4'), path.join(workspace, 'media', 'clip.mp4'));
  fs.writeFileSync(path.join(workspace, 'guide', 'setup.md'), `# Setting Up\n\n${filler}\n\n## Second Part\n\nHere.\n\n${filler}\n`);
  fs.writeFileSync(path.join(workspace, 'notes.txt'), 'one\ntwo\nthree\nfour\nfive\n');
  fs.writeFileSync(
    path.join(workspace, 'links.md'),
    [
      '# Links',
      '',
      'To [a section](guide/setup.md#second-part), [this file](links.md#far-away), [a reference][setup],',
      '[nowhere](guide/setup.md#no-such-part) and [a line](notes.txt#L3).',
      '',
      '```plantuml',
      '@startuml',
      'Alice -> Bob: hello',
      '@enduml',
      '```',
      '',
      '<video src="media/clip.mp4" controls title="Clip"></video>',
      '',
      'Diagram here.',
      '',
      'Link here.',
      '',
      'Drop here.',
      '',
      filler,
      '',
      '## Far Away',
      '',
      'The end.',
      '',
      '[setup]: guide/setup.md',
      '',
    ].join('\n'),
  );

  // A document whose only block cannot be drawn: what the editor says about it is read in each language.
  fs.writeFileSync(path.join(workspace, 'language.md'), '# Language\n\n<video src="missing.mp4" controls></video>\n');

  // Documents to paste into, to type in, to go about by headings, and one with words a spelling
  // checker would underline.
  fs.writeFileSync(path.join(workspace, 'paste.md'), '# Paste\n\nPaste here.\n\nThe end.\n');
  fs.writeFileSync(
    path.join(workspace, 'clipboard.md'),
    ['# Clipboard', '', 'Some words to link.', '', 'Here:', '', '```js', 'const code = 1;', '```', '', 'End.', ''].join('\n'),
  );
  fs.writeFileSync(path.join(workspace, 'typing.md'), ['# Typing', '', 'one two one', '', 'alpha', 'beta', 'gamma', '', 'Close:', ''].join('\n'));
  fs.writeFileSync(
    path.join(workspace, 'outline.md'),
    `# Outline\n\n${filler}\n\n## Second Section\n\nText.\n\n${filler}\n\n### Deep Part\n\nThe end.\n`,
  );
  // A document with sections inside sections, far enough apart for the view to be at one of them.
  fs.writeFileSync(
    path.join(workspace, 'structure.md'),
    `# Structure\n\nIntro.\n\n${filler}\n\n## First Part\n\nText.\n\n${filler}\n\n### Detail\n\nText.\n\n${filler}\n\n## Second Part\n\n${filler}\n\nThe end.\n`,
  );
  fs.writeFileSync(path.join(workspace, 'problems.md'), '# Problems\n\nA mispeled word and anuther one.\n\nThe end.\n');
  // A document with a front matter of every kind of value, and one without, to give it one.
  fs.writeFileSync(
    path.join(workspace, 'frontmatter.md'),
    [
      '---',
      'title: Hello world',
      'draft: true',
      'tags: [alpha, beta]',
      'description: >',
      '  A folded text',
      '  on two lines.',
      'meta:',
      '  kind: note',
      '  count: 3',
      'authors:',
      '  - Ana',
      '  - João',
      'ref: &anchor value',
      '---',
      '',
      '# Front matter',
      '',
      'First paragraph.',
      '',
    ].join('\n'),
  );
  fs.writeFileSync(path.join(workspace, 'nofront.md'), '# No front matter\n\nText.\n');
  // Alerts, and footnotes far below the text that refers to them: the first reference is to the
  // note written second, one note is referred to only in a table, one has no reference and one
  // reference has no note.
  fs.writeFileSync(
    path.join(workspace, 'footnotes.md'),
    [
      '# Footnotes',
      '',
      'A first[^b] claim, a second[^a] one and the first[^b] again. Nothing here[^none].',
      '',
      '> [!NOTE]',
      '> Worth knowing.',
      '',
      '> [!caution]',
      '> Mind the step.',
      '',
      '> [!OTHER]',
      '> A plain quotation.',
      '',
      '| Item | Price |',
      '| --- | ---: |',
      '| Pen[^a] | 2 |',
      '| Ink[^c] | 5 |',
      '',
      filler,
      '',
      '[^a]: The note of the second claim.',
      '',
      '[^b]: The note of the first claim,',
      'on two lines.',
      '',
      '[^c]: The note of the ink.',
      '',
      '[^unused]: A note nothing refers to.',
      '',
    ].join('\n'),
  );
  // Notes that hold more than a line: one that goes on with a paragraph and a list written four
  // columns in, one in a nested item of a list (four columns in itself) and one whose text
  // starts below its label.
  fs.writeFileSync(
    path.join(workspace, 'longnotes.md'),
    [
      '# Long Notes',
      '',
      'A claim[^long] and, further down, another[^deep] and a third[^below].',
      '',
      '- An item',
      '  - A nested item[^deep]',
      '',
      '    [^deep]: A note in a nested item.',
      '',
      'Text after the list.',
      '',
      '[^long]: The first paragraph of a long note,',
      'which goes on without being indented.',
      '',
      '    Its second paragraph, with *emphasis*.',
      '',
      '    - a list in the note',
      '',
      '    [^not]: no note is written inside a note.',
      '',
      '[^below]:',
      '    The text starts below the label.',
      '',
      'After the notes.',
      '',
    ].join('\n'),
  );
  // A document long enough for its end not to have been read when it opens: the note its first
  // paragraph refers to is written far below what the editor reads ahead of the view.
  fs.writeFileSync(
    path.join(workspace, 'farnotes.md'),
    [
      '# Far Notes',
      '',
      'A claim[^far] at the top.',
      '',
      Array.from({ length: 6000 }, (_, index) => `Paragraph ${index + 1} of a long text, with enough words in it to take a whole line.`).join('\n\n'),
      '',
      '[^far]: The note at the far end.',
      '',
    ].join('\n'),
  );
  // HTML in the text, on lines of its own and in the cells of a table: elements of the closed
  // list, one that is not on it, a section written closed (with a heading, a paragraph and a
  // table in it) and one written open. The links lead nowhere but to this document.
  fs.writeFileSync(
    path.join(workspace, 'html.md'),
    [
      '# HTML Page',
      '',
      'Press <kbd>Ctrl</kbd>, H<sub>2</sub>O, x<sup>2</sup>, <u>under</u>, <mark>marked</mark> and <small>small</small>.',
      '',
      'First line<br>second line.',
      '',
      'A sized <img src="img/pixel.png" alt="Dot" width="24" height="12"> picture and <a href="#html-page">the top</a>.',
      '',
      'A <span style="color: red">span</span> stays as text.',
      '',
      '<p align="center">Centred <b>bold</b> and <a href="#hidden-part">the hidden part</a>.</p>',
      '',
      '<details>',
      '<summary>More <b>to see</b></summary>',
      '',
      '## Hidden Part',
      '',
      'Hidden paragraph.',
      '',
      '| A | B |',
      '| --- | --- |',
      '| 1 | 2 |',
      '',
      '</details>',
      '',
      '<details open>',
      '<summary>Open section</summary>',
      '<p>Plain <i>HTML</i> inside.</p>',
      '</details>',
      '',
      '| Cell | Value |',
      '| --- | --- |',
      '| <kbd>K</kbd> and H<sub>2</sub>O | a<br>b |',
      '| <span>plain</span> | <a href="#html-page">cell link</a> |',
      '',
      'The end.',
      '',
    ].join('\n'),
  );
  // Tables, lists and text kept as it is written, of HTML: a table with a caption, its three
  // parts, cells that take two columns or two rows and a list written without the tags that end
  // its items; a numbered list that starts at three; one table with an element that is not on
  // the list; and a table of Markdown with lists in its cells. The links lead to this document.
  fs.writeFileSync(
    path.join(workspace, 'html-tables.md'),
    [
      '# HTML Tables',
      '',
      'Before the table.',
      '',
      '<table align="center">',
      '  <caption>Sales in <b>2024</b></caption>',
      '  <thead><tr><th>Item</th><th align="right">Price</th><th>Notes</th></tr></thead>',
      '  <tbody>',
      '    <tr><td rowspan="2">A</td><td align="right">1.00</td><td><ul><li>one<li>two <kbd>Ctrl</kbd></ul></td></tr>',
      '    <tr><td colspan="2" align="center" style="color: red" onclick="window.hacked = true">joined</td></tr>',
      '  </tbody>',
      '  <tfoot><tr><td>Total</td><td align="right">3.50</td><td><a href="#html-tables">the top</a></td></tr></tfoot>',
      '</table>',
      '',
      '<ol start="3">',
      '  <li>three</li>',
      '  <li>four',
      '    <ul><li>inside</li></ul>',
      '  </li>',
      '</ol>',
      '',
      '<pre>',
      'kept  as',
      '',
      '    it <b>is</b>',
      '</pre>',
      '',
      '<table>',
      '<tr><td><span style="color: red">off the list</span></td></tr>',
      '</table>',
      '',
      '| Column | List |',
      '| --- | --- |',
      '| plain | <ul><li>**bold**</li><li>[link](#html-tables)</li></ul> <ul><li>other</li></ul> |',
      '| before <ol start="5"><li>five</li></ol> after | <ul><li>never closed |',
      '',
      'The end.',
      '',
    ].join('\n'),
  );
  // Tables too wide for the text: one of Markdown with sixteen columns of a long word each, where
  // one cell shows the widest word of its column and is written as a link with a long address;
  // the same columns written as HTML; and a table of three columns of short sentences, which fits.
  const wideColumns = Array.from({ length: 16 }, (_, index) => index + 1);
  const longAddress = 'https://example.com/a/long/address/that/the/drawn/cell/does/not/show?first=one&second=two&third=three';
  fs.writeFileSync(
    path.join(workspace, 'wide-tables.md'),
    [
      '# Wide Tables',
      '',
      `| ${wideColumns.map((column) => `Title ${column}`).join(' | ')} |`,
      `| ${wideColumns.map(() => '---').join(' | ')} |`,
      `| ${wideColumns.map((column) => (column === 2 ? `[Incomprehensibilities](${longAddress})` : 'Internationalisation')).join(' | ')} |`,
      `| ${wideColumns.map(() => 'a few plain words').join(' | ')} |`,
      '',
      '<table>',
      `<tr>${wideColumns.map((column) => `<th>Title ${column}</th>`).join('')}</tr>`,
      `<tr>${wideColumns.map(() => '<td>Internationalisation</td>').join('')}</tr>`,
      `<tr>${wideColumns.map(() => '<td>a few plain words</td>').join('')}</tr>`,
      '</table>',
      '',
      '| Step | What to do | What happens |',
      '| --- | --- | --- |',
      '| One | Open the document and look at the table | The words of every cell are whole |',
      '| Two | Make the window narrower | The lines break at the spaces |',
      '',
      'The end.',
      '',
    ].join('\n'),
  );
  // Code nested deeper than the editor keeps a tree for: a block within the limit, one past it and
  // one whose parentheses are never closed, each on one line, with a heading after them.
  const nestedCode = (levels, text) => `${'('.repeat(levels)}"${text}"${')'.repeat(levels)}`;
  fs.writeFileSync(
    path.join(workspace, 'deep-code.md'),
    [
      '# Deep Code',
      '',
      '```js',
      nestedCode(1000, 'shallow'),
      '```',
      '',
      '```js',
      nestedCode(1600, 'deep'),
      '```',
      '',
      '```js',
      '('.repeat(30000),
      '```',
      '',
      '## After',
      '',
      'A paragraph with **bold** in it.',
      '',
    ].join('\n'),
  );
  // Markdown itself nested thousands of levels deep, each time on one line: quotes inside quotes
  // and lists inside lists, then emphasis inside emphasis a few hundred times, between two blocks
  // of code that have colours. Apart, a paragraph whose emphasis is nested deeper than the tree
  // of a document may be.
  fs.writeFileSync(
    path.join(workspace, 'deep-markdown.md'),
    [
      '# Deep Markdown',
      '',
      '```js',
      'const before = "first";',
      '```',
      '',
      `${'>'.repeat(8000)} quoted **bold**`,
      '',
      `${'- '.repeat(4000)}item`,
      '',
      `${'*a '.repeat(300)}x${' a*'.repeat(300)}`,
      '',
      '## After',
      '',
      'A paragraph with *emphasis* in it.',
      '',
      '```js',
      'const after = "last";',
      '```',
      '',
    ].join('\n'),
  );
  fs.writeFileSync(
    path.join(workspace, 'deep-text.md'),
    ['# Deep Text', '', `${'*a '.repeat(2400)}x${' a*'.repeat(2400)}`, '', '## After', '', 'A paragraph with **bold** in it.', ''].join('\n'),
  );
  // A paragraph of twenty thousand marks of emphasis, each inside the one before: what the parser
  // of Markdown paired in a time that grew with the square of their number.
  fs.writeFileSync(
    path.join(workspace, 'deep-marks.md'),
    ['# Deep Marks', '', `${'*a '.repeat(20_000)}x${' a*'.repeat(20_000)}`, '', '## After', '', 'The end.', ''].join('\n'),
  );
  // Blocks inside lists and quotes: a table in a list item, one in a quote, a diagram in an
  // alert, a section in a list item, and a table that starts on the line of a list marker.
  fs.writeFileSync(
    path.join(workspace, 'nested.md'),
    [
      '# Nested',
      '',
      '1. A table in a list item:',
      '',
      '   | Name | Qty |',
      '   |------|----:|',
      '   | Pen  |   2 |',
      '',
      '2. Next item.',
      '',
      '> A quote with a table:',
      '>',
      '> | A | B |',
      '> |---|---|',
      '> | 1 | 2 |',
      '',
      '> [!NOTE]',
      '>',
      '> ```mermaid',
      '> graph LR',
      '>   A --> B',
      '> ```',
      '',
      '- A section in a list item:',
      '',
      '  <details>',
      '  <summary>Inside the item</summary>',
      '',
      '  Hidden in the item.',
      '',
      '  </details>',
      '',
      '- | On | the marker line |',
      '  |----|-----------------|',
      '  | it | stays as text   |',
      '',
      'The end.',
      '',
    ].join('\n'),
  );
  // A table whose rows and columns are moved and put in order: texts, numbers written with a
  // comma for the decimals, an empty cell, and the alignment of each column.
  fs.writeFileSync(
    path.join(workspace, 'sort.md'),
    ['# Sort', '', '| Item | Qty | Note |', '|:-----|----:|------|', '| Pen  |  10 | blue |', '| Ink  |   2 | red  |', '| Pad  | 1,5 |      |', '', 'End.', ''].join('\n'),
  );
  // Headings and no table of contents, for the command that writes one and keeps it up to date.
  fs.writeFileSync(
    path.join(workspace, 'toc.md'),
    ['# Guide', '', 'Intro.', '', '## Install', '', '### On Linux', '', 'Steps.', '', '## Use *it*', '', 'Text.', ''].join('\n'),
  );
  // Formulas: in the text, in a cell of a table and on lines of their own (between "$$", in a
  // "math" block and inside a quote), amounts of money that are none, a macro only the settings
  // may define and a formula with a mistake in it.
  fs.writeFileSync(
    path.join(workspace, 'formulas.md'),
    [
      '# Formulas',
      '',
      'The area is $\\pi r^2$ and $$E = mc^2$$ in the text. It costs $5, not $10.',
      '',
      '$$',
      'a = b',
      '+ c',
      '$$',
      '',
      'A set: $x \\in \\RR$. A mistake: $\\frac{1}{$.',
      '',
      '| Formula | Meaning |',
      '| --- | --- |',
      '| $a^2 + b^2 = c^2$ | Pythagoras |',
      '',
      '```math',
      '\\sum_{k=1}^{n} k',
      '```',
      '',
      '> $$',
      '> q = 1',
      '> $$',
      '',
      'The end.',
      '',
    ].join('\n'),
  );
  // Headings to fold, one inside another, with a table under one of them; links in the text and in
  // a cell, for the menu of a right click; and a last section long enough to be scrolled to.
  fs.writeFileSync(
    path.join(workspace, 'folds.md'),
    [
      '# Folds',
      '',
      'Intro with a [link](other.md) and [a section](#second).',
      '',
      '## First',
      '',
      'First text.',
      '',
      '| A | B |',
      '| --- | --- |',
      '| 1 | [cell link](other.md) |',
      '',
      '### Deeper',
      '',
      'Deep text.',
      '',
      '## Second',
      '',
      'Second text.',
      '',
      Array.from({ length: 40 }, (_, index) => `Line ${index + 1} of the second section.`).join('\n\n'),
      '',
      'The end.',
      '',
    ].join('\n'),
  );
  // Eight words to count: a front matter, code and the address of a link are not text that is read.
  fs.writeFileSync(
    path.join(workspace, 'words.md'),
    [
      '---',
      'title: Not counted',
      '---',
      '',
      '# Words',
      '',
      'One two three four five.',
      '',
      '```js',
      'const notCounted = 1;',
      '```',
      '',
      '- [x] six [seven](other.md)',
      '',
    ].join('\n'),
  );
  // A folder of its own for what is suggested while a link is typed: what it holds is all that is
  // listed, under names no other document of the workspace has (the lists of the other tests are
  // answered by name). And a document outside the workspace, which the editor is told nothing about.
  fs.mkdirSync(path.join(workspace, 'complete', 'guide'), { recursive: true });
  fs.writeFileSync(
    path.join(workspace, 'complete', 'doc.md'),
    ['# Complete', '', 'First paragraph.', '', '## Second Section', '', 'Text.', '', '[^a]: Note A', ''].join('\n'),
  );
  fs.writeFileSync(path.join(workspace, 'complete', 'topics.md'), '# Topics\n\n## Details\n\nText.\n');
  // A quote and a list, each with an empty line of its own at its end, to ask what can be inserted there.
  fs.writeFileSync(path.join(workspace, 'slash.md'), ['# Slash', '', '> A quote.', '> ', '', '- First item', '- ', '', 'End.', ''].join('\n'));
  // A document with two link definitions, to complete the label of a link from, and room for code below them.
  fs.writeFileSync(
    path.join(workspace, 'suggest.md'),
    ['# Suggest', '', 'A paragraph.', '', '[Guide]: other.md', '[The Site]: https://example.com/a', '', 'Code below.', ''].join('\n'),
  );
  fs.writeFileSync(path.join(workspace, 'complete', 'guide', 'set up.md'), '# Setting Up\n\n## Install\n');
  fs.writeFileSync(path.join(workspace, 'complete', 'data (old).csv'), 'a,b\n1,2\n');
  fs.writeFileSync(path.join(workspace, 'complete', '.hidden.md'), '# Hidden\n');
  fs.writeFileSync(path.join(workspace, 'complete', 'pixel.png'), solidPng(8, 8, [38, 127, 153]));
  fs.writeFileSync(path.join(temp, 'outside.md'), '# Outside\n\n## Not To Be Told\n');
  // Two documents no other test opens, to see which editor VS Code gives one and how it compares
  // the two, and a document long enough to be somewhere in: paragraph n is on line 2n, counted
  // from zero.
  fs.writeFileSync(path.join(workspace, 'default.md'), '# Default\n\nOpened the way VS Code opens a file.\n');
  fs.writeFileSync(path.join(workspace, 'compared.md'), '# Default\n\nCompared with the other one.\n');
  fs.writeFileSync(
    path.join(workspace, 'place.md'),
    `# Place\n\n${Array.from({ length: 200 }, (_, index) => `Paragraph ${index + 1} has a few words in it.`).join('\n\n')}\n`,
  );
  // A bit of everything an export to HTML writes in its own way, below a front matter that names
  // the page and says its language.
  fs.writeFileSync(
    path.join(workspace, 'export.md'),
    [
      '---',
      'title: Exported notes',
      'lang: pt-BR',
      '---',
      '',
      '# Export',
      '',
      'A paragraph with **bold**, a [site](https://example.com), a [guide](guide/setup.md), a [section](#the-end) and a note[^n].',
      '',
      '![A picture](img/pixel.png)',
      '',
      '![Missing](img/none.png)',
      '',
      '```mermaid',
      'graph TD; Start-->Finish',
      '```',
      '',
      '```plantuml',
      '@startuml',
      'Alice -> Bob',
      '@enduml',
      '```',
      '',
      'Inline $a^2$ and',
      '',
      '$$',
      'b^2',
      '$$',
      '',
      '- [x] done',
      '',
      '> [!TIP]',
      '> Read this.',
      '',
      '<details>',
      '<summary>More</summary>',
      '',
      'Inside.',
      '',
      '</details>',
      '',
      '<video src="media/clip.mp4" controls></video>',
      '',
      '<script>alert(1)</script>',
      '',
      '```js',
      'const answer = 42; // <b> & more',
      '```',
      '',
      '## The end',
      '',
      '[^n]: The note.',
      '',
    ].join('\n'),
  );
  // A bit of everything a copy as formatted text writes, below a front matter it leaves out.
  fs.writeFileSync(
    path.join(workspace, 'copy.md'),
    [
      '---',
      'title: Copy',
      '---',
      '',
      '# Copy',
      '',
      'A paragraph with **bold**, a [site](https://example.com), a [guide](guide/setup.md) and a [page][p].',
      '',
      '- one',
      '- [x] done',
      '',
      '| Name | Qty |',
      '| --- | --: |',
      '| pen | 2 |',
      '',
      '> [!NOTE]',
      '> Read this.',
      '',
      '```js',
      'const a = 1 < 2;',
      '```',
      '',
      '[p]: https://example.org/page',
      '',
    ].join('\n'),
  );
  // The same for two editors side by side, with paragraph 61 long enough to take many lines of
  // the screen in either of them.
  const manyWords = Array.from({ length: 900 }, (_, index) => `word${index + 1}`).join(' ');
  fs.writeFileSync(
    path.join(workspace, 'follow.md'),
    `# Follow\n\n${Array.from({ length: 200 }, (_, index) => (index === 60 ? manyWords : `Paragraph ${index + 1} has a few words in it.`)).join('\n\n')}\n`,
  );

  // A long document with a bit of everything, to see that size does not slow the editor down.
  const long = [];
  // MVE_E2E_LONG_LINES asks for another size, to see how the times grow with it.
  const longLines = Number(process.env.MVE_E2E_LONG_LINES) || 20_000;
  for (let section = 1; long.length < longLines; section++) {
    long.push(`## Section ${section}`, '');
    long.push(`Paragraph ${section} with **bold**, *italics*, \`code\` and a [link](other.md) to [a reference][ref-${section}].`, '');
    for (let line = 1; line <= 12; line++) {
      long.push(`Line ${line} of section ${section}, long enough to look like a sentence someone wrote on purpose.`, '');
    }
    long.push('- first item', '- second item with `code`', '  - nested item', '- [ ] a task', '');
    if (section % 5 === 0) {
      long.push('| Name | Qty | Note |', '| --- | ---: | --- |', `| item ${section} | ${section} | a cell |`, `| other | ${section * 2} | another |`, '');
    }
    if (section % 7 === 0) long.push('```js', `const section = ${section};`, 'console.log(section);', '```', '');
    if (section % 9 === 0) {
      long.push(`The sum $s_{${section}} = \\sum_{k=1}^{${section}} k$ costs $5 or $10.`, '', '$$', `x_{${section}} = \\frac{${section}}{2}`, '$$', '');
    }
    long.push(`[ref-${section}]: guide/setup.md`, '');
  }
  fs.writeFileSync(path.join(workspace, 'long.md'), `# Long\n\n${long.join('\n')}\n`);

  // Two documents for what a page takes to load: text alone, and the same text with a block of code.
  const loading = Array.from({ length: 40 }, (_, index) => `Paragraph ${index + 1} with **bold**, *italics* and a [link](other.md).\n`);
  fs.writeFileSync(path.join(workspace, 'load-text.md'), `# Loading\n\n${loading.join('\n')}`);
  fs.writeFileSync(path.join(workspace, 'load-code.md'), `# Loading\n\n\`\`\`js\nconst answer = 42;\nconsole.log(answer);\n\`\`\`\n\n${loading.join('\n')}`);

  fs.mkdirSync(path.join(userData, 'User'), { recursive: true });
  fs.writeFileSync(
    path.join(userData, 'User', 'settings.json'),
    JSON.stringify({
      'security.workspace.trust.enabled': false,
      'telemetry.telemetryLevel': 'off',
      'update.mode': 'none',
      'extensions.autoUpdate': false,
      'extensions.autoCheckUpdates': false,
      'workbench.startupEditor': 'none',
      'workbench.enableExperiments': false,
      'window.restoreWindows': 'none',
      'files.autoSave': 'off',
      'git.enabled': false,
    }),
  );

  let extensionPath = root;
  if (useVsix) {
    const vsix = path.join(root, `${manifest.name}-${manifest.version}.vsix`);
    if (!fs.existsSync(vsix)) throw new Error(`${path.basename(vsix)} not found. Run "npm run package" first.`);
    const entries = unzip(fs.readFileSync(vsix));
    const problems = packageProblems(entries);
    if (problems.length > 0) {
      throw new Error(`${path.basename(vsix)} is not as it should be:\n${problems.map((problem) => `  - ${problem}`).join('\n')}`);
    }
    if (install) {
      const installed = path.join(temp, 'installed');
      const result = cli(executable, ['--extensions-dir', installed, '--user-data-dir', userData, '--install-extension', vsix]);
      if (result.status !== 0) {
        const said = result.stderr ?? '';
        const reason = (/^Error: (.+)$/m.exec(said)?.[1] ?? said.trim()).replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
        throw new Error(
          `VS Code did not install the package: ${reason}\n` +
            'Without --install, the files of the package are tested unpacked, which installs nothing.',
        );
      }
      const folder = fs.readdirSync(installed).find((name) => name.startsWith(`${manifest.publisher}.${manifest.name}-`));
      if (!folder) throw new Error('The package was installed but its folder was not found.');
      extensionPath = path.join(installed, folder);
      console.log(`Testing the copy VS Code installed: ${folder}`);
    } else {
      extensionPath = unpack(entries, path.join(temp, 'package'));
      console.log(`Testing the ${entries.length} files of ${path.basename(vsix)}, unpacked`);
    }
  } else if (dist !== path.join(root, 'dist')) {
    // A build made elsewhere: VS Code is given a folder that holds the manifest and its
    // translations, as they are in the working copy, next to that build under the name `dist`.
    extensionPath = path.join(temp, 'staged');
    fs.mkdirSync(extensionPath);
    for (const name of fs.readdirSync(root)) {
      if (/^package(\.nls(\..+)?)?\.json$/.test(name)) fs.copyFileSync(path.join(root, name), path.join(extensionPath, name));
    }
    for (const folder of ['l10n', 'media']) {
      if (fs.existsSync(path.join(root, folder))) fs.symlinkSync(path.join(root, folder), path.join(extensionPath, folder), 'junction');
    }
    fs.symlinkSync(dist, path.join(extensionPath, 'dist'), 'junction');
    console.log(`Testing the working copy with the build in ${dist}`);
  }

  const env = { ...process.env, MVE_E2E_RESULT: report };
  const only = process.argv.find((argument) => argument.startsWith('--only='))?.slice('--only='.length);
  if (only) env.MVE_E2E_ONLY = only;
  else delete env.MVE_E2E_ONLY;
  // Some things are only expected of the package: the tests are told when it is what they run on.
  if (useVsix) env.MVE_E2E_PACKAGE = '1';
  else delete env.MVE_E2E_PACKAGE;
  delete env.ELECTRON_RUN_AS_NODE;
  if (process.argv.includes('--focus')) {
    env.MVE_E2E_FOCUS = '1';
    console.log('Click the VS Code window that opens: the tests start once it has the focus, or after a minute.');
  }
  const args = [
    workspace,
    `--extensionDevelopmentPath=${extensionPath}`,
    `--extensionTestsPath=${suite}`,
    `--user-data-dir=${userData}`,
    `--extensions-dir=${extensions}`,
    '--disable-extensions',
    '--disable-workspace-trust',
    '--disable-updates',
    '--skip-welcome',
    '--skip-release-notes',
    '--new-window',
    // The window of the tests is usually behind others. Pages of a hidden window are slowed down
    // or put on hold, which makes editors take many seconds to start; these keep it running as
    // if it were in front.
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    '--disable-background-timer-throttling',
  ];
  if (trace) args.push('--log', 'trace');

  // What ran, by source file. The extension host reports once, at the end; the editor pages
  // are asked several times a second, because a page is discarded as soon as its tab is hidden.
  const sources = path.join(root, 'src') + path.sep;
  const coverage = new Coverage((file) => file.startsWith(sources));
  const bundle = (name) => () => {
    const file = path.join(dist, name);
    if (!fs.existsSync(`${file}.map`)) return null;
    return { code: fs.readFileSync(file, 'utf8'), map: JSON.parse(fs.readFileSync(`${file}.map`, 'utf8')), mapFile: `${file}.map` };
  };
  let frames;
  let journal = null;
  /** The debugging port VS Code is given, when the coverage is measured. */
  let port = null;
  if (withCoverage) {
    if (!fs.existsSync(path.join(dist, 'extension.js.map'))) {
      throw new Error('Coverage needs the development build. Run "npm run build" first.');
    }
    port = await freePort();
    args.push(`--remote-debugging-port=${port}`);
    env.MVE_E2E_COVERAGE = hostCoverage;
    // Only the bundle of this extension, wherever VS Code says it is served from.
    const served = [path.join(extensionPath, 'dist'), fs.realpathSync(dist)].map(
      (folder) => `${folder.split(path.sep).join('/').replace(/^(?!\/)/, '/')}/`,
    );
    journal = keep ? fs.createWriteStream(path.join(temp, 'recording.log')) : null;
    const note = journal ? (line) => journal.write(`${new Date().toISOString().slice(11, 23)} ${line}\n`) : null;
    frames = recordFrames(
      port,
      (scripts) => {
        for (const script of scripts) {
          let file;
          try {
            file = decodeURIComponent(new URL(script.url).pathname);
          } catch {
            continue;
          }
          const folder = served.find((candidate) => file.startsWith(candidate));
          if (!folder) continue;
          const name = file.slice(folder.length);
          if (note) {
            const ran = script.functions.filter((fn) => fn.ranges[0].count > 0).length;
            if (ran > 0) note(`ran ${name}: ${ran} of ${script.functions.length} functions`);
          }
          coverage.add(name, bundle(name), script.functions);
        }
      },
      { journal: note },
    );
    // Reported below, once VS Code has closed; until then a failure must not stop this script.
    frames.catch(() => undefined);
    // A page is discarded the moment its tab is hidden. The tests say when that is about to
    // happen, so that what the page ran is collected first.
    const checkpoints = http.createServer((_request, response) => {
      Promise.resolve(frames)
        .then((recorder) => recorder.report())
        .catch(() => undefined)
        .then(() => response.end('ok'));
    });
    await new Promise((resolve) => checkpoints.listen(0, '127.0.0.1', resolve));
    checkpoints.unref();
    env.MVE_E2E_CHECKPOINT = `http://127.0.0.1:${checkpoints.address().port}/`;
  }

  // Where the processor time of the pages goes, one file for each stretch that is recorded.
  let profiles = null;
  let profileCount = 0;
  if (profileInto !== undefined) {
    const folder = path.resolve(profileInto);
    fs.mkdirSync(folder, { recursive: true });
    port = await freePort();
    args.push(`--remote-debugging-port=${port}`);
    env.MVE_E2E_PROFILE = '1';
    profiles = profileFrames(port, (title, profile) => {
      profileCount += 1;
      const name = `${String(profileCount).padStart(3, '0')}-${title.replace(/[^\w.-]+/g, '-').slice(0, 60)}.cpuprofile`;
      fs.writeFileSync(path.join(folder, name), JSON.stringify(profile));
    });
    // Reported below, once VS Code has closed; until then a failure must not stop this script.
    profiles.catch(() => undefined);
  }

  // Out of the way of whoever is at the computer, where there is a display for that.
  const run = await runVSCode(args, env, wantedDisplay === 'other' ? otherDisplay(displays()) : null, port);
  if (profiles) {
    try {
      await (await profiles).stop();
      console.log(`${profileCount} profiles of the editor pages were written to ${path.resolve(profileInto)}`);
    } catch (error) {
      console.error(`The editor pages were not profiled: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  let pagesRecorded = true;
  if (frames) {
    try {
      await (await frames).stop();
    } catch (error) {
      pagesRecorded = false;
      console.error(`The editor pages were not recorded: ${error instanceof Error ? error.message : String(error)}`);
    }
    if (journal) await new Promise((resolve) => journal.end(resolve));
  }

  if (fs.existsSync(report)) {
    const result = JSON.parse(fs.readFileSync(report, 'utf8'));
    console.log(`VS Code ${result.version} on ${process.platform} ${process.arch}`);
    for (const name of result.passed) console.log(`  ✔ ${name}`);
    for (const { name, reason } of result.skipped ?? []) console.log(`  - ${name}\n      skipped: ${reason}`);
    for (const failure of result.failed) console.log(`  ✖ ${failure.name}\n${failure.error.replace(/^/gm, '      ')}`);
    for (const note of result.notes ?? []) console.log(`  · ${note}`);
    const skippedCount = (result.skipped ?? []).length;
    console.log(`${result.passed.length} passed, ${result.failed.length} failed${skippedCount > 0 ? `, ${skippedCount} skipped` : ''}`);
    status = result.failed.length === 0 && run.status === 0 ? 0 : 1;
  } else {
    console.error('The tests did not report a result.');
    console.error(run.output.split('\n').slice(-60).join('\n'));
  }

  if (withCoverage) {
    if (fs.existsSync(hostCoverage)) {
      for (const script of JSON.parse(fs.readFileSync(hostCoverage, 'utf8'))) {
        coverage.add('extension.js', bundle('extension.js'), script.functions);
      }
    } else {
      console.error('The extension host did not report what it ran.');
    }
    const rows = coverage.rows();
    if (rows.length > 0) {
      printReport(
        `Coverage of the sources during the integration tests${pagesRecorded ? '' : ' (extension host only)'}`,
        rows,
        root,
      );
    }
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
} finally {
  if (keep) console.log(`Kept for inspection: ${temp}`);
  else fs.rmSync(temp, { recursive: true, force: true, maxRetries: 3 });
}
process.exit(status);
