// Messages exchanged between the extension host and the editor webview.
//
// The text document owned by VS Code is the single source of truth. The webview keeps a copy and the
// two sides exchange small change lists, never the whole text (except on start and on resync).
import { fromBase64 } from './base64';
import { isPlace } from './scrollPlace';

/**
 * One replacement: [fromLine, fromCharacter, toLine, toCharacter, text].
 * Positions refer to the document before the whole list is applied (all replacements of a list are
 * simultaneous), are zero-based and count UTF-16 code units. `text` uses "\n" as line break.
 * Line/character pairs are used instead of offsets so that CRLF documents need no translation.
 */
export type WireChange = readonly [number, number, number, number, string];

export type EditorMode = 'edit' | 'read';

/** How a pasted web address is written: `markdown.editor.pasteUrlAsFormattedLink.enabled`. */
export type PasteUrlMode = 'always' | 'smart' | 'smartWithSelection' | 'never';
/** Whether pasted pictures, videos and sound are saved and linked: `markdown.editor.filePaste.enabled`. */
export type PasteFilesMode = 'always' | 'smart' | 'never';
/** When the closing bracket is written with the opening one: `editor.autoClosingBrackets`. */
export type AutoCloseMode = 'always' | 'languageDefined' | 'beforeWhitespace' | 'never';
/** What a typed bracket or quote is put around when text is selected: `editor.autoSurround`. */
export type AutoSurroundMode = 'languageDefined' | 'quotes' | 'brackets' | 'never';
/** The key that adds a cursor with a click: `editor.multiCursorModifier`. A link opens with the other one. */
export type CursorModifier = 'alt' | 'ctrlCmd';
/** The paper "Export to PDF" makes its pages for: `markdownVisual.pdfPaperSize`. */
export type PdfPaper = 'A4' | 'Letter';
export const PDF_PAPERS: readonly PdfPaper[] = ['A4', 'Letter'];

export interface EditorConfig {
  /** Maximum width of the text column in pixels; 0 means the full width of the editor. */
  contentWidth: number;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  allowRemoteImages: boolean;
  pasteUrl: PasteUrlMode;
  pasteFiles: PasteFilesMode;
  /** Formatted text (from a web page, a document, a spreadsheet) is pasted as Markdown. */
  pasteAsMarkdown: boolean;
  autoClose: AutoCloseMode;
  autoSurround: AutoSurroundMode;
  cursorModifier: CursorModifier;
  /** Suggestions come up by themselves while typing: `editor.suggestOnTriggerCharacters`. Off, only when asked for. */
  suggestOnType: boolean;
  /** Enter takes the suggestion that is selected: `editor.acceptSuggestionOnEnter`. Tab always does. */
  acceptOnEnter: boolean;
  /** Files and sections are suggested where the address of a link is written: `markdown.suggest.paths.enabled`. */
  suggestPaths: boolean;
  /** "/" at the start of a line lists what can be inserted there. */
  slashCommands: boolean;
  /**
   * The tables of contents of the document follow its headings while they are typed:
   * `markdownVisual.updateTableOfContents`. Off, only the command writes them again.
   */
  tocFollows: boolean;
  /** Formulas are read and drawn: `markdown.math.enabled`. Off, what is between dollars is text. */
  math: boolean;
  /** The macros formulas may use, by name: `markdown.math.macros`. */
  mathMacros: Record<string, string>;
  /** The paper a page exported to become a PDF is made for. */
  pdfPaper: PdfPaper;
}

export const EDITOR_COMMANDS = [
  'toggleBold',
  'toggleItalic',
  'toggleStrikethrough',
  'toggleInlineCode',
  'insertLink',
  'setHeading',
  'toggleBulletList',
  'toggleNumberedList',
  'toggleTaskList',
  'toggleBlockquote',
  'insertCodeBlock',
  'insertMath',
  'insertFrontMatter',
  'tableOfContents',
  'insertTable',
  'insertBlock',
  'insertText',
  'pasteText',
  'setMode',
  'foldAll',
  'unfoldAll',
  'copyAsFormattedText',
  'exportHtml',
  'exportPdf',
  'enlargeDiagram',
  'saveDiagram',
  'goToFootnote',
] as const;
export type EditorCommandName = (typeof EDITOR_COMMANDS)[number];

