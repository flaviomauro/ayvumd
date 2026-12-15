// A diagram, Mermaid or PlantUML. It replaces the fenced block while the cursor is elsewhere and
// sits right below the code while the block is being edited, redrawn as the user types.
import { EditorView, WidgetType } from '@codemirror/view';
import {
  cachedDiagram,
  drawingOf,
  heightOf,
  rememberHeight,
  renderDiagram,
  themeGeneration,
  type DiagramKind,
  type DiagramResult,
} from '../diagrams';
import { text } from '../environment';
import { leadShared, sameNest, type Nest } from '../nest';
import { icon, ICONS } from './diagramZoom';
import { drawingIn, isSetIn, setIn } from './nest';

const LIVE_DELAY_MS = 250;
const DEFAULT_HEIGHT = 160;
const DRAWING = ':scope > .mv-drawing';

/**
 * The buttons shown over a drawn diagram while the pointer is on it: one shows it large, the
 * other saves it as a picture. They only say what was asked; the editor, which knows the
 * document, answers the click (see `Editor.onDiagramTool`).
 */
function tools(view: EditorView): HTMLElement {
  const bar = document.createElement('div');
  bar.className = 'mv-diagram-tools';
  for (const [action, label, outline] of [
    ['enlarge', text(view, 'diagram.enlarge'), ICONS.enlarge],
    ['save', text(view, 'diagram.save'), ICONS.save],
  ] as const) {
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'mv-diagram-tool';
    control.dataset.diagramAction = action;
    control.title = label;
    control.setAttribute('aria-label', label);
    // The press is the button's: the code of the diagram is not opened and the cursor stays where it is.
    control.addEventListener('mousedown', (event) => {
      event.preventDefault();
      event.stopPropagation();
    });
    control.append(icon(outline));
    bar.append(control);
  }
  return bar;
}

/** Pending redraw of each element, and a token that tells a late result it is no longer wanted. */
const timers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
const tokens = new WeakMap<HTMLElement, object>();

export class DiagramWidget extends WidgetType {
  private readonly generation = themeGeneration();

  constructor(
    readonly kind: DiagramKind,
    readonly code: string,
    /** True for the preview shown below the code being edited. */
    readonly live: boolean,
    /** True when the block may not be opened for editing (reading mode, read-only document). */
    readonly locked: boolean,
    /** Where the block stands, when it is inside lists and quotes. */
    readonly nest?: Nest,
  ) {
    super();
  }

  override eq(other: DiagramWidget): boolean {
    return (
      other.kind === this.kind &&
      other.code === this.code &&
      other.live === this.live &&
      other.locked === this.locked &&
      other.generation === this.generation &&
      sameNest(other.nest, this.nest)
    );
  }

  override get estimatedHeight(): number {
    return heightOf(this.kind, this.code) ?? DEFAULT_HEIGHT;
  }

  toDOM(view: EditorView): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = `mv-diagram mv-${this.kind}${this.live ? ' mv-diagram-live' : ''}`;
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', text(view, 'diagram.label'));
    wrap.dataset.kind = this.kind;
    wrap.dataset.locked = String(this.locked);
    if (!this.live && !this.locked) {
      wrap.title = text(view, 'diagram.edit');
      wrap.addEventListener('mousedown', (event) => {
        // Put the cursor on the first line of the code, past what a nested block has before it:
        // the block opens for editing.
        event.preventDefault();
        if (view.state.readOnly) return;
        const { doc } = view.state;
        const fence = doc.lineAt(view.posAtDOM(wrap));
        const code = fence.number < doc.lines ? doc.line(fence.number + 1) : null;
        view.dispatch({ selection: { anchor: code ? code.from + leadShared(fence.text, code.text) : doc.length } });
        view.focus();
      });
    }
    this.draw(view, wrap);
    return setIn(wrap, this.nest);
  }

  /** Reuses the element while typing, so the previous drawing stays until the next one is ready. */
  override updateDOM(dom: HTMLElement, view: EditorView): boolean {
    const wrap = drawingIn(dom);
    if (
      !isSetIn(dom, this.nest) ||
      wrap.dataset.kind !== this.kind ||
      wrap.classList.contains('mv-diagram-live') !== this.live ||
      wrap.dataset.locked !== String(this.locked)
    ) {
      return false;
    }
    this.draw(view, wrap);
    return true;
  }

  override ignoreEvent(): boolean {
    return true;
  }

  override destroy(dom: HTMLElement): void {
    const wrap = drawingIn(dom);
    clearTimeout(timers.get(wrap));
    tokens.delete(wrap);
  }

  private draw(view: EditorView, wrap: HTMLElement): void {
    clearTimeout(timers.get(wrap));
    const token = {};
    tokens.set(wrap, token);
    const { kind, code } = this;

    const note = (message: string): HTMLElement => {
      const element = document.createElement('div');
      element.className = 'mv-diagram-message';
      element.textContent = message;
      return element;
    };
    const settle = (): void => {
      view.requestMeasure();
      requestAnimationFrame(() => {
        if (!wrap.isConnected || tokens.get(wrap) !== token) return;
        rememberHeight(kind, code, wrap.getBoundingClientRect().height);
        view.requestMeasure();
      });
    };
    const show = (result: DiagramResult): void => {
      if (tokens.get(wrap) !== token) return;
      const drawing = result.ok ? drawingOf(kind, result.svg) : null;
      wrap.dataset.state = drawing ? 'ready' : 'error';
      if (drawing) {
        const label = text(view, 'diagram.label');
        if (drawing instanceof HTMLImageElement) {
          drawing.alt = label;
        } else {
          drawing.setAttribute('role', 'img');
          drawing.setAttribute('aria-label', label);
        }
        wrap.classList.remove('mv-diagram-error');
        wrap.replaceChildren(drawing, tools(view));
        // A picture takes its place once decoded; the height is measured again then.
        if (drawing instanceof HTMLImageElement && !drawing.complete) drawing.addEventListener('load', settle, { once: true });
      } else {
        // While editing, the last drawing that worked stays above the error.
        const previous = this.live ? wrap.querySelector(DRAWING) : null;
        const detail = result.ok ? '' : `\n${result.error}`;
        wrap.classList.add('mv-diagram-error');
        wrap.replaceChildren(...(previous ? [previous] : []), note(`${text(view, 'diagram.error')}${detail}`));
      }
      settle();
    };

    if (code.trim() === '') {
      wrap.dataset.state = 'empty';
      wrap.classList.remove('mv-diagram-error');
      wrap.replaceChildren(note(text(view, 'diagram.empty')));
      settle();
      return;
    }
    const ready = cachedDiagram(kind, code);
    if (ready) {
      show(ready);
      return;
    }
    wrap.dataset.state = 'pending';
    if (!wrap.querySelector(DRAWING)) wrap.replaceChildren(note(text(view, 'diagram.rendering')));
    timers.set(
      wrap,
      setTimeout(() => void renderDiagram(kind, code).then(show), this.live ? LIVE_DELAY_MS : 0),
    );
  }
}
