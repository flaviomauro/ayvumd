// Integration tests. They run inside a real VS Code (see scripts/e2e.mjs), drive the extension
// through the VS Code API and look inside the editor view through the probes the extension offers
// in test mode only.
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as http from 'node:http';
import * as inspector from 'node:inspector';
import * as os from 'node:os';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as vscode from 'vscode';
import { countWords } from '../../src/shared/words';

const EXTENSION_ID = 'flaviomauro.ayvumd';
const VIEW_TYPE = 'markdownVisual.editor';

interface Snapshot {
  text: string;
  rev: number;
  pending: boolean;
  mode: string;
  editable: boolean;
  /** Whether the page sends files to the extension as bytes; as text otherwise. */
  binary: boolean;
  /** The main cursor or selection, and every one of them as [anchor, head]. */
  anchor: number;
  head: number;
  ranges: [number, number][];
  /** When suggestions come up, how they are taken, and whether a formula is among what "/" offers. */
  suggest: { onType: boolean; acceptOnEnter: boolean; paths: boolean; slash: boolean; math: boolean };
  /** Rows of the front matter drawn as a table of properties. */
  properties: number;
  tables: number;
  tableCells: number;
  diagrams: number;
  diagramErrors: number;
  diagramsPending: number;
  videos: number;
  videoErrors: number;
  /** Formulas drawn, wherever they are. */
  formulas: number;
  /** The lines of the headings that are folded, on screen or not. */
  folded: string[];
  images: boolean[];
  missingImages: number;
  headings: number;
  checkboxes: number;
  links: number;
  codeLines: number;
  /** Number of the first line on screen, counted from 1. */
  topLine: number;
  /** The place at the top of the view, as a text editor beside it is told: a line counted from 0 and how far into it. */
  place: number;
  /** Number of the last line on screen. */
  bottomLine: number;
  dark: boolean;
  /** The message shown at the top of the view, if any. */
  notice: string;
  /** The language the page declares, and the name it gives the document for a screen reader. */
  lang: string;
  label: string;
  violations: number;
  attempt: number;
  /** Milliseconds from the moment the page began to load until it showed the document. */
  shownAfter: number;
}

interface TestApi {
  whenReady(uri: vscode.Uri, index?: number): Promise<void>;
  request(uri: vscode.Uri, op: string, arg?: unknown, index?: number): Promise<unknown>;
  suggest(uri: vscode.Uri, what: 'paths' | 'sections', typed: string): Promise<string[]>;
  answerPicks(labels: readonly string[]): void;
  lastPick(): { placeHolder: string; labels: string[]; indents: number[] } | undefined;
  useClipboard(text?: string): void;
  answerSaves(targets: readonly vscode.Uri[]): void;
  language(): { display: string; hints: string[]; tag: string };
  useLanguage(display?: string, hints?: readonly string[]): Promise<void>;
  failNextLoads(count: number, silently?: boolean): void;
  wordCount(): { text: string; tooltip: string } | undefined;
  /** What the conditions of the menus are told of the visual editor in front. */
  menuContext(): Record<string, string | boolean>;
  /** How wide the rows of the text editor in view of a document were found to be, in characters. */
  rowWidth(uri: vscode.Uri): number | undefined;
  editorCount(uri: vscode.Uri): number;
  attachedCount(uri: vscode.Uri): number;
  reportedCount(uri: vscode.Uri): number;
  revision(uri: vscode.Uri): number;
  idle(uri: vscode.Uri): Promise<void>;
  /** What the view of the structure, in the side bar, shows of the document in front. */
  structure(): { visible: boolean; message: string; items: string[]; selected: string[] };
  /** Has "Export to PDF" run this program in place of a browser, or (null) find no browser; left out, it looks for one. */
  usePdfBrowser(program?: string | null): void;
  /** The browser "Export to PDF" finds on this computer. */
  findPdfBrowser(): Promise<string | undefined>;
  /** Why the last "Export to PDF" came to nothing; undefined when it did not. */
  pdfProblem(): string | undefined;
}

let api: TestApi;
/** Measurements worth telling at the end of the run. */
const notes: string[] = [];

/** Thrown by a test that cannot run in the conditions it finds; it is reported apart from failures. */
class Skip extends Error {}

/**
 * Undo and redo are commands of VS Code, and VS Code sends them to whatever has the keyboard
 * focus. In a window that is not the focused window of the system the focus cannot be moved to
 * the editor, so where they go depends on what was focused before: nothing to assert on.
 */
function needsKeyboardFocus(): void {
  if (!vscode.window.state.focused) {
    throw new Skip('the VS Code window is not the focused window of the system, and undo and shortcuts follow the keyboard focus');
  }
}

const READ_ONLY_SCHEME = 'mve-readonly';

/** A file system that only serves the files it was given, to open a document that cannot be written. */
class ReadOnlyFiles implements vscode.FileSystemProvider {
  private readonly changes = new vscode.EventEmitter<vscode.FileChangeEvent[]>();
  readonly onDidChangeFile = this.changes.event;

  constructor(private readonly files: ReadonlyMap<string, Uint8Array>) {}

  watch(): vscode.Disposable {
    return new vscode.Disposable(() => undefined);
  }

  stat(uri: vscode.Uri): vscode.FileStat {
    const data = this.files.get(uri.path);
    if (data) return { type: vscode.FileType.File, ctime: 0, mtime: 0, size: data.length, permissions: vscode.FilePermission.Readonly };
    if (uri.path === '/') return { type: vscode.FileType.Directory, ctime: 0, mtime: 0, size: 0 };
    throw vscode.FileSystemError.FileNotFound(uri);
  }

  readDirectory(): [string, vscode.FileType][] {
    return [...this.files.keys()].map((path) => [path.slice(1), vscode.FileType.File]);
  }

  readFile(uri: vscode.Uri): Uint8Array {
    const data = this.files.get(uri.path);
    if (!data) throw vscode.FileSystemError.FileNotFound(uri);
    return data;
  }

  createDirectory(): void {
    throw vscode.FileSystemError.NoPermissions();
  }

  writeFile(): void {
    throw vscode.FileSystemError.NoPermissions();
  }

  delete(): void {
    throw vscode.FileSystemError.NoPermissions();
  }

  rename(): void {
    throw vscode.FileSystemError.NoPermissions();
  }
}

const fileUri = (name: string): vscode.Uri => vscode.Uri.joinPath(vscode.workspace.workspaceFolders![0]!.uri, name);
const normalized = (document: vscode.TextDocument): string => document.getText().replace(/\r\n/g, '\n');
const probe = (uri: vscode.Uri, op: string, arg?: unknown, index = 0): Promise<Snapshot> =>
  api.request(uri, op, arg, index) as Promise<Snapshot>;

function documentOf(uri: vscode.Uri): vscode.TextDocument {
  const document = vscode.workspace.textDocuments.find((candidate) => candidate.uri.toString() === uri.toString());
  assert.ok(document, `document not open: ${uri.toString()}`);
  return document;
}

async function until(check: () => boolean | Promise<boolean>, what: string, timeout = 10_000): Promise<void> {
  const deadline = Date.now() + timeout;
  while (!(await check())) {
    if (Date.now() > deadline) throw new Error(`timed out waiting until ${what}`);
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
}

/**
 * Called before a page may be discarded (its tab hidden or closed, the page loaded again). When
 * coverage is being measured, the launcher takes note of what the pages ran so far.
 */
function checkpoint(): Promise<void> {
  const address = process.env.MVE_E2E_CHECKPOINT;
  if (!address) return Promise.resolve();
  return new Promise((resolve) => {
    const request = http.get(address, (response) => {
      response.resume();
      response.on('end', () => resolve());
    });
    request.on('error', () => resolve()); // coverage will be incomplete; the tests go on
    request.setTimeout(10_000, () => request.destroy());
  });
}

async function open(name: string, column = vscode.ViewColumn.One, index = 0): Promise<vscode.Uri> {
  const uri = fileUri(name);
  await checkpoint();
  await vscode.commands.executeCommand('vscode.openWith', uri, VIEW_TYPE, column);
  await api.whenReady(uri, index);
  return uri;
}

interface Described {
  tag: string;
  text: string;
  /** Whether any part of the element is where it can be seen, and not scrolled out of the view. */
  shown: boolean;
  classes: string[];
  data: Record<string, string>;
  title: string;
  align: string;
  disabled: boolean;
  checked: boolean;
  focused: boolean;
}

/** The elements of the view that match a CSS selector. */
const query = (uri: vscode.Uri, selector: string): Promise<Described[]> =>
  api.request(uri, 'query', { selector }) as Promise<Described[]>;
/** Acts on the view as the user would: `click`, `press` (a key) or `input` (typed text). */
const act = (uri: vscode.Uri, op: 'click' | 'press' | 'input', arg: Record<string, unknown>): Promise<unknown> =>
  api.request(uri, op, arg);
/** Types in the document, one character at a time, as the keyboard does. */
const typeKeys = (uri: vscode.Uri, text: string): Promise<Snapshot> => api.request(uri, 'keyboard', { text }) as Promise<Snapshot>;

/** What the page of an editor took to load, in milliseconds from the moment it began to (see the probe `weight`). */
interface Weight {
  /** The files of the page: when each was asked for and when it had arrived. */
  files: { name: string; asked: number; arrived: number }[];
  /** When the script of the page had run. */
  ran: number;
  /** When the page showed the document. */
  shown: number;
}

/** What the page of an editor took to load, said in a line. */
async function weightOf(uri: vscode.Uri): Promise<string> {
  const { files, ran } = (await api.request(uri, 'weight')) as Weight;
  const arrivals = files.map((file) => `${file.name} from ${file.asked} to ${file.arrived} ms`).join(', ');
  return `its script had run after ${ran} ms, and its files were on their way: ${arrivals}`;
}

const cell = (row: number, column: number): string => `.mv-table [data-row="${row}"][data-column="${column}"]`;
const HEADER_ROW = -1;

/** "row,column" of the table cell open for editing, or null. */
async function editingCell(uri: vscode.Uri): Promise<string | null> {
  const [open] = await query(uri, '.mv-cell-editing');
  return open ? `${open.data.row},${open.data.column}` : null;
}

/** Opens the menu of a drawn block (`wrap` is the selector of the block) and chooses the entry with this label. */
async function chooseFromMenu(uri: vscode.Uri, wrap: string, label: string): Promise<void> {
  if ((await query(uri, `${wrap} .mv-menu`)).length === 0) {
    await act(uri, 'click', { selector: `${wrap} .mv-menu-button`, events: ['click'] });
  }
  const items = await query(uri, `${wrap} .mv-menu-item`);
  const index = items.findIndex((item) => item.text === label);
  assert.ok(index >= 0, `the menu has "${label}": ${items.map((item) => item.text).join(', ')}`);
  assert.equal(items[index]!.disabled, false, `"${label}" is enabled`);
  await act(uri, 'click', { selector: `${wrap} .mv-menu-item`, index, events: ['click'] });
}

const chooseFromTableMenu = (uri: vscode.Uri, label: string): Promise<void> => chooseFromMenu(uri, '.mv-table-wrap', label);

/** The front matter drawn as a table of properties: a field of it is the name (0) or the value (1) of a row. */
const FRONT_MATTER = '.mv-frontmatter-wrap';
const PROPERTY_NAME = 0;
const PROPERTY_VALUE = 1;
const property = (row: number, column: number): string => `.mv-properties [data-row="${row}"][data-column="${column}"]`;
const chooseFromFrontMatterMenu = (uri: vscode.Uri, label: string): Promise<void> => chooseFromMenu(uri, FRONT_MATTER, label);

function activeCustomEditor(): vscode.Uri | undefined {
  const input = vscode.window.tabGroups.activeTabGroup.activeTab?.input;
  return input instanceof vscode.TabInputCustom && input.viewType === VIEW_TYPE ? input.uri : undefined;
}

/** Closes every tab that shows this document, in the text editor or in the visual one. */
async function closeTabsOf(uri: vscode.Uri): Promise<void> {
  await checkpoint();
  const tabs = vscode.window.tabGroups.all
    .flatMap((group) => group.tabs)
    .filter(({ input }) => (input instanceof vscode.TabInputText || input instanceof vscode.TabInputCustom) && input.uri.toString() === uri.toString());
  if (tabs.length > 0) await vscode.window.tabGroups.close(tabs);
}

/**
 * False when the editor in front is not being drawn: its window is hidden, minimized or on another
 * desktop. VS Code then gives the page no size, and a test that looks at where things are on it
 * (what is scrolled into view, where a drop lands) waits in vain. True when there is no page to ask.
 */
async function pageIsDrawn(): Promise<boolean> {
  const uri = activeCustomEditor();
  if (!uri || api.attachedCount(uri) === 0) return true;
  try {
    return (await api.request(uri, 'drawn')) === true;
  } catch {
    return true;
  }
}

/** The view shows exactly what the document contains and has nothing left to send. */
async function inSync(uri: vscode.Uri, index = 0): Promise<void> {
  const document = documentOf(uri);
  await until(async () => {
    const snapshot = await probe(uri, 'snapshot', undefined, index);
    return !snapshot.pending && snapshot.text === normalized(document);
  }, `view ${index} equals the document`);
}

/** The first line a text editor shows, once it has `line` in view and has stopped scrolling. */
async function firstShown(editor: vscode.TextEditor, line: number): Promise<number> {
  let first = -1;
  let since = Date.now();
  await until(() => {
    const range = editor.visibleRanges[0];
    const now = range && range.start.line <= line && line <= range.end.line ? range.start.line : -1;
    if (now !== first) {
      first = now;
      since = Date.now();
    }
    return first >= 0 && Date.now() - since >= 300;
  }, `the text editor shows line ${line}`).catch((error: unknown) => {
    throw new Error(`${String(error)} (it shows ${JSON.stringify(editor.visibleRanges.map((range) => [range.start.line, range.end.line]))})`);
  });
  return first;
}

/**
 * What a spelling checker does for a document: each time the document changes it reports the
 * words it does not know, and for one of them it offers others.
 */
function spellingChecker(document: vscode.TextDocument): { check(): void; clear(): void; dispose(): void } {
  const unknown = ['mispeled', 'anuther'];
  const collection = vscode.languages.createDiagnosticCollection('spelling');
  let listening = true;
  const check = (): void => {
    const text = document.getText();
    const found: vscode.Diagnostic[] = [];
    for (const word of unknown) {
      for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + word.length)) {
        const range = new vscode.Range(document.positionAt(at), document.positionAt(at + word.length));
        const diagnostic = new vscode.Diagnostic(range, `"${word}":\n  Unknown word.`, vscode.DiagnosticSeverity.Information);
        diagnostic.source = 'Spelling';
        found.push(diagnostic);
      }
    }
    collection.set(document.uri, found);
  };
  const fixes = vscode.languages.registerCodeActionsProvider(
    { language: 'markdown' },
    {
      provideCodeActions(target, _range, context) {
        return context.diagnostics
          .filter((diagnostic) => diagnostic.source === 'Spelling' && target.getText(diagnostic.range) === 'mispeled')
          .flatMap((diagnostic) =>
            ['misspelled', 'mislabeled'].map((word) => {
              const action = new vscode.CodeAction(`Replace with "${word}"`, vscode.CodeActionKind.QuickFix);
              action.edit = new vscode.WorkspaceEdit();
              action.edit.replace(target.uri, diagnostic.range, word);
              action.diagnostics = [diagnostic];
              return action;
            }),
          );
      },
    },
    { providedCodeActionKinds: [vscode.CodeActionKind.QuickFix] },
  );
  const watcher = vscode.workspace.onDidChangeTextDocument((event) => {
    if (listening && event.document === document) check();
  });
  return {
    check,
    /** The checker has nothing left to say, whatever is written from now on. */
    clear: () => {
      listening = false;
      collection.set(document.uri, []);
    },
    dispose: () => {
      watcher.dispose();
      fixes.dispose();
      collection.dispose();
    },
  };
}

