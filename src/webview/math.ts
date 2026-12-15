// Draws formulas with the KaTeX library. The library is large and comes with a style sheet and
// fonts, so all of it is one file that is asked for when the first formula is drawn; until it is
// here a formula shows as the text it is written in. Each distinct formula is drawn once and
// then copied.
import type { KatexOptions } from 'katex';
import { remember } from './recent';

type Library = typeof import('math-library');

/** A formula longer than this stays as text: nobody writes one by hand, and drawing it would hold the page. */
export const MAX_TEX_LENGTH = 10_000;
/** The largest size a formula may ask for, in ems: "\rule{500em}{500em}" is cut down to it. */
const MAX_SIZE = 50;
const MAX_CACHED = 400;
const MAX_HEIGHTS = 1000;
/**
 * The colour the library gives a command it does not know, which it then writes as it was typed.
 * One that nobody writes, so that it is told from a colour a formula asks for: what has it is
 * given the colour the theme has for mistakes instead (`UNKNOWN_AS_SET` is how a page spells it).
 */
const UNKNOWN_COLOR = '#cc0001';
const UNKNOWN_AS_SET = 'rgb(204, 0, 1)';
export const UNKNOWN_CLASS = 'mv-math-unknown';

/** How a formula is shown: drawn, as its text for now, as its text for good, or with what is wrong in it. */
export type MathState = 'ready' | 'pending' | 'raw' | 'error';

/** How long after a load that failed the library is asked for again. */
const RETRY_AFTER_MS = 30_000;

let library: Library | null = null;
let loading: Promise<Library | null> | null = null;
let failedAt = 0;
let failureReported = false;
let macros: Readonly<Record<string, string>> = {};
let macrosWritten = '{}';
let generation = 0;
const drawn = new Map<string, HTMLElement>();
const heights = new Map<string, number>();
/** What each element was last asked to show: a later request for the same element takes its place. */
const requests = new WeakMap<HTMLElement, object>();

/** Changes whenever formulas drawn earlier must be drawn again (the macros of the settings changed). */
export function mathGeneration(): number {
  return generation;
}

/**
 * The macros of the settings, by name. True when they are not the ones in use: what was drawn
 * with the others has to be drawn again.
 */
export function setMathMacros(next: Readonly<Record<string, string>>): boolean {
  const written = JSON.stringify(next);
  if (written === macrosWritten) return false;
  macros = next;
  macrosWritten = written;
  generation += 1;
  drawn.clear();
  return true;
}

export function mathHeight(tex: string): number | undefined {
  return heights.get(tex);
}

export function rememberMathHeight(tex: string, height: number): void {
  if (height > 0) remember(heights, tex, height, MAX_HEIGHTS);
}

function options(display: boolean): KatexOptions {
  return {
    displayMode: display,
    // A mistake is shown in place: the text of the formula, with what is wrong in a tooltip.
    throwOnError: false,
    errorColor: UNKNOWN_COLOR,
    // A copy: what a formula defines, it defines for itself.
    macros: { ...macros },
    // Nothing that reaches outside the formula: no links, no pictures, no classes or styles.
    trust: false,
    strict: 'ignore',
    maxSize: MAX_SIZE,
    output: 'htmlAndMathml',
  };
}

/**
 * A command the library does not know is written as typed, in a colour of the library's own.
 * Here it gets a class in place of that colour: the theme says what a mistake looks like.
 */
export function markUnknown(holder: ParentNode): void {
  for (const element of holder.querySelectorAll<HTMLElement>('[style]')) {
    if (element.style.color !== UNKNOWN_AS_SET) continue;
    element.style.color = '';
    element.classList.add(UNKNOWN_CLASS);
  }
}

/** The drawing of a formula, in an element that only holds it. */
function drawingOf(lib: Library, tex: string, display: boolean): HTMLElement {
  const key = `${display ? 'D' : 'I'}${tex}`;
  let holder = drawn.get(key);
  if (!holder) {
    holder = document.createElement('span');
    try {
      lib.render(tex, holder, options(display));
      markUnknown(holder);
    } catch (error) {
      // Not a mistake in the formula, which the library shows by itself: something it could not handle.
      const failed = document.createElement('span');
      failed.className = 'katex-error';
      failed.title = error instanceof Error ? error.message : String(error);
      failed.textContent = tex;
      holder.replaceChildren(failed);
    }
    remember(drawn, key, holder, MAX_CACHED);
  }
  return holder;
}

/**
 * The library, once it is here; null when it could not be loaded. A load that failed is not
 * tried again for a while: every formula on the screen would otherwise ask for the file anew.
 */
