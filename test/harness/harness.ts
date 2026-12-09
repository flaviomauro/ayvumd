// A bench to run the editor view in an ordinary browser, outside VS Code.
//
// It plays the part of the extension host with the real session and message validation, over a
// document kept in memory, and shows that document next to the editor. Start it with
// `npm run harness`. Nothing here is shipped in the extension.
import { joinSnippets, localSnippet, webSnippet, type Snippet } from '../../src/host/drops';
import { classifyLink, fileKind, relativeTarget } from '../../src/host/links';
import { headingsOf } from '../../src/host/outline';
import { isInside, pathSuggestions, typedFolder } from '../../src/host/suggestions';
import { Session, type DocumentPort, type PanelPort } from '../../src/host/session';
import { parseWebviewMessage, type EditorMode, type HostMessage, type WireChange } from '../../src/shared/protocol';
import { WEBVIEW_STRINGS } from '../../src/shared/strings';
import { fencedDiagram, DIAGRAM_TEMPLATES } from '../../src/host/templates';
import { applyWire, wireAt } from '../support/fakeDocument';
import { SAMPLE } from './sample';

// The bench can stand for another system: opened as "/?platform=Win32" (or "Linux x86_64") the
// page says it runs there, and the editor, which is loaded after this, takes the keys of that
// system. What the keyboard of that system sends is then for whoever tests to send.
const standIn = new URLSearchParams(location.search).get('platform');
if (standIn) Object.defineProperty(navigator, 'platform', { configurable: true, get: () => standIn });

class MemoryDocument implements DocumentPort {
  version = 1;
  writable = true;
  onChange: (changes: WireChange[], reason?: 'undo' | 'redo') => void = () => undefined;
  private readonly undoStack: string[] = [];
  private readonly redoStack: string[] = [];

  constructor(private text: string) {}

  getText(): string {
    return this.text;
  }

  lineCount(): number {
    return this.text.split('\n').length;
  }

  lineLength(line: number): number {
    return this.text.split('\n')[line]!.length;
  }

  apply(changes: readonly WireChange[]): Promise<boolean> {
    const requestedAt = this.version;
    // Answer asynchronously, like VS Code, and only if nothing changed in between.
    return new Promise((resolve) => {
      setTimeout(() => {
        if (!this.writable || requestedAt !== this.version) {
          resolve(false);
          return;
        }
        this.mutate([...changes]);
        resolve(true);
      }, 5);
    });
  }

  external(changes: WireChange[]): void {
    this.mutate(changes);
  }

  history(action: 'undo' | 'redo'): void {
    const from = action === 'undo' ? this.undoStack : this.redoStack;
    const to = action === 'undo' ? this.redoStack : this.undoStack;
    const previous = from.pop();
    if (previous === undefined) return;
    to.push(this.text);
    const change = wireAt(this.text, 0, this.text.length, previous);
    this.text = previous;
    this.version += 1;
    this.onChange([change], action);
  }

  private mutate(changes: WireChange[]): void {
    this.undoStack.push(this.text);
    this.redoStack.length = 0;
    this.text = applyWire(this.text, changes);
    this.version += 1;
    this.onChange(changes);
  }
}

/**
 * The made-up project links are completed from: the document is /project/docs/sample.md. Each
 * folder lists its entries (true for a folder); a few documents have text, for their sections.
 */
const PROJECT: Readonly<Record<string, readonly (readonly [string, boolean])[]>> = {
  '/project': [
    ['docs', true],
    ['media', true],
    ['node_modules', true],
    ['.git', true],
    ['README.md', false],
  ],
  '/project/docs': [
    ['guide', true],
    ['my notes', true],
    ['sample.md', false],
    ['other.md', false],
    ['pixel.png', false],
    ['clip.mp4', false],
    ['data (old).csv', false],
    ['.hidden.md', false],
  ],
  '/project/docs/guide': [
    ['set up.md', false],
    ['faq.md', false],
  ],
  '/project/docs/my notes': [['ideia nova.md', false]],
  '/project/media': [['logo.png', false]],
};
const DOCUMENTS: Readonly<Record<string, string>> = {
  '/project/docs/other.md': '# Other\n\n## Details\n\nText.\n',
  '/project/docs/guide/set up.md': '# Setting Up\n\n## Install\n\n## Configure\n\n### On Windows\n',
};

/** The place in the made-up project that a path typed in the document names; null when it is outside the project. */
function projectPath(path: string, absolute: boolean): string | null {
  const resolved = decodeURIComponent(new URL(path.replace(/^\/+/, ''), absolute ? 'file:///project/' : 'file:///project/docs/').pathname).replace(/\/$/, '');
  return isInside('/project', resolved) ? resolved : null;
}

