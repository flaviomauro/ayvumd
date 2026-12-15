// Puts the editor together and connects it to the document through the host.
import { defaultKeymap } from '@codemirror/commands';
import { ensureSyntaxTree, foldedRanges, foldEffect, indentUnit, syntaxTree, unfoldEffect } from '@codemirror/language';
import { search, searchKeymap } from '@codemirror/search';
import {
  Annotation,
  Compartment,
  EditorState,
  Prec,
  Transaction,
  type ChangeSet,
  type Extension,
  type Text,
  type TransactionSpec,
} from '@codemirror/state';
import { drawSelection, dropCursor, EditorView, keymap, runScopeHandlers, type KeyBinding, type ViewUpdate } from '@codemirror/view';
import { toBase64 } from '../shared/base64';
import { collectHeadings, findHeading } from '../shared/headings';
import {
  MAX_EXPORT_LENGTH,
  MAX_FILE_NAME_LENGTH,
  MAX_MIME_LENGTH,
  MAX_PICTURE_PNG_LENGTH,
  MAX_PICTURE_SVG_LENGTH,
  type EditorConfig,
  type EditorMode,
  type HostMessage,
  type InitMessage,
  type PastedFileData,
  type PathSuggestion,
  type ProblemsMessage,
  type SectionSuggestion,
  type SuggestionsMessage,
  type WebviewMessage,
} from '../shared/protocol';
import { WEBVIEW_STRINGS } from '../shared/strings';
import { countWords, type TextRange } from '../shared/words';
import {
  indentListItem,
  insertBlock,
  insertCodeBlock,
  insertFootnote,
  insertLink,
  insertLinkTo,
  insertText,
  leadOf,
  outdentListItem,
  setHeading,
  toggleBlockquote,
  toggleBold,
  toggleBulletList,
  toggleInlineCode,
  toggleItalic,
  toggleNumberedList,
  toggleStrikethrough,
  toggleTaskList,
} from './commands';
import { completionExtensions, type Insertion, type SuggestSettings } from './completion';
import { clickContext } from './contextMenu';
import { diagramSize, drawingOf, paperPicture, renderDiagram, svgAddress, watchTheme } from './diagrams';
import { carriesReferences, readDrop } from './drop';
import { environment, mathMode, readingMode, type Environment } from './environment';
import { buildExport } from './exporter';
import { languageFor } from './language';
import { setMathMacros } from './math';
import { newFrontMatter } from './frontMatter';
import { blockKeymap, cursorAfterFrontMatter, cursorOutOfClosedSection, typingNextToTables } from './livePreview/blockKeys';
import { blockAt, blockField, isDrawn, type Block } from './livePreview/blocks';
import { editBlockSource, refreshBlocks, showPosition } from './livePreview/effects';
import { flashAt, flashField } from './livePreview/flash';
import { foldAll, foldsOf, headingFolding, MAX_SAVED_FOLDS, restoreFolds, unfoldAll } from './livePreview/folding';
import { findFootnote, footnoteAddress, footnoteAt, footnoteField, footnoteTarget, noteAround } from './livePreview/footnotes';
import { gatheredField } from './livePreview/gathered';
import { gatheredNoteElement } from './widgets/notes';
import { inlinePreview } from './livePreview/inline';
import { referenceField } from './livePreview/references';
import { pasteContext, pasteLink, pasteMarkdown, pasteText, planPaste, type ClipboardFile, type PastePlan } from './paste';
import type { HtmlNode } from './pasteHtml';
import { offsetAt, positionAt } from './place';
import { placeProblems, problemField, setProblems } from './problems';
import { markdownToHtml, pageTarget, writeToClipboard, type CopyContext, type CopyTarget, type FormattedCopy } from './richCopy';
import { offsetOfPlace, showAtTop, topPlace } from './scrollSync';
import { SyncClient, textOf } from './sync';
import { newToc, tocFollowChanges, tocUpdates } from './toc';
import { HEADER } from './tableModel';
import { followsLink, linkKey, typingExtensions } from './typing';
import { rasterize } from './raster';
import { openDiagramZoom, type DiagramZoom } from './widgets/diagramZoom';
import { frontMatterControllerAt } from './widgets/frontMatter';
import { tableControllerAt } from './widgets/table';

export interface HostBridge {
  post(message: WebviewMessage): void;
  getState(): unknown;
  setState(state: unknown): void;
}

interface SavedState {
  anchor: number;
  head: number;
  /** Document position of the first visible line. */
  top: number;
  /** Where the folds of the headings that were folded start. */
  folds: number[];
}

/** Typing is sent after a short pause, so one burst is one step of undo; never held longer than this. */
const FLUSH_IDLE_MS = 300;
const FLUSH_MAX_MS = 1000;
const SAVE_STATE_MS = 250;
/** How long a selection is left to change before its words are counted. */
const SELECTED_WORDS_MS = 200;
/** While the view is scrolled, the host is told where it is this often at most. */
const SCROLL_TELL_MS = 50;
/**
 * How long the view is taken to move by itself after it was put somewhere, the document was
 * changed from elsewhere or the page changed size: what it does then is not someone scrolling it.
 */
const SCROLL_QUIET_MS = 200;
/** The same for a page that starts, which is still being put back as it was. */
const START_QUIET_MS = 500;
/** Two places of the document closer than this, in lines, are the same place. */
const SAME_PLACE = 0.02;
/** How long the page waits to be given the focus before it writes the clipboard the way that needs it. */
const COPY_FOCUS_MS = 1500;
const NOTICE_MS = 8000;
/** How long the line a click on a footnote led to stays lit. */
const FLASH_MS = 1600;
/** How many times a note gathered at the end of the document is looked for, once a frame, before it is given up. */
const GATHERED_NOTE_TRIES = 30;
/** How long the whole document may take to be read when a link asks for one of its sections. */
const OUTLINE_BUDGET_MS = 1000;
/** How long the extension is given to say what a folder holds; after that, nothing is suggested. */
const SUGGEST_TIMEOUT_MS = 3000;
/** How long the extension is given to read the pictures of an export; after that, they stay files beside the page. */
const IMAGES_TIMEOUT_MS = 30_000;
/** What a document may say its language is, in its front matter: a tag as browsers know them ("pt-BR"). */
const LANGUAGE_TAG = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,3}$/;
/** A formula on lines of its own, ready for what goes between its marks. */
const NEW_FORMULA = '$$\n\n$$';

const remoteChange = Annotation.define<boolean>();
/** On a change the page makes by itself to a table of contents, after something was typed: it asks for no other one. */
const tocFollow = Annotation.define<boolean>();
/** How long after the last thing typed the tables of contents are brought up to date with the headings. */
const TOC_FOLLOW_MS = 800;
/** How long the document may take to be read to its end for that; one that takes longer waits for the next thing typed. */
const TOC_FOLLOW_BUDGET_MS = 30;

function readSavedState(value: unknown, length: number): SavedState | null {
  if (typeof value !== 'object' || value === null) return null;
  const { anchor, head, top, folds } = value as Record<string, unknown>;
  const valid = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= length;
  if (!valid(anchor) || !valid(head) || !valid(top)) return null;
  return { anchor, head, top, folds: Array.isArray(folds) ? folds.filter(valid).slice(0, MAX_SAVED_FOLDS) : [] };
}

