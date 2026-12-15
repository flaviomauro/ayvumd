// Draws the diagrams of a document: Mermaid and PlantUML. Both libraries are large, so each is
// loaded only when the first diagram of its kind is needed, and each distinct diagram is drawn
// once and then kept.
import type { MermaidConfig } from 'mermaid';
import { toBase64 } from '../shared/base64';
import { PLANTUML_EXTRA_FILES, plantUmlError, plantUmlFailure, plantUmlPicture, plantUmlSource } from './plantuml';
import { remember } from './recent';

export type DiagramKind = 'mermaid' | 'plantuml';
export type DiagramResult = { ok: true; svg: string } | { ok: false; error: string };
/**
 * How a diagram is drawn: for the page, in the colours of its theme and in its font, or for
 * paper, as a light page shows it whatever the theme is: what leaves the editor (a page that is
 * exported, a picture that is saved) is looked at somewhere else.
 */
export type DiagramLook = 'page' | 'paper';

type Mermaid = (typeof import('mermaid'))['default'];
type PlantUml = typeof import('@plantuml/core');

/** What the engine reads from the page to find the files it loads on demand. */
interface PlantUmlSettings {
  PLANTUML_STDLIB_BASE?: string;
  PLANTUML_STDLIB_LOADER?: (file: string, loaded: () => void, failed: (message?: string) => void) => boolean;
}

const MAX_CACHED = 200;
const MAX_HEIGHTS = 1000;
const MAX_ERROR_LENGTH = 600;
/** A drawing takes a fraction of a second; an engine silent for this long is taken for lost. */
const PLANTUML_TIMEOUT_MS = 20_000;

const cache = new Map<string, DiagramResult>();
const heights = new Map<string, number>();
let mermaid: Promise<Mermaid> | null = null;
let plantUml: Promise<PlantUml> | null = null;
let queue: Promise<unknown> = Promise.resolve();
let counter = 0;
let generation = 0;
let dark = false;

const keyOf = (kind: DiagramKind, code: string, look: DiagramLook = 'page'): string => `${look === 'paper' ? 'paper\n' : ''}${kind}\n${code}`;

function isDark(): boolean {
  const classes = document.body.classList;
  return classes.contains('vscode-dark') || (classes.contains('vscode-high-contrast') && !classes.contains('vscode-high-contrast-light'));
}

function mermaidConfiguration(paper = false): MermaidConfig {
  return {
    startOnLoad: false,
    // Labels are treated as text, click handlers and scripts in diagrams are disabled.
    securityLevel: 'strict',
    theme: dark && !paper ? 'dark' : 'default',
    // On a syntax error nothing is added to the page; the error is reported to the caller.
    suppressErrorRendering: true,
    // On paper, the fonts every system has (the font of the editor may not be where the drawing
    // goes) and labels that are text of the drawing: what shows a picture may know nothing of HTML.
    ...(paper ? { htmlLabels: false } : { fontFamily: getComputedStyle(document.body).fontFamily }),
  };
}

function loadMermaid(): Promise<Mermaid> {
  if (!mermaid) {
    mermaid = import('mermaid').then(
      (module) => {
        module.default.initialize(mermaidConfiguration());
        return module.default;
      },
      (error: unknown) => {
        mermaid = null; // allow another attempt later
        throw error;
      },
    );
  }
  return mermaid;
}

async function drawMermaid(code: string, paper: boolean): Promise<string> {
  const id = `mv-diagram-${++counter}`;
  const library = await loadMermaid();
  try {
    // One drawing is made at a time: the library is told how this one looks, and how the page looks again after it.
    if (paper) library.initialize(mermaidConfiguration(true));
    return (await library.render(id, code)).svg;
  } finally {
    if (paper) library.initialize(mermaidConfiguration());
    // The library measures the drawing in a temporary element; make sure none is left behind.
    document.getElementById(`d${id}`)?.remove();
    document.getElementById(id)?.remove();
  }
}

function loadPlantUml(): Promise<PlantUml> {
  if (!plantUml) {
    // When a diagram uses a theme or an icon, the engine asks for one more file. Those files are
    // next to it, in the folder of the extension; it is told to look there and nowhere else. A
    // request for anything that is not shipped is answered at once, without asking for a file
    // that does not exist.
    const settings = globalThis as PlantUmlSettings;
    settings.PLANTUML_STDLIB_BASE = new URL('./plantuml/', import.meta.url).href;
    settings.PLANTUML_STDLIB_LOADER = (file, _loaded, failed) => {
      if (PLANTUML_EXTRA_FILES.includes(file)) return false; // left to the engine, which loads it from the folder above
      failed(`${file} is not included`);
      return true;
    };
    plantUml = import('@plantuml/core').catch((error: unknown) => {
      plantUml = null; // allow another attempt later
      throw error;
    });
  }
  return plantUml;
}

