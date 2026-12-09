import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import { browserArguments, browserCandidates, browserProgram, firstProgram, isPdf, isProgram, PDF_TIMEOUT_MS, printToPdf } from '../src/host/pdf';

const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);
const text = (data: Uint8Array): string => new TextDecoder().decode(data);

describe('where a browser that makes PDFs may be', () => {
  it('is, on macOS, in the applications of the computer and of the user, Chrome first', () => {
    assert.deepEqual(browserCandidates('darwin', {}, '/Users/someone'), [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Users/someone/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Users/someone/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Users/someone/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
      '/Users/someone/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    ]);
    // With no folder of the user known, only the applications of the computer.
    assert.equal(browserCandidates('darwin', {}, '').length, 4);
    assert.equal(browserCandidates('darwin', {}, 'relative/home').length, 4);
  });

  it('is, on Windows, where programs are installed for everyone and for the user', () => {
    const env = { ProgramFiles: 'C:\\Program Files', 'PROGRAMFILES(X86)': 'C:\\Program Files (x86)', LocalAppData: 'C:\\Users\\ana\\AppData\\Local' };
    const found = browserCandidates('win32', env, 'C:\\Users\\ana');
    assert.deepEqual(found.slice(0, 4), [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Users\\ana\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    ]);
    assert.equal(found.length, 12);
    assert.ok(found.includes('C:\\Users\\ana\\AppData\\Local\\BraveSoftware\\Brave-Browser\\Application\\brave.exe'));
    // A folder that is not named in full, or not named at all, is not looked in.
    assert.deepEqual(browserCandidates('win32', { ProgramFiles: 'Program Files', LocalAppData: '' }, ''), []);
    assert.deepEqual(browserCandidates('win32', {}, ''), []);
  });

  it('is, on Linux and the like, a command of the path or of the folders browsers are installed in', () => {
    const found = browserCandidates('linux', { PATH: '/home/ana/bin:/usr/bin::relative/bin:.' }, '/home/ana');
    assert.deepEqual(found.slice(0, 3), ['/home/ana/bin/google-chrome', '/usr/bin/google-chrome', '/usr/local/bin/google-chrome']);
    assert.ok(found.includes('/snap/bin/chromium'));
    assert.ok(found.includes('/usr/bin/microsoft-edge'));
    assert.ok(found.includes('/usr/bin/brave-browser'));
    // Each place once, every one named in full: a folder of the path that is not is left out.
    assert.equal(new Set(found).size, found.length);
    for (const candidate of found) assert.ok(candidate.startsWith('/'), candidate);
    assert.equal(found.some((candidate) => candidate.includes('relative') || candidate.startsWith('./')), false);
    // With no path at all, the folders browsers are installed in.
    assert.ok(browserCandidates('freebsd', {}, '').includes('/usr/local/bin/chromium'));
  });

  it('is the program inside the application, when the user names an application of macOS', () => {
    assert.equal(browserProgram('darwin', '/Applications/Google Chrome.app'), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
    assert.equal(browserProgram('darwin', ' /Applications/Vivaldi.app/ '), '/Applications/Vivaldi.app/Contents/MacOS/Vivaldi');
    assert.equal(browserProgram('darwin', '/opt/chromium/chrome'), '/opt/chromium/chrome');
    // Elsewhere a name that ends that way is the name of a program.
    assert.equal(browserProgram('linux', '/opt/browser.app'), '/opt/browser.app');
    assert.equal(browserProgram('win32', ' C:\\Tools\\chrome.exe '), 'C:\\Tools\\chrome.exe');
  });
});

describe('what the browser is started with', () => {
  const run = { page: path.join(os.tmpdir(), 'work', 'page.html'), pdf: path.join(os.tmpdir(), 'work', 'page.pdf'), profile: path.join(os.tmpdir(), 'work', 'profile') };

  it('is no window, a profile of its own, the PDF to write and, last, the page as an address', () => {
    const args = browserArguments({ ...run, network: false });
    assert.equal(args[0], '--headless');
    assert.equal(args[args.length - 1], pathToFileURL(run.page).href);
    assert.ok(args.includes(`--user-data-dir=${run.profile}`));
    assert.ok(args.includes(`--print-to-pdf=${run.pdf}`));
    // Everything before the page is a flag, and the page is the only thing that is none.
    assert.deepEqual(
      args.filter((arg) => !arg.startsWith('--')),
      [pathToFileURL(run.page).href],
    );
    // The top and the bottom a browser prints would name the file of the page.
    assert.ok(args.includes('--no-pdf-header-footer'));
    // Nothing of the browser's own goes on behind, and it keeps away from the passwords of the system.
    for (const flag of ['--no-first-run', '--disable-extensions', '--disable-sync', '--disable-background-networking', '--disable-component-update', '--use-mock-keychain', '--password-store=basic']) {
      assert.ok(args.includes(flag), flag);
    }
  });

  it('finds no name of the net, unless the page has pictures of the web to fetch', () => {
    assert.ok(browserArguments({ ...run, network: false }).includes('--host-resolver-rules=MAP * ~NOTFOUND'));
    assert.equal(browserArguments({ ...run, network: true }).some((arg) => arg.startsWith('--host-resolver-rules')), false);
  });

  it('never turns off what keeps the browser safe, nor has it listen', () => {
    for (const network of [true, false]) {
      const args = browserArguments({ ...run, network }).join(' ');
      for (const flag of ['--no-sandbox', '--disable-web-security', '--remote-debugging', '--allow-file-access', '--disable-site-isolation', '--user-agent']) {
        assert.equal(args.includes(flag), false, flag);
      }
    }
  });

  it('takes the paths as they are, whatever they are written with', () => {
    const odd = { page: path.join(os.tmpdir(), 'my docs & "notes"', 'página #1.html'), pdf: path.join(os.tmpdir(), 'a b', 'out;rm -rf.pdf'), profile: path.join(os.tmpdir(), '$(x)') };
    const args = browserArguments({ ...odd, network: false });
    assert.ok(args.includes(`--print-to-pdf=${odd.pdf}`));
    assert.ok(args.includes(`--user-data-dir=${odd.profile}`));
    // The page is an address: what an address cannot have as it is, is written by its number.
    const page = args[args.length - 1]!;
    assert.ok(page.startsWith('file:///'));
    assert.equal(/[ "#]/.test(page), false, page);
    assert.equal(decodeURIComponent(new URL(page).pathname).endsWith('página #1.html'), true);
  });
});

describe('what is taken for a PDF', () => {
  it('starts as a PDF does and ends as a whole one does', () => {
    assert.equal(isPdf(bytes('%PDF-1.7\n1 0 obj\nendobj\ntrailer\n%%EOF\n')), true);
    assert.equal(isPdf(bytes('%PDF-1.4\n%%EOF')), true);
    assert.equal(isPdf(bytes(`%PDF-1.4\n${'x'.repeat(5000)}\n%%EOF\r\n\r\n`)), true);
  });

  it('is nothing else, and nothing that was cut short', () => {
    assert.equal(isPdf(bytes('')), false);
    assert.equal(isPdf(bytes('%PDF-')), false);
    assert.equal(isPdf(bytes('<!DOCTYPE html><html>%PDF-1.4 %%EOF</html>')), false);
    assert.equal(isPdf(bytes(' %PDF-1.4\n%%EOF')), false);
    assert.equal(isPdf(bytes('%PDF-1.7\n1 0 obj\nendobj\n')), false);
    // The mark of the end is at the end: one far before it is of another part of the file.
    assert.equal(isPdf(bytes(`%PDF-1.4\n%%EOF\n${'x'.repeat(5000)}`)), false);
  });
});

// The rest runs a program that stands in for the browser: a script of the shell, where there is one.
const posix = process.platform !== 'win32';
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'markdown-visual-test-'));
after(() => fs.rmSync(work, { recursive: true, force: true }));

/** A program that stands in for the browser: it notes what it was started with, and then does `then`. */
function standIn(name: string, then: string): string {
  const file = path.join(work, name);
  const noted = path.join(work, `${name}.args`);
  const script = [
    '#!/bin/sh',
    `printf '%s\\n' "$@" > '${noted}'`,
    'for arg in "$@"; do',
    '  case "$arg" in',
    '    --print-to-pdf=*) pdf="${arg#--print-to-pdf=}" ;;',
    '    --user-data-dir=*) profile="${arg#--user-data-dir=}" ;;',
    '    file://*) page="${arg#file://}" ;;',
    '  esac',
    'done',
    then,
    '',
  ].join('\n');
  fs.writeFileSync(file, script, { mode: 0o755 });
  return file;
}
const notedBy = (program: string): string[] => fs.readFileSync(`${program}.args`, 'utf8').trimEnd().split('\n');
/** What is left in the folder the work is done in. */
const left = (tmp: string): string[] => fs.readdirSync(tmp);
const tmpFor = (name: string): string => {
  const folder = path.join(work, `tmp-${name}`);
  fs.mkdirSync(folder);
  return folder;
};
const WRITES_PDF = `cp "$page" '${path.join(work, 'seen.html')}'\nls -ld "$profile" > '${path.join(work, 'seen.profile')}'\nprintf '%%PDF-1.4\\nmade of %s\\n%%%%EOF\\n' "$(wc -c < "$page" | tr -d ' ')" > "$pdf"`;

describe('a PDF made by a browser', { skip: posix ? false : 'the stand-in for the browser is a script of the shell' }, () => {
  it('is what the browser wrote, of the page it was handed, in a folder that is gone afterwards', async () => {
    const tmp = tmpFor('made');
    const browser = standIn('writes', WRITES_PDF);
    const html = '<!DOCTYPE html><title>T</title><p>Olá &amp; "tudo"</p>';
    const outcome = await printToPdf(browser, html, { network: false, tmp });
    assert.equal(outcome.ok, true, JSON.stringify(outcome));
    assert.equal(text((outcome as { bytes: Uint8Array }).bytes), `%PDF-1.4\nmade of ${Buffer.byteLength(html)}\n%%EOF\n`);
    // The browser was handed the page as it is, and an empty folder for its profile.
    assert.equal(fs.readFileSync(path.join(work, 'seen.html'), 'utf8'), html);
    assert.match(fs.readFileSync(path.join(work, 'seen.profile'), 'utf8'), /^d/);
    // Everything it was handed is in one folder, made for this in the folder of temporary files.
    const args = notedBy(browser);
    const folderOf = (flag: string): string => path.dirname(args.find((arg) => arg.startsWith(flag))!.slice(flag.length));
    const folder = folderOf('--print-to-pdf=');
    assert.equal(path.dirname(folder), tmp);
    assert.match(path.basename(folder), /^markdown-visual-pdf-/);
    assert.equal(folderOf('--user-data-dir='), folder);
    assert.equal(args[args.length - 1], pathToFileURL(path.join(folder, 'page.html')).href);
    assert.ok(args.includes('--host-resolver-rules=MAP * ~NOTFOUND'));
    // And the folder is gone.
    assert.deepEqual(left(tmp), []);
  });

  it('lets the browser reach the net only when told the page has pictures of the web', async () => {
    const tmp = tmpFor('net');
    const browser = standIn('net', WRITES_PDF);
    assert.equal((await printToPdf(browser, '<p>x</p>', { network: true, tmp })).ok, true);
    assert.equal(notedBy(browser).some((arg) => arg.startsWith('--host-resolver-rules')), false);
    assert.deepEqual(left(tmp), []);
  });

  it('is none when the browser writes nothing, or something that is no PDF, and says how it ended', async () => {
    const tmp = tmpFor('none');
    const silent = await printToPdf(standIn('silent', 'echo "could not start" >&2\nexit 3'), '<p>x</p>', { network: false, tmp });
    assert.equal(silent.ok, false);
    assert.equal((silent as { reason: string }).reason, 'failed');
    assert.match((silent as { detail: string }).detail, /ended with 3 and wrote no PDF/);
    assert.match((silent as { detail: string }).detail, /could not start/);
    const other = await printToPdf(standIn('other', 'printf "<html>not a PDF</html>" > "$pdf"'), '<p>x</p>', { network: false, tmp });
    assert.equal(other.ok, false);
    assert.match((other as { detail: string }).detail, /ended with 0 and what it wrote is no PDF/);
    // A PDF that is whole is one, however the browser ended.
    const ended = await printToPdf(standIn('ended', `${WRITES_PDF}\nexit 2`), '<p>x</p>', { network: false, tmp });
    assert.equal(ended.ok, true);
    assert.deepEqual(left(tmp), []);
  });

  it('is none when there is no such program', async () => {
    const tmp = tmpFor('missing');
    const outcome = await printToPdf(path.join(work, 'no-such-browser'), '<p>x</p>', { network: false, tmp });
    assert.equal(outcome.ok, false);
    assert.equal((outcome as { reason: string }).reason, 'failed');
    assert.match((outcome as { detail: string }).detail, /ENOENT/);
    assert.deepEqual(left(tmp), []);
  });

  it('gives up on a browser that takes too long, and leaves nothing behind', async () => {
    const tmp = tmpFor('slow');
    const started = Date.now();
    const outcome = await printToPdf(standIn('slow', `${WRITES_PDF}\nsleep 30`), '<p>x</p>', { network: false, tmp, timeout: 400 });
    assert.equal(outcome.ok, false);
    // What was written before the time ran out is not taken: it may not be whole.
    assert.equal((outcome as { reason: string }).reason, 'timeout');
    assert.ok(Date.now() - started < 10_000, `gave up after ${Date.now() - started} ms`);
    assert.deepEqual(left(tmp), []);
    assert.ok(PDF_TIMEOUT_MS >= 30_000 && PDF_TIMEOUT_MS <= 300_000);
  });

  it('stops the browser when the user gives up', async () => {
    const tmp = tmpFor('cancelled');
    const stop = new AbortController();
    const started = Date.now();
    const pending = printToPdf(standIn('waits', 'sleep 30'), '<p>x</p>', { network: false, tmp, signal: stop.signal });
    setTimeout(() => stop.abort(), 300);
    const outcome = await pending;
    assert.deepEqual(outcome, { ok: false, reason: 'cancelled', detail: 'cancelled' });
    assert.ok(Date.now() - started < 10_000);
    assert.deepEqual(left(tmp), []);
  });

  it('is none, with nothing run, when the work has no folder to be done in', async () => {
    const browser = standIn('unused', WRITES_PDF);
    const outcome = await printToPdf(browser, '<p>x</p>', { network: false, tmp: path.join(work, 'no-such-folder') });
    assert.equal(outcome.ok, false);
    assert.match((outcome as { detail: string }).detail, /no folder for the work/);
    assert.equal(fs.existsSync(`${browser}.args`), false);
  });
});

describe('a program that may be run', { skip: posix ? false : 'the files of the test are scripts of the shell' }, () => {
  it('is a file that is there, named in full, and marked as a program', async () => {
    const program = standIn('program', 'exit 0');
    assert.equal(await isProgram(program), true);
    const plain = path.join(work, 'plain.txt');
    fs.writeFileSync(plain, 'text', { mode: 0o644 });
    assert.equal(await isProgram(plain), false);
    assert.equal(await isProgram(work), false);
    assert.equal(await isProgram(path.join(work, 'nothing')), false);
    assert.equal(await isProgram('program'), false);
    assert.equal(await isProgram(''), false);
  });

  it('is the first of the candidates that is one', async () => {
    const program = standIn('second', 'exit 0');
    assert.equal(await firstProgram([path.join(work, 'nothing'), work, program, standIn('third', 'exit 0')]), program);
    assert.equal(await firstProgram([path.join(work, 'nothing')]), undefined);
    assert.equal(await firstProgram([]), undefined);
  });
});
