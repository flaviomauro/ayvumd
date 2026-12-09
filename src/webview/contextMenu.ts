// What VS Code is told about the place of a right click.
//
// The menu of the page is VS Code's own: cut, copy and paste, and what the manifest of the
// extension adds to it. What the manifest adds depends on where the click was, and the page says
// that at the moment of the click, in the attribute VS Code reads on its way up from the element
// clicked: whether the document is being edited, whether formulas are read in it, whether the
// click was on the text or on a drawn block, and the address of the link under it.
import { CONTEXT_DIAGRAM, CONTEXT_LINK, CONTEXT_MATH, CONTEXT_MODE, MAX_LINK_LENGTH, type EditorMode } from '../shared/protocol';

/** Where a click landed: on the text of the document, on a drawn block, or outside the document. */
export type ClickedSection = 'text' | 'block' | 'other';

/** The name VS Code has, by convention, for the part of a page a click was on. */
const SECTION = 'webviewSection';

/** Just enough of an element to say where it is. */
export interface Clicked {
  closest(selector: string): unknown;
}

/**
 * What the menu is told about a click on `target`. A block is whatever the document holds that
 * is not a line of text: a table, the front matter, a diagram, a formula, a video, a block of
 * HTML. What is offered for the text is not offered there, where it would act somewhere else.
 * `math` says whether formulas are read in the document: said either way, because VS Code may
 * still hold what the extension said of another editor. `diagram` is the number of the line a
 * drawn diagram starts on, when the click was on one.
 */
export function clickContext(target: Clicked | null, mode: EditorMode, math: boolean, diagram?: number): Record<string, string | boolean> {
  const context: Record<string, string | boolean> = { [CONTEXT_MODE]: mode, [CONTEXT_MATH]: math, [SECTION]: sectionOf(target) };
  if (diagram !== undefined && Number.isSafeInteger(diagram) && diagram > 0) context[CONTEXT_DIAGRAM] = String(diagram);
  const link = target?.closest('.mv-link[data-href]') as { dataset?: { href?: unknown } } | null | undefined;
  const href = link?.dataset?.href;
  if (typeof href === 'string' && href !== '' && href.length <= MAX_LINK_LENGTH) context[CONTEXT_LINK] = href;
  return context;
}

function sectionOf(target: Clicked | null): ClickedSection {
  if (!target || !target.closest('.cm-scroller')) return 'other';
  const content = target.closest('.cm-content');
  // The margins around the text, and the empty room below it, are the text's.
  if (!content || content === target || target.closest('.cm-line')) return 'text';
  return 'block';
}