async function drawPlantUml(code: string, paper: boolean): Promise<string> {
  const engine = await loadPlantUml();
  const { lines, added } = plantUmlSource(code);
  return new Promise<string>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('The PlantUML engine did not answer.')), PLANTUML_TIMEOUT_MS);
    engine.renderToString(
      lines,
      (svg) => {
        clearTimeout(timer);
        const problem = plantUmlError(svg, added);
        if (problem === null) resolve(svg);
        else reject(new Error(problem));
      },
      (message) => {
        clearTimeout(timer);
        reject(new Error(plantUmlFailure(String(message))));
      },
      { dark: dark && !paper },
    );
  });
}

function describe(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message.length > MAX_ERROR_LENGTH ? `${message.slice(0, MAX_ERROR_LENGTH)}…` : message;
}

/** Changes whenever diagrams drawn earlier must be drawn again (the colour theme changed). */
export function themeGeneration(): number {
  return generation;
}

export function cachedDiagram(kind: DiagramKind, code: string): DiagramResult | undefined {
  return cache.get(keyOf(kind, code));
}

export function heightOf(kind: DiagramKind, code: string): number | undefined {
  return heights.get(keyOf(kind, code));
}

export function rememberHeight(kind: DiagramKind, code: string, height: number): void {
  if (height > 0) remember(heights, keyOf(kind, code), height, MAX_HEIGHTS);
}

/** Draws one diagram at a time; identical code is drawn once for each look. */
export function renderDiagram(kind: DiagramKind, code: string, look: DiagramLook = 'page'): Promise<DiagramResult> {
  const key = keyOf(kind, code, look);
  const paper = look === 'paper';
  const hit = cache.get(key);
  if (hit) return Promise.resolve(hit);
  const job = queue.then(async (): Promise<DiagramResult> => {
    const again = cache.get(key);
    if (again) return again;
    const startedAt = generation;
    let result: DiagramResult;
    try {
      result = { ok: true, svg: await (kind === 'mermaid' ? drawMermaid(code, paper) : drawPlantUml(code, paper)) };
    } catch (error) {
      result = { ok: false, error: describe(error) };
    }
    if (startedAt === generation) remember(cache, key, result, MAX_CACHED);
    return result;
  });
  queue = job.catch(() => undefined);
  return job;
}

/** Follows the colour theme of VS Code, which it announces through classes on the body. Returns a stop function. */
export function watchTheme(onChange: () => void, onError?: (message: string) => void): () => void {
  dark = isDark();
  const observer = new MutationObserver(() => {
    const next = isDark();
    if (next === dark) return;
    dark = next;
    generation += 1;
    cache.clear();
    if (mermaid) {
      void mermaid
        .then((library) => library.initialize(mermaidConfiguration()))
        .catch((error: unknown) => onError?.(`Mermaid theme update failed: ${error instanceof Error ? error.message : String(error)}`));
    }
    onChange();
  });
  observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}