/** The commands that change what the editor shows, or copy it, and not the document: they also run where nothing is edited. */
export const VIEW_COMMANDS = ['foldAll', 'unfoldAll', 'copyAsFormattedText'] as const satisfies readonly EditorCommandName[];
export type ViewCommandName = (typeof VIEW_COMMANDS)[number];

/** Commands of the extension the editor may ask for by itself: the ones that insert something after showing a list or reading the project. */
export const HOST_COMMANDS = ['insertTable', 'insertDiagram', 'insertDocumentLink'] as const;
export type HostCommandName = (typeof HOST_COMMANDS)[number];

/**
 * What the page tells VS Code about a right click, under the names the conditions of the manifest
 * know them by: how the document is open ("edit" or "read"), and the address of the link that
 * was clicked. VS Code hands them back to the command chosen from its menu.
 */
export const CONTEXT_MODE = 'markdownVisual.mode';
export const CONTEXT_LINK = 'markdownVisual.link';
/** Said of a right click on a diagram that is drawn: the number of the line its block starts on, counted from 1. */
export const CONTEXT_DIAGRAM = 'markdownVisual.diagram';
/**
 * Whether formulas are read in the document (`markdown.math.enabled`): what writes one is
 * offered only where they are. The extension says it of the editor in front, for the menu of
 * its title and the palette, and the page says it of the document that was clicked.
 */
export const CONTEXT_MATH = 'markdownVisual.math';

/** A file or a folder offered where the address of a link is being written. */
export interface PathSuggestion {
  /** The name as it is on disk, not yet written the way a link needs it. */
  name: string;
  kind: 'folder' | 'markdown' | 'image' | 'video' | 'other';
}

/** A heading offered after "#" in the address of a link. */
export interface SectionSuggestion {
  /** What the link writes after "#". */
  anchor: string;
  /** The heading as it is read. */
  text: string;
  level: number;
}

// ---------------------------------------------------------------------------------------------
// Host -> webview

export interface InitMessage {
  type: 'init';
  rev: number;
  text: string;
  /** False when the document cannot be written (read-only file system, for example). */
  editable: boolean;
  mode: EditorMode;
  config: EditorConfig;
  strings: Record<string, string>;
  /** Webview URI of the folder of the document, used to resolve relative image paths. */
  baseUri: string | null;
  /** Webview URI of the workspace folder, used to resolve paths that start with "/". */
  rootUri: string | null;
  /**
   * True when what the page sends as bytes reaches the extension as bytes. VS Code carries them
   * that way for an installed extension; where it does not, the page sends files as text.
   */
  binary: boolean;
  /**
   * The place a text editor of the same document, in view beside this one, is at (see
   * `scrollPlace`): the page starts there. Null without one, or when the two do not scroll together.
   */
  top: number | null;
  testMode: boolean;
}

/** A change made to the document by someone else (another editor, an agent, undo, a formatter). */
export interface UpdateMessage {
  type: 'update';
  /** Revision of the document after this change; always the previous revision plus one. */
  rev: number;
  changes: WireChange[];
  reason?: 'undo' | 'redo';
}

/** The edit with this id was applied; the document is now at `rev`. */
export interface AckMessage {
  type: 'ack';
  id: number;
  rev: number;
}

/** The edit with this id was based on an outdated revision; rebase it and send it again. */
export interface RejectMessage {
  type: 'reject';
  id: number;
}

/** Replace the whole content. `refused` tells that the document did not accept an edit. */
export interface ResetMessage {
  type: 'reset';
  rev: number;
  text: string;
  refused?: boolean;
}

/** Integrity check sent when the document is idle. */
export interface VerifyMessage {
  type: 'verify';
  rev: number;
  hash: number;
}

/** Send any edit not sent yet, then answer with `flushed`. */
export interface FlushMessage {
  type: 'flush';
  id: number;
}

export interface ConfigMessage {
  type: 'config';
  config: EditorConfig;
}

export interface CommandMessage {
  type: 'command';
  name: EditorCommandName;
  arg?: string | number;
}

