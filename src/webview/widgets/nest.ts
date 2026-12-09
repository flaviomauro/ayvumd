// Sets the drawing of a block that is inside lists and quotes where the lines around it are: in by
// the columns of its list item, with the bars of its quotes on the left.
import type { Nest } from '../nest';

/** The deepest quote that is given a bar of its own, as for the lines of text. */
const MAX_QUOTE = 6;

/**
 * What goes into the editor for a drawn block: the drawing itself or, for a nested block, the
 * drawing inside a box that sets it in. The drawing stays the element its widget works with.
 */
export function setIn(drawing: HTMLElement, nest: Nest | undefined): HTMLElement {
  if (!nest) return drawing;
  const box = document.createElement('div');
  box.className = 'mv-nested';
  if (nest.quote > 0) box.classList.add('mv-quote');
  if (nest.alert) box.classList.add('mv-alert', `mv-alert-${nest.alert}`);
  box.style.setProperty('--mv-quote', String(Math.min(nest.quote, MAX_QUOTE)));
  box.style.setProperty('--mv-cols', String(nest.columns));
  box.append(drawing);
  return box;
}

/** The drawing inside what `setIn` returned. */
export function drawingIn(element: HTMLElement): HTMLElement {
  const inner = element.classList.contains('mv-nested') ? element.firstElementChild : null;
  return inner instanceof HTMLElement ? inner : element;
}

/** True when `element`, which `setIn` returned, is set in as `nest` asks. */
export function isSetIn(element: HTMLElement, nest: Nest | undefined): boolean {
  const boxed = element.classList.contains('mv-nested');
  if (!nest) return !boxed;
  return (
    boxed &&
    element.style.getPropertyValue('--mv-quote') === String(Math.min(nest.quote, MAX_QUOTE)) &&
    element.style.getPropertyValue('--mv-cols') === String(nest.columns) &&
    (nest.alert ? element.classList.contains(`mv-alert-${nest.alert}`) : !element.classList.contains('mv-alert'))
  );
}