const FORBIDDEN_ELEMENTS = new Set([
  'script',
  'iframe',
  'object',
  'embed',
  'link',
  'meta',
  'base',
  'form',
  'style',
  'use',
  'animate',
  'set',
  'animatetransform',
  'animatemotion',
  'mpath',
]);
const URL_ATTRIBUTES = new Set(['href', 'xlink:href', 'src', 'action', 'formaction']);
const SAFE_SVG_URL = /^(?:#|https?:|mailto:)/i;

/**
 * Turns the SVG text into an element. The text is parsed into an inert document (nothing in it
 * runs or loads), stripped of anything executable and only then brought into the page. The page's
 * security policy forbids inline scripts anyway; this is a second line of defence.
 */
export function svgElement(svg: string): Element | null {
  const root = inertSvg(svg);
  return root ? document.importNode(root, true) : null;
}

/** The drawing read into a document of its own, where nothing runs or loads, and stripped of anything executable. */
function inertSvg(svg: string): SVGSVGElement | null {
  const parsed = new DOMParser().parseFromString(svg, 'text/html');
  const root = parsed.body.querySelector('svg');
  if (!root) return null;
  // What a drawing says to whoever reads its text is not part of it, and may not be written again as it is.
  const comments: Node[] = [];
  for (const walker = parsed.createTreeWalker(root, NodeFilter.SHOW_COMMENT); walker.nextNode(); ) comments.push(walker.currentNode);
  for (const comment of comments) comment.parentNode?.removeChild(comment);
  for (const element of [root, ...root.querySelectorAll('*')]) {
    if (FORBIDDEN_ELEMENTS.has(element.localName)) {
      element.remove();
      continue;
    }
    for (const attribute of [...element.attributes]) {
      const name = attribute.name.toLowerCase();
      if (name.startsWith('on')) element.removeAttribute(attribute.name);
      else if (URL_ATTRIBUTES.has(name)) {
        const cleaned = attribute.value.replace(/[\x00-\x20]+/g, '');
        if (!SAFE_SVG_URL.test(cleaned)) element.removeAttribute(attribute.name);
      }
    }
  }
  return root;
}

/** A drawing as a picture that stands by itself: the text of an SVG file, and its size in pixels (0 when it does not say). */
export interface Picture {
  svg: string;
  width: number;
  height: number;
}

/** The size a drawing is made in, in pixels: what its text says. Zero for what it does not say. */
function sizeOf(kind: DiagramKind, svg: string, root: Element): { width: number; height: number } {
  if (kind === 'plantuml') {
    const picture = plantUmlPicture(svg);
    return { width: Math.ceil(picture?.width ?? 0), height: Math.ceil(picture?.height ?? 0) };
  }
  // A Mermaid drawing takes the width of whatever holds it: its size is the one of what it shows.
  const box = (root.getAttribute('viewBox') ?? '').trim().split(/[\s,]+/).map(Number);
  const side = (value: number | undefined): number => (box.length === 4 && value !== undefined && Number.isFinite(value) && value > 0 ? Math.ceil(value) : 0);
  return { width: side(box[2]), height: side(box[3]) };
}

/** The size a drawing is made in (see `sizeOf`); null for text that is no drawing. */
export function diagramSize(kind: DiagramKind, svg: string): { width: number; height: number } | null {
  const root = inertSvg(svg);
  return root ? sizeOf(kind, svg, root) : null;
}

/**
 * The drawing as the text of a picture of its own, to be saved as a file or put into a page as
 * an image. Whatever made it, it is checked as a drawing shown on the page is: a file opened by
 * itself is not an image inside a page, and what a diagram asks for must not run there either.
 * A Mermaid drawing is given the size it is drawn in.
 */
export function standalonePicture(kind: DiagramKind, svg: string): Picture | null {
  const root = inertSvg(svg);
  if (!root) return null;
  const { width, height } = sizeOf(kind, svg, root);
  if (kind === 'mermaid' && width > 0 && height > 0) {
    root.setAttribute('width', String(width));
    root.setAttribute('height', String(height));
    root.removeAttribute('style');
  }
  root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  return { svg: new XMLSerializer().serializeToString(root), width, height };
}

/** A diagram as a picture of its own, drawn for paper: light, with the fonts every system has. Null when it cannot be drawn. */
export async function paperPicture(kind: DiagramKind, code: string): Promise<Picture | null> {
  const result = await renderDiagram(kind, code, 'paper');
  return result.ok ? standalonePicture(kind, result.svg) : null;
}

/** The text of an SVG picture as the address of an image that holds it. */
export function svgAddress(svg: string): string {
  return `data:image/svg+xml;base64,${toBase64(new TextEncoder().encode(svg))}`;
}

/**
 * The element that shows a drawing. A Mermaid drawing, made in strict mode, becomes part of the
 * page so that it follows the fonts of the editor. A PlantUML drawing is shown as a picture:
 * the engine writes what the code of the diagram asks for, links included, and inside a picture
 * none of it is live.
 */
export function drawingOf(kind: DiagramKind, svg: string): Element | null {
  if (kind === 'mermaid') {
    const drawing = svgElement(svg);
    drawing?.classList.add('mv-drawing');
    return drawing;
  }
  const picture = plantUmlPicture(svg);
  if (!picture) return null;
  const image = document.createElement('img');
  image.className = 'mv-drawing';
  image.alt = '';
  image.draggable = false;
  if (picture.width > 0 && picture.height > 0) {
    // Known before the picture is decoded, so the lines below do not jump when it appears.
    image.width = picture.width;
    image.height = picture.height;
  }
  image.src = picture.url;
  return image;
}