/** Show the section a link named. `fragment` is what the link has after "#", decoded. */
export interface RevealMessage {
  type: 'reveal';
  fragment: string;
}

/** Follow a link of the document as a click on it would: asked for from the menu of the link. */
export interface FollowLinkMessage {
  type: 'followLink';
  href: string;
}

/** Write a link at the cursor. Text selected in the editor becomes the text of the link; without a selection, `text` does. */
export interface WriteLinkMessage {
  type: 'writeLink';
  target: string;
  text: string;
}

/** Put the cursor on a line (counted from zero) and show it at the top: a heading chosen from the list. */
export interface GoToMessage {
  type: 'goTo';
  line: number;
}

/**
 * One problem another extension found in the document (a spelling mistake, a broken link):
 * [fromLine, fromCharacter, toLine, toCharacter, severity, text]. Positions are those of
 * `WireChange`; the severity is 0 for an error, 1 for a warning, 2 for information and 3 for a hint.
 */
export type WireProblem = readonly [number, number, number, number, number, string];

/** The problems of the document as it is at revision `rev`. They replace the ones sent before. */
export interface ProblemsMessage {
  type: 'problems';
  rev: number;
  items: WireProblem[];
}

/** Answer with `selection`: where the cursor is, once everything typed has been sent. */
export interface AskSelectionMessage {
  type: 'askSelection';
  id: number;
}

/**
 * Show a place of the document: the selection to make, as [anchorLine, anchorCharacter, headLine,
 * headCharacter], and the line to have at the top of the view. Lines are counted from zero.
 */
export interface PlaceMessage {
  type: 'place';
  range: readonly [number, number, number, number];
  top: number;
}

/**
 * Have a place of the document at the top of the view (see `scrollPlace`): where the text editor
 * beside this one was scrolled to. The cursor and the focus stay where they are.
 */
export interface ScrollToMessage {
  type: 'scrollTo';
  place: number;
}

/**
 * The answer to `readImages`: for each address asked, in the same order, an address that holds
 * the picture itself ("data:image/png;base64,…"), or null for one that was not read.
 */
export interface ImagesMessage {
  type: 'images';
  id: number;
  items: (string | null)[];
}

/** The answer to `suggest`: what the folder holds, or the sections of the file. Empty when there is nothing to offer. */
export interface SuggestionsMessage {
  type: 'suggestions';
  id: number;
  paths: PathSuggestion[];
  sections: SectionSuggestion[];
}

export interface TestRequestMessage {
  type: 'test';
  id: number;
  op: string;
  arg?: unknown;
}

export type HostMessage =
  | InitMessage
  | UpdateMessage
  | AckMessage
  | RejectMessage
  | ResetMessage
  | VerifyMessage
  | FlushMessage
  | ConfigMessage
  | CommandMessage
  | RevealMessage
  | FollowLinkMessage
  | WriteLinkMessage
  | GoToMessage
  | ProblemsMessage
  | AskSelectionMessage
  | PlaceMessage
  | ScrollToMessage
  | SuggestionsMessage
  | ImagesMessage
  | TestRequestMessage;

// ---------------------------------------------------------------------------------------------
// Webview -> host

export interface ReadyMessage {
  type: 'ready';
  /**
   * One byte, sent to learn how bytes travel: it is null on arrival where VS Code turns them into
   * something else on the way.
   */
  probe: Uint8Array | null;
}

/** Sent by the loader of the page when the editor's script or style sheet did not arrive. */
export interface LoadFailedMessage {
  type: 'loadFailed';
  /** Number of the document the page was given (see `renderHtml`). */
  attempt: number;
}

export interface EditMessage {
  type: 'edit';
  id: number;
  /** Revision of the document the changes were made on. */
  rev: number;
  changes: WireChange[];
}

export interface ResyncMessage {
  type: 'resync';
}

export interface FlushedMessage {
  type: 'flushed';
  id: number;
}

export interface HistoryMessage {
  type: 'history';
  action: 'undo' | 'redo';
}

export interface OpenLinkMessage {
  type: 'openLink';
  href: string;
}

export interface ModeMessage {
  type: 'mode';
  mode: EditorMode;
}

