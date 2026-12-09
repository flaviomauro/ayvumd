// Formulas, drawn: one written in the text ("$…$", "$$…$$") stands in its place, and one on
// lines of its own replaces them while the cursor is elsewhere and sits right below them while
// they are being edited, drawn again as the user types.
import { EditorView, WidgetType } from '@codemirror/view';
import { environment, text } from '../environment';
import { cancelMath, drawMath, mathGeneration, mathHeight, rememberMathHeight } from '../math';
import { leadLength, leadShared, sameNest, type Nest } from '../nest';
import { drawingIn, isSetIn, setIn } from './nest';

/** The height a formula of its own is given until it is measured. */
const DEFAULT_HEIGHT = 48;
/** The marks that may be alone on the first line of a formula of its own: "$$", or the fence of a "math" block. */
const OPENING_ALONE = /^(?:\$\$|`{3,}|~{3,})/;

/** What each element was last asked to show: a measure taken for an earlier formula is dropped. */
const tokens = new WeakMap<HTMLElement, object>();

/** A formula in the text. */
export class MathWidget extends WidgetType {
  private readonly generation = mathGeneration();

  constructor(
    readonly tex: string,
    /** True for "$$…$$", which is set on a line of its own. */
    readonly display: boolean,
    /** True for the drawing shown right after the formula being edited. */
    readonly live = false,
  ) {
    super();
  }

  override eq(other: MathWidget): boolean {
    return other.tex === this.tex && other.display === this.display && other.live === this.live && other.generation === this.generation;
  }

  toDOM(view: EditorView): HTMLElement {
    const formula = document.createElement('span');
    formula.className = `mv-math${this.display ? ' mv-math-display' : ''}${this.live ? ' mv-math-live' : ''}`;
    drawMath(formula, this.tex, this.display, {
      settle: () => view.requestMeasure(),
      report: view.state.facet(environment).report,
    });
    return formula;
  }

  // A click lands in the editor: the cursor goes next to the formula and its text shows up.
  override ignoreEvent(): boolean {
    return false;
  }
}

/** A formula on lines of its own: "$$…$$", or a fenced block of the language "math". */
export class MathBlockWidget extends WidgetType {
  private readonly generation = mathGeneration();

  constructor(
    readonly tex: string,
    /** True for the drawing shown below the lines being edited. */
    readonly live: boolean,
    /** True when the block may not be opened for editing (reading mode, read-only document). */
    readonly locked: boolean,
    /** Where the block stands, when it is inside lists and quotes. */
    readonly nest?: Nest,
  ) {
    super();
  }

  override eq(other: MathBlockWidget): boolean {
    return (
      other.tex === this.tex &&
      other.live === this.live &&
      other.locked === this.locked &&
      other.generation === this.generation &&
      sameNest(other.nest, this.nest)
    );
  }

  override get estimatedHeight(): number {
    return mathHeight(this.tex) ?? DEFAULT_HEIGHT;
  }

  toDOM(view: EditorView): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = this.live ? 'mv-math-block mv-math-block-live' : 'mv-math-block';
    wrap.dataset.locked = String(this.locked);
    if (!this.live && !this.locked) {
      wrap.title = text(view, 'math.edit');
      wrap.addEventListener('mousedown', (event) => {
        if (event.button !== 0) return;
        // The cursor goes to where the formula starts, past what a nested block has before it:
        // the block opens for editing.
        event.preventDefault();
        if (view.state.readOnly) return;
        const { doc } = view.state;
        const first = doc.lineAt(view.posAtDOM(wrap));
        const lead = leadLength(first.text);
        const marks = OPENING_ALONE.exec(first.text.slice(lead));
        const below = first.number < doc.lines ? doc.line(first.number + 1) : null;
        // On the line below the marks when they are alone on theirs, right after them otherwise.
        const alone = marks !== null && (marks[0] !== '$$' || first.text.slice(lead).trim() === '$$');
        const anchor = alone && below ? below.from + leadShared(first.text, below.text) : first.from + lead + 2;
        view.dispatch({ selection: { anchor: Math.min(anchor, doc.length) } });
        view.focus();
      });
    }
    this.draw(view, wrap);
    return setIn(wrap, this.nest);
  }

  /** Reuses the element while typing, so that the lines below do not jump at every letter. */
  override updateDOM(dom: HTMLElement, view: EditorView): boolean {
    const wrap = drawingIn(dom);
    if (
      !isSetIn(dom, this.nest) ||
      !wrap.classList.contains('mv-math-block') ||
      wrap.classList.contains('mv-math-block-live') !== this.live ||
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

  private draw(view: EditorView, wrap: HTMLElement): void {
    const { tex } = this;
    const token = {};
    tokens.set(wrap, token);
    const settle = (): void => {
      view.requestMeasure();
      requestAnimationFrame(() => {
        if (!wrap.isConnected || tokens.get(wrap) !== token) return;
        rememberMathHeight(tex, wrap.getBoundingClientRect().height);
        view.requestMeasure();
      });
    };
    if (tex === '') {
      cancelMath(wrap);
      const note = document.createElement('div');
      note.className = 'mv-math-message';
      note.textContent = text(view, 'math.empty');
      wrap.dataset.state = 'empty';
      wrap.classList.remove('mv-math-raw');
      wrap.replaceChildren(note);
    } else {
      drawMath(wrap, tex, true, { settle, report: view.state.facet(environment).report });
    }
    settle();
  }
}
