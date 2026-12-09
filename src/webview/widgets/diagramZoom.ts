// A diagram shown large, over the editor: it can be made larger and smaller and moved about,
// with the mouse or from the keyboard, and closed with Esc. Nothing of the document changes.

/** How much one step makes the drawing larger or smaller, and how far it goes each way. */
const STEP = 1.25;
export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 8;
/** How far one event of the wheel counts for: a mouse says more in one notch, and is taken for this much. */
const WHEEL_NOTCH = 50;
/** The room left around a drawing that is shown whole, in pixels. */
const MARGIN = 24;

/** `zoom` kept within what the view goes to. */
export function clampZoom(zoom: number): number {
  return Number.isFinite(zoom) ? Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom)) : 1;
}

/**
 * The zoom at which a drawing of this size is seen whole in a room of this size, with a margin
 * around it. A drawing with no size, or a room with none, is shown as it is.
 */
export function fitZoom(width: number, height: number, roomWidth: number, roomHeight: number): number {
  if (!(width > 0) || !(height > 0)) return 1;
  const across = (roomWidth - 2 * MARGIN) / width;
  const down = (roomHeight - 2 * MARGIN) / height;
  const zoom = Math.min(across, down);
  return zoom > 0 ? clampZoom(zoom) : 1;
}

/**
 * The zoom after the wheel turned by `delta` with Ctrl or Cmd held: a notch of a mouse wheel is a
 * step about as large as a button's, and the many small turns of two fingers pinching add up to
 * as much.
 */
export function wheelZoom(zoom: number, delta: number): number {
  if (!Number.isFinite(delta)) return clampZoom(zoom);
  const turn = Math.max(-WHEEL_NOTCH, Math.min(WHEEL_NOTCH, delta));
  return clampZoom(zoom * Math.exp(-turn / (WHEEL_NOTCH / Math.log(STEP))));
}

/** The next zoom, one step up or down. */
export function stepZoom(zoom: number, direction: 1 | -1): number {
  return clampZoom(direction > 0 ? zoom * STEP : zoom / STEP);
}

export interface ZoomTexts {
  label: string;
  zoomIn: string;
  zoomOut: string;
  fit: string;
  save: string;
  close: string;
}

export interface ZoomOptions {
  /** The element that shows the drawing: it is put in the view, and sized by it. */
  drawing: Element;
  /** The size the drawing is made in. */
  width: number;
  height: number;
  texts: ZoomTexts;
  /** Called when the button that saves the drawing is pressed. */
  onSave(): void;
  /** Called once, when the view is closed by whatever means. */
  onClose(): void;
}

export interface DiagramZoom {
  readonly element: HTMLElement;
  /** How large the drawing is shown: 1 is the size it is made in. */
  readonly zoom: number;
  close(): void;
}

const SVG = 'http://www.w3.org/2000/svg';

/** A small picture for a button, drawn from one outline in the colour of the text around it. */
export function icon(outline: string): SVGSVGElement {
  const picture = document.createElementNS(SVG, 'svg');
  picture.setAttribute('viewBox', '0 0 16 16');
  picture.setAttribute('width', '16');
  picture.setAttribute('height', '16');
  picture.setAttribute('aria-hidden', 'true');
  picture.setAttribute('focusable', 'false');
  const path = document.createElementNS(SVG, 'path');
  path.setAttribute('d', outline);
  path.setAttribute('fill', 'currentColor');
  picture.append(path);
  return picture;
}

/** The outlines of the pictures on the buttons of a diagram. */
export const ICONS = {
  enlarge: 'M2 2h5v1.5H4.56l2.72 2.72-1.06 1.06L3.5 4.56V7H2V2zm12 12H9v-1.5h2.44l-2.72-2.72 1.06-1.06 2.72 2.72V9H14v5z',
  save: 'M7.25 2h1.5v6.19l2.22-2.22 1.06 1.06L8 11.06 3.97 7.03l1.06-1.06 2.22 2.22V2zM3 12.5h10V14H3v-1.5z',
  zoomIn: 'M7.25 3h1.5v4.25H13v1.5H8.75V13h-1.5V8.75H3v-1.5h4.25V3z',
  zoomOut: 'M3 7.25h10v1.5H3v-1.5z',
  fit: 'M2 2h4.5v1.5h-3v3H2V2zm7.5 0H14v4.5h-1.5v-3h-3V2zM2 9.5h1.5v3h3V14H2V9.5zm10.5 0H14V14H9.5v-1.5h3v-3z',
  close: 'M3.72 2.66 8 6.94l4.28-4.28 1.06 1.06L9.06 8l4.28 4.28-1.06 1.06L8 9.06l-4.28 4.28-1.06-1.06L6.94 8 2.66 3.72l1.06-1.06z',
} as const;

function button(name: string, title: string, outline: string, onPress: () => void): HTMLButtonElement {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = 'mv-zoom-button';
  element.dataset.zoom = name;
  element.title = title;
  element.setAttribute('aria-label', title);
  element.append(icon(outline));
  element.addEventListener('click', onPress);
  return element;
}

