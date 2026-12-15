// The custom editor: one webview per open editor, one synchronisation session per document.
import { randomBytes } from 'node:crypto';
import * as os from 'node:os';
import * as vscode from 'vscode';
import {
  CONTEXT_MATH,
  CONTEXT_MODE,
  MAX_PASTED_BYTES,
  MAX_SUGGESTIONS,
  parseWebviewMessage,
  PDF_PAPERS,
  type AutoCloseMode,
  type AutoSurroundMode,
  type DropMessage,
  type EditorCommandName,
  type EditorConfig,
  type EditorMode,
  type HostMessage,
  type InitMessage,
  type PasteFilesMessage,
  type PasteFilesMode,
  type PasteUrlMode,
  type PathSuggestion,
  type PdfPaper,
  type PictureMessage,
  type ReadImagesMessage,
  type SectionSuggestion,
  type SuggestMessage,
  type ViewCommandName,
} from '../shared/protocol';
import { mathMacros } from '../shared/math';
import { characterOf, lineOf, placeOf } from '../shared/scrollPlace';
import { FIRST_WIDTH, firstAsk, nextAsk, rowsBetween, rowsKept, type Asking, type TextLines } from '../shared/screenRows';
import { opensIn, withEditor, withoutEditor } from './associations';
import type { Pick } from './documentLink';
import { TextDocumentPort, toWireChanges } from './documentPort';
import { joinSnippets, localSnippet, webSnippet, type Snippet } from './drops';
import { fromBase64 } from '../shared/base64';
import {
  dataAddress,
  exportName,
  imageType,
  isPng,
  isSvg,
  MAX_EXPORT_IMAGE_BYTES,
  MAX_EXPORT_IMAGES_BYTES,
  pictureFormat,
  pictureName,
} from './exportFiles';
import { renderHtml } from './html';
import { l10n } from './l10n';
import { classifyLink, fileKind, fileName, isMarkdownPath, lineOfFragment, relativeTarget, withoutExtension } from './links';
import { headingsOf, lineNow, listLabel, titleOf } from './outline';
import { copiesPastedFiles, PastedFileSaver } from './pastedFiles';
import { browserCandidates, browserProgram, firstProgram, isProgram, printToPdf } from './pdf';
import { wireProblems, withLines, type HeadingLine } from './problems';
import { Session, type PanelPort } from './session';
import { isInside, pathSuggestions, typedFolder } from './suggestions';
import { webviewStrings } from './strings';
import { countWords, readingMinutes, WORDS_PER_MINUTE } from '../shared/words';
import { MAX_OUTLINE_LENGTH, outlineOf, readsMath } from './workspaceFiles';

export const VIEW_TYPE = 'ayvumd.editor';

const VERIFY_DELAY_MS = 750;
/** How long the problems other extensions report are gathered before they are sent to the page. */
const PROBLEMS_DELAY_MS = 150;
/** How long the page is given to say where its cursor is. */
const SELECTION_TIMEOUT_MS = 3000;
/** How many fixes are asked for one place, at most. */
const MAX_FIXES = 30;
const TEST_TIMEOUT_MS = 20_000;
/** How long a visible page may stay silent before it is loaded again; doubles each time. */
const START_TIMEOUT_MS = 4000;
/** Pause before a page that reported a failed load is loaded again; doubles each time. */
const RETRY_DELAY_MS = 150;
const MAX_RELOADS = 3;
/** How long a section named by a link waits for the document that has it to be shown. */
const REVEAL_TIMEOUT_MS = 15_000;
/** How long the text editor asked for is waited for before its place is given up. */
const TEXT_EDITOR_TIMEOUT_MS = 3000;
/** A text editor has stopped scrolling when what it shows did not change for this long. */
const SETTLE_MS = 150;
/** How long a text editor is given to stop scrolling. */
const SETTLE_TIMEOUT_MS = 1000;
/** How long a document is left to change before its words are counted again. */
const WORD_COUNT_DELAY_MS = 300;
/** How long a text editor is taken to be going where it was asked to: what it shows meanwhile is not someone scrolling it. */
const FOLLOW_QUIET_MS = 300;
/** A text editor that was asked to show something has got there once what it shows did not change for this long. */
const ARRIVED_MS = 60;
/** How long such an editor is given to change what it shows at all, before it is taken to have been there already. */
const STAYED_MS = 150;
/** How long a page is given to put an export together: its diagrams are drawn for it, one by one. */
const EXPORT_TIMEOUT_MS = 120_000;
/**
 * A text editor that starts this many characters, at most, from where it was left did not
 * scroll: its lines were wrapped again, as when its width changes.
 */
const SAME_START = 40;

class DocumentBinding {
  readonly session: Session;
  readonly editors = new Set<EditorPanel>();
  /** True while the pages show problems: the next list is sent even when it is empty, to clear them. */
  problemsShown = false;
  private verifyTimer: ReturnType<typeof setTimeout> | undefined;
  private problemsTimer: ReturnType<typeof setTimeout> | undefined;
  /** The words of the document, and the version of it they were counted in. */
  private counted: { version: number; words: number } | undefined;

  constructor(
    readonly document: vscode.TextDocument,
    private readonly sendProblems: (binding: DocumentBinding) => void,
    onWarn?: (message: string) => void,
  ) {
    this.session = new Session(new TextDocumentPort(document), onWarn);
  }

  /** The words of the document as it now is: counted again only once it has changed. */
  get words(): number {
    const { version } = this.document;
    if (this.counted?.version !== version) {
      this.counted = { version, words: countWords(this.document.getText().split(/\r\n?|\n/)).words };
    }
    return this.counted.words;
  }

  /**
   * The integrity check runs once the document has been quiet for a moment. The problems are
   * sent again then: their places are those of the document as it now is.
   */
  scheduleVerify(): void {
    clearTimeout(this.verifyTimer);
    this.verifyTimer = setTimeout(() => {
      this.session.verify();
      this.sendProblems(this);
    }, VERIFY_DELAY_MS);
  }

  /** Other extensions report in bursts: what they found is sent once they are done. */
  scheduleProblems(): void {
    clearTimeout(this.problemsTimer);
    this.problemsTimer = setTimeout(() => this.sendProblems(this), PROBLEMS_DELAY_MS);
  }

  dispose(): void {
    clearTimeout(this.verifyTimer);
    clearTimeout(this.problemsTimer);
  }
}

class EditorPanel implements PanelPort {
  /** True while the webview is loaded and following the document. */
  attached = false;
  disposed = false;
  allowRemoteImages = false;
  /** Times in a row the page was loaded again because it did not start. */
  reloads = 0;
  /** Number of the document given to the page; a new number makes VS Code load the page again. */
  attempt = 0;
  /** True once the user was told that the page does not start. */
  reported = false;
  /** True when the bytes this page sends arrive as bytes (see `InitMessage.binary`). */
  binary = false;
  /** How many words the page says are selected in it. */
  selectedWords = 0;
  /** Until when the page is putting together an export the user asked for: what it asks and sends for one is taken only then. */
  exportUntil = 0;
  /** What that export is of: a page of its own, or a PDF, with the browser found to make it. */
  exportAs: 'html' | 'pdf' = 'html';
  exportBrowser: string | undefined;
  /** True while the user is being asked where to save a diagram of this page: one question at a time. */
  savingPicture = false;
  /**
   * The place of the document the page was last known to have at the top (see `scrollPlace`):
   * where it said it was scrolled to, or where it was sent. Undefined when that is not known.
   */
  place: number | undefined;
  startTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    readonly binding: DocumentBinding,
    readonly panel: vscode.WebviewPanel,
    readonly editable: boolean,
    public mode: EditorMode,
  ) {}

  post(message: HostMessage): void {
    if (!this.disposed) void this.panel.webview.postMessage(message);
  }
}

interface TestReply {
  ok: boolean;
  value: unknown;
}

/**
 * A place in a document: a selection, as [line, character, line, character] from its anchor to
 * the cursor, and the line at the top of the view.
 */
interface Place {
  range: readonly [number, number, number, number];
  top: number;
}

/** The setting of VS Code that says which editor a file opens in. */
const ASSOCIATIONS = 'workbench.editorAssociations';

/**
 * The text editor of VS Code that has the focus, once it is one of this document. VS Code tells
 * the extensions which editor that is a moment after it opens one. Undefined when none comes.
 */
function focusedTextEditor(uri: vscode.Uri): Promise<vscode.TextEditor | undefined> {
  const key = uri.toString();
  const focused = (): vscode.TextEditor | undefined => {
    const editor = vscode.window.activeTextEditor;
    return editor && editor.document.uri.toString() === key ? editor : undefined;
  };
  const already = focused();
  if (already) return Promise.resolve(already);
  return new Promise((resolve) => {
    const finish = (editor: vscode.TextEditor | undefined): void => {
      clearTimeout(timer);
      listener.dispose();
      resolve(editor);
    };
    const listener = vscode.window.onDidChangeActiveTextEditor(() => {
      const editor = focused();
      if (editor) finish(editor);
    });
    const timer = setTimeout(() => finish(undefined), TEXT_EDITOR_TIMEOUT_MS);
  });
}

/** The lines of a document, as the arithmetic of the rows of the screen takes them (see `screenRows`). */
function linesOf(document: vscode.TextDocument): TextLines {
  return { count: document.lineCount, length: (line) => (line >= 0 && line < document.lineCount ? document.lineAt(line).text.length : 0) };
}

/** A setting of the text editor that is a number of lines or of characters; `fallback` for what is none. */
function countSet(settings: vscode.WorkspaceConfiguration, name: string, fallback: number): number {
  const value = settings.get<unknown>(name);
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback;
}

/**
 * How many rows the text editor of VS Code is set to keep above what it is asked to show at the
 * top, for a document: the room of its sticky headings, or the lines it keeps around the cursor.
 */
function rowsSetAbove(document: vscode.TextDocument): number {
  const settings = vscode.workspace.getConfiguration('editor', document);
  const sticky = settings.get<unknown>('stickyScroll.enabled') === false ? 0 : countSet(settings, 'stickyScroll.maxLineCount', 5);
  return Math.max(sticky, countSet(settings, 'cursorSurroundingLines', 0));
}

/**
 * How wide the rows of a text editor of a document are taken to be before it showed how wide
 * they are: by how the editor is set to wrap its lines. Without end when it is set not to.
 */
function firstRowWidth(document: vscode.TextDocument): number {
  const settings = vscode.workspace.getConfiguration('editor', document);
  const wrap = settings.get<unknown>('wordWrap');
  if (wrap === 'off') return Number.POSITIVE_INFINITY;
  const column = countSet(settings, 'wordWrapColumn', FIRST_WIDTH);
  return (wrap === 'wordWrapColumn' || wrap === 'bounded') && column > 0 ? column : FIRST_WIDTH;
}

/**
 * How many rows of the screen a text editor shows, by how wide its rows are taken to be.
 * Without end for one that does not yet tell what it shows.
 */