const mirror = document.getElementById('mirror') as HTMLTextAreaElement;
const log = document.getElementById('log') as HTMLElement;
const status = document.getElementById('status') as HTMLElement;

const memory = new MemoryDocument(SAMPLE);
const session = new Session(memory);
let mode: EditorMode = 'edit';
let editable = true;
let state: unknown;

function note(line: string): void {
  const entry = document.createElement('div');
  entry.textContent = line;
  log.prepend(entry);
}

function refresh(): void {
  mirror.value = memory.getText();
  status.textContent = `revision ${session.revision} · ${memory.getText().length} characters · ${mode}`;
}

memory.onChange = (changes, reason) => {
  session.documentChanged(changes, reason);
  refresh();
  window.setTimeout(() => session.verify(), 400);
};

const panel: PanelPort = {
  post: (message: HostMessage) => window.postMessage(message, window.location.origin),
};

function init(): void {
  const snapshot = session.reset();
  panel.post({
    type: 'init',
    binary: true,
    rev: snapshot.rev,
    text: snapshot.text,
    editable,
    mode: editable ? mode : 'read',
    config: {
      contentWidth: 860,
      fontFamily: '',
      fontSize: 14,
      lineHeight: 1.6,
      allowRemoteImages: false,
      pasteUrl: 'smartWithSelection',
      pasteFiles: 'smart',
      pasteAsMarkdown: true,
      autoClose: 'languageDefined',
      autoSurround: 'languageDefined',
      cursorModifier: 'alt',
      suggestOnType: true,
      acceptOnEnter: true,
      suggestPaths: true,
      slashCommands: true,
      tocFollows: true,
      math: true,
      mathMacros: { '\\RR': '\\mathbb{R}' },
      pdfPaper: 'A4',
    },
    strings: { ...WEBVIEW_STRINGS },
    baseUri: `${window.location.origin}/files`,
    rootUri: `${window.location.origin}/files`,
    top: null,
    testMode: true,
  });
}

function onWebviewMessage(raw: unknown): void {
  const message = parseWebviewMessage(raw);
  if (!message) {
    note('malformed message dropped');
    return;
  }
  switch (message.type) {
    case 'ready':
      session.attach(panel);
      init();
      break;
    case 'edit':
      if (editable) session.edit(panel, message);
      else panel.post(session.reset(true));
      break;
    case 'resync':
      note('view asked for the content again');
      panel.post(session.reset());
      break;
    case 'flushed':
      session.flushed(message.id);
      break;
    case 'history':
      void session.idle().then(() => memory.history(message.action));
      break;
    case 'openLink': {
      // The bench has one document: a link to it, by its name, shows the section it names.
      const target = classifyLink(message.href);
      note(`open link: ${message.href}`);
      if (target.kind === 'file' && target.path === 'sample.md' && target.fragment !== '') panel.post({ type: 'reveal', fragment: target.fragment });
      break;
    }
    case 'drop': {
      // As the extension does, with a made-up project: the document is /project/docs/sample.md.
      const snippets: Snippet[] = [];
      let refused = message.outside;
      for (const uri of message.uris) {
        const title = message.uris.length === 1 ? message.title : '';
        const path = /^file:\/\/(\/project\/.+)$/.exec(uri)?.[1];
        const target = path ? relativeTarget('/project/docs', decodeURIComponent(path)) : null;
        const snippet = /^https?:/.test(uri) ? webSnippet(uri, title) : target ? localSnippet(path!.endsWith('/') ? 'folder' : fileKind(path!), target, '') : null;
        if (snippet) snippets.push(snippet);
        else refused += 1;
      }
      const { inline, blocks } = joinSnippets(snippets);
      if (inline !== '') panel.post({ type: 'command', name: 'insertText', arg: inline });
      for (const block of blocks) panel.post({ type: 'command', name: 'insertBlock', arg: block });
      note(`drop: ${snippets.length} inserted, ${refused} refused`);
      break;
    }
    case 'suggest': {
      // As the extension does, over the made-up project.
      let paths: ReturnType<typeof pathSuggestions> = [];
      let sections: { anchor: string; text: string; level: number }[] = [];
      if (message.what === 'paths') {
        const folder = typedFolder(message.path);
        const place = folder ? projectPath(folder.path, folder.absolute) : null;
        paths = pathSuggestions((place && PROJECT[place]) || []);
      } else {
        const target = classifyLink(message.path);
        const place = target.kind === 'file' ? projectPath(target.path, target.absolute) : null;
        sections = headingsOf((place && DOCUMENTS[place]) || '').map(({ anchor, text, level }) => ({ anchor, text, level }));
      }
      panel.post({ type: 'suggestions', id: message.id, paths, sections });
      break;
    }
    case 'run':
      note(`command asked for: ${message.command}`);
      actions[message.command === 'insertTable' ? 'table' : message.command === 'insertDiagram' ? 'diagram' : 'link']?.();
      break;
    case 'mode':
      mode = message.mode;
      refresh();
      break;
    case 'readImages':
      // The bench has no project to read pictures from: each stays the path the document has for it.
      panel.post({ type: 'images', id: message.id, items: message.addresses.map(() => null) });
      break;
    case 'export':
      // Kept for whoever drives the bench to look at: `harness.exported()`.
      exported = message.html;
      note(`exported: a page of ${message.html.length} characters`);
      break;
    case 'picture':
      saved = { index: message.index, svg: message.svg, png: message.png };
      note(`picture of diagram ${message.index}: an SVG of ${message.svg.length} characters, a PNG of ${message.png.length} characters of base64`);
      break;
    case 'log':
      note(`${message.level}: ${message.message}`);
      break;
    case 'testReply':
      replies.get(message.id)?.(message);
      replies.delete(message.id);
      break;
  }
}