/** Shows `drawing` large inside `parent`, over everything else in it, until it is closed. */
export function openDiagramZoom(parent: HTMLElement, options: ZoomOptions): DiagramZoom {
  const { drawing, width, height, texts } = options;
  const element = document.createElement('div');
  element.className = 'mv-zoom';
  element.setAttribute('role', 'dialog');
  element.setAttribute('aria-modal', 'true');
  element.setAttribute('aria-label', texts.label);

  const stage = document.createElement('div');
  stage.className = 'mv-zoom-stage';
  // Reached with Tab, so that the arrows and the page keys move the drawing about.
  stage.tabIndex = 0;
  const sheet = document.createElement('div');
  sheet.className = 'mv-zoom-sheet';
  drawing.classList.add('mv-zoom-drawing');
  sheet.append(drawing);
  stage.append(sheet);

  const amount = document.createElement('span');
  amount.className = 'mv-zoom-amount';
  amount.setAttribute('aria-live', 'polite');

  let zoom = 1;
  let closed = false;
  const known = width > 0 && height > 0;
  const show = (next: number, around?: { x: number; y: number }): void => {
    const before = zoom;
    zoom = clampZoom(next);
    // What is under the pointer, or in the middle, stays where it is.
    const box = stage.getBoundingClientRect();
    const x = around ? around.x - box.left : stage.clientWidth / 2;
    const y = around ? around.y - box.top : stage.clientHeight / 2;
    const left = (stage.scrollLeft + x) / before;
    const top = (stage.scrollTop + y) / before;
    if (known) {
      const sized = drawing as HTMLElement | SVGElement;
      sized.style.width = `${Math.round(width * zoom)}px`;
      sized.style.height = `${Math.round(height * zoom)}px`;
      sized.style.maxWidth = 'none';
    }
    amount.textContent = `${Math.round(zoom * 100)}%`;
    stage.scrollLeft = left * zoom - x;
    stage.scrollTop = top * zoom - y;
  };
  // The room is the whole stage, not what its scroll bars leave of it at the moment: a drawing
  // shown larger brings them up, they take room of their own, and shown whole it brings up none.
  // Measured without them, "whole" would be smaller after the drawing was made larger than before.
  const fit = (): void => show(known ? fitZoom(width, height, stage.offsetWidth, stage.offsetHeight) : 1);
  const close = (): void => {
    if (closed) return;
    closed = true;
    element.remove();
    options.onClose();
  };

  const tools = document.createElement('div');
  tools.className = 'mv-zoom-tools';
  tools.setAttribute('role', 'toolbar');
  tools.setAttribute('aria-label', texts.label);
  const buttons = [
    button('out', texts.zoomOut, ICONS.zoomOut, () => show(stepZoom(zoom, -1))),
    button('in', texts.zoomIn, ICONS.zoomIn, () => show(stepZoom(zoom, 1))),
    button('fit', texts.fit, ICONS.fit, fit),
    button('save', texts.save, ICONS.save, () => options.onSave()),
    button('close', texts.close, ICONS.close, close),
  ];
  // A drawing with no size cannot be made larger or smaller: it is shown as it is.
  for (const control of buttons.slice(0, 3)) control.disabled = !known;
  tools.append(buttons[0]!, amount, ...buttons.slice(1));
  element.append(tools, stage);

  element.addEventListener('keydown', (event) => {
    // The keys are the view's while it is open: none reaches the editor under it.
    event.stopPropagation();
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Tab') {
      // The focus goes round inside the view.
      const stops = [...buttons.filter((control) => !control.disabled), stage];
      const at = stops.indexOf(document.activeElement as HTMLButtonElement);
      const next = stops[(at + (event.shiftKey ? -1 : 1) + stops.length) % stops.length]!;
      event.preventDefault();
      next.focus();
    } else if (!event.ctrlKey && !event.metaKey && !event.altKey && known) {
      if (event.key === '+' || event.key === '=') show(stepZoom(zoom, 1));
      else if (event.key === '-' || event.key === '_') show(stepZoom(zoom, -1));
      else if (event.key === '0') fit();
      else return;
      event.preventDefault();
    }
  });
  for (const type of ['keyup', 'keypress', 'mousedown', 'click', 'contextmenu', 'paste', 'copy', 'cut', 'drop', 'dragover'] as const) {
    element.addEventListener(type, (event) => event.stopPropagation());
  }
  // With Ctrl or Cmd, and when two fingers pinch, the wheel makes the drawing larger and smaller; alone, it moves it.
  stage.addEventListener(
    'wheel',
    (event) => {
      if ((!event.ctrlKey && !event.metaKey) || !known) return;
      event.preventDefault();
      show(wheelZoom(zoom, event.deltaY), { x: event.clientX, y: event.clientY });
    },
    { passive: false },
  );
  // Held, the drawing is carried by the pointer.
  let held: { x: number; y: number; left: number; top: number } | null = null;
  stage.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    held = { x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop };
    stage.setPointerCapture(event.pointerId);
    stage.classList.add('mv-zoom-held');
  });
  stage.addEventListener('pointermove', (event) => {
    if (!held) return;
    stage.scrollLeft = held.left - (event.clientX - held.x);
    stage.scrollTop = held.top - (event.clientY - held.y);
  });
  const release = (): void => {
    held = null;
    stage.classList.remove('mv-zoom-held');
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);

  parent.append(element);
  fit();
  stage.focus();
  return {
    element,
    get zoom() {
      return zoom;
    },
    close,
  };
}
