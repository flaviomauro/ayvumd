// "Export to PDF": the page an export came to, made into a PDF by a browser that is already on
// the computer (Google Chrome, Microsoft Edge, Chromium or Brave), run for that alone: with no
// window, with a profile of its own that is thrown away, and with nothing to reach.
//
// This is the one place where the extension starts another program. The program is one of a
// short list of browsers, found where they are installed, or the one the user names in their own
// settings (never in the settings of a workspace). It is started by its path, with no shell in
// between; what it is given are the flags written here and files of a folder made for the
// occasion, which is removed afterwards. No dependency on the VS Code API.
import { execFile } from 'node:child_process';
import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';

/** The longest a browser is given to make a PDF. */
export const PDF_TIMEOUT_MS = 90_000;
/** How much of what the browser said is kept, for the log. */
const MAX_OUTPUT = 2000;

/** The browsers that can make a PDF, the preferred one first: the name of the application on macOS. */
const MAC_APPS = ['Google Chrome', 'Microsoft Edge', 'Chromium', 'Brave Browser'];
/** The same, as the path of the program under the folders Windows installs programs in. */
const WINDOWS_PROGRAMS = [
  ['Google', 'Chrome', 'Application', 'chrome.exe'],
  ['Microsoft', 'Edge', 'Application', 'msedge.exe'],
  ['Chromium', 'Application', 'chrome.exe'],
  ['BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'],
];
/** The same, as the names of the commands on Linux and the like, and the folders they are in when not on the path. */
const UNIX_NAMES = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'microsoft-edge-stable', 'brave-browser'];
const UNIX_FOLDERS = ['/usr/bin', '/usr/local/bin', '/bin', '/snap/bin', '/opt/google/chrome', '/opt/microsoft/msedge', '/opt/brave.com/brave'];

/** A variable of the environment, by its name in any case: Windows writes them as it pleases. */
function variable(env: Readonly<Record<string, string | undefined>>, name: string): string {
  const wanted = name.toLowerCase();
  for (const [key, value] of Object.entries(env)) {
    if (key.toLowerCase() === wanted && typeof value === 'string') return value;
  }
  return '';
}

/**
 * Where a browser that can make a PDF may be, on a system: full paths, the preferred browser
 * first. Nothing here looks at the disk; `home` is the folder of the user.
 */
export function browserCandidates(platform: NodeJS.Platform, env: Readonly<Record<string, string | undefined>>, home: string): string[] {
  const found: string[] = [];
  if (platform === 'darwin') {
    const folders = ['/Applications', ...(path.posix.isAbsolute(home) ? [path.posix.join(home, 'Applications')] : [])];
    for (const app of MAC_APPS) for (const folder of folders) found.push(path.posix.join(folder, `${app}.app`, 'Contents', 'MacOS', app));
  } else if (platform === 'win32') {
    const folders = ['ProgramFiles', 'ProgramFiles(x86)', 'LocalAppData'].map((name) => variable(env, name)).filter((folder) => path.win32.isAbsolute(folder));
    for (const program of WINDOWS_PROGRAMS) for (const folder of folders) found.push(path.win32.join(folder, ...program));
  } else {
    // The folders of the path that are named in full: one that is not would depend on where this runs.
    const folders = [...variable(env, 'PATH').split(':'), ...UNIX_FOLDERS].filter((folder) => path.posix.isAbsolute(folder));
    for (const name of UNIX_NAMES) for (const folder of folders) found.push(path.posix.join(folder, name));
  }
  return [...new Set(found)];
}

/**
 * The program of a browser the user named: on macOS an application may be named by its bundle
 * ("/Applications/Google Chrome.app"), and the program is the one inside it.
 */
export function browserProgram(platform: NodeJS.Platform, named: string): string {
  const trimmed = named.trim();
  if (platform !== 'darwin' || !/\.app\/?$/i.test(trimmed)) return trimmed;
  const bundle = trimmed.replace(/\/+$/, '');
  return path.posix.join(bundle, 'Contents', 'MacOS', path.posix.basename(bundle).replace(/\.app$/i, ''));
}