/** What was dragged onto the editor, at the place where the cursor now is. */
export interface DropMessage {
  type: 'drop';
  /** Addresses of what was dragged: files and folders of the project, or web pages. */
  uris: string[];
  /** The name that came with a single web address (the text of the link, the title of the page); may be empty. */
  title: string;
  /** Files dragged from outside VS Code. They arrive without an address, so they cannot be linked. */
  outside: number;
}

/** A file that was on the clipboard, with its content. */
export interface PastedFileData {
  name: string;
  /** The type of the content, as the clipboard names it: "image/png". */
  mime: string;
  data: Uint8Array;
}

/** Pictures, videos and sound pasted into the editor, to be saved and written at the cursor. */
export interface PasteFilesMessage {
  type: 'pasteFiles';
  files: PastedFileData[];
  /** Files of the same paste left out: they are not media, or there were too many or too much of them. */
  skipped: number;
}

/** The same files where bytes do not travel as bytes: the content of each is written in base64. */
export interface PasteFilesTextMessage {
  type: 'pasteFilesText';
  files: { name: string; mime: string; base64: string }[];
  skipped: number;
}

/**
 * The answer to `askSelection`: the main selection, as [anchorLine, anchorCharacter, headLine,
 * headCharacter] (the head is where the cursor is), and the first line on screen. Lines are
 * counted from zero.
 */
export interface SelectionMessage {
  type: 'selection';
  id: number;
  range: readonly [number, number, number, number];
  top: number;
}

/**
 * Asks what the address of a link may be completed with: the files and folders of a folder
 * (`path` is the folder as typed so far, empty for the folder of the document) or the sections of
 * a Markdown file (`path` is the file as typed). Answered with `suggestions`.
 */
export interface SuggestMessage {
  type: 'suggest';
  id: number;
  what: 'paths' | 'sections';
  path: string;
}

/** How many words of the document are selected: said when the number changes, for the status bar. */
export interface SelectedMessage {
  type: 'selected';
  words: number;
}

/**
 * The place of the document now at the top of the view (see `scrollPlace`), told while the view
 * is scrolled in the page: a text editor beside this one goes there.
 */
export interface ScrolledMessage {
  type: 'scrolled';
  place: number;
}

/**
 * Asks for pictures of the project, for a page that is being exported to hold them: `addresses`
 * are their paths as the document writes them. Answered with `images`.
 */
export interface ReadImagesMessage {
  type: 'readImages';
  id: number;
  addresses: string[];
}

/**
 * The document as a page, as an export asked for it: the text of the file to save for "Export to
 * HTML" or, for "Export to PDF" (`pdf` is true), the page a browser turns into the PDF.
 */
export interface ExportMessage {
  type: 'export';
  html: string;
  pdf: boolean;
}

/**
 * A diagram as a picture, for the extension to save where the user says: `index` tells which of
 * the diagrams of the document it is (the first is 1), `svg` is the text of the picture and `png`
 * the same picture as the bytes of a PNG, written as base64; empty when it could not be made.
 */
export interface PictureMessage {
  type: 'picture';
  index: number;
  svg: string;
  png: string;
}

/** Asks for a command of the extension, chosen from the list the editor shows after "/". */
export interface RunMessage {
  type: 'run';
  command: HostCommandName;
}

export interface LogMessage {
  type: 'log';
  level: 'error' | 'warn';
  message: string;
}

export interface TestReplyMessage {
  type: 'testReply';
  id: number;
  ok: boolean;
  value?: unknown;
}

export type WebviewMessage =
  | ReadyMessage
  | LoadFailedMessage
  | EditMessage
  | ResyncMessage
  | FlushedMessage
  | HistoryMessage
  | OpenLinkMessage
  | ModeMessage
  | DropMessage
  | PasteFilesMessage
  | PasteFilesTextMessage
  | SelectionMessage
  | SelectedMessage
  | ScrolledMessage
  | SuggestMessage
  | ReadImagesMessage
  | ExportMessage
  | PictureMessage
  | RunMessage
  | LogMessage
  | TestReplyMessage;