function load(): Promise<Library | null> {
  if (loading) return loading;
  if (failedAt > 0 && Date.now() - failedAt < RETRY_AFTER_MS) return Promise.resolve(null);
  failureReported = false;
  loading = import('math-library').then(
    (module) => {
      const style = document.createElement('style');
      style.dataset.mv = 'math';
      style.textContent = module.styles;
      document.head.append(style);
      library = module;
      return module;
    },
    () => {
      loading = null;
      failedAt = Date.now();
      return null;
    },
  );
  return loading;
}

function showText(target: HTMLElement, tex: string, state: MathState): void {
  target.dataset.state = state;
  target.classList.add('mv-math-raw');
  target.textContent = tex;
}

function showDrawing(target: HTMLElement, lib: Library, tex: string, display: boolean): void {
  const copy = drawingOf(lib, tex, display).cloneNode(true) as HTMLElement;
  target.dataset.state = copy.querySelector(`.katex-error, .${UNKNOWN_CLASS}`) ? 'error' : 'ready';
  target.classList.remove('mv-math-raw');
  target.replaceChildren(...copy.childNodes);
}

/** `target` shows something else from now on: a formula still on its way to it is dropped. */
export function cancelMath(target: HTMLElement): void {
  requests.delete(target);
}

export interface MathDrawing {
  /** Called when what is shown changed after the call returned: its size may have changed too. */
  settle?: () => void;
  /** Told when the library that draws cannot be loaded: once for each attempt, however many formulas wait for it. */
  report?: (message: string) => void;
}

/**
 * Shows a formula in `target`, in place of what it holds: drawn at once when the library is
 * here, and otherwise as its text until the library arrives.
 */
export function drawMath(target: HTMLElement, tex: string, display: boolean, { settle, report }: MathDrawing = {}): void {
  const request = {};
  requests.set(target, request);
  if (tex.length > MAX_TEX_LENGTH) {
    showText(target, tex, 'raw');
    return;
  }
  if (library) {
    showDrawing(target, library, tex, display);
    return;
  }
  showText(target, tex, 'pending');
  void load()
    .then((lib) => {
      if (requests.get(target) !== request) return;
      if (lib) {
        showDrawing(target, lib, tex, display);
      } else {
        target.dataset.state = 'raw';
        if (!failureReported) report?.('The library that draws formulas could not be loaded.');
        failureReported = true;
      }
      settle?.();
    })
    .catch(() => {
      if (requests.get(target) !== request) return;
      target.dataset.state = 'raw';
      if (!failureReported) report?.('The library that draws formulas could not be loaded.');
      failureReported = true;
      settle?.();
    });
}

/**
 * A formula as the library draws it, as text: what a page that is exported holds. It is drawn
 * there as it is here, by the style sheet of the library, which goes into the page with it (see
 * `mathStyles`). Null when the formula has a mistake, is too long, or the library is not here.
 */
export async function mathMarkup(tex: string, display: boolean): Promise<string | null> {
  if (tex.length > MAX_TEX_LENGTH) return null;
  const lib = library ?? (await load());
  if (!lib) return null;
  const holder = document.createElement('span');
  try {
    // A formula with a mistake is exported as it is written, not as half a drawing.
    lib.render(tex, holder, { ...options(display), throwOnError: true });
  } catch {
    return null;
  }
  return plainDrawing(holder) ? holder.innerHTML : null;
}

/** The style sheet the drawings of formulas need, with its fonts written into it. Empty when the library is not here. */
export async function mathStyles(): Promise<string> {
  const lib = library ?? (await load());
  return lib?.styles ?? '';
}

const MATHML = 'http://www.w3.org/1998/Math/MathML';
/** What the library draws a formula with, besides the marks of MathML it writes for who cannot see the drawing. */
const DRAWING_ELEMENTS = new Set(['span', 'svg', 'path', 'line']);

/**
 * True when the drawing of a formula is only that. The library is told to write nothing that
 * acts or leads anywhere; what would is taken out here all the same, and a drawing made of
 * anything else is not used, since this goes into a page that other people open.
 */
function plainDrawing(holder: Element): boolean {
  for (const element of holder.querySelectorAll('*')) {
    if (element.namespaceURI !== MATHML && !DRAWING_ELEMENTS.has(element.localName)) return false;
    for (const attribute of [...element.attributes]) {
      if (/^(?:on|(?:xlink:)?href$|src$)/i.test(attribute.name)) element.removeAttribute(attribute.name);
    }
  }
  return true;
}