/** True for a file that is there and may be run. */
export async function isProgram(file: string): Promise<boolean> {
  try {
    if (!path.isAbsolute(file) || !(await fs.stat(file)).isFile()) return false;
    await fs.access(file, fs.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

/** The first of these files that is there and may be run. */
export async function firstProgram(candidates: readonly string[]): Promise<string | undefined> {
  for (const candidate of candidates) {
    if (await isProgram(candidate)) return candidate;
  }
  return undefined;
}

/**
 * What the browser is started with: no window, a profile of its own, nothing of its own going on
 * behind (no update, no report, no sign in, no store of passwords of the system) and, unless the
 * page has pictures of the web to fetch (`network`), no name of the net found at all. The page
 * is read from `page`, a file, and the PDF written to `pdf`; `profile` is an empty folder.
 *
 * Scripts are not turned off in the browser: without them it prints nothing. The page has none,
 * and says in its own security policy that none may run.
 */
export function browserArguments(run: { page: string; pdf: string; profile: string; network: boolean }): string[] {
  return [
    '--headless',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-default-apps',
    '--disable-sync',
    '--disable-background-networking',
    '--disable-component-update',
    '--disable-client-side-phishing-detection',
    '--disable-domain-reliability',
    '--disable-breakpad',
    '--disable-features=Translate,MediaRouter,OptimizationHints',
    '--metrics-recording-only',
    '--no-pings',
    '--mute-audio',
    '--hide-scrollbars',
    '--password-store=basic',
    '--use-mock-keychain',
    ...(run.network ? [] : ['--host-resolver-rules=MAP * ~NOTFOUND']),
    `--user-data-dir=${run.profile}`,
    // The top and the bottom a browser prints of its own name the file the page is read from.
    '--no-pdf-header-footer',
    '--print-to-pdf-no-header',
    `--print-to-pdf=${run.pdf}`,
    pathToFileURL(run.page).href,
  ];
}

/** True for bytes that start as a PDF does and end as a whole one does: one cut short is none. */
export function isPdf(bytes: Uint8Array): boolean {
  const start = [0x25, 0x50, 0x44, 0x46, 0x2d]; // "%PDF-"
  const end = [0x25, 0x25, 0x45, 0x4f, 0x46]; // "%%EOF"
  if (bytes.length < start.length + end.length || !start.every((byte, index) => bytes[index] === byte)) return false;
  // The mark of the end is the last thing written, but for a line end or a few.
  for (let at = bytes.length - end.length; at >= Math.max(0, bytes.length - 1024); at--) {
    if (end.every((byte, index) => bytes[at + index] === byte)) return true;
  }
  return false;
}

export type PdfOutcome =
  | { ok: true; bytes: Uint8Array }
  /** `detail` is for the log: how the browser ended and the last of what it said. */
  | { ok: false; reason: 'timeout' | 'cancelled' | 'failed'; detail: string };

interface Run {
  code: number | string | null;
  timedOut: boolean;
  cancelled: boolean;
  output: string;
}

/** Runs a program to its end, by its path and with no shell: how it ended and the last of what it said. */
function run(program: string, args: readonly string[], cwd: string, timeout: number, signal?: AbortSignal): Promise<Run> {
  return new Promise((resolve) => {
    execFile(
      program,
      [...args],
      { cwd, timeout, killSignal: 'SIGKILL', windowsHide: true, maxBuffer: 4 * 1024 * 1024, ...(signal ? { signal } : {}) },
      (error, stdout, stderr) => {
        const output = `${String(stdout)}${String(stderr)}`.trim().slice(-MAX_OUTPUT);
        if (!error) return resolve({ code: 0, timedOut: false, cancelled: false, output });
        const failure = error as NodeJS.ErrnoException & { killed?: boolean };
        const cancelled = failure.name === 'AbortError' || failure.code === 'ABORT_ERR';
        resolve({
          code: failure.code ?? null,
          timedOut: !cancelled && failure.killed === true,
          cancelled,
          output: `${output}${output === '' ? '' : '\n'}${failure.message}`.slice(-MAX_OUTPUT),
        });
      },
    );
  });
}

/**
 * Has a browser make the PDF of a page. The page, the profile of the browser and the PDF are
 * files of a folder made for this in the folder of temporary files (`tmp`, the one of the system
 * when left out), which only the user can read and which is removed at the end, whatever
 * happened: the browser is handed no other place to read from or write to.
 */
export async function printToPdf(
  browser: string,
  html: string,
  options: { network: boolean; timeout?: number; signal?: AbortSignal; tmp?: string },
): Promise<PdfOutcome> {
  let folder: string;
  try {
    folder = await fs.mkdtemp(path.join(options.tmp ?? os.tmpdir(), 'markdown-visual-pdf-'));
  } catch (error) {
    return { ok: false, reason: 'failed', detail: `no folder for the work: ${error instanceof Error ? error.message : String(error)}` };
  }
  try {
    const page = path.join(folder, 'page.html');
    const pdf = path.join(folder, 'page.pdf');
    const profile = path.join(folder, 'profile');
    await fs.mkdir(profile);
    await fs.writeFile(page, html, { encoding: 'utf8', mode: 0o600 });
    const ended = await run(browser, browserArguments({ page, pdf, profile, network: options.network }), folder, options.timeout ?? PDF_TIMEOUT_MS, options.signal);
    if (ended.cancelled) return { ok: false, reason: 'cancelled', detail: 'cancelled' };
    if (ended.timedOut) return { ok: false, reason: 'timeout', detail: ended.output };
    const bytes = await fs.readFile(pdf).catch(() => null);
    if (bytes && isPdf(bytes)) return { ok: true, bytes };
    return { ok: false, reason: 'failed', detail: `the browser ended with ${String(ended.code)} and ${bytes ? 'what it wrote is no PDF' : 'wrote no PDF'}: ${ended.output}` };
  } catch (error) {
    return { ok: false, reason: 'failed', detail: error instanceof Error ? error.message : String(error) };
  } finally {
    // A browser that has just ended may hold its files for a moment more.
    await fs.rm(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => undefined);
  }
}
