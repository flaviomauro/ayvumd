// Probes used by the integration tests to look inside the webview and to act as the user would.
// They are reachable only when the extension runs in test mode (the host says so on start).
import { syntaxTree } from '@codemirror/language';
import { EditorView } from '@codemirror/view';
import { levelsOf, unread } from '../shared/parseGuard';
import type { Editor } from './editor';
import { IS_MAC } from './environment';
import { blockField } from './livePreview/blocks';
import { foldsOf } from './livePreview/folding';
import { pageTarget, type CopyTarget } from './richCopy';
import { topPlace } from './scrollSync';
import { frontMatterControllerAt } from './widgets/frontMatter';
import { tableControllerAt } from './widgets/table';

export const counters = { violations: 0 };

/** When the script of the page had run, in milliseconds from the moment the page began to load. */
const RAN_AFTER = performance.now();

const WAIT_TIMEOUT_MS = 15_000;

function snapshot(editor: Editor): Record<string, unknown> {
  const { view } = editor;
  const dom = view.dom;
  const count = (selector: string): number => dom.querySelectorAll(selector).length;
  const { anchor, head } = view.state.selection.main;
  return {
    text: view.state.doc.toString(),
    rev: editor.sync.revision,
    pending: editor.sync.pending,
    mode: editor.currentMode,
    editable: view.state.facet(EditorView.editable),
    /** Whether files go to the extension as bytes (see `InitMessage.binary`). */
    binary: editor.sendsBytes,
    anchor,
    head,
    /** Every cursor or selection, as [anchor, head]. */
    ranges: view.state.selection.ranges.map((range) => [range.anchor, range.head]),
    /** When suggestions come up and how they are taken: what the settings of VS Code say. */
    suggest: editor.suggestSettings,
    /** Rows of the front matter drawn as a table of properties. */
    properties: count('.mv-property'),
    tables: count('.mv-table'),
    tableCells: count('.mv-table th, .mv-table td'),
    diagrams: count('.mv-diagram[data-state="ready"]'),
    diagramErrors: count('.mv-diagram[data-state="error"]'),
    diagramsPending: count('.mv-diagram[data-state="pending"]'),
    videos: count('.mv-video-block[data-state="ready"]'),
    videoErrors: count('.mv-video-block[data-state="error"]'),
    /** The lines of the headings that are folded, whether they are on screen or not. */
    folded: foldsOf(view.state).map((range) => view.state.doc.lineAt(range.from).text),
    /** Formulas drawn, in the text, in cells and on lines of their own. */
    formulas: count('.mv-math[data-state="ready"], .mv-math-block[data-state="ready"]'),
    images: [...dom.querySelectorAll<HTMLImageElement>('img.mv-image')].map((image) => image.complete && image.naturalWidth > 0),
    missingImages: count('.mv-image-missing'),
    headings: count('.mv-heading'),
    checkboxes: count('.mv-task input'),
    links: count('.mv-link'),
    codeLines: count('.mv-codeblock'),
    /** Number of the first line on screen, counted from 1. */
    topLine: view.state.doc.lineAt(view.lineBlockAtHeight(view.scrollDOM.scrollTop).from).number,
    /** The place at the top of the view, as it is told to a text editor beside this one: a line counted from 0 and how far into it. */
    place: topPlace(view),
    /** Number of the last line on screen. */
    bottomLine: view.state.doc.lineAt(view.lineBlockAtHeight(view.scrollDOM.scrollTop + view.scrollDOM.clientHeight).from).number,
    dark: document.body.classList.contains('vscode-dark') || (document.body.classList.contains('vscode-high-contrast') && !document.body.classList.contains('vscode-high-contrast-light')),
    notice: document.querySelector('.mv-notice')?.textContent ?? '',
    /** The language the page declares, and the name it gives the document for a screen reader. */
    lang: document.documentElement.lang,
    label: view.contentDOM.getAttribute('aria-label') ?? '',
    violations: counters.violations,
    attempt: Number(document.body.dataset.attempt ?? 0),
    shownAfter: Number(document.documentElement.dataset.shownAfter ?? -1),
  };
}

const KEY_CODES: Readonly<Record<string, number>> = {
  Backspace: 8,
  Tab: 9,
  Enter: 13,
  Escape: 27,
  ArrowLeft: 37,
  ArrowUp: 38,
  ArrowRight: 39,
  ArrowDown: 40,
  Delete: 46,
  F10: 121,
  '.': 190,
};