/** The last page an export came to, and the last diagram handed over to be saved. */
let exported = '';
let saved: { index: number; svg: string; png: string } | null = null;

const replies = new Map<number, (reply: { ok: boolean; value?: unknown }) => void>();
let probeId = 0;

/** Runs one of the editor's test probes, as the integration tests do through the extension. */
function probe(op: string, arg?: unknown): Promise<unknown> {
  const id = ++probeId;
  return new Promise((resolve, reject) => {
    replies.set(id, (reply) => (reply.ok ? resolve(reply.value) : reject(new Error(String(reply.value)))));
    panel.post({ type: 'test', id, op, arg });
  });
}

Object.assign(window, {
  acquireVsCodeApi: () => ({
    postMessage: (message: unknown) => window.setTimeout(() => onWebviewMessage(message), 0),
    getState: () => state,
    setState: (value: unknown) => {
      state = value;
    },
  }),
  // For driving the bench from the console.
  harness: {
    text: () => memory.getText(),
    revision: () => session.revision,
    probe,
    external: (from: number, to: number, insert: string) => memory.external([wireAt(memory.getText(), from, to, insert)]),
    command: (name: string, arg?: string | number) =>
      panel.post({ type: 'command', name, ...(arg === undefined ? {} : { arg }) } as HostMessage),
    /** Sends any message to the editor, as the extension would. */
    post: (message: HostMessage) => panel.post(message),
    save: () => session.flush(),
    /** The last page "Export to HTML" came to, and the last diagram "Save Diagram as Picture" handed over. */
    exported: () => exported,
    saved: () => saved,
    /** Every diagram template, as the block the command inserts. */
    templates: () => DIAGRAM_TEMPLATES.map((template) => ({ id: template.id, block: fencedDiagram(template) })),
  },
});

const actions: Record<string, () => void> = {
  theme: () => {
    const dark = document.body.classList.toggle('vscode-dark');
    document.body.classList.toggle('vscode-light', !dark);
  },
  mode: () => {
    mode = mode === 'edit' ? 'read' : 'edit';
    panel.post({ type: 'command', name: 'setMode', arg: mode });
    refresh();
  },
  agent: () => {
    // Someone else appends a line to the document while the editor is open.
    const text = memory.getText();
    memory.external([wireAt(text, text.length, text.length, `\nLine added elsewhere at revision ${session.revision + 1}.`)]);
  },
  readonly: () => {
    editable = !editable;
    memory.writable = editable;
    init();
  },
  diagram: () => panel.post({ type: 'command', name: 'insertBlock', arg: fencedDiagram(DIAGRAM_TEMPLATES[0]!) }),
  link: () => panel.post({ type: 'writeLink', target: 'guide/set up.md#install', text: 'Setting Up' }),
  section: () => panel.post({ type: 'reveal', fragment: 'images-and-html' }),
  table: () => panel.post({ type: 'command', name: 'insertTable', arg: '| Column 1 | Column 2 |\n| --- | --- |\n|  |  |' }),
  frontmatter: () => panel.post({ type: 'command', name: 'insertFrontMatter' }),
  toc: () => panel.post({ type: 'command', name: 'tableOfContents' }),
  formula: () => panel.post({ type: 'command', name: 'insertMath' }),
  fold: () => panel.post({ type: 'command', name: 'foldAll' }),
  unfold: () => panel.post({ type: 'command', name: 'unfoldAll' }),
  bold: () => panel.post({ type: 'command', name: 'toggleBold' }),
  save: () => void session.flush().then(() => note('flushed before save')),
};

for (const button of document.querySelectorAll<HTMLButtonElement>('button[data-action]')) {
  button.addEventListener('mousedown', (event) => event.preventDefault());
  button.addEventListener('click', () => actions[button.dataset.action ?? '']?.());
}
refresh();