function rowsShown(text: vscode.TextEditor, lines: TextLines, width: number): number {
  let rows = 0;
  for (const range of text.visibleRanges) rows += rowsBetween(lines, range.start, range.end, width) + 1;
  return rows > 1 ? rows : Number.POSITIVE_INFINITY;
}

/** A text editor that was had to start at a place of its document. */
interface Led {
  /** Until when what it shows is it getting there, and not someone scrolling it. */
  until: number;
  /** Where that left it. */
  left: vscode.Position | undefined;
  /** What it was asked to show for that, while it may still be asked for something else. */
  asking: Asking | undefined;
  /** The version of the document it was asked in: in another one the lines are other lines. */
  version: number;
  /** The timer after which it is looked at again. */
  look: ReturnType<typeof setTimeout> | undefined;
}

/**
 * The place a text editor of VS Code is at (see `scrollPlace`): the first line it shows whole
 * and, when it wraps its lines, how far into that line it starts. Undefined while it shows nothing.
 */
function placeAtTop(editor: vscode.TextEditor): number | undefined {
  const start = editor.visibleRanges[0]?.start;
  if (!start || start.line >= editor.document.lineCount) return undefined;
  return placeOf(start.line, start.character, editor.document.lineAt(start.line).text.length);
}

/**
 * The first line a text editor of VS Code shows, once it has stopped scrolling and, when it is
 * being had to start somewhere (`busy`), once it is no longer asked for anything.
 */
function settledTop(editor: vscode.TextEditor, busy: () => boolean = () => false): Promise<number | undefined> {
  return new Promise((resolve) => {
    const finish = (): void => {
      clearTimeout(quiet);
      clearTimeout(limit);
      listener.dispose();
      resolve(editor.visibleRanges[0]?.start.line);
    };
    const whenQuiet = (): void => {
      if (busy()) quiet = setTimeout(whenQuiet, SETTLE_MS);
      else finish();
    };
    let quiet = setTimeout(whenQuiet, SETTLE_MS);
    const limit = setTimeout(finish, SETTLE_TIMEOUT_MS);
    const listener = vscode.window.onDidChangeTextEditorVisibleRanges((event) => {
      if (event.textEditor !== editor) return;
      clearTimeout(quiet);
      quiet = setTimeout(whenQuiet, SETTLE_MS);
    });
  });
}