const tests: [string, () => Promise<void>][] = [
  [
    'opens a Markdown file and draws headings, table, diagram, image and code',
    async () => {
      const uri = await open('sample.md');
      const snapshot = await probe(uri, 'settle');
      assert.equal(snapshot.text, normalized(documentOf(uri)));
      assert.equal(snapshot.mode, 'edit');
      assert.equal(snapshot.editable, true);
      assert.ok(snapshot.headings >= 2, `headings: ${snapshot.headings}`);
      assert.equal(snapshot.tables, 1);
      assert.equal(snapshot.tableCells, 4, 'two header cells and two cells in the only row');
      assert.equal(snapshot.diagrams, 1, `diagram drawn (errors: ${snapshot.diagramErrors})`);
      assert.deepEqual(snapshot.images, [true], 'the picture next to the document loads');
      assert.equal(snapshot.missingImages, 1, 'the remote picture is not loaded');
      assert.ok(snapshot.codeLines >= 3);
      assert.equal(snapshot.checkboxes, 2);
      assert.equal(snapshot.violations, 0, 'nothing was blocked by the content security policy');
      assert.ok(snapshot.shownAfter >= 0 && snapshot.shownAfter < 3000, `shown after ${snapshot.shownAfter} ms`);
      notes.push(`the first editor showed its document ${snapshot.shownAfter} ms after its page began to load; ${await weightOf(uri)}`);
    },
  ],
  [
    'typing in the view changes the document as one edit and marks it modified',
    async () => {
      const uri = fileUri('sample.md');
      const document = documentOf(uri);
      const version = document.version;
      await probe(uri, 'type', { text: 'Typed. ', at: 0 });
      await until(() => document.getText().startsWith('Typed. '), 'the typed text is in the document');
      assert.equal(document.version, version + 1);
      assert.equal(document.isDirty, true);
      await inSync(uri);
    },
  ],
  [
    'a change made elsewhere, in several places at once, reaches the view',
    async () => {
      const uri = fileUri('sample.md');
      const document = documentOf(uri);
      const last = document.lineCount - 1;
      const edit = new vscode.WorkspaceEdit();
      edit.insert(uri, new vscode.Position(0, 0), 'ELSEWHERE-1 ');
      edit.replace(uri, new vscode.Range(2, 0, 2, 0), 'ELSEWHERE-2 ');
      edit.insert(uri, new vscode.Position(last, document.lineAt(last).text.length), '\n\nELSEWHERE-3');
      assert.equal(await vscode.workspace.applyEdit(edit), true);
      await inSync(uri);
      assert.ok((await probe(uri, 'snapshot')).text.includes('ELSEWHERE-3'));
    },
  ],
  [
    'typing that crosses a change made elsewhere is kept',
    async () => {
      const uri = fileUri('sample.md');
      const document = documentOf(uri);
      const edit = new vscode.WorkspaceEdit();
      edit.insert(uri, new vscode.Position(document.lineCount - 1, 0), '[host]');
      const typed = probe(uri, 'type', { text: '[view]', at: 0 });
      const applied = vscode.workspace.applyEdit(edit);
      await Promise.all([typed, applied]);
      await until(() => document.getText().includes('[view]') && document.getText().includes('[host]'), 'both changes are in the document');
      await inSync(uri);
    },
  ],
  [
    'undo and redo requested from the view act on the document',
    async () => {
      needsKeyboardFocus();
      const uri = fileUri('sample.md');
      const document = documentOf(uri);
      await probe(uri, 'type', { text: 'UNDO-ME ', at: 0 });
      await until(() => document.getText().startsWith('UNDO-ME '), 'the text is in the document');
      await probe(uri, 'history', { action: 'undo' });
      await until(() => !document.getText().startsWith('UNDO-ME '), 'the text is undone');
      await inSync(uri);
      await probe(uri, 'history', { action: 'redo' });
      await until(() => document.getText().startsWith('UNDO-ME '), 'the text is redone');
      await inSync(uri);
      // The standard command reaches the same history.
      await vscode.commands.executeCommand('undo');
      await until(() => !document.getText().startsWith('UNDO-ME '), 'the standard undo command works too');
      await inSync(uri);
    },
  ],
  [
    'saving includes what was typed a moment before',
    async () => {
      const uri = fileUri('sample.md');
      const document = documentOf(uri);
      await probe(uri, 'type', { text: 'LATE ', at: 0, flush: false });
      assert.equal(await document.save(), true);
      assert.ok(fs.readFileSync(uri.fsPath, 'utf8').startsWith('LATE '), 'the file on disk has the last keystrokes');
      await inSync(uri);
      assert.equal(document.isDirty, false);
    },
  ],
  [
    'editing a table cell changes only that cell',
    async () => {
      const uri = fileUri('sample.md');
      const document = documentOf(uri);
      assert.ok(document.getText().includes('| Pen     |   2 |'));
      assert.equal(await api.request(uri, 'tableCell', { table: 0, row: 0, column: 1, text: '42' }), true);
      await until(() => document.getText().includes('| Pen     |   42 |'), 'the cell is rewritten in place');
      await inSync(uri);
    },
  ],
  [
    'commands of the extension act on the focused visual editor',
    async () => {
      const uri = fileUri('sample.md');
      const document = documentOf(uri);
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => {
        const snapshot = await probe(uri, 'snapshot');
        return snapshot.mode === 'read' && !snapshot.editable;
      }, 'the view is in reading mode');
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'the view is back in editing mode');
      await vscode.commands.executeCommand('markdownVisual.insertTable');
      await until(() => document.getText().includes('| Column 1 | Column 2 |'), 'the new table is in the document');
      await inSync(uri);
    },
  ],
  [
    'two visual editors of the same document follow each other',
    async () => {
      const uri = await open('sample.md', vscode.ViewColumn.Beside, 1);
      assert.equal(api.editorCount(uri), 2);
      await probe(uri, 'type', { text: 'SECOND ', at: 0 }, 1);
      await inSync(uri, 0);
      await inSync(uri, 1);
      assert.ok(documentOf(uri).getText().startsWith('SECOND '));
      await checkpoint();
      await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
    },
  ],
  [
    'a document with CRLF line endings keeps them',
    async () => {
      const uri = await open('crlf.md');
      const document = documentOf(uri);
      assert.equal(document.eol, vscode.EndOfLine.CRLF);
      const before = await probe(uri, 'snapshot');
      assert.equal(before.text.includes('\r'), false);
      assert.equal(before.text, normalized(document));
      await probe(uri, 'type', { text: 'new line\nsecond\n', at: 0 });
      await until(() => document.getText().startsWith('new line\r\nsecond\r\n'), 'the inserted lines use CRLF');
      assert.equal(/(^|[^\r])\n/.test(document.getText()), false, 'no bare line feed anywhere');
      await inSync(uri);
    },
  ],
  [
    'opens from the text editor through the command',
    async () => {
      const uri = fileUri('other.md');
      await vscode.window.showTextDocument(uri);
      await vscode.commands.executeCommand('markdownVisual.openVisualEditor');
      await api.whenReady(uri);
      const snapshot = await probe(uri, 'snapshot');
      assert.equal(snapshot.text, normalized(documentOf(uri)));
    },
  ],
  [
    'every command the manifest offers is registered',
    async () => {
      const manifest = vscode.extensions.getExtension(EXTENSION_ID)!.packageJSON as {
        contributes: { commands: { command: string }[] };
      };
      const registered = new Set(await vscode.commands.getCommands(true));
      const declared = manifest.contributes.commands.map((entry) => entry.command);
      assert.ok(declared.length > 0);
      assert.deepEqual(declared.filter((command) => !registered.has(command)), []);
    },
  ],
  [
    'a link to another document opens it in the visual editor',
    async () => {
      const uri = await open('sample.md');
      const other = fileUri('other.md');
      await checkpoint();
      assert.equal(await api.request(uri, 'clickLink', { index: 0 }), 'other.md');
      await until(() => activeCustomEditor()?.toString() === other.toString(), 'the linked document is the active visual editor');
      await api.whenReady(other);
    },
  ],
  [
    'a view hidden behind another tab is released and catches up when shown again',
    async () => {
      const uri = await open('sample.md');
      await inSync(uri);
      await open('other.md'); // same column: the view of sample.md is no longer visible
      await until(() => api.attachedCount(uri) === 0, 'the hidden view is released');
      const edit = new vscode.WorkspaceEdit();
      edit.insert(uri, new vscode.Position(0, 0), 'WHILE-HIDDEN ');
      assert.equal(await vscode.workspace.applyEdit(edit), true);
      await open('sample.md');
      await inSync(uri);
      assert.ok((await probe(uri, 'snapshot')).text.startsWith('WHILE-HIDDEN '));
    },
  ],
  [
    'the setting for remote pictures changes what the page may load, and only that',
    async () => {
      const uri = await open('other.md');
      const sources = async (directive: string): Promise<string[]> => {
        try {
          const policy = String(await api.request(uri, 'policy'));
          return new RegExp(`(?:^|;)\\s*${directive} ([^;]*)`).exec(policy)?.[1]?.trim().split(/\s+/) ?? [];
        } catch {
          return []; // the page is loading again
        }
      };
      await until(async () => (await sources('img-src')).length > 0, 'the policy of the page can be read');
      assert.equal((await sources('img-src')).includes('https:'), false);
      // The loader of the page, by a value that changes with every load, and the bundle.
      const scripts = await sources('script-src');
      assert.equal(scripts.length, 2, `two sources for scripts: ${scripts.join(' ')}`);
      assert.match(scripts[0]!, /^'nonce-[A-Za-z0-9+/=]{16,}'$/);
      assert.match(scripts[1]!, /^https:\/\/[^\s']+\/dist\/$/);

      const settings = vscode.workspace.getConfiguration('markdownVisual');
      await checkpoint();
      await settings.update('allowRemoteImages', true, vscode.ConfigurationTarget.Global);
      try {
        await until(async () => (await sources('img-src')).includes('https:'), 'the page may load pictures over https');
        const now = await sources('script-src');
        assert.equal(now.length, 2);
        assert.equal(now[1], scripts[1], 'scripts are as restricted as before');
        assert.notEqual(now[0], scripts[0], 'the value for the loader is a new one');
      } finally {
        await checkpoint();
        await settings.update('allowRemoteImages', undefined, vscode.ConfigurationTarget.Global);
      }
      await until(async () => {
        const images = await sources('img-src');
        return images.length > 0 && !images.includes('https:');
      }, 'back to local pictures only');
      await api.whenReady(uri);
    },
  ],
  [
    'a document opens for reading when the setting says so',
    async () => {
      const settings = vscode.workspace.getConfiguration('markdownVisual');
      await settings.update('defaultMode', 'read', vscode.ConfigurationTarget.Global);
      try {
        const uri = await open('reading.md');
        const snapshot = await probe(uri, 'snapshot');
        assert.equal(snapshot.mode, 'read');
        assert.equal(snapshot.editable, false);
        await vscode.commands.executeCommand('markdownVisual.enterEditMode');
        await until(async () => {
          const now = await probe(uri, 'snapshot');
          return now.mode === 'edit' && now.editable;
        }, 'editing is one command away');
      } finally {
        await settings.update('defaultMode', undefined, vscode.ConfigurationTarget.Global);
      }
    },
  ],
  [
    'a table is edited from the keyboard',
    async () => {
      const uri = await open('ui.md');
      const document = documentOf(uri);
      await probe(uri, 'settle');
      assert.equal((await probe(uri, 'snapshot')).tableCells, 6);

      await act(uri, 'click', { selector: cell(0, 0), events: ['mousedown'] });
      assert.equal(await editingCell(uri), '0,0');
      await act(uri, 'input', { text: 'X' });
      assert.equal(document.getText().includes('a1X'), false, 'nothing is written while the cell is open');
      await act(uri, 'press', { key: 'Tab' });
      assert.equal(await editingCell(uri), '0,1', 'Tab goes to the next cell');
      await until(() => document.getText().includes('| a1X | b1 |'), 'leaving the cell writes it, and only it');

      await act(uri, 'press', { key: 'Tab' });
      assert.equal(await editingCell(uri), '1,0', 'from the last cell of a row to the first of the next');
      await act(uri, 'press', { key: 'Tab', shift: true });
      assert.equal(await editingCell(uri), '0,1', 'Shift+Tab goes back');
      await act(uri, 'press', { key: 'ArrowDown' });
      assert.equal(await editingCell(uri), '1,1');
      await act(uri, 'press', { key: 'ArrowUp' });
      assert.equal(await editingCell(uri), '0,1');
      await act(uri, 'press', { key: 'ArrowUp' });
      assert.equal(await editingCell(uri), `${HEADER_ROW},1`, 'the header is a row like the others');
      await act(uri, 'press', { key: 'Enter' });
      await act(uri, 'press', { key: 'Enter' });
      assert.equal(await editingCell(uri), '1,1', 'Enter goes down the column');

      await act(uri, 'press', { key: 'Tab' });
      await until(async () => (await probe(uri, 'snapshot')).tableCells === 8, 'Tab in the last cell adds a row');
      assert.equal(await editingCell(uri), '2,0');
      await act(uri, 'input', { text: 'new' });
      await act(uri, 'press', { key: 'Enter' });
      assert.equal(await editingCell(uri), null, 'Enter in the last row leaves the table');
      await until(() => /\|\s*new\s*\|/.test(document.getText()), 'the new cell is written');

      // The cursor is now on the line below the table.
      await act(uri, 'press', { key: 'ArrowUp', selector: '.cm-content' });
      assert.equal(await editingCell(uri), '2,0', 'Up steps into the last row instead of jumping over the table');
      await act(uri, 'input', { text: 'DISCARDED' });
      await act(uri, 'press', { key: 'Escape' });
      assert.equal(await editingCell(uri), null);
      await inSync(uri);
      assert.equal(document.getText().includes('DISCARDED'), false, 'Escape gives up what was typed');
    },
  ],
  [
    'the menu of a table changes rows, columns and alignment',
    async () => {
      const uri = await open('ui.md');
      const document = documentOf(uri);
      const cells = async (): Promise<number> => (await probe(uri, 'snapshot')).tableCells;
      assert.equal(await cells(), 8, 'three rows of two cells and the header');

      // From the keyboard the focus goes to the entries, and comes back to the cell.
      await act(uri, 'click', { selector: cell(0, 0), events: ['mousedown'] });
      await act(uri, 'press', { key: 'F10', shift: true });
      assert.equal((await query(uri, '.mv-table-wrap .mv-menu-item'))[0]?.focused, true, 'Shift+F10 opens the menu, on its first entry');
      assert.equal(await act(uri, 'press', { key: 'Enter' }), false, 'Enter on an entry is left to the entry');
      assert.equal(await editingCell(uri), '0,0', 'and does not move along the table');
      await act(uri, 'press', { key: 'Escape' });
      assert.equal((await query(uri, '.mv-table-wrap .mv-menu')).length, 0, 'Escape closes the menu');
      assert.equal((await query(uri, '.mv-cell-editing'))[0]?.focused, true, 'and the focus is back in the cell');

      await act(uri, 'click', { selector: cell(0, 0), events: ['mousedown'] });
      await act(uri, 'click', { selector: '.mv-table-wrap .mv-menu-button', events: ['click'] });
      assert.equal((await query(uri, '.mv-table-wrap .mv-menu-item')).length, 16);
      assert.equal((await query(uri, '.mv-table-wrap .mv-menu-separator')).length, 5, 'in groups, with a line between them');
      await chooseFromTableMenu(uri, 'Insert column to the right');
      assert.equal(await cells(), 12);
      assert.equal(await editingCell(uri), '0,1', 'the new column is ready to be filled');
      await chooseFromTableMenu(uri, 'Delete column');
      assert.equal(await cells(), 8);

      await act(uri, 'click', { selector: cell(0, 0), events: ['mousedown'] });
      await chooseFromTableMenu(uri, 'Insert row below');
      assert.equal(await cells(), 10);
      assert.equal(await editingCell(uri), '1,0');
      await chooseFromTableMenu(uri, 'Delete row');
      assert.equal(await cells(), 8);

      await act(uri, 'click', { selector: cell(0, 1), events: ['mousedown'] });
      await chooseFromTableMenu(uri, 'Center column');
      assert.equal((await query(uri, cell(0, 1)))[0]?.align, 'center');
      await until(() => /^\|[^\n]*\|\s*:-+:\s*\|$/m.test(document.getText()), 'the alignment is in the delimiter row');
      await chooseFromTableMenu(uri, 'Center column');
      assert.equal((await query(uri, cell(0, 1)))[0]?.align, '', 'choosing it again removes it');

      // In the header there is no row above to insert before, and the header is neither moved nor
      // deleted; the first column has no column on its left to change places with.
      await act(uri, 'click', { selector: cell(HEADER_ROW, 0), events: ['mousedown'] });
      await act(uri, 'click', { selector: '.mv-table-wrap .mv-menu-button', events: ['click'] });
      const disabled = (await query(uri, '.mv-table-wrap .mv-menu-item')).filter((item) => item.disabled).map((item) => item.text);
      assert.deepEqual(disabled, ['Insert row above', 'Move row up', 'Move row down', 'Move column to the left', 'Delete row']);
      await act(uri, 'press', { key: 'Escape' });
      assert.equal((await query(uri, '.mv-table-wrap .mv-menu')).length, 0, 'Escape closes the menu');

      await chooseFromTableMenu(uri, 'Edit table as text');
      assert.equal((await probe(uri, 'snapshot')).tables, 0, 'the table is shown as Markdown');
      await probe(uri, 'select', { anchor: 0 });
      assert.equal((await probe(uri, 'snapshot')).tables, 1, 'and drawn again when the cursor leaves it');
      await inSync(uri);
    },
  ],
  [
    'the rows and the columns of a table are moved and put in order, the cell open going with them',
    async () => {
      const uri = await open('sort.md');
      const document = documentOf(uri);
      const text = (): string => normalized(document);
      const before = text();
      /** The table as it is written, a row to a line. */
      const table = (): string[] => text().split('\n').slice(2, 7);
      const HEAD = ['| Item | Qty | Note |', '|:-----|----:|------|'];
      const PEN = '| Pen  |  10 | blue |';
      const INK = '| Ink  |   2 | red  |';
      const PAD = '| Pad  | 1,5 |      |';
      const off = async (): Promise<string[]> => {
        await act(uri, 'click', { selector: '.mv-table-wrap .mv-menu-button', events: ['click'] });
        const disabled = (await query(uri, '.mv-table-wrap .mv-menu-item')).filter((item) => item.disabled).map((item) => item.text);
        await act(uri, 'press', { key: 'Escape' });
        return disabled;
      };
      assert.deepEqual(table(), [...HEAD, PEN, INK, PAD]);

      // By a column of numbers: by their value, the comma read as the decimals it writes.
      await act(uri, 'click', { selector: cell(0, 1), events: ['mousedown'] });
      await chooseFromTableMenu(uri, 'Sort rows by this column, ascending');
      await until(() => table().join() === [...HEAD, PAD, INK, PEN].join(), '1,5 comes before 2, and 2 before 10');
      await until(async () => (await editingCell(uri)) === '2,1', 'the cell that was open is open where its row went');
      await chooseFromTableMenu(uri, 'Sort rows by this column, descending');
      await until(() => table().join() === [...HEAD, PEN, INK, PAD].join(), 'and the other way round');
      assert.equal(await editingCell(uri), '0,1');
      await inSync(uri);
      assert.equal(text(), before, 'each line written as it was');
      await chooseFromTableMenu(uri, 'Sort rows by this column, descending');
      assert.equal(await editingCell(uri), '0,1', 'rows already in order are left alone, the cell open');

      // By a column of texts, and by one with an empty cell, which goes last either way.
      await act(uri, 'click', { selector: cell(0, 0), events: ['mousedown'] });
      await chooseFromTableMenu(uri, 'Sort rows by this column, ascending');
      await until(() => table().join() === [...HEAD, INK, PAD, PEN].join(), 'in the order of the alphabet');
      await act(uri, 'click', { selector: cell(HEADER_ROW, 2), events: ['mousedown'] });
      await chooseFromTableMenu(uri, 'Sort rows by this column, descending');
      await until(() => table().join() === [...HEAD, INK, PEN, PAD].join(), 'red, blue, and the row without a note');
      assert.equal(await editingCell(uri), `${HEADER_ROW},2`, 'asked for from the header, which stays where it is');

      // A row moved from the menu, and with the keys that move a line in the text editor.
      await act(uri, 'click', { selector: cell(2, 0), events: ['mousedown'] });
      assert.deepEqual(await off(), ['Move row down', 'Move column to the left'], 'the last row has none below it, the first column none on its left');
      await chooseFromTableMenu(uri, 'Move row up');
      await until(() => table().join() === [...HEAD, INK, PAD, PEN].join(), 'the row changes places with the one above it');
      await until(async () => (await editingCell(uri)) === '1,0', 'and its cell stays open');
      assert.equal(await act(uri, 'press', { key: 'ArrowUp', alt: true }), true, 'Alt+Up is taken by the table');
      await until(() => table().join() === [...HEAD, PAD, INK, PEN].join(), 'and moves the row up');
      await until(async () => (await editingCell(uri)) === '0,0', 'to the top of the table');
      await act(uri, 'press', { key: 'ArrowUp', alt: true });
      assert.equal(await editingCell(uri), '0,0', 'where it stays: the header is not a row to change places with');
      assert.deepEqual(table(), [...HEAD, PAD, INK, PEN]);
      await act(uri, 'press', { key: 'ArrowDown', alt: true });
      await until(() => table().join() === [...HEAD, INK, PAD, PEN].join(), 'Alt+Down moves it down again');
      await until(async () => (await editingCell(uri)) === '1,0', 'the cell with it');

      // A column changes places with its neighbour in every row, its alignment with it.
      await chooseFromTableMenu(uri, 'Move column to the right');
      await until(
        () => table().join() === ['| Qty | Item | Note |', '|----:|:-----|------|', '|   2 | Ink  | red  |', '| 1,5 | Pad  |      |', '|  10 | Pen  | blue |'].join(),
        'the cells go as they are written, the columns still lined up',
      );
      await until(async () => (await editingCell(uri)) === '1,1', 'the cell open goes with its column');
      assert.equal((await query(uri, cell(0, 0)))[0]?.align, 'right', 'the column of numbers is still aligned to the right');
      assert.equal((await query(uri, cell(0, 1)))[0]?.align, 'left');
      await chooseFromTableMenu(uri, 'Move column to the right');
      await until(() => table()[0] === '| Qty | Note | Item |', 'to the last place');
      assert.deepEqual(await off(), ['Move column to the right']);
      await chooseFromTableMenu(uri, 'Move column to the left');
      await until(() => table()[0] === '| Qty | Item | Note |', 'and back');

      // One step of undo for each thing done. Undo is sent by VS Code to what has the keyboard
      // focus, so it is tried only when the window of the tests has the focus of the system.
      await act(uri, 'press', { key: 'Escape' });
      await inSync(uri);
      if (vscode.window.state.focused) {
        await vscode.commands.executeCommand('undo');
        await until(() => table()[0] === '| Qty | Note | Item |', 'undone, the column is where it was a step ago');
      } else {
        notes.push('undoing a move in a table was not tried: the window of the tests did not have the keyboard focus');
      }
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      // Closed without being saved: the next tests do not carry it along.
      await inSync(uri);
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'a diagram opens on a click, follows its code and reports a mistake',
    async () => {
      const uri = await open('ui.md');
      const document = documentOf(uri);
      await probe(uri, 'settle');
      assert.equal((await probe(uri, 'snapshot')).diagrams, 1);
      assert.equal((await query(uri, '.mv-diagram-live')).length, 0);

      await act(uri, 'click', { selector: '.mv-diagram', events: ['mousedown'] });
      await until(async () => (await query(uri, '.mv-diagram-live')).length === 1, 'the code shows, with the drawing below it');
      const at = (await probe(uri, 'snapshot')).text.indexOf('A --> B');
      assert.ok(at > 0);

      await probe(uri, 'replace', { from: at, to: at + 7, text: 'A -->' });
      await until(async () => (await probe(uri, 'snapshot')).diagramErrors === 1, 'the mistake is reported');
      assert.equal((await query(uri, '.mv-diagram-live > .mv-drawing')).length, 1, 'the last drawing that worked stays');

      await probe(uri, 'replace', { from: at, to: at + 5, text: 'A --> C' });
      await until(async () => {
        const snapshot = await probe(uri, 'snapshot');
        return snapshot.diagramErrors === 0 && snapshot.diagrams === 1;
      }, 'the corrected diagram is drawn');

      await probe(uri, 'select', { anchor: 0 });
      await until(async () => (await query(uri, '.mv-diagram-live')).length === 0, 'the code is put away again');
      await inSync(uri);
      assert.ok(document.getText().includes('A --> C'));
      assert.equal((await probe(uri, 'snapshot')).violations, 0);
    },
  ],
  [
    'ticking a task writes it to the document',
    async () => {
      const uri = await open('ui.md');
      const document = documentOf(uri);
      await act(uri, 'click', { selector: '.mv-task input', events: ['click'] });
      await until(() => document.getText().includes('- [x] task'), 'the box is ticked in the document');
      await inSync(uri);
      assert.equal((await query(uri, '.mv-task input'))[0]?.checked, true);
      await act(uri, 'click', { selector: '.mv-task input', events: ['click'] });
      await until(() => document.getText().includes('- [ ] task'), 'and cleared again');
      await inSync(uri);
    },
  ],
  [
    'shortcuts of the editor act on the document, once',
    async () => {
      const uri = await open('ui.md');
      const document = documentOf(uri);
      const word = (await probe(uri, 'snapshot')).text.indexOf('one.');
      await probe(uri, 'select', { anchor: word, head: word + 3 });
      assert.equal(await act(uri, 'press', { key: 'b', mod: true, selector: '.cm-content' }), true, 'the key is taken by the editor');
      await until(() => document.getText().includes('Paragraph **one**.'), 'the selection is bold in the document');
      await inSync(uri);
      assert.equal(document.getText().includes('****'), false, 'and only once');

      const item = (await probe(uri, 'snapshot')).text.indexOf('- item');
      await probe(uri, 'select', { anchor: item + 4 });
      await act(uri, 'press', { key: 'Tab', selector: '.cm-content' });
      await until(() => /^ {2,}- item$/m.test(document.getText()), 'Tab nests the list item');
      await act(uri, 'press', { key: 'Tab', shift: true, selector: '.cm-content' });
      await until(() => /^- item$/m.test(document.getText()), 'Shift+Tab brings it back');
      await inSync(uri);
    },
  ],
  [
    'undo and redo from the keyboard are the ones of VS Code',
    async () => {
      needsKeyboardFocus();
      const uri = await open('ui.md');
      const document = documentOf(uri);
      const word = (await probe(uri, 'snapshot')).text.indexOf('two');
      await probe(uri, 'select', { anchor: word, head: word + 3 });
      await act(uri, 'press', { key: 'i', mod: true, selector: '.cm-content' });
      await until(() => document.getText().includes('Paragraph *two* with'), 'the selection is in italics');
      await inSync(uri);

      assert.equal(await act(uri, 'press', { key: 'z', mod: true, selector: '.cm-content' }), true, 'the key is taken by the editor');
      await until(() => document.getText().includes('Paragraph two with'), 'undone, once');
      await inSync(uri);
      await act(uri, 'press', { key: 'z', mod: true, shift: true, selector: '.cm-content' });
      await until(() => document.getText().includes('Paragraph *two* with'), 'redone');
      await inSync(uri);
    },
  ],
  [
    'undo reaches the document even when another part of VS Code has the keyboard focus',
    async () => {
      needsKeyboardFocus();
      const uri = await open('ui.md');
      const document = documentOf(uri);
      const before = document.getText();
      const marked = (): boolean => document.getText().startsWith('FOCUS-ELSEWHERE ');
      const mark = async (): Promise<void> => {
        await probe(uri, 'type', { text: 'FOCUS-ELSEWHERE ', at: 0 });
        await until(marked, 'the text is in the document');
        await inSync(uri);
      };
      await mark();
      try {
        // The Output panel holds a text editor of its own, which takes an undo for itself. That
        // editor gets the keyboard focus a moment after the command returns, once what it shows
        // is loaded, so the command having returned says nothing. An undo of VS Code is asked for
        // until it stops there and leaves the document as it is: only then is the focus known to
        // be elsewhere. A key pressed sooner may be handled before that focus arrives, and the
        // test passes without having tried anything, or the focus arrives between the two steps
        // the extension takes, and the test fails for no fault of the extension.
        await until(async () => {
          if (!marked()) await mark(); // nothing was in the way, and the undo reached the document
          await vscode.commands.executeCommand('workbench.panel.output.focus');
          await vscode.commands.executeCommand('undo');
          await inSync(uri);
          return marked();
        }, 'an undo of VS Code stops at the Output panel');

        await act(uri, 'press', { key: 'z', mod: true, selector: '.cm-content' });
        await until(() => document.getText() === before, 'the document is undone');
        await inSync(uri);
      } finally {
        await vscode.commands.executeCommand('workbench.action.closePanel');
      }
    },
  ],
  [
    'the search panel opens inside the view',
    async () => {
      const uri = await open('ui.md');
      assert.equal(await act(uri, 'press', { key: 'f', mod: true, selector: '.cm-content' }), true);
      assert.equal((await query(uri, '.cm-search')).length, 1);
      const labels = (await query(uri, '.cm-search button, .cm-search label')).map((item) => item.text.trim());
      for (const label of ['next', 'previous', 'replace', 'match case']) assert.ok(labels.includes(label), `${label} in ${labels.join('|')}`);
      await act(uri, 'press', { key: 'Escape', selector: '.cm-search input' });
      assert.equal((await query(uri, '.cm-search')).length, 0, 'Escape closes it');
    },
  ],
  [
    'in reading mode nothing can be changed and a plain click follows a link',
    async () => {
      const uri = await open('ui.md');
      const document = documentOf(uri);
      const before = document.getText();
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'the view is in reading mode');

      assert.ok((await query(uri, '.mv-task input')).every((box) => box.disabled), 'task boxes are locked');
      assert.equal((await query(uri, '.mv-table-wrap .mv-menu-button')).length, 0, 'the table has no menu');
      await act(uri, 'click', { selector: cell(0, 0), events: ['mousedown'] });
      assert.equal(await editingCell(uri), null, 'a cell does not open');
      await act(uri, 'click', { selector: '.mv-diagram', events: ['mousedown'] });
      assert.equal((await query(uri, '.mv-diagram-live')).length, 0, 'a diagram does not open');
      await act(uri, 'press', { key: 'b', mod: true, selector: '.cm-content' });

      await checkpoint();
      await act(uri, 'click', { selector: '.cm-line [data-href="other.md"]', events: ['click'] });
      await until(() => activeCustomEditor()?.toString() === fileUri('other.md').toString(), 'the linked document opens');
      assert.equal(document.getText(), before, 'the document did not change');

      await open('ui.md');
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'back to editing');
    },
  ],
  [
    'switching tabs while a diagram loads does not hold up the next editor',
    async () => {
      // VS Code keeps the place of every file a closed page was still waiting for, for half a
      // minute, and has a fixed number of places. The editor asks for few files so that they
      // cannot run out; when they did, the next editor stayed blank for thirty seconds.
      const withDiagram = fileUri('sample.md');
      const other = await open('other.md');
      const attempt = (await probe(other, 'snapshot')).attempt;
      const times: number[] = [];
      for (let round = 0; round < 5; round++) {
        await checkpoint();
        await vscode.commands.executeCommand('vscode.openWith', withDiagram, VIEW_TYPE, vscode.ViewColumn.One);
        await api.whenReady(withDiagram); // its page started: the diagram library is on its way
        const started = Date.now();
        await open('other.md'); // and the page is closed under it
        times.push(Date.now() - started);
      }
      assert.ok(Math.max(...times) < 5000, `switching back took ${times.join(', ')} ms`);
      assert.equal((await probe(other, 'snapshot')).attempt, attempt, 'and no page had to be loaded again');
      notes.push(`switching back to an editor while another loaded a diagram took ${times.join(', ')} ms`);
    },
  ],
  [
    'a page whose files do not arrive says so and is loaded again at once',
    async () => {
      // Seen in real use when tabs are switched quickly: the frame is shown and its files answer "not found".
      api.failNextLoads(2);
      const started = Date.now();
      const uri = await open('late.md');
      const snapshot = await probe(uri, 'snapshot');
      assert.equal(snapshot.text, normalized(documentOf(uri)));
      assert.equal(snapshot.attempt, 2, 'the page that works is the third one');
      assert.ok(Date.now() - started < 3500, 'without waiting for the page to be given up as silent');
      // Hidden and shown again, the document that worked is the one that loads.
      await open('other.md');
      await open('late.md');
      assert.equal((await probe(uri, 'snapshot')).attempt, 2);
    },
  ],
  [
    'a page that stays silent is loaded again after a while',
    async () => {
      api.failNextLoads(1, true);
      const started = Date.now();
      const uri = await open('silent.md');
      const snapshot = await probe(uri, 'snapshot');
      assert.equal(snapshot.text, normalized(documentOf(uri)));
      assert.equal(snapshot.attempt, 1, 'the page that works is the second one');
      assert.ok(Date.now() - started >= 3500, 'the first page was given time to start');
    },
  ],
  [
    'a page that never gets its files is given up, and the user is told once',
    async () => {
      // The first page and the three that replace it all fail.
      api.failNextLoads(4);
      const uri = fileUri('lost.md');
      await checkpoint();
      await vscode.commands.executeCommand('vscode.openWith', uri, VIEW_TYPE, vscode.ViewColumn.One);
      await until(() => api.reportedCount(uri) === 1, 'the user is told that the editor did not start', 15_000);
      assert.equal(api.attachedCount(uri), 0);
      // A late report from the same page changes nothing.
      await new Promise((resolve) => setTimeout(resolve, 300));
      assert.equal(api.reportedCount(uri), 1);

      // Closed and opened again, the document is shown: the page that failed left nothing behind.
      await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
      await until(() => api.editorCount(uri) === 0, 'the editor that did not start is closed');
      await open('lost.md');
      assert.equal((await probe(uri, 'snapshot')).text, normalized(documentOf(uri)));
      assert.equal(api.reportedCount(uri), 0);
      await vscode.commands.executeCommand('notifications.clearAll');
    },
  ],
  [
    'a document that cannot be written opens for reading and refuses a change',
    async () => {
      const text = '# Read only\n\nThis text cannot change.\n';
      const registration = vscode.workspace.registerFileSystemProvider(
        READ_ONLY_SCHEME,
        new ReadOnlyFiles(new Map([['/readonly.md', new TextEncoder().encode(text)]])),
        { isCaseSensitive: true, isReadonly: true },
      );
      try {
        const uri = vscode.Uri.from({ scheme: READ_ONLY_SCHEME, path: '/readonly.md' });
        await vscode.commands.executeCommand('vscode.openWith', uri, VIEW_TYPE);
        await api.whenReady(uri);
        const snapshot = await probe(uri, 'snapshot');
        assert.equal(snapshot.text, text);
        assert.equal(snapshot.mode, 'read');
        assert.equal(snapshot.editable, false);

        await vscode.commands.executeCommand('markdownVisual.enterEditMode');
        assert.equal((await probe(uri, 'snapshot')).mode, 'read', 'the command does not unlock it');

        // A view that changed its copy anyway is put back, and the document is untouched.
        await probe(uri, 'type', { text: 'FORCED ', at: 0 });
        await until(async () => (await probe(uri, 'snapshot')).text === text, 'the view shows the document again');
        assert.equal(documentOf(uri).getText(), text);
        assert.equal(documentOf(uri).isDirty, false);
        await checkpoint();
        await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
      } finally {
        registration.dispose();
      }
    },
  ],
  [
    'a PlantUML diagram is drawn as a picture, follows its code and names the line of a mistake',
    async () => {
      const uri = await open('links.md');
      const snapshot = await probe(uri, 'settle');
      assert.equal(snapshot.diagrams, 1, `diagram drawn (errors: ${snapshot.diagramErrors})`);
      const [drawing] = await query(uri, '.mv-plantuml > .mv-drawing');
      assert.equal(drawing?.tag, 'img', 'shown as a picture: nothing inside it is live');

      await act(uri, 'click', { selector: '.mv-plantuml', events: ['mousedown'] });
      await until(async () => (await query(uri, '.mv-diagram-live')).length === 1, 'the code shows, with the drawing below it');
      const at = (await probe(uri, 'snapshot')).text.indexOf('Alice -> Bob: hello');
      assert.ok(at > 0);
      await probe(uri, 'replace', { from: at, to: at + 19, text: 'this is wrong' });
      await until(async () => (await probe(uri, 'snapshot')).diagramErrors === 1, 'the mistake is reported');
      const [message] = await query(uri, '.mv-diagram-live .mv-diagram-message');
      assert.match(message?.text ?? '', /Line 2: /, 'with the line of the block where it is');
      assert.equal((await query(uri, '.mv-diagram-live > .mv-drawing')).length, 1, 'the last drawing that worked stays');

      await probe(uri, 'replace', { from: at, to: at + 13, text: 'Alice -> Bob: again' });
      await until(async () => {
        const now = await probe(uri, 'snapshot');
        return now.diagramErrors === 0 && now.diagrams === 1;
      }, 'the corrected diagram is drawn');
      await probe(uri, 'select', { anchor: 0 });
      await inSync(uri);
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'the engine needed nothing the page forbids');
    },
  ],
  [
    'the diagram command offers PlantUML next to Mermaid and inserts a block that is drawn',
    async () => {
      const uri = fileUri('links.md');
      const document = documentOf(uri);
      await probe(uri, 'select', { anchor: (await probe(uri, 'snapshot')).text.indexOf('Diagram here.') });
      api.answerPicks(['Class diagram · PlantUML']);
      await vscode.commands.executeCommand('markdownVisual.insertDiagram');
      await until(() => document.getText().includes('```plantuml\n@startuml\nclass Animal {'), 'the block is in the document');
      await probe(uri, 'select', { anchor: 0 });
      await probe(uri, 'scroll', { at: 0 });
      await until(async () => {
        const now = await probe(uri, 'settle');
        return now.diagrams === 2 && now.diagramErrors === 0;
      }, 'both PlantUML diagrams are drawn');
      await inSync(uri);
    },
  ],
  [
    'a video of the workspace is shown as a player',
    async () => {
      const uri = await open('links.md');
      await probe(uri, 'scroll', { at: 0 });
      await until(async () => {
        const now = await probe(uri, 'snapshot');
        return now.videos + now.videoErrors === 1;
      }, 'the video is loaded or refused', 15_000);
      const snapshot = await probe(uri, 'snapshot');
      assert.equal(snapshot.videoErrors, 0, 'the video plays here');
      assert.equal((await query(uri, '.mv-video-block > video')).length, 1);
      assert.equal(snapshot.violations, 0);
    },
  ],
  [
    'a link to a section opens the document at that section, in another file or in the same one',
    async () => {
      const setup = fileUri('guide/setup.md');
      const lineOf = (uri: vscode.Uri, heading: string): number => normalized(documentOf(uri)).split('\n').indexOf(heading) + 1;
      /** Follows the link of links.md that leads to `href`, from a view opened anew. */
      const follow = async (href: string): Promise<vscode.Uri> => {
        const uri = await open('links.md');
        // The links are at the top; the view comes back where it was left.
        await probe(uri, 'scroll', { at: 0 });
        const links = await query(uri, '[data-href]');
        const index = links.findIndex((link) => link.data.href === href);
        assert.ok(index >= 0, `links.md has a link to ${href}: ${links.map((link) => link.data.href).join(', ')}`);
        await checkpoint();
        await api.request(uri, 'clickLink', { index });
        return uri;
      };

      await follow('guide/setup.md#second-part');
      await until(() => activeCustomEditor()?.toString() === setup.toString(), 'the linked document opens');
      await api.whenReady(setup);
      const second = lineOf(setup, '## Second Part');
      assert.ok(second > 100, 'the section is far from the top');
      await until(async () => Math.abs((await probe(setup, 'snapshot')).topLine - second) <= 1, 'the section is at the top of the view');

      // A link defined by reference leads to the same document.
      await follow('guide/setup.md');
      await until(() => activeCustomEditor()?.toString() === setup.toString(), 'the reference link opens the document');

      // A section that does not exist: the document opens and says so.
      await follow('guide/setup.md#no-such-part');
      await until(() => activeCustomEditor()?.toString() === setup.toString(), 'the document opens all the same');
      await api.whenReady(setup);
      await until(async () => (await probe(setup, 'snapshot')).notice.includes('no-such-part'), 'the user is told the section was not found');

      // A link to the document itself, by its name, only moves the view.
      // The section is near the end of the document: it is shown, as far up as the view can go.
      const own = await follow('links.md#far-away');
      const far = lineOf(own, '## Far Away');
      await until(async () => {
        const now = await probe(own, 'snapshot');
        return now.topLine > 50 && now.topLine <= far && far <= now.bottomLine;
      }, 'the section of the same document is shown');
      assert.equal(activeCustomEditor()?.toString(), own.toString());

      // A file that is not Markdown opens as text, at the line the link names.
      await follow('notes.txt#L3');
      await until(() => vscode.window.activeTextEditor?.document.uri.toString() === fileUri('notes.txt').toString(), 'the text file opens');
      // VS Code tells of the editor as soon as it has the keyboard focus, and of its cursor a moment later.
      await until(() => vscode.window.activeTextEditor?.selection.active.line === 2, 'with the cursor on the line the link names');
      await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
    },
  ],
  [
    'the link command writes the path to a document and to one of its sections',
    async () => {
      const uri = await open('links.md');
      const document = documentOf(uri);
      const place = async (words: string): Promise<number> => {
        const at = (await probe(uri, 'snapshot')).text.indexOf(words);
        assert.ok(at >= 0, `the document has "${words}"`);
        return at;
      };

      await probe(uri, 'select', { anchor: (await place('Link here.')) + 10 });
      api.answerPicks(['setup.md · guide', 'Second Part']);
      await vscode.commands.executeCommand('markdownVisual.insertDocumentLink');
      await until(() => document.getText().includes('Link here.[Second Part](guide/setup.md#second-part)'), 'the link to the section is written');

      // Selected words become the text of the link.
      const at = await place('Link here.');
      await probe(uri, 'select', { anchor: at, head: at + 4 });
      api.answerPicks(['other.md', 'The whole document']);
      await vscode.commands.executeCommand('markdownVisual.insertDocumentLink');
      await until(() => document.getText().includes('[Link](other.md) here.'), 'the selection is the text of the link');

      // A section of the document itself.
      await probe(uri, 'select', { anchor: await place('To [a section]') });
      api.answerPicks(['links.md · this document', 'Far Away']);
      await vscode.commands.executeCommand('markdownVisual.insertDocumentLink');
      await until(() => document.getText().includes('[Far Away](#far-away)To [a section]'), 'a section of the same document needs no path');
      await inSync(uri);

      // From a document in a folder, the path goes up.
      const setup = await open('guide/setup.md');
      await probe(setup, 'select', { anchor: normalized(documentOf(setup)).indexOf('Here.') + 5 });
      api.answerPicks(['links.md', 'Far Away']);
      await vscode.commands.executeCommand('markdownVisual.insertDocumentLink');
      await until(() => documentOf(setup).getText().includes('Here.[Far Away](../links.md#far-away)'), 'the path leads out of the folder');
      await inSync(setup);
      api.answerPicks([]);
    },
  ],
  [
    'files of the workspace and web addresses dropped on the editor become images, links and a player',
    async () => {
      const uri = await open('links.md');
      const document = documentOf(uri);
      const folder = vscode.workspace.workspaceFolders![0]!.uri.fsPath;
      const files = (): string[] => (fs.readdirSync(folder, { recursive: true }) as string[]).sort();
      const before = files();
      const place = async (): Promise<number> => {
        const at = (await probe(uri, 'snapshot')).text.indexOf('Drop here.');
        assert.ok(at >= 0, 'the document has the place to drop on');
        return at;
      };
      const drop = async (data: Record<string, string>, outside = 0): Promise<unknown> =>
        api.request(uri, 'drop', { at: await place(), data, files: outside });
      /** The line of the document that has the place to drop on, once the view and the document agree. */
      const line = async (): Promise<string> => {
        await inSync(uri);
        return document.getText().split('\n').find((text) => text.includes('Drop here.')) ?? '';
      };

      // As the Explorer of VS Code describes what is dragged from it.
      const dragged = [fileUri('img/pixel.png'), fileUri('guide/setup.md'), fileUri('media/clip.mp4')].map((file) => file.toString());
      assert.equal(await drop({ 'application/vnd.code.uri-list': dragged.join('\r\n'), 'text/uri-list': dragged[0]! }), true);
      await until(() => document.getText().includes('<video src="media/clip.mp4" controls title="clip"></video>'), 'what was dropped is written');
      assert.equal(await line(), '![pixel](img/pixel.png) [Setting Up](guide/setup.md) Drop here.', 'the picture and the link are where they were dropped');
      assert.ok(document.getText().includes('Drop here.\n\n<video src="media/clip.mp4" controls title="clip"></video>\n\n'), 'the video is on lines of its own, below');
      await probe(uri, 'select', { anchor: 0 });
      await probe(uri, 'scroll', { at: 0 });
      await until(async () => {
        const now = await probe(uri, 'settle');
        return now.videos === 2 && now.images.length === 1 && now.images[0] === true;
      }, 'the picture and both players are shown', 15_000);

      // As a browser describes a link dragged from a page.
      assert.equal(
        await drop({
          'text/uri-list': 'https://example.com/docs#install',
          'text/plain': 'https://example.com/docs#install',
          'text/html': '<a href="https://example.com/docs#install">Example Docs</a>',
        }),
        true,
      );
      await until(() => document.getText().includes('Example Docs'), 'the link is written');
      assert.equal(
        await line(),
        '![pixel](img/pixel.png) [Setting Up](guide/setup.md) [Example Docs (#install)](https://example.com/docs#install) Drop here.',
        'the link shows the title that came with it, and the section',
      );
      assert.equal(await drop({ 'text/uri-list': 'https://example.org/page' }), true);
      await until(() => document.getText().includes('example.org/page'), 'the address is written');
      assert.ok((await line()).endsWith(' <https://example.org/page> Drop here.'), 'without a title the address is shown');

      // What cannot be linked is refused, and plain text is not taken at all.
      const text = document.getText();
      assert.equal(await drop({}, 2), true, 'files from outside VS Code are taken, to be refused with an explanation');
      assert.equal(await drop({ 'text/uri-list': vscode.Uri.file('/somewhere/else/picture.png').toString() }), true);
      assert.equal(await drop({ 'text/uri-list': 'javascript:alert(1)' }), true);
      assert.equal(await drop({ 'text/plain': 'only words' }), false, 'plain text is left to the editor');
      await new Promise((resolve) => setTimeout(resolve, 500));
      await inSync(uri);
      assert.equal(document.getText(), text, 'nothing is written for what cannot be linked');
      await vscode.commands.executeCommand('notifications.clearAll');

      // Reading mode takes no drop.
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'the view is in reading mode');
      assert.equal(await drop({ 'text/uri-list': 'https://example.org/page' }), false);
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'the view is back in editing mode');

      assert.deepEqual(files(), before, 'nothing was copied into the workspace or written next to the document');
      assert.equal((await probe(uri, 'snapshot')).violations, 0);
    },
  ],
  [
    'pictures, videos and sound pasted into the editor are saved where the settings of VS Code say',
    async () => {
      const uri = await open('paste.md');
      const document = documentOf(uri);
      const folder = vscode.workspace.workspaceFolders![0]!.uri.fsPath;
      const saved = (name: string): number[] | null => {
        const file = path.join(folder, name);
        return fs.existsSync(file) ? [...fs.readFileSync(file)] : null;
      };
      const png = saved('img/pixel.png')!;
      const clip = saved('media/clip.mp4')!;
      const picture = { name: 'image.png', type: 'image/png', bytes: png };
      const markdown = vscode.workspace.getConfiguration('markdown');
      const user = vscode.ConfigurationTarget.Global;
      /** Pastes at the start of the line that says where. */
      const paste = async (clipboard: { data?: Record<string, string>; files?: { name: string; type: string; bytes: number[] }[] }): Promise<unknown> => {
        const at = (await probe(uri, 'snapshot')).text.indexOf('Paste here.');
        assert.ok(at >= 0, 'the document has the place to paste at');
        await probe(uri, 'select', { anchor: at });
        return api.request(uri, 'paste', clipboard);
      };
      const written = (text: string): Promise<void> => until(() => document.getText().includes(text), `"${text}" is written`);
      /** Nothing is written and nothing saved for a paste that is refused. */
      const unchanged = async (file: string, why: string): Promise<void> => {
        const before = document.getText();
        await new Promise((resolve) => setTimeout(resolve, 500));
        await inSync(uri);
        assert.equal(document.getText(), before, why);
        assert.equal(saved(file), null, why);
      };

      // A picture that came alone, as a screenshot does: saved next to the document and shown.
      assert.equal(await paste({ files: [picture] }), true, 'the paste is taken by the editor');
      await written('![image](image.png) Paste here.');
      assert.deepEqual(saved('image.png'), png, 'the picture is next to the document, byte for byte');
      await probe(uri, 'select', { anchor: 0 });
      await until(async () => (await probe(uri, 'settle')).images.some((loaded) => loaded), 'and it is shown in the editor');

      // How the file travelled. VS Code carries bytes for an installed extension; run from a folder
      // whose build is behind a link, the extension is sent text instead, and the page knows it.
      const bytes = (await probe(uri, 'snapshot')).binary;
      notes.push(`pasted files went from the page to the extension as ${bytes ? 'bytes' : 'text (base64)'}`);
      if (process.env.MVE_E2E_PACKAGE) assert.equal(bytes, true, 'the packaged extension is sent bytes as bytes');

      // A file of that name is there now: the next one gets a number.
      await paste({ files: [picture] });
      await written('![image-1](image-1.png) Paste here.');
      assert.deepEqual(saved('image-1.png'), png);

      // Files copied in a file manager come with their names as text. A video becomes a player,
      // sound a link, and what is neither is not saved.
      await paste({
        data: { 'text/plain': 'movie.mp4\nvoice.mp3\nnotes.pdf' },
        files: [
          { name: 'movie.mp4', type: 'video/mp4', bytes: clip },
          { name: 'voice.mp3', type: 'audio/mpeg', bytes: [73, 68, 51] },
          { name: 'notes.pdf', type: 'application/pdf', bytes: [37, 80, 68, 70] },
        ],
      });
      await written('<video src="movie.mp4" controls title="movie"></video>');
      await written('[voice.mp3](voice.mp3) Paste here.');
      assert.deepEqual(saved('movie.mp4'), clip);
      assert.deepEqual(saved('voice.mp3'), [73, 68, 51]);
      assert.equal(saved('notes.pdf'), null, 'what is not a picture, a video or sound is not saved');
      await vscode.commands.executeCommand('notifications.clearAll');

      try {
        // The folder VS Code is told to keep pasted files in, named after the document.
        await markdown.update('copyFiles.destination', { '**/*.md': 'assets/${documentBaseName}/' }, user);
        await paste({ files: [picture] });
        await written('![image](assets/paste/image.png) Paste here.');
        assert.deepEqual(saved('assets/paste/image.png'), png);

        // Told to replace a file of the same name instead of numbering the new one.
        const other = [...png].reverse();
        await markdown.update('copyFiles.overwriteBehavior', 'overwrite', user);
        await paste({ files: [{ ...picture, bytes: other }] });
        await until(() => document.getText().split('![image](assets/paste/image.png)').length === 3, 'the second picture is written');
        assert.deepEqual(saved('assets/paste/image.png'), other, 'the file of that name was replaced');
        assert.equal(saved('assets/paste/image-1.png'), null);
        await markdown.update('copyFiles.overwriteBehavior', undefined, user);
        await markdown.update('copyFiles.destination', undefined, user);

        // Told not to copy pasted files: nothing is saved, nothing written.
        await markdown.update('editor.filePaste.copyIntoWorkspace', 'never', user);
        await paste({ files: [{ ...picture, name: 'not-copied.png' }] });
        await unchanged('not-copied.png', 'with "copyIntoWorkspace" set to "never" nothing is saved');
        await markdown.update('editor.filePaste.copyIntoWorkspace', undefined, user);

        // Told that files are not pasted at all.
        await markdown.update('editor.filePaste.enabled', 'never', user);
        await paste({ files: [{ ...picture, name: 'not-pasted.png' }] });
        await unchanged('not-pasted.png', 'with file paste set to "never" nothing is saved');
      } finally {
        for (const setting of ['copyFiles.destination', 'copyFiles.overwriteBehavior', 'editor.filePaste.copyIntoWorkspace', 'editor.filePaste.enabled']) {
          await markdown.update(setting, undefined, user);
        }
        await vscode.commands.executeCommand('notifications.clearAll');
      }

      // Reading mode takes no paste.
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'the view is in reading mode');
      await paste({ files: [{ ...picture, name: 'while-reading.png' }] });
      await unchanged('while-reading.png', 'nothing is pasted while reading');
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'the view is back in editing mode');

      // And with everything as it was, files are pasted again.
      await paste({ files: [{ ...picture, name: 'again.png' }] });
      await written('![again](again.png) Paste here.');
      assert.equal((await probe(uri, 'snapshot')).violations, 0);
    },
  ],
  [
    'a pasted web address becomes a link around the selection and formatted text becomes Markdown',
    async () => {
      const uri = await open('clipboard.md');
      const document = documentOf(uri);
      const user = vscode.ConfigurationTarget.Global;
      /** Selects `length` characters of the first place the document has this text; none puts the cursor after it. */
      const select = async (text: string, length?: number): Promise<void> => {
        const at = (await probe(uri, 'snapshot')).text.indexOf(text);
        assert.ok(at >= 0, `the document has "${text}"`);
        await probe(uri, 'select', length === undefined ? { anchor: at + text.length } : { anchor: at, head: at + length });
      };
      const paste = (data: Record<string, string>): Promise<unknown> => api.request(uri, 'paste', { data });
      const written = (text: string, what: string): Promise<void> => until(() => document.getText().includes(text), what);
      const address = 'https://example.com/docs';

      // Over selected text an address becomes a link; at a cursor it is pasted as it is.
      await select('words', 5);
      assert.equal(await paste({ 'text/plain': address }), true);
      await written(`Some [words](${address}) to link.`, 'the selected text is a link to the address');
      await select('Here:');
      await paste({ 'text/plain': address });
      await written(`Here:${address}\n`, 'at a cursor the address is pasted as text');

      // VS Code told not to make links of pasted addresses.
      const markdown = vscode.workspace.getConfiguration('markdown');
      await markdown.update('editor.pasteUrlAsFormattedLink.enabled', 'never', user);
      try {
        await select('link.', 4);
        await paste({ 'text/plain': 'https://example.org/x' });
        await written('to https://example.org/x.', 'with the setting off the address takes the place of the selection');
      } finally {
        await markdown.update('editor.pasteUrlAsFormattedLink.enabled', undefined, user);
      }

      // Formatted text, as a page or a spreadsheet puts it on the clipboard, with things in it
      // that must neither run nor be fetched.
      const html =
        '<meta charset="utf-8"><h2>Copied <i>title</i></h2>' +
        '<p style="color:red">Some <b>bold</b>, <span style="font-weight:700">heavy</span> and <a href="https://example.com/a" onclick="alert(1)">a link</a>.</p>' +
        '<script>document.body.dataset.attempt = "999"</script><img src="https://example.invalid/pixel.gif" width="1" height="1" onerror="alert(2)">' +
        '<table><tr><th>Name</th><th>Qty</th></tr><tr><td>Pen</td><td>2</td></tr></table>';
      await select('End.');
      await paste({ 'text/plain': 'Copied title\nSome bold, heavy and a link.\nName\tQty\nPen\t2', 'text/html': html });
      await written(
        'End.\n\n## Copied *title*\n\nSome **bold**, **heavy** and [a link](https://example.com/a).\n\n| Name | Qty |\n| --- | --- |\n| Pen | 2 |',
        'the formatting is kept as Markdown, set apart from the paragraph it was pasted after',
      );
      await probe(uri, 'select', { anchor: 0 });
      await until(async () => (await probe(uri, 'snapshot')).tables === 1, 'and the table is drawn as one');
      assert.equal((await probe(uri, 'snapshot')).attempt, 0, 'nothing of what was pasted ran in the page');

      // Inside a block of code the same kind of clipboard is only its text.
      await select('const code = 1;');
      await paste({ 'text/plain': ' // bold', 'text/html': '<b> // bold</b>' });
      await written('const code = 1; // bold\n```', 'in code only the text is pasted');

      // So is code copied from an editor of VS Code, which says so on the clipboard.
      await select('# Clipboard');
      await paste({ 'text/plain': ' x', 'text/html': '<div><b> x</b></div>', 'vscode-editor-data': '{"mode":"markdown"}' });
      await until(() => document.getText().startsWith('# Clipboard x\n'), 'text copied in VS Code is pasted as text');

      // And everything, when the setting of the extension is off.
      const own = vscode.workspace.getConfiguration('markdownVisual');
      await own.update('pasteAsMarkdown', false, user);
      try {
        await select('# Clipboard x');
        await paste({ 'text/plain': ' y', 'text/html': '<b> y</b>' });
        await until(() => document.getText().startsWith('# Clipboard x y\n'), 'with the setting off formatted text is pasted as text');
      } finally {
        await own.update('pasteAsMarkdown', undefined, user);
      }
      await select('# Clipboard x y');
      await paste({ 'text/plain': 'z', 'text/html': '<i>z</i>' });
      await until(() => document.getText().startsWith('# Clipboard x y*z*\n'), 'and as Markdown again when it is back on');

      // The command writes the text of the clipboard as it is.
      api.useClipboard('**as it is** <b>');
      try {
        await select('Here:');
        await vscode.commands.executeCommand('markdownVisual.pasteAsPlainText');
        await written('Here:**as it is** <b>https', 'the command pastes the text unchanged');
      } finally {
        api.useClipboard();
      }
      await inSync(uri);
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'reading formatted text broke no rule of the page');
    },
  ],
  [
    'the list of headings goes to the one chosen, with what was just typed in it',
    async () => {
      const uri = await open('outline.md');
      /** Number of the line the cursor is on, counted from 1, and the text of that line up to the cursor. */
      const cursor = async (): Promise<{ line: number; before: string; top: number }> => {
        const now = await probe(uri, 'snapshot');
        const lines = now.text.slice(0, now.head).split('\n');
        return { line: lines.length, before: lines[lines.length - 1]!, top: now.topLine };
      };
      const lineOf = async (text: string): Promise<number> => (await probe(uri, 'snapshot')).text.split('\n').indexOf(text) + 1;

      api.answerPicks(['Second Section']);
      await vscode.commands.executeCommand('markdownVisual.goToHeading');
      assert.equal(api.lastPick()?.placeHolder, 'Select the heading to go to');
      assert.deepEqual(api.lastPick()?.labels, ['Outline', 'Second Section', 'Deep Part'], 'every heading is listed, in the order of the document');
      assert.deepEqual(api.lastPick()?.indents, [0, 3, 6], 'each one set in according to its level');
      const second = await lineOf('## Second Section');
      await until(async () => {
        const now = await cursor();
        return now.line === second && now.before === '## Second Section' && Math.abs(now.top - second) <= 1;
      }, 'the heading is at the top of the view, with the cursor at its end');

      // What was typed a moment ago, and not yet sent to the document, is in the list.
      const end = (await probe(uri, 'snapshot')).text.length;
      await probe(uri, 'type', { text: '\n## Just Typed\n', at: end, flush: false });
      api.answerPicks(['Just Typed']);
      await vscode.commands.executeCommand('markdownVisual.goToHeading');
      assert.deepEqual(api.lastPick()?.labels, ['Outline', 'Second Section', 'Deep Part', 'Just Typed']);
      await until(async () => (await cursor()).before === '## Just Typed', 'the cursor is on the heading typed a moment ago');

      await inSync(uri);
    },
  ],
  [
    'the structure of the document in front is listed in the side bar, follows it and leads to its headings',
    async () => {
      const uri = await open('structure.md');
      const document = documentOf(uri);
      /** Number of the line the cursor is on, counted from 1, the text of that line up to the cursor, and the line at the top. */
      const cursor = async (): Promise<{ line: number; before: string; top: number }> => {
        const now = await probe(uri, 'snapshot');
        const lines = now.text.slice(0, now.head).split('\n');
        return { line: lines.length, before: lines[lines.length - 1]!, top: now.topLine };
      };
      /** The line a line of the document is on, counted from zero. */
      const lineOf = (text: string): number => normalized(document).split('\n').indexOf(text);
      /**
       * Waits for the editor to be at a heading: the cursor at its end and the heading at the top
       * (not asked of one at the end of the document, which cannot be brought that far up).
       */
      const at = async (heading: string, what: string, top = true): Promise<void> => {
        let last = { line: 0, before: '', top: 0 };
        await until(async () => {
          last = await cursor();
          return last.before === heading && (!top || Math.abs(last.top - last.line) <= 1);
        }, what).catch((error: unknown) => {
          throw new Error(`${String(error)} (the cursor is after "${last.before}", line ${last.line}; line ${last.top} is at the top)`);
        });
      };
      const NO_EDITOR = 'The structure of a document is shown here while its visual editor is in front.';

      // Each heading under the one of the section it is in.
      const LISTED = ['Structure', '  First Part', '    Detail', '  Second Part'];
      await until(() => api.structure().items.length === LISTED.length, 'the headings of the document are listed');
      assert.deepEqual(api.structure().items, LISTED);
      assert.equal(api.structure().message, '');

      // The command brings the view in sight, and the editor stays the one in front.
      await vscode.commands.executeCommand('markdownVisual.showStructure');
      await until(() => api.structure().visible, 'the view of the structure is in sight');
      assert.deepEqual(api.structure().items, LISTED, 'with the side bar in use, the editor is still the one in front');

      // A heading chosen in the view is shown at the top of the editor, with the cursor on it.
      await vscode.commands.executeCommand('markdownVisual.revealHeading', 3, lineOf('## Second Part'), 'Second Part');
      await at('## Second Part', 'the heading chosen is at the top of the editor, with the cursor at its end');
      await until(() => api.structure().selected.includes('Second Part'), 'and it is the one selected in the view');

      // The view follows the editor: the section at its top is the one selected. (For a moment
      // after it was taken to a line, the editor does not tell that it moved: it was not scrolled.)
      await new Promise((resolve) => setTimeout(resolve, 500));
      await probe(uri, 'scroll', { at: normalized(document).indexOf('### Detail') });
      await until(() => api.structure().selected.includes('Detail'), 'scrolled to another section, the editor has it selected in the view');

      // What was typed a moment ago, and not yet sent to the document, is found.
      await probe(uri, 'type', { text: '\n## Just Typed\n', at: normalized(document).length, flush: false });
      await vscode.commands.executeCommand('markdownVisual.revealHeading', 4, 0, 'Just Typed');
      await at('## Just Typed', 'a heading typed a moment ago is gone to', false);
      await until(() => api.structure().items.includes('  Just Typed'), 'and the view lists it');

      // The document changed since the view listed it: the heading is looked for again.
      const stale = lineOf('## First Part');
      await vscode.workspace.applyEdit(
        (() => {
          const edit = new vscode.WorkspaceEdit();
          edit.insert(uri, new vscode.Position(0, 0), '# Before All\n\nNew text.\n\n');
          return edit;
        })(),
      );
      await inSync(uri);
      await vscode.commands.executeCommand('markdownVisual.revealHeading', 1, stale, 'First Part');
      await at('## First Part', 'a heading that moved since it was listed is gone to where it is now');
      await until(() => api.structure().items[0] === 'Before All', 'the view lists the heading written at the top');
      assert.deepEqual(api.structure().items, ['Before All', 'Structure', '  First Part', '    Detail', '  Second Part', '  Just Typed']);

      // Run with anything that is not a heading of a list, the command does nothing.
      const before = await cursor();
      for (const wrong of [[], ['x'], [-1, 0, 'a'], [0, 1.5, 'a'], [0, 0], [0, 0, 7], [Number.NaN, 0, 'a']] as unknown[][]) {
        await vscode.commands.executeCommand('markdownVisual.revealHeading', ...wrong);
      }
      await new Promise((resolve) => setTimeout(resolve, 300));
      assert.deepEqual(await cursor(), before, 'the editor is where it was');

      // With a text editor in front, the view says what it is for.
      const other = await vscode.window.showTextDocument(fileUri('typing.md'), { viewColumn: vscode.ViewColumn.Two });
      try {
        await until(() => api.structure().message === NO_EDITOR, 'with another editor in front, the view shows no document');
        assert.deepEqual(api.structure().items, []);
        // Back in front, the visual editor has its structure listed again.
        await vscode.commands.executeCommand('vscode.openWith', uri, VIEW_TYPE, vscode.ViewColumn.One);
        await until(() => api.structure().items.length === 6, 'back in front, the document is listed again');
        assert.equal(api.structure().message, '');
      } finally {
        await vscode.window.showTextDocument(other.document, { viewColumn: vscode.ViewColumn.Two });
        await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
        await vscode.commands.executeCommand('vscode.openWith', uri, VIEW_TYPE, vscode.ViewColumn.One);
      }

      // A document without headings.
      const whole = new vscode.WorkspaceEdit();
      whole.replace(uri, new vscode.Range(0, 0, document.lineCount, 0), 'Only text.\n');
      await vscode.workspace.applyEdit(whole);
      await inSync(uri);
      await until(() => api.structure().message === 'This document has no headings.', 'a document without headings says so in the view');
      assert.deepEqual(api.structure().items, []);
    },
  ],
  [
    'problems found by other extensions are underlined, follow the text and are fixed from a list',
    async () => {
      const uri = await open('problems.md');
      const document = documentOf(uri);
      const unknown = ['mispeled', 'anuther'];
      const spelling = spellingChecker(document);
      const underlined = async (): Promise<string[]> => (await query(uri, '.mv-problem')).map((mark) => mark.text);
      try {
        await probe(uri, 'scroll', { at: 0 });
        spelling.check();
        await until(async () => (await underlined()).length === 2, 'the two words are underlined');
        const marks = await query(uri, '.mv-problem');
        assert.deepEqual(marks.map((mark) => mark.text), unknown);
        assert.ok(marks.every((mark) => mark.classes.includes('mv-problem-info')), 'with the look of what they are: information');
        assert.equal(marks[0]!.title, '"mispeled": Unknown word. (Spelling)', 'pointing at one says what is wrong and who says so');

        // Typed before them, text moves the words and the underlines with them.
        await probe(uri, 'type', { text: 'Now: ', at: (await probe(uri, 'snapshot')).text.indexOf('A mispeled') });
        await inSync(uri);
        await until(async () => (await underlined()).join(' ') === unknown.join(' '), 'the underlines are on the same words');

        // The list of fixes offers what the other extension offers for the word at the cursor.
        await probe(uri, 'select', { anchor: (await probe(uri, 'snapshot')).text.indexOf('mispeled') + 3 });
        api.answerPicks(['Replace with "misspelled"']);
        await vscode.commands.executeCommand('markdownVisual.quickFix');
        assert.equal(api.lastPick()?.placeHolder, 'Select the fix to apply');
        assert.deepEqual(api.lastPick()?.labels, ['Replace with "misspelled"', 'Replace with "mislabeled"']);
        await until(() => document.getText().includes('Now: A misspelled word and anuther one.'), 'the fix chosen is applied to the document');
        await inSync(uri);
        await until(async () => (await underlined()).join(' ') === 'anuther', 'and only the other word is still underlined');

        // Where nothing is offered, no list is shown.
        const asked = api.lastPick();
        await probe(uri, 'select', { anchor: (await probe(uri, 'snapshot')).text.indexOf('anuther') + 2 });
        api.answerPicks(['(nothing)']);
        await vscode.commands.executeCommand('markdownVisual.quickFix');
        assert.equal(api.lastPick(), asked, 'no list was shown');
        api.answerPicks([]);
        await vscode.commands.executeCommand('notifications.clearAll');

        // When the other extension has nothing left to say, nothing is underlined.
        spelling.clear();
        await until(async () => (await underlined()).length === 0, 'the underlines go when the problems do');
      } finally {
        api.answerPicks([]);
        spelling.dispose();
      }
      assert.equal((await probe(uri, 'snapshot')).violations, 0);
    },
  ],
  [
    'the shortcuts VS Code has for the symbols of a file and for fixes open the lists of the editor',
    async () => {
      // VS Code takes a key pressed in a page only while that page has the keyboard focus.
      needsKeyboardFocus();
      const uri = await open('outline.md');
      const document = documentOf(uri);
      await vscode.commands.executeCommand('workbench.action.focusActiveEditorGroup');
      /** The text of the line the cursor is on, up to the cursor. */
      const before = async (): Promise<string> => {
        const now = await probe(uri, 'snapshot');
        return now.text.slice(0, now.head).split('\n').pop() ?? '';
      };

      api.answerPicks(['Deep Part']);
      await act(uri, 'press', { key: 'o', code: 'KeyO', mod: true, shift: true, selector: '.cm-content' });
      await until(async () => (await before()) === '### Deep Part', 'the shortcut for symbols lists the headings and goes to the one chosen');
      assert.equal(api.lastPick()?.placeHolder, 'Select the heading to go to');

      const spelling = spellingChecker(document);
      try {
        await probe(uri, 'type', { text: '\nExtra mispeled text.\n', at: (await probe(uri, 'snapshot')).text.length });
        await inSync(uri);
        const word = (await probe(uri, 'snapshot')).text.indexOf('mispeled');
        await probe(uri, 'scroll', { at: word });
        await until(async () => (await query(uri, '.mv-problem')).some((mark) => mark.text === 'mispeled'), 'the word is underlined');
        await probe(uri, 'select', { anchor: word + 1 });
        api.answerPicks(['Replace with "mislabeled"']);
        await vscode.commands.executeCommand('workbench.action.focusActiveEditorGroup');
        await act(uri, 'press', { key: '.', code: 'Period', mod: true, selector: '.cm-content' });
        await until(() => document.getText().includes('Extra mislabeled text.'), 'the shortcut for fixes lists them and applies the one chosen');
        assert.equal(api.lastPick()?.placeHolder, 'Select the fix to apply');
        await inSync(uri);
      } finally {
        api.answerPicks([]);
        spelling.dispose();
      }
    },
  ],
  [
    'a bracket closes itself, a mark goes around the selection and several cursors type together',
    async () => {
      const uri = await open('typing.md');
      const document = documentOf(uri);
      const text = async (): Promise<string> => (await probe(uri, 'snapshot')).text;
      const after = async (found: string): Promise<number> => (await text()).indexOf(found) + found.length;
      const written = (found: string, what: string): Promise<void> => until(() => document.getText().includes(found), what);

      // A bracket closes itself, and typing its closing bracket steps over the one that is there.
      await probe(uri, 'select', { anchor: await after('Close:') });
      await typeKeys(uri, '(');
      await written('Close:()', 'the bracket is closed as it is typed');
      const inside = await typeKeys(uri, 'x)');
      await written('Close:(x)', 'what is typed goes between the two');
      await inSync(uri);
      assert.equal(document.getText().includes('Close:(x))'), false, 'the closing bracket was stepped over, not typed twice');
      assert.equal(inside.head, await after('Close:(x)'), 'and the cursor is after it');

      // A mark typed over a selection goes around it; typed again, around that.
      const two = (await text()).indexOf('two');
      await probe(uri, 'select', { anchor: two, head: two + 3 });
      const once = await typeKeys(uri, '*');
      await written('one *two* one', 'the selection is between two marks');
      assert.deepEqual([once.anchor, once.head], [two + 1, two + 4], 'and is still selected');
      await typeKeys(uri, '*');
      await written('one **two** one', 'a second mark makes it bold');

      // Alt and a click add a cursor, and what is typed is typed at both.
      const alpha = (await text()).indexOf('alpha');
      const gamma = (await text()).indexOf('gamma');
      await probe(uri, 'select', { anchor: alpha });
      const clicked = (await api.request(uri, 'clickAt', { at: gamma, alt: true })) as Snapshot;
      assert.deepEqual(clicked.ranges, [[alpha, alpha], [gamma, gamma]], 'there are two cursors');
      assert.equal((await query(uri, '.cm-cursor')).length, 2, 'and both are drawn');
      await typeKeys(uri, '- ');
      await written('- alpha\nbeta\n- gamma', 'both lines got what was typed');

      // The keyboard adds a cursor on the line below, and takes the next place a word is at.
      await probe(uri, 'select', { anchor: (await text()).indexOf('beta') });
      await act(uri, 'press', { key: 'ArrowDown', mod: true, alt: true, selector: '.cm-content' });
      assert.equal((await probe(uri, 'snapshot')).ranges.length, 2, 'a cursor was added below');
      const one = (await text()).indexOf('one');
      await probe(uri, 'select', { anchor: one, head: one + 3 });
      await act(uri, 'press', { key: 'd', mod: true, selector: '.cm-content' });
      const both = await probe(uri, 'snapshot');
      assert.equal(both.ranges.length, 2, 'the other place the word is at is selected too');
      await typeKeys(uri, 'N');
      await written('N **two** N', 'and both are replaced by what is typed');
      await inSync(uri);

      // VS Code told not to close brackets: a bracket is one character.
      const editorSettings = vscode.workspace.getConfiguration('editor');
      await editorSettings.update('autoClosingBrackets', 'never', vscode.ConfigurationTarget.Global);
      try {
        await probe(uri, 'select', { anchor: await after('Close:(x)') });
        await typeKeys(uri, '[');
        await written('Close:(x)[', 'the bracket is typed');
        await inSync(uri);
        assert.equal(document.getText().includes('Close:(x)[]'), false, 'and not closed');
      } finally {
        await editorSettings.update('autoClosingBrackets', undefined, vscode.ConfigurationTarget.Global);
      }
      // VS Code told to leave selections alone: a mark takes the place of what is selected.
      await editorSettings.update('autoSurround', 'never', vscode.ConfigurationTarget.Global);
      try {
        const beta = (await text()).indexOf('beta');
        await probe(uri, 'select', { anchor: beta, head: beta + 4 });
        await typeKeys(uri, '_');
        await written('- alpha\n_\n- gamma', 'the mark replaced the selection');
      } finally {
        await editorSettings.update('autoSurround', undefined, vscode.ConfigurationTarget.Global);
      }
      await inSync(uri);
      assert.equal((await probe(uri, 'snapshot')).violations, 0);
    },
  ],
  [
    'asked to, the extension makes the visual editor the one Markdown files open in, and the text editor again',
    async () => {
      const uri = fileUri('default.md');
      const visual = Object.fromEntries(['*.md', '*.markdown', '*.mdown', '*.mkd', '*.mkdn', '*.mdwn'].map((pattern) => [pattern, VIEW_TYPE]));
      const settings = (): vscode.WorkspaceConfiguration => vscode.workspace.getConfiguration('workbench');
      const written = (): { globalValue?: unknown; workspaceValue?: unknown } => settings().inspect<unknown>('editorAssociations') ?? {};
      const choose = (value: unknown, target: vscode.ConfigurationTarget): Thenable<void> => settings().update('editorAssociations', value, target);
      const { Global, Workspace } = vscode.ConfigurationTarget;
      /** Opens the file the way a click in the Explorer does, says which editor it got and closes it. */
      const opensIn = async (): Promise<string> => {
        await vscode.commands.executeCommand('vscode.open', uri);
        let editor = '';
        await until(() => {
          const input = vscode.window.tabGroups.activeTabGroup.activeTab?.input;
          if (input instanceof vscode.TabInputCustom && input.uri.toString() === uri.toString()) editor = input.viewType;
          else if (input instanceof vscode.TabInputText && input.uri.toString() === uri.toString()) editor = 'text';
          return editor !== '';
        }, 'the file is open');
        if (editor === VIEW_TYPE) {
          await api.whenReady(uri);
          assert.equal((await probe(uri, 'snapshot')).text, normalized(documentOf(uri)));
        }
        await closeTabsOf(uri);
        await until(() => api.editorCount(uri) === 0, 'its editor is closed');
        return editor;
      };

      assert.equal(written().globalValue, undefined, 'the tests start without a choice of editor');
      assert.equal(await opensIn(), 'text', 'by itself the extension only offers its editor');
      // What the user chose for other files is not the extension's to change.
      await choose({ '*.csv': 'default' }, Global);
      try {
        assert.equal(await vscode.commands.executeCommand('markdownVisual.setAsDefaultEditor'), true);
        assert.deepEqual(written().globalValue, { '*.csv': 'default', ...visual });
        assert.equal(written().workspaceValue, undefined, 'only the setting of the user is written');
        assert.equal(await opensIn(), VIEW_TYPE);
        assert.equal(await vscode.commands.executeCommand('markdownVisual.setAsDefaultEditor'), true, 'asked again, it stays');
        assert.deepEqual(written().globalValue, { '*.csv': 'default', ...visual });
        // What asks for the text of a document still gets the text editor: other extensions do, with this call...
        const activeInput = (): unknown => vscode.window.tabGroups.activeTabGroup.activeTab?.input;
        await vscode.window.showTextDocument(uri, { preview: false });
        await until(() => {
          const input = activeInput();
          return input instanceof vscode.TabInputText && input.uri.toString() === uri.toString();
        }, 'the text editor of the document is in front');
        assert.equal(api.editorCount(uri), 0);
        await closeTabsOf(uri);
        // ...and so does a comparison of two documents, which stays a comparison of their text.
        await vscode.commands.executeCommand('vscode.diff', fileUri('compared.md'), uri, 'compared.md - default.md');
        await until(() => activeInput() instanceof vscode.TabInputTextDiff, 'the two documents are compared as text');
        assert.equal(api.editorCount(uri) + api.editorCount(fileUri('compared.md')), 0, 'no visual editor takes part in it');
        await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
        await until(() => !(activeInput() instanceof vscode.TabInputTextDiff), 'the comparison is closed');

        assert.equal(await vscode.commands.executeCommand('markdownVisual.unsetAsDefaultEditor'), true);
        assert.deepEqual(written().globalValue, { '*.csv': 'default' });
        assert.equal(await opensIn(), 'text');

        // A workspace with a choice of its own comes first: the user's is written and decides nothing here.
        await choose({ '*.md': 'default' }, Workspace);
        assert.equal(await vscode.commands.executeCommand('markdownVisual.setAsDefaultEditor'), false);
        assert.deepEqual(written().globalValue, { '*.csv': 'default', ...visual });
        assert.deepEqual(written().workspaceValue, { '*.md': 'default' }, 'the setting of the workspace is left alone');
        assert.equal(await opensIn(), 'text');
        await choose(undefined, Workspace);
        assert.equal(await opensIn(), VIEW_TYPE, 'without it, the choice of the user counts');
        // The other way around: the workspace asks for the visual editor, and the user cannot undo that from here.
        await choose({ '*.md': VIEW_TYPE }, Workspace);
        assert.equal(await vscode.commands.executeCommand('markdownVisual.unsetAsDefaultEditor'), false);
        assert.deepEqual(written().globalValue, { '*.csv': 'default' });
        assert.equal(await opensIn(), VIEW_TYPE);
        await choose(undefined, Workspace);

        // With nothing else in it, the setting goes away instead of staying empty.
        await choose(visual, Global);
        assert.equal(await vscode.commands.executeCommand('markdownVisual.unsetAsDefaultEditor'), true);
        assert.equal(written().globalValue, undefined);
        assert.equal(await opensIn(), 'text');

        // The setting names an editor: one VS Code does not have, as this one after the extension
        // is uninstalled, leaves the file to the text editor.
        await choose({ '*.md': 'markdownVisual.uninstalled' }, Global);
        assert.equal(await opensIn(), 'text');
      } finally {
        await choose(undefined, Workspace);
        await choose(undefined, Global);
      }
    },
  ],
  [
    'the visual editor opens where the text editor was, and the text editor where the visual editor was',
    async () => {
      const uri = fileUri('place.md');
      const text = await vscode.window.showTextDocument(uri, { preview: false });
      const { document } = text;
      const offsetOf = (line: number, character: number): number => document.offsetAt(new vscode.Position(line, character));
      const selectionOf = (editor: vscode.TextEditor): number[] => [
        editor.selection.anchor.line,
        editor.selection.anchor.character,
        editor.selection.active.line,
        editor.selection.active.character,
      ];
      /** The visual editor in front, once it has this selection and this line at the top (counted from zero). */
      const visualAt = async (anchor: number, head: number, top: number): Promise<Snapshot> => {
        await until(() => activeCustomEditor()?.toString() === uri.toString() && api.attachedCount(uri) > 0, 'the visual editor is in front');
        let shown = await probe(uri, 'snapshot', undefined, api.editorCount(uri) - 1);
        await until(async () => {
          shown = await probe(uri, 'snapshot', undefined, api.editorCount(uri) - 1);
          return shown.anchor === anchor && shown.head === head && Math.abs(shown.topLine - 1 - top) <= 1;
        }, 'the visual editor is where the text editor was').catch((error: unknown) => {
          throw new Error(`${String(error)} (selection ${shown.anchor} to ${shown.head}, expected ${anchor} to ${head}; line ${shown.topLine - 1} at the top, expected ${top})`);
        });
        return shown;
      };
      /** The text editor of the document, once "Open in Text Editor" has put it in front. */
      const textEditor = async (): Promise<vscode.TextEditor> => {
        await vscode.commands.executeCommand('markdownVisual.openTextEditor');
        await until(() => {
          const input = vscode.window.tabGroups.activeTabGroup.activeTab?.input;
          return input instanceof vscode.TabInputText && vscode.window.activeTextEditor?.document === document;
        }, 'the text editor of the document is in front');
        return vscode.window.activeTextEditor!;
      };
      assert.equal(document.eol, vscode.EndOfLine.LF, 'offsets of the document are offsets of the view');
      assert.equal(document.lineAt(120).text, 'Paragraph 60 has a few words in it.');

      // From the text editor: a selection made upwards, and the view scrolled down.
      text.selection = new vscode.Selection(122, 9, 120, 4);
      text.revealRange(new vscode.Range(100, 0, 100, 0), vscode.TextEditorRevealType.AtTop);
      const first = await firstShown(text, 100);
      await vscode.commands.executeCommand('markdownVisual.openVisualEditor');
      await api.whenReady(uri);
      await visualAt(offsetOf(122, 9), offsetOf(120, 4), first);

      // From the visual editor: another place, and something typed a moment ago above it, which
      // moves every line two down in the document.
      await probe(uri, 'scroll', { at: offsetOf(260, 0) });
      const scrolled = await probe(uri, 'select', { anchor: offsetOf(272, 3), head: offsetOf(270, 1) });
      assert.ok(Math.abs(scrolled.topLine - 1 - 260) <= 1, `line 260 is at the top of the visual editor: ${scrolled.topLine - 1}`);
      const top = scrolled.topLine - 1 + 2;
      await probe(uri, 'replace', { from: 0, to: 0, text: 'Typed a moment ago.\n\n', flush: false });
      let opened = await textEditor();
      assert.ok(document.getText().startsWith('Typed a moment ago.\n\n# Place\n'), 'what was typed is in the document');
      assert.deepEqual(selectionOf(opened), [274, 3, 272, 1], 'the same selection, made the same way');
      // The very line the visual editor had at the top: asked for a line "at the top", VS Code
      // keeps the room of its sticky headings above it, and the extension makes up for that.
      const kept = await firstShown(opened, top);
      assert.equal(kept, top, `line ${top} is the first line of the text editor`);

      // Back and forth without moving: each editor returns to where it was, however many times.
      for (let round = 1; round <= 2; round++) {
        await vscode.commands.executeCommand('markdownVisual.openVisualEditor');
        await visualAt(offsetOf(274, 3), offsetOf(272, 1), top);
        opened = await textEditor();
        assert.deepEqual(selectionOf(opened), [274, 3, 272, 1]);
        assert.equal(await firstShown(opened, top), kept, `the text editor is where it was, the ${round}. time round`);
      }

      // Without sticky headings VS Code keeps no room above the line: the two editors show the very same line first.
      const editorSettings = vscode.workspace.getConfiguration('editor');
      await editorSettings.update('stickyScroll.enabled', false, vscode.ConfigurationTarget.Global);
      try {
        // The cursor is left behind, out of view: what is looked at matters more than where it is.
        opened.selection = new vscode.Selection(10, 2, 10, 2);
        opened.revealRange(new vscode.Range(140, 0, 140, 0), vscode.TextEditorRevealType.AtTop);
        assert.equal(await firstShown(opened, 140), 140);
        await vscode.commands.executeCommand('markdownVisual.openVisualEditor');
        const shown = await visualAt(offsetOf(10, 2), offsetOf(10, 2), 140);
        opened = await textEditor();
        assert.deepEqual(selectionOf(opened), [10, 2, 10, 2]);
        assert.equal(await firstShown(opened, shown.topLine - 1), shown.topLine - 1);
      } finally {
        await editorSettings.update('stickyScroll.enabled', undefined, vscode.ConfigurationTarget.Global);
      }

      // Closed without being saved: the next tests do not carry it along.
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'the front matter is a table of properties, each one edited in its place',
    async () => {
      const uri = await open('frontmatter.md');
      const document = documentOf(uri);
      const rows = async (): Promise<number> => (await probe(uri, 'snapshot')).properties;
      const texts = async (selector: string): Promise<string[]> => (await query(uri, selector)).map((found) => found.text);
      const boxes = (): Promise<Described[]> => query(uri, '.mv-properties input');
      /** Start of the line below the one that closes the front matter. */
      const below = (): number => normalized(document).indexOf('\n---\n') + 5;

      // What is drawn: a row for each property, for each property of a group and for each item of a list.
      assert.equal(await rows(), 11);
      assert.deepEqual(await texts('.mv-property-key'), ['title', 'draft', 'tags', 'description', 'meta', 'kind', 'count', 'authors', '•', '•', 'ref']);
      assert.deepEqual(await texts('.mv-property-value'), [
        'Hello world',
        '',
        'alphabeta',
        'A folded text on two lines.',
        '',
        'note',
        '3',
        '',
        'Ana',
        'João',
        '&anchor value',
      ]);
      assert.deepEqual(await texts('.mv-chip'), ['alpha', 'beta'], 'a list on one line is shown item by item');
      assert.deepEqual(
        (await boxes()).map((box) => [box.checked, box.disabled]),
        [[true, false]],
        'true and false are a check box',
      );
      assert.equal((await probe(uri, 'snapshot')).anchor, below(), 'the cursor starts below the front matter');
      await probe(uri, 'select', { anchor: 0 });
      assert.equal((await probe(uri, 'snapshot')).anchor, below(), 'and is never put inside it while it is drawn');

      // A value.
      const before = document.getText();
      await act(uri, 'click', { selector: property(0, PROPERTY_VALUE), events: ['mousedown'] });
      assert.equal(await editingCell(uri), '0,1', 'a click on a value opens it');
      await act(uri, 'input', { text: '!' });
      assert.equal(document.getText(), before, 'nothing is written while the field is open');
      await act(uri, 'press', { key: 'Tab' });
      assert.equal(await editingCell(uri), '1,0', 'Tab goes to the next field');
      await until(
        () => document.getText() === before.replace('title: Hello world\n', 'title: Hello world!\n'),
        'leaving the field writes it, and nothing else',
      );

      // True or false.
      await act(uri, 'press', { key: 'Tab' });
      assert.equal(await editingCell(uri), null);
      assert.equal((await boxes())[0]?.focused, true, 'Tab reaches the check box');
      await act(uri, 'click', { selector: '.mv-properties input', events: ['click'] });
      await until(() => document.getText().includes('\ndraft: false\n'), 'a click on the check box writes the other word');
      await until(async () => (await boxes())[0]?.checked === false, 'and the box shows what the document says');

      // A list on one line.
      await act(uri, 'click', { selector: property(2, PROPERTY_VALUE), events: ['mousedown'] });
      assert.equal(await editingCell(uri), '2,1');
      assert.equal((await query(uri, '.mv-cell-editing'))[0]?.text, 'alpha, beta', 'its items are typed with commas between them');
      await act(uri, 'input', { text: ', gamma' });
      await act(uri, 'press', { key: 'Enter' });
      assert.equal(await editingCell(uri), '3,1', 'Enter goes down the values');
      await until(() => document.getText().includes('\ntags: [alpha, beta, gamma]\n'), 'the item is added to the list');
      assert.deepEqual(await texts('.mv-chip'), ['alpha', 'beta', 'gamma']);

      // A text of several lines.
      assert.equal((await query(uri, '.mv-cell-editing'))[0]?.text, 'A folded text\non two lines.', 'a block of text is typed line by line');
      await act(uri, 'input', { text: '\nThird line.' });
      await act(uri, 'press', { key: 'Enter' });
      assert.equal(await editingCell(uri), '3,1', 'Enter belongs to the text there');
      await act(uri, 'press', { key: 'Tab' });
      assert.equal(await editingCell(uri), '4,0', 'and Tab still moves on');
      await until(
        () => document.getText().includes('\ndescription: >\n  A folded text\n  on two lines.\n  Third line.\nmeta:\n'),
        'each line is written with the indentation of the block',
      );
      assert.equal((await query(uri, property(3, PROPERTY_VALUE)))[0]?.text, 'A folded text on two lines. Third line.');

      // A name.
      await act(uri, 'press', { key: 'Tab' });
      assert.equal(await editingCell(uri), '5,0', 'a group has a name and no value of its own');
      await act(uri, 'input', { text: '2' });
      await act(uri, 'press', { key: 'Tab' });
      assert.equal(await editingCell(uri), '5,1');
      await until(() => document.getText().includes('\n  kind2: note\n'), 'a name is changed like a value');
      assert.equal(
        await api.request(uri, 'frontMatterCell', { row: 5, column: PROPERTY_NAME, text: 'count' }),
        false,
        'two properties of a group cannot have the same name',
      );
      assert.equal((await query(uri, property(5, PROPERTY_NAME)))[0]?.text, 'kind2');

      // The keys that save and that undo, pressed in an open field.
      await act(uri, 'click', { selector: property(6, PROPERTY_VALUE), events: ['mousedown'] });
      await act(uri, 'input', { text: '0' });
      await act(uri, 'press', { key: 's', mod: true });
      await until(() => document.getText().includes('\n  count: 30\n'), 'the key that saves writes the open field first');
      assert.equal(await editingCell(uri), '6,1', 'and leaves it open');
      await act(uri, 'press', { key: 'z', mod: true });
      await inSync(uri);
      assert.ok(document.getText().includes('\n  count: 30\n'), 'undo in a field is for what is typed in it, not for the document');

      // Up and down a column, and back along the fields.
      await act(uri, 'click', { selector: property(5, PROPERTY_NAME), events: ['mousedown'] });
      await act(uri, 'press', { key: 'ArrowDown' });
      assert.equal(await editingCell(uri), '6,0', 'Down goes to the name below');
      await act(uri, 'press', { key: 'ArrowUp' });
      await act(uri, 'press', { key: 'ArrowUp' });
      assert.equal(await editingCell(uri), '4,0', 'and Up to the one above');
      await act(uri, 'press', { key: 'Tab', shift: true });
      assert.equal(await editingCell(uri), '3,1', 'Shift+Tab goes back to the field before');

      // The menu, with the focus in a property.
      await act(uri, 'click', { selector: property(0, PROPERTY_NAME), events: ['mousedown'] });
      assert.equal(await editingCell(uri), '0,0');
      await act(uri, 'press', { key: 'ArrowUp' });
      await act(uri, 'press', { key: 'Tab', shift: true });
      assert.equal(await editingCell(uri), '0,0', 'the first field is where going up and going back stop');
      const focusedEntry = async (): Promise<string | undefined> =>
        (await query(uri, `${FRONT_MATTER} .mv-menu-item`)).find((entry) => entry.focused)?.text;
      await act(uri, 'press', { key: 'F10', shift: true });
      assert.equal(await focusedEntry(), 'Insert property below', 'Shift+F10 opens the menu, on its first entry');
      await act(uri, 'press', { key: 'ArrowDown' });
      assert.equal(await focusedEntry(), 'Delete property', 'the arrows go along its entries');
      await act(uri, 'press', { key: 'ArrowUp' });
      await act(uri, 'press', { key: 'ArrowUp' });
      assert.equal(await focusedEntry(), 'Edit front matter as text', 'and around');
      await act(uri, 'press', { key: 'Escape' });
      assert.equal((await query(uri, `${FRONT_MATTER} .mv-menu`)).length, 0, 'Escape closes it');
      assert.equal((await query(uri, '.mv-cell-editing'))[0]?.focused, true, 'and the focus is back in the field');
      await act(uri, 'press', { key: 'F10', shift: true });
      assert.deepEqual(await texts(`${FRONT_MATTER} .mv-menu-item`), ['Insert property below', 'Delete property', 'Edit front matter as text']);
      assert.equal(await act(uri, 'press', { key: 'Enter' }), false, 'Enter on an entry is left to the entry');
      assert.equal(await editingCell(uri), '0,0', 'and does not move along the fields');
      // What Enter does on an entry: the click that chooses it, while it has the focus.
      await act(uri, 'click', { selector: `${FRONT_MATTER} .mv-menu-item`, index: 0, events: ['click'] });
      await until(() => document.getText().includes('\ntitle: Hello world!\nproperty:\ndraft: false\n'), 'a property is written below the one the focus was in');
      assert.equal(await rows(), 12);
      assert.equal(await editingCell(uri), '1,0', 'with its name ready to be typed over');
      await act(uri, 'input', { text: 'status' });
      await act(uri, 'press', { key: 'Tab' });
      assert.equal(await editingCell(uri), '1,1');
      await act(uri, 'input', { text: 'done' });
      await act(uri, 'press', { key: 'Enter' });
      await until(() => document.getText().includes('\nstatus: done\ndraft: false\n'), 'the name and the value typed are written');
      assert.equal((await boxes())[0]?.focused, true, 'Enter goes down to the check box');
      await act(uri, 'click', { selector: property(1, PROPERTY_VALUE), events: ['mousedown'] });
      await chooseFromFrontMatterMenu(uri, 'Delete property');
      await until(() => document.getText().includes('\ntitle: Hello world!\ndraft: false\n'), 'a property is removed with its line');
      assert.equal(await rows(), 11);

      // The items of a list with one item on each line.
      await act(uri, 'click', { selector: property(9, PROPERTY_VALUE), events: ['mousedown'] });
      assert.equal(await editingCell(uri), '9,1');
      await chooseFromFrontMatterMenu(uri, 'Insert item below');
      assert.equal(await editingCell(uri), '10,1', 'a new item is ready to be typed');
      await act(uri, 'input', { text: 'Zoe' });
      await act(uri, 'press', { key: 'Tab' });
      await until(() => document.getText().includes('\n  - João\n  - Zoe\nref: &anchor value\n'), 'an item is written below the one the focus was in');
      assert.equal(await editingCell(uri), '11,0');
      assert.equal(await rows(), 12);
      await act(uri, 'press', { key: 'Escape' });
      assert.equal(await editingCell(uri), null);

      // What is not a field is edited as it is written.
      await act(uri, 'click', { selector: property(11, PROPERTY_VALUE), events: ['mousedown'] });
      assert.equal(await rows(), 0, 'a click on it shows the front matter as text');
      assert.equal((await probe(uri, 'snapshot')).anchor, normalized(document).indexOf('&anchor'), 'with the cursor at that value');
      await probe(uri, 'select', { anchor: normalized(document).length });
      assert.equal(await rows(), 12, 'and it is drawn again when the cursor leaves it');

      // The menu, with the focus elsewhere.
      await act(uri, 'click', { selector: `${FRONT_MATTER} .mv-menu-button`, events: ['click'] });
      assert.deepEqual(await texts(`${FRONT_MATTER} .mv-menu-item`), ['Insert property', 'Edit front matter as text']);
      await act(uri, 'press', { key: 'Escape', selector: FRONT_MATTER });
      assert.equal((await query(uri, `${FRONT_MATTER} .mv-menu`)).length, 0, 'Escape closes the menu');
      await act(uri, 'click', { selector: `${FRONT_MATTER} .mv-menu-button`, events: ['click'] });
      await act(uri, 'click', { selector: '.cm-line', events: ['mousedown', 'mouseup'] });
      assert.equal((await query(uri, `${FRONT_MATTER} .mv-menu`)).length, 0, 'and so does a click anywhere else');
      await chooseFromFrontMatterMenu(uri, 'Insert property');
      await until(() => document.getText().includes('\nref: &anchor value\nproperty:\n---\n'), 'a property is added after the last one');
      assert.equal(await editingCell(uri), '12,0');
      await chooseFromFrontMatterMenu(uri, 'Delete property');
      await until(() => document.getText().includes('\nref: &anchor value\n---\n'), 'and removed again');
      await chooseFromFrontMatterMenu(uri, 'Edit front matter as text');
      assert.equal(await rows(), 0);
      await probe(uri, 'select', { anchor: normalized(document).length });
      assert.equal(await rows(), 12);

      // From the keyboard, coming from the text below.
      await probe(uri, 'select', { anchor: below() });
      await act(uri, 'press', { key: 'ArrowUp', selector: '.cm-content' });
      assert.equal(await editingCell(uri), '11,0', 'Up from the line below steps into the last field');
      await act(uri, 'input', { text: 'DISCARDED' });
      await act(uri, 'press', { key: 'Escape' });
      assert.equal(await editingCell(uri), null);
      assert.equal((await probe(uri, 'snapshot')).anchor, below(), 'Escape goes back to the text');
      await inSync(uri);
      assert.equal(document.getText().includes('DISCARDED'), false, 'and gives up what was typed');

      // Reading.
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'the view is in reading mode');
      assert.equal(await rows(), 12, 'in reading mode the properties are still shown');
      assert.equal((await query(uri, `${FRONT_MATTER} .mv-menu-button`)).length, 0, 'without a menu');
      assert.ok((await boxes()).every((box) => box.disabled), 'with the check box locked');
      await act(uri, 'click', { selector: property(0, PROPERTY_VALUE), events: ['mousedown'] });
      assert.equal(await editingCell(uri), null, 'and a field does not open');
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'back to editing');
      await inSync(uri);

      // Closed without being saved: the next tests do not carry it along.
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'the command gives a document a front matter, and goes to the one it has',
    async () => {
      const uri = await open('nofront.md');
      const document = documentOf(uri);
      assert.equal((await probe(uri, 'snapshot')).properties, 0);

      await vscode.commands.executeCommand('markdownVisual.insertFrontMatter');
      await until(
        () => document.getText() === '---\nproperty:\n---\n\n# No front matter\n\nText.\n',
        'the front matter is written above the first line, with an empty line between them',
      );
      await until(async () => (await editingCell(uri)) === '0,0', 'its first property is ready to be named');
      await act(uri, 'input', { text: 'title' });
      await act(uri, 'press', { key: 'Tab' });
      assert.equal(await editingCell(uri), '0,1');
      await act(uri, 'input', { text: 'Notes: one' });
      await act(uri, 'press', { key: 'Enter' });
      await until(() => document.getText().startsWith('---\ntitle: "Notes: one"\n---\n'), 'a value gets quotes when YAML needs them');
      assert.equal(await editingCell(uri), null, 'Enter in the last field leaves the table');
      assert.equal((await query(uri, property(0, PROPERTY_VALUE)))[0]?.text, 'Notes: one', 'and is shown without them');

      await vscode.commands.executeCommand('markdownVisual.insertFrontMatter');
      await until(async () => (await editingCell(uri)) === '0,0', 'asked again, the command goes to the first field');
      assert.equal(document.getText().split('---').length, 3, 'and writes no second front matter');

      // The last property can be removed, and an empty front matter offers to add the first one.
      await chooseFromFrontMatterMenu(uri, 'Delete property');
      await until(() => document.getText().startsWith('---\n---\n'), 'the front matter is empty');
      await until(async () => (await query(uri, '.mv-properties-add')).length === 1, 'a button stands where the table was');
      assert.equal((await query(uri, '.mv-properties-add'))[0]?.text, 'Insert property');
      await act(uri, 'click', { selector: '.mv-properties-add', events: ['click'] });
      await until(() => document.getText().startsWith('---\nproperty:\n---\n'), 'the property is written between its two lines');
      assert.equal(await editingCell(uri), '0,0');
      await act(uri, 'press', { key: 'Escape' });
      await inSync(uri);

      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'alerts are drawn with a title, and a footnote leads to its note and back',
    async () => {
      const uri = await open('footnotes.md');
      const document = documentOf(uri);
      const before = document.getText();
      const texts = async (selector: string): Promise<string[]> => (await query(uri, selector)).map((found) => found.text);
      const at = (words: string): number => normalized(document).indexOf(words);
      const lineOf = (words: string): number => normalized(document).split('\n').findIndex((line) => line.startsWith(words)) + 1;
      /** The text of the line a click on a footnote lit, or '' when no line is lit. */
      const lit = async (): Promise<string> => (await query(uri, '.cm-line.mv-flash'))[0]?.text ?? '';
      const inView = async (line: number): Promise<boolean> => {
        const now = await probe(uri, 'snapshot');
        return now.topLine <= line && line <= now.bottomLine;
      };
      /** A click as the mouse makes it, with the key that follows a link (`mod`) or without it. */
      const click = (selector: string, index: number, mod: boolean): Promise<unknown> =>
        act(uri, 'click', { selector, index, mod, events: ['mousedown', 'mouseup', 'click'] });
      const REFERENCE = '.mv-footnote-ref';
      const NUMBER = '.mv-footnote-label';
      const claims = lineOf('A first');
      const noteA = lineOf('[^a]:');
      // The view opens where it was left: the cursor and the view go to the title.
      await probe(uri, 'select', { anchor: 0 });
      await probe(uri, 'scroll', { at: 0 });
      assert.ok(noteA - claims > 150, 'the notes are far below the text that refers to them');
      assert.equal(await inView(noteA), false, 'and out of view');

      // Alerts: the mark is shown as a title, and every line takes the colour of the kind.
      assert.deepEqual(await texts('.mv-alert-title'), ['Note', 'Caution'], 'the mark of an alert may be written in any case');
      assert.equal((await query(uri, '.cm-line.mv-alert-note')).length, 2);
      assert.equal((await query(uri, '.cm-line.mv-alert-caution')).length, 2);
      assert.equal((await query(uri, '.cm-line.mv-alert')).length, 4, 'a quotation with any other mark is a quotation');
      assert.ok((await texts('.cm-line')).some((line) => line.includes('[!OTHER]')), 'which shows what is written in it');
      await probe(uri, 'select', { anchor: at('[!NOTE]') + 3 });
      assert.deepEqual(await texts('.mv-alert-title'), ['Caution'], 'with the cursor on its line, the mark is shown as it is written');
      assert.ok((await texts('.cm-line.mv-alert-note')).some((line) => line.includes('[!NOTE]')));
      await probe(uri, 'select', { anchor: 0 });
      assert.deepEqual(await texts('.mv-alert-title'), ['Note', 'Caution']);

      // Footnotes: a reference is the number of its note, in the order the text first refers to each.
      assert.deepEqual(await texts(REFERENCE), ['1', '2', '1', '2', '3'], 'in the text and in the cells of a table');
      assert.ok((await texts('.cm-line')).some((line) => line.endsWith('Nothing here[^none].')), 'a reference to a note written nowhere stays as text');
      const hint = (await query(uri, REFERENCE))[1]!.title.split('\n');
      assert.equal(hint[0], 'The note of the second claim.', 'the pointer shows how the note begins');
      assert.match(hint[1] ?? '', /click to open$/, 'and how to follow it');
      await probe(uri, 'select', { anchor: at('[^b]') + 2 });
      assert.deepEqual(await texts(REFERENCE), ['2', '1', '2', '3'], 'with the cursor in it, a reference is shown as it is written');
      await probe(uri, 'select', { anchor: 0 });

      // While editing, a plain click places the cursor; the key of links follows the reference.
      await act(uri, 'click', { selector: REFERENCE, index: 1, events: ['click'] });
      assert.equal(await lit(), '', 'a plain click follows nothing');
      assert.equal(await inView(noteA), false);
      await click(REFERENCE, 1, true);
      await until(async () => (await lit()).includes('The note of the second claim.'), 'the line of the note is lit');
      await until(() => inView(noteA), 'the note is brought into view');
      await until(async () => (await texts(NUMBER)).length === 3, 'the notes are drawn');
      assert.deepEqual(await texts(NUMBER), ['2.', '1.', '3.'], 'a note starts with its number, wherever it is written');
      assert.equal((await query(uri, '.cm-line.mv-footnote')).length, 5, 'every line of a note is drawn as one');
      assert.ok((await texts('.cm-line.mv-footnote')).includes('[^unused]: A note nothing refers to.'), 'a note nothing refers to keeps its label');
      assert.equal((await probe(uri, 'snapshot')).anchor, 0, 'the cursor stays where it was');
      await until(async () => (await lit()) === '', 'the light goes out by itself', 5_000);

      // The number in front of a note leads back to the first place that refers to it.
      await click(NUMBER, 0, true);
      await until(async () => (await lit()).startsWith('A first'), 'the line of the reference is lit');
      await until(() => inView(claims), 'and brought into view');
      await click('.mv-table .mv-footnote-ref', 0, true);
      await until(async () => (await lit()).includes('The note of the second claim.'), 'a reference in a table leads to its note');
      await until(() => inView(noteA), 'which is brought into view');
      assert.equal(await editingCell(uri), null, 'and its cell does not open');

      // A note referred to only in a table: its number leads back to the table, and the cell is lit.
      const litCells = async (): Promise<string[]> => texts('.mv-table .mv-flash');
      await until(async () => (await texts(NUMBER)).length === 3, 'the notes are drawn');
      await click(NUMBER, 2, true);
      await until(async () => (await litCells()).join() === 'Ink3', 'the cell that refers to the note is lit');
      await until(() => inView(lineOf('| Ink')), 'and the table is brought into view');
      assert.equal(await lit(), '', 'no line of text is lit, since the table is drawn in their place');
      await until(async () => (await litCells()).length === 0, 'the light of the cell goes out by itself', 5_000);

      // Reading: the notes the text refers to are at the end of the page, in the order of their
      // numbers, and a plain click is enough.
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'the view is in reading mode');
      await probe(uri, 'scroll', { at: 0 });
      await until(async () => (await lit()) === '', 'no line is lit', 5_000);
      assert.equal((await query(uri, REFERENCE))[0]?.title, 'The note of the first claim,', 'no key is named where none is needed');
      const GATHERED = '.mv-footnotes .mv-footnotes-note';
      let reached: Described | undefined;
      await click(REFERENCE, 0, false);
      await until(
        async () => (reached = (await query(uri, `${GATHERED}.mv-flash`))[0])?.shown === true,
        'a plain click leads to the note at the end of the page: it is lit and brought into view',
      );
      assert.equal(reached!.text.replace(/\s+/g, ' '), '1.The note of the first claim, on two lines.');
      assert.equal(await lit(), '', 'no line of the text is lit');
      assert.equal(
        (await texts('.cm-line')).some((line) => line.includes('The note of the first claim')),
        false,
        'where it is written, the note is not shown',
      );
      assert.deepEqual(await texts(NUMBER), ['1.', '2.', '3.'], 'the notes are in the order of their numbers');
      assert.deepEqual(await texts('.cm-line.mv-footnote'), ['[^unused]: A note nothing refers to.'], 'the note nothing refers to stays where it is written');
      assert.equal((await query(uri, NUMBER))[1]?.title, 'Back to the text');
      await click(NUMBER, 1, false);
      await until(async () => (await lit()).startsWith('A first'), 'and a plain click on its number leads back');
      await until(() => inView(claims), 'to the text');
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'back to editing');
      assert.equal((await query(uri, '.mv-footnotes')).length, 0, 'edited, each note is where it is written');
      assert.equal(document.getText(), before, 'none of this changed the document');

      // A reference typed before the others takes the first number, and its note gets one.
      await probe(uri, 'type', { text: 'See[^unused] this. ', at: at('A first') });
      await until(async () => (await texts(REFERENCE)).join() === '1,2,3,2,3,4', 'the numbers follow the order of the text');
      await inSync(uri);
      await click(REFERENCE, 0, true);
      await until(async () => (await lit()).includes('A note nothing refers to.'), 'the new reference leads to the note that had none');
      await until(async () => (await texts(NUMBER)).join() === '3.,2.,4.,1.', 'and every note has its number');
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      // Closed without being saved: the next tests do not carry it along.
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'while typing, a link is completed with files and sections, "[^" with notes and "/" with what to insert',
    async () => {
      const uri = await open('complete/doc.md');
      const document = documentOf(uri);
      const text = (): string => normalized(document);
      const LIST = '.cm-tooltip-autocomplete';
      const names = async (): Promise<string[]> => (await query(uri, `${LIST} .cm-completionLabel`)).map((found) => found.text);
      const details = async (): Promise<string[]> => (await query(uri, `${LIST} .cm-completionDetail`)).map((found) => found.text);
      const listIs = (expected: string[], what: string): Promise<void> => until(async () => (await names()).join(' | ') === expected.join(' | '), what);
      const closed = (what: string): Promise<void> => until(async () => (await query(uri, LIST)).length === 0, what);
      const written = (expected: string, what: string): Promise<void> => until(() => text().includes(expected), what);
      const settings = async (): Promise<Snapshot['suggest']> => (await probe(uri, 'snapshot')).suggest;
      /** Puts the cursor right after these words of the document. */
      const place = async (after: string): Promise<void> => {
        await inSync(uri);
        const at = text().indexOf(after);
        assert.ok(at >= 0, `the document has "${after}"`);
        await probe(uri, 'select', { anchor: at + after.length });
      };
      /**
       * A key pressed while the list is open. The list takes no key in its first moments on screen,
       * so that a key meant for the text is not read as a choice: they are waited out, as a person does.
       */
      const press = async (key: string): Promise<void> => {
        await new Promise((resolve) => setTimeout(resolve, 150));
        assert.equal(await act(uri, 'press', { key, selector: '.cm-content' }), true, `${key} is taken by the list`);
      };
      /** The time a list takes to come up, given to one that must not. */
      const noList = async (what: string): Promise<void> => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        assert.deepEqual(await names(), [], what);
      };
      const everything = ['guide/', 'doc.md', 'topics.md', 'data (old).csv', 'pixel.png'];
      await probe(uri, 'scroll', { at: 0 });

      // The address of a link: the folder of the document, then what is typed narrows it down.
      await place('First paragraph.');
      await typeKeys(uri, ' [x](');
      await listIs(everything, 'the folder of the document is listed: folders, documents, the rest, nothing hidden');
      await written('First paragraph. [x]()', 'the parenthesis closed itself');
      await typeKeys(uri, 'to');
      await listIs(['topics.md'], 'typing narrows the list down');
      await press('Enter');
      await written('[x](topics.md)', 'Enter writes the name chosen');
      await closed('and the list goes away');

      // After "#", the sections of the file named.
      await typeKeys(uri, '#');
      await listIs(['topics', 'details'], 'the sections of that file are listed');
      assert.deepEqual(await details(), ['Topics', 'Details'], 'each with its heading');
      await press('ArrowDown');
      await press('Tab');
      await written('[x](topics.md#details)', 'Tab writes the one the arrows chose');

      // A folder, chosen, lists what it holds; a name is written the way a link needs it.
      await place('#details)');
      await typeKeys(uri, ' and [y](gu');
      await listIs(['guide/'], 'a folder is found by its name');
      await press('Enter');
      await listIs(['set up.md'], 'choosing a folder lists what it holds');
      await press('Enter');
      await written('[y](guide/set%20up.md)', 'a space in a name is encoded');
      await closed('the list goes away');
      await typeKeys(uri, '#');
      await listIs(['setting-up', 'install'], 'the file is found again by the name written');
      await press('Escape');
      await closed('Escape closes the list');
      await inSync(uri);
      assert.ok(text().includes('[y](guide/set%20up.md#)'), 'and writes nothing');

      // The sections of the document itself, and pictures first in an image.
      await place('Text.');
      await typeKeys(uri, ' [z](#');
      await listIs(['complete', 'second-section'], 'after "#" alone, the sections of this document');
      assert.deepEqual(await details(), ['Complete', 'Second Section']);
      await press('Enter');
      await written('Text. [z](#complete)', 'the anchor is written');
      await place('[z](#complete)');
      await typeKeys(uri, ' ![i](');
      await listIs(['guide/', 'pixel.png', 'data (old).csv', 'doc.md', 'topics.md'], 'in an image, pictures come before the other files');
      await press('Escape');
      await closed('the list is closed');

      // Footnotes: the notes of the document, and a new one.
      await place('![i]()');
      await typeKeys(uri, ' [^');
      await listIs(['a', '1'], 'after "[^", the notes of the document and a note that does not exist yet');
      assert.deepEqual(await details(), ['Note A', 'New footnote']);
      await press('Enter');
      await written('![i]() [^a]', 'the reference is written');
      assert.equal(text().includes('[^a]]'), false, 'over the bracket that had closed itself');
      await closed('the list goes away');
      await typeKeys(uri, ' [^');
      await listIs(['a', '1'], 'the notes are listed again');
      await press('ArrowDown');
      await press('Enter');
      await written('[^a] [^1]', 'a new note is referred to where the cursor was');
      await until(() => text().endsWith('[^a]: Note A\n\n[^1]: '), 'and started at the end of the document');
      await inSync(uri);
      assert.equal((await probe(uri, 'snapshot')).head, text().length, 'where the cursor now is, for its text to be typed');

      // "/" as the first thing on a line: what can be inserted, also by a command of the extension.
      await probe(uri, 'type', { text: '\n\n/', at: text().indexOf('\n', text().indexOf('Text.')) });
      await until(async () => (await names()).length === 21, 'everything that can be inserted is listed');
      assert.deepEqual((await names()).slice(0, 4), ['Heading 1', 'Heading 2', 'Heading 3', 'Bullet list']);
      assert.deepEqual((await details()).slice(0, 4), ['#', '##', '###', '-'], 'each with the Markdown it writes');
      await typeKeys(uri, 'tab');
      await listIs(['Table', 'Table of contents'], 'typing narrows it down');
      await press('Enter');
      await until(async () => (await editingCell(uri)) === `${HEADER_ROW},0`, 'the table is inserted, with its first cell open');
      await written('| Column 1 | Column 2 |', 'by the command of the extension');
      assert.equal(text().includes('/tab'), false, 'what was typed to ask for it is gone');
      await act(uri, 'press', { key: 'Escape' });
      await until(async () => (await editingCell(uri)) === null, 'the cell is left');

      await inSync(uri);
      await probe(uri, 'type', { text: '\n\n/cau', at: text().length });
      await listIs(['Alert: Caution'], 'an alert is found by its kind');
      await press('Enter');
      await written('\n\n> [!CAUTION]\n> ', 'the alert is written, with the cursor on its second line');
      await until(async () => (await query(uri, '.mv-alert-title')).some((title) => title.text === 'Caution'), 'and drawn');

      // Asked for on an empty line, the list comes up without "/".
      await inSync(uri);
      await probe(uri, 'type', { text: '\n\n', at: text().length });
      await act(uri, 'press', { key: ' ', ctrl: true, selector: '.cm-content' });
      await until(async () => (await names()).length === 21, 'Ctrl+Space on an empty line lists what can be inserted');
      await typeKeys(uri, 'ho');
      await listIs(['Horizontal rule'], 'and what is typed next narrows the list down');
      await press('Enter');
      await until(() => text().endsWith('\n\n---\n\n'), 'the entry chosen is written in place of what was typed');
      await closed('the list is closed');

      // What the extension tells the editor: the workspace and the folder of the document, nothing else.
      assert.deepEqual(await api.suggest(uri, 'paths', ''), ['guide/', 'data (old).csv', 'doc.md', 'pixel.png', 'topics.md'], 'no hidden file');
      assert.ok((await api.suggest(uri, 'paths', '../')).includes('complete/'), 'the folder above is in the workspace');
      assert.ok((await api.suggest(uri, 'paths', '/')).includes('complete/'), 'a path that starts with "/" starts at the workspace folder');
      assert.deepEqual(await api.suggest(uri, 'paths', 'guide/'), ['set up.md']);
      assert.deepEqual(await api.suggest(uri, 'paths', '../../'), [], 'nothing above the workspace');
      assert.deepEqual(await api.suggest(uri, 'paths', '../../../../../../'), []);
      assert.deepEqual(await api.suggest(uri, 'paths', 'file:///'), []);
      assert.deepEqual(await api.suggest(uri, 'paths', 'no-such-folder/'), [], 'a folder that does not exist has nothing');
      assert.deepEqual(await api.suggest(uri, 'sections', 'guide/set%20up.md'), ['setting-up', 'install']);
      assert.deepEqual(await api.suggest(uri, 'sections', '../../outside.md'), [], 'a document outside the workspace is not read');
      assert.deepEqual(await api.suggest(uri, 'sections', 'data%20(old).csv'), [], 'only a Markdown file has sections');

      // The settings of VS Code are followed. The list "/" opens has a switch of its own.
      assert.deepEqual(await settings(), { onType: true, acceptOnEnter: true, paths: true, slash: true, math: true });
      const own = vscode.workspace.getConfiguration('markdownVisual');
      await own.update('slashCommands', false, vscode.ConfigurationTarget.Global);
      try {
        await until(async () => !(await settings()).slash, 'the editor is told that "/" is off');
        await inSync(uri);
        await probe(uri, 'type', { text: '/', at: text().length });
        await noList('"/" is then only a character');
      } finally {
        await own.update('slashCommands', undefined, vscode.ConfigurationTarget.Global);
      }
      await until(async () => (await settings()).slash, 'and that it is on again');

      const markdown = vscode.workspace.getConfiguration('markdown.suggest');
      await markdown.update('paths.enabled', false, vscode.ConfigurationTarget.Global);
      try {
        await until(async () => !(await settings()).paths, 'the editor is told that paths are not suggested');
        assert.deepEqual(await api.suggest(uri, 'paths', ''), [], 'and the extension tells nothing about the project');
        await place('[^a] [^1]');
        await typeKeys(uri, ' [w](');
        await noList('no file is suggested');
        await place('[w]()');
        await typeKeys(uri, ' [^');
        await listIs(['a', '1', '2'], 'while the notes still are');
        await press('Escape');
        await closed('the list is closed');
      } finally {
        await markdown.update('paths.enabled', undefined, vscode.ConfigurationTarget.Global);
      }
      await until(async () => (await settings()).paths, 'and that they are suggested again');

      const editorSettings = vscode.workspace.getConfiguration('editor');
      await editorSettings.update('acceptSuggestionOnEnter', 'off', vscode.ConfigurationTarget.Global);
      try {
        await until(async () => !(await settings()).acceptOnEnter, 'the editor is told that Enter takes no suggestion');
        await place('[w]()');
        await typeKeys(uri, ' [v](to');
        await listIs(['topics.md'], 'the list comes up as before');
        await new Promise((resolve) => setTimeout(resolve, 150));
        await act(uri, 'press', { key: 'Enter', selector: '.cm-content' });
        await written('[v](to\n', 'Enter breaks the line');
        assert.equal(text().includes('[v](topics.md'), false, 'and takes nothing from the list');
      } finally {
        await editorSettings.update('acceptSuggestionOnEnter', undefined, vscode.ConfigurationTarget.Global);
      }
      await until(async () => (await settings()).acceptOnEnter, 'and that it does again');
      // The address is now written over two lines: the link is still drawn once the cursor leaves it.
      await place('First paragraph.');
      await until(async () => (await query(uri, '.mv-link')).some((link) => link.text === 'v'), 'a link whose address ends on the line below is drawn');

      await editorSettings.update('suggestOnTriggerCharacters', false, vscode.ConfigurationTarget.Global);
      try {
        await until(async () => !(await settings()).onType, 'the editor is told that nothing comes up by itself');
        await place('First paragraph.');
        await typeKeys(uri, ' [u](');
        await noList('typing brings no list up');
        await act(uri, 'press', { key: ' ', ctrl: true, selector: '.cm-content' });
        await listIs(everything, 'asked for, the list comes');
        await press('Escape');
        await closed('the list is closed');
      } finally {
        await editorSettings.update('suggestOnTriggerCharacters', undefined, vscode.ConfigurationTarget.Global);
      }
      await until(async () => (await settings()).onType, 'and that they come up again');

      // Every other entry does what its name says, on the line where it was asked for.
      const end = (): number => text().length;
      const entries: [typed: string, name: string, written: string, cursorBeforeEnd: number][] = [
        ['h1', 'Heading 1', '\n\n# ', 0],
        ['h3', 'Heading 3', '\n\n### ', 0],
        ['bul', 'Bullet list', '\n\n- ', 0],
        ['num', 'Numbered list', '\n\n1. ', 0],
        ['task', 'Task list', '\n\n- [ ] ', 0],
        ['quo', 'Block quote', '\n\n> ', 0],
        // The cursor is left after the fence that opens the block, where its language is written.
        ['code', 'Code block', '\n\n```\n\n```', 5],
        // And below the rule, on a line of its own.
        ['rule', 'Horizontal rule', '\n\n---\n\n', 1],
      ];
      for (const [typed, name, expected, beforeEnd] of entries) {
        await inSync(uri);
        await probe(uri, 'type', { text: `\n\n/${typed}`, at: end() });
        await listIs([name], `"/${typed}" finds "${name}"`);
        await press('Enter');
        await until(() => text().endsWith(expected), `"${name}" writes its Markdown in place of what was typed`);
        await inSync(uri);
        assert.equal((await probe(uri, 'snapshot')).head, end() - beforeEnd, `"${name}" leaves the cursor where the text goes`);
      }

      await probe(uri, 'type', { text: '\n\n/foot', at: end() });
      await listIs(['Footnote'], '"/foot" finds the footnote');
      await press('Enter');
      await until(() => text().endsWith('\n\n[^2]\n\n[^2]: '), 'a note is referred to on that line, with the first number that is free, and started at the end');

      // What the extension has the list for: its command is run, and writes where the cursor is.
      await inSync(uri);
      await probe(uri, 'type', { text: '\n\n/dia', at: end() });
      await listIs(['Diagram…'], '"/dia" finds the diagram');
      const before = api.lastPick();
      api.answerPicks(['(nothing)']); // no entry has this label: nothing is chosen, nothing inserted
      await press('Enter');
      await until(() => api.lastPick() !== before && api.lastPick()?.placeHolder === 'Select the kind of diagram', 'the kinds of diagram are offered');
      await inSync(uri);
      assert.ok(text().endsWith('[^2]: \n\n'), 'and what was typed to ask for them is gone');

      await probe(uri, 'type', { text: '/link', at: end() });
      await listIs(['Link to document…'], '"/link" finds the link to a document');
      api.answerPicks(['topics.md', 'Details']);
      await press('Enter');
      await until(() => text().endsWith('[^2]: \n\n[Details](topics.md#details)'), 'the link chosen is written on that line');
      api.answerPicks([]);

      await inSync(uri);
      await probe(uri, 'type', { text: '\n\n/front', at: end() });
      await listIs(['Front matter'], '"/front" finds the front matter');
      await press('Enter');
      await until(() => text().startsWith('---\nproperty:\n---\n\n# Complete\n'), 'the front matter is written at the start of the document');
      await until(async () => (await editingCell(uri)) === '0,0', 'with its first property ready to be named');
      await act(uri, 'press', { key: 'Escape' });
      await until(async () => (await editingCell(uri)) === null, 'the field is left');
      await inSync(uri);
      assert.ok(text().endsWith('[Details](topics.md#details)\n\n'), 'and "/front" is gone from the line it was typed on');
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      // Closed without being saved: the next tests do not carry it along.
      await inSync(uri);
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'while typing, "][" is completed with the labels of the document and a fence with the languages of code',
    async () => {
      const uri = await open('suggest.md');
      const document = documentOf(uri);
      const text = (): string => normalized(document);
      const LIST = '.cm-tooltip-autocomplete';
      const names = async (): Promise<string[]> => (await query(uri, `${LIST} .cm-completionLabel`)).map((found) => found.text);
      const details = async (): Promise<string[]> => (await query(uri, `${LIST} .cm-completionDetail`)).map((found) => found.text);
      const listIs = (expected: string[], what: string): Promise<void> => until(async () => (await names()).join(' | ') === expected.join(' | '), what);
      const closed = (what: string): Promise<void> => until(async () => (await query(uri, LIST)).length === 0, what);
      const written = (expected: string, what: string): Promise<void> => until(() => text().includes(expected), what);
      /** A key pressed while the list is open, after its first moments on screen, in which it takes none. */
      const press = async (key: string): Promise<void> => {
        await new Promise((resolve) => setTimeout(resolve, 150));
        assert.equal(await act(uri, 'press', { key, selector: '.cm-content' }), true, `${key} is taken by the list`);
      };
      /** The time a list takes to come up, given to one that must not. */
      const noList = async (what: string): Promise<void> => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        assert.deepEqual(await names(), [], what);
      };
      await probe(uri, 'scroll', { at: 0 });

      // After "][", the labels the document gives an address to, each with its address.
      await inSync(uri);
      await probe(uri, 'select', { anchor: text().indexOf('A paragraph.') + 12 });
      await typeKeys(uri, ' [see][');
      await listIs(['Guide', 'The Site'], 'the labels of the document are listed');
      assert.deepEqual(await details(), ['other.md', 'https://example.com/a'], 'each with its address');
      await written('A paragraph. [see][]', 'the bracket closed itself');
      await typeKeys(uri, 'si');
      await listIs(['The Site'], 'typing narrows the list down, whatever its case');
      await press('Enter');
      await written('A paragraph. [see][The Site]', 'Enter writes the label chosen');
      assert.equal(text().includes('[The Site]]'), false, 'over the bracket that had closed itself');
      await closed('and the list goes away');
      await probe(uri, 'select', { anchor: 0 });
      await until(async () => (await query(uri, '.mv-link')).some((link) => link.text === 'see'), 'the link takes its address from the label, and is drawn');

      // After the fence that opens a block of code, its language: once a letter is typed.
      await inSync(uri);
      await probe(uri, 'type', { text: '\n', at: text().length });
      await typeKeys(uri, '```');
      await noList('a fence alone brings up no list');
      await typeKeys(uri, 'pyt');
      await listIs(['python'], 'the languages that start with what is typed are listed');
      assert.deepEqual(await details(), ['Python']);
      await press('Enter');
      await written('```python', 'Enter writes the name chosen');
      await closed('and the list goes away');

      // A name that is complete brings up no list, and Enter breaks the line. Asked for, the list comes.
      await inSync(uri);
      await probe(uri, 'type', { text: '\ncode\n```\n\n', at: text().length });
      await typeKeys(uri, '```j');
      await until(async () => (await names()).includes('javascript'), 'a letter brings up the languages that start with it');
      await typeKeys(uri, 's');
      await noList('what is typed is now a name: the list goes away');
      await act(uri, 'press', { key: ' ', ctrl: true, selector: '.cm-content' });
      await listIs(['js', 'json', 'jsonld', 'jsx'], 'asked for, the names that start with it are listed');
      await press('Escape');
      await closed('Escape closes the list');
      await act(uri, 'press', { key: 'Enter', selector: '.cm-content' });
      await written('```js\n', 'and Enter breaks the line');
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      // Closed without being saved: the next tests do not carry it along.
      await inSync(uri);
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    '"/" after the mark of a quote or the marker of a list item lists what fits there, and writes it inside the quote or the item',
    async () => {
      const uri = await open('slash.md');
      const document = documentOf(uri);
      const text = (): string => normalized(document);
      const LIST = '.cm-tooltip-autocomplete';
      const names = async (): Promise<string[]> => (await query(uri, `${LIST} .cm-completionLabel`)).map((found) => found.text);
      const listIs = (expected: string[], what: string): Promise<void> => until(async () => (await names()).join(' | ') === expected.join(' | '), what);
      const written = (expected: string, what: string): Promise<void> => until(() => text().includes(expected), what);
      /** A key pressed while the list is open, after its first moments on screen, in which it takes none. */
      const press = async (key: string): Promise<void> => {
        await new Promise((resolve) => setTimeout(resolve, 150));
        assert.equal(await act(uri, 'press', { key, selector: '.cm-content' }), true, `${key} is taken by the list`);
      };
      /** The time a list takes to come up, given to one that must not. */
      const noList = async (what: string): Promise<void> => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        assert.deepEqual(await names(), [], what);
      };
      const place = async (at: number): Promise<void> => {
        await inSync(uri);
        await probe(uri, 'select', { anchor: at });
      };
      await probe(uri, 'scroll', { at: 0 });

      // In a quote, below its first line: everything but what belongs to the document as a whole, and no alert.
      await place(text().indexOf('> \n') + 2);
      await typeKeys(uri, '/');
      await until(async () => (await names()).length === 14, 'what fits a line of a quote is listed');
      const inQuote = await names();
      assert.deepEqual(inQuote.slice(0, 4), ['Heading 1', 'Heading 2', 'Heading 3', 'Bullet list']);
      assert.equal(inQuote.includes('Table of contents') || inQuote.includes('Front matter') || inQuote.includes('Alert: Note'), false);
      await typeKeys(uri, 'tab');
      await listIs(['Table'], 'typing narrows it down');
      await press('Enter');
      await until(async () => (await editingCell(uri)) === `${HEADER_ROW},0`, 'the table is inserted, with its first cell open');
      await written('> A quote.\n>\n> | Column 1 | Column 2 |\n> | --- | --- |\n> |  |  |\n', 'in the quote, below an empty line of it');
      assert.equal(text().includes('/tab'), false, 'what was typed to ask for it is gone');
      assert.equal((await query(uri, '.mv-table')).length, 1, 'and it is drawn there');
      await act(uri, 'press', { key: 'Escape' });
      await until(async () => (await editingCell(uri)) === null, 'the cell is left');

      // After the marker of a list item: what can start on its line.
      await place(text().indexOf('- \n') + 2);
      await typeKeys(uri, '/');
      await listIs(
        ['Block quote', 'Code block', 'Alert: Note', 'Alert: Tip', 'Alert: Important', 'Alert: Warning', 'Alert: Caution', 'Footnote', 'Link to document…'],
        'what fits the line of a marker is listed',
      );
      await typeKeys(uri, 'code');
      await listIs(['Code block'], 'typing narrows it down');
      await press('Enter');
      await written('- First item\n- ```\n  \n  ```\n', 'the block starts after the marker, and its other lines are set in as the text of the item is');
      await inSync(uri);
      assert.equal((await probe(uri, 'snapshot')).head, text().indexOf('- ```\n') + 5, 'with the cursor after the fence, where the language goes');
      await typeKeys(uri, 'pyt');
      await listIs(['python'], 'and the languages are suggested there');
      await press('Enter');
      await written('- ```python\n  \n  ```\n', 'the language is written');
      await until(async () => (await query(uri, '.cm-line.mv-codeblock')).length === 3, 'the block is drawn, and ends at its second fence');
      assert.equal((await query(uri, '.cm-line.mv-codeblock')).some((line) => line.text.includes('End.')), false);

      // On the first line of a quote an alert is offered: its mark makes an alert of the quote.
      await inSync(uri);
      await probe(uri, 'type', { text: '\n> /warn', at: text().length });
      await listIs(['Alert: Warning'], 'an alert is found on the first line of a quote');
      await press('Enter');
      await until(() => text().endsWith('\n> [!WARNING]\n> '), 'the mark is written after the mark of the quote, and the cursor goes to the line below');
      await until(async () => (await query(uri, '.mv-alert-title')).some((title) => title.text === 'Warning'), 'and the alert is drawn');
      await typeKeys(uri, 'Careful.');
      await written('> [!WARNING]\n> Careful.', 'what is typed next is the text of the alert');

      // A heading is written after the mark of a quote; after the marker of a list item it is not offered.
      await inSync(uri);
      await probe(uri, 'type', { text: '\n\n> /h2', at: text().length });
      await listIs(['Heading 2'], 'a heading is found in a quote');
      await press('Enter');
      await until(() => text().endsWith('\n\n> ## '), 'and written after the mark of the quote');
      await inSync(uri);
      await probe(uri, 'type', { text: 'Quoted\n\n- /h', at: text().length });
      await noList('after the marker of a list item, no heading and no rule');
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      // Closed without being saved: the next tests do not carry it along.
      await inSync(uri);
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'HTML of the closed list is drawn, the rest stays as text, and a section opens and closes without changing the document',
    async () => {
      const uri = await open('html.md');
      const document = documentOf(uri);
      const before = normalized(document);
      const found = (selector: string): Promise<Described[]> => query(uri, selector);
      const texts = async (selector: string): Promise<string[]> => (await found(selector)).map((element) => element.text);
      const count = async (selector: string): Promise<number> => (await found(selector)).length;
      const lines = (): Promise<string[]> => texts('.cm-line');
      const at = (words: string): number => {
        const place = normalized(document).indexOf(words);
        assert.ok(place >= 0, `the document has "${words}"`);
        return place;
      };
      const cursor = async (): Promise<number> => (await probe(uri, 'snapshot')).head;
      /** Whether each section on the page is open, in the order they are written. */
      const sections = async (): Promise<boolean[]> => (await found('.mv-details')).map((row) => row.classes.includes('mv-details-open'));
      /** The tables drawn: one below the sections, one inside the first section. */
      const tables = async (): Promise<number> => (await probe(uri, 'snapshot')).tables;
      const hiddenShown = async (): Promise<boolean> => (await lines()).includes('Hidden paragraph.');
      const unchanged = (why: string): void => {
        assert.equal(normalized(document), before, why);
        assert.equal(document.isDirty, false, why);
      };
      // The view opens where it was left: the cursor and the view go to the title.
      await probe(uri, 'select', { anchor: 0 });
      await probe(uri, 'scroll', { at: 0 });
      await probe(uri, 'settle');

      // In the text: an element of the list is drawn and its tags are put away.
      assert.ok((await lines()).includes('Press Ctrl, H2O, x2, under, marked and small.'), 'the tags of what is drawn are not shown');
      const elements: [string, string][] = [
        ['kbd', 'Ctrl'],
        ['sub', '2'],
        ['sup', '2'],
        ['u', 'under'],
        ['mark', 'marked'],
        ['small', 'small'],
      ];
      for (const [name, words] of elements) assert.deepEqual(await texts(`.cm-line .mv-${name}`), [words], `<${name}> in the text`);
      assert.equal(await count('.cm-line .mv-br > br'), 1, '<br> breaks the line it is in');
      assert.ok((await lines()).includes('First linesecond line.'));
      assert.equal(await count('.cm-line img.mv-image[alt="Dot"][style*="width: 24px"][style*="height: 12px"]'), 1, 'a picture takes the size written for it');
      assert.deepEqual((await probe(uri, 'snapshot')).images, [true], 'and is loaded from the workspace');
      assert.deepEqual(
        (await found('.cm-line [data-href]')).map((link) => [link.text, link.data.href]),
        [['the top', '#html-page']],
        '<a href> is a link like any other',
      );
      assert.ok((await lines()).includes('A <span style="color: red">span</span> stays as text.'), 'an element that is not on the list is shown as it is written');
      assert.equal(await count('.cm-content [style*="red"]'), 0, 'and nothing of it reaches the page');
      await probe(uri, 'select', { anchor: at('Ctrl</kbd>') + 2 });
      assert.ok((await lines()).includes('Press <kbd>Ctrl</kbd>, H2O, x2, under, marked and small.'), 'with the cursor in an element, its tags are shown');
      assert.deepEqual(await texts('.cm-line .mv-kbd'), ['Ctrl'], 'and it stays drawn');
      await probe(uri, 'select', { anchor: 0 });

      // In the cells of a table, the same elements; the first section is closed, so one table is drawn.
      assert.deepEqual(await texts('.mv-table kbd.mv-kbd'), ['K']);
      assert.deepEqual(await texts('.mv-table sub.mv-sub'), ['2']);
      assert.equal(await count(`${cell(0, 1)} br`), 1);
      assert.deepEqual(await texts(cell(1, 0)), ['<span>plain</span>'], 'what is not on the list is text there too');
      assert.deepEqual(
        (await found('.mv-table [data-href]')).map((link) => [link.text, link.data.href]),
        [['cell link', '#html-page']],
      );

      // On lines of its own: a block whose elements are all on the list is drawn in place of its lines.
      assert.deepEqual(await texts('.mv-html-block'), ['Centred bold and the hidden part.', 'Plain HTML inside.']);
      assert.deepEqual(await texts('.mv-html-block > p.mv-align-center'), ['Centred bold and the hidden part.'], 'aligned as it asks');
      assert.deepEqual(await texts('.mv-html-block strong.mv-strong'), ['bold'], '<b> is drawn as what Markdown has for it');
      assert.equal((await found('.mv-html-block'))[0]?.title, 'Edit HTML code');
      assert.equal((await lines()).some((line) => line.includes('<p')), false, 'its lines are not shown');
      await act(uri, 'click', { selector: '.mv-html-block', index: 0, events: ['mousedown'] });
      await until(async () => (await count('.mv-html-live')) === 1, 'a click opens the block: its code shows, with the drawing below it');
      assert.ok((await lines()).includes('<p align="center">Centred <b>bold</b> and <a href="#hidden-part">the hidden part</a>.</p>'));
      assert.equal(await cursor(), at('<p align="center">'), 'and the cursor is in the code');
      await probe(uri, 'select', { anchor: 0 });
      await until(async () => (await count('.mv-html-live')) === 0, 'the code is put away when the cursor leaves');

      // A section is closed unless it is written open, and what a closed one holds is not on the page.
      assert.deepEqual(await texts('.mv-details-summary'), ['More to see', 'Open section']);
      assert.deepEqual(await sections(), [false, true]);
      assert.deepEqual((await found('.mv-details-toggle')).map((mark) => mark.title), ['Expand', 'Collapse']);
      assert.equal(await count('.mv-details-toggle[role="button"][aria-expanded="false"]'), 1, 'the mark says which it is to a screen reader');
      assert.equal(await count('.mv-details-toggle[role="button"][aria-expanded="true"]'), 1);
      assert.equal(await hiddenShown(), false);
      assert.equal(await tables(), 1, 'nor is its table drawn');

      // A click on the mark opens and closes.
      const mark = (index: number): Promise<unknown> => act(uri, 'click', { selector: '.mv-details-toggle', index, events: ['mousedown'] });
      await mark(0);
      await until(async () => (await tables()) === 2, 'a click on the mark opens the section');
      assert.deepEqual(await sections(), [true, true]);
      assert.equal(await hiddenShown(), true);
      assert.ok((await lines()).includes('Hidden Part'), 'what it holds is Markdown like the rest');
      await mark(0);
      await until(async () => (await tables()) === 1, 'and another click closes it');
      assert.deepEqual(await sections(), [false, true]);
      await mark(1);
      await until(async () => (await count('.mv-html-block')) === 1, 'a section written open closes the same way');
      assert.deepEqual(await sections(), [false, false]);
      await mark(1);
      await until(async () => (await count('.mv-html-block')) === 2, 'and opens again');
      // A cursor is never left in what is hidden.
      await mark(0);
      await until(async () => (await tables()) === 2, 'the first section is open again');
      await probe(uri, 'select', { anchor: at('Hidden paragraph.') + 6 });
      await mark(0);
      await until(async () => (await tables()) === 1, 'closed with the cursor in it');
      assert.equal(await cursor(), at('</details>') + '</details>'.length + 1, 'the cursor goes to the first place after the section');
      unchanged('opening and closing changes nothing in the document');

      // The keys that fold and unfold in VS Code, as the keyboard of each system sends them: on a
      // Mac, Option makes the bracket keys type quotation marks; elsewhere, Shift makes them type braces.
      const BRACKET_LEFT = 219;
      const BRACKET_RIGHT = 221;
      const mac = process.platform === 'darwin';
      const fold = mac
        ? { key: String.fromCodePoint(0x201c), keyCode: BRACKET_LEFT, mod: true, alt: true }
        : { key: '{', keyCode: BRACKET_LEFT, mod: true, shift: true };
      const unfold = mac
        ? { key: String.fromCodePoint(0x2018), keyCode: BRACKET_RIGHT, mod: true, alt: true }
        : { key: '}', keyCode: BRACKET_RIGHT, mod: true, shift: true };
      const press = (keys: Record<string, unknown>): Promise<unknown> => act(uri, 'press', { ...keys, selector: '.cm-content' });
      await probe(uri, 'select', { anchor: at('<summary>More') + 3 });
      assert.ok((await lines()).includes('<summary>More <b>to see</b></summary>'), 'with the cursor on them, the first lines of a section are shown as written');
      assert.equal(await press(unfold), true, 'the key that unfolds is taken by the editor');
      await until(async () => (await tables()) === 2, 'and opens the section the cursor is on');
      await probe(uri, 'select', { anchor: at('Hidden paragraph.') + 6 });
      assert.equal(await press(fold), true, 'the key that folds is taken too');
      await until(async () => (await tables()) === 1, 'and closes the section the cursor is in');
      assert.equal(await cursor(), at('</summary>') + '</summary>'.length, 'leaving the cursor at the end of its first lines');
      // With the section closed, the same key goes on to the heading the section is under.
      const foldedHeadings = async (): Promise<string[]> => (await probe(uri, 'snapshot')).folded;
      assert.equal(await press(fold), true, 'pressed again, the key folds what the heading above the section holds');
      await until(async () => (await foldedHeadings()).join() === '# HTML Page', 'the title is folded');
      assert.equal(await press(fold), false, 'with nothing left to close or to fold, the key is left to VS Code');
      assert.equal(await press(unfold), true, 'and the other key unfolds the title');
      await until(async () => (await foldedHeadings()).length === 0, 'nothing is folded');
      await until(async () => (await sections()).join() === 'false,true', 'the section itself stays closed');
      unchanged('nor do the keys change the document');

      // A link to a heading inside a closed section opens the section. While editing, the link of
      // a block is followed with the key of links, like any other.
      await probe(uri, 'select', { anchor: 0 });
      assert.deepEqual(await sections(), [false, true]);
      const blockLink = '.mv-html-block [data-href="#hidden-part"]';
      await act(uri, 'click', { selector: blockLink, events: ['click'] });
      assert.equal(await tables(), 1, 'a plain click on the link of a block follows nothing');
      await act(uri, 'click', { selector: blockLink, mod: true, events: ['click'] });
      await until(async () => (await tables()) === 2, 'with the key of links it is followed, and the section opens');
      assert.deepEqual(await sections(), [true, true]);

      // Where nothing is edited, the whole line of a summary opens and closes its section, a block
      // does not open and a plain click follows its link.
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'the view is in reading mode');
      const summary = (index: number): Promise<unknown> => act(uri, 'click', { selector: '.mv-details-summary', index, events: ['mousedown'] });
      await summary(0);
      await until(async () => (await tables()) === 1, 'a click on the summary closes the section');
      assert.deepEqual(await sections(), [false, true]);
      assert.equal((await found('.mv-html-block'))[0]?.title, '', 'a block does not offer to be edited');
      await act(uri, 'click', { selector: '.mv-html-block', index: 0, events: ['mousedown'] });
      assert.equal(await count('.mv-html-live'), 0, 'and does not open');
      assert.equal((await lines()).some((line) => line.includes('<p')), false);
      await act(uri, 'click', { selector: blockLink, events: ['click'] });
      await until(async () => (await tables()) === 2, 'a plain click follows the link of a block');
      await summary(0);
      await until(async () => (await tables()) === 1, 'and the section closes again');
      unchanged('none of this changed the document');
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'back to editing');

      // A section typed by hand is open while it is written, and stays open.
      const typed = '\n<details>\n<summary>Typed</summary>\n\nTyped inside.\n\n</details>';
      const typedRow = async (): Promise<Described | undefined> => (await found('.mv-details')).find((row) => row.text === 'Typed');
      await probe(uri, 'type', { at: before.length, text: typed.slice(0, -1) });
      await probe(uri, 'scroll', { at: before.length });
      assert.equal(await typedRow(), undefined, 'not a section before its last line is complete');
      await probe(uri, 'type', { text: '>' });
      await until(async () => (await typedRow()) !== undefined, 'the last character makes it a section');
      assert.equal((await typedRow())?.classes.includes('mv-details-open'), true, 'which is open');
      assert.ok((await lines()).includes('Typed inside.'));
      await probe(uri, 'select', { anchor: 0 });
      assert.equal((await typedRow())?.classes.includes('mv-details-open'), true, 'and stays open when the cursor leaves');
      assert.ok((await lines()).includes('Typed inside.'));

      // A block that is given an element off the list is no longer drawn: its lines stay as written.
      await probe(uri, 'scroll', { at: 0 });
      const centred = at('Centred');
      await probe(uri, 'replace', { from: centred, to: centred + 'Centred'.length, text: '<span>Centred</span>' });
      const asWritten = '<p align="center"><span>Centred</span> <b>bold</b> and <a href="#hidden-part">the hidden part</a>.</p>';
      await until(async () => (await lines()).includes(asWritten), 'the block is shown as text');
      assert.equal(await count('.mv-html-block > p.mv-align-center'), 0);

      await inSync(uri);
      assert.equal(normalized(document), before.replace('Centred', '<span>Centred</span>') + typed, 'the document holds what was typed, and nothing else');
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      // Closed without being saved: the next tests do not carry it along.
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'a table, a list and text kept as it is written, of HTML, are drawn, and a click on one shows its code',
    async () => {
      const uri = await open('html-tables.md');
      const document = documentOf(uri);
      const before = normalized(document);
      const found = (selector: string): Promise<Described[]> => query(uri, selector);
      const texts = async (selector: string): Promise<string[]> => (await found(selector)).map((element) => element.text);
      const count = async (selector: string): Promise<number> => (await found(selector)).length;
      const lines = (): Promise<string[]> => texts('.cm-line');
      const at = (words: string): number => {
        const place = before.indexOf(words);
        assert.ok(place >= 0, `the document has "${words}"`);
        return place;
      };
      // The view opens where it was left: the cursor and the view go to the title.
      await probe(uri, 'select', { anchor: 0 });
      await probe(uri, 'scroll', { at: 0 });
      await probe(uri, 'settle');

      // On lines of its own: the table, the list and the text kept as it is written are drawn.
      assert.equal(await count('.mv-html-block'), 3);
      assert.equal(await count('.mv-html-block .mv-html-table-centered > table.mv-html-table'), 1, 'the table stands in the middle, as it asks');
      assert.deepEqual(await texts('.mv-html-table > caption'), ['Sales in 2024']);
      assert.deepEqual(await texts('.mv-html-table > caption strong.mv-strong'), ['2024']);
      assert.deepEqual(await texts('.mv-html-table > thead > tr > th'), ['Item', 'Price', 'Notes']);
      assert.deepEqual(await texts('.mv-html-table .mv-align-right'), ['Price', '1.00', '3.50'], 'a cell is aligned as it asks');
      assert.deepEqual(await texts('.mv-html-table > tbody > tr > td[rowspan="2"]'), ['A'], 'and takes the rows it says');
      assert.deepEqual(await texts('.mv-html-table > tbody > tr > td[colspan="2"].mv-align-center'), ['joined'], 'and the columns it says');
      assert.deepEqual(await texts('.mv-html-table td > ul.mv-html-list > li'), ['one', 'two Ctrl'], 'an item of a list ends where the next one starts');
      assert.deepEqual(await texts('.mv-html-table kbd.mv-kbd'), ['Ctrl']);
      assert.deepEqual(await texts('.mv-html-table > tfoot > tr > td'), ['Total', '3.50', 'the top']);
      assert.deepEqual(
        (await found('.mv-html-table [data-href]')).map((link) => [link.text, link.data.href]),
        [['the top', '#html-tables']],
      );
      assert.equal(await count('.mv-html-block [style], .mv-html-block [onclick]'), 0, 'nothing of a cell reaches the page but what is on the list');
      assert.equal(await count('.mv-html-block > ol.mv-html-list[start="3"] > li'), 2, 'a numbered list starts where it says');
      assert.deepEqual(await texts('.mv-html-block > ol.mv-html-list > li > ul.mv-html-list > li'), ['inside']);
      assert.deepEqual(await texts('.mv-html-block > pre.mv-html-pre'), ['kept  as\n\n    it is\n'], 'text is kept with its spaces and its empty line');
      assert.deepEqual(await texts('.mv-html-block > pre.mv-html-pre > strong.mv-strong'), ['is']);
      assert.equal((await lines()).some((line) => line.includes('<caption>') || line.includes('<ol') || line.includes('<pre>')), false, 'the lines of what is drawn are not shown');
      // A table with an element that is not on the list stays as the text it is written in.
      assert.ok((await lines()).includes('<tr><td><span style="color: red">off the list</span></td></tr>'));
      assert.equal(await count('.cm-content [style*="red"]'), 0, 'and nothing of it reaches the page');

      // In a cell of a table of Markdown a list is written as HTML, and its items are read as Markdown.
      assert.deepEqual(await texts(`${cell(0, 1)} > ul.mv-html-list > li`), ['bold', 'link', 'other']);
      assert.deepEqual(await texts(`${cell(0, 1)} ul.mv-html-list strong.mv-strong`), ['bold']);
      assert.deepEqual(
        (await found(`${cell(0, 1)} [data-href]`)).map((link) => [link.text, link.data.href]),
        [['link', '#html-tables']],
      );
      assert.deepEqual(await texts(cell(0, 1)), ['boldlinkother'], 'the space written between two lists is not a line of its own');
      assert.deepEqual(await texts(`${cell(1, 0)} > ol.mv-html-list[start="5"] > li`), ['five']);
      assert.deepEqual(await texts(cell(1, 0)), ['beforefiveafter']);
      assert.deepEqual(await texts(cell(1, 1)), ['<ul><li>never closed'], 'a list that is not closed stays as it is written');

      // A click on what is drawn shows its code, with the drawing below it.
      assert.equal((await found('.mv-html-block'))[0]?.title, 'Edit HTML code');
      await act(uri, 'click', { selector: '.mv-html-table td', index: 0, events: ['mousedown'] });
      await until(async () => (await count('.mv-html-live')) === 1, 'a click on a cell opens the table');
      assert.ok((await lines()).includes('<table align="center">'));
      assert.equal((await probe(uri, 'snapshot')).head, at('<table align="center">'), 'and the cursor is at the start of its code');
      assert.equal(await count('.mv-html-live .mv-html-table'), 1, 'the table is drawn below its code');
      // What is typed in the code is drawn at once; an element that is not on the list leaves the code alone.
      const joined = at('>joined<') + 1;
      await probe(uri, 'replace', { from: joined, to: joined + 'joined'.length, text: 'together' });
      await until(async () => (await texts('.mv-html-live td[colspan="2"]')).join() === 'together', 'the drawing follows the code');
      await probe(uri, 'replace', { from: joined, to: joined + 'together'.length, text: '<span>x</span>' });
      await until(async () => (await count('.mv-html-table')) === 0, 'with an element that is not on the list, the table is not drawn');
      assert.equal(await count('.mv-html-block'), 2);
      await probe(uri, 'replace', { from: joined, to: joined + '<span>x</span>'.length, text: 'joined' });
      await until(async () => (await count('.mv-html-table')) === 1, 'and is drawn again without it');
      await probe(uri, 'select', { anchor: 0 });
      await until(async () => (await count('.mv-html-live')) === 0, 'the code is put away when the cursor leaves');
      assert.equal(await count('.mv-html-block'), 3);
      await inSync(uri);
      assert.equal(normalized(document), before, 'the document is what it was');

      // Copied as formatted text and exported, the table goes with its caption, its parts and its cells.
      await probe(uri, 'select', { anchor: at('<table align="center">'), head: at('</table>') + '</table>'.length });
      const copy = (await api.request(uri, 'copyFormatted')) as { done: boolean; html: string };
      assert.equal(copy.done, true, 'the page answers the copy');
      const CELL = 'border:1px solid #999;padding:4px 8px';
      assert.ok(copy.html.startsWith('<table style="border-collapse:collapse;margin-left:auto;margin-right:auto"><caption>Sales in <strong>2024</strong></caption><thead><tr>'), copy.html);
      assert.ok(copy.html.includes(`<td rowspan="2" style="${CELL}">A</td>`), copy.html);
      assert.ok(copy.html.includes(`<td colspan="2" style="${CELL};text-align:center">joined</td>`), copy.html);
      assert.ok(copy.html.includes('<ul><li>one</li><li>two <kbd>Ctrl</kbd></li></ul>'), copy.html);
      assert.equal(/onclick|color: red/.test(copy.html), false, 'with nothing of the document but what is on the list');
      await probe(uri, 'select', { anchor: 0 });
      const page = (await api.request(uri, 'exportPage', { name: 'tables' })) as string;
      assert.ok(page.includes('<table class="centered"><caption>Sales in <strong>2024</strong></caption><thead><tr><th>Item</th><th style="text-align:right">Price</th><th>Notes</th></tr></thead>'), 'the table is in the page');
      assert.ok(page.includes('<td colspan="2" style="text-align:center">joined</td>'));
      assert.ok(page.includes('<tfoot><tr><td>Total</td><td style="text-align:right">3.50</td><td><a href="#html-tables">the top</a></td></tr></tfoot></table>'));
      assert.ok(page.includes('<ol start="3"><li>three</li><li>four\n    <ul><li>inside</li></ul></li></ol>'), 'and so is the list');
      assert.ok(page.includes('<pre>kept  as\n\n    it <strong>is</strong>\n</pre>'), 'and the text kept as it is written');
      assert.ok(page.includes('<td><ul><li><strong>bold</strong></li><li><a href="#html-tables">link</a></li></ul> <ul><li>other</li></ul></td>'), 'and the lists of a cell');
      assert.equal(/onclick|<span/.test(page), false, 'with nothing of the document but what is on the list');

      // Where nothing is edited, a click opens nothing.
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'the view is in reading mode');
      assert.equal((await found('.mv-html-block'))[0]?.title, '', 'what is drawn does not offer to be edited');
      await act(uri, 'click', { selector: '.mv-html-table td', index: 0, events: ['mousedown'] });
      assert.equal(await count('.mv-html-live'), 0);
      assert.equal(await count('.mv-html-block'), 3);
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'back to editing');
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      // Closed without being saved: the next tests do not carry it along.
      await inSync(uri);
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'a table too wide for the text keeps its words whole and scrolls sideways, and a cell opened in it leaves the columns where they are',
    async () => {
      const uri = await open('wide-tables.md');
      const document = documentOf(uri);
      const before = normalized(document);
      interface Layout {
        box: number;
        width: number;
        scrolls: boolean;
        columns: number[];
        cut: string[];
      }
      const layout = (selector: string, index = 0): Promise<Layout> => api.request(uri, 'tableLayout', { selector, index }) as Promise<Layout>;
      await probe(uri, 'select', { anchor: 0 });
      await probe(uri, 'scroll', { at: 0 });
      await probe(uri, 'settle');

      // Sixteen columns of a long word each do not fit in the text: no word is cut to make them
      // fit, as the lines of the editor would cut it. The table is wider than its box, and scrolls in it.
      const wide = await layout('.mv-table');
      assert.equal(wide.columns.length, 16);
      assert.deepEqual(wide.cut, [], 'no word of a cell is cut in the middle');
      assert.ok(wide.scrolls && wide.width > wide.box, `the table (${wide.width}) scrolls sideways in its box (${wide.box})`);
      // The same columns written as HTML.
      const html = await layout('.mv-html-table');
      assert.equal(html.columns.length, 16);
      assert.deepEqual(html.cut, [], 'nor is a word of a table of HTML');
      assert.ok(html.scrolls && html.width > html.box, `the table of HTML (${html.width}) scrolls sideways in its box (${html.box})`);
      // A table that fits is not made to scroll: its lines break where there is a space.
      const narrow = await layout('.mv-table', 1);
      assert.equal(narrow.columns.length, 3);
      assert.deepEqual(narrow.cut, []);
      assert.equal(narrow.scrolls, false, 'a table that fits does not scroll');

      // A cell is opened that shows the widest word of its column and is written as a link with a
      // long address: what is written is shown, and no column moves.
      await act(uri, 'click', { selector: cell(0, 1), events: ['mousedown'] });
      assert.equal(await editingCell(uri), '0,1');
      const [written] = await query(uri, '.mv-cell-editing');
      assert.ok(written?.text.startsWith('[Incomprehensibilities](https://example.com/a/long/address/'), 'the cell shows what is written in it');
      assert.deepEqual((await layout('.mv-table')).columns, wide.columns, 'opening the cell moves no column');
      // Escape puts it away: the table is as it was drawn, and the document was not touched.
      await act(uri, 'press', { key: 'Escape' });
      assert.equal(await editingCell(uri), null);
      assert.deepEqual(await layout('.mv-table'), wide, 'the table is as it was');
      await inSync(uri);
      assert.equal(normalized(document), before);

      // A word longer than any other of its column, written in a cell, is whole once the cell is
      // closed: the column grows to hold it.
      const longest = 'Pneumonoultramicroscopicsilicovolcanoconiosis';
      assert.equal(await api.request(uri, 'tableCell', { table: 0, row: 1, column: 0, text: longest }), true);
      await until(() => document.getText().includes(`| ${longest} |`), 'the cell is rewritten');
      await inSync(uri);
      await until(async () => (await layout('.mv-table')).columns[0]! > wide.columns[0]!, 'the column of the word is wider');
      assert.deepEqual((await layout('.mv-table')).cut, [], 'and the word is whole');
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      // Closed without being saved: the next tests do not carry it along.
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'code nested deeper than the editor keeps a tree for is shown without colours, and the rest of the document as ever',
    async () => {
      const uri = await open('deep-code.md');
      const document = documentOf(uri);
      const before = normalized(document);
      const at = (words: string): number => {
        const place = before.indexOf(words);
        assert.ok(place >= 0, `the document has ${words}`);
        return place;
      };
      /** What is written in the parts of the code in sight that have a colour of their own. */
      const coloured = async (): Promise<string[]> => (await query(uri, '.mv-codeblock span')).map((part) => part.text);
      /** The lines of code in sight. */
      const code = async (): Promise<string> => (await query(uri, '.mv-codeblock')).map((line) => line.text).join('\n');
      await probe(uri, 'select', { anchor: 0 });
      await probe(uri, 'scroll', { at: 0 });
      await probe(uri, 'settle');

      // A thousand levels are within what the editor keeps: the text between quotes has its colour.
      await until(async () => (await coloured()).includes('"shallow"'), 'code within the limit has its colours');
      // The whole document is read, the block of thirty thousand parentheses that never close
      // included: the heading after it is drawn, and so is what the paragraph marks.
      await probe(uri, 'scroll', { at: at('## After') });
      await until(async () => (await query(uri, '.mv-heading')).some((line) => line.text.includes('After')), 'the heading after the blocks is drawn');
      await until(async () => (await query(uri, '.mv-strong')).some((part) => part.text === 'bold'), 'and the paragraph after it');
      // Past the limit a block is read as text. It is all there, and nothing in it has a colour.
      await probe(uri, 'scroll', { at: at('"deep"') - 1600 });
      await until(async () => (await code()).includes('"deep"'), 'the block past the limit is in sight');
      assert.equal((await coloured()).includes('"deep"'), false, 'the code past the limit has no colours');
      await probe(uri, 'scroll', { at: 0 });
      await until(async () => (await coloured()).includes('"shallow"'), 'the one within it still has');

      // The document is written in as any other, in such a block and after it.
      const inside = at('"deep"');
      await probe(uri, 'type', { text: '((', at: inside });
      await probe(uri, 'type', { text: 'Typed after the blocks.\n', at: before.length + 2 });
      await until(() => normalized(document) === `${before.slice(0, inside)}((${before.slice(inside)}Typed after the blocks.\n`, 'what is typed reaches the document');
      await inSync(uri);
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      // Closed without being saved: the next tests do not carry it along.
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'quotes and lists nested thousands of levels deep are read as deep as blocks go, emphasis is drawn only so deep, and the code around them keeps its colours',
    async () => {
      const uri = await open('deep-markdown.md');
      const document = documentOf(uri);
      const before = normalized(document);
      const at = (words: string): number => {
        const place = before.indexOf(words);
        assert.ok(place >= 0, `the document has ${words}`);
        return place;
      };
      /** What is written in the parts of the code in sight that have a colour of their own. */
      const coloured = async (): Promise<string[]> => (await query(uri, '.mv-codeblock span')).map((part) => part.text);
      const tree = (): Promise<{ levels: number; length: number; read: boolean }> =>
        api.request(uri, 'tree') as Promise<{ levels: number; length: number; read: boolean }>;
      await probe(uri, 'select', { anchor: 0 });
      await probe(uri, 'scroll', { at: 0 });
      await probe(uri, 'settle');
      await until(async () => (await coloured()).includes('"first"'), 'the code before the quotes has its colours');

      // The line of eight thousand marks comes into sight. It is a quote, and what is past the
      // hundredth mark is its text.
      await probe(uri, 'scroll', { at: at(' quoted') });
      await until(async () => (await query(uri, '.cm-line.mv-quote')).some((line) => line.text.includes('quoted')), 'the quote is drawn');
      const quote = (await query(uri, '.cm-line.mv-quote')).find((line) => line.text.includes('quoted'))!;
      assert.ok(quote.text.includes('>>>> quoted'), 'the marks past the limit are text');
      await until(async () => (await query(uri, '.cm-line.mv-quote .mv-strong')).some((part) => part.text === 'bold'), 'and it is read as any text is');

      // Emphasis three hundred levels deep is drawn thirty-two deep: each level is an element
      // inside the one before on the page, and what is deeper is left as it is written.
      await probe(uri, 'scroll', { at: at('*a *a') });
      const inEachOther = (levels: number): string => Array.from({ length: levels }, () => '.mv-em').join(' ');
      await until(async () => (await query(uri, inEachOther(32))).length > 0, 'emphasis is drawn thirty-two levels deep');
      assert.equal((await query(uri, inEachOther(33))).length, 0, 'and no deeper');

      // Walking a tree eight thousand levels deep is what took the colours of the editor away,
      // for good: the code after the line still has them, and so has the code before it.
      await probe(uri, 'scroll', { at: at('"last"') });
      await until(async () => (await coloured()).includes('"last"'), 'the code after the quotes has its colours');
      await until(async () => (await query(uri, '.mv-heading')).some((line) => line.text.includes('After')), 'the heading after them is drawn');
      await probe(uri, 'scroll', { at: 0 });
      await until(async () => (await coloured()).includes('"first"'), 'and the code before them still has');

      // The whole document is read, into a tree as deep as its emphasis: the quotes and the lists
      // are far from that.
      await until(async () => (await tree()).length === before.length, 'the whole document is read');
      const read = await tree();
      assert.equal(read.read, true);
      assert.ok(read.levels > 300 && read.levels < 330, `a tree of ${read.levels} levels`);

      // The document is written in as any other, in the deep line and after it.
      const inside = at(' quoted');
      await probe(uri, 'type', { text: '>>', at: inside });
      await probe(uri, 'type', { text: 'Typed after it all.\n', at: before.length + 2 });
      await until(() => normalized(document) === `${before.slice(0, inside)}>>${before.slice(inside)}Typed after it all.\n`, 'what is typed reaches the document');
      await inSync(uri);
      assert.ok((await tree()).levels < 330);
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      // Closed without being saved: the next tests do not carry it along.
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'a document with text nested deeper than its tree may be is shown as plain text, and as any other once it no longer is',
    async () => {
      const uri = await open('deep-text.md');
      const document = documentOf(uri);
      const before = normalized(document);
      const tree = (): Promise<{ levels: number; length: number; read: boolean }> =>
        api.request(uri, 'tree') as Promise<{ levels: number; length: number; read: boolean }>;
      await probe(uri, 'select', { anchor: 0 });
      await probe(uri, 'scroll', { at: 0 });
      await probe(uri, 'settle');

      // Read with no structure: all of it is there, as it is written, and nothing is drawn.
      await until(async () => (await tree()).length === before.length, 'the whole document is looked at');
      assert.deepEqual(await tree(), { levels: 0, length: before.length, read: false });
      const lines = (await query(uri, '.cm-line')).map((line) => line.text);
      assert.equal(lines[0], '# Deep Text', 'the heading is shown with its mark');
      assert.equal((await query(uri, '.mv-heading')).length, 0);
      assert.equal((await query(uri, '.mv-strong')).length, 0);

      // The paragraph written as paragraphs are, the document is read, and drawn.
      const from = before.indexOf('*a ');
      const to = before.indexOf('\n', from);
      await probe(uri, 'replace', { from, to, text: 'Now *a* plain paragraph.' });
      await until(async () => (await tree()).read, 'the document is read');
      await until(async () => (await query(uri, '.mv-heading')).some((line) => line.text.includes('After')), 'its headings are drawn');
      await probe(uri, 'scroll', { at: before.length - (to - from) });
      await until(async () => (await query(uri, '.mv-strong')).some((part) => part.text === 'bold'), 'and what its paragraphs mark');
      await inSync(uri);
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'a paragraph of marks of emphasis nested twenty thousand deep is read in the time of its length, at every key',
    async () => {
      const uri = await open('deep-marks.md');
      const document = documentOf(uri);
      const before = normalized(document);
      const tree = (): Promise<{ levels: number; length: number; read: boolean }> =>
        api.request(uri, 'tree') as Promise<{ levels: number; length: number; read: boolean }>;
      const middle = (values: number[]): number => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]!;
      await probe(uri, 'select', { anchor: 0 });
      await probe(uri, 'scroll', { at: 0 });
      await probe(uri, 'settle');

      // Deeper than a tree may be: the document is shown as it is written, all of it.
      await until(async () => (await tree()).length === before.length, 'the whole document is looked at');
      assert.equal((await tree()).read, false);

      // Nothing of such a document is kept from one reading to the next: every key has the
      // paragraph read again. With the pairing of the parser that took more than a second a key.
      const at = before.indexOf('Deep Marks') + 4;
      const timed = (await api.request(uri, 'timeTyping', { at, count: 12 })) as { change: number[]; drawn: number[] };
      const change = middle(timed.change);
      notes.push(
        `in a document with a paragraph of 20000 marks of emphasis, each inside the one before, a typed character took ${change.toFixed(1)} ms (drawn after ${middle(timed.drawn).toFixed(1)} ms, slowest ${Math.max(...timed.change).toFixed(0)} ms)`,
      );
      assert.ok(change < 250, `a typed character took ${change.toFixed(1)} ms`);
      await inSync(uri);
      assert.equal(normalized(document), `${before.slice(0, at)}${'x'.repeat(12)}${before.slice(at)}`, 'what was typed is in the document, and nothing else changed');
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'tables, diagrams and sections inside lists and quotes are drawn where they stand and edited there',
    async () => {
      const uri = await open('nested.md');
      const document = documentOf(uri);
      const before = normalized(document);
      const text = (): string => normalized(document);
      const count = async (selector: string): Promise<number> => (await query(uri, selector)).length;
      const lines = async (): Promise<string[]> => (await query(uri, '.cm-line')).map((line) => line.text);
      // The view opens where it was left: the cursor and the view go to the title.
      await probe(uri, 'select', { anchor: 0 });
      await probe(uri, 'scroll', { at: 0 });
      await probe(uri, 'settle');

      // Each block is drawn in a box that sets it in as its lines are: by the columns of its list
      // item, with the bar of its quote, in the colour of the alert when the quote is one.
      const IN_ITEM = '.mv-nested:not(.mv-quote)';
      const IN_QUOTE = '.mv-nested.mv-quote:not(.mv-alert)';
      const IN_ALERT = '.mv-nested.mv-quote.mv-alert-note';
      assert.equal((await probe(uri, 'snapshot')).tables, 2, 'the table of the list item and the one of the quote');
      assert.equal(await count(`${IN_ITEM}[style*="--mv-cols: 3"] .mv-table-wrap`), 1, 'set in by the three columns of "1. "');
      assert.equal(await count(`${IN_QUOTE}[style*="--mv-quote: 1"][style*="--mv-cols: 0"] .mv-table-wrap`), 1);
      assert.equal(await count(`${IN_ALERT} .mv-diagram[data-state="ready"]`), 1, 'a diagram inside an alert');
      assert.equal(await count(`${IN_ITEM}[style*="--mv-cols: 2"] .mv-details`), 1);
      // The last lines of the document are below what a small window shows, and the page holds
      // only the lines it shows: they are brought into view first. Waited for, and told with what
      // the page shows when it does not come: without the lines in view this failed with nothing
      // to say why.
      await probe(uri, 'scroll', { at: before.indexOf('- | On') });
      let shown: string[] = [];
      try {
        await until(
          async () => (shown = await lines()).some((line) => line.includes('| it | stays as text')),
          'a table that starts on the line of a list marker stays as text',
        );
      } catch (error) {
        const now = await probe(uri, 'snapshot');
        throw new Error(
          `${error instanceof Error ? error.message : String(error)}; the page shows lines ${now.topLine} to ${now.bottomLine} of ${document.lineCount}, ${now.tables} tables, and these lines of text: ${JSON.stringify(shown)}`,
        );
      }
      await probe(uri, 'scroll', { at: 0 });
      await probe(uri, 'settle');
      assert.equal((await lines()).some((line) => line.includes('| Pen')), false, 'the lines of a drawn table are not shown');

      // A cell of the table in the list item: only its text changes, and a new row starts as the others do.
      await act(uri, 'click', { selector: `${IN_ITEM} .mv-table [data-row="0"][data-column="0"]`, events: ['mousedown'] });
      assert.equal(await editingCell(uri), '0,0');
      await act(uri, 'input', { text: 'cil' });
      await act(uri, 'press', { key: 'Tab' });
      await until(() => text().includes('   | Pencil  |   2 |'), 'the cell is written where it is');
      assert.equal(text(), before.replace('| Pen  |', '| Pencil  |'), 'and nothing else changed');
      await act(uri, 'press', { key: 'Tab' });
      await until(() => text().includes('   | Pencil  |   2 |\n   |  |  |\n'), 'a new row has the indentation of the table');
      await act(uri, 'press', { key: 'Escape' });
      assert.equal(await editingCell(uri), null);

      // The table in the quote, from its menu: what is added carries the mark of the quote.
      const QUOTED = `${IN_QUOTE} .mv-table-wrap`;
      await act(uri, 'click', { selector: `${IN_QUOTE} .mv-table [data-row="0"][data-column="1"]`, events: ['mousedown'] });
      await chooseFromMenu(uri, QUOTED, 'Insert row below');
      await until(() => text().includes('> | 1 | 2 |\n> |  |  |\n'), 'a row added from the menu starts with the mark of the quote');
      await chooseFromMenu(uri, QUOTED, 'Insert column to the right');
      await until(() => text().includes('> | A | B |  |\n> |---|---| --- |\n> | 1 | 2 |  |\n> |  |  |  |\n'), 'a column is added to every row');
      await chooseFromMenu(uri, QUOTED, 'Delete column');
      await until(() => text().includes('> | A | B |\n> |---|---|\n> | 1 | 2 |\n> |  |  |\n'), 'and deleted again, the marks kept');

      // The diagram in the alert opens on a click like any other; its drawing stays inside the alert.
      await act(uri, 'click', { selector: `${IN_ALERT} .mv-diagram`, events: ['mousedown'] });
      await until(async () => (await count(`${IN_ALERT} .mv-diagram-live`)) === 1, 'the code shows, with the drawing below it');
      assert.ok((await lines()).some((line) => line.includes('graph LR')));
      // The cursor is on the first line of the code, past the mark of the quote: what is typed there stays in the quote.
      const opened = await probe(uri, 'snapshot');
      assert.equal(opened.head, opened.text.indexOf('> graph LR') + 2, 'the cursor is past the mark of the quote');
      await probe(uri, 'select', { anchor: 0 });
      await until(async () => (await count('.mv-diagram-live')) === 0, 'and is put away again');

      // The section in the list item is closed, and opens by its mark.
      assert.equal((await lines()).some((line) => line.includes('Hidden in the item.')), false);
      await act(uri, 'click', { selector: `${IN_ITEM} .mv-details-toggle`, events: ['mousedown'] });
      await until(async () => (await lines()).some((line) => line.includes('Hidden in the item.')), 'a click on the mark opens the section');
      assert.equal(await count(`${IN_ITEM} .mv-details.mv-details-open`), 1);

      await inSync(uri);
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      // Closed without being saved: the next tests do not carry it along.
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'a table of contents is written from the headings, and brought up to date by the same command',
    async () => {
      const uri = await open('toc.md');
      const document = documentOf(uri);
      const text = (): string => normalized(document);
      const before = text();
      const notice = async (): Promise<string> => (await probe(uri, 'snapshot')).notice;
      const marked = (list: string): string => `<!-- toc -->\n\n${list}\n\n<!-- /toc -->`;
      const LIST = '- [Install](#install)\n  - [On Linux](#on-linux)\n- [Use it](#use-it)';
      // This is about the command: the setting that has the list follow the headings by itself
      // is turned off, and that it then stays as it is until asked is part of what is checked.
      const own = vscode.workspace.getConfiguration('markdownVisual');
      await own.update('updateTableOfContents', false, vscode.ConfigurationTarget.Global);
      await new Promise((resolve) => setTimeout(resolve, 300)); // the page is told of the setting

      // Asked for under the title: the headings that come after the cursor, between the two marks.
      await probe(uri, 'select', { anchor: before.indexOf('Intro.') });
      await vscode.commands.executeCommand('markdownVisual.tableOfContents');
      const written = before.replace('Intro.\n', `Intro.\n\n${marked(LIST)}\n`);
      await until(() => text() === written, 'the list is written below the line of the cursor, the title left out of it');
      await until(async () => (await query(uri, '.mv-link')).map((link) => link.text).join() === 'Install,On Linux,Use it', 'and drawn as a list of links');
      assert.equal(await notice(), '', 'nothing needs saying about what is seen being written');

      // Asked again with nothing changed: nothing is written, and the user is told why.
      await vscode.commands.executeCommand('markdownVisual.tableOfContents');
      await until(async () => (await notice()) === 'The table of contents is already up to date.', 'the user is told it is up to date');
      await inSync(uri);
      assert.equal(text(), written);

      // A heading added and one renamed: the same command writes the list again, wherever the cursor is.
      await probe(uri, 'type', { text: '\n## Last one\n', at: text().length });
      await probe(uri, 'replace', { from: text().indexOf('On Linux', text().indexOf('###')), to: text().indexOf('On Linux', text().indexOf('###')) + 8, text: 'On a Mac' });
      await until(() => text().includes('### On a Mac') && text().endsWith('## Last one\n'), 'the headings are changed');
      await new Promise((resolve) => setTimeout(resolve, 1500)); // longer than the list takes to follow, where it does
      assert.ok(text().includes(marked(LIST)), 'with the setting off, the list does not follow by itself');
      await vscode.commands.executeCommand('markdownVisual.tableOfContents');
      const UPDATED = '- [Install](#install)\n  - [On a Mac](#on-a-mac)\n- [Use it](#use-it)\n- [Last one](#last-one)';
      await until(() => text().includes(marked(UPDATED)), 'the list says what the headings now say');
      await until(async () => (await notice()) === 'Table of contents updated.', 'and the user is told, as the list may be out of sight');
      assert.equal(text().split('<!-- toc -->').length, 2, 'no second one is written');

      // One step of undo takes the whole update back. Undo is sent by VS Code to what has the
      // keyboard focus, so it is tried only when the window of the tests has the focus of the system.
      await inSync(uri);
      if (vscode.window.state.focused) {
        await vscode.commands.executeCommand('undo');
        await until(() => text().includes(marked(LIST)) && text().includes('### On a Mac'), 'undone in one step, the headings as they were typed');
      } else {
        notes.push('undoing an update of the table of contents was not tried: the window of the tests did not have the keyboard focus');
      }

      // What is read only is not written to: in reading mode the command does nothing.
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'reading mode');
      const reading = text();
      await vscode.commands.executeCommand('markdownVisual.tableOfContents');
      await checkpoint();
      assert.equal(text(), reading, 'the list is left as it is');
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'back to editing');

      // From the list of "/": a table of contents where the cursor is, whatever the document has.
      await probe(uri, 'type', { text: '\n/toc', at: text().length });
      await until(async () => (await query(uri, '.cm-tooltip-autocomplete .cm-completionLabel')).map((found) => found.text).join() === 'Table of contents', '"/toc" finds it');
      await new Promise((resolve) => setTimeout(resolve, 150)); // the list takes the key once it has settled
      assert.equal(await act(uri, 'press', { key: 'Enter', selector: '.cm-content' }), true, 'Enter is taken by the list');
      await until(async () => (await notice()) === 'There are no headings after the cursor to list.', 'at the end of the document there is nothing to list, and the user is told');
      await inSync(uri);
      assert.equal(text().split('<!-- toc -->').length, 2, 'so none is written');
      assert.ok(text().endsWith('## Last one\n\n'), 'and what was typed to ask for it is gone');

      // With headings after the cursor, the entry writes a table of contents there: a second one.
      await probe(uri, 'type', { text: '\n\n/toc', at: text().indexOf('Steps.') + 6 });
      await until(async () => (await query(uri, '.cm-tooltip-autocomplete .cm-completionLabel')).map((found) => found.text).join() === 'Table of contents', 'asked for again, further up');
      await new Promise((resolve) => setTimeout(resolve, 150));
      assert.equal(await act(uri, 'press', { key: 'Enter', selector: '.cm-content' }), true);
      await until(() => text().includes(`Steps.\n\n${marked('- [Use it](#use-it)\n- [Last one](#last-one)')}\n\n## Use *it*`), 'it lists what comes after it');
      assert.equal(text().split('<!-- toc -->').length, 3);
      await inSync(uri);
      // And the command brings both up to date.
      await probe(uri, 'type', { text: '\n## Appendix\n', at: text().length });
      await vscode.commands.executeCommand('markdownVisual.tableOfContents');
      await until(() => text().split('- [Appendix](#appendix)').length === 3, 'each of the two lists the new heading');
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');
      await own.update('updateTableOfContents', undefined, vscode.ConfigurationTarget.Global);

      // Closed without being saved: the next tests do not carry it along.
      await inSync(uri);
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'a table of contents follows the headings as they are typed, a moment later and without a word',
    async () => {
      // As the extension comes: an earlier test that failed may have left the setting off.
      const own = vscode.workspace.getConfiguration('markdownVisual');
      await own.update('updateTableOfContents', undefined, vscode.ConfigurationTarget.Global);
      const uri = await open('toc.md');
      const document = documentOf(uri);
      const text = (): string => normalized(document);
      const before = text();
      const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
      const notice = async (): Promise<string> => (await probe(uri, 'snapshot')).notice;
      const marked = (list: string): string => `<!-- toc -->\n\n${list}\n\n<!-- /toc -->`;
      const list = (...items: string[]): string => marked(items.join('\n'));
      const INSTALL = '- [Install](#install)';
      const LINUX = '  - [On Linux](#on-linux)';
      const USE = '- [Use it](#use-it)';
      /** Longer than the list takes to follow what was typed. */
      const LONGER = 1800;

      // A table of contents under the title, written by the command.
      await probe(uri, 'select', { anchor: before.indexOf('Intro.') });
      await vscode.commands.executeCommand('markdownVisual.tableOfContents');
      await until(() => text().includes(list(INSTALL, LINUX, USE)), 'the list is written');
      await inSync(uri);

      // A heading typed at the end of the document: a moment later the list has it, nothing is
      // said, and the cursor is where the typing left it.
      await probe(uri, 'type', { text: '\n## Last one\n', at: text().length });
      await until(() => text().includes(list(INSTALL, LINUX, USE, '- [Last one](#last-one)')), 'the list follows the heading typed');
      await inSync(uri);
      assert.equal(await notice(), '', 'without a word');
      assert.equal((await probe(uri, 'snapshot')).head, text().length, 'the cursor is at the end of what was typed, further down than before');
      assert.equal(text().split('<!-- toc -->').length, 2, 'and no second list is written');

      // A heading renamed, and one taken away.
      const linux = text().indexOf('On Linux', text().indexOf('###'));
      await probe(uri, 'replace', { from: linux, to: linux + 'On Linux'.length, text: 'On a Mac' });
      await until(() => text().includes(list(INSTALL, '  - [On a Mac](#on-a-mac)', USE, '- [Last one](#last-one)')), 'a heading renamed is renamed in the list');
      const use = text().indexOf('## Use *it*');
      await probe(uri, 'replace', { from: use, to: use + '## '.length, text: '' });
      await until(() => text().includes(list(INSTALL, '  - [On a Mac](#on-a-mac)', '- [Last one](#last-one)')), 'what is no longer a heading leaves the list');
      await inSync(uri);

      // One step of undo takes back what the list did by itself, the next what was typed: each is
      // a change of its own. Undo is sent by VS Code to what has the keyboard focus, so it is
      // tried only when the window of the tests has the focus of the system.
      if (vscode.window.state.focused) {
        await vscode.commands.executeCommand('undo');
        await until(() => text().includes(list(INSTALL, '  - [On a Mac](#on-a-mac)', USE, '- [Last one](#last-one)')) && text().includes('\nUse *it*\n'), 'undone once, the list is as it was and the heading still is none');
        await pause(LONGER);
        assert.ok(text().includes(USE), 'and undoing does not have the list written again');
        await vscode.commands.executeCommand('undo');
        await until(() => text().includes('\n## Use *it*\n'), 'undone twice, the heading is back');
        await vscode.commands.executeCommand('redo');
        await vscode.commands.executeCommand('redo');
        await until(() => text().includes(list(INSTALL, '  - [On a Mac](#on-a-mac)', '- [Last one](#last-one)')) && text().includes('\nUse *it*\n'), 'and done again, both are as they were');
      } else {
        notes.push('undoing what a table of contents wrote by itself was not tried: the window of the tests did not have the keyboard focus');
      }
      await inSync(uri);

      // A change made elsewhere is not something typed here: the list stays as it is...
      const elsewhere = new vscode.WorkspaceEdit();
      elsewhere.insert(uri, document.positionAt(document.getText().length), '\n## From elsewhere\n');
      assert.equal(await vscode.workspace.applyEdit(elsewhere), true);
      await inSync(uri);
      await pause(LONGER);
      assert.ok(!text().includes('(#from-elsewhere)'), 'a heading written from outside the page is not listed by itself');
      // ...until something is typed, anything: then it says what the headings say.
      await probe(uri, 'type', { text: 'More text.\n', at: text().length });
      await until(() => text().includes(list(INSTALL, '  - [On a Mac](#on-a-mac)', '- [Last one](#last-one)', '- [From elsewhere](#from-elsewhere)')), 'the next thing typed brings it up to date');
      await inSync(uri);

      // While the cursor is in the list, it is being written by hand and is left alone.
      const inside = text().indexOf('Last one](#last-one)');
      await probe(uri, 'select', { anchor: inside });
      const appendix = text().length;
      await probe(uri, 'replace', { from: appendix, to: appendix, text: '\n## Appendix\n' });
      await pause(LONGER);
      assert.ok(!text().includes('(#appendix)'), 'with the cursor in the list, it does not change under it');
      assert.equal((await probe(uri, 'snapshot')).head, inside, 'and the cursor is where it was');
      await probe(uri, 'select', { anchor: text().length });
      await probe(uri, 'type', { text: 'x', at: text().length });
      await until(() => text().includes('- [Appendix](#appendix)'), 'once the cursor has left it, the next thing typed brings it up to date');
      await inSync(uri);

      // Turned off, the list waits for the command.
      await own.update('updateTableOfContents', false, vscode.ConfigurationTarget.Global);
      try {
        await pause(300); // the page is told of the setting
        await probe(uri, 'type', { text: '\n## Off\n', at: text().length });
        await pause(LONGER);
        assert.ok(!text().includes('(#off)'), 'with the setting off, the list does not follow');
        await vscode.commands.executeCommand('markdownVisual.tableOfContents');
        await until(() => text().includes('- [Off](#off)'), 'and the command still writes it');
        await until(async () => (await notice()) === 'Table of contents updated.', 'saying so');
      } finally {
        await own.update('updateTableOfContents', undefined, vscode.ConfigurationTarget.Global);
      }
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      // Closed without being saved: the next tests do not carry it along.
      await inSync(uri);
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'formulas are drawn in the text, in cells and on lines of their own, follow what is typed and the settings of VS Code',
    async () => {
      const uri = await open('formulas.md');
      const document = documentOf(uri);
      const text = (): string => normalized(document);
      const before = text();
      const found = (selector: string): Promise<Described[]> => query(uri, selector);
      const count = async (selector: string): Promise<number> => (await found(selector)).length;
      const lines = async (): Promise<string[]> => (await found('.cm-line')).map((line) => line.text);
      /** How each formula that matches is shown, in the order they are written. */
      const states = async (selector: string): Promise<string> => (await found(selector)).map((formula) => formula.data.state).join();
      /** Waits until the formulas that match are shown this way; when they never are, says how they are. */
      const shown = async (selector: string, expected: string, what: string): Promise<void> => {
        let last = '';
        try {
          await until(async () => (last = await states(selector)) === expected, what);
        } catch (error) {
          throw new Error(`${error instanceof Error ? error.message : String(error)} (they are: ${last === '' ? 'none' : last})`);
        }
      };
      const at = (words: string): number => {
        const place = text().indexOf(words);
        assert.ok(place >= 0, `the document has "${words}"`);
        return place;
      };
      const cursor = async (): Promise<number> => (await probe(uri, 'snapshot')).head;
      /** Waits until the document ends this way; when it never does, says how it ends. */
      const ends = async (expected: string, what: string): Promise<void> => {
        try {
          await until(() => text().endsWith(expected), what);
        } catch (error) {
          throw new Error(`${error instanceof Error ? error.message : String(error)} (it ends with ${JSON.stringify(text().slice(-40))})`);
        }
      };
      const IN_TEXT = '.cm-line .mv-math';
      const OWN_LINES = '.mv-math-block';
      const LIVE = '.mv-math-block-live';
      // The view opens where it was left: the cursor and the view go to the title.
      await probe(uri, 'select', { anchor: 0 });
      await probe(uri, 'scroll', { at: 0 });
      await probe(uri, 'settle');

      // In the text: "$…$" in its place, "$$…$$" on a line of its own; what cannot be drawn is
      // shown as it is written, and an amount of money is not a formula.
      await shown(IN_TEXT, 'ready,ready,error,error', 'the formulas of the text are drawn, the two that cannot be are shown as written');
      assert.equal(await count(`${IN_TEXT}.mv-math-display`), 1, '"$$" in the text is set apart');
      assert.ok((await lines()).some((line) => line.endsWith(' in the text. It costs $5, not $10.')), 'an amount of money stays as it is');
      assert.equal((await lines()).some((line) => line.includes('$\\pi')), false, 'the text of a drawn formula is not shown');
      assert.equal(await states('.mv-table .mv-math'), 'ready', 'a formula in a cell of a table');
      // On lines of their own: between "$$", in a block of the language "math", and inside a quote.
      await shown(OWN_LINES, 'ready,ready,ready', 'the formulas on lines of their own are drawn');
      assert.equal(await count(`.mv-nested.mv-quote ${OWN_LINES}`), 1, 'the one of the quote inside the quote');
      assert.equal((await lines()).some((line) => line.includes('$$') || line.includes('```')), false, 'their lines are not shown');
      assert.equal((await probe(uri, 'snapshot')).formulas, 6);
      // The fonts are part of the style sheet of the formulas, and the page takes fonts from nowhere else.
      await until(async () => ((await api.request(uri, 'fonts')) as string[]).some((family) => family.startsWith('KaTeX_')), 'the fonts of the formulas are loaded');
      assert.match((await api.request(uri, 'policy')) as string, /font-src data:(;|$)/, 'fonts come from the style sheet only');

      // A click on a formula of its own opens it: its text shows, and the drawing stays right below.
      assert.equal((await found(OWN_LINES))[0]?.title, 'Edit formula');
      await act(uri, 'click', { selector: OWN_LINES, index: 0, events: ['mousedown'] });
      await until(async () => (await count(LIVE)) === 1, 'a click opens the formula');
      assert.equal(await cursor(), at('a = b'), 'with the cursor on its first line');
      assert.equal((await lines()).filter((line) => line === '$$').length, 2, 'its marks are shown');
      await probe(uri, 'type', { text: ' + d', at: at('+ c') + 3 });
      await until(async () => (await found(LIVE))[0]?.text.includes('+ c + d') === true, 'the drawing follows what is typed');
      await until(() => text() === before.replace('+ c', '+ c + d'), 'and the document has it');
      await probe(uri, 'select', { anchor: 0 });
      await until(async () => (await count(LIVE)) === 0, 'the drawing takes the place of the text again when the cursor leaves');
      assert.equal(await states(OWN_LINES), 'ready,ready,ready');

      // In the text, the formula the cursor touches shows as written, its drawing right after it.
      await probe(uri, 'select', { anchor: at('\\pi r^2') + 2 });
      await until(async () => (await count(`${IN_TEXT}.mv-math-live`)) === 1, 'the formula the cursor is in keeps a drawing next to it');
      assert.ok((await lines()).some((line) => line.startsWith('The area is $\\pi r^2$')), 'and its text is shown');
      await probe(uri, 'select', { anchor: 0 });
      await until(async () => (await count('.mv-math-live')) === 0, 'which is put away when the cursor leaves');

      // The settings VS Code has for formulas are followed: its macros, and whether formulas are read at all.
      const settings = vscode.workspace.getConfiguration('markdown.math');
      await settings.update('macros', { '\\RR': '\\mathbb{R}' }, vscode.ConfigurationTarget.Global);
      try {
        await shown(IN_TEXT, 'ready,ready,ready,error', 'a macro of the settings is known to the formulas already drawn');
      } finally {
        await settings.update('macros', undefined, vscode.ConfigurationTarget.Global);
      }
      await shown(IN_TEXT, 'ready,ready,error,error', 'and no longer once it is taken away');
      const MATH = 'markdownVisual.math';
      /** What VS Code is told about a right click on the first line: what its menu offers goes by it. */
      const rightClick = (): Promise<Record<string, unknown>> => api.request(uri, 'context', { selector: '.cm-line', index: 0 }) as Promise<Record<string, unknown>>;
      assert.equal((await rightClick())[MATH], true, 'a right click says that formulas are read');
      assert.equal(api.menuContext()[MATH], true, 'and so does the editor in front, for its toolbar and the Command Palette');
      await settings.update('enabled', false, vscode.ConfigurationTarget.Global);
      try {
        await until(async () => (await count('.mv-math, .mv-math-block')) === 0, 'with formulas turned off, none is drawn');
        // What writes a formula is offered nowhere: not by the menu of a right click, not by the toolbar or the palette.
        assert.equal((await rightClick())[MATH], false, 'a right click says that formulas are not read');
        await until(() => api.menuContext()[MATH] === false, 'and so does the editor in front');
        assert.ok((await lines()).some((line) => line.startsWith('The area is $\\pi r^2$ and $$E = mc^2$$')), 'the dollars are text');
        assert.ok((await lines()).includes('$$'));
        assert.ok((await probe(uri, 'snapshot')).codeLines > 0, 'and a "math" block is a block of code like any other');
        await inSync(uri);
        const end = text().length;
        await probe(uri, 'type', { text: '\n/form', at: end });
        await new Promise((resolve) => setTimeout(resolve, 500)); // the time a list takes to come up
        assert.deepEqual(await found('.cm-tooltip-autocomplete .cm-completionLabel'), [], 'nor is a formula offered by "/"');
        await probe(uri, 'replace', { from: end, to: end + '\n/form'.length, text: '' });
        await until(() => text() === before.replace('+ c', '+ c + d'), 'what was typed to see it is taken away');
      } finally {
        await settings.update('enabled', undefined, vscode.ConfigurationTarget.Global);
      }
      await shown(OWN_LINES, 'ready,ready,ready', 'turned on again, they are drawn again');
      assert.equal((await rightClick())[MATH], true, 'and what writes one is offered again by a right click');
      await until(() => api.menuContext()[MATH] === true, 'and by the toolbar and the Command Palette');
      assert.equal((await probe(uri, 'snapshot')).formulas, 6);

      // The command writes the marks of a formula below the line of the cursor, ready to be typed in.
      await inSync(uri);
      await probe(uri, 'select', { anchor: at('The end.') });
      await vscode.commands.executeCommand('markdownVisual.insertMath');
      await ends('The end.\n\n$$\n\n$$\n', 'the command writes a formula below the line of the cursor');
      await inSync(uri);
      assert.equal(await cursor(), text().length - '\n$$\n'.length, 'and leaves the cursor between its marks');
      await typeKeys(uri, 'x^2');
      await until(async () => (await found(LIVE))[0]?.text.includes('x^2') === true, 'what is typed there is drawn below it');

      // From the list of "/", the same.
      await inSync(uri);
      await probe(uri, 'type', { text: '\n/form', at: text().length });
      await until(async () => (await found('.cm-tooltip-autocomplete .cm-completionLabel')).map((entry) => entry.text).join() === 'Formula', '"/form" finds the formula');
      assert.deepEqual((await found('.cm-tooltip-autocomplete .cm-completionDetail')).map((entry) => entry.text), ['$$'], 'with the Markdown it writes');
      await new Promise((resolve) => setTimeout(resolve, 150)); // the list takes the key once it has settled
      assert.equal(await act(uri, 'press', { key: 'Enter', selector: '.cm-content' }), true, 'Enter is taken by the list');
      await ends('$$\nx^2\n$$\n\n$$\n\n$$\n', 'a second formula is written in place of what was typed');
      await inSync(uri);
      assert.equal(await cursor(), text().length - '\n$$\n'.length, 'with the cursor between its marks');

      // Where nothing is edited a formula does not open, and the command writes nothing.
      await probe(uri, 'select', { anchor: 0 });
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'the view is in reading mode');
      const reading = text();
      assert.equal((await found(OWN_LINES))[0]?.title, '', 'a formula does not offer to be edited');
      await act(uri, 'click', { selector: OWN_LINES, index: 0, events: ['mousedown'] });
      await vscode.commands.executeCommand('markdownVisual.insertMath');
      await checkpoint();
      assert.equal(await count(LIVE), 0, 'and does not open');
      assert.equal(text(), reading, 'nothing is written');
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'back to editing');

      await inSync(uri);
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      // Closed without being saved: the next tests do not carry it along.
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'a right click tells VS Code where it was, and what its menu offers for a link opens it and copies its address',
    async () => {
      const uri = await open('folds.md');
      const document = documentOf(uri);
      const text = (): string => normalized(document);
      const before = text();
      const MODE = 'markdownVisual.mode';
      const LINK = 'markdownVisual.link';
      // Whether formulas are read in the document: what writes one is offered only where they are.
      const MATH = 'markdownVisual.math';
      /** What VS Code is told about a right click on the n-th element that matches. */
      const context = (selector: string, index = 0): Promise<Record<string, string | boolean>> =>
        api.request(uri, 'context', { selector, index }) as Promise<Record<string, string | boolean>>;
      /** The command VS Code runs for an entry of its menu: it hands it what the page said, and the editor it was said in. */
      const fromMenu = (command: string, said: Record<string, unknown>): Thenable<unknown> =>
        vscode.commands.executeCommand(`markdownVisual.${command}`, { ...said, webview: VIEW_TYPE });
      await probe(uri, 'select', { anchor: 0 });
      await probe(uri, 'scroll', { at: 0 });
      await probe(uri, 'settle');

      // The text of the document, and what is drawn in place of lines: what the menu offers for the
      // text (formatting, inserting) is not offered on a table, where it would act somewhere else.
      assert.deepEqual(await context('.cm-line'), { [MODE]: 'edit', webviewSection: 'text', [MATH]: true });
      assert.deepEqual(await context('.cm-content'), { [MODE]: 'edit', webviewSection: 'text', [MATH]: true }, 'the empty room around the lines is the text too');
      assert.deepEqual(await context('.mv-table td'), { [MODE]: 'edit', webviewSection: 'block', [MATH]: true });
      // A link says where it leads, in the text and in a cell.
      const toDocument = await context('.cm-line .mv-link', 0);
      const toSection = await context('.cm-line .mv-link', 1);
      assert.deepEqual(toDocument, { [MODE]: 'edit', webviewSection: 'text', [MATH]: true, [LINK]: 'other.md' });
      assert.deepEqual(toSection, { [MODE]: 'edit', webviewSection: 'text', [MATH]: true, [LINK]: '#second' });
      assert.deepEqual(await context('.mv-table .mv-link'), { [MODE]: 'edit', webviewSection: 'block', [MATH]: true, [LINK]: 'other.md' });

      // "Copy Link Address" takes the address as the link has it. The clipboard of whoever is using
      // the computer is left alone: a stand-in takes it, and "Paste as Plain Text" reads it back.
      api.useClipboard('before');
      try {
        await fromMenu('copyLinkAddress', toDocument);
        await probe(uri, 'select', { anchor: text().length });
        await vscode.commands.executeCommand('markdownVisual.pasteAsPlainText');
        await until(() => text() === `${before}other.md`, 'the address of the link was copied');
        // Run without a link to act on, as from a key binding, the commands do nothing.
        await vscode.commands.executeCommand('markdownVisual.copyLinkAddress');
        await fromMenu('copyLinkAddress', { [LINK]: 42 });
        await vscode.commands.executeCommand('markdownVisual.pasteAsPlainText');
        await until(() => text() === `${before}other.mdother.md`, 'what was copied is still there');
      } finally {
        api.useClipboard(undefined);
      }
      await inSync(uri);

      // "Open Link" follows the link as a click does. To a section of the document: the view goes there.
      const second = text().split('\n').indexOf('## Second') + 1;
      await probe(uri, 'select', { anchor: 0 });
      await probe(uri, 'scroll', { at: 0 }); // what was pasted at the end took the view there
      assert.ok((await probe(uri, 'snapshot')).topLine < second);
      await vscode.commands.executeCommand('markdownVisual.openLink');
      assert.ok((await probe(uri, 'snapshot')).topLine < second, 'without a link, nothing is followed');
      await fromMenu('openLink', toSection);
      await until(async () => Math.abs((await probe(uri, 'snapshot')).topLine - second) <= 1, 'the section the link names is at the top of the view');

      // Where nothing is edited the page says so, and the link is still followed: to another document.
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'the view is in reading mode');
      await probe(uri, 'scroll', { at: 0 });
      const reading = await context('.cm-line .mv-link', 0);
      assert.deepEqual(reading, { [MODE]: 'read', webviewSection: 'text', [MATH]: true, [LINK]: 'other.md' });
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'back to editing');
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      // Closed without being saved: the next tests do not carry it along.
      await inSync(uri);
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await checkpoint();
      await fromMenu('openLink', reading);
      const other = fileUri('other.md');
      await until(() => activeCustomEditor()?.toString() === other.toString(), 'the document the link names opens in the visual editor');
      await api.whenReady(other);
      await closeTabsOf(other);
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'headings fold and unfold by their marks, by the keys and by the commands, and what is hidden is not changed unseen',
    async () => {
      const uri = await open('folds.md');
      const document = documentOf(uri);
      const text = (): string => normalized(document);
      const before = text();
      const at = (words: string): number => {
        const place = text().indexOf(words);
        assert.ok(place >= 0, `the document has "${words}"`);
        return place;
      };
      const endOf = (words: string): number => at(words) + words.length;
      const snapshot = (): Promise<Snapshot> => probe(uri, 'snapshot');
      /** Waits until these headings, and no other, are folded; when they never are, says which are. */
      const foldedAre = async (expected: string[], what: string): Promise<void> => {
        let last: string[] = [];
        try {
          await until(async () => (last = (await snapshot()).folded).join(' | ') === expected.join(' | '), what);
        } catch (error) {
          throw new Error(`${error instanceof Error ? error.message : String(error)} (folded: ${last.join(' | ') || 'none'})`);
        }
      };
      const lines = async (): Promise<string[]> => (await query(uri, '.cm-line')).map((line) => line.text);
      const cursor = async (): Promise<number> => (await snapshot()).head;
      const unchanged = (why: string): void => {
        assert.equal(text(), before, why);
        assert.equal(document.isDirty, false, why);
      };
      const MARK = '.mv-fold-mark';
      const HIDDEN = '.mv-fold-placeholder';
      await probe(uri, 'select', { anchor: 0 });
      await probe(uri, 'scroll', { at: 0 });
      await probe(uri, 'settle');
      await vscode.commands.executeCommand('markdownVisual.unfoldAll');
      await foldedAre([], 'nothing is folded in a document just opened');

      // In the margin, a mark for each heading that has something under it, of the size of its heading.
      const marks = async (): Promise<string[]> =>
        (await query(uri, MARK)).map((mark) => `${mark.classes.find((name) => name.startsWith('mv-fold-h')) ?? ''} ${mark.title}`);
      await until(async () => (await marks()).slice(0, 4).join() === 'mv-fold-h1 Collapse,mv-fold-h2 Collapse,mv-fold-h3 Collapse,mv-fold-h2 Collapse', 'each heading has its mark');
      assert.equal((await query(uri, `${MARK}[role="button"][aria-expanded="true"]`)).length >= 4, true, 'the mark says what it is to a screen reader');

      // A click on the mark folds the section: its lines go out of sight, the table with them.
      assert.equal((await snapshot()).tables, 1);
      await act(uri, 'click', { selector: MARK, index: 1, events: ['mousedown'] });
      await foldedAre(['## First'], 'a click on the mark folds the section');
      assert.equal((await lines()).some((line) => line.includes('First text.') || line.includes('Deep text.')), false, 'what the section holds is not shown');
      assert.equal((await snapshot()).tables, 0, 'nor is its table drawn');
      assert.ok((await lines()).some((line) => line.startsWith('Second')), 'the next section of the same level stays');
      assert.deepEqual((await query(uri, HIDDEN)).map((mark) => [mark.text, mark.title]), [['…', 'Expand']], 'what stands for the hidden lines');
      assert.equal((await marks())[1], 'mv-fold-h2 Expand');
      assert.equal((await query(uri, `${MARK}.mv-folded[aria-expanded="false"]`)).length, 1);
      unchanged('folding changes nothing in the document');
      // A click on what stands for the hidden lines brings them back.
      await act(uri, 'click', { selector: HIDDEN, events: ['click'] });
      await foldedAre([], 'a click on what stands for the hidden lines unfolds');
      await until(async () => (await snapshot()).tables === 1, 'the table is drawn again');

      // The keys that fold and unfold in VS Code, as the keyboard of each system sends them: the
      // section the cursor is in, then the one around it.
      const BRACKET_LEFT = 219;
      const BRACKET_RIGHT = 221;
      const mac = process.platform === 'darwin';
      const fold = mac
        ? { key: String.fromCodePoint(0x201c), keyCode: BRACKET_LEFT, mod: true, alt: true }
        : { key: '{', keyCode: BRACKET_LEFT, mod: true, shift: true };
      const unfold = mac
        ? { key: String.fromCodePoint(0x2018), keyCode: BRACKET_RIGHT, mod: true, alt: true }
        : { key: '}', keyCode: BRACKET_RIGHT, mod: true, shift: true };
      const press = (keys: Record<string, unknown>): Promise<unknown> => act(uri, 'press', { ...keys, selector: '.cm-content' });
      await probe(uri, 'select', { anchor: at('Deep text.') + 2 });
      assert.equal(await press(fold), true, 'the key that folds is taken by the editor');
      await foldedAre(['### Deeper'], 'it folds the section the cursor is in');
      assert.equal(await cursor(), endOf('### Deeper'), 'and leaves the cursor at the end of its heading');
      assert.equal(await press(fold), true);
      await foldedAre(['## First', '### Deeper'], 'pressed again, it folds the section around that one');
      assert.equal(await cursor(), endOf('## First'));
      assert.equal(await press(fold), true);
      await foldedAre(['# Folds', '## First', '### Deeper'], 'and then the whole document under its title');
      assert.equal(await press(fold), false, 'with nothing left to fold, the key is left to VS Code');
      assert.equal(await press(unfold), true, 'the key that unfolds is taken too');
      await foldedAre(['## First', '### Deeper'], 'and unfolds the heading the cursor is on: what was folded inside it stays folded');
      unchanged('nor do the keys change the document');

      // The commands fold every heading and unfold them all.
      await vscode.commands.executeCommand('markdownVisual.unfoldAll');
      await foldedAre([], 'everything is unfolded');
      await vscode.commands.executeCommand('markdownVisual.foldAll');
      await foldedAre(['# Folds', '## First', '### Deeper', '## Second'], 'every heading is folded');
      assert.deepEqual((await lines()).filter((line) => line !== ''), ['# Folds…'], 'the title is all that is left in sight');
      // A link to a section that is out of sight opens what hides it, and leaves the rest folded.
      await vscode.commands.executeCommand('markdownVisual.openLink', { 'markdownVisual.link': '#second', webview: VIEW_TYPE });
      await foldedAre(['## First', '### Deeper', '## Second'], 'a link to a hidden section opens what hides it');
      // So does a cursor put inside what is hidden, as a search does.
      await probe(uri, 'select', { anchor: at('First text.') + 3 });
      await foldedAre(['### Deeper', '## Second'], 'a cursor put in a folded section opens it');
      unchanged('none of this changed the document');

      // The cursor steps over what is folded, and a key that deletes next to it opens it instead
      // of deleting what cannot be seen.
      const afterDeeper = endOf('Deep text.') + 1;
      await probe(uri, 'select', { anchor: endOf('### Deeper') });
      assert.equal(await press({ key: 'ArrowRight' }), true);
      assert.equal(await cursor(), afterDeeper, 'the cursor goes from the end of the heading to the line after its section');
      assert.equal(await press({ key: 'Backspace' }), true);
      await foldedAre(['## Second'], 'Backspace after a folded section opens it');
      assert.equal(await cursor(), endOf('Deep text.'), 'with the cursor at the end of what was hidden');
      unchanged('and deletes nothing');
      await press(fold);
      await foldedAre(['### Deeper', '## Second'], 'folded again');
      assert.equal(await press({ key: 'Delete' }), true);
      await foldedAre(['## Second'], 'Delete at the end of a folded heading opens it');
      unchanged('and deletes nothing either');

      // What is written at the end of a folded heading is the heading's; a line broken there opens it.
      await probe(uri, 'select', { anchor: endOf('## Second') });
      await typeKeys(uri, '!');
      await until(() => text().includes('## Second!\n'), 'the heading is written in');
      await foldedAre(['## Second!'], 'and stays folded');
      assert.equal(await press({ key: 'Enter' }), true);
      await until(() => text().includes('## Second!\n\n\nSecond text.'), 'a line is broken at the end of the heading');
      await foldedAre([], 'and its section opens, for what is written next to be seen');

      // What was folded comes back with the page: a tab that is hidden is released, and shown again
      // it loads anew.
      await inSync(uri);
      await act(uri, 'click', { selector: MARK, index: 1, events: ['mousedown'] });
      await foldedAre(['## First'], 'a section is folded');
      await open('other.md'); // same column: the view of folds.md is no longer visible
      await until(() => api.attachedCount(uri) === 0, 'the hidden view is released');
      await open('folds.md');
      await foldedAre(['## First'], 'shown again, the page folds what was folded');

      // Where nothing is edited the marks fold all the same: folding changes nothing in the document.
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await snapshot()).mode === 'read', 'the view is in reading mode');
      const reading = text();
      await probe(uri, 'scroll', { at: 0 });
      await act(uri, 'click', { selector: MARK, index: 1, events: ['mousedown'] });
      await foldedAre([], 'a click on the mark unfolds in reading mode');
      await vscode.commands.executeCommand('markdownVisual.foldAll');
      await foldedAre(['# Folds', '## First', '### Deeper', '## Second!'], 'and the command folds');
      await vscode.commands.executeCommand('markdownVisual.unfoldAll');
      await foldedAre([], 'and unfolds');
      assert.equal(text(), reading);
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await snapshot()).mode === 'edit', 'back to editing');
      assert.equal((await snapshot()).violations, 0, 'none of this broke a rule of the page');

      // Closed without being saved: the next tests do not carry it along.
      await inSync(uri);
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await inSync(uri);
      // What is folded belongs to the tab: a document that is closed opens again with nothing folded.
      await act(uri, 'click', { selector: MARK, index: 1, events: ['mousedown'] });
      await foldedAre(['## First'], 'a section is folded before the tab is closed');
      await closeTabsOf(fileUri('other.md'));
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
      await open('folds.md');
      await foldedAre([], 'opened again, nothing is folded');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'and it is closed again');
    },
  ],
  [
    'the status bar tells the words of the document and the time to read them, and how many are selected',
    async () => {
      /** Waits until what the status bar says of the words (undefined: nothing) is this; when it never is, tells what it says. */
      const tells = async (matches: (said: string | undefined) => boolean, what: string): Promise<void> => {
        let last: string | undefined;
        try {
          await until(() => matches((last = api.wordCount()?.text)), what);
        } catch (error) {
          throw new Error(`${error instanceof Error ? error.message : String(error)} (the status bar says: ${last ?? 'nothing'})`);
        }
      };
      const says = (expected: string | undefined, what: string): Promise<void> => tells((said) => said === expected, what);
      const uri = await open('words.md');
      const document = documentOf(uri);
      const text = (): string => normalized(document);
      const before = text();

      // The front matter, the code and the address of the link are not words of the document.
      await says('Words: 8 · 1 min read', 'the words of the document are counted');
      assert.match(api.wordCount()!.tooltip, /at 200 words a minute/);

      // What is written is counted once the writing stops.
      await probe(uri, 'type', { text: '\nEight nine ten.\n', at: before.length });
      await says('Words: 11 · 1 min read', 'the count follows the document');

      // With a selection: the words it reaches, of those of the document.
      const two = text().indexOf('two');
      await probe(uri, 'select', { anchor: two, head: two + 'two three'.length });
      await says('Words: 2 of 11', 'the words selected are counted');
      await probe(uri, 'select', { anchor: two + 'two three'.length, head: two + 1 });
      await says('Words: 2 of 11', 'made backwards and through the middle of a word, the same');
      // What is not counted in the document is not counted in a selection either.
      const code = text().indexOf('const');
      await probe(uri, 'select', { anchor: code, head: code + 'const notCounted'.length });
      await says('Words: 11 · 1 min read', 'code that is selected is no word selected');
      await probe(uri, 'select', { anchor: 0, head: text().length });
      await says('Words: 11 of 11', 'with everything selected, every word is');
      await probe(uri, 'select', { anchor: text().length });
      await says('Words: 11 · 1 min read', 'and with nothing selected, the time is told again');

      // Numbers are written as the language writes them, and the time grows with the words.
      await probe(uri, 'type', { text: `${'word '.repeat(1200)}\n`, at: text().length });
      await says('Words: 1,211 · 6 min read', 'a long text takes minutes to read');
      await api.useLanguage('pt-br', []);
      try {
        // The item is written again when what it tells changes.
        await probe(uri, 'type', { text: 'mais uma\n', at: text().length });
        await says('Palavras: 1.213 · 6 min de leitura', 'the status bar speaks the language of VS Code');
      } finally {
        await api.useLanguage();
      }
      await probe(uri, 'type', { text: 'and one\n', at: text().length });
      await says('Words: 1,215 · 6 min read', 'back to the language VS Code is shown in');

      // Where nothing is edited the words are told all the same.
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'the view is in reading mode');
      assert.equal(api.wordCount()?.text, 'Words: 1,215 · 6 min read');
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'back to editing');

      // The item is about the visual editor in front: with a text editor there, it is gone.
      await inSync(uri);
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await says('Words: 8 · 1 min read', 'the count follows a change made outside the editor');
      await vscode.window.showTextDocument(fileUri('notes.txt'), { viewColumn: vscode.ViewColumn.One });
      await says(undefined, 'with a text editor in front the status bar says nothing of words');
      await open('words.md');
      await says('Words: 8 · 1 min read', 'shown again, the visual editor has its words told');
      assert.equal((await probe(uri, 'snapshot')).violations, 0);
      await closeTabsOf(fileUri('notes.txt'));
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
      // Closed, its words are told no more: the status bar says nothing or, when the tab that came
      // to the front is a visual editor that an earlier test left open, the words of that one.
      await tells((said) => {
        const front = activeCustomEditor();
        if (!front) return said === undefined;
        const total = new Intl.NumberFormat('en').format(countWords(normalized(documentOf(front)).split('\n')).words);
        return said !== undefined && (said.startsWith(`Words: ${total} · `) || said.endsWith(` of ${total}`));
      }, 'with it closed the status bar is about the visual editor in front, and says nothing when there is none');
    },
  ],
  [
    'the visual editor and the text editor of a document, side by side, scroll together',
    async () => {
      const uri = await open('follow.md');
      const document = documentOf(uri);
      const text = await vscode.window.showTextDocument(document, { viewColumn: vscode.ViewColumn.Two, preview: false });
      const { AtTop } = vscode.TextEditorRevealType;
      const { Global } = vscode.ConfigurationTarget;
      const offsetOf = (line: number, character = 0): number => document.offsetAt(new vscode.Position(line, character));
      const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
      /** Where the text editor starts. */
      const start = (): vscode.Position => text.visibleRanges[0]!.start;
      /** Where the text editor starts once that is as wanted and has not changed for a moment. */
      const settled = async (what: string, wanted: (at: vscode.Position) => boolean): Promise<vscode.Position> => {
        let last = start();
        let since = Date.now();
        await until(() => {
          const now = start();
          if (!now.isEqual(last)) {
            last = now;
            since = Date.now();
          }
          return wanted(last) && Date.now() - since >= 300;
        }, what).catch((error: unknown) => {
          throw new Error(`${String(error)} (it starts at line ${last.line}, character ${last.character})`);
        });
        return last;
      };
      /** The place at the top of the visual editor: a line counted from zero and how far into it. */
      const place = async (): Promise<number> => (await probe(uri, 'snapshot')).place;
      // Every change of what the text editor shows, with its time: a failure tells the last ones,
      // which say whether that editor was scrolled line by line, went somewhere at once or was
      // laid out anew (the same first line with another last one).
      const began = Date.now();
      const moves: string[] = [];
      const watching = vscode.window.onDidChangeTextEditorVisibleRanges((event) => {
        if (event.textEditor !== text) return;
        const [range] = event.visibleRanges;
        moves.push(`${Date.now() - began} ms: ${range ? `${range.start.line}:${range.start.character} to ${range.end.line}` : 'nothing'}`);
        if (moves.length > 200) moves.shift();
      });
      /** What the two editors show, for a failure to tell more than where the visual editor is. */
      const scene = async (): Promise<string> => {
        const now = await probe(uri, 'snapshot');
        const shown = text.visibleRanges.map((range) => `${range.start.line}:${range.start.character} to ${range.end.line}:${range.end.character}`).join(', ');
        return (
          `the visual editor shows lines ${now.topLine - 1} to ${now.bottomLine - 1}, its cursor at ${now.head}, at revision ${now.rev}, ` +
          `on a page shown ${now.shownAfter} ms after it began to load; the text editor shows ${shown}; ` +
          `the window ${vscode.window.state.focused ? 'has' : 'does not have'} the focus and ${vscode.window.tabGroups.all.length} groups of editors; ` +
          `now is ${Date.now() - began} ms, and the text editor last changed what it shows at ${moves.slice(-12).join(' | ')}`
        );
      };
      /** Waits for the visual editor to be at a place; when it never is, tells where it is and what both editors show. */
      const visualAt = async (expected: number, what: string, within = 0.1): Promise<void> => {
        let last = -1;
        await until(async () => Math.abs((last = await place()) - expected) <= within, what).catch(async (error: unknown) => {
          const told = await scene().catch(() => 'the page did not answer');
          throw new Error(`${String(error)} (it is at ${last}, expected ${expected}; ${told})`);
        });
      };
      /** The line the long paragraph is on, counted from zero. */
      const LONG = 122;
      const { length } = document.lineAt(LONG).text;
      assert.equal(document.eol, vscode.EndOfLine.LF, 'offsets of the document are offsets of the view');
      assert.equal(document.lineAt(240).text, 'Paragraph 120 has a few words in it.');
      assert.ok(length > 5000, 'paragraph 61 takes many lines of the screen');

      // The text editor is scrolled: the visual editor goes to the line that one starts at...
      text.revealRange(new vscode.Range(100, 0, 100, 0), AtTop);
      const first = await firstShown(text, 100);
      assert.ok(first > 80, `the text editor was scrolled: it starts at line ${first}`);
      await visualAt(first, 'the visual editor follows the text editor');
      // ...and stays there: it does not send the text editor anywhere in turn.
      await pause(600);
      assert.equal(start().line, first, 'the text editor is where it was scrolled to');
      await visualAt(first, 'and so is the visual editor');

      // The visual editor is scrolled: the text editor starts at the very line this one starts at.
      // Asked for a line "at the top", VS Code keeps the room of its sticky headings above it: the
      // extension asks for what is that much further down, by how wide the rows of that editor are.
      await probe(uri, 'scroll', { at: offsetOf(240) });
      await visualAt(240, 'paragraph 120 is at the top of the visual editor');
      const second = await firstShown(text, 240);
      assert.equal(second, 240, `line 240 is the first line of the text editor (${await scene()})`);
      assert.equal(start().character, 0, 'from its first character');
      /** How wide the rows of the text editor were found to be. */
      const rowWidth = (): number => {
        const width = api.rowWidth(uri);
        assert.ok(width !== undefined && width >= 8 && width <= 400, `the rows of the text editor are a number of characters wide: ${width}`);
        return width;
      };
      notes.push(`the rows of the text editor beside a visual editor were found to be ${rowWidth()} characters wide`);
      // The text editor being where it was sent is not it being scrolled: the visual editor stays.
      await pause(600);
      await visualAt(240, 'the visual editor is not sent back to where the text editor starts');
      assert.equal(start().line, second);

      // What changes where the text editor ends, and not where it starts, is not it scrolling.
      const kept = start();
      await text.edit((builder) => builder.insert(new vscode.Position(second + 8, 0), 'Typed in the text editor.\n\n'));
      await inSync(uri);
      await pause(500);
      assert.ok(start().isEqual(kept), 'typing below its first line does not scroll the text editor');
      await visualAt(240, 'nor the visual editor');

      // Inside a paragraph that takes many lines of the screen, each editor is as far into it as
      // the other: a text editor that wraps its lines starts in the middle of one.
      const middle = Math.floor(length / 2);
      text.revealRange(new vscode.Range(LONG, middle, LONG, middle), AtTop);
      const from = await settled('the text editor starts inside the long paragraph', (at) => at.line === LONG && at.character > 0);
      assert.ok(from.character < middle, `it starts before the middle: character ${from.character} of ${length}`);
      await visualAt(LONG + from.character / (length + 1), 'the visual editor is as far into the paragraph', 0.02);
      const further = Math.floor(length * 0.75);
      await probe(uri, 'scroll', { at: offsetOf(LONG, further) });
      const into = await place();
      assert.ok(into > LONG + 0.65 && into < LONG + 0.85, `the visual editor is three quarters into the paragraph: ${into}`);
      // The row of the text editor that has the character the visual editor starts at, or the one next to it.
      const wanted = Math.floor((into - LONG) * (length + 1));
      const led = await settled(
        'the text editor goes as far into the paragraph',
        (at) => at.line === LONG && at.character > from.character && Math.abs(at.character - wanted) <= 2 * rowWidth(),
      );
      assert.ok(text.visibleRanges[0]!.contains(new vscode.Position(LONG, further)), `and shows what the visual editor starts at: it starts at character ${led.character}`);
      await pause(600);
      await visualAt(into, 'and the visual editor stays where it was scrolled to', 0.02);

      // Each way has its setting: the ones the Markdown preview of VS Code has.
      const settings = vscode.workspace.getConfiguration('markdown.preview');
      await settings.update('scrollPreviewWithEditor', false, Global);
      try {
        // The page is told of the setting, and that alone moves neither editor.
        await pause(300);
        await visualAt(into, 'the visual editor stays where it is when the setting changes', 0.02);
        assert.equal(start().line, LONG, 'and so does the text editor');
        text.revealRange(new vscode.Range(20, 0, 20, 0), AtTop);
        await firstShown(text, 20);
        await pause(600);
        await visualAt(into, 'the visual editor no longer follows the text editor', 0.02);
        // The other way goes on.
        await probe(uri, 'scroll', { at: offsetOf(300) });
        const third = await firstShown(text, 300);
        assert.equal(third, 300, 'the text editor still follows');
      } finally {
        await settings.update('scrollPreviewWithEditor', undefined, Global);
      }
      await settings.update('scrollEditorWithPreview', false, Global);
      try {
        const left = start();
        await probe(uri, 'scroll', { at: offsetOf(60) });
        await visualAt(60, 'the visual editor is scrolled');
        await pause(600);
        assert.ok(start().isEqual(left), 'the text editor no longer follows the visual editor');
        // A visual editor that starts beside a text editor of its document starts where that one
        // is, not where it was itself: a tab that is hidden is released, and shown again it loads anew.
        await open('other.md'); // same column: the view of follow.md is no longer visible
        await until(() => api.attachedCount(uri) === 0, 'the hidden view is released');
        await open('follow.md');
        await visualAt(left.line, 'shown again, the visual editor starts where the text editor is', 1);
        // The other way goes on.
        text.revealRange(new vscode.Range(40, 0, 40, 0), AtTop);
        await visualAt(await firstShown(text, 40), 'and it follows the text editor from there');
      } finally {
        await settings.update('scrollEditorWithPreview', undefined, Global);
      }
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      // Closed without being saved: the next tests do not carry it along.
      await inSync(uri);
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      watching.dispose();
      await closeTabsOf(fileUri('other.md'));
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'two visual editors of a document, side by side, scroll together',
    async () => {
      const uri = await open('follow.md');
      const document = documentOf(uri);
      await open('follow.md', vscode.ViewColumn.Beside, 1);
      assert.equal(api.editorCount(uri), 2);
      const { Global } = vscode.ConfigurationTarget;
      const offsetOf = (line: number): number => document.offsetAt(new vscode.Position(line, 0));
      const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
      /** Waits for one of the two editors to have a line at the top; when it never has, tells where both are. */
      const at = async (index: number, line: number, what: string, within = 0.1): Promise<void> => {
        let last = -1;
        await until(async () => Math.abs((last = (await probe(uri, 'snapshot', undefined, index)).place) - line) <= within, what).catch(async (error: unknown) => {
          const other = (await probe(uri, 'snapshot', undefined, 1 - index)).place;
          throw new Error(`${String(error)} (it is at ${last}, expected ${line}; the other one is at ${other})`);
        });
      };
      assert.equal(document.lineAt(240).text, 'Paragraph 120 has a few words in it.');
      // The first page was made narrower when the second opened beside it: for a moment after
      // that, its moves are it being laid out anew and not someone scrolling it.
      await pause(500);

      // One is scrolled: the other goes to the same place...
      await probe(uri, 'scroll', { at: offsetOf(240) }, 0);
      await at(0, 240, 'paragraph 120 is at the top of the first visual editor');
      await at(1, 240, 'the second visual editor follows the first');
      // ...and stays there: it does not send the first one anywhere in turn.
      await pause(600);
      await at(0, 240, 'the first is where it was scrolled to');
      await at(1, 240, 'and so is the second');
      // The other way round.
      await probe(uri, 'scroll', { at: offsetOf(100) }, 1);
      await at(1, 100, 'paragraph 50 is at the top of the second visual editor');
      await at(0, 100, 'the first visual editor follows the second');
      await pause(600);
      await at(1, 100, 'the second is where it was scrolled to');
      await at(0, 100, 'and so is the first');

      // A visual editor that starts beside another one of its document starts where that one is:
      // a tab that is hidden is released, and shown again it loads anew.
      await open('other.md', vscode.ViewColumn.Two);
      await until(() => api.attachedCount(uri) === 1, 'the hidden view is released');
      await probe(uri, 'scroll', { at: offsetOf(300) }, 0);
      await at(0, 300, 'the first visual editor is scrolled meanwhile');
      await open('follow.md', vscode.ViewColumn.Two, 1);
      await at(1, 300, 'shown again, the second starts where the first is', 1);

      // By the setting that has the visual editor follow the editor beside it.
      const settings = vscode.workspace.getConfiguration('markdown.preview');
      await settings.update('scrollPreviewWithEditor', false, Global);
      try {
        await pause(300);
        await probe(uri, 'scroll', { at: offsetOf(60) }, 0);
        await at(0, 60, 'the first visual editor is scrolled');
        await pause(600);
        await at(1, 300, 'the second no longer follows it', 1);
      } finally {
        await settings.update('scrollPreviewWithEditor', undefined, Global);
      }
      await pause(300);
      await probe(uri, 'scroll', { at: offsetOf(180) }, 0);
      await at(1, 180, 'with the setting back, it follows again');
      assert.equal((await probe(uri, 'snapshot', undefined, 0)).violations, 0, 'none of this broke a rule of the first page');
      assert.equal((await probe(uri, 'snapshot', undefined, 1)).violations, 0, 'nor of the second');

      await closeTabsOf(fileUri('other.md'));
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'what is selected, or the whole document, is copied as formatted text, and pasted back it is the Markdown it was',
    async () => {
      const uri = await open('copy.md');
      const document = documentOf(uri);
      const text = (): string => normalized(document);
      const before = text();
      interface Copied {
        done: boolean;
        prevented: boolean;
        held: boolean;
        restored: boolean;
        permission: string;
        other: boolean;
        types: string[];
        html: string;
        text: string;
      }
      /**
       * What "Copy as Formatted Text" puts on the clipboard, asked of the page the way the browser
       * asks it. The clipboard itself is left alone: it belongs to whoever is using the computer.
       */
      const copied = (): Promise<Copied> => api.request(uri, 'copyFormatted') as Promise<Copied>;
      const CELL = 'border:1px solid #999;padding:4px 8px';
      const paragraph = '<strong>bold</strong>, a <a href="https://example.com">site</a>, a guide and a <a href="https://example.org/page">page</a>';
      const whole = [
        '<h1>Copy</h1>',
        `<p>A paragraph with ${paragraph}.</p>`,
        `<ul><li>one</li><li>${String.fromCodePoint(0x2611)} done</li></ul>`,
        '<table style="border-collapse:collapse"><thead><tr>' +
          `<th style="${CELL}">Name</th><th style="${CELL};text-align:right">Qty</th>` +
          '</tr></thead><tbody><tr>' +
          `<td style="${CELL}">pen</td><td style="${CELL};text-align:right">2</td>` +
          '</tr></tbody></table>',
        '<blockquote><p><strong>Note</strong></p><p>Read this.</p></blockquote>',
        '<pre><code class="language-js">const a = 1 &lt; 2;</code></pre>',
      ].join('\n');

      // The command is one of the extension, for a document that is edited or only read.
      assert.ok((await vscode.commands.getCommands(true)).includes('markdownVisual.copyAsFormattedText'));

      // With nothing selected: the whole document, without its front matter. The address of a
      // link by reference is the one the document defines; a link to a file of the project is text.
      await probe(uri, 'select', { anchor: before.indexOf('# Copy') });
      const all = await copied();
      assert.equal(all.done, true, 'the page answers the copy');
      assert.equal(all.prevented, true, 'and the editor, which would answer with what is selected, is not asked');
      assert.equal(all.held, true, 'something is selected for the browser, which copies only then');
      assert.equal(all.restored, true, 'and the selection of the page is put back');
      // Asked from a menu of VS Code, the browser may not take the copy at once: the page then
      // writes the clipboard the other way, which VS Code lets the page of an extension do.
      assert.equal(all.other, true, 'the page has the other way to write the clipboard');
      assert.equal(all.permission, 'granted', 'and may use it');
      assert.deepEqual([...all.types].sort(), ['application/x-markdown-source', 'text/html', 'text/plain']);
      assert.equal(all.html, whole);
      assert.equal(all.text, before.slice(before.indexOf('# Copy')).trimEnd(), 'as plain text, the Markdown as it is written');

      // With a selection: that much, read by itself and with what the document defines.
      const picked = '**bold**, a [site](https://example.com), a [guide](guide/setup.md) and a [page][p]';
      const from = before.indexOf(picked);
      await probe(uri, 'select', { anchor: from + picked.length, head: from });
      const part = await copied();
      assert.equal(part.text, picked);
      assert.equal(part.html, `<p>${paragraph}</p>`);

      // Where nothing is edited it is copied all the same.
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'the view is in reading mode');
      assert.deepEqual(await copied(), part);
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'back to editing');

      // Pasted back into the editor, such a copy is the Markdown it was made from...
      await probe(uri, 'select', { anchor: before.length });
      assert.equal(await api.request(uri, 'paste', { data: { 'text/plain': part.text, 'text/html': part.html, 'application/x-markdown-source': '1' } }), true);
      await until(() => text() === `${before}${picked}`, 'the Markdown that was copied is pasted');
      // A copy that does not say what it is, is known by the editor that made it.
      await probe(uri, 'type', { text: '\n\n', at: text().length });
      assert.equal(await api.request(uri, 'paste', { data: { 'text/plain': part.text, 'text/html': part.html } }), true);
      await until(() => text() === `${before}${picked}\n\n${picked}`, 'the copy this editor made is pasted as the Markdown it is');
      // ...while the same formatted text from anywhere else is read as Markdown anew.
      await probe(uri, 'type', { text: '\n\n', at: text().length });
      assert.equal(await api.request(uri, 'paste', { data: { 'text/plain': 'bold, a site, a guide and a page', 'text/html': part.html } }), true);
      await until(() => text().endsWith('a guide and a [page](https://example.org/page)'), 'formatted text from elsewhere is read as Markdown');
      assert.ok(text().includes('\n\n**bold**, a [site](https://example.com), a guide and a [page]'), text().slice(before.length));
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      // Closed without being saved: the next tests do not carry it along.
      await inSync(uri);
      await vscode.commands.executeCommand('workbench.action.files.revert');
      await until(() => !document.isDirty, 'the document is as it was on disk');
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'a document is exported as one page, with its pictures, diagrams and formulas in it, where the user says',
    async () => {
      const uri = await open('export.md');
      const document = documentOf(uri);
      const before = normalized(document);
      await until(
        async () => {
          const shot = await probe(uri, 'snapshot');
          return shot.diagrams === 2 && shot.formulas === 2;
        },
        'the diagrams and the formulas of the document are drawn',
        60_000,
      );
      const pixel = `data:image/png;base64,${fs.readFileSync(fileUri('img/pixel.png').fsPath).toString('base64')}`;
      const DRAWING = /data:image\/svg\+xml;base64,[A-Za-z0-9+/=]+/g;
      /** The page saved at 'target', once all of it is there. */
      const saved = async (target: vscode.Uri): Promise<string> => {
        const whole = (): boolean => fs.existsSync(target.fsPath) && fs.readFileSync(target.fsPath, 'utf8').endsWith('</html>\n');
        await until(whole, `${target.path} is saved`, 60_000);
        return fs.readFileSync(target.fsPath, 'utf8');
      };
      const unasked = (): Promise<string> => api.request(uri, 'exportPage', { name: 'export' }) as Promise<string>;

      // The command is one of the extension.
      assert.ok((await vscode.commands.getCommands(true)).includes('markdownVisual.exportHtml'));

      // A page put together without the extension having been asked for an export is given no
      // file of the project: its picture stays the path the document has for it.
      assert.ok((await unasked()).includes('<img src="img/pixel.png" alt="A picture">'), 'no file is read for a page nobody asked for');

      // Asked for, the page is saved where the user says. Nobody is there to say: the test does.
      const target = fileUri('exported.html');
      api.answerSaves([target]);
      await vscode.commands.executeCommand('markdownVisual.exportHtml');
      const page = await saved(target);

      // What a browser needs to open it by itself: the language and the name the front matter
      // gives, and the rule that nothing in it runs.
      assert.ok(page.startsWith('<!DOCTYPE html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n'), page.slice(0, 120));
      assert.ok(
        page.includes(
          `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: https: http: file:; media-src https: http: file:; style-src 'unsafe-inline'; font-src data:">`,
        ),
      );
      assert.ok(page.includes('<title>Exported notes</title>'));
      assert.equal(/<script|<link|<iframe|<object|<embed|<form|\son[a-z]+=/i.test(page), false, 'nothing in the page runs, loads or sends');
      assert.equal(page.includes('title: Exported notes'), false, 'the front matter is not part of the page');

      const main = page.slice(page.indexOf('<main>\n') + 7, page.lastIndexOf('\n</main>')).split('\n');
      const MATH = '<math xmlns="http://www.w3.org/1998/Math/MathML"';
      const expected: (string | RegExp)[] = [
        '<h1 id="export">Export</h1>',
        '<p>A paragraph with <strong>bold</strong>, a <a href="https://example.com">site</a>, a <a href="guide/setup.md">guide</a>, a <a href="#the-end">section</a> ' +
          'and a note<sup class="footnote-ref"><a href="#fn:1" id="fnref:1">1</a></sup>.</p>',
        // The picture of the project is inside the page; the one that is not there keeps its path.
        `<p><img src="${pixel}" alt="A picture"></p>`,
        '<p><img src="img/none.png" alt="Missing"></p>',
        // The diagrams are pictures, with the size they are drawn in.
        /^<figure class="diagram"><img src="data:image\/svg\+xml;base64,[A-Za-z0-9+/=]+" alt="Diagram" width="\d+" height="\d+"><\/figure>$/,
        /^<figure class="diagram"><img src="data:image\/svg\+xml;base64,[A-Za-z0-9+/=]+" alt="Diagram" width="\d+" height="\d+"><\/figure>$/,
        // The formulas are the drawings the editor shows, with what they say for who cannot see them.
        /^<p>Inline <span class="katex"><span class="katex-mathml"><math xmlns="http:\/\/www\.w3\.org\/1998\/Math\/MathML"><semantics>.*<annotation encoding="application\/x-tex">a\^2<\/annotation><\/semantics><\/math><\/span><span class="katex-html" aria-hidden="true">.*<\/span><\/span> and<\/p>$/,
        /^<div class="math"><span class="katex-display"><span class="katex"><span class="katex-mathml"><math xmlns="http:\/\/www\.w3\.org\/1998\/Math\/MathML" display="block"><semantics>.*<annotation encoding="application\/x-tex">b\^2<\/annotation><\/semantics><\/math><\/span><span class="katex-html" aria-hidden="true">.*<\/span><\/span><\/span><\/div>$/,
        '<ul><li class="task"><input type="checkbox" disabled checked> done</li></ul>',
        '<div class="alert alert-tip"><p class="alert-title">Tip</p><p>Read this.</p></div>',
        '<details><summary>More</summary>',
        '<p>Inside.</p>',
        '</details>',
        '<video controls src="media/clip.mp4"></video>',
        '<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>',
        // Code has the colours of its language, each word of a kind in a part named after the kind.
        '<pre><code class="language-js"><span class="tok-keyword">const</span> answer = <span class="tok-number">42</span>; <span class="tok-comment">// &lt;b&gt; &amp; more</span></code></pre>',
        '<h2 id="the-end">The end</h2>',
        // The notes of the text are at the end of the page, below a line, wherever they are written.
        '<div class="footnotes">',
        `<p class="footnote" id="fn:1"><sup>1</sup> The note. <a class="footnote-back" href="#fnref:1" aria-label="Back to the text">${String.fromCodePoint(0x21a9)}</a></p>`,
        '</div>',
      ];
      assert.equal(main.length, expected.length, main.map((line) => line.slice(0, 100)).join('\n'));
      expected.forEach((line, index) => {
        if (typeof line === 'string') assert.equal(main[index], line, `block ${index + 1}`);
        else assert.match(main[index]!, line, `block ${index + 1}`);
      });
      assert.equal(page.split(MATH).length - 1, 2);
      // The style sheet that draws them is in the page, with its fonts written into it: no file is asked for.
      const sheets = [...page.matchAll(/<style>\n([\s\S]*?)\n<\/style>\n/g)].map((match) => match[1]!);
      assert.equal(sheets.length, 2, 'the style sheet of the page and the one of the formulas');
      assert.ok(sheets[1]!.startsWith('/* Formulas are drawn by the style sheet and the fonts of KaTeX'), sheets[1]!.slice(0, 80));
      assert.ok(sheets[1]!.includes('.katex') && sheets[1]!.includes('@font-face'));
      const fonts = [...sheets[1]!.matchAll(/url\(([^)]*)\)/g)].map((match) => match[1]!);
      assert.ok(fonts.length > 0 && fonts.every((address) => /^["']?data:font\//.test(address)), fonts.find((address) => !/^["']?data:font\//.test(address)));

      // The pictures of the page are pictures: each loads, and a drawing is one in which nothing
      // runs, with its labels as text of its own.
      interface Loaded {
        loaded: boolean;
        width: number;
        height: number;
        wellFormed?: boolean;
        scripts?: number;
        foreign?: number;
        handlers?: number;
        texts?: string[];
      }
      const drawings = page.match(DRAWING) ?? [];
      assert.equal(drawings.length, 2);
      const [picture, mermaid, plantuml] = (await api.request(uri, 'loadPictures', { addresses: [pixel, ...drawings] })) as Loaded[];
      assert.deepEqual(picture, { loaded: true, width: 64, height: 32 });
      for (const [name, drawing] of [
        ['Mermaid', mermaid],
        ['PlantUML', plantuml],
      ] as const) {
        assert.ok(drawing, name);
        assert.equal(drawing.loaded, true, `${name}: the drawing is a picture`);
        assert.ok(drawing.width > 20 && drawing.height > 20, `${name}: ${drawing.width} x ${drawing.height}`);
        assert.equal(drawing.wellFormed, true, `${name}: a picture any program reads`);
        assert.equal(drawing.scripts, 0, name);
        assert.equal(drawing.handlers, 0, name);
      }
      assert.equal(mermaid!.foreign, 0, 'the labels of a Mermaid drawing are text of the drawing');
      assert.ok(['Start', 'Finish'].every((label) => mermaid!.texts!.some((text) => text.includes(label))), JSON.stringify(mermaid!.texts));
      assert.ok(['Alice', 'Bob'].every((label) => plantuml!.texts!.some((text) => text.includes(label))), JSON.stringify(plantuml!.texts));
      // The size the page gives a drawing is the one it has.
      const sizes = [...page.matchAll(/alt="Diagram" width="(\d+)" height="(\d+)"/g)].map((match) => [Number(match[1]), Number(match[2])]);
      assert.deepEqual(sizes, [
        [mermaid!.width, mermaid!.height],
        [plantuml!.width, plantuml!.height],
      ]);

      // The document is as it was: an export changes nothing in it.
      assert.equal(normalized(document), before);
      assert.equal(document.isDirty, false);
      // The diagrams of the editor are still drawn as the editor draws them, not as on paper.
      await until(async () => (await probe(uri, 'snapshot')).diagrams === 2, 'the diagrams of the editor are still drawn');

      // One export was asked for, and one page was given files: the next page nobody asked for gets none.
      assert.ok((await unasked()).includes('<img src="img/pixel.png" alt="A picture">'), 'the leave to read files ended with the export');

      // Where nothing is edited, the document is exported all the same, and is the same page.
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'the view is in reading mode');
      const again = fileUri('exported in reading.html');
      api.answerSaves([again]);
      await vscode.commands.executeCommand('markdownVisual.exportHtml');
      const other = await saved(again);
      assert.equal(other.replace(DRAWING, 'drawing'), page.replace(DRAWING, 'drawing'));
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'back to editing');
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');

      fs.rmSync(target.fsPath);
      fs.rmSync(again.fsPath);
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'the document is exported to a PDF: a program in the place of the browser is handed a page that reaches nothing, in a folder that is gone afterwards',
    async () => {
      if (process.platform === 'win32') throw new Skip('the program that stands in for the browser is a script of the shell');
      const uri = await open('export.md');
      const document = documentOf(uri);
      const before = normalized(document);
      await until(async () => (await probe(uri, 'snapshot')).diagrams === 2 && (await probe(uri, 'snapshot')).formulas === 2, 'the diagrams and the formulas are drawn', 60_000);
      assert.ok((await vscode.commands.getCommands(true)).includes('markdownVisual.exportPdf'));

      // In the place of the browser: a script that notes what it was started with, keeps the page
      // it was handed and writes a PDF of its own; started with "fail" in its name, it writes none.
      const noted = fileUri('stand-in.args').fsPath;
      const seen = fileUri('stand-in.html').fsPath;
      const script = (fails: boolean): string =>
        [
          '#!/bin/sh',
          `printf '%s\\n' "$@" > '${noted}'`,
          'for arg in "$@"; do',
          '  case "$arg" in',
          '    --print-to-pdf=*) pdf="${arg#--print-to-pdf=}" ;;',
          '    file://*) page="${arg#file://}" ;;',
          '  esac',
          'done',
          `cp "$page" '${seen}'`,
          fails ? 'echo "the stand-in fails" >&2; exit 3' : `printf '%%PDF-1.4\\nstand-in\\n%%%%EOF\\n' > "$pdf"`,
          '',
        ].join('\n');
      const browser = fileUri('stand-in-browser.sh').fsPath;
      const failing = fileUri('stand-in-fails.sh').fsPath;
      fs.writeFileSync(browser, script(false), { mode: 0o755 });
      fs.writeFileSync(failing, script(true), { mode: 0o755 });
      const made = [noted, seen, browser, failing];
      /** What the program was started with, once it has run since `since`. */
      const startedWith = async (): Promise<string[]> => {
        await until(() => fs.existsSync(noted) && fs.existsSync(seen), 'the program in the place of the browser was run', 60_000);
        return fs.readFileSync(noted, 'utf8').trimEnd().split('\n');
      };
      const forget = (): void => {
        for (const file of [noted, seen]) fs.rmSync(file, { force: true });
      };
      const settings = vscode.workspace.getConfiguration('markdownVisual');

      api.usePdfBrowser(browser);
      try {
        // Asked for, the PDF is saved where the user says. Nobody is there to say: the test does.
        const target = fileUri('exported.pdf');
        made.push(target.fsPath);
        api.answerSaves([target]);
        await vscode.commands.executeCommand('markdownVisual.exportPdf');
        await until(() => fs.existsSync(target.fsPath) && fs.readFileSync(target.fsPath, 'utf8').endsWith('%%EOF\n'), 'the PDF is saved', 60_000);
        assert.equal(fs.readFileSync(target.fsPath, 'utf8'), '%PDF-1.4\nstand-in\n%%EOF\n', 'what is saved is what the program wrote');
        assert.equal(api.pdfProblem(), undefined);

        // The program was started with no window, a profile of its own and, with the pictures of
        // the web off as they are unless the user turns them on, no name of the net to be found.
        const args = await startedWith();
        assert.equal(args[0], '--headless');
        assert.ok(args.includes('--host-resolver-rules=MAP * ~NOTFOUND'), args.join(' '));
        assert.ok(args.includes('--no-pdf-header-footer'));
        const valueOf = (flag: string): string => args.find((arg) => arg.startsWith(flag))!.slice(flag.length);
        const folder = path.dirname(valueOf('--print-to-pdf='));
        // All it was handed is in one folder, made for this among the temporary files, and gone now.
        assert.match(path.basename(folder), /^markdown-visual-pdf-/);
        assert.equal(path.dirname(valueOf('--user-data-dir=')), folder);
        assert.equal(fileURLToPath(args[args.length - 1]!), path.join(folder, 'page.html'));
        assert.equal(folder.startsWith(vscode.workspace.workspaceFolders![0]!.uri.fsPath), false, 'the work is not done in the project');
        await until(() => !fs.existsSync(folder), 'the folder of the work is gone');

        // The page it was handed is the document as a page for a PDF: it reaches nothing…
        const page = fs.readFileSync(seen, 'utf8');
        assert.ok(page.startsWith('<!DOCTYPE html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n'), page.slice(0, 120));
        assert.ok(page.includes(`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; font-src data:">`));
        assert.ok(page.includes('<title>Exported notes</title>'));
        assert.equal(/<script|<link|<iframe|<object|<embed|<form|<video|\son[a-z]+=/i.test(page), false, 'nothing in the page runs, loads, plays or sends');
        // …is made for the paper of the settings, in the colours of the light page…
        assert.match(page, /^@page\{size:A4;margin:/m);
        assert.ok(page.includes('print-color-adjust:exact'));
        // …and names no file beside it: the link to one is its text, the picture that was read is
        // inside the page, the one that was not is named by what it shows, the video by its path.
        const main = page.slice(page.indexOf('<main>\n') + 7, page.lastIndexOf('\n</main>'));
        assert.ok(main.includes('a <a href="https://example.com">site</a>, a guide, a <a href="#the-end">section</a>'), main.slice(0, 400));
        assert.ok(main.includes('<p><img src="data:image/png;base64,'), 'the picture of the project is inside the page');
        assert.ok(main.includes('<p>Missing</p>'));
        assert.ok(main.includes('<p>media/clip.mp4</p>'));
        for (const address of main.matchAll(/\s(?:src|href)="([^"]*)"/g)) assert.match(address[1]!, /^(?:data:image\/|https:\/\/example\.com|#)/, address[1]);
        // Its sections are open, its diagrams and formulas drawn, and its code has its colours.
        assert.ok(main.includes('<details open><summary>More</summary>'));
        assert.equal(main.split('<figure class="diagram"><img src="data:image/svg+xml;base64,').length - 1, 2);
        assert.equal(main.split('class="katex-mathml"').length - 1, 2);
        assert.ok(main.includes('<span class="tok-keyword">const</span> answer = <span class="tok-number">42</span>;'));

        // The document is as it was: an export changes nothing in it.
        assert.equal(normalized(document), before);
        assert.equal(document.isDirty, false);

        // The paper is the one of the settings, and the document is exported where nothing is edited, too.
        forget();
        await settings.update('pdfPaperSize', 'Letter', vscode.ConfigurationTarget.Global);
        try {
          await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
          await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'the view is in reading mode');
          const again = fileUri('exported in reading.pdf');
          made.push(again.fsPath);
          api.answerSaves([again]);
          await vscode.commands.executeCommand('markdownVisual.exportPdf');
          await until(() => fs.existsSync(again.fsPath), 'the PDF is saved from reading mode', 60_000);
          await startedWith();
          assert.match(fs.readFileSync(seen, 'utf8'), /^@page\{size:letter;margin:/m);
        } finally {
          await settings.update('pdfPaperSize', undefined, vscode.ConfigurationTarget.Global);
          await vscode.commands.executeCommand('markdownVisual.enterEditMode');
          await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'back to editing');
        }

        // A browser that writes no PDF: nothing is saved, and the user is told.
        forget();
        api.usePdfBrowser(failing);
        const none = fileUri('not exported.pdf');
        api.answerSaves([none]);
        await vscode.commands.executeCommand('markdownVisual.exportPdf');
        await until(() => api.pdfProblem() === 'failed', 'the export is given up when the browser writes no PDF', 60_000);
        assert.equal(fs.existsSync(none.fsPath), false);
        const failedIn = path.dirname((await startedWith()).find((arg) => arg.startsWith('--print-to-pdf='))!.slice('--print-to-pdf='.length));
        await until(() => !fs.existsSync(failedIn), 'the folder of the work is gone all the same');

        // A computer with no browser that makes PDFs: the page is not even asked for one.
        forget();
        api.usePdfBrowser(null);
        api.answerSaves([none]);
        await vscode.commands.executeCommand('markdownVisual.exportPdf');
        await until(() => api.pdfProblem() === 'no browser', 'with no browser, the user is told there is none');
        await new Promise((resolve) => setTimeout(resolve, 500));
        assert.equal(fs.existsSync(none.fsPath), false);
        assert.equal(fs.existsSync(noted), false, 'nothing was run');
        assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');
      } finally {
        api.usePdfBrowser();
        api.answerSaves([]);
        for (const file of made) fs.rmSync(file, { force: true });
      }
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'the document is exported to a PDF by the browser of the computer, run with no window, when there is one',
    async () => {
      const browser = await api.findPdfBrowser();
      if (!browser) throw new Skip('no browser that makes PDFs (Chrome, Edge, Chromium, Brave) was found on this computer');
      const uri = await open('export.md');
      const document = documentOf(uri);
      const before = normalized(document);
      await until(async () => (await probe(uri, 'snapshot')).diagrams === 2 && (await probe(uri, 'snapshot')).formulas === 2, 'the diagrams and the formulas are drawn', 60_000);
      const temporary = (): string[] => fs.readdirSync(os.tmpdir()).filter((name) => name.startsWith('markdown-visual-pdf-'));
      const there = temporary();

      const target = fileUri('exported by the browser.pdf');
      api.answerSaves([target]);
      try {
        await vscode.commands.executeCommand('markdownVisual.exportPdf');
        const whole = (): boolean => fs.existsSync(target.fsPath) && fs.readFileSync(target.fsPath, 'latin1').trimEnd().endsWith('%%EOF');
        await until(() => whole() || api.pdfProblem() !== undefined, 'the PDF is saved, or the export is given up', 150_000);
        assert.equal(api.pdfProblem(), undefined, `${browser} made the PDF`);
        const pdf = fs.readFileSync(target.fsPath, 'latin1');
        assert.ok(pdf.startsWith('%PDF-'), pdf.slice(0, 20));
        assert.ok(pdf.length > 10_000, `a PDF of ${pdf.length} bytes`);
        // It is named as the document names itself, and its link to the web leads there.
        assert.ok(pdf.includes('/Title (Exported notes)'), 'the PDF has the title of the document');
        assert.ok(pdf.includes('/URI (https://example.com/)'), 'the link to the web is a link of the PDF');
        // It says nothing of where it was made: neither the folder of the work nor the file of the page.
        assert.equal(/markdown-visual-pdf-|page\.html|file:\/\//.test(pdf), false, 'the PDF names no file of the computer');
        assert.equal(pdf.includes(vscode.workspace.workspaceFolders![0]!.uri.fsPath), false);
        notes.push(`Export to PDF: ${path.basename(path.dirname(path.dirname(path.dirname(browser)))) || browser} made a PDF of ${Math.round(pdf.length / 1024)} KB.`);

        // Nothing is left among the temporary files, and the document is as it was.
        await until(() => temporary().every((name) => there.includes(name)), 'the folder of the work is gone');
        assert.equal(normalized(document), before);
        assert.equal(document.isDirty, false);
        assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');
      } finally {
        api.answerSaves([]);
        fs.rmSync(target.fsPath, { force: true });
      }
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'a drawn diagram is shown large and saved as a picture, from its buttons, from the menu of a right click and by command',
    async () => {
      const uri = await open('export.md');
      const document = documentOf(uri);
      const before = normalized(document);
      await until(async () => (await probe(uri, 'snapshot')).diagrams === 2, 'the diagrams of the document are drawn', 60_000);
      const lineOf = (text: string): number => before.slice(0, before.indexOf(text)).split('\n').length;
      const mermaidLine = lineOf('```mermaid');
      const plantUmlLine = lineOf('```plantuml');
      interface Zoom {
        role: string;
        modal: string;
        label: string;
        amount: string;
        drawing: string;
        width: number;
        height: number;
        focus: string;
        covers: boolean;
        buttons: { name: string; title: string; disabled: boolean }[];
      }
      /** The diagram shown large, after a button of it is pressed or a key is given to it; null when none is shown. */
      const zoom = (act: Record<string, unknown> = {}): Promise<Zoom | null> => api.request(uri, 'zoom', act) as Promise<Zoom | null>;
      const shown = async (what: string): Promise<Zoom> => {
        await until(async () => (await zoom()) !== null, what);
        return (await zoom())!;
      };
      const percent = (state: Zoom): number => Number(state.amount.replace('%', ''));

      // The commands are the extension's, and each drawn diagram has its two buttons.
      const commands = await vscode.commands.getCommands(true);
      assert.ok(commands.includes('markdownVisual.enlargeDiagram') && commands.includes('markdownVisual.saveDiagram'));
      const tools = await query(uri, '.mv-diagram [data-diagram-action]');
      assert.deepEqual(
        tools.map((tool) => [tool.data.diagramAction, tool.title]),
        [
          ['enlarge', 'Enlarge'],
          ['save', 'Save as picture'],
          ['enlarge', 'Enlarge'],
          ['save', 'Save as picture'],
        ],
      );

      // A right click on a diagram tells VS Code which one it is, by the line it starts on; on the
      // text it tells of none, and the menu has nothing for a diagram.
      const said = (selector: string, index = 0): Promise<Record<string, string>> => api.request(uri, 'context', { selector, index }) as Promise<Record<string, string>>;
      assert.equal((await said('.mv-diagram', 0))['markdownVisual.diagram'], String(mermaidLine));
      assert.equal((await said('.mv-diagram', 1))['markdownVisual.diagram'], String(plantUmlLine));
      assert.equal((await said('.mv-diagram .mv-drawing', 0))['markdownVisual.diagram'], String(mermaidLine), 'on the drawing itself too');
      assert.equal('markdownVisual.diagram' in (await said('.mv-heading')), false);

      // Its first button shows the diagram large, over the whole editor, whole and in the middle.
      assert.equal(await zoom(), null);
      await act(uri, 'click', { selector: '.mv-diagram [data-diagram-action="enlarge"]', index: 0 });
      const first = await shown('the diagram is shown large');
      assert.deepEqual([first.role, first.modal, first.label], ['dialog', 'true', 'Diagram']);
      assert.equal(first.covers, true, 'it covers the editor');
      assert.equal(first.drawing, 'svg', 'a Mermaid drawing, as the editor shows it');
      assert.equal(first.focus, 'mv-zoom-stage', 'the keys are its own from the start');
      assert.deepEqual(
        first.buttons.map((button) => [button.name, button.title, button.disabled]),
        [
          ['out', 'Zoom out', false],
          ['in', 'Zoom in', false],
          ['fit', 'Fit to window', false],
          ['save', 'Save as picture', false],
          ['close', 'Close', false],
        ],
      );
      assert.ok(first.width > 50 && first.height > 50, `${first.width} x ${first.height}`);
      const fitted = percent(first);
      assert.ok(fitted >= 10 && fitted <= 800, first.amount);
      // Opening it took nothing from the document, and nothing was selected or typed.
      assert.equal(normalized(document), before);
      assert.equal(await editingCell(uri), null);

      // Larger and smaller, by its buttons and by the keys, and whole again.
      const larger = (await zoom({ press: 'in' }))!;
      assert.ok(Math.abs(larger.width / first.width - 1.25) < 0.05 || percent(larger) === 800, `${first.width} -> ${larger.width}`);
      const smaller = (await zoom({ press: 'out' }))!;
      assert.ok(Math.abs(smaller.width - first.width) <= 2, `${first.width} -> ${smaller.width}`);
      const byKey = (await zoom({ key: '+' }))!;
      assert.ok(Math.abs(byKey.width - larger.width) <= 2, 'the plus key is the button');
      assert.ok(Math.abs((await zoom({ key: '-' }))!.width - first.width) <= 2, 'and the minus key, the other');
      await zoom({ press: 'in' });
      await zoom({ press: 'in' });
      assert.equal(percent((await zoom({ key: '0' }))!), fitted, 'zero shows it whole again');
      assert.equal(percent((await zoom({ press: 'fit' }))!), fitted);
      // The focus goes round inside it, and never to the editor behind.
      const order: string[] = [];
      for (let step = 0; step < 6; step++) order.push((await zoom({ key: 'Tab' }))!.focus);
      assert.deepEqual(order, ['out', 'in', 'fit', 'save', 'close', 'mv-zoom-stage']);
      assert.equal((await zoom({ key: 'Tab', shift: true }))!.focus, 'close');
      // Esc closes it.
      assert.equal(await zoom({ key: 'Escape' }), null);
      assert.equal(normalized(document), before);

      // From the menu of a right click, the command is given the diagram the click was on.
      await vscode.commands.executeCommand('markdownVisual.enlargeDiagram', { 'markdownVisual.diagram': String(plantUmlLine) });
      const second = await shown('the PlantUML diagram is shown large');
      assert.equal(second.drawing, 'img', 'a PlantUML drawing is a picture, here too');
      assert.ok(second.width > 20 && second.height > 20);
      assert.equal(await zoom({ press: 'close' }), null, 'its last button closes it');

      // By name it is the diagram the cursor is in; with the cursor anywhere else, the user is told.
      await probe(uri, 'select', { anchor: before.indexOf('# Export') + 3 });
      await vscode.commands.executeCommand('markdownVisual.enlargeDiagram');
      await until(async () => (await probe(uri, 'snapshot')).notice === 'There is no diagram at the cursor.', 'the user is told there is no diagram there');
      assert.equal(await zoom(), null);
      await vscode.commands.executeCommand('markdownVisual.enlargeDiagram', { 'markdownVisual.diagram': '2' });
      await vscode.commands.executeCommand('markdownVisual.enlargeDiagram', { 'markdownVisual.diagram': '99999' });
      await vscode.commands.executeCommand('markdownVisual.enlargeDiagram', { 'markdownVisual.diagram': 'x' });
      await inSync(uri);
      assert.equal(await zoom(), null, 'a line that has no diagram shows none');
      await probe(uri, 'select', { anchor: before.indexOf('graph TD') + 2 });
      await vscode.commands.executeCommand('markdownVisual.enlargeDiagram');
      assert.equal((await shown('the diagram whose code the cursor is in is shown large')).drawing, 'svg');
      assert.equal(await zoom({ key: 'Escape' }), null);
      await probe(uri, 'select', { anchor: before.indexOf('# Export') });
      await until(async () => (await probe(uri, 'snapshot')).diagrams === 2, 'the diagram is drawn again in place of its code');

      // The other button saves the diagram as a picture, where the user says. Nobody is there to
      // say: the test does. Named as a PNG, the file is one, twice as large as the drawing.
      const png = fileUri('saved diagram.png');
      api.answerSaves([png]);
      await act(uri, 'click', { selector: '.mv-diagram [data-diagram-action="save"]', index: 0 });
      await until(() => fs.existsSync(png.fsPath) && fs.statSync(png.fsPath).size > 100, 'the picture is saved', 60_000);
      const bytes = fs.readFileSync(png.fsPath);
      assert.deepEqual([...bytes.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 'a PNG');
      assert.equal(bytes.subarray(12, 16).toString('latin1'), 'IHDR');
      const [pngWidth, pngHeight] = [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
      assert.ok(pngWidth > 100 && pngHeight > 100, `${pngWidth} x ${pngHeight}`);

      // Named as an SVG, it is the drawing itself: a picture any program reads, in which nothing runs.
      const svg = fileUri('saved diagram.svg');
      api.answerSaves([svg]);
      await vscode.commands.executeCommand('markdownVisual.saveDiagram', { 'markdownVisual.diagram': String(plantUmlLine) });
      await until(() => fs.existsSync(svg.fsPath) && fs.readFileSync(svg.fsPath, 'utf8').trimEnd().endsWith('</svg>'), 'the drawing is saved', 60_000);
      const drawing = fs.readFileSync(svg.fsPath, 'utf8');
      assert.ok(drawing.startsWith('<svg'), drawing.slice(0, 80));
      assert.equal(/<script|\son[a-z]+=|javascript:/i.test(drawing), false);
      interface Loaded {
        loaded: boolean;
        width: number;
        height: number;
        wellFormed?: boolean;
        scripts?: number;
        handlers?: number;
        texts?: string[];
      }
      const address = (file: vscode.Uri, type: string): string => `data:${type};base64,${fs.readFileSync(file.fsPath).toString('base64')}`;
      const [asPng, asSvg] = (await api.request(uri, 'loadPictures', { addresses: [address(png, 'image/png'), address(svg, 'image/svg+xml')] })) as Loaded[];
      assert.deepEqual(asPng, { loaded: true, width: pngWidth, height: pngHeight });
      assert.ok(asSvg!.loaded && asSvg!.wellFormed, 'the saved drawing is shown as a picture');
      assert.deepEqual([asSvg!.scripts, asSvg!.handlers], [0, 0]);
      assert.ok(['Alice', 'Bob'].every((label) => asSvg!.texts!.some((text) => text.includes(label))), JSON.stringify(asSvg!.texts));
      // The Mermaid drawing, as an SVG of its own: twice its size is the size of its PNG.
      const mermaidSvg = fileUri('saved mermaid.SVG');
      api.answerSaves([mermaidSvg]);
      await vscode.commands.executeCommand('markdownVisual.saveDiagram', { 'markdownVisual.diagram': String(mermaidLine) });
      await until(() => fs.existsSync(mermaidSvg.fsPath) && fs.readFileSync(mermaidSvg.fsPath, 'utf8').trimEnd().endsWith('</svg>'), 'the Mermaid drawing is saved', 60_000);
      const [asMermaid] = (await api.request(uri, 'loadPictures', { addresses: [address(mermaidSvg, 'image/svg+xml')] })) as Loaded[];
      assert.ok(asMermaid!.loaded && asMermaid!.wellFormed);
      assert.deepEqual([asMermaid!.width * 2, asMermaid!.height * 2], [pngWidth, pngHeight]);
      assert.ok(['Start', 'Finish'].every((label) => asMermaid!.texts!.some((text) => text.includes(label))), JSON.stringify(asMermaid!.texts));

      // Where nothing is edited the diagrams are looked at and saved all the same.
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'the view is in reading mode');
      await until(async () => (await query(uri, '.mv-diagram [data-diagram-action]')).length === 4, 'the diagrams have their buttons in reading mode');
      await act(uri, 'click', { selector: '.mv-diagram [data-diagram-action="enlarge"]', index: 1 });
      assert.equal((await shown('a diagram is shown large in reading mode')).drawing, 'img');
      // The button of the large view saves the diagram it shows.
      const fromView = fileUri('saved from view.png');
      api.answerSaves([fromView]);
      await zoom({ press: 'save' });
      await until(() => fs.existsSync(fromView.fsPath) && fs.statSync(fromView.fsPath).size > 100, 'the picture is saved from the large view', 60_000);
      assert.deepEqual([...fs.readFileSync(fromView.fsPath).subarray(0, 4)], [0x89, 0x50, 0x4e, 0x47]);
      assert.equal(await zoom({ key: 'Escape' }), null);
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'back to editing');

      assert.equal(normalized(document), before, 'none of this changed the document');
      assert.equal(document.isDirty, false);
      assert.equal((await probe(uri, 'snapshot')).violations, 0, 'none of this broke a rule of the page');
      for (const file of [png, svg, mermaidSvg, fromView]) fs.rmSync(file.fsPath);
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'from the keyboard, a reference leads to its note and the note back to where the cursor came from',
    async () => {
      const uri = await open('footnotes.md');
      const document = documentOf(uri);
      const before = normalized(document);
      const at = (text: string, from = 0): number => before.indexOf(text, from);
      const head = async (): Promise<number> => (await probe(uri, 'snapshot')).head;
      const lit = async (): Promise<string> => (await query(uri, '.cm-line.mv-flash'))[0]?.text ?? '';
      const said = async (): Promise<string> => (await probe(uri, 'snapshot')).notice;
      const go = (): Thenable<unknown> => vscode.commands.executeCommand('markdownVisual.goToFootnote');
      const inView = async (position: number): Promise<boolean> => {
        const line = before.slice(0, position).split('\n').length;
        const now = await probe(uri, 'snapshot');
        return now.topLine <= line && line <= now.bottomLine;
      };
      assert.ok((await vscode.commands.getCommands(true)).includes('markdownVisual.goToFootnote'));

      // With the cursor on a reference (the second one to this note), to the text of its note,
      // far below: the cursor goes there, the line is in view and lit.
      const firstB = at('[^b]');
      const secondB = at('[^b]', firstB + 1);
      const noteB = at('[^b]: ') + 6;
      assert.ok(secondB > firstB && noteB > secondB);
      await probe(uri, 'select', { anchor: secondB + 2 });
      await probe(uri, 'scroll', { at: 0 });
      assert.equal(await inView(noteB), false, 'the note is out of view');
      await go();
      await until(async () => (await head()) === noteB, 'the cursor is at the start of the text of the note');
      await until(() => inView(noteB), 'the note is in view');
      await until(async () => (await lit()).includes('The note of the first claim'), 'the line of the note is lit');

      // From that note, back to the reference the cursor came from: the second, not the first.
      await go();
      await until(async () => (await head()) === secondB + 4, 'the cursor is back, after the reference it came from');
      await until(() => inView(secondB), 'the reference is in view');
      await until(async () => (await lit()).includes('A first'), 'the line of the reference is lit');

      // From a note the keyboard did not lead to: to the first place the text refers to it.
      await probe(uri, 'select', { anchor: at('[^a]: ') + 12 });
      await go();
      await until(async () => (await head()) === at('[^a]') + 4, 'the cursor is after the first reference to the note');
      // And from the label of a note as from its text.
      await probe(uri, 'select', { anchor: at('[^b]: ') + 2 });
      await go();
      await until(async () => (await head()) === firstB + 4, 'the label of a note leads back too');

      // Where there is nowhere to go, the user is told why, and the cursor stays.
      const stays = async (position: number, notice: string): Promise<void> => {
        await probe(uri, 'select', { anchor: position });
        await go();
        await until(async () => (await said()) === notice, `the user is told: ${notice}`);
        assert.equal(await head(), position);
      };
      await stays(at('[^none]') + 3, 'No note is written for this reference.');
      await stays(at('[^unused]: ') + 14, 'Nothing in the text refers to this note.');
      await stays(at('# Footnotes') + 4, 'The cursor is not on a footnote.');
      await stays(at('Mind the step') + 3, 'The cursor is not on a footnote.');

      // Where nothing is edited there is no cursor to move: the command does nothing.
      await probe(uri, 'select', { anchor: secondB + 2 });
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'the view is in reading mode');
      await inSync(uri);
      // Read, a reference is drawn whole: a window that has the focus rests the cursor at its end.
      const resting = await head();
      assert.ok(resting === secondB + 2 || resting === secondB + 4, `the cursor is still on the reference: ${resting}`);
      await go();
      await inSync(uri);
      assert.equal(await head(), resting);
      assert.equal(await inView(noteB), false, 'and the view stays where it is');
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'back to editing');

      assert.equal(normalized(document), before, 'going about changed nothing');
      assert.equal(document.isDirty, false);
      assert.equal((await probe(uri, 'snapshot')).violations, 0);
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'a note goes on with what is written four columns in, and is found in a nested item of a list',
    async () => {
      const uri = await open('longnotes.md');
      const document = documentOf(uri);
      const before = normalized(document);
      const at = (text: string, from = 0): number => before.indexOf(text, from);
      const texts = async (selector: string): Promise<string[]> => (await query(uri, selector)).map((found) => found.text);
      const head = async (): Promise<number> => (await probe(uri, 'snapshot')).head;
      const said = async (): Promise<string> => (await probe(uri, 'snapshot')).notice;
      const go = (): Thenable<unknown> => vscode.commands.executeCommand('markdownVisual.goToFootnote');
      await probe(uri, 'select', { anchor: 0 });

      // Each reference is the number of its note: also of the note written four columns in, in a
      // nested item, and of the one whose text is below its label.
      await until(async () => (await texts('.mv-footnote-ref')).length === 4, 'the references are drawn');
      assert.deepEqual(await texts('.mv-footnote-ref'), ['1', '2', '3', '2']);
      assert.deepEqual(await texts('.mv-footnote-label'), ['2.', '1.', '3.'], 'each note starts with its number');
      const hints = (await query(uri, '.mv-footnote-ref')).map((found) => found.title.split('\n')[0]);
      assert.deepEqual(hints, ['The first paragraph of a long note,', 'A note in a nested item.', 'The text starts below the label.', 'A note in a nested item.']);

      // Every line of a note is drawn as one: its paragraphs, its list and the empty lines between them.
      const noteLines = await texts('.cm-line.mv-footnote');
      assert.equal(noteLines.length, 11);
      assert.ok(
        noteLines.some((line) => line.trim() === 'Its second paragraph, with emphasis.'),
        'the text of a paragraph that follows the first is drawn like any other',
      );
      assert.ok(
        noteLines.some((line) => line.includes('[^not]: no note is written inside a note.')),
        'a label inside a note is text',
      );
      assert.ok(!noteLines.some((line) => line.includes('After the notes') || line.includes('Text after the list')));

      // From any line of a note, the keyboard leads back to the text.
      for (const words of ['which goes on', 'Its second paragraph', 'a list in the note']) {
        await probe(uri, 'select', { anchor: at(words) + 3 });
        await go();
        await until(async () => (await head()) === at('[^long]') + 7, `back from "${words}"`);
      }
      // And from the text to a note in a nested item, and to one whose text is below its label.
      await probe(uri, 'select', { anchor: at('[^deep]') + 2 });
      await go();
      await until(async () => (await head()) === at('[^deep]: ') + 9, 'to the note in the nested item');
      await probe(uri, 'select', { anchor: at('[^below]') + 2 });
      await go();
      await until(async () => (await head()) === at('[^below]:') + 9, 'to the label that stands alone on its line');
      // A label written inside a note refers to a note of its own, and there is none.
      await probe(uri, 'select', { anchor: at('[^not]') + 3 });
      await go();
      await until(async () => (await said()) === 'No note is written for this reference.', 'the user is told');

      assert.equal(normalized(document), before, 'going about changed nothing');
      assert.equal(document.isDirty, false);
      assert.equal((await probe(uri, 'snapshot')).violations, 0);
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'read, a document has its notes at its end, in the order of their numbers, with all that is written in them',
    async () => {
      const uri = await open('longnotes.md');
      const document = documentOf(uri);
      const before = normalized(document);
      const texts = async (selector: string): Promise<string[]> => (await query(uri, selector)).map((found) => found.text);
      const count = async (selector: string): Promise<number> => (await query(uri, selector)).length;
      /** A text with every run of spaces and line breaks as one space: how a page shows it. */
      const squeezed = (text: string): string => text.replace(/\s+/g, ' ').trim();
      const click = (selector: string, index: number): Promise<unknown> => act(uri, 'click', { selector, index, events: ['mousedown', 'mouseup', 'click'] });
      const NOTE = '.mv-footnotes .mv-footnotes-note';
      const TEXT = `${NOTE} > .mv-footnotes-text`;
      const NUMBER = `${NOTE} > .mv-footnote-label`;
      await probe(uri, 'select', { anchor: 0 });

      // Edited, every note is where it is written, and the page ends with the document.
      await until(async () => (await count('.cm-line.mv-footnote')) === 11, 'the lines of the notes are drawn');
      assert.equal(await count('.mv-footnotes'), 0, 'nothing is added at the end of the page');

      // Read, the notes the text refers to are at the end of the page, in the order of their numbers.
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'the view is in reading mode');
      await until(async () => (await count(NOTE)) === 3, 'the notes are drawn at the end of the page');
      assert.equal(await count('.mv-footnotes'), 1);
      assert.ok((await query(uri, '.cm-content > :last-child'))[0]?.classes.includes('mv-footnotes'), 'they are the last thing of the page');
      assert.deepEqual(await texts(NUMBER), ['1.', '2.', '3.']);
      assert.deepEqual(
        (await query(uri, NOTE)).map((note) => note.data.note),
        ['long', 'deep', 'below'],
      );
      // Where they are written, nothing of them is shown.
      assert.equal(await count('.cm-line.mv-footnote'), 0, 'no line of a note is where it is written');
      const lines = await texts('.cm-line');
      assert.equal(
        lines.some((line) => /long note|in a nested item\.|starts below|a list in the note/.test(line)),
        false,
        lines.join('|'),
      );
      for (const kept of ['A nested item', 'Text after the list.', 'After the notes.']) {
        assert.ok(
          lines.some((line) => line.includes(kept)),
          `the text around the notes is still there: ${kept}`,
        );
      }
      // A note is shown with all that is written in it: its paragraphs, what is marked in them, its list.
      assert.deepEqual((await texts(`${TEXT} > p`)).map(squeezed), [
        'The first paragraph of a long note, which goes on without being indented.',
        'Its second paragraph, with emphasis.',
        '[^not]: no note is written inside a note.',
        'A note in a nested item.',
        'The text starts below the label.',
      ]);
      assert.deepEqual(await texts(`${TEXT} em`), ['emphasis']);
      assert.deepEqual(await texts(`${TEXT} > ul > li`), ['a list in the note']);

      // A click on a reference leads to its note there, and the number of the note back to the text.
      await click('.cm-line .mv-footnote-ref', 1);
      let reached: Described | undefined;
      await until(async () => (reached = (await query(uri, `${NOTE}.mv-flash`))[0])?.shown === true, 'the note is lit, where it can be seen');
      assert.equal(reached!.data.note, 'deep');
      assert.equal((await query(uri, NUMBER))[1]?.title, 'Back to the text');
      await click(NUMBER, 1);
      await until(async () => ((await query(uri, '.cm-line.mv-flash'))[0]?.text ?? '').startsWith('A claim'), 'the line that refers to the note is lit');
      assert.equal(await count(`${NOTE}.mv-flash`), 0, 'and the note no longer is');

      // Edited again, the notes are back where they are written.
      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'back to editing');
      await until(async () => (await count('.cm-line.mv-footnote')) === 11, 'the lines of the notes are drawn again');
      assert.equal(await count('.mv-footnotes'), 0);

      assert.equal(normalized(document), before, 'reading changed nothing');
      assert.equal(document.isDirty, false);
      assert.equal((await probe(uri, 'snapshot')).violations, 0);
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'read, a long document shows at its end a note written far below what the editor has read so far',
    async () => {
      const uri = await open('farnotes.md');
      const document = documentOf(uri);
      const before = normalized(document);
      const tree = (): Promise<{ levels: number; length: number; read: boolean }> =>
        api.request(uri, 'tree') as Promise<{ levels: number; length: number; read: boolean }>;
      const click = (selector: string): Promise<unknown> => act(uri, 'click', { selector, index: 0, events: ['mousedown', 'mouseup', 'click'] });
      const NOTE = '.mv-footnotes .mv-footnotes-note';
      await probe(uri, 'select', { anchor: 0 });
      await probe(uri, 'scroll', { at: 0 });
      await vscode.commands.executeCommand('markdownVisual.enterReadingMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'read', 'the view is in reading mode');
      // The editor reads ahead of the view, and no further: the end of this document is not read yet.
      assert.ok((await tree()).length < before.length, 'the note is written beyond what was read');
      assert.equal((await query(uri, NOTE)).length, 0, 'and far from view: nothing of it is drawn');

      // A click on the reference reads the document to its end, and leads to the note there.
      await click('.cm-line .mv-footnote-ref');
      let reached: Described | undefined;
      await until(
        async () => (reached = (await query(uri, `${NOTE}.mv-flash`))[0])?.shown === true,
        'the note at the end of the page is lit, where it can be seen',
      );
      assert.equal(reached!.text, '1.The note at the far end.');
      assert.equal((await tree()).length, before.length, 'the document was read to its end');
      assert.equal(
        (await query(uri, '.cm-line')).some((line) => line.text.includes('The note at the far end.')),
        false,
        'the note is not shown where it is written',
      );
      // And its number leads back to the top.
      await click(`${NOTE} > .mv-footnote-label`);
      await until(async () => ((await query(uri, '.cm-line.mv-flash'))[0]?.text ?? '').startsWith('A claim'), 'the line that refers to the note is lit');
      await until(async () => (await probe(uri, 'snapshot')).topLine <= 3, 'at the top of the document');

      await vscode.commands.executeCommand('markdownVisual.enterEditMode');
      await until(async () => (await probe(uri, 'snapshot')).mode === 'edit', 'back to editing');
      assert.equal(normalized(document), before, 'reading changed nothing of it');
      assert.equal(document.isDirty, false);
      assert.equal((await probe(uri, 'snapshot')).violations, 0);
      await closeTabsOf(uri);
      await until(() => api.editorCount(uri) === 0, 'its editors are closed');
    },
  ],
  [
    'the page of an editor is made anew in a moment, every time its tab is shown',
    async () => {
      // A page is not kept while its tab is hidden: it is made again every time the tab is shown,
      // so what a page takes to load is paid at every switch between tabs. Each document is opened
      // and closed several times over: the first time is told apart, the others by their middle.
      const middle = (values: number[]): number => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]!;
      const said: string[] = [];
      for (const name of ['load-text.md', 'load-code.md']) {
        const loads: { arrived: number; ran: number; shown: number; last: number }[] = [];
        for (let round = 0; round < 6; round++) {
          const uri = await open(name);
          const snapshot = await probe(uri, 'settle');
          assert.equal(snapshot.violations, 0, 'nothing was blocked by the content security policy');
          const weight = (await api.request(uri, 'weight')) as Weight;
          const script = weight.files.find((file) => file.name === 'webview.js');
          assert.ok(script, `the script of the page is among its files: ${weight.files.map((file) => file.name).join(', ')}`);
          loads.push({ arrived: script.arrived, ran: weight.ran, shown: weight.shown, last: Math.max(...weight.files.map((file) => file.arrived)) });
          await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
          await until(() => api.editorCount(uri) === 0, 'the editor is closed');
        }
        const [first, ...others] = loads;
        const of = (pick: (load: (typeof loads)[number]) => number): string => `${middle(others.map(pick))} ms (the first time ${pick(first!)} ms)`;
        said.push(
          `${name}: its script had arrived after ${of((load) => load.arrived)} and had run after ${of((load) => load.ran)}, ` +
            `the document was shown after ${of((load) => load.shown)}, the last of its files had arrived after ${of((load) => load.last)}`,
        );
        for (const load of loads) assert.ok(load.shown >= 0 && load.shown < 3000, `shown after ${load.shown} ms`);
      }
      notes.push(`a page, from the moment it began to load, in the middle of five times: ${said.join('; ')}`);
    },
  ],
  [
    'a long document opens and is typed in without delay',
    async () => {
      const asked = Date.now();
      const uri = await open('long.md');
      const opened = Date.now() - asked;
      const document = documentOf(uri);
      const first = await probe(uri, 'snapshot');
      const lines = first.text.split('\n').length;
      // The limits are for the usual size and the usual build. Asked for another size (see
      // scripts/e2e.mjs), or while coverage or the processor time is measured, which slows the
      // code down, the times are only told.
      const usualSize = !process.env.MVE_E2E_LONG_LINES && !process.env.MVE_E2E_COVERAGE && !process.env.MVE_E2E_PROFILE;
      if (usualSize) assert.ok(lines > 20_000, `the document has ${lines} lines`);
      assert.equal(first.text, normalized(document));

      const middle = (values: number[]): number => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]!;
      const places: [string, number][] = [
        ['at the start', first.text.indexOf('Line 1 of section 1,')],
        ['in the middle', first.text.indexOf('Line 1 of section 270,')],
        ['at the end', first.text.lastIndexOf('Line 12 of section')],
      ];
      const said: string[] = [];
      const late: string[] = [];
      for (const [where, at] of places) {
        assert.ok(at > 0, `the document has the place ${where}`);
        const measure = async (): Promise<{ change: number; drawn: number; slowest: number }> => {
          // Asked for profiles (see scripts/e2e.mjs), the page marks this stretch for the launcher.
          const profile = process.env.MVE_E2E_PROFILE ? { profile: `typing ${where}` } : {};
          const timed = (await api.request(uri, 'timeTyping', { at, count: 30, ...profile })) as { change: number[]; drawn: number[] };
          return { change: middle(timed.change), drawn: middle(timed.drawn), slowest: Math.max(...timed.drawn) };
        };
        // A key held down repeats about every 33 ms: a character has to be taken in well within that.
        const inTime = (time: { change: number; drawn: number }): boolean => time.change < 16 && time.drawn < 50;
        let time = await measure();
        let again = '';
        // Something else busy on the machine slows a measurement down, so a slow one is taken once
        // more: the editor is judged by what it does when it is given the time.
        if (usualSize && !inTime(time)) {
          again = `, measured again after ${time.change.toFixed(1)} ms and ${time.drawn.toFixed(1)} ms`;
          const second = await measure();
          if (inTime(second) || second.change < time.change) time = second;
        }
        said.push(`${where} ${time.change.toFixed(1)} ms (drawn after ${time.drawn.toFixed(1)} ms, slowest ${time.slowest.toFixed(0)} ms${again})`);
        if (time.change >= 16) late.push(`a typed character is not taken in within a frame ${where}: ${time.change.toFixed(1)} ms`);
        if (time.drawn >= 50) late.push(`a typed character is not on screen at once ${where}: ${time.drawn.toFixed(1)} ms`);
      }
      const inFront = vscode.window.state.focused;
      await until(() => normalized(document).includes('x'.repeat(30)), 'what was typed reached the document');
      await inSync(uri);
      notes.push(
        `a document of ${lines} lines (${Math.round(first.text.length / 1024)} KB) was open ${opened} ms after it was asked for, ` +
          `its page showing it ${first.shownAfter} ms after it began to load; a typed character took, in the middle of 30: ${said.join('; ')}` +
          (inFront ? '' : ' (measured with the window of the tests behind another one)') +
          `; ${await weightOf(uri)}`,
      );
      const { violations } = await probe(uri, 'snapshot');
      // Closed without being saved, whatever the times were: the next tests do not carry it along.
      await checkpoint();
      await vscode.commands.executeCommand('workbench.action.revertAndCloseActiveEditor');
      await until(() => api.editorCount(uri) === 0, 'the editor is closed');
      assert.equal(violations, 0);
      if (usualSize) {
        assert.deepEqual(late, []);
        assert.ok(first.shownAfter < 5000, `the page showed the document after ${first.shownAfter} ms`);
      }
    },
  ],
  [
    'the theme command switches VS Code between light and dark, and the editor follows',
    async () => {
      const uri = await open('links.md');
      // The diagrams are at the top; the view may have been left further down.
      await probe(uri, 'scroll', { at: 0 });
      await probe(uri, 'settle');
      const isDark = (): boolean =>
        vscode.window.activeColorTheme.kind === vscode.ColorThemeKind.Dark || vscode.window.activeColorTheme.kind === vscode.ColorThemeKind.HighContrast;
      const before = isDark();
      assert.equal((await probe(uri, 'snapshot')).dark, before);

      await vscode.commands.executeCommand('markdownVisual.toggleTheme');
      await until(() => isDark() === !before, 'VS Code changes theme');
      await until(async () => (await probe(uri, 'snapshot')).dark === !before, 'the editor follows');
      await until(async () => {
        const now = await probe(uri, 'settle');
        return now.diagrams >= 1 && now.diagramErrors === 0;
      }, 'the diagrams are drawn again for the new theme');

      await vscode.commands.executeCommand('markdownVisual.toggleTheme');
      await until(() => isDark() === before, 'VS Code changes back');
      await until(async () => (await probe(uri, 'snapshot')).dark === before, 'and so does the editor');
      assert.equal((await probe(uri, 'snapshot')).violations, 0);
    },
  ],
  [
    'the texts are in the language of VS Code and, for Spanish, of the country',
    async () => {
      const real = api.language();
      assert.equal(real.display, vscode.env.language);
      // This VS Code has a profile of its own, without language packs: it is shown in English.
      if (real.display === 'en') assert.equal(real.tag, 'en-US');
      assert.ok(real.hints.length > 0 && real.hints.every((hint) => /^[A-Za-z]{2,3}(?:[-_][A-Za-z0-9]+)*$/.test(hint)), `hints: ${real.hints.join(', ')}`);
      notes.push(`VS Code is shown in "${real.display}", so the extension speaks ${real.tag}; where the user is, by the locales VS Code reports: ${real.hints.join(', ')}`);

      const video = {
        en: 'Video not found, or in a format that cannot be played here',
        latin: 'Video no encontrado o en un formato que no se puede reproducir aquí',
        plate: 'Video no encontrado o en un formato que no se puede reproducir acá',
      };
      // [display language of VS Code, locales of the system] → language, the name of the document
      // (a text of the page), what the page says of the video, what a list asks (a text of the host)
      // and one of the entries it offers.
      const cases: [string, string[], string, string, string, string, string][] = [
        ['en', [], 'en-US', 'Markdown document', video.en, 'Select the kind of diagram', 'Pie chart'],
        ['pt-br', ['en-us'], 'pt-BR', 'Documento Markdown', 'Vídeo não encontrado, ou em um formato que não pode ser reproduzido aqui', 'Selecione o tipo de diagrama', 'Gráfico de pizza'],
        ['es', [], 'es-419', 'Documento Markdown', video.latin, 'Seleccione el tipo de diagrama', 'Gráfico circular'],
        ['es', ['es', 'es-ve'], 'es-419', 'Documento Markdown', video.latin, 'Seleccione el tipo de diagrama', 'Gráfico circular'],
        ['es', ['es-ar'], 'es-AR', 'Documento Markdown', video.plate, 'Seleccioná el tipo de diagrama', 'Gráfico de torta'],
        ['es', ['en-us', 'es-uy'], 'es-UY', 'Documento Markdown', video.plate, 'Seleccioná el tipo de diagrama', 'Gráfico de torta'],
        ['es', ['es-cl'], 'es-CL', 'Documento Markdown', video.latin, 'Selecciona el tipo de diagrama', 'Gráfico de torta'],
        ['es', ['en-co'], 'es-CO', 'Documento Markdown', video.latin, 'Selecciona el tipo de diagrama', 'Gráfico de torta'],
        ['es', ['es-pe'], 'es-PE', 'Documento Markdown', video.latin, 'Selecciona el tipo de diagrama', 'Gráfico circular'],
        ['es', ['es-419', 'es-mx'], 'es-MX', 'Documento Markdown', video.latin, 'Selecciona el tipo de diagrama', 'Gráfica de pastel'],
        ['es', ['es-es'], 'es-ES', 'Documento Markdown', 'Vídeo no encontrado o en un formato que no se puede reproducir aquí', 'Selecciona el tipo de diagrama', 'Gráfico circular'],
        ['fr', ['es-mx'], 'fr', 'Document Markdown', 'Vidéo introuvable ou dans un format qui ne peut pas être lu ici', 'Sélectionnez le type de diagramme', 'Graphique en secteurs'],
        ['de-ch', [], 'de', 'Markdown-Dokument', 'Video nicht gefunden oder in einem Format, das hier nicht wiedergegeben werden kann', 'Diagrammtyp auswählen', 'Kreisdiagramm'],
        ['it', [], 'it', 'Documento Markdown', 'Video non trovato o in un formato che non può essere riprodotto qui', 'Seleziona il tipo di diagramma', 'Grafico a torta'],
        // A language without a translation, and one that cannot be read: English.
        ['ja', ['es-mx'], 'en-US', 'Markdown document', video.en, 'Select the kind of diagram', 'Pie chart'],
        ['', [], 'en-US', 'Markdown document', video.en, 'Select the kind of diagram', 'Pie chart'],
      ];
      try {
        for (const [display, hints, tag, label, message, prompt, entry] of cases) {
          const where = `VS Code in "${display}" with ${hints.join(', ') || 'no hint'}`;
          await api.useLanguage(display, hints);
          assert.equal(api.language().tag, tag, where);

          // A page opened now is given the texts of that language.
          const uri = await open('language.md');
          await until(async () => (await query(uri, '.mv-video-message')).length === 1, `the page says the video cannot be played (${where})`, 15_000);
          const snapshot = await probe(uri, 'snapshot');
          assert.equal(snapshot.lang, tag, where);
          assert.equal(snapshot.label, label, where);
          assert.equal((await query(uri, '.mv-video-message'))[0]!.text, `${message}: missing.mp4`, where);
          assert.equal(snapshot.violations, 0);

          // So are the lists of the host. No entry has this label: nothing is chosen, nothing inserted.
          api.answerPicks(['(nothing)']);
          await vscode.commands.executeCommand('markdownVisual.insertDiagram');
          const asked = api.lastPick();
          assert.equal(asked?.placeHolder, prompt, where);
          assert.ok(asked?.labels.includes(entry), `${where}: "${entry}" among ${asked?.labels.join(', ')}`);

          await checkpoint();
          await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
          await until(() => api.editorCount(uri) === 0, 'the editor is closed');
        }
      } finally {
        // Back to the language VS Code really is shown in.
        await api.useLanguage();
      }
      assert.deepEqual(api.language(), real);
      // Asking for the list of diagrams and choosing nothing left the file as it was.
      assert.equal(fs.readFileSync(fileUri('language.md').fsPath, 'utf8'), '# Language\n\n<video src="missing.mp4" controls></video>\n');
    },
  ],
];

/**
 * When the launcher asks for it, records which code of the extension runs in this process and
 * writes it to the file the launcher named. Started before the extension is loaded.
 */
async function recordCoverage(target: string | undefined): Promise<(main: string) => Promise<void>> {
  if (!target) return () => Promise.resolve();
  const session = new inspector.Session();
  session.connect();
  const post = <T>(method: string, params?: object): Promise<T> =>
    new Promise((resolve, reject) => {
      session.post(method, params, (error: Error | null, result?: object) => (error ? reject(error) : resolve(result as T)));
    });
  await post('Profiler.enable');
  await post('Profiler.startPreciseCoverage', { callCount: true, detailed: true });
  return async (main) => {
    const { result } = await post<{ result: { url: string }[] }>('Profiler.takePreciseCoverage');
    // Only the bundle of this extension: the ones built into VS Code run in the same process.
    const own = result.filter((script) => {
      try {
        return fs.realpathSync(script.url.startsWith('file:') ? fileURLToPath(script.url) : script.url) === main;
      } catch {
        return false;
      }
    });
    fs.writeFileSync(target, JSON.stringify(own));
    session.disconnect();
    // The launcher asks the editor pages what they ran several times a second: let it ask once more.
    await new Promise((resolve) => setTimeout(resolve, 1000));
  };
}

export async function run(): Promise<void> {
  const stopRecording = await recordCoverage(process.env.MVE_E2E_COVERAGE).catch((error: unknown) => {
    console.log(`Coverage is not recorded in the extension host: ${String(error)}`);
    return () => Promise.resolve();
  });
  const extension = vscode.extensions.getExtension(EXTENSION_ID);
  assert.ok(extension, `extension ${EXTENSION_ID} is not installed`);
  const exported = (await extension.activate()) as { test?: TestApi } | undefined;
  assert.ok(exported?.test, 'the extension does not expose its test hooks (not in test mode?)');
  api = exported.test;

  if (process.env.MVE_E2E_FOCUS) {
    // Someone is watching and was asked to click this window; without that, some tests are skipped.
    await until(() => vscode.window.state.focused, 'this window has the focus', 60_000).catch(() => undefined);
  }

  // The launcher may ask for a few tests only, by words of their names.
  const only = process.env.MVE_E2E_ONLY;
  // Pieces of names, with "|" between them: the tests whose name has one of the pieces.
  const pieces = only ? only.split('|').filter((piece) => piece !== '') : [];
  const selected = pieces.length > 0 ? tests.filter(([name]) => pieces.some((piece) => name.includes(piece))) : tests;

  const passed: string[] = [];
  const skipped: { name: string; reason: string }[] = [];
  const failed: { name: string; error: string }[] = [];
  for (const [name, test] of selected) {
    try {
      await test();
      await checkpoint();
      passed.push(name);
      console.log(`ok   ${name}`);
    } catch (error) {
      if (error instanceof Skip) {
        skipped.push({ name, reason: error.message });
        console.log(`skip ${name}: ${error.message}`);
        continue;
      }
      const message = error instanceof Error ? (error.stack ?? error.message) : String(error);
      if (!(await pageIsDrawn())) {
        // Not a verdict on the extension: the test could not see the page.
        const reason = `the VS Code window was not being drawn (hidden, minimized or on another desktop), and this test looks at the page; it stopped at: ${message.split('\n')[0]}`;
        skipped.push({ name, reason });
        console.log(`skip ${name}: ${reason}`);
        continue;
      }
      failed.push({ name, error: `${message}\n(window focused: ${vscode.window.state.focused})` });
      console.log(`FAIL ${name}\n${message}`);
    }
  }

  // Leave nothing modified behind, so VS Code closes without asking.
  await vscode.workspace.saveAll(false);
  await stopRecording(fs.realpathSync(vscode.Uri.joinPath(extension.extensionUri, 'dist', 'extension.js').fsPath)).catch(
    (error: unknown) => console.log(`Coverage could not be written: ${String(error)}`),
  );
  const report = process.env.MVE_E2E_RESULT;
  if (report) fs.writeFileSync(report, JSON.stringify({ version: vscode.version, passed, skipped, failed, notes }, null, 2));
  if (failed.length > 0) throw new Error(`${failed.length} of ${selected.length} integration tests failed`);
}