// ---------------------------------------------------------------------------------------------
// Validation of what the webview sends. The webview renders document content, so the host treats
// its messages as untrusted input: unknown shapes are dropped and sizes are bounded.

export const MAX_CHANGES_PER_EDIT = 20_000;
export const MAX_EDIT_TEXT_LENGTH = 32 * 1024 * 1024;
export const MAX_LINK_LENGTH = 4096;
export const MAX_LOG_LENGTH = 2000;
export const MAX_DROPPED = 50;
export const MAX_TITLE_LENGTH = 300;
export const MAX_PASTED_FILES = 20;
/** The most one paste may carry, all its files together. */
export const MAX_PASTED_BYTES = 64 * 1024 * 1024;
export const MAX_FILE_NAME_LENGTH = 255;
export const MAX_MIME_LENGTH = 100;
/** The most problems shown in one document, and the longest text of one. */
export const MAX_PROBLEMS = 2000;
export const MAX_PROBLEM_LENGTH = 500;
/** The most files, folders or sections offered at once. */
export const MAX_SUGGESTIONS = 500;
/** The most pictures one export asks for. */
export const MAX_READ_IMAGES = 200;
/** The longest page one export may be, in characters: the document with its pictures and diagrams inside it. */
export const MAX_EXPORT_LENGTH = 128 * 1024 * 1024;
/** The longest drawing saved as a picture, in characters: as the text of an SVG, and as a PNG written as base64. */
export const MAX_PICTURE_SVG_LENGTH = 16 * 1024 * 1024;
export const MAX_PICTURE_PNG_LENGTH = 64 * 1024 * 1024;

function isIndex(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseChanges(value: unknown): WireChange[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_CHANGES_PER_EDIT) return null;
  const changes: WireChange[] = [];
  let textLength = 0;
  for (const item of value) {
    if (!Array.isArray(item) || item.length !== 5) return null;
    const [fromLine, fromCh, toLine, toCh, text] = item as unknown[];
    if (!isIndex(fromLine) || !isIndex(fromCh) || !isIndex(toLine) || !isIndex(toCh)) return null;
    if (typeof text !== 'string') return null;
    textLength += text.length;
    if (textLength > MAX_EDIT_TEXT_LENGTH) return null;
    changes.push([fromLine, fromCh, toLine, toCh, text]);
  }
  return changes;
}