export class MarkdownVisualEditorProvider implements vscode.CustomTextEditorProvider, vscode.Disposable {
  private readonly bindings = new Map<string, DocumentBinding>();
  private readonly editors = new Set<EditorPanel>();
  private readonly disposables: vscode.Disposable[] = [];
  private readonly testWaiters = new Map<number, (reply: TestReply) => void>();
  private testSequence = 0;
  private readonly selectionWaiters = new Map<number, (place: Place | undefined) => void>();
  private selectionSequence = 0;
  /** Only ever set by the integration tests: how many of the next page loads are made to fail, and how. */
  private failLoads = 0;
  private failSilently = false;
  /** Only ever filled by the integration tests: the entries to choose in the next lists shown. */
  private readonly pickAnswers: string[] = [];
  /**
   * Only ever set by the integration tests: what the last list answered that way asked and
   * offered, and how far each entry is set in.
   */
  private lastPick: { placeHolder: string; labels: string[]; indents: number[] } | undefined;
  /** Only ever set by the integration tests: the text to read instead of the clipboard of the system. */
  private clipboardStandIn: string | undefined;
  /** Only ever filled by the integration tests: where the next exports are saved, in place of asking. */
  private readonly saveAnswers: vscode.Uri[] = [];
  /**
   * Only ever set by the integration tests: the program that stands in for the browser that
   * makes PDFs, or null for a computer with no such browser.
   */
  private pdfBrowserStandIn: string | null | undefined;
  /** Why the last "Export to PDF" came to nothing, when it did: for the integration tests to read. */
  private pdfProblem: string | undefined;
  private active: EditorPanel | undefined;
  private readonly structureChanged = new vscode.EventEmitter<boolean>();
  private readonly scrolledActive = new vscode.EventEmitter<number>();
  /**
   * Told when the structure the side bar shows may be another: another editor came in front, or
   * (with `true`) the document in front changed.
   */
  readonly onDidChangeStructure = this.structureChanged.event;
  /** Told when the visual editor in front was scrolled or taken to a line: the line now at its top, counted from zero. */
  readonly onDidScrollActive = this.scrolledActive.event;
  /**
   * What an editor is to show once it is ready and shows this document: the section a followed
   * link named, or the place the text editor was at when the visual editor was asked for.
   */
  private pendingReveal: { document: string; fragment?: string; place?: Place; expires: number } | undefined;
  /**
   * The last time one editor of a document took over from the other: the line each of the two
   * had at the top. The text editor of VS Code does not always get to start at the line it is to
   * (the end of the document, lines folded in it), and then the two numbers differ; without
   * this, going back and forth between the editors would move the view a little each time.
   */
  private handover: { document: string; text: number; visual: number } | undefined;
  /** Where each text editor in view was last seen to start: it scrolled when that changes. */
  private readonly textStarts = new WeakMap<vscode.TextEditor, vscode.Position>();
  /** The text editors that were had to start at a place, most often the place of a visual editor. */
  private readonly led = new WeakMap<vscode.TextEditor, Led>();
  /** How wide the rows of each of them were last found to be (see `screenRows`). */
  private readonly rowWidths = new WeakMap<vscode.TextEditor, number>();
  /** The timers after which one of them is looked at again. */
  private readonly looks = new Set<ReturnType<typeof setTimeout>>();
  /** The words of the document shown by the focused visual editor, in the status bar. */
  private readonly wordCount: vscode.StatusBarItem;
  private wordCountTimer: ReturnType<typeof setTimeout> | undefined;
  /** Whether the item is in the status bar now, which VS Code does not tell. */
  private wordCountShown = false;

  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly log: vscode.LogOutputChannel,
  ) {
    this.wordCount = vscode.window.createStatusBarItem('ayvumd.wordCount', vscode.StatusBarAlignment.Right, 100);
    this.disposables.push(
      this.wordCount,
      this.structureChanged,
      this.scrolledActive,
      vscode.workspace.onDidChangeTextDocument((event) => this.onDocumentChanged(event)),
      vscode.workspace.onWillSaveTextDocument((event) => {
        // Typing is sent in small batches; make sure the last batch is in the document being saved.
        const binding = this.bindings.get(event.document.uri.toString());
        if (binding && binding.session.panelCount > 0) event.waitUntil(binding.session.flush());
      }),
      vscode.workspace.onDidChangeConfiguration((event) => {
        if (event.affectsConfiguration(ASSOCIATIONS)) this.updateDefaultContext();
        const followed = [
          'ayvumd',
          'markdown.preview',
          'markdown.editor',
          'markdown.suggest',
          'markdown.math',
          'editor.autoClosingBrackets',
          'editor.autoSurround',
          'editor.multiCursorModifier',
          'editor.suggestOnTriggerCharacters',
          'editor.acceptSuggestionOnEnter',
        ];
        if (followed.some((section) => event.affectsConfiguration(section))) this.refreshConfiguration();
      }),
      vscode.workspace.onDidGrantWorkspaceTrust(() => this.refreshConfiguration()),
      vscode.window.onDidChangeTextEditorVisibleRanges((event) => this.onTextScrolled(event.textEditor)),
      // What other extensions find in the documents shown here (spelling, links, style).
      vscode.languages.onDidChangeDiagnostics((event) => {
        for (const uri of event.uris) this.bindings.get(uri.toString())?.scheduleProblems();
      }),
    );
    // The menus offer to make this editor the default, or the text editor again: one of the two.
    void vscode.commands.executeCommand('setContext', 'ayvumd.started', true);
    this.updateDefaultContext();
  }

  dispose(): void {
    clearTimeout(this.wordCountTimer);
    for (const look of this.looks) clearTimeout(look);
    this.looks.clear();
    for (const waiter of this.selectionWaiters.values()) waiter(undefined);
    this.selectionWaiters.clear();
    for (const disposable of this.disposables.splice(0)) disposable.dispose();
    for (const editor of this.editors) clearTimeout(editor.startTimer);
    for (const binding of this.bindings.values()) binding.dispose();
    this.bindings.clear();
  }

  resolveCustomTextEditor(document: vscode.TextDocument, panel: vscode.WebviewPanel): void {
    const key = document.uri.toString();
    let binding = this.bindings.get(key);
    if (!binding) {
      binding = new DocumentBinding(
        document,
        (which) => this.sendProblems(which),
        (message) => this.log.warn(message),
      );
      this.bindings.set(key, binding);
    }
    const owner = binding;

    // `false` means a file system known to be read-only; unknown schemes are treated as writable
    // and a refused edit switches the editor to reading mode later.
    const editable = vscode.workspace.fs.isWritableFileSystem(document.uri.scheme) !== false;
    const editor = new EditorPanel(owner, panel, editable, editable ? this.defaultMode(document) : 'read');
    owner.editors.add(editor);
    this.editors.add(editor);
    this.updateEditorsContext();

    panel.webview.options = {
      enableScripts: true,
      enableForms: false,
      localResourceRoots: this.resourceRoots(document),
    };
    this.render(editor);

    const subscriptions = [
      panel.webview.onDidReceiveMessage((raw: unknown) => this.onMessage(editor, raw)),
      panel.onDidChangeViewState(() => this.onViewState(editor)),
    ];
    panel.onDidDispose(() => {
      editor.disposed = true;
      clearTimeout(editor.startTimer);
      for (const subscription of subscriptions) subscription.dispose();
      this.detach(editor);
      owner.editors.delete(editor);
      this.editors.delete(editor);
      this.updateEditorsContext();
      if (this.active === editor) this.setActive(undefined);
      if (owner.editors.size === 0) {
        owner.dispose();
        this.bindings.delete(key);
      }
    });
    if (panel.active) this.setActive(editor);
  }

  /**
   * Shows a list to choose from. What is typed is looked for in the description of the entries
   * too (the folder of a document, the language of a diagram).
   */
  readonly pick: Pick = (items, placeHolder) => {
    const answer = this.pickAnswers.shift();
    if (answer === undefined) return vscode.window.showQuickPick(items, { placeHolder, matchOnDescription: true });
    // In a test: the entry with this label, or with this "label · description".
    this.lastPick = {
      placeHolder,
      labels: items.map((item) => item.label.trim()),
      indents: items.map((item) => item.label.length - item.label.trimStart().length),
    };
    return Promise.resolve(
      items.find((item) => item.label.trim() === answer || `${item.label.trim()} · ${item.description ?? ''}` === answer),
    );
  };

  /** URI of the document shown by the focused visual editor, if any. */
  get activeDocumentUri(): vscode.Uri | undefined {
    return this.active?.binding.document.uri;
  }

  setMode(mode: EditorMode): void {
    const editor = this.active;
    if (!editor || (mode === 'edit' && !editor.editable)) return;
    editor.mode = mode;
    editor.post({ type: 'command', name: 'setMode', arg: mode });
    this.updateContext();
  }

  /** Writes a link in the focused visual editor, provided it still shows the document the link was made for. */
  writeLink(from: vscode.Uri, target: string, text: string): void {
    const editor = this.active;
    if (!editor || !editor.attached || editor.mode !== 'edit') return;
    if (editor.binding.document.uri.toString() !== from.toString()) return;
    editor.post({ type: 'writeLink', target, text });
  }

  /**
   * "Open in Visual Editor". Asked for from the text editor of the same document, the visual
   * editor opens at the place that one is at: the same selection, the same line at the top.
   */
  async openVisualEditor(uri: vscode.Uri): Promise<void> {
    const text = vscode.window.activeTextEditor;
    const key = uri.toString();
    if (text && text.document.uri.toString() === key) {
      const { anchor, active } = text.selection;
      const shown = text.visibleRanges[0]?.start.line ?? active.line;
      // Still where the visual editor left it: the visual editor is where it was, too.
      const before = this.handover;
      const top = before && before.document === key && before.text === shown ? before.visual : shown;
      this.handover = { document: key, text: shown, visual: top };
      this.pendingReveal = {
        document: key,
        place: { range: [anchor.line, anchor.character, active.line, active.character], top },
        expires: Date.now() + REVEAL_TIMEOUT_MS,
      };
    }
    try {
      await vscode.commands.executeCommand('vscode.openWith', uri, VIEW_TYPE);
    } catch (error) {
      this.pendingReveal = undefined;
      throw error;
    }
    this.revealPending(this.active);
  }

  /**
   * "Open in Text Editor": the text editor of VS Code on the document of the focused visual
   * editor, at the place this one is at: the same selection, and the same line at the top.
   */
  async openTextEditor(): Promise<void> {
    const editor = this.active;
    if (!editor) return;
    const { document, session } = editor.binding;
    const place = editor.attached ? await this.askPlace(editor) : undefined;
    // The page sent what was typed before it answered: a place means something once that is applied.
    if (place) await session.idle();
    const at = (line: number, character: number): vscode.Position => document.validatePosition(new vscode.Position(line, character));
    const selection = place ? new vscode.Selection(at(place.range[0], place.range[1]), at(place.range[2], place.range[3])) : undefined;
    await vscode.commands.executeCommand('vscode.openWith', document.uri, 'default', selection ? { selection } : undefined);
    if (!place || !selection) return;
    const opened = await focusedTextEditor(document.uri);
    if (!opened) return;
    // The command above takes a range: which end of it the cursor is at is said here.
    if (selection.isReversed) opened.selection = selection;
    this.lead(opened, at(place.top, 0));
    const shown = await settledTop(opened, () => this.led.get(opened)?.asking !== undefined);
    if (shown !== undefined) this.handover = { document: document.uri.toString(), text: shown, visual: place.top };
  }

  /**
   * Makes the visual editor the one Markdown files open in, or the text editor again. This is a
   * setting of the user, written only because the user asked: nothing else of it is touched.
   * Answers whether the visual editor now is, or no longer is, the one they open in, as asked.
   */
  async setDefaultEditor(visual: boolean): Promise<boolean> {
    const settings = vscode.workspace.getConfiguration('workbench');
    const own = settings.inspect<unknown>('editorAssociations')?.globalValue;
    await settings.update('editorAssociations', visual ? withEditor(own, VIEW_TYPE) : withoutEditor(own, VIEW_TYPE), vscode.ConfigurationTarget.Global);
    // The settings of a workspace come before the user's: there the change may decide nothing.
    if (this.isDefaultEditor() !== visual) {
      void vscode.window.showWarningMessage(
        l10n.t('This workspace has its own setting for the editor Markdown files open in ("workbench.editorAssociations"), and it comes first.'),
      );
      return false;
    }
    void vscode.window.showInformationMessage(
      visual
        ? l10n.t('The visual editor is now the default editor for Markdown files.')
        : l10n.t('The visual editor is no longer the default editor for Markdown files.'),
    );
    return true;
  }

  /** True when, in this window, a Markdown file opens in the visual editor. */
  private isDefaultEditor(): boolean {
    return opensIn(vscode.workspace.getConfiguration('workbench').get<unknown>('editorAssociations'), VIEW_TYPE);
  }

  private updateDefaultContext(): void {
    void vscode.commands.executeCommand('setContext', 'ayvumd.isDefault', this.isDefaultEditor());
  }

  /**
   * "Paste as Plain Text": the text of the clipboard written as it is, when the formatting that
   * came with it is not wanted.
   */
  async pasteAsPlainText(): Promise<void> {
    const text = this.clipboardStandIn ?? (await vscode.env.clipboard.readText());
    if (text !== '') this.sendCommand('pasteText', text);
  }

  /**
   * "Open Link", from the menu of a link. The page follows it as it follows a click on it: it
   * knows the sections and the notes of its document, and asks for anything else to be opened.
   */
  followLink(href: string): void {
    const editor = this.active;
    if (editor?.attached) editor.post({ type: 'followLink', href });
  }

  /** "Copy Link Address", from the menu of a link: the address as the link has it. */
  async copyLinkAddress(href: string): Promise<void> {
    // In a test the clipboard of whoever is using the computer is left alone.
    if (this.clipboardStandIn !== undefined) this.clipboardStandIn = href;
    else await vscode.env.clipboard.writeText(href);
  }

  /** Runs an editing command in the focused visual editor. */
  sendCommand(name: EditorCommandName, arg?: string | number): void {
    const editor = this.active;
    if (!editor || !editor.attached || editor.mode !== 'edit') return;
    editor.post(arg === undefined ? { type: 'command', name } : { type: 'command', name, arg });
  }

  /**
   * Runs, in the focused visual editor, a command that changes what is shown and not the
   * document: it also runs where nothing is edited.
   */
  sendViewCommand(name: ViewCommandName): void {
    const editor = this.active;
    if (!editor?.attached) return;
    // A page may write the clipboard while it has the focus: asked to copy from a menu, it is given it.
    if (name === 'copyAsFormattedText') editor.panel.reveal(undefined, false);
    editor.post({ type: 'command', name });
  }

  /**
   * "Enlarge Diagram" and "Save Diagram as Picture…": asked of the page, which is the one that
   * draws. `line` is the line the diagram starts on, when the command came from the menu of a
   * right click on one; without it, the page takes the diagram the cursor is in. They also run
   * where nothing is edited: the document is not changed.
   */
  diagramCommand(name: 'enlargeDiagram' | 'saveDiagram', line?: number): void {
    const editor = this.active;
    if (!editor?.attached) return;
    // What is shown large is moved about from the keyboard: the page is given the focus.
    if (name === 'enlargeDiagram') editor.panel.reveal(undefined, false);
    editor.post(line === undefined ? { type: 'command', name } : { type: 'command', name, arg: line });
  }

  /**
   * "Export to HTML…": the page of the focused visual editor writes the document as a page of
   * its own (it is the one that draws the diagrams and the formulas) and hands it over to be
   * saved where the user says. It also runs where nothing is edited: the document is not changed.
   */
  exportHtml(): void {
    const editor = this.active;
    if (!editor?.attached) return;
    this.askExport(editor, 'html');
  }

  /** Asks the page of an editor for the document as a page: one of its own, or the one a PDF is made of. */
  private askExport(editor: EditorPanel, as: 'html' | 'pdf'): void {
    editor.exportUntil = Date.now() + EXPORT_TIMEOUT_MS;
    editor.exportAs = as;
    // The name of the file is the name of the page when the document gives itself none.
    editor.post({
      type: 'command',
      name: as === 'pdf' ? 'exportPdf' : 'exportHtml',
      arg: withoutExtension(fileName(editor.binding.document.uri.path)),
    });
  }

  /**
   * "Export to PDF…": the page of the focused visual editor writes the document as a page, and a
   * browser that is already on the computer makes the PDF of it (see ./pdf), saved where the
   * user says. The browser is looked for first: without one there is nothing to ask the page for.
   */
  async exportPdf(): Promise<void> {
    const editor = this.active;
    if (!editor?.attached) return;
    this.pdfProblem = undefined;
    const browser = await this.pdfBrowser();
    if (!browser || editor.disposed || !editor.attached) return;
    editor.exportBrowser = browser;
    this.askExport(editor, 'pdf');
  }

  /**
   * The browser that makes the PDFs: the one the user names in their own settings or, with none
   * named, the first found where browsers are installed. Undefined when there is none, which the
   * user is told, with what can be done about it.
   */
  private async pdfBrowser(): Promise<string | undefined> {
    const standIn = this.pdfBrowserStandIn;
    if (typeof standIn === 'string') return standIn;
    const settings = l10n.t('Open Settings');
    const openSettings = (choice: string | undefined): void => {
      if (choice === settings) void vscode.commands.executeCommand('workbench.action.openSettings', 'ayvumd.pdfBrowserPath');
    };
    // Only what the user set for themselves: a workspace does not say which program is run.
    const named = vscode.workspace.getConfiguration('ayvumd').inspect<unknown>('pdfBrowserPath')?.globalValue;
    if (typeof named === 'string' && named.trim() !== '') {
      const program = browserProgram(process.platform, named);
      if (await isProgram(program)) return program;
      this.pdfProblem = 'browser not found';
      this.log.warn(`The browser named in the settings to make PDFs is not a program that can be run: ${program}`);
      void vscode.window.showWarningMessage(l10n.t('The browser named in the settings to make PDFs was not found: {0}', named.trim()), settings).then(openSettings);
      return undefined;
    }
    const found = standIn === null ? undefined : await firstProgram(browserCandidates(process.platform, process.env, os.homedir()));
    if (found) return found;
    this.pdfProblem = 'no browser';
    const html = l10n.t('Export to HTML');
    void vscode.window
      .showWarningMessage(
        l10n.t(
          'To export to PDF, Google Chrome, Microsoft Edge, Chromium or Brave has to be on this computer, and none was found. You can export to HTML and print the page to PDF from any browser, or name the browser in the settings.',
        ),
        html,
        settings,
      )
      .then((choice) => {
        if (choice === html) this.exportHtml();
        else openSettings(choice);
      });
    return undefined;
  }

  /** The headings of a document, each with its line; null for a document too long to be read. */
  private headingLines(document: vscode.TextDocument): HeadingLine[] | null {
    const text = document.getText().replace(/\r\n?/g, '\n');
    return text.length > MAX_OUTLINE_LENGTH ? null : withLines(headingsOf(text, readsMath(document.uri)), text);
  }

  /**
   * The headings of the document of the visual editor in front, for the structure the side bar
   * shows: undefined with no such editor in front, null for a document too long to be read.
   */
  activeHeadings(): HeadingLine[] | null | undefined {
    return this.active ? this.headingLines(this.active.binding.document) : undefined;
  }

  /**
   * Shows a heading chosen in the structure of the side bar, in the visual editor in front: the
   * one that was the `index`th of the document, on `line`, reading `text`, when the structure
   * was listed.
   */
  async revealHeading(index: number, line: number, text: string): Promise<void> {
    const editor = this.active;
    if (!editor || !editor.attached) return;
    const { document, session } = editor.binding;
    // What was typed last has to be in the document: the lines are counted in it.
    await session.flush();
    if (editor.disposed || !editor.attached) return;
    // The document may have changed since the structure was listed: the heading is looked for again.
    const now = Math.min(lineNow(this.headingLines(document) ?? [], { index, line, text }), document.lineCount - 1);
    editor.post({ type: 'goTo', line: now });
    if (editor === this.active) this.scrolledActive.fire(now);
  }

  /**
   * "Go to Heading…": the headings of the document in a list, as VS Code lists the symbols of a
   * file; the one chosen is shown at the top of the editor, with the cursor on it.
   */
  async goToHeading(): Promise<void> {
    const editor = this.active;
    if (!editor || !editor.attached) return;
    const { document, session } = editor.binding;
    // What was typed last has to be in the document: the lines are counted in it.
    await session.flush();
    const headings = this.headingLines(document) ?? [];
    if (headings.length === 0) {
      void vscode.window.showInformationMessage(l10n.t('This document has no headings to go to.'));
      return;
    }
    const picked = await this.pick(
      headings.map((heading) => ({
        label: listLabel(heading.level, heading.text || '#'.repeat(heading.level)),
        description: l10n.t('line {0}', heading.line + 1),
        line: heading.line,
      })),
      l10n.t('Select the heading to go to'),
    );
    if (picked && !editor.disposed && editor.attached) {
      editor.post({ type: 'goTo', line: picked.line });
      if (editor === this.active) this.scrolledActive.fire(picked.line);
    }
  }

  /**
   * "Quick Fix…": what other extensions offer to do about the problem under the cursor (the
   * spellings a checker suggests, for example), in a list; the one chosen is carried out.
   */
  async quickFix(): Promise<void> {
    const editor = this.active;
    if (!editor || !editor.attached || !editor.editable || editor.mode !== 'edit') return;
    const { document, session } = editor.binding;
    const range = (await this.askPlace(editor))?.range;
    if (!range || editor.disposed) return;
    // The page sent what was typed before it answered: the document has it once that is applied.
    await session.idle();
    const where = document.validateRange(new vscode.Range(range[0], range[1], range[2], range[3]));
    let offered: readonly (vscode.CodeAction | vscode.Command)[] = [];
    try {
      offered =
        (await vscode.commands.executeCommand<(vscode.CodeAction | vscode.Command)[] | undefined>(
          'vscode.executeCodeActionProvider',
          document.uri,
          where,
          vscode.CodeActionKind.QuickFix.value,
          MAX_FIXES,
        )) ?? [];
    } catch (error) {
      this.log.warn(`The fixes for ${document.uri.toString(true)} could not be listed: ${error instanceof Error ? error.message : String(error)}`);
    }
    const fixes = offered
      .filter((fix) => typeof fix.command === 'string' || !(fix as vscode.CodeAction).disabled)
      .slice(0, MAX_FIXES)
      .map((fix) => ({ label: fix.title, fix }));
    if (fixes.length === 0) {
      void vscode.window.showInformationMessage(l10n.t('No fix is offered for what is at the cursor.'));
      return;
    }
    const picked = await this.pick(fixes, l10n.t('Select the fix to apply'));
    if (!picked) return;
    const { fix } = picked;
    try {
      if (typeof fix.command === 'string') {
        // A command by itself.
        await vscode.commands.executeCommand(fix.command, ...((fix as vscode.Command).arguments ?? []));
        return;
      }
      const action = fix as vscode.CodeAction;
      if (action.edit) await vscode.workspace.applyEdit(action.edit);
      if (action.command) await vscode.commands.executeCommand(action.command.command, ...(action.command.arguments ?? []));
    } catch (error) {
      this.log.error(`A fix could not be applied: ${error instanceof Error ? error.message : String(error)}`);
      void vscode.window.showWarningMessage(l10n.t('The fix could not be applied. Details are in the Output panel, under AyvuMD.'));
    }
  }

  // -------------------------------------------------------------------------------------------

  private onDocumentChanged(event: vscode.TextDocumentChangeEvent): void {
    if (event.contentChanges.length === 0) return;
    const binding = this.bindings.get(event.document.uri.toString());
    if (!binding) return;
    const reason =
      event.reason === vscode.TextDocumentChangeReason.Undo
        ? 'undo'
        : event.reason === vscode.TextDocumentChangeReason.Redo
          ? 'redo'
          : undefined;
    binding.session.documentChanged(toWireChanges(event), reason);
    binding.scheduleVerify();
    if (this.active?.binding === binding) {
      this.scheduleWordCount();
      this.structureChanged.fire(true);
    }
  }

  private onMessage(editor: EditorPanel, raw: unknown): void {
    const message = parseWebviewMessage(raw);
    if (!message) {
      this.log.warn('Ignored a malformed message from the editor view.');
      return;
    }
    const { session, document } = editor.binding;
    switch (message.type) {
      case 'ready':
        // A page that loads again (the tab was shown again, the page was reloaded) starts over.
        editor.binary = message.probe !== null;
        this.detach(editor);
        this.attach(editor);
        break;
      case 'loadFailed':
        // Both files of a page may fail; only the first report about a document counts.
        if (message.attempt !== editor.attempt) break;
        if (editor.reloads < MAX_RELOADS) this.loadAgain(editor, RETRY_DELAY_MS * 2 ** editor.reloads);
        else this.giveUp(editor);
        break;
      case 'edit':
        if (editor.editable) session.edit(editor, message);
        else editor.post(session.reset(true));
        break;
      case 'resync':
        this.log.warn(`The editor view of ${document.uri.toString(true)} asked for the full content again.`);
        editor.post(session.reset());
        break;
      case 'flushed':
        session.flushed(message.id);
        break;
      case 'history':
        this.run(this.history(editor, message.action), 'history');
        break;
      case 'openLink':
        this.run(this.openLink(editor, message.href), 'openLink');
        break;
      case 'drop':
        this.run(this.drop(editor, message), 'drop');
        break;
      case 'pasteFiles':
        this.run(this.pasteFiles(editor, message), 'pasteFiles');
        break;
      case 'suggest':
        this.run(this.suggest(editor, message), 'suggest');
        break;
      case 'readImages':
        this.run(this.readImages(editor, message), 'readImages');
        break;
      case 'export':
        // Taken only for what was asked for: a page of its own is not made into a PDF, nor the other way.
        if (message.pdf !== (editor.exportAs === 'pdf')) break;
        this.run(message.pdf ? this.savePdf(editor, message.html) : this.saveExport(editor, message.html), 'export');
        break;
      case 'picture':
        this.run(this.savePicture(editor, message), 'savePicture');
        break;
      case 'run':
        // What was chosen from the list "/" opens is a command of the editor that has the focus.
        if (editor === this.active && editor.editable && editor.mode === 'edit') {
          void vscode.commands.executeCommand(`ayvumd.${message.command}`);
        }
        break;
      case 'selection': {
        const waiter = this.selectionWaiters.get(message.id);
        this.selectionWaiters.delete(message.id);
        waiter?.({ range: message.range, top: message.top });
        break;
      }
      case 'selected':
        editor.selectedWords = message.words;
        if (editor === this.active) this.showWordCount();
        break;
      case 'scrolled':
        this.onVisualScrolled(editor, message.place);
        if (editor === this.active) this.scrolledActive.fire(lineOf(message.place, editor.binding.document.lineCount));
        break;
      case 'mode':
        // A document that cannot be written stays in reading mode, whatever the page says.
        editor.mode = editor.editable ? message.mode : 'read';
        if (this.active === editor) this.updateContext();
        break;
      case 'log':
        if (message.level === 'error') this.log.error(`[view] ${message.message}`);
        else this.log.warn(`[view] ${message.message}`);
        break;
      case 'testReply': {
        const waiter = this.testWaiters.get(message.id);
        this.testWaiters.delete(message.id);
        waiter?.({ ok: message.ok, value: message.value });
        break;
      }
    }
  }

  /** Whether the two editors of a document scroll together, one way: the settings the Markdown preview of VS Code has for it. */
  private scrollsTogether(document: vscode.TextDocument, way: 'scrollPreviewWithEditor' | 'scrollEditorWithPreview'): boolean {
    return vscode.workspace.getConfiguration('markdown.preview', document.uri).get<unknown>(way) !== false;
  }

  /**
   * A text editor of VS Code shows something else. When it was scrolled, the visual editors in
   * view of the same document go to the same place, as the Markdown preview of VS Code does.
   */
  private onTextScrolled(text: vscode.TextEditor): void {
    const start = text.visibleRanges[0]?.start;
    const place = placeAtTop(text);
    if (!start || place === undefined) return;
    const before = this.textStarts.get(text);
    this.textStarts.set(text, start);
    // Only where it ends changed (a line was typed, the editor is taller): it did not scroll.
    if (before?.isEqual(start)) return;
    const led = this.led.get(text);
    if (led) {
      // It is going where a visual editor is, or it is where that left it.
      if (Date.now() < led.until) {
        led.left = start;
        // Once it has stopped, where it starts tells whether it is where it was to be.
        this.lookLater(text, led, ARRIVED_MS);
        return;
      }
      if (led.left && led.left.line === start.line && Math.abs(led.left.character - start.character) <= SAME_START) return;
      this.lookNoMore(led);
      this.led.delete(text);
    }
    const binding = this.bindings.get(text.document.uri.toString());
    if (!binding || !this.scrollsTogether(text.document, 'scrollPreviewWithEditor')) return;
    for (const editor of binding.editors) {
      if (!editor.attached || !editor.panel.visible) continue;
      editor.place = place;
      editor.post({ type: 'scrollTo', place });
    }
  }

  /**
   * A visual editor was scrolled: the text editors of VS Code in view of the same document go to
   * the same place, as they do for the Markdown preview of VS Code, and so do the other visual
   * editors of that document in view.
   */
  private onVisualScrolled(editor: EditorPanel, place: number): void {
    const { document } = editor.binding;
    editor.place = place;
    if (!editor.panel.visible) return;
    if (this.scrollsTogether(document, 'scrollEditorWithPreview')) {
      const key = document.uri.toString();
      const line = lineOf(place, document.lineCount);
      const at = new vscode.Position(line, characterOf(place, document.lineAt(line).text.length));
      for (const text of vscode.window.visibleTextEditors) {
        if (text.document.uri.toString() === key) this.lead(text, at);
      }
    }
    // A visual editor follows another as it follows the text editor, and by the same setting.
    if (!this.scrollsTogether(document, 'scrollPreviewWithEditor')) return;
    for (const other of editor.binding.editors) {
      if (other === editor || !other.attached || !other.panel.visible) continue;
      other.place = place;
      other.post({ type: 'scrollTo', place });
    }
  }

  /**
   * Has a text editor of VS Code start at a place of its document. Asked to show a line at the
   * top, that editor keeps a few rows above it (the room of its sticky headings): it is asked
   * for what is that many rows further down, and where it then starts tells whether its rows are
   * as wide as they were taken to be (see `screenRows`).
   */
  private lead(text: vscode.TextEditor, wanted: vscode.Position): void {
    const lines = linesOf(text.document);
    const width = this.rowWidths.get(text) ?? firstRowWidth(text.document);
    const kept = rowsKept(rowsSetAbove(text.document), rowsShown(text, lines, width));
    this.ask(text, firstAsk(lines, { line: wanted.line, character: wanted.character }, kept, width));
  }

  private ask(text: vscode.TextEditor, asking: Asking): void {
    const before = this.led.get(text);
    if (before) this.lookNoMore(before);
    const led: Led = { until: Date.now() + FOLLOW_QUIET_MS, left: text.visibleRanges[0]?.start, asking, version: text.document.version, look: undefined };
    this.led.set(text, led);
    const at = new vscode.Position(asking.asked.line, asking.asked.character);
    text.revealRange(new vscode.Range(at, at), vscode.TextEditorRevealType.AtTop);
    // An editor that already is where that takes it tells nothing: it is looked at all the same.
    this.lookLater(text, led, STAYED_MS);
  }

  private lookNoMore(led: Led): void {
    if (led.look === undefined) return;
    clearTimeout(led.look);
    this.looks.delete(led.look);
    led.look = undefined;
  }

  private lookLater(text: vscode.TextEditor, led: Led, wait: number): void {
    this.lookNoMore(led);
    if (!led.asking) return;
    const look = setTimeout(() => {
      this.looks.delete(look);
      led.look = undefined;
      this.look(text, led);
    }, wait);
    led.look = look;
    this.looks.add(look);
  }

  /** A text editor that was asked to show something has stopped: where it starts tells whether it is asked again. */
  private look(text: vscode.TextEditor, led: Led): void {
    const { asking } = led;
    led.asking = undefined;
    if (!asking || this.led.get(text) !== led || !vscode.window.visibleTextEditors.includes(text)) return;
    const top = text.visibleRanges[0]?.start;
    // Lines folded in view are no rows, and a document that changed has other lines: neither tells anything.
    if (!top || text.visibleRanges.length !== 1 || text.document.version !== led.version) return;
    const { again, width } = nextAsk(linesOf(text.document), asking, { line: top.line, character: top.character });
    this.rowWidths.set(text, width);
    if (again) this.ask(text, again);
  }

  /**
   * The place an editor of the document beside this one, in view, is at: where a visual editor
   * that starts beside it starts. That is a text editor of VS Code or, without one, another
   * visual editor that told where it is. Null without either, or when the visual editor does not
   * follow the editor beside it.
   */
  private placeBeside(editor: EditorPanel): number | null {
    const { document } = editor.binding;
    if (!this.scrollsTogether(document, 'scrollPreviewWithEditor')) return null;
    const key = document.uri.toString();
    const text = vscode.window.visibleTextEditors.find((candidate) => candidate.document.uri.toString() === key);
    const beside = text ? placeAtTop(text) : undefined;
    if (beside !== undefined) return beside;
    for (const other of editor.binding.editors) {
      if (other !== editor && other.attached && other.panel.visible && other.place !== undefined) return other.place;
    }
    return null;
  }

  private onViewState(editor: EditorPanel): void {
    // A hidden webview is discarded by VS Code and loads again when shown; it announces itself
    // with `ready` then. Until that happens there is nobody to send to.
    if (!editor.panel.visible) {
      this.detach(editor);
      // Shown again, it gets its chances anew.
      editor.reloads = 0;
      editor.reported = false;
    }
    this.expectStart(editor);
    if (editor.panel.active) this.setActive(editor);
    else if (this.active === editor) this.setActive(undefined);
  }

  private attach(editor: EditorPanel): void {
    editor.attached = true;
    editor.reloads = 0;
    editor.reported = false;
    // A page that starts has told nothing yet about what is selected in it.
    editor.selectedWords = 0;
    if (editor === this.active) this.showWordCount();
    clearTimeout(editor.startTimer);
    editor.binding.session.attach(editor);
    editor.post(this.initMessage(editor));
    this.revealPending(editor);
    this.sendProblems(editor.binding, editor);
  }

  /**
   * Sends the problems other extensions report about a document to the pages that show it (to
   * one page, when it has just started). An empty list is sent only to clear what is shown.
   */
  private sendProblems(binding: DocumentBinding, only?: EditorPanel): void {
    const pages = only ? [only] : [...binding.editors].filter((editor) => editor.attached);
    if (pages.length === 0) return;
    const items = wireProblems(vscode.languages.getDiagnostics(binding.document.uri));
    if (items.length === 0 && (only !== undefined || !binding.problemsShown)) return;
    if (!only) binding.problemsShown = items.length > 0;
    else binding.problemsShown ||= items.length > 0;
    for (const page of pages) page.post({ type: 'problems', rev: binding.session.revision, items });
  }

  /** Asks the page where its cursor is and what it has at the top. Undefined when it does not answer in time. */
  private askPlace(editor: EditorPanel): Promise<Place | undefined> {
    const id = ++this.selectionSequence;
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.selectionWaiters.delete(id);
        resolve(undefined);
      }, SELECTION_TIMEOUT_MS);
      this.selectionWaiters.set(id, (place) => {
        clearTimeout(timer);
        resolve(place);
      });
      editor.post({ type: 'askSelection', id });
    });
  }

  /**
   * A visible page announces itself (`ready`) as soon as its script runs. Now and then VS Code
   * shows the frame but the files of the page are not delivered to it - seen when tabs are
   * switched in quick succession - and the editor would stay blank until closed. The page says
   * so when it can (`loadFailed`); in any case one that stays silent is loaded again, a few times
   * at most. After the last time the page is left alone, since it may only be slow, and the user
   * is told.
   */
  private expectStart(editor: EditorPanel): void {
    clearTimeout(editor.startTimer);
    if (editor.disposed || editor.attached || !editor.panel.visible) return;
    const patience = START_TIMEOUT_MS * 2 ** Math.min(editor.reloads, MAX_RELOADS - 1);
    editor.startTimer = setTimeout(() => {
      if (!editor.panel.visible) return;
      if (editor.reloads < MAX_RELOADS) this.loadAgain(editor, 0);
      else this.giveUp(editor);
    }, patience);
  }

  /** Gives the page a new document after `delay` milliseconds, unless it started meanwhile. */
  private loadAgain(editor: EditorPanel, delay: number): void {
    if (editor.disposed || editor.attached || editor.reloads >= MAX_RELOADS) return;
    editor.reloads += 1;
    editor.attempt += 1;
    this.log.warn(
      `The editor view of ${editor.binding.document.uri.toString(true)} did not start; loading it again (${editor.reloads}/${MAX_RELOADS}).`,
    );
    clearTimeout(editor.startTimer);
    editor.startTimer = setTimeout(() => {
      if (!editor.disposed && !editor.attached) this.render(editor);
    }, delay);
  }

  /** Tells the user, once, that the page does not start, and offers the text editor instead. */
  private giveUp(editor: EditorPanel): void {
    if (editor.disposed || editor.attached || editor.reported) return;
    editor.reported = true;
    const { uri } = editor.binding.document;
    this.log.error(`The editor view of ${uri.toString(true)} did not start after being loaded ${MAX_RELOADS + 1} times.`);
    const openAsText = l10n.t('Open in Text Editor');
    const said = vscode.window.showErrorMessage(
      l10n.t('The visual editor did not start. Close this tab and open the file again. Details are in the Output panel, under AyvuMD.'),
      openAsText,
    );
    void said.then((choice) => {
      if (choice === openAsText) void vscode.commands.executeCommand('vscode.openWith', uri, 'default');
    });
  }

  private detach(editor: EditorPanel): void {
    editor.attached = false;
    editor.binding.session.detach(editor);
  }

  private setActive(editor: EditorPanel | undefined): void {
    const changed = this.active !== editor;
    this.active = editor;
    this.updateContext();
    this.revealPending(editor);
    this.showWordCount();
    if (changed) this.structureChanged.fire(false);
  }

  /** The view of the structure is offered in the side bar while a visual editor is open. */
  private updateEditorsContext(): void {
    void vscode.commands.executeCommand('setContext', 'ayvumd.hasEditors', this.editors.size > 0);
  }

  /**
   * Says, in the status bar, how many words the document of the focused visual editor has and
   * how long they take to read or, while something is selected in it, how many of them are
   * selected. With any other editor in front, the item is taken away.
   */
  private showWordCount(): void {
    clearTimeout(this.wordCountTimer);
    const editor = this.active;
    if (!editor) {
      this.wordCount.hide();
      this.wordCountShown = false;
      return;
    }
    // Numbers are written the way the language of the texts writes them.
    const number = new Intl.NumberFormat(l10n.language);
    const words = editor.binding.words;
    const minutes = readingMinutes(words);
    // What the page counted may be a moment ahead of the document.
    const selected = Math.min(editor.selectedWords, words);
    const total = l10n.t('Words: {0}', number.format(words));
    this.wordCount.name = l10n.t('AyvuMD: Word Count');
    this.wordCount.text =
      selected > 0
        ? l10n.t('Words: {0} of {1}', number.format(selected), number.format(words))
        : minutes > 0
          ? `${total} · ${l10n.t('{0} min read', number.format(minutes))}`
          : total;
    this.wordCount.tooltip = l10n.t(
      'Words of the document and the time to read them, at {0} words a minute. With a selection, the words selected. The front matter, code blocks, formulas on lines of their own and the addresses of links are not counted.',
      WORDS_PER_MINUTE,
    );
    this.wordCount.show();
    this.wordCountShown = true;
  }

  /** The words are counted again once the document has been left alone for a moment. */
  private scheduleWordCount(): void {
    clearTimeout(this.wordCountTimer);
    this.wordCountTimer = setTimeout(() => this.showWordCount(), WORD_COUNT_DELAY_MS);
  }

  /** What the conditions of the menus are told of the editor in front. */
  private menuContext(): Record<string, string | boolean> {
    return {
      [CONTEXT_MODE]: this.active?.mode ?? '',
      'ayvumd.canEdit': this.active?.editable ?? false,
      [CONTEXT_MATH]: this.active ? readsMath(this.active.binding.document.uri) : false,
    };
  }

  private updateContext(): void {
    for (const [name, value] of Object.entries(this.menuContext())) void vscode.commands.executeCommand('setContext', name, value);
  }

  /**
   * Undo and redo belong to VS Code: the document has one history shared by every editor showing it.
   * The webview asks for them after sending what was typed, and they run once that is applied.
   */
  private async history(editor: EditorPanel, action: 'undo' | 'redo'): Promise<void> {
    await editor.binding.session.idle();
    if (editor.disposed || !editor.panel.active) return;
    // These commands act on whatever part of VS Code has the keyboard focus. The key was pressed
    // in this editor, so the focus is brought back here in case it moved meanwhile: otherwise a
    // text box elsewhere (the chat input, the Output panel) would be the one undone.
    await vscode.commands.executeCommand('workbench.action.focusActiveEditorGroup');
    if (editor.disposed || !editor.panel.active) return;
    await vscode.commands.executeCommand(action);
  }

  private async openLink(editor: EditorPanel, href: string): Promise<void> {
    const { document } = editor.binding;
    const target = classifyLink(href);
    try {
      if (target.kind === 'external') {
        await vscode.env.openExternal(vscode.Uri.parse(target.url, true));
        return;
      }
      if (target.kind === 'file') {
        const uri = this.resolveFile(document, target.path, target.absolute, target.drive);
        if (uri) {
          if (uri.toString() === document.uri.toString()) {
            // The document itself, named by its path: only the section matters.
            if (target.fragment !== '') editor.post({ type: 'reveal', fragment: target.fragment });
            return;
          }
          const stat = await vscode.workspace.fs.stat(uri);
          if (stat.type & vscode.FileType.Directory) {
            await vscode.commands.executeCommand('revealInExplorer', uri);
          } else if (isMarkdownPath(uri.path)) {
            if (target.fragment !== '') {
              this.pendingReveal = { document: uri.toString(), fragment: target.fragment, expires: Date.now() + REVEAL_TIMEOUT_MS };
            }
            await vscode.commands.executeCommand('vscode.openWith', uri, VIEW_TYPE);
            this.revealPending(this.active);
          } else {
            // "file.txt#L12" opens the file as text, at that line.
            const at = lineOfFragment(target.fragment);
            if (at) {
              const position = new vscode.Position(at.line, at.column);
              try {
                await vscode.window.showTextDocument(uri, { selection: new vscode.Range(position, position) });
                return;
              } catch {
                // Not a text file: it opens below, the way VS Code opens it.
              }
            }
            await vscode.commands.executeCommand('vscode.open', uri);
          }
          return;
        }
      }
      if (target.kind === 'anchor') return;
      void vscode.window.showWarningMessage(l10n.t('This kind of link is not opened: {0}', href.slice(0, 200)));
    } catch (error) {
      this.pendingReveal = undefined;
      this.log.warn(`Could not open link "${href.slice(0, 200)}": ${error instanceof Error ? error.message : String(error)}`);
      void vscode.window.showWarningMessage(l10n.t('The link could not be opened: {0}', href.slice(0, 200)));
    }
  }

  private run(task: Promise<unknown>, context: string): void {
    void task.catch((error: unknown) => {
      this.log.error(`Unhandled error in ${context}: ${error instanceof Error ? error.message : String(error)}`);
    });
  }

  /**
   * Tells an editor to show the section a link named, or the place the text editor was at, once
   * that editor shows the document in question and is ready. The document may still be loading
   * when this is asked for, so it is tried again when an editor starts and when one gets the focus.
   */
  private revealPending(editor: EditorPanel | undefined): void {
    const pending = this.pendingReveal;
    if (!pending) return;
    if (Date.now() > pending.expires) {
      this.pendingReveal = undefined;
      return;
    }
    if (!editor || !editor.attached || editor.binding.document.uri.toString() !== pending.document) return;
    this.pendingReveal = undefined;
    if (pending.fragment !== undefined) editor.post({ type: 'reveal', fragment: pending.fragment });
    if (pending.place) editor.post({ type: 'place', range: pending.place.range, top: pending.place.top });
  }

  /**
   * Something was dropped on the editor. Files of the project and web addresses are written into
   * the document as an image, a video or a link; the rest is refused, and the user is told why.
   * Nothing is copied, nothing is written to disk and nothing is fetched from the network.
   */
  private async drop(editor: EditorPanel, message: DropMessage): Promise<void> {
    if (!editor.editable || editor.mode !== 'edit') return;
    const { document } = editor.binding;
    const snippets: Snippet[] = [];
    let refused = message.outside;
    try {
      for (const raw of message.uris) {
        const snippet = await this.snippetFor(document, raw, message.uris.length === 1 ? message.title : '');
        if (snippet) snippets.push(snippet);
        else refused += 1;
      }
    } catch (error) {
      this.log.error(`A drop could not be read: ${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    if (editor.disposed || !editor.attached) return;
    const { inline, blocks } = joinSnippets(snippets);
    if (inline !== '') editor.post({ type: 'command', name: 'insertText', arg: inline });
    for (const block of blocks) editor.post({ type: 'command', name: 'insertBlock', arg: block });
    if (refused > 0) {
      void vscode.window.showInformationMessage(
        l10n.t(
          'Only files of the workspace and web addresses can be dropped here. Copy the file into the workspace first, then drag it from the Explorer while holding Shift.',
        ),
      );
    }
  }

  /**
   * Pictures, videos and sound were pasted into the editor. Each is saved where VS Code's own
   * Markdown editor would save it (next to the document, unless `markdown.copyFiles.destination`
   * says otherwise) and written at the cursor as an image, a video or a link.
   */
  private async pasteFiles(editor: EditorPanel, message: PasteFilesMessage): Promise<void> {
    if (!editor.editable || editor.mode !== 'edit') return;
    const { document } = editor.binding;
    let refused = message.skipped;
    if (message.files.length > 0) {
      if (document.uri.scheme === 'untitled') {
        void vscode.window.showInformationMessage(l10n.t('Save the document first: a pasted file is saved next to it.'));
        return;
      }
      if (!copiesPastedFiles(document)) {
        void vscode.window.showInformationMessage(
          l10n.t('Pasted files are not saved: the setting "markdown.editor.filePaste.copyIntoWorkspace" says "never".'),
        );
        return;
      }
    }
    const saver = new PastedFileSaver(document);
    const folder = vscode.Uri.joinPath(document.uri, '..');
    const snippets: Snippet[] = [];
    for (const file of message.files) {
      try {
        const saved = await saver.save(file);
        const target = saved ? relativeTarget(folder.path, saved.uri.path) : null;
        if (!saved || target === null) {
          refused += 1;
          continue;
        }
        this.log.info(`A pasted file was saved as ${saved.uri.toString(true)}.`);
        // Sound has no player in the editor: it is linked.
        snippets.push(localSnippet(saved.kind === 'audio' ? 'other' : saved.kind, target, ''));
      } catch (error) {
        refused += 1;
        this.log.error(`A pasted file could not be saved: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    if (!editor.disposed && editor.attached) {
      const { inline, blocks } = joinSnippets(snippets);
      if (inline !== '') editor.post({ type: 'command', name: 'insertText', arg: inline });
      for (const block of blocks) editor.post({ type: 'command', name: 'insertBlock', arg: block });
    }
    if (refused > 0) {
      void vscode.window.showWarningMessage(
        l10n.t(
          'Part of what was pasted was not saved. Only pictures, videos and sound are saved, up to {0} MB in one paste. Details are in the Output panel, under AyvuMD.',
          Math.round(MAX_PASTED_BYTES / (1024 * 1024)),
        ),
      );
    }
  }

  /** The Markdown for one dropped address; undefined when it is not something that may be linked. */
  private async snippetFor(document: vscode.TextDocument, raw: string, title: string): Promise<Snippet | undefined> {
    let uri: vscode.Uri;
    try {
      uri = vscode.Uri.parse(raw, true);
    } catch {
      return undefined;
    }
    if (uri.scheme === 'http' || uri.scheme === 'https') return webSnippet(raw, title) ?? undefined;
    // A file is linked by the path that leads to it from the document: both must be kept in the same place.
    if (document.uri.scheme === 'untitled' || uri.scheme !== document.uri.scheme || uri.authority !== document.uri.authority) {
      return undefined;
    }
    const folder = vscode.Uri.joinPath(document.uri, '..');
    const inProject = vscode.workspace.getWorkspaceFolder(uri) !== undefined || uri.path.startsWith(`${folder.path.replace(/\/+$/, '')}/`);
    if (!inProject) return undefined;
    const target = relativeTarget(folder.path, uri.path);
    if (target === null) return undefined;
    let stat: vscode.FileStat;
    try {
      stat = await vscode.workspace.fs.stat(uri);
    } catch {
      return undefined;
    }
    if (stat.type & vscode.FileType.Directory) return localSnippet('folder', target, '');
    const kind = fileKind(uri.path);
    return localSnippet(kind, target, kind === 'markdown' ? titleOf(await outlineOf(uri)) : '');
  }

  /**
   * Answers what the address of a link may be completed with: the files and folders of the
   * folder typed so far, or the sections of the Markdown file typed. Only what is in the
   * workspace or in the folder of the document is told, which is what the page may load anyway;
   * anything else, or anything that cannot be read, gets an empty answer.
   */
  private async suggest(editor: EditorPanel, message: SuggestMessage): Promise<void> {
    const found = await this.suggestionsFor(editor.binding.document, message.what, message.path);
    if (!editor.disposed && editor.attached) editor.post({ type: 'suggestions', id: message.id, ...found });
  }

  private async suggestionsFor(
    document: vscode.TextDocument,
    what: SuggestMessage['what'],
    typed: string,
  ): Promise<{ paths: PathSuggestion[]; sections: SectionSuggestion[] }> {
    try {
      if (this.configuration(document).suggestPaths) {
        if (what === 'paths') return { paths: await this.entriesOf(document, typed), sections: [] };
        return { paths: [], sections: await this.sectionsOf(document, typed) };
      }
    } catch {
      // A folder that does not exist, or a file that cannot be read: there is nothing to offer.
    }
    return { paths: [], sections: [] };
  }

  private async entriesOf(document: vscode.TextDocument, typed: string): Promise<PathSuggestion[]> {
    const folder = typedFolder(typed);
    const uri = folder && this.resolveFile(document, folder.path, folder.absolute, false);
    if (!uri || !this.isShared(document, uri)) return [];
    const entries = await vscode.workspace.fs.readDirectory(uri);
    return pathSuggestions(entries.map(([name, type]) => [name, (type & vscode.FileType.Directory) !== 0]));
  }

  private async sectionsOf(document: vscode.TextDocument, typed: string): Promise<SectionSuggestion[]> {
    const target = classifyLink(typed);
    if (target.kind !== 'file' || target.drive) return [];
    const uri = this.resolveFile(document, target.path, target.absolute, false);
    if (!uri || !isMarkdownPath(uri.path) || !this.isShared(document, uri)) return [];
    const headings = await outlineOf(uri);
    return headings.slice(0, MAX_SUGGESTIONS).map(({ anchor, text, level }) => ({ anchor, text, level }));
  }

  /**
   * Reads pictures of the project for the page that is being exported to hold them. Only for an
   * export the user asked for, only files the page may show anyway (those of the workspace and
   * of the folder of the document) and only so much of them: a picture that is not read is
   * answered with null, and stays in the exported page as the path the document has for it.
   */
  private async readImages(editor: EditorPanel, message: ReadImagesMessage): Promise<void> {
    const { document } = editor.binding;
    const wanted = Date.now() < editor.exportUntil;
    const items: (string | null)[] = [];
    let total = 0;
    for (const address of message.addresses) {
      let item: string | null = null;
      const target = wanted ? classifyLink(address) : null;
      const uri = target?.kind === 'file' && !target.drive ? this.resolveFile(document, target.path, target.absolute, false) : undefined;
      const type = uri ? imageType(uri.path) : undefined;
      if (uri && type && this.isShared(document, uri)) {
        try {
          const { size } = await vscode.workspace.fs.stat(uri);
          if (size <= MAX_EXPORT_IMAGE_BYTES && total + size <= MAX_EXPORT_IMAGES_BYTES) {
            const bytes = await vscode.workspace.fs.readFile(uri);
            // The file may have grown since it was measured.
            if (bytes.byteLength <= MAX_EXPORT_IMAGE_BYTES && total + bytes.byteLength <= MAX_EXPORT_IMAGES_BYTES) {
              total += bytes.byteLength;
              item = dataAddress(type, bytes);
            }
          }
        } catch {
          // Not there, or not to be read: the page keeps the path.
        }
      }
      items.push(item);
    }
    if (!editor.disposed && editor.attached) editor.post({ type: 'images', id: message.id, items });
  }

  /**
   * Saves the page an export came to, where the user says: by default beside the document, under
   * its name. Taken only from a page that was asked for one, and only once.
   */
  private async saveExport(editor: EditorPanel, html: string): Promise<void> {
    if (Date.now() >= editor.exportUntil) return;
    editor.exportUntil = 0;
    const { document } = editor.binding;
    const name = exportName(document.uri.path);
    const folder = document.uri.scheme === 'untitled' ? vscode.workspace.workspaceFolders?.[0]?.uri : vscode.Uri.joinPath(document.uri, '..');
    const target =
      this.saveAnswers.shift() ??
      (await vscode.window.showSaveDialog({
        title: l10n.t('Export to HTML'),
        filters: { [l10n.t('HTML document')]: ['html', 'htm'] },
        ...(folder ? { defaultUri: vscode.Uri.joinPath(folder, name) } : {}),
      }));
    if (!target) return;
    try {
      await vscode.workspace.fs.writeFile(target, new TextEncoder().encode(html));
    } catch (error) {
      this.log.error(`The export to ${target.toString(true)} could not be saved: ${error instanceof Error ? error.message : String(error)}`);
      void vscode.window.showErrorMessage(l10n.t('The document could not be exported. Details are in the Output panel, under AyvuMD.'));
      return;
    }
    this.log.info(`${document.uri.toString(true)} was exported to ${target.toString(true)}.`);
    const open = l10n.t('Open in Browser');
    const said = vscode.window.showInformationMessage(l10n.t('Exported to {0}.', fileName(target.path)), open);
    void said.then((choice) => {
      if (choice === open) void vscode.env.openExternal(target);
    });
  }

  /**
   * Has the browser make the PDF of the page an export came to, and saves it where the user
   * says: by default beside the document, under its name. Taken only from a page that was asked
   * for one, and only once. The browser writes in a folder of its own; the PDF is saved from
   * there by VS Code, wherever the user wants it.
   */
  private async savePdf(editor: EditorPanel, html: string): Promise<void> {
    if (Date.now() >= editor.exportUntil) return;
    editor.exportUntil = 0;
    const browser = editor.exportBrowser;
    if (!browser) return;
    const { document } = editor.binding;
    const folder = document.uri.scheme === 'untitled' ? vscode.workspace.workspaceFolders?.[0]?.uri : vscode.Uri.joinPath(document.uri, '..');
    const target =
      this.saveAnswers.shift() ??
      (await vscode.window.showSaveDialog({
        title: l10n.t('Export to PDF'),
        filters: { [l10n.t('PDF document')]: ['pdf'] },
        ...(folder ? { defaultUri: vscode.Uri.joinPath(folder, exportName(document.uri.path, 'pdf')) } : {}),
      }));
    if (!target) return;
    // The browser reaches the net only for the pictures of the web, and only where this editor shows them.
    const network = this.configuration(document).allowRemoteImages;
    const outcome = await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: l10n.t('Exporting to PDF…'), cancellable: true },
      async (_progress, token) => {
        const stop = new AbortController();
        const listener = token.onCancellationRequested(() => stop.abort());
        try {
          return await printToPdf(browser, html, { network, signal: stop.signal });
        } finally {
          listener.dispose();
        }
      },
    );
    if (!outcome.ok) {
      if (outcome.reason === 'cancelled') return;
      this.pdfProblem = outcome.reason;
      this.log.error(`The PDF of ${document.uri.toString(true)} was not made by ${browser}: ${outcome.detail}`);
      const asHtml = l10n.t('Export to HTML');
      const said = vscode.window.showErrorMessage(
        outcome.reason === 'timeout'
          ? l10n.t('The PDF took too long to be made, and the export was given up.')
          : l10n.t('The PDF could not be made. Details are in the Output panel, under AyvuMD.'),
        asHtml,
      );
      void said.then((choice) => {
        if (choice === asHtml && editor === this.active) this.exportHtml();
      });
      return;
    }
    try {
      await vscode.workspace.fs.writeFile(target, outcome.bytes);
    } catch (error) {
      this.pdfProblem = 'not saved';
      this.log.error(`The PDF could not be saved to ${target.toString(true)}: ${error instanceof Error ? error.message : String(error)}`);
      void vscode.window.showErrorMessage(l10n.t('The document could not be exported. Details are in the Output panel, under AyvuMD.'));
      return;
    }
    this.log.info(`${document.uri.toString(true)} was exported to ${target.toString(true)}.`);
    const open = l10n.t('Open');
    const said = vscode.window.showInformationMessage(l10n.t('Exported to {0}.', fileName(target.path)), open);
    void said.then((choice) => {
      if (choice === open) void vscode.env.openExternal(target);
    });
  }

  /**
   * Saves a diagram as a picture, where the user says: a PNG, or an SVG when the name asks for
   * one. What the page sends is taken for what it says it is only after a look: the text of one
   * SVG picture, and bytes that start as a PNG does.
   */
  private async savePicture(editor: EditorPanel, message: PictureMessage): Promise<void> {
    if (editor.savingPicture || !isSvg(message.svg)) return;
    const bytes = message.png === '' ? null : fromBase64(message.png);
    const png = bytes && isPng(bytes) ? bytes : null;
    editor.savingPicture = true;
    try {
      const { document } = editor.binding;
      const folder = document.uri.scheme === 'untitled' ? vscode.workspace.workspaceFolders?.[0]?.uri : vscode.Uri.joinPath(document.uri, '..');
      const name = pictureName(document.uri.path, l10n.t('diagram'), message.index, png ? 'png' : 'svg');
      const filters: Record<string, string[]> = {};
      if (png) filters[l10n.t('PNG image')] = ['png'];
      filters[l10n.t('SVG image')] = ['svg'];
      const target =
        this.saveAnswers.shift() ??
        (await vscode.window.showSaveDialog({
          title: l10n.t('Save Diagram as Picture'),
          filters,
          ...(folder ? { defaultUri: vscode.Uri.joinPath(folder, name) } : {}),
        }));
      if (!target) return;
      const format = pictureFormat(target.path, png !== null);
      if (format === 'svg' && !/\.svg$/i.test(target.path)) {
        // Asked for another kind of picture, with none to give: an SVG is not written under a name that says otherwise.
        void vscode.window.showErrorMessage(l10n.t('This diagram can only be saved as SVG.'));
        return;
      }
      try {
        await vscode.workspace.fs.writeFile(target, format === 'png' && png ? png : new TextEncoder().encode(message.svg));
      } catch (error) {
        this.log.error(`The picture ${target.toString(true)} could not be saved: ${error instanceof Error ? error.message : String(error)}`);
        void vscode.window.showErrorMessage(l10n.t('The picture could not be saved. Details are in the Output panel, under AyvuMD.'));
        return;
      }
      this.log.info(`A diagram of ${document.uri.toString(true)} was saved to ${target.toString(true)}.`);
      void vscode.window.showInformationMessage(l10n.t('Saved to {0}.', fileName(target.path)));
    } finally {
      editor.savingPicture = false;
    }
  }

  /** True for what the page of this document may be told about: the workspace folders and the folder of the document. */
  private isShared(document: vscode.TextDocument, uri: vscode.Uri): boolean {
    const roots = (vscode.workspace.workspaceFolders ?? []).map((folder) => folder.uri);
    if (document.uri.scheme !== 'untitled') roots.push(vscode.Uri.joinPath(document.uri, '..'));
    return roots.some((root) => root.scheme === uri.scheme && root.authority === uri.authority && isInside(root.path, uri.path));
  }

  private resolveFile(
    document: vscode.TextDocument,
    path: string,
    absolute: boolean,
    drive: boolean,
  ): vscode.Uri | undefined {
    if (drive) return document.uri.scheme === 'file' ? vscode.Uri.file(path) : undefined;
    if (document.uri.scheme === 'untitled') return undefined;
    if (!absolute) return vscode.Uri.joinPath(document.uri, '..', path);
    const folder = vscode.workspace.getWorkspaceFolder(document.uri);
    return folder ? vscode.Uri.joinPath(folder.uri, path) : document.uri.with({ path });
  }

  private refreshConfiguration(): void {
    for (const editor of this.editors) {
      const config = this.configuration(editor.binding.document);
      if (config.allowRemoteImages !== editor.allowRemoteImages) {
        // The content security policy is part of the page: load the page again.
        this.detach(editor);
        this.render(editor);
      } else if (editor.attached) {
        editor.post({ type: 'config', config });
      }
    }
    // Whether formulas are read changes what a heading is read as, and what the menus offer.
    this.structureChanged.fire(false);
    this.updateContext();
  }

  private render(editor: EditorPanel): void {
    const { webview } = editor.panel;
    const config = this.configuration(editor.binding.document);
    editor.allowRemoteImages = config.allowRemoteImages;
    const dist = webview.asWebviewUri(vscode.Uri.joinPath(this.context.extensionUri, 'dist')).toString();
    // In a test, a page may be made to fail, to see it being loaded again: pointed at a place
    // with no files (it reports that), or left empty (it stays silent).
    const failing = this.failLoads > 0;
    if (failing) this.failLoads -= 1;
    webview.html =
      failing && this.failSilently
        ? `<!DOCTYPE html><html><body data-attempt="${editor.attempt}"></body></html>`
        : renderHtml({
            cspSource: webview.cspSource,
            distUri: failing ? `${dist}/unavailable` : dist,
            allowRemoteImages: config.allowRemoteImages,
            language: l10n.language,
            title: 'AyvuMD',
            nonce: randomBytes(18).toString('base64'),
            attempt: editor.attempt,
          });
    this.expectStart(editor);
  }

  private initMessage(editor: EditorPanel): InitMessage {
    const { document, session } = editor.binding;
    const { webview } = editor.panel;
    const snapshot = session.reset();
    const folder = vscode.workspace.getWorkspaceFolder(document.uri);
    // Without an editor beside it the page starts where it was left, which it does not tell.
    const top = this.placeBeside(editor);
    editor.place = top ?? undefined;
    return {
      type: 'init',
      rev: snapshot.rev,
      text: snapshot.text,
      editable: editor.editable,
      mode: editor.mode,
      config: this.configuration(document),
      strings: webviewStrings(),
      baseUri:
        document.uri.scheme === 'untitled'
          ? null
          : webview.asWebviewUri(vscode.Uri.joinPath(document.uri, '..')).toString(),
      rootUri: folder ? webview.asWebviewUri(folder.uri).toString() : null,
      binary: editor.binary,
      top,
      testMode: this.context.extensionMode === vscode.ExtensionMode.Test,
    };
  }

  private defaultMode(document: vscode.TextDocument): EditorMode {
    const mode = vscode.workspace.getConfiguration('ayvumd', document.uri).get<string>('defaultMode');
    return mode === 'read' ? 'read' : 'edit';
  }

  private configuration(document: vscode.TextDocument): EditorConfig {
    // These two are settings of the window, not of a file: they are read without a resource.
    const own = vscode.workspace.getConfiguration('ayvumd');
    // Typography follows the settings of the built-in Markdown preview, so both look alike.
    const preview = vscode.workspace.getConfiguration('markdown.preview', document.uri);
    const number = (value: unknown, fallback: number, min: number, max: number): number =>
      typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
    const fontFamily = preview.get<unknown>('fontFamily');
    // Pasting and typing follow what the user chose for VS Code's own editor, for Markdown.
    const markdown = vscode.workspace.getConfiguration('markdown.editor', document.uri);
    const text = vscode.workspace.getConfiguration('editor', { uri: document.uri, languageId: 'markdown' });
    // Formulas follow the settings of the Markdown preview of VS Code for them.
    const math = vscode.workspace.getConfiguration('markdown.math', document.uri);
    const oneOf = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
      allowed.includes(value as T) ? (value as T) : fallback;
    const pasteFiles = markdown.get<unknown>('filePaste.enabled');
    return {
      contentWidth: number(own.get<unknown>('contentWidth'), 900, 0, 10_000),
      fontFamily: typeof fontFamily === 'string' ? fontFamily : '',
      fontSize: number(preview.get<unknown>('fontSize'), 14, 6, 72),
      lineHeight: number(preview.get<unknown>('lineHeight'), 1.6, 1, 4),
      // Remote images reveal to a server that the document was opened. Never in untrusted workspaces.
      allowRemoteImages: own.get<unknown>('allowRemoteImages') === true && vscode.workspace.isTrusted,
      pasteUrl: oneOf<PasteUrlMode>(
        markdown.get<unknown>('pasteUrlAsFormattedLink.enabled'),
        ['always', 'smart', 'smartWithSelection', 'never'],
        'smartWithSelection',
      ),
      // Older versions of VS Code have a switch here, not a choice.
      pasteFiles: pasteFiles === false ? 'never' : oneOf<PasteFilesMode>(pasteFiles, ['always', 'smart', 'never'], 'smart'),
      pasteAsMarkdown: own.get<unknown>('pasteAsMarkdown') !== false,
      autoClose: oneOf<AutoCloseMode>(
        text.get<unknown>('autoClosingBrackets'),
        ['always', 'languageDefined', 'beforeWhitespace', 'never'],
        'languageDefined',
      ),
      autoSurround: oneOf<AutoSurroundMode>(text.get<unknown>('autoSurround'), ['languageDefined', 'quotes', 'brackets', 'never'], 'languageDefined'),
      cursorModifier: text.get<unknown>('multiCursorModifier') === 'ctrlCmd' ? 'ctrlCmd' : 'alt',
      // Suggestions follow the same settings as in the text editor.
      suggestOnType: text.get<unknown>('suggestOnTriggerCharacters') !== false,
      acceptOnEnter: text.get<unknown>('acceptSuggestionOnEnter') !== 'off',
      suggestPaths: vscode.workspace.getConfiguration('markdown.suggest', document.uri).get<unknown>('paths.enabled') !== false,
      slashCommands: own.get<unknown>('slashCommands') !== false,
      tocFollows: own.get<unknown>('updateTableOfContents') !== false,
      math: math.get<unknown>('enabled') !== false,
      mathMacros: mathMacros(math.get<unknown>('macros')),
      pdfPaper: oneOf<PdfPaper>(own.get<unknown>('pdfPaperSize'), PDF_PAPERS, 'A4'),
    };
  }

  /** The webview may read the extension's bundle, the workspace folders and the document's folder. */
  private resourceRoots(document: vscode.TextDocument): vscode.Uri[] {
    const roots = [vscode.Uri.joinPath(this.context.extensionUri, 'dist')];
    for (const folder of vscode.workspace.workspaceFolders ?? []) roots.push(folder.uri);
    if (document.uri.scheme !== 'untitled') roots.push(vscode.Uri.joinPath(document.uri, '..'));
    return roots;
  }

  // -------------------------------------------------------------------------------------------
  // Hooks for the integration tests. `activate` exposes them only in ExtensionMode.Test.

  readonly testApi = {
    /** Resolves when the n-th visual editor of the document is loaded and following it. */
    whenReady: async (uri: vscode.Uri, index = 0): Promise<void> => {
      const deadline = Date.now() + TEST_TIMEOUT_MS;
      while (Date.now() < deadline) {
        if (this.editorsOf(uri)[index]?.attached) return;
        await new Promise((resolve) => setTimeout(resolve, 25));
      }
      throw new Error(`The visual editor ${index} of ${uri.toString(true)} did not start.`);
    },
    /** Runs a probe inside the webview and returns what it answers. */
    request: (uri: vscode.Uri, op: string, arg?: unknown, index = 0): Promise<unknown> => {
      const editor = this.editorsOf(uri)[index];
      if (!editor?.attached) return Promise.reject(new Error('No visual editor is attached to this document.'));
      const id = ++this.testSequence;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          this.testWaiters.delete(id);
          reject(new Error(`The editor view did not answer "${op}".`));
        }, TEST_TIMEOUT_MS);
        this.testWaiters.set(id, (reply) => {
          clearTimeout(timer);
          if (reply.ok) resolve(reply.value);
          else reject(new Error(String(reply.value)));
        });
        editor.post({ type: 'test', id, op, arg });
      });
    },
    /**
     * What the editor of this document is told when it asks what the address of a link may be
     * completed with: the names of a folder (a folder ends with "/"), or the anchors of the sections of a file.
     */
    suggest: async (uri: vscode.Uri, what: 'paths' | 'sections', typed: string): Promise<string[]> => {
      const editor = this.editorsOf(uri)[0];
      if (!editor) throw new Error('No visual editor shows this document.');
      const found = await this.suggestionsFor(editor.binding.document, what, typed);
      return what === 'paths'
        ? found.paths.map((entry) => (entry.kind === 'folder' ? `${entry.name}/` : entry.name))
        : found.sections.map((section) => section.anchor);
    },
    /** Answers the next lists shown to the user, in order, with the entries that have these labels. */
    answerPicks: (labels: readonly string[]): void => {
      this.pickAnswers.splice(0, this.pickAnswers.length, ...labels);
    },
    /** What the last list answered by `answerPicks` asked the user, and the entries it offered. */
    lastPick: (): { placeHolder: string; labels: string[]; indents: number[] } | undefined => this.lastPick,
    /**
     * Makes "Paste as Plain Text" read this text instead of the clipboard, which belongs to
     * whoever is using the computer while the tests run; the real one again when left out.
     */
    useClipboard: (text?: string): void => {
      this.clipboardStandIn = text;
    },
    /** Saves the next exports to these files, in order, in place of asking where: nobody is there to answer. */
    answerSaves: (targets: readonly vscode.Uri[]): void => {
      this.saveAnswers.splice(0, this.saveAnswers.length, ...targets);
    },
    /**
     * Makes "Export to PDF" run this program in place of a browser, or (with null) find no
     * browser on the computer; left out, it looks for one again.
     */
    usePdfBrowser: (program?: string | null): void => {
      this.pdfBrowserStandIn = program;
    },
    /** The browser "Export to PDF" finds on this computer, where browsers are installed. */
    findPdfBrowser: (): Promise<string | undefined> => firstProgram(browserCandidates(process.platform, process.env, os.homedir())),
    /** Why the last "Export to PDF" came to nothing; undefined when it did not, or has not ended. */
    pdfProblem: (): string | undefined => this.pdfProblem,
    /** Makes the next page loads fail: the files of the page are missing, or the page is empty. */
    failNextLoads: (count: number, silently = false): void => {
      this.failLoads = count;
      this.failSilently = silently;
    },
    /** What the status bar says of the words of the document in front; undefined while it says nothing. */
    wordCount: (): { text: string; tooltip: string } | undefined =>
      this.wordCountShown ? { text: this.wordCount.text, tooltip: String(this.wordCount.tooltip ?? '') } : undefined,
    /** What the conditions of the menus are told of the editor in front. */
    menuContext: (): Record<string, string | boolean> => this.menuContext(),
    /** How wide the rows of the text editor in view of a document were found to be, in characters; undefined before it was had to start anywhere. */
    rowWidth: (uri: vscode.Uri): number | undefined => {
      const text = vscode.window.visibleTextEditors.find((candidate) => candidate.document.uri.toString() === uri.toString());
      return text ? this.rowWidths.get(text) : undefined;
    },
    editorCount: (uri: vscode.Uri): number => this.editorsOf(uri).length,
    /** How many visual editors of the document are loaded and following it. */
    attachedCount: (uri: vscode.Uri): number => this.editorsOf(uri).filter((editor) => editor.attached).length,
    /** How many visual editors of the document the user was told do not start. */
    reportedCount: (uri: vscode.Uri): number => this.editorsOf(uri).filter((editor) => editor.reported).length,
    revision: (uri: vscode.Uri): number => this.bindings.get(uri.toString())?.session.revision ?? -1,
    idle: (uri: vscode.Uri): Promise<void> => this.bindings.get(uri.toString())?.session.idle() ?? Promise.resolve(),
  };

  private editorsOf(uri: vscode.Uri): EditorPanel[] {
    return [...(this.bindings.get(uri.toString())?.editors ?? [])];
  }
}