/** Whether any part of an element is where it can be seen: inside the part of the view that scrolls. */
function onScreen(element: Element): boolean {
  const scroller = element.closest('.cm-scroller');
  if (!scroller) return false;
  const box = element.getBoundingClientRect();
  const area = scroller.getBoundingClientRect();
  return box.height > 0 && box.bottom > area.top && box.top < area.bottom;
}

/** What the tests may know about an element of the view. */
function describe(element: Element): Record<string, unknown> {
  const html = element instanceof HTMLElement ? element : null;
  return {
    shown: onScreen(element),
    tag: element.tagName.toLowerCase(),
    text: element.textContent ?? '',
    classes: [...element.classList],
    data: html ? { ...html.dataset } : {},
    title: html?.title ?? '',
    align: html?.style.textAlign ?? '',
    disabled: element instanceof HTMLButtonElement || element instanceof HTMLInputElement ? element.disabled : false,
    checked: element instanceof HTMLInputElement ? element.checked : false,
    focused: element === document.activeElement,
  };
}

async function waitFor(done: () => boolean): Promise<void> {
  const deadline = Date.now() + WAIT_TIMEOUT_MS;
  while (!done()) {
    if (Date.now() > deadline) throw new Error('Timed out waiting inside the editor view.');
    await new Promise((resolve) => setTimeout(resolve, 30));
  }
}