/** Returns the message when it has a known, well-formed shape; null otherwise. */
export function parseWebviewMessage(raw: unknown): WebviewMessage | null {
  if (!isRecord(raw)) return null;
  switch (raw.type) {
    case 'ready':
      return { type: 'ready', probe: raw.probe instanceof Uint8Array && raw.probe.byteLength === 1 ? raw.probe : null };
    case 'resync':
      return { type: 'resync' };
    case 'loadFailed':
      return isIndex(raw.attempt) ? { type: 'loadFailed', attempt: raw.attempt } : null;
    case 'edit': {
      const changes = parseChanges(raw.changes);
      if (!changes || !isIndex(raw.id) || !isIndex(raw.rev)) return null;
      return { type: 'edit', id: raw.id, rev: raw.rev, changes };
    }
    case 'flushed':
      return isIndex(raw.id) ? { type: 'flushed', id: raw.id } : null;
    case 'history':
      return raw.action === 'undo' || raw.action === 'redo' ? { type: 'history', action: raw.action } : null;
    case 'openLink':
      return typeof raw.href === 'string' && raw.href.length <= MAX_LINK_LENGTH
        ? { type: 'openLink', href: raw.href }
        : null;
    case 'mode':
      return raw.mode === 'edit' || raw.mode === 'read' ? { type: 'mode', mode: raw.mode } : null;
    case 'drop': {
      const { uris, title, outside } = raw;
      if (!Array.isArray(uris) || uris.length > MAX_DROPPED || typeof title !== 'string' || !isIndex(outside)) return null;
      if (!uris.every((uri): uri is string => typeof uri === 'string' && uri.length > 0 && uri.length <= MAX_LINK_LENGTH)) return null;
      return { type: 'drop', uris: [...uris], title: title.slice(0, MAX_TITLE_LENGTH), outside };
    }
    case 'pasteFiles':
    case 'pasteFilesText': {
      // Either way the extension is handed the files with their bytes.
      const { files, skipped } = raw;
      if (!Array.isArray(files) || files.length > MAX_PASTED_FILES || !isIndex(skipped)) return null;
      const parsed: PastedFileData[] = [];
      let size = 0;
      for (const file of files as unknown[]) {
        if (!isRecord(file) || typeof file.name !== 'string' || typeof file.mime !== 'string') return null;
        if (file.name.length > MAX_FILE_NAME_LENGTH || file.mime.length > MAX_MIME_LENGTH) return null;
        let data: Uint8Array | null;
        if (raw.type === 'pasteFiles') {
          // The content arrives as bytes; anything else is not a file.
          data = file.data instanceof Uint8Array ? file.data : file.data instanceof ArrayBuffer ? new Uint8Array(file.data) : null;
        } else {
          // Four characters of base64 for every three bytes: too long a text is not read at all.
          const text = typeof file.base64 === 'string' ? file.base64 : null;
          data = text !== null && text.length <= Math.ceil((MAX_PASTED_BYTES - size) / 3) * 4 ? fromBase64(text) : null;
        }
        if (!data) return null;
        size += data.byteLength;
        if (size > MAX_PASTED_BYTES) return null;
        parsed.push({ name: file.name, mime: file.mime, data });
      }
      return { type: 'pasteFiles', files: parsed, skipped };
    }
    case 'selection': {
      const { range } = raw;
      if (!isIndex(raw.id) || !isIndex(raw.top) || !Array.isArray(range) || range.length !== 4 || !range.every(isIndex)) return null;
      const [anchorLine, anchorCharacter, headLine, headCharacter] = range as number[];
      return { type: 'selection', id: raw.id, range: [anchorLine!, anchorCharacter!, headLine!, headCharacter!], top: raw.top };
    }
    case 'selected':
      return isIndex(raw.words) ? { type: 'selected', words: raw.words } : null;
    case 'scrolled':
      return isPlace(raw.place) ? { type: 'scrolled', place: raw.place } : null;
    case 'suggest':
      return isIndex(raw.id) && (raw.what === 'paths' || raw.what === 'sections') && typeof raw.path === 'string' && raw.path.length <= MAX_LINK_LENGTH
        ? { type: 'suggest', id: raw.id, what: raw.what, path: raw.path }
        : null;
    case 'readImages': {
      const { addresses } = raw;
      if (!isIndex(raw.id) || !Array.isArray(addresses) || addresses.length === 0 || addresses.length > MAX_READ_IMAGES) return null;
      if (!addresses.every((address): address is string => typeof address === 'string' && address.length > 0 && address.length <= MAX_LINK_LENGTH)) {
        return null;
      }
      return { type: 'readImages', id: raw.id, addresses: [...addresses] };
    }
    case 'export':
      return typeof raw.html === 'string' && raw.html.length > 0 && raw.html.length <= MAX_EXPORT_LENGTH && typeof raw.pdf === 'boolean'
        ? { type: 'export', html: raw.html, pdf: raw.pdf }
        : null;
    case 'picture': {
      const { svg, png } = raw;
      if (!isIndex(raw.index) || raw.index === 0) return null;
      if (typeof svg !== 'string' || svg.length === 0 || svg.length > MAX_PICTURE_SVG_LENGTH) return null;
      if (typeof png !== 'string' || png.length > MAX_PICTURE_PNG_LENGTH) return null;
      return { type: 'picture', index: raw.index, svg, png };
    }
    case 'run': {
      const command = HOST_COMMANDS.find((name) => name === raw.command);
      return command ? { type: 'run', command } : null;
    }
    case 'log':
      return (raw.level === 'error' || raw.level === 'warn') && typeof raw.message === 'string'
        ? { type: 'log', level: raw.level, message: raw.message.slice(0, MAX_LOG_LENGTH) }
        : null;
    case 'testReply':
      return isIndex(raw.id) && typeof raw.ok === 'boolean'
        ? { type: 'testReply', id: raw.id, ok: raw.ok, value: raw.value }
        : null;
    default:
      return null;
  }
}