function decoded(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * The HTML of the clipboard as a tree. The browser builds it in a document of its own, where no
 * script runs and nothing is loaded; it is only read, never put into the page.
 */
function parseHtml(html: string): HtmlNode | null {
  try {
    return new DOMParser().parseFromString(html, 'text/html').body;
  } catch {
    return null;
  }
}

export class Editor {
  readonly view: EditorView;
  readonly sync: SyncClient;
  private mode: EditorMode;
  private editable: boolean;
  private config: EditorConfig;
  private env: Environment;
  private readonly strings: Record<string, string>;
  private readonly modeCompartment = new Compartment();
  private readonly languageCompartment = new Compartment();
  private readonly typingCompartment = new Compartment();
  private readonly environmentCompartment = new Compartment();
  private readonly completionCompartment = new Compartment();
  /** Questions put to the extension about the project, waiting for their answers. */
  private readonly suggestWaiters = new Map<number, (answer: SuggestionsMessage | null) => void>();
  private suggestSequence = 0;
  /** Pictures asked of the extension for an export, waiting to arrive. */
  private readonly imageWaiters = new Map<number, (items: readonly (string | null)[]) => void>();
  private imageSequence = 0;
  /**
   * What is being exported to, while an export is being put together: asked for the same again,
   * the editor goes on with the one it has; asked for the other, it starts that one, and the
   * page of the first is not handed over.
   */
  private exporting: 'html' | 'pdf' | null = null;
  private exportRun = 0;
  /** The reference the keyboard last went to a note from: where going back from that note leads. */
  private footnoteOrigin: { label: string; position: number } | null = null;
  /** The diagram that is shown large, while one is; and true while a diagram is being made into a picture to save. */
  private zoom: DiagramZoom | null = null;
  private savingDiagram = false;
  /** Problems that arrived for a revision of the document this view has not reached yet. */
  private waitingProblems: ProblemsMessage | null = null;
  /** True when bytes sent to the extension arrive as bytes; otherwise files go as text. */
  private readonly binary: boolean;
  private readonly stopThemeWatch: () => void;
  private flushTimer: ReturnType<typeof setTimeout> | undefined;
  private stateTimer: ReturnType<typeof setTimeout> | undefined;
  private noticeTimer: ReturnType<typeof setTimeout> | undefined;
  private flashTimer: ReturnType<typeof setTimeout> | undefined;
  private wordsTimer: ReturnType<typeof setTimeout> | undefined;
  /** How many selected words the host was last told of, for the status bar. */
  private selectedWords = 0;
  private scrollTimer: ReturnType<typeof setTimeout> | undefined;
  private tocTimer: ReturnType<typeof setTimeout> | undefined;
  /** The Markdown last copied from here as formatted text: pasted back here, it is pasted as it is. */
  private copied: string | undefined;
  /** Until then, the view moving is not someone scrolling it: the host is told nothing. */
  private quietUntil = performance.now() + START_QUIET_MS;
  /** The place at the top of the view the host knows of: the last one told to it, or shown because it asked. */
  private knownTop = -1;
  private toldTopAt = 0;
  /** The table cell lit by the last click on a footnote, while it is lit. */
  private litCell: HTMLElement | null = null;
  /** The frame in which a note gathered at the end of the page is looked for, once the page is there. */
  private noteFrame = 0;
  private firstUnsentAt = 0;
  /** False while the page is put back as it was: nothing is saved over what is still being read. */
  private restored = false;
  private destroyed = false;
  private readonly onPageHide = (): void => this.flushNow();
  /** A page that changes size is laid out again, and scrolls to stay at the same text: nobody scrolled it. */
  private readonly onResize = (): void => this.hush();
  private readonly onDragOver = (event: DragEvent): void => void this.acceptsDrop(event);
  private readonly onDropped = (event: DragEvent): void => void this.onDrop(event);
  /**
   * A right click: VS Code, which shows the menu, is told where it was (see `clickContext`). It
   * reads this from the page on the way up from what was clicked, so it is written on the way down.
   */
  private readonly onContextMenu = (event: MouseEvent): void => {
    document.body.dataset.vscodeContext = JSON.stringify(this.contextAt(event.target instanceof Element ? event.target : null));
  };
  /** A press on one of the buttons a drawn diagram has (see widgets/diagram.ts). */
  private readonly onDiagramTool = (event: MouseEvent): void => {
    const control = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-diagram-action]') : null;
    const wrap = control?.closest('.mv-diagram');
    if (!control || !wrap) return;
    event.preventDefault();
    const block = this.diagramAt(this.view.posAtDOM(wrap));
    if (!block) return;
    if (control.dataset.diagramAction === 'save') void this.saveDiagram(block);
    else void this.enlargeDiagram(block);
  };

  constructor(
    private readonly parent: HTMLElement,
    init: InitMessage,
    private readonly host: HostBridge,
  ) {
    this.editable = init.editable;
    this.mode = init.editable ? init.mode : 'read';
    this.strings = init.strings;
    this.config = init.config;
    this.binary = init.binary;
    this.applyStyle(init.config);
    setMathMacros(init.config.mathMacros);

    const doc = textOf(init.text);
    this.sync = new SyncClient(
      {
        send: (message) => host.post(message),
        applyRemote: (changes, reason) => this.applyRemote(changes, reason),
        replace: (content, refused) => this.replace(content, refused),
        doc: () => this.view.state.doc,
        report: (message) => host.post({ type: 'log', level: 'warn', message }),
      },
      init.rev,
      doc,
    );

    this.env = {
      baseUri: init.baseUri,
      rootUri: init.rootUri,
      allowRemoteImages: init.config.allowRemoteImages,
      strings: init.strings,
      linkKey: linkKey(init.config.cursorModifier),
      openLink: (href) => this.openLink(href),
      flush: () => this.flushNow(),
      report: (message) => host.post({ type: 'log', level: 'warn', message }),
      notice: (key) => this.notice(this.strings[key] ?? ''),
    };
    const saved = readSavedState(host.getState(), doc.length);
    // What the page shows first: the line a text editor beside it has at the top or, without
    // one, the place it was at itself. With headings to fold again, after they are folded.
    const first = typeof init.top === 'number' ? offsetOfPlace(doc, init.top) : (saved?.top ?? 0);
    const place = first > 0 ? EditorView.scrollIntoView(first, { y: 'start' }) : null;
    const folds = saved?.folds ?? [];
    this.view = new EditorView({
      parent,
      state: EditorState.create({
        doc,
        ...(saved ? { selection: { anchor: saved.anchor, head: saved.head } } : {}),
        extensions: this.extensions(),
      }),
      ...(place && folds.length === 0 ? { scrollTo: place } : {}),
    });
    if (folds.length > 0) restoreFolds(this.view, folds, place ? [place] : []);
    this.restored = true;
    document.body.classList.toggle('mv-reading', this.mode === 'read');
    // A document that opens with a front matter: the cursor starts after it, not before it at the
    // very start, where nothing can be written (see `cursorAfterFrontMatter`).
    this.view.dispatch({ selection: this.view.state.selection });

    this.view.scrollDOM.addEventListener('scroll', () => this.onScrolled(), { passive: true });
    window.addEventListener('pagehide', this.onPageHide);
    window.addEventListener('resize', this.onResize);
    // Files and addresses dragged onto the page become images, videos and links. The whole page
    // takes them, margins included, and before anyone else: VS Code would otherwise treat a file
    // dragged over the margin as a file to open, and the editor would insert its path as text.
    document.addEventListener('dragenter', this.onDragOver, true);
    document.addEventListener('dragover', this.onDragOver, true);
    document.addEventListener('drop', this.onDropped, true);
    document.addEventListener('contextmenu', this.onContextMenu, true);
    this.view.dom.addEventListener('click', this.onDiagramTool);
    this.stopThemeWatch = watchTheme(
      () => {
        if (!this.destroyed) this.view.dispatch({ effects: refreshBlocks.of(null) });
      },
      (message) => this.host.post({ type: 'log', level: 'warn', message }),
    );
    if (!init.editable) this.notice(this.strings['notice.readOnly'] ?? '');
  }

  destroy(): void {
    this.destroyed = true;
    clearTimeout(this.flushTimer);
    clearTimeout(this.stateTimer);
    clearTimeout(this.noticeTimer);
    clearTimeout(this.flashTimer);
    clearTimeout(this.wordsTimer);
    clearTimeout(this.scrollTimer);
    clearTimeout(this.tocTimer);
    // Whoever is still waiting for the extension is let go.
    for (const waiter of this.suggestWaiters.values()) waiter(null);
    for (const waiter of this.imageWaiters.values()) waiter([]);
    window.removeEventListener('pagehide', this.onPageHide);
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('dragenter', this.onDragOver, true);
    document.removeEventListener('dragover', this.onDragOver, true);
    document.removeEventListener('drop', this.onDropped, true);
    document.removeEventListener('contextmenu', this.onContextMenu, true);
    this.view.dom.removeEventListener('click', this.onDiagramTool);
    this.stopThemeWatch();
    this.zoom?.close();
    this.view.destroy();
    this.parent.replaceChildren();
  }

  get currentMode(): EditorMode {
    return this.mode;
  }

  /** What the menu of VS Code is told about a right click on this element of the page. */
  contextAt(target: Element | null): Record<string, string | boolean> {
    // On a diagram that is drawn, the menu also has what is done with the drawing.
    const wrap = target?.closest('.mv-diagram[data-state="ready"]');
    const diagram = wrap ? this.diagramAt(this.view.posAtDOM(wrap)) : null;
    return clickContext(target, this.mode, this.config.math, diagram ? this.view.state.doc.lineAt(diagram.from).number : undefined);
  }

  receive(message: HostMessage): void {
    switch (message.type) {
      case 'update':
      case 'ack':
      case 'reject':
      case 'reset':
      case 'verify':
        this.sync.receive(message);
        // The document may now be at the revision some problems were waiting for.
        this.showProblems();
        break;
      case 'problems':
        this.showProblems(message);
        break;
      case 'goTo':
        this.goToLine(message.line);
        break;
      case 'askSelection':
        this.answerSelection(message.id);
        break;
      case 'place':
        this.goToPlace(message.range, message.top);
        break;
      case 'scrollTo':
        this.follow(message.place);
        break;
      case 'flush':
        this.flushNow();
        this.host.post({ type: 'flushed', id: message.id });
        break;
      case 'config':
        // Another size of the text is another height of everything.
        this.hush();
        this.applyConfig(message.config);
        this.view.requestMeasure();
        break;
      case 'command':
        this.run(message.name, message.arg);
        break;
      case 'reveal':
        this.revealHeading(message.fragment);
        break;
      case 'followLink':
        // From the menu of a link: where it leads is decided as for a click on it.
        this.openLink(message.href);
        break;
      case 'writeLink':
        if (this.mode === 'edit' && this.editable && insertLinkTo(this.view, message.target, message.text)) this.view.focus();
        break;
      case 'suggestions': {
        const waiter = this.suggestWaiters.get(message.id);
        this.suggestWaiters.delete(message.id);
        waiter?.(message);
        break;
      }
      case 'images': {
        const waiter = this.imageWaiters.get(message.id);
        this.imageWaiters.delete(message.id);
        waiter?.(message.items);
        break;
      }
      default:
        break;
    }
  }

  /** Sends what was typed and not sent yet. */
  flushNow(): void {
    clearTimeout(this.flushTimer);
    this.firstUnsentAt = 0;
    this.sync.flush();
  }

  setMode(mode: EditorMode): void {
    if (mode === 'edit' && !this.editable) return;
    this.mode = mode;
    this.view.dispatch({ effects: this.modeCompartment.reconfigure(this.modeExtensions()) });
    document.body.classList.toggle('mv-reading', mode === 'read');
  }

  // -------------------------------------------------------------------------------------------

  private extensions(): Extension[] {
    const ownKeymap: KeyBinding[] = [
      { key: 'Mod-b', run: toggleBold },
      { key: 'Mod-i', run: toggleItalic },
      { key: 'Mod-z', run: () => this.requestHistory('undo') },
      { key: 'Mod-y', run: () => this.requestHistory('redo') },
      { key: 'Mod-Shift-z', run: () => this.requestHistory('redo') },
      // Saving is VS Code's: send what was typed and let the key through.
      {
        key: 'Mod-s',
        run: () => {
          this.flushNow();
          return false;
        },
      },
      { key: 'Tab', run: indentListItem, shift: outdentListItem },
    ];
    return [
      this.environmentCompartment.of(environment.of(this.env)),
      this.modeCompartment.of(this.modeExtensions()),
      this.languageCompartment.of(this.languageExtensions()),
      EditorView.lineWrapping,
      drawSelection(),
      dropCursor(),
      EditorState.tabSize.of(4),
      indentUnit.of('    '),
      search({ top: true }),
      EditorState.phrases.of(this.phrases()),
      referenceField,
      footnoteField,
      blockField,
      gatheredField,
      headingFolding,
      inlinePreview,
      flashField,
      problemField,
      typingNextToTables,
      cursorAfterFrontMatter,
      cursorOutOfClosedSection,
      // What is pasted is looked at before the editor takes its plain text.
      EditorView.domEventHandlers({ paste: (event) => this.onPaste(event) }),
      this.typingCompartment.of(this.typingExtensions()),
      // Ahead of the keys of the editor: while a list of suggestions is open, the keys are its own.
      this.completionCompartment.of(this.completionExtensions()),
      EditorView.contentAttributes.of({
        'aria-label': this.strings['editor.label'] ?? 'Markdown',
        spellcheck: 'false',
        autocorrect: 'off',
        autocapitalize: 'off',
      }),
      // A key the editor acts on must not also reach VS Code, which would act on it a second time
      // (Cmd+B would toggle the side bar, Cmd+Z would undo twice). Keys it does not act on go on.
      Prec.highest(
        EditorView.domEventHandlers({
          keydown: (event, view) => {
            if (!runScopeHandlers(view, event, 'editor')) return false;
            event.stopPropagation();
            return true;
          },
        }),
      ),
      Prec.highest(keymap.of([...ownKeymap, ...blockKeymap])),
      keymap.of([...searchKeymap, ...defaultKeymap]),
      EditorView.domEventHandlers({
        mousedown: (event) => this.linkAt(event) !== null && this.opensLinks(event),
        click: (event) => {
          const href = this.linkAt(event);
          if (href === null || !this.opensLinks(event)) return false;
          event.preventDefault();
          this.openLink(href);
          return true;
        },
      }),
      EditorView.updateListener.of((update) => this.onUpdate(update)),
    ];
  }

  /** Texts of the search panel, which the editor library looks up by their English wording. */
  private phrases(): Record<string, string> {
    const phrases: Record<string, string> = {};
    for (const [key, value] of Object.entries(this.strings)) {
      if (key.startsWith('phrase.')) phrases[key.slice(7)] = value;
    }
    return phrases;
  }

  /** The Markdown the editor reads: with formulas or, where the settings turn them off, without. */
  private languageExtensions(): Extension[] {
    return [languageFor(this.config.math), mathMode.of(this.config.math)];
  }

  private typingExtensions(): Extension[] {
    const { autoClose, autoSurround, cursorModifier } = this.config;
    return typingExtensions({ autoClose, autoSurround, cursorModifier });
  }

  /** When suggestions come up and how they are taken, as the settings of VS Code have it. */
  get suggestSettings(): SuggestSettings {
    const { suggestOnType, acceptOnEnter, suggestPaths, slashCommands, math } = this.config;
    return { onType: suggestOnType, acceptOnEnter, paths: suggestPaths, slash: slashCommands, math };
  }

  private completionExtensions(): Extension[] {
    return completionExtensions(this.suggestSettings, {
      paths: async (folder) => (await this.ask('paths', folder))?.paths ?? [],
      sections: async (path) => (await this.ask('sections', path))?.sections ?? [],
      text: (key) => this.strings[key] ?? WEBVIEW_STRINGS[key] ?? key,
      insert: (what) => this.insert(what),
    });
  }

  /**
   * Asks the extension what a folder of the project holds, or which sections a file has. The
   * answer is null when it does not come in time: nothing is suggested then.
   */
  private ask(what: 'paths' | 'sections', path: string): Promise<{ paths: PathSuggestion[]; sections: SectionSuggestion[] } | null> {
    const id = ++this.suggestSequence;
    return new Promise((resolve) => {
      const late = setTimeout(() => {
        this.suggestWaiters.delete(id);
        resolve(null);
      }, SUGGEST_TIMEOUT_MS);
      this.suggestWaiters.set(id, (answer) => {
        clearTimeout(late);
        resolve(answer);
      });
      this.host.post({ type: 'suggest', id, what, path });
    });
  }

  /** Carries out what was chosen from the list "/" opens: the cursor is on a line emptied for it. */
  private insert(what: Insertion): void {
    if (this.mode === 'read' || !this.editable) return;
    const { view } = this;
    // In a quote or in an item of a list, what is inserted is written after the marks of the
    // line, where the cursor is, and goes on in the same quote or item.
    const lead = leadOf(view.state, view.state.doc.lineAt(view.state.selection.main.head));
    const write = (text: string): void => view.dispatch({ ...view.state.replaceSelection(text), userEvent: 'input', scrollIntoView: true });
    switch (what.kind) {
      case 'heading':
        if (lead) write(`${'#'.repeat(what.level)} `);
        else setHeading(what.level)(view);
        break;
      case 'bulletList':
        if (lead) write('- ');
        else toggleBulletList(view);
        break;
      case 'numberedList':
        if (lead) write('1. ');
        else toggleNumberedList(view);
        break;
      case 'taskList':
        if (lead) write('- [ ] ');
        else toggleTaskList(view);
        break;
      case 'quote':
        if (lead) write('> ');
        else toggleBlockquote(view);
        break;
      case 'codeBlock':
        // The two fences, and the cursor after the first, where the language is written. After the
        // marker of a list item the block starts on that line: the lines below are set in for it.
        if (lead?.item) {
          const at = view.state.selection.main.head;
          view.dispatch({ changes: { from: at, insert: `\`\`\`\n${lead.next}\n${lead.next}\`\`\`` }, selection: { anchor: at + 3 }, userEvent: 'input', scrollIntoView: true });
        } else if (lead) insertBlock(view, '```\n\n```', 'firstLineEnd');
        else insertCodeBlock(view);
        break;
      case 'math':
        // The marks on lines of their own, and the cursor between them.
        insertBlock(view, NEW_FORMULA, 'firstContentLine');
        break;
      case 'alert': {
        // The mark alone on the first line, and the cursor on the second, where the text goes.
        const mark = `[!${what.alert.toUpperCase()}]`;
        // On the first line of a quote, the mark makes an alert of it; in an item, the alert starts where the cursor is.
        if (lead && !lead.item && lead.next.trimEnd().endsWith('>')) insertBlock(view, `${mark}\n`, 'after');
        else if (lead) write(`> ${mark}\n${lead.next}> `);
        else insertBlock(view, `> ${mark}\n> `, 'after');
        break;
      }
      case 'rule':
        // The cursor goes below the rule, on a line of its own.
        insertBlock(view, '---\n', 'after');
        break;
      case 'footnote':
        insertFootnote(view);
        break;
      case 'frontMatter':
        this.insertFrontMatter();
        return; // the focus is in the front matter
      case 'toc':
        this.tableOfContents(true);
        break;
      case 'command':
        // The extension has the list to choose from (the kinds of diagram, the documents of the
        // project) or the texts to write; what it sends back is written where the cursor is.
        this.flushNow();
        this.host.post({ type: 'run', command: what.command });
        return;
    }
    view.focus();
  }

  private modeExtensions(): Extension[] {
    const reading = this.mode === 'read';
    return [
      readingMode.of(reading),
      EditorState.readOnly.of(reading || !this.editable),
      EditorView.editable.of(!reading && this.editable),
      // Without an editable surface the content still takes the focus, for the keyboard to scroll and select.
      EditorView.contentAttributes.of(reading ? { tabindex: '0' } : {}),
    ];
  }

  private onUpdate(update: ViewUpdate): void {
    let typed = false;
    let followed = false;
    for (const transaction of update.transactions) {
      if (transaction.docChanged && !transaction.annotation(remoteChange)) {
        this.sync.local(transaction.changes);
        typed = true;
        if (!transaction.annotation(tocFollow)) followed = true;
      }
    }
    if (typed) this.scheduleFlush();
    if (followed) this.scheduleTocFollow();
    if (update.focusChanged && !update.view.hasFocus) this.flushNow();
    // What is folded is saved at once, the rest after a pause. Folding is often the last thing done
    // before going to another tab, and a page that is hidden is released without being told.
    const before = foldedRanges(update.startState);
    const after = foldedRanges(update.state);
    const refolded =
      before !== after &&
      (before.size !== after.size ||
        update.transactions.some(({ effects }) => effects.some((effect) => effect.is(foldEffect) || effect.is(unfoldEffect))));
    if (refolded && this.restored) this.saveState();
    else if (refolded || update.selectionSet || update.docChanged) this.scheduleSaveState();
    if (update.selectionSet || update.docChanged) this.countSelectedWords();
  }

  /**
   * Tells the host how many words are selected, for the status bar: at once when nothing is,
   * after a pause otherwise. Which words count is known only by reading the document from its
   * start, as far as the selection goes.
   */
  private countSelectedWords(): void {
    clearTimeout(this.wordsTimer);
    const selected = (): TextRange[] =>
      this.view.state.selection.ranges.filter((range) => !range.empty).map((range): TextRange => [range.from, range.to]);
    if (selected().length === 0) {
      this.tellSelectedWords(0);
      return;
    }
    this.wordsTimer = setTimeout(() => {
      if (this.destroyed) return;
      const ranges = selected();
      const { doc } = this.view.state;
      const last = doc.lineAt(Math.max(0, ...ranges.map(([, to]) => to))).number;
      this.tellSelectedWords(countWords(doc.iterLines(1, last + 1), ranges).selected);
    }, SELECTED_WORDS_MS);
  }

  private tellSelectedWords(words: number): void {
    if (words === this.selectedWords) return;
    this.selectedWords = words;
    this.host.post({ type: 'selected', words });
  }

  private scheduleFlush(): void {
    const now = Date.now();
    if (this.firstUnsentAt === 0) this.firstUnsentAt = now;
    clearTimeout(this.flushTimer);
    const wait = Math.max(0, Math.min(FLUSH_IDLE_MS, this.firstUnsentAt + FLUSH_MAX_MS - now));
    this.flushTimer = setTimeout(() => this.flushNow(), wait);
  }

  private scheduleSaveState(): void {
    clearTimeout(this.stateTimer);
    this.stateTimer = setTimeout(() => this.saveState(), SAVE_STATE_MS);
  }

  /**
   * The view scrolled. Where it now is is kept, for a page that loads again to go back there, and
   * told to the host, for a text editor beside this one to go to the same place: now and then
   * while the scrolling goes on, and not when the view moved for another reason (see `hush`).
   */
  private onScrolled(): void {
    this.scheduleSaveState();
    if (performance.now() < this.quietUntil) {
      // Where the view comes to rest is where the host takes it to be.
      this.knownTop = topPlace(this.view);
      return;
    }
    if (this.scrollTimer !== undefined) return;
    const wait = this.toldTopAt + SCROLL_TELL_MS - performance.now();
    if (wait <= 0) this.tellTop();
    else this.scrollTimer = setTimeout(() => this.tellTop(), wait);
  }

  private tellTop(): void {
    clearTimeout(this.scrollTimer);
    this.scrollTimer = undefined;
    if (this.destroyed || performance.now() < this.quietUntil) return;
    const top = topPlace(this.view);
    // Laid out again (a picture arrived, a diagram was drawn), the view scrolls to stay where it is.
    if (Math.abs(top - this.knownTop) < SAME_PLACE) return;
    this.knownTop = top;
    this.toldTopAt = performance.now();
    this.host.post({ type: 'scrolled', place: top });
  }

  /**
   * For a moment, the view moving is not someone scrolling it: it was put where another editor
   * is, the document was changed from elsewhere and the view keeps to the same text, or the page
   * is being laid out again. Told to the host, such a move would be taken for the user's, and the
   * text editor beside this one would follow it away from where its own user left it.
   */
  private hush(): void {
    this.quietUntil = Math.max(this.quietUntil, performance.now() + SCROLL_QUIET_MS);
  }

  /** Has a place of the document at the top of the view: where the text editor beside this one was scrolled to. */
  private follow(place: number): void {
    this.hush();
    // Where the view comes to rest is told by its scrolling; when it already is there, by this.
    this.knownTop = place;
    showAtTop(this.view, place);
  }

  /** What the page is put back with when it is loaded again: the cursor, the place and what is folded. */
  private saveState(): void {
    clearTimeout(this.stateTimer);
    if (this.destroyed) return;
    const { anchor, head } = this.view.state.selection.main;
    const top = this.view.lineBlockAtHeight(this.view.scrollDOM.scrollTop).from;
    const folds = foldsOf(this.view.state).slice(0, MAX_SAVED_FOLDS).map((range) => range.from);
    this.host.setState({ anchor, head, top, folds } satisfies SavedState);
  }

  /**
   * Undo and redo are done by VS Code on the document, never here: the document has one history,
   * shared with every other editor showing it. The request follows whatever was typed, so the host
   * applies that first and then undoes it.
   */
  requestHistory(action: 'undo' | 'redo'): boolean {
    if (this.mode === 'read' || !this.editable) return true;
    this.flushNow();
    this.host.post({ type: 'history', action });
    return true;
  }

  private applyRemote(changes: ChangeSet, reason: 'undo' | 'redo' | undefined): void {
    // Lines added or taken away above the view have it scroll to stay at the same text.
    this.hush();
    const spec: TransactionSpec = {
      changes,
      annotations: [remoteChange.of(true), Transaction.addToHistory.of(false)],
    };
    if (reason) {
      // After undo or redo the cursor goes where the text changed, as in any editor.
      let end = -1;
      changes.iterChangedRanges((_fromA, _toA, _fromB, toB) => {
        end = toB;
      });
      if (end >= 0) {
        spec.selection = { anchor: end };
        spec.scrollIntoView = true;
      }
    }
    this.view.dispatch(spec);
  }

  private replace(content: Text, refused: boolean): void {
    this.hush();
    const { main } = this.view.state.selection;
    this.view.dispatch({
      changes: { from: 0, to: this.view.state.doc.length, insert: content },
      selection: { anchor: Math.min(main.anchor, content.length), head: Math.min(main.head, content.length) },
      annotations: [remoteChange.of(true), Transaction.addToHistory.of(false)],
    });
    if (refused) {
      this.editable = false;
      this.setMode('read');
      this.host.post({ type: 'mode', mode: 'read' });
      this.notice(this.strings['notice.refused'] ?? '');
    }
  }

  private run(name: string, arg: string | number | undefined): void {
    if (name === 'setMode') {
      this.setMode(arg === 'read' ? 'read' : 'edit');
      return;
    }
    // What is folded is not written in the document: these run where nothing is edited, too.
    if (name === 'foldAll' || name === 'unfoldAll') {
      if (name === 'foldAll') foldAll(this.view);
      else unfoldAll(this.view);
      return;
    }
    // Copying changes nothing either, and neither does writing the document as a page of its own.
    if (name === 'copyAsFormattedText') {
      this.copyFormatted();
      return;
    }
    if (name === 'exportHtml' || name === 'exportPdf') {
      void this.exportDocument(typeof arg === 'string' ? arg : '', name === 'exportPdf');
      return;
    }
    // Nor does looking at a diagram, or saving it as a picture. Asked from the menu of a right click,
    // it is the diagram on the line the menu was opened for; otherwise, the one the cursor is in.
    if (name === 'enlargeDiagram' || name === 'saveDiagram') {
      const { state } = this.view;
      const position = typeof arg === 'number' ? (arg >= 1 && arg <= state.doc.lines ? state.doc.line(arg).from : -1) : state.selection.main.head;
      const block = position < 0 ? null : this.diagramAt(position);
      if (!block) this.notice(this.strings['diagram.none'] ?? '');
      else if (name === 'saveDiagram') void this.saveDiagram(block);
      else void this.enlargeDiagram(block);
      return;
    }
    if (this.mode === 'read' || !this.editable) return;
    const { view } = this;
    switch (name) {
      case 'toggleBold':
        toggleBold(view);
        break;
      case 'toggleItalic':
        toggleItalic(view);
        break;
      case 'toggleStrikethrough':
        toggleStrikethrough(view);
        break;
      case 'toggleInlineCode':
        toggleInlineCode(view);
        break;
      case 'insertLink':
        insertLink(view);
        break;
      case 'setHeading':
        setHeading(typeof arg === 'number' ? arg : 0)(view);
        break;
      case 'toggleBulletList':
        toggleBulletList(view);
        break;
      case 'toggleNumberedList':
        toggleNumberedList(view);
        break;
      case 'toggleTaskList':
        toggleTaskList(view);
        break;
      case 'toggleBlockquote':
        toggleBlockquote(view);
        break;
      case 'insertCodeBlock':
        insertCodeBlock(view);
        break;
      case 'insertMath':
        // Inside a table or a diagram the marks would damage it: the formula goes below.
        this.leaveBlock();
        insertBlock(view, NEW_FORMULA, 'firstContentLine');
        break;
      case 'insertText':
        if (typeof arg !== 'string') return;
        // Inside a table or a diagram the text would damage it: it goes below, in a paragraph of its own.
        if (this.leaveBlock()) insertBlock(view, arg, 'after');
        else insertText(view, arg);
        break;
      case 'insertBlock':
        if (typeof arg !== 'string') return;
        this.leaveBlock();
        insertBlock(view, arg, 'firstContentLine');
        break;
      case 'pasteText':
        if (typeof arg !== 'string') return;
        pasteText(view, arg);
        break;
      case 'insertFrontMatter':
        this.insertFrontMatter();
        return; // the focus is in the front matter
      case 'tableOfContents':
        this.tableOfContents(false);
        break;
      case 'goToFootnote':
        this.goToFootnote();
        break;
      case 'insertTable':
        if (typeof arg === 'string') {
          this.leaveBlock();
          const start = insertBlock(view, arg, 'after');
          tableControllerAt(view, start)?.startEdit(HEADER, 0);
          return; // the focus is in the first cell of the new table
        }
        break;
      default:
        return;
    }
    view.focus();
  }

  /**
   * "Insert Front Matter". A document without one gets one, with a first property whose name is
   * ready to be typed over. In a document that has one the focus goes to its first field, or into
   * its text when it is not drawn.
   */
  private insertFrontMatter(): void {
    const { view } = this;
    const existing = view.state.field(blockField).blocks[0];
    const has = existing?.kind === 'frontmatter';
    if (has && !isDrawn(view.state, existing)) {
      const anchor = existing.from + 4;
      view.dispatch({ selection: { anchor }, effects: [editBlockSource.of(anchor), EditorView.scrollIntoView(0, { y: 'start' })] });
      view.focus();
      return;
    }
    if (has) view.dispatch({ effects: EditorView.scrollIntoView(0, { y: 'start' }) });
    else {
      // An empty line stands between the front matter and the text that was the first line.
      const block = newFrontMatter(this.strings['frontMatter.newKey'] ?? 'property') + (view.state.doc.line(1).length > 0 ? '\n' : '');
      view.dispatch({
        changes: { from: 0, insert: block },
        selection: { anchor: block.length },
        effects: EditorView.scrollIntoView(0, { y: 'start' }),
        userEvent: 'input',
      });
    }
    const open = (): boolean => {
      const controller = frontMatterControllerAt(view, 0);
      if (!controller) return false;
      if (has) controller.enter('first');
      else controller.startNew(0);
      return true;
    };
    // The table is in the page once the editor has drawn the top of the document.
    if (!open()) requestAnimationFrame(() => void (this.destroyed || open()));
  }

  /**
   * "Insert or Update Table of Contents". Every table of contents of the document is written
   * again from the headings that come after it; a document that has none gets one where the
   * cursor is. `fresh` asks for a new one there whatever the document has, as the list of "/" does.
   */
  private tableOfContents(fresh: boolean): void {
    const { view } = this;
    const { state } = view;
    const tree = ensureSyntaxTree(state, state.doc.length, OUTLINE_BUDGET_MS);
    if (!tree) {
      // A list written from the headings read so far would drop the others.
      this.notice(this.strings['toc.notRead'] ?? '');
      return;
    }
    const { tocs, changes } = fresh ? { tocs: 0, changes: [] } : tocUpdates(tree, state.doc);
    if (tocs > 0) {
      if (changes.length > 0) view.dispatch({ changes, userEvent: 'input' });
      this.notice(this.strings[changes.length > 0 ? 'toc.updated' : 'toc.upToDate'] ?? '');
      return;
    }
    // Inside a table or a diagram the marks would damage it: the table of contents goes below.
    this.leaveBlock();
    const line = view.state.doc.lineAt(view.state.selection.main.head);
    const block = newToc(tree, state.doc, line.to);
    if (block === null) this.notice(this.strings['toc.noHeadings'] ?? '');
    // Its marks are only read on lines of their own, outside lists and quotes.
    else insertBlock(view, block, 'after', false);
  }

  /** Something was typed: after a pause, the tables of contents are brought up to date (see `followToc`). */
  private scheduleTocFollow(): void {
    clearTimeout(this.tocTimer);
    this.tocTimer = this.config.tocFollows ? setTimeout(() => this.followToc(), TOC_FOLLOW_MS) : undefined;
  }

  /**
   * Writes the tables of contents of the document again from its headings, a moment after
   * something was typed here: what "Insert or Update Table of Contents" does, by itself and
   * without a word. Only what was typed in this page asks for it: undoing, and a change made
   * elsewhere, leave the document as they made it. A table of contents the cursor is in is left
   * alone, and none is written where there is none.
   */
  private followToc(): void {
    this.tocTimer = undefined;
    if (this.destroyed || !this.config.tocFollows || this.mode === 'read' || !this.editable) return;
    const { view } = this;
    // Text being composed (an accent, an input method) is not moved under the keyboard.
    if (view.composing) {
      this.scheduleTocFollow();
      return;
    }
    const { state } = view;
    // Not read to its end, the document would have lists that drop the headings not read yet.
    const tree = ensureSyntaxTree(state, state.doc.length, TOC_FOLLOW_BUDGET_MS);
    if (!tree) return;
    const changes = tocFollowChanges(tree, state.doc, state.selection.ranges);
    if (changes.length === 0) return;
    // Lines added or taken away above the view have it scroll to stay at the same text.
    this.hush();
    view.dispatch({ changes, annotations: tocFollow.of(true), userEvent: 'input' });
  }

  /** Moves the cursor to the end of the front matter, table, diagram or video it is in; false when it is in none. */
  private leaveBlock(): boolean {
    const { state } = this.view;
    const block = blockAt(state.field(blockField).blocks, state.selection.main.head);
    if (!block) return false;
    this.view.dispatch({ selection: { anchor: block.to } });
    return true;
  }

  /**
   * True, and the drop is allowed, when the drag brings files or addresses while the document can
   * be edited. The editor's own handling of the event is then skipped (it would insert the text
   * of the drag); a drag of plain text is left to it.
   */
  private acceptsDrop(event: DragEvent): boolean {
    const transfer = event.dataTransfer;
    if (!transfer || this.mode === 'read' || !this.editable || !carriesReferences(transfer.types)) return false;
    event.preventDefault();
    const allowed = transfer.effectAllowed;
    transfer.dropEffect = allowed === 'link' || allowed === 'linkMove' ? 'link' : allowed === 'move' ? 'move' : 'copy';
    return true;
  }

  /**
   * What was dropped is described to the host, which knows the files of the project and answers
   * with the Markdown to write. The cursor goes where the mouse let go: that is where it is written.
   */
  private onDrop(event: DragEvent): boolean {
    const transfer = event.dataTransfer;
    if (!transfer || !this.acceptsDrop(event)) return false;
    const dropped = readDrop(transfer);
    if (dropped.uris.length === 0 && dropped.outside === 0) return true;
    const position = this.view.posAtCoords({ x: event.clientX, y: event.clientY }, false);
    this.view.dispatch({ selection: { anchor: position } });
    this.view.focus();
    this.host.post({ type: 'drop', ...dropped });
    return true;
  }

  /**
   * What is on the clipboard decides what a paste does: pictures, videos and sound are saved by
   * the host and linked; a web address becomes a link around the selected text; formatted text
   * becomes Markdown. Anything else is plain text, which the editor pastes by itself.
   */
  private onPaste(event: ClipboardEvent): boolean {
    const clipboard = event.clipboardData;
    if (!clipboard || this.mode === 'read' || !this.editable) return false;
    let plan: PastePlan;
    try {
      plan = planPaste(
        clipboard,
        { ...pasteContext(this.view.state), ...(this.copied === undefined ? {} : { copied: this.copied }) },
        { url: this.config.pasteUrl, files: this.config.pasteFiles, markdown: this.config.pasteAsMarkdown },
        parseHtml,
      );
    } catch (error) {
      // What could not be read as formatted text is still pasted as text.
      this.env.report(`A paste was read as plain text: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
    if (plan.kind === 'default') return false;
    event.preventDefault();
    if (plan.kind === 'link') pasteLink(this.view, plan.url);
    else if (plan.kind === 'markdown') pasteMarkdown(this.view, plan.text);
    else void this.sendFiles(plan.files, plan.skipped);
    return true;
  }

  /** True when files are sent to the extension as bytes; false when they have to go as text. */
  get sendsBytes(): boolean {
    return this.binary;
  }

  /**
   * What "Copy as Formatted Text" copies now: what is selected or, with nothing selected, the
   * whole document; never the front matter, which is not text to read. Null with nothing to copy.
   */
  formattedCopy(): FormattedCopy | null {
    const { state } = this.view;
    const body = state.field(blockField).blocks.find((block) => block.kind === 'frontmatter')?.to ?? 0;
    const selected = state.selection.ranges.filter((range) => !range.empty);
    const ranges = selected.length > 0 ? selected : [{ from: body, to: state.doc.length }];
    const texts = ranges
      .map((range) => state.sliceDoc(Math.max(range.from, body), Math.max(range.to, body)))
      // Without the empty lines around it: they are between what is copied and what is not.
      .map((text) => text.replace(/^(?:[ \t]*\n)+|(?:\n[ \t]*)+$/g, ''))
      .filter((text) => text.trim() !== '');
    if (texts.length === 0) return null;
    const context: CopyContext = {
      references: state.field(referenceField),
      footnotes: state.field(footnoteField),
      math: this.config.math,
      alertTitle: (kind) => this.strings[`alert.${kind}`] ?? kind,
    };
    return { html: texts.map((text) => markdownToHtml(text, context)).join('\n'), text: texts.join('\n\n') };
  }

  /**
   * "Copy as Formatted Text": puts on the clipboard what other programs take as formatted text
   * and, as plain text, the Markdown it is. True when it is there at once. The browser takes a
   * copy at once only a moment after something was done on the page itself, with a key or the
   * mouse; asked from a menu of VS Code it may not, and then, with `orLater`, the other way a
   * page has is tried, and the user is told if that fails too.
   */
  copyFormatted(target: CopyTarget = pageTarget(document), orLater = true): boolean {
    const copy = this.formattedCopy();
    if (!copy) return false;
    if (writeToClipboard(target, copy)) {
      this.copied = copy.text;
      return true;
    }
    if (orLater) void this.copyLater(copy);
    return false;
  }

  /**
   * The other way a page has to write the clipboard, which the browser opens to the page that
   * has the focus: the page waits a moment for it, since a menu that closes hands it back.
   */
  private async copyLater(copy: FormattedCopy): Promise<void> {
    try {
      if (typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) throw new Error('This page cannot write the clipboard.');
      if (!document.hasFocus()) {
        await new Promise<void>((resolve) => {
          const done = (): void => {
            clearTimeout(timer);
            window.removeEventListener('focus', done);
            resolve();
          };
          const timer = setTimeout(done, COPY_FOCUS_MS);
          window.addEventListener('focus', done);
        });
      }
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([copy.html], { type: 'text/html' }),
          'text/plain': new Blob([copy.text], { type: 'text/plain' }),
        }),
      ]);
      this.copied = copy.text;
    } catch (error) {
      if (this.destroyed) return;
      this.host.post({ type: 'log', level: 'warn', message: `Nothing was copied: ${error instanceof Error ? error.message : String(error)}` });
      this.notice(this.strings['notice.copyFailed'] ?? '');
    }
  }

  /**
   * "Export to HTML" and "Export to PDF": writes the document as a page, with its pictures and
   * its diagrams inside it, and hands the page to the extension, which saves it where the user
   * says or, for a PDF, has a browser of the computer make the PDF of it. `name` is the name of
   * the file of the document, for a page that would otherwise have no title.
   */
  private async exportDocument(name: string, pdf: boolean): Promise<void> {
    const to = pdf ? 'pdf' : 'html';
    if (this.exporting === to) return;
    this.exporting = to;
    const run = ++this.exportRun;
    // Diagrams are drawn one by one: with many of them the page is a moment in the making.
    this.notice(this.strings['export.working'] ?? '');
    try {
      const html = await this.exportedPage(name, pdf);
      // Asked for the other kind in the meantime: that one is what is handed over.
      if (this.destroyed || run !== this.exportRun) return;
      // A page the extension would not take is not sent: the user is told here.
      if (html.length > MAX_EXPORT_LENGTH) throw new Error(`the page has ${html.length} characters`);
      this.parent.querySelector('.mv-notice')?.remove();
      this.host.post({ type: 'export', html, pdf });
    } catch (error) {
      if (this.destroyed || run !== this.exportRun) return;
      this.host.post({ type: 'log', level: 'warn', message: `The document was not exported: ${error instanceof Error ? error.message : String(error)}` });
      this.notice(this.strings['export.failed'] ?? '');
    } finally {
      if (run === this.exportRun) this.exporting = null;
    }
  }

  /** The diagram whose lines `position` is on, when its block is one. */
  private diagramAt(position: number): (Block & { kind: 'mermaid' | 'plantuml' }) | null {
    const block = blockAt(this.view.state.field(blockField).blocks, position);
    return block && (block.kind === 'mermaid' || block.kind === 'plantuml') ? (block as Block & { kind: 'mermaid' | 'plantuml' }) : null;
  }

  /** "Enlarge Diagram": the drawing shown over the editor, where it can be made larger and moved about. */
  private async enlargeDiagram(block: Block & { kind: 'mermaid' | 'plantuml' }): Promise<void> {
    const { kind, text: code } = block;
    const result = await renderDiagram(kind, code);
    if (this.destroyed) return;
    const drawing = result.ok ? drawingOf(kind, result.svg) : null;
    if (!result.ok || !drawing) {
      this.notice(this.strings['diagram.error'] ?? '');
      return;
    }
    const size = diagramSize(kind, result.svg);
    this.stopThemeWatch();
    this.zoom?.close();
    this.zoom = openDiagramZoom(this.parent, {
      drawing,
      width: size?.width ?? 0,
      height: size?.height ?? 0,
      texts: {
        label: this.strings['diagram.label'] ?? 'Diagram',
        zoomIn: this.strings['zoom.in'] ?? 'Zoom in',
        zoomOut: this.strings['zoom.out'] ?? 'Zoom out',
        fit: this.strings['zoom.fit'] ?? 'Fit to window',
        save: this.strings['diagram.save'] ?? 'Save as picture',
        close: this.strings['zoom.close'] ?? 'Close',
      },
      onSave: () => void this.saveDiagram(block),
      onClose: () => {
        this.zoom = null;
        if (!this.destroyed) this.view.focus();
      },
    });
  }

  /**
   * "Save Diagram as Picture": the diagram drawn for paper, as an SVG and as a PNG, handed to the
   * extension, which saves one of them where the user says.
   */
  private async saveDiagram(block: Block & { kind: 'mermaid' | 'plantuml' }): Promise<void> {
    if (this.savingDiagram) return;
    this.savingDiagram = true;
    try {
      const picture = await this.diagramPicture(block);
      if (this.destroyed) return;
      if (picture === null) this.notice(this.strings['diagram.error'] ?? '');
      else if (picture.svg.length > MAX_PICTURE_SVG_LENGTH) this.notice(this.strings['diagram.tooLarge'] ?? '');
      else this.host.post({ type: 'picture', ...picture });
    } finally {
      this.savingDiagram = false;
    }
  }

  /** A diagram as the picture that is saved: which of the diagrams of the document it is, its text and, when it can be painted, its PNG. */
  async diagramPicture(block: Block & { kind: 'mermaid' | 'plantuml' }): Promise<{ index: number; svg: string; png: string } | null> {
    const picture = await paperPicture(block.kind, block.text);
    if (picture === null) return null;
    const bytes = await rasterize(svgAddress(picture.svg), picture.width, picture.height);
    const png = bytes ? toBase64(bytes) : '';
    const { blocks } = this.view.state.field(blockField);
    const index = blocks.filter((other) => (other.kind === 'mermaid' || other.kind === 'plantuml') && other.from <= block.from).length;
    return { index: Math.max(1, index), svg: picture.svg, png: png.length <= MAX_PICTURE_PNG_LENGTH ? png : '' };
  }

  /**
   * The document as it is now, as the text of a page of its own (see exportHtml.ts) or, with
   * `pdf`, of the page a PDF is made of.
   */
  exportedPage(name: string, pdf = false): Promise<string> {
    const { state } = this.view;
    const front = state.field(blockField).blocks.find((block) => block.kind === 'frontmatter');
    const frontMatter = front ? state.sliceDoc(front.from, front.to) : null;
    // The language is said only when the document says it: the one VS Code is shown in is not the document's.
    const language = /^(?:lang|language):[ \t]*["']?([^\s"'#]+)/im.exec(frontMatter ?? '')?.[1] ?? '';
    return buildExport({
      markdown: state.sliceDoc(front?.to ?? 0),
      frontMatter,
      context: {
        references: state.field(referenceField),
        footnotes: state.field(footnoteField),
        math: this.config.math,
        alertTitle: (kind) => this.strings[`alert.${kind}`] ?? kind,
      },
      texts: {
        diagram: this.strings['diagram.label'] ?? 'Diagram',
        back: this.strings['footnote.back'] ?? 'Back to the text',
        details: this.strings['details.summary'] ?? 'Details',
      },
      language: LANGUAGE_TAG.test(language) ? language : '',
      fallbackTitle: name.trim() || (this.strings['editor.label'] ?? 'Markdown'),
      images: (addresses) => this.askImages(addresses),
      // What makes the PDF fetches the pictures of the web only where this editor shows them.
      ...(pdf ? { pdf: { paper: this.config.pdfPaper, remoteImages: this.config.allowRemoteImages } } : { remoteImages: this.config.allowRemoteImages }),
    });
  }

  /**
   * Asks the extension for pictures of the project, as data a page can hold. The answer is
   * empty when it does not come in time: the pictures then stay files, named by their paths.
   */
  private askImages(addresses: string[]): Promise<readonly (string | null)[]> {
    const id = ++this.imageSequence;
    return new Promise((resolve) => {
      const late = setTimeout(() => {
        this.imageWaiters.delete(id);
        resolve([]);
      }, IMAGES_TIMEOUT_MS);
      this.imageWaiters.set(id, (items) => {
        clearTimeout(late);
        resolve(items);
      });
      this.host.post({ type: 'readImages', id, addresses });
    });
  }

  /** Reads the pasted files and hands them to the host, which saves them and answers with what to write. */
  private async sendFiles(files: readonly ClipboardFile[], skipped: number): Promise<void> {
    const read: PastedFileData[] = [];
    let unread = 0;
    for (const file of files) {
      try {
        read.push({
          name: file.name.slice(0, MAX_FILE_NAME_LENGTH),
          mime: file.type.slice(0, MAX_MIME_LENGTH),
          data: new Uint8Array(await file.arrayBuffer()),
        });
      } catch {
        unread += 1;
      }
    }
    if (this.destroyed) return;
    this.flushNow();
    if (this.binary) {
      this.host.post({ type: 'pasteFiles', files: read, skipped: skipped + unread });
      return;
    }
    const asText = read.map(({ name, mime, data }) => ({ name, mime, base64: toBase64(data) }));
    this.host.post({ type: 'pasteFilesText', files: asText, skipped: skipped + unread });
  }

  /**
   * Underlines the problems the host sent, once this view shows the revision of the document
   * they were found in. Until then they wait; ones for a revision already left behind are dropped,
   * since the host sends them again after every change.
   */
  private showProblems(message?: ProblemsMessage): void {
    if (message) this.waitingProblems = message;
    const waiting = this.waitingProblems;
    if (!waiting) return;
    if (waiting.rev < this.sync.revision) {
      this.waitingProblems = null;
      return;
    }
    if (waiting.rev > this.sync.revision || this.sync.pending) return;
    this.waitingProblems = null;
    this.view.dispatch({ effects: setProblems.of(placeProblems(this.view.state.doc, waiting.items)) });
  }

  /** Puts the cursor at the end of a line (counted from zero) and shows that line at the top. */
  private goToLine(line: number): void {
    const { doc } = this.view.state;
    const target = doc.line(Math.min(doc.lines, Math.max(1, line + 1)));
    this.view.dispatch({
      selection: { anchor: target.to },
      effects: EditorView.scrollIntoView(target.from, { y: 'start' }),
    });
    this.view.focus();
  }

  /**
   * Makes a selection given in lines and characters, as the text editor of VS Code counts them,
   * and shows a line at the top of the view: the place another editor of the document was at.
   */
  private goToPlace(range: readonly [number, number, number, number], top: number): void {
    const { doc } = this.view.state;
    this.view.dispatch({
      selection: { anchor: offsetAt(doc, range[0], range[1]), head: offsetAt(doc, range[2], range[3]) },
      effects: EditorView.scrollIntoView(offsetAt(doc, top, 0), { y: 'start' }),
    });
    this.view.focus();
  }

  /** Tells the host where the main selection is and what is at the top of the view, after sending whatever was typed. */
  private answerSelection(id: number): void {
    this.flushNow();
    const { doc, selection } = this.view.state;
    const [top] = positionAt(doc, this.view.lineBlockAtHeight(this.view.scrollDOM.scrollTop).from);
    this.host.post({ type: 'selection', id, range: [...positionAt(doc, selection.main.anchor), ...positionAt(doc, selection.main.head)], top });
  }

  private linkAt(event: MouseEvent): string | null {
    const link = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-href]') : null;
    return link?.dataset.href ?? null;
  }

  /**
   * While editing, a plain click places the cursor and a click with a key follows the link: the
   * key that, in VS Code, is not the one that adds a cursor.
   */
  private opensLinks(event: MouseEvent): boolean {
    return this.mode === 'read' || followsLink(event, this.config.cursorModifier);
  }

  private openLink(href: string): void {
    const footnote = footnoteTarget(href);
    if (footnote) this.revealFootnote(footnote.label, footnote.back);
    else if (href.startsWith('#')) this.revealHeading(decoded(href.slice(1)));
    else this.host.post({ type: 'openLink', href });
  }

  /**
   * Shows the note a footnote refers to or, with `back`, the place where the text first refers
   * to it. The line is lit for a moment: it may already be in view, and nothing else would then
   * show where the click led.
   */
  private revealFootnote(label: string, back: boolean, at?: number): void {
    const position = at ?? findFootnote(this.view.state.doc.iterLines(), label, back);
    if (position < 0) return;
    cancelAnimationFrame(this.noteFrame);
    // While the document is read its notes are at its end, and not where they are written.
    if (!back && this.gathersNote(label)) {
      this.revealGatheredNote(label);
      return;
    }
    // A note or a reference inside a closed section: the section opens for it to be seen. Asked
    // from the keyboard (`at`), the cursor goes there too: that is where the next key acts.
    this.view.dispatch({
      ...(at === undefined ? {} : { selection: { anchor: position } }),
      effects: [showPosition.of(position), EditorView.scrollIntoView(position, { y: 'center' }), flashAt.of(position)],
    });
    this.lightCell(back ? this.cellReferringTo(label, position) : null);
    clearTimeout(this.flashTimer);
    this.flashTimer = setTimeout(() => {
      this.lightCell(null);
      if (!this.destroyed) this.view.dispatch({ effects: flashAt.of(-1) });
    }, FLASH_MS);
  }

  /**
   * Whether the note of this label is one of those shown at the end of the page: while the
   * document is read, the notes the text refers to. In a long document what is far below the
   * view has not been read yet; it is read now, as it is when a link asks for a section, for a
   * note written there to be found among them.
   */
  private gathersNote(label: string): boolean {
    if (this.mode !== 'read') return false;
    const { view } = this;
    const { state } = view;
    // The state takes what was read with its next transaction: one that changes nothing.
    if (syntaxTree(state).length < state.doc.length && ensureSyntaxTree(state, state.doc.length, OUTLINE_BUDGET_MS)) view.dispatch({});
    return view.state.field(gatheredField).notes.some((note) => note.label === label);
  }

  /**
   * Shows a note among the ones gathered at the end of the page, and lights it for a moment.
   * The end of the page comes into view first: what is far from view is not drawn. Only a
   * click leads here: where a document is read there is no cursor for the keyboard to follow.
   */
  private revealGatheredNote(label: string): void {
    const { view } = this;
    // Nothing stays lit from a click before this one.
    clearTimeout(this.flashTimer);
    this.lightCell(null);
    view.dispatch({ effects: flashAt.of(-1) });
    view.scrollDOM.scrollTop = view.scrollDOM.scrollHeight;
    let tries = 0;
    const show = (): void => {
      if (this.destroyed) return;
      const note = gatheredNoteElement(view, label);
      if (!note) {
        // Drawn a moment after the end of the page comes into view.
        if ((tries += 1) < GATHERED_NOTE_TRIES) this.noteFrame = requestAnimationFrame(show);
        return;
      }
      note.scrollIntoView({ block: 'center' });
      this.lightCell(note);
      clearTimeout(this.flashTimer);
      this.flashTimer = setTimeout(() => this.lightCell(null), FLASH_MS);
    };
    this.noteFrame = requestAnimationFrame(show);
  }

  /**
   * "Go to Footnote": with the cursor on a reference, to the text of its note; with the cursor in
   * a note, back to the reference the cursor came from or, when it came from none, to the first.
   */
  private goToFootnote(): void {
    const { state } = this.view;
    const lines = (): Iterable<string> => state.doc.iterLines();
    const { head } = state.selection.main;
    // A reference, or the first line of a note, as the text tells; any other line of a note, as the parser read it.
    const here =
      footnoteAt(lines(), head) ??
      noteAround(ensureSyntaxTree(state, head, OUTLINE_BUDGET_MS) ?? syntaxTree(state), head, (from, to) => state.sliceDoc(from, to));
    if (!here) {
      this.notice(this.strings['footnote.none'] ?? '');
      return;
    }
    if (!here.note) {
      const note = findFootnote(lines(), here.label, false);
      if (note < 0) {
        this.notice(this.strings['footnote.missing'] ?? '');
        return;
      }
      this.footnoteOrigin = { label: here.label, position: here.to };
      this.revealFootnote(here.label, false, note);
      return;
    }
    // Where the cursor came from, while that place is still a reference to this note.
    const origin = this.footnoteOrigin?.label === here.label ? footnoteAt(lines(), this.footnoteOrigin.position) : null;
    const reference = origin && !origin.note && origin.label === here.label ? origin.to : findFootnote(lines(), here.label, true);
    // The way back is taken once: the next time this note is left, it is for the first reference to it.
    this.footnoteOrigin = null;
    if (reference < 0) this.notice(this.strings['footnote.unused'] ?? '');
    else this.revealFootnote(here.label, true, reference);
  }

  /**
   * The cell to light when the first reference to a note is in a table: a drawn table has no
   * line of text to light. Null when the reference at `position` is in ordinary text.
   */
  private cellReferringTo(label: string, position: number): HTMLElement | null {
    const block = blockAt(this.view.state.field(blockField).blocks, position);
    if (block?.kind !== 'table') return null;
    return tableControllerAt(this.view, block.from)?.cellLinkingTo(footnoteAddress(label, false)) ?? null;
  }

  private lightCell(cell: HTMLElement | null): void {
    this.litCell?.classList.remove('mv-flash');
    this.litCell = cell;
    cell?.classList.add('mv-flash');
  }

  /**
   * Shows the section a link names: `fragment` is what the link has after "#". When the document
   * has no such section the user is told, since nothing else would show that the link was followed.
   */
  private revealHeading(fragment: string): void {
    const { state } = this.view;
    const tree = ensureSyntaxTree(state, state.doc.length, OUTLINE_BUDGET_MS) ?? syntaxTree(state);
    const headings = collectHeadings(tree, (from, to) => state.doc.sliceString(from, to));
    const heading = findHeading(headings, fragment);
    if (heading) this.view.dispatch({ effects: [showPosition.of(heading.from), EditorView.scrollIntoView(heading.from, { y: 'start' })] });
    else this.notice((this.strings['link.noSection'] ?? '').replace('{0}', fragment.slice(0, 120)));
  }

  /** New settings: the look of the page, and how typing, pasting and clicking behave. */
  private applyConfig(config: EditorConfig): void {
    const mathChanged = config.math !== this.config.math;
    if (!config.tocFollows) clearTimeout(this.tocTimer);
    const macrosChanged = setMathMacros(config.mathMacros);
    this.config = config;
    this.applyStyle(config);
    this.env = { ...this.env, linkKey: linkKey(config.cursorModifier) };
    this.view.dispatch({
      effects: [
        this.typingCompartment.reconfigure(this.typingExtensions()),
        this.completionCompartment.reconfigure(this.completionExtensions()),
        // A new environment also has the lines drawn again, and with them the formulas in the text.
        this.environmentCompartment.reconfigure(environment.of(this.env)),
        ...(mathChanged ? [this.languageCompartment.reconfigure(this.languageExtensions())] : []),
        ...(macrosChanged ? [refreshBlocks.of(null)] : []),
      ],
    });
  }

  private applyStyle(config: EditorConfig): void {
    const style = document.documentElement.style;
    style.setProperty('--mv-content-width', config.contentWidth > 0 ? `${config.contentWidth}px` : 'none');
    style.setProperty('--mv-font-size', `${config.fontSize}px`);
    style.setProperty('--mv-line-height', String(config.lineHeight));
    if (config.fontFamily.trim() === '') style.removeProperty('--mv-font-family');
    else style.setProperty('--mv-font-family', config.fontFamily);

    // Width of one monospace character, used to align wrapped lines of list items.
    const probe = document.createElement('span');
    probe.className = 'mv-ch-probe';
    probe.textContent = '0'.repeat(40);
    document.body.append(probe);
    const width = probe.getBoundingClientRect().width / 40;
    probe.remove();
    if (width > 0) style.setProperty('--mv-ch', `${width}px`);
  }

  private notice(message: string): void {
    if (message === '') return;
    this.parent.querySelector('.mv-notice')?.remove();
    const bar = document.createElement('div');
    bar.className = 'mv-notice';
    bar.setAttribute('role', 'status');
    bar.textContent = message;
    this.parent.prepend(bar);
    clearTimeout(this.noticeTimer);
    this.noticeTimer = setTimeout(() => bar.remove(), NOTICE_MS);
  }
}