export async function runProbe(editor: Editor, op: string, arg: unknown): Promise<unknown> {
  const { view } = editor;
  const options = (typeof arg === 'object' && arg !== null ? arg : {}) as Record<string, unknown>;
  const number = (key: string, fallback: number): number =>
    typeof options[key] === 'number' ? (options[key] as number) : fallback;
  switch (op) {
    case 'snapshot':
      return snapshot(editor);
    case 'type': {
      // The same kind of transaction the keyboard produces.
      const text = String(options.text ?? '');
      const at = number('at', view.state.doc.length);
      view.dispatch({ changes: { from: at, insert: text }, selection: { anchor: at + text.length }, userEvent: 'input.type' });
      if (options.flush !== false) editor.flushNow();
      return snapshot(editor);
    }
    case 'replace': {
      const from = number('from', 0);
      const to = number('to', from);
      view.dispatch({ changes: { from, to, insert: String(options.text ?? '') }, userEvent: 'input' });
      if (options.flush !== false) editor.flushNow();
      return snapshot(editor);
    }
    case 'select':
      view.dispatch({ selection: { anchor: number('anchor', 0), head: number('head', number('anchor', 0)) } });
      return snapshot(editor);
    case 'scroll': {
      // Brings a position to the top of the view, as scrolling by hand would.
      const at = number('at', 0);
      view.dispatch({ effects: EditorView.scrollIntoView(at, { y: 'start' }) });
      await waitFor(() => view.coordsAtPos(at) !== null);
      await new Promise((resolve) => setTimeout(resolve, 50));
      return snapshot(editor);
    }
    case 'history':
      editor.requestHistory(options.action === 'redo' ? 'redo' : 'undo');
      return true;
    case 'flush':
      editor.flushNow();
      return true;
    case 'settle':
      // Everything drawn asynchronously has finished: diagrams, videos, formulas and images.
      await waitFor(
        () =>
          view.dom.querySelector(
            '.mv-diagram[data-state="pending"], .mv-video-block[data-state="pending"], .mv-math[data-state="pending"], .mv-math-block[data-state="pending"]',
          ) === null &&
          [...view.dom.querySelectorAll<HTMLImageElement>('img.mv-image')].every((image) => image.complete),
      );
      return snapshot(editor);
    case 'synced':
      await waitFor(() => !editor.sync.pending);
      return snapshot(editor);
    case 'tableCell': {
      const tables = view.state.field(blockField).blocks.filter((block) => block.kind === 'table');
      const table = tables[number('table', 0)];
      const controller = table ? tableControllerAt(view, table.from) : null;
      if (!controller) throw new Error('The table is not drawn.');
      const changed = controller.setCellText(number('row', 0), number('column', 0), String(options.text ?? ''));
      editor.flushNow();
      return changed;
    }
    case 'tableLayout': {
      // How the n-th table that matches is laid out: its width against the box it scrolls in, the
      // widths of its columns, and the words (letters and digits in a row) cut between two lines.
      const table = view.dom.querySelectorAll<HTMLTableElement>(String(options.selector ?? '.mv-table'))[number('index', 0)];
      if (!table) throw new Error('The table is not drawn.');
      const box = table.closest<HTMLElement>('.mv-table-scroll, .mv-html-table-wrap');
      const cut: string[] = [];
      const walker = document.createTreeWalker(table, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        for (const word of (node.nodeValue ?? '').matchAll(/[\p{L}\p{N}]+/gu)) {
          const range = document.createRange();
          range.setStart(node, word.index ?? 0);
          range.setEnd(node, (word.index ?? 0) + word[0].length);
          const lines = new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top)));
          if (lines.size > 1) cut.push(word[0]);
        }
      }
      return {
        box: box?.clientWidth ?? 0,
        width: Math.round(table.getBoundingClientRect().width),
        scrolls: box !== null && box.scrollWidth > box.clientWidth + 1,
        columns: [...(table.rows[0]?.cells ?? [])].map((cell) => Math.round(cell.getBoundingClientRect().width)),
        cut,
      };
    }
    case 'frontMatterCell': {
      const controller = frontMatterControllerAt(view, 0);
      if (!controller) throw new Error('The front matter is not drawn.');
      const changed = controller.setCellText(number('row', 0), number('column', 1), String(options.text ?? ''));
      editor.flushNow();
      return changed;
    }
    case 'query':
      return [...view.dom.querySelectorAll(String(options.selector ?? '*'))].slice(0, 200).map(describe);
    case 'click': {
      // The events of a mouse click, on the n-th element that matches.
      const target = view.dom.querySelectorAll(String(options.selector ?? ''))[number('index', 0)];
      if (!target) throw new Error(`Nothing matches ${String(options.selector)}.`);
      const modifier = options.mod === true;
      const events = Array.isArray(options.events) ? options.events.map(String) : ['mousedown', 'mouseup', 'click'];
      for (const type of events) {
        target.dispatchEvent(
          new MouseEvent(type, { bubbles: true, cancelable: true, composed: true, button: 0, metaKey: modifier && IS_MAC, ctrlKey: modifier && !IS_MAC }),
        );
      }
      return true;
    }
    case 'press': {
      // A key pressed on what has the focus, or on the first element that matches `selector`.
      // With Shift a letter arrives in upper case, which is what tells Shift+Z from Z.
      const named = String(options.key ?? '');
      const key = options.shift === true && named.length === 1 ? named.toUpperCase() : named;
      const target =
        (typeof options.selector === 'string' ? view.dom.querySelector(options.selector) : document.activeElement) ?? view.contentDOM;
      const modifier = options.mod === true;
      const event = new KeyboardEvent('keydown', {
        key,
        // The name of the physical key ("KeyO"), which is what VS Code looks a shortcut up by:
        // given by a test that presses a shortcut of VS Code, not one of the editor.
        code: typeof options.code === 'string' ? options.code : '',
        // The number of the key: given by a test for a key whose character changes with the keys
        // held with it (a bracket with Option or with Shift), which the editor then finds by it.
        keyCode: number('keyCode', KEY_CODES[key] ?? (key.length === 1 ? key.toUpperCase().charCodeAt(0) : 0)),
        bubbles: true,
        cancelable: true,
        composed: true,
        shiftKey: options.shift === true,
        altKey: options.alt === true,
        metaKey: modifier && IS_MAC,
        // Control itself, on every system: the key that asks for suggestions.
        ctrlKey: options.ctrl === true || (modifier && !IS_MAC),
      });
      target.dispatchEvent(event);
      return event.defaultPrevented;
    }
    case 'keyboard': {
      // Characters typed in the document one at a time. They reach the editor the way the keyboard
      // sends them, through the page: that is where a bracket closes itself and where a mark is
      // put around a selection.
      view.focus();
      for (const character of String(options.text ?? '')) {
        if (!document.execCommand('insertText', false, character)) throw new Error('The page did not take what was typed.');
        await new Promise((resolve) => setTimeout(resolve, 30));
      }
      return snapshot(editor);
    }
    case 'clickAt': {
      // A click of the mouse on a position of the document, with the keys held while clicking.
      const at = number('at', 0);
      if (view.coordsAtPos(at) === null) {
        view.dispatch({ effects: EditorView.scrollIntoView(at, { y: 'center' }) });
        await waitFor(() => view.coordsAtPos(at) !== null);
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      const coords = view.coordsAtPos(at);
      if (!coords) throw new Error('The place of the click is not on screen.');
      const x = coords.left;
      const y = (coords.top + coords.bottom) / 2;
      const modifier = options.mod === true;
      const init: MouseEventInit = {
        bubbles: true,
        cancelable: true,
        composed: true,
        button: 0,
        detail: 1,
        clientX: x,
        clientY: y,
        altKey: options.alt === true,
        metaKey: modifier && IS_MAC,
        ctrlKey: modifier && !IS_MAC,
      };
      const target = document.elementFromPoint(x, y) ?? view.contentDOM;
      target.dispatchEvent(new MouseEvent('mousedown', { ...init, buttons: 1 }));
      target.dispatchEvent(new MouseEvent('mouseup', init));
      target.dispatchEvent(new MouseEvent('click', init));
      return snapshot(editor);
    }
    case 'timeTyping': {
      // How long the editor takes over a typed character at a place of the document: the change
      // itself, and the change until the page has drawn it.
      const at = number('at', 0);
      const count = Math.min(number('count', 30), 200);
      view.dispatch({ selection: { anchor: at }, effects: EditorView.scrollIntoView(at, { y: 'center' }) });
      await waitFor(() => view.coordsAtPos(at) !== null);
      await new Promise((resolve) => setTimeout(resolve, 150));
      const change: number[] = [];
      const drawn: number[] = [];
      // Where the time goes is recorded under this name by whoever is listening (the developer
      // tools, or the launcher of the tests asked for profiles); with no one listening, nothing is.
      const profile = typeof options.profile === 'string' ? options.profile : null;
      if (profile !== null) console.profile(profile);
      for (let index = 0; index < count; index++) {
        const start = performance.now();
        view.dispatch({ changes: { from: at + index, insert: 'x' }, selection: { anchor: at + index + 1 }, userEvent: 'input.type' });
        change.push(performance.now() - start);
        await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
        drawn.push(performance.now() - start);
      }
      if (profile !== null) console.profileEnd(profile);
      editor.flushNow();
      return { change, drawn };
    }
    case 'paste': {
      // What a clipboard holds, pasted where the cursor is: the event of a real paste. `data` is
      // the text in each form the clipboard has it; `files` are files with their bytes.
      const transfer = new DataTransfer();
      const data = typeof options.data === 'object' && options.data !== null ? (options.data as Record<string, unknown>) : {};
      for (const [type, value] of Object.entries(data)) transfer.setData(type, String(value));
      for (const item of Array.isArray(options.files) ? (options.files as Record<string, unknown>[]) : []) {
        const bytes = Uint8Array.from(Array.isArray(item.bytes) ? (item.bytes as number[]) : []);
        transfer.items.add(new File([bytes], String(item.name ?? ''), { type: String(item.type ?? '') }));
      }
      const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true, composed: true, clipboardData: transfer });
      view.contentDOM.dispatchEvent(event);
      // True when the paste was taken by the editor, as text or as anything else.
      return event.defaultPrevented;
    }
    case 'input': {
      // Text typed into the element that has the focus (a table cell being edited).
      const target = document.activeElement;
      if (!(target instanceof HTMLElement) || !target.isContentEditable) throw new Error('Nothing editable has the focus.');
      const text = String(options.text ?? '');
      if (!document.execCommand('insertText', false, text)) target.textContent = `${target.textContent ?? ''}${text}`;
      return target.textContent;
    }
    case 'clickLink': {
      // A click with the platform's modifier, which is what opens a link while editing.
      const link = view.dom.querySelectorAll<HTMLElement>('[data-href]')[number('index', 0)];
      if (!link) throw new Error('There is no such link in the view.');
      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: IS_MAC, ctrlKey: !IS_MAC }));
      return link.dataset.href ?? '';
    }
    case 'drop': {
      // What a drag brings, let go over a position of the document: the events of a real drop.
      const transfer = new DataTransfer();
      const data = typeof options.data === 'object' && options.data !== null ? (options.data as Record<string, unknown>) : {};
      for (const [type, value] of Object.entries(data)) transfer.setData(type, String(value));
      for (let index = 0; index < number('files', 0); index++) {
        transfer.items.add(new File(['x'], `outside-${index}.png`, { type: 'image/png' }));
      }
      const at = number('at', view.state.selection.main.head);
      // The place has to be on screen, as it is under the mouse of someone dragging.
      if (view.coordsAtPos(at) === null) {
        view.dispatch({ effects: EditorView.scrollIntoView(at, { y: 'center' }) });
        await waitFor(() => view.coordsAtPos(at) !== null);
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      const coords = view.coordsAtPos(at);
      if (!coords) throw new Error('The place of the drop is not on screen.');
      const init: DragEventInit = {
        bubbles: true,
        cancelable: true,
        composed: true,
        dataTransfer: transfer,
        clientX: coords.left,
        clientY: (coords.top + coords.bottom) / 2,
      };
      const target = document.elementFromPoint(coords.left, (coords.top + coords.bottom) / 2) ?? view.contentDOM;
      // Did the editor take the drag? Asked on the way up from the editor, before the event reaches
      // the window, where VS Code allows every drop so that the page never navigates.
      let taken = false;
      const watch = (event: Event): void => {
        taken = event.defaultPrevented;
      };
      document.addEventListener('dragover', watch);
      target.dispatchEvent(new DragEvent('dragover', init));
      document.removeEventListener('dragover', watch);
      if (taken) target.dispatchEvent(new DragEvent('drop', init));
      return taken;
    }
    case 'drawn':
      // Whether the page is being drawn. A window that is hidden, minimized or on another desktop
      // gets no frames, and VS Code does not give its editors a size: nothing can then be said of
      // where things are on the page.
      return new Promise<boolean>((resolve) => {
        const late = setTimeout(() => resolve(false), 1000);
        requestAnimationFrame(() => {
          clearTimeout(late);
          resolve(view.scrollDOM.clientHeight > 0);
        });
      });
    case 'policy':
      return document.querySelector<HTMLMetaElement>('meta[http-equiv="Content-Security-Policy"]')?.content ?? '';
    case 'weight': {
      // What the page took to load, in milliseconds from the moment it began to: when each of its
      // files was asked for and when it had arrived, when its script had run and when it showed
      // the document.
      const files = (performance.getEntriesByType('resource') as PerformanceResourceTiming[]).map((file) => ({
        name: file.name.slice(file.name.lastIndexOf('/') + 1).split('?')[0],
        asked: Math.round(file.startTime),
        arrived: Math.round(file.responseEnd),
      }));
      return { files, ran: Math.round(RAN_AFTER), shown: Number(document.documentElement.dataset.shownAfter ?? -1) };
    }
    case 'tree': {
      // How the document is read: how many levels its tree has, how much of the document the tree
      // covers, and whether it was read at all (see parseGuard.ts).
      const tree = syntaxTree(view.state);
      return { levels: levelsOf(tree), length: tree.length, read: !unread(tree) };
    }
    case 'context': {
      // What VS Code would be told about a right click on the n-th element that matches. The click
      // itself is not made: it would open the menu of VS Code, which no test can close.
      const target = view.dom.querySelectorAll(String(options.selector ?? ''))[number('index', 0)];
      if (!target) throw new Error(`Nothing matches ${String(options.selector)}.`);
      return editor.contextAt(target);
    }
    case 'copyFormatted': {
      // What "Copy as Formatted Text" puts on the clipboard, read without the clipboard being
      // touched: it belongs to whoever is using the computer. The page is asked what to copy by
      // an event made here, the way the browser asks it, and what it answers is told. Nothing
      // else is tried when that fails: the other way the page has would write the clipboard.
      let taken: DataTransfer | null = null;
      let prevented = false;
      /** What is selected on the page at the moment the browser would copy. */
      let held = '';
      const target: CopyTarget = {
        ...pageTarget(document),
        execCommand: () => {
          held = document.getSelection()?.toString() ?? '';
          const event = new ClipboardEvent('copy', { clipboardData: new DataTransfer(), bubbles: true, cancelable: true });
          view.contentDOM.dispatchEvent(event);
          taken = event.clipboardData;
          prevented = event.defaultPrevented;
          return true;
        },
      };
      const placeOf = (selection: Selection | null): unknown[] => [selection?.anchorNode, selection?.anchorOffset, selection?.focusNode, selection?.focusOffset];
      const before = placeOf(document.getSelection());
      const done = editor.copyFormatted(target, false);
      const after = placeOf(document.getSelection());
      const data = taken as DataTransfer | null;
      // Whether the browser lets this page write the clipboard when asked the other way: only asked.
      const permission = await navigator.permissions
        .query({ name: 'clipboard-write' as PermissionName })
        .then((status) => status.state as string)
        .catch(() => 'unknown');
      return {
        done,
        prevented,
        /** True when something was selected for the browser, which copies only then. */
        held: held !== '',
        /** The selection of the page is, after the copy, the one it was before. */
        restored: after.every((value, index) => value === before[index]),
        types: [...(data?.types ?? [])],
        html: data?.getData('text/html') ?? '',
        text: data?.getData('text/plain') ?? '',
        permission,
        /** Whether the page has the other way to copy at all. */
        other: typeof navigator.clipboard?.write === 'function' && typeof ClipboardItem === 'function',
      };
    }
    case 'zoom': {
      // The diagram shown large, which is over the editor and not inside it: what it shows, after
      // one of its buttons is pressed or a key is given to what has the focus in it. Null when no
      // diagram is shown large.
      const overlay = document.querySelector<HTMLElement>('.mv-zoom');
      if (!overlay) return null;
      if (typeof options.press === 'string') overlay.querySelector<HTMLButtonElement>(`[data-zoom="${options.press}"]`)?.click();
      if (typeof options.key === 'string') {
        const focused = document.activeElement;
        const target = focused && overlay.contains(focused) ? focused : overlay;
        target.dispatchEvent(new KeyboardEvent('keydown', { key: options.key, bubbles: true, cancelable: true, shiftKey: options.shift === true }));
      }
      const open = document.querySelector<HTMLElement>('.mv-zoom');
      if (!open) return null;
      const drawing = open.querySelector('.mv-zoom-drawing');
      const box = drawing?.getBoundingClientRect();
      const frame = open.getBoundingClientRect();
      const active = document.activeElement;
      return {
        role: open.getAttribute('role') ?? '',
        modal: open.getAttribute('aria-modal') ?? '',
        label: open.getAttribute('aria-label') ?? '',
        amount: open.querySelector('.mv-zoom-amount')?.textContent ?? '',
        drawing: drawing?.tagName.toLowerCase() ?? '',
        width: box?.width ?? 0,
        height: box?.height ?? 0,
        /** What has the focus inside it: the name of a button, or the class of anything else. */
        focus: active instanceof HTMLElement && open.contains(active) ? (active.dataset.zoom ?? active.className) : '',
        covers: frame.width >= window.innerWidth - 1 && frame.height >= window.innerHeight - 1,
        buttons: [...open.querySelectorAll<HTMLButtonElement>('.mv-zoom-button')].map((control) => ({
          name: control.dataset.zoom ?? '',
          title: control.title,
          disabled: control.disabled,
        })),
      };
    }
    case 'exportPage':
      // The page "Export to HTML" would hand over, as it is put together now: nothing is saved.
      return editor.exportedPage(String(options.name ?? ''));
    case 'loadPictures': {
      // Pictures written as addresses that hold them, shown as a page shows them: whether each one
      // loads, how large it is and, for a drawing, what it is made of.
      const addresses = Array.isArray(options.addresses) ? options.addresses.map(String) : [];
      const results: Record<string, unknown>[] = [];
      for (const address of addresses) {
        const image = new Image();
        const loaded = await new Promise<boolean>((resolve) => {
          image.onload = () => resolve(true);
          image.onerror = () => resolve(false);
          image.src = address;
        });
        const result: Record<string, unknown> = { loaded, width: image.naturalWidth, height: image.naturalHeight };
        const drawing = /^data:image\/svg\+xml;base64,(.*)$/.exec(address)?.[1];
        if (drawing !== undefined) {
          const text = new TextDecoder().decode(Uint8Array.from(atob(drawing), (char) => char.charCodeAt(0)));
          const parsed = new DOMParser().parseFromString(text, 'image/svg+xml');
          result.wellFormed = parsed.querySelector('parsererror') === null && parsed.documentElement.localName === 'svg';
          result.scripts = parsed.querySelectorAll('script').length;
          result.foreign = parsed.querySelectorAll('foreignObject').length;
          result.handlers = [...parsed.querySelectorAll('*')].filter((element) => [...element.attributes].some((attribute) => /^on/i.test(attribute.name))).length;
          result.texts = [...parsed.querySelectorAll('text')].map((element) => element.textContent?.trim() ?? '').filter((label) => label !== '');
        }
        results.push(result);
      }
      return results;
    }
    case 'fonts':
      // The families of the fonts the page has loaded. The ones of the formulas are written into
      // their style sheet: that they are here says the rules of the page let them in.
      await document.fonts.ready;
      return [...new Set([...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family.replace(/^["']|["']$/g, '')))].sort();
    default:
      throw new Error(`Unknown probe: ${op}`);
  }
}
