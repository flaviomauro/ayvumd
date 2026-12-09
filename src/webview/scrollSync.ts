// Scrolling kept together with a text editor of the same document shown beside this one: which
// place of the document is at the top of the view, and how the view is brought to a place. A
// place is the number of a line, counted from zero, and after the point how far into that line
// (see `scrollPlace`). A line of the document is often several lines of the screen, and a drawn
// table or diagram, a closed section and a folded heading stand for several lines of the
// document: inside all of them the place is worked out in proportion.
import type { Text } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { characterOf } from '../shared/scrollPlace';

/** What stands on the page for some lines of the document: where it starts, how tall it is and the lines, counted from zero. */
export interface Stretch {
  top: number;
  height: number;
  firstLine: number;
  lastLine: number;
}

/**
 * A view this close, in pixels, to where a line starts is at that line. An editor asked to show a
 * line at the top leaves a few pixels above it, and that is still that line.
 */
export const NEAR = 8;

/** The place of the document that is at a height of the page, in the stretch that holds that height. */
export function placeAt(stretch: Stretch, height: number): number {
  const into = height - stretch.top;
  if (into <= 0 || stretch.height <= 0) return stretch.firstLine;
  if (into >= stretch.height - NEAR) return stretch.lastLine + 1;
  return stretch.firstLine + (into * (stretch.lastLine - stretch.firstLine + 1)) / stretch.height;
}

/** The height of the page a place of the document is at, in the stretch that holds the line of that place. */
export function heightOf(stretch: Stretch, place: number): number {
  const lines = stretch.lastLine - stretch.firstLine + 1;
  return stretch.top + (Math.min(lines, Math.max(0, place - stretch.firstLine)) * stretch.height) / lines;
}

/** Where in the document a place is: the character of its line a text editor at that place starts at. */
export function offsetOfPlace(doc: Text, place: number): number {
  const line = doc.line(Math.min(doc.lines, Math.max(1, Math.floor(place) + 1)));
  return line.from + characterOf(place, line.length);
}

function stretchOf(view: EditorView, block: { from: number; to: number; top: number; height: number }): Stretch {
  const { doc } = view.state;
  return { top: block.top, height: block.height, firstLine: doc.lineAt(block.from).number - 1, lastLine: doc.lineAt(block.to).number - 1 };
}

/** How far down the document, in pixels from its first line, the top edge of the view is. Above that line, less than nothing. */
function topEdge(view: EditorView): number {
  return view.scrollDOM.getBoundingClientRect().top - view.documentTop;
}

/** The place of the document that is at the top of the view. */
export function topPlace(view: EditorView): number {
  const height = Math.max(0, topEdge(view));
  return Math.min(view.state.doc.lines - 1, placeAt(stretchOf(view, view.lineBlockAtHeight(height)), height));
}

/** The last place each view was asked to show: one asked for before the view got to another is given up. */
const asked = new WeakMap<EditorView, number>();

/**
 * Scrolls the view for a place of the document to be at its top, as far as the document goes.
 * The first line is shown with the margin above it. Nothing is selected and the focus stays where
 * it is: the view only follows another one.
 */
export function showAtTop(view: EditorView, place: number): void {
  asked.set(view, place);
  if (!(place > 0)) {
    view.scrollDOM.scrollTop = 0;
    return;
  }
  const { doc } = view.state;
  const block = view.lineBlockAt(offsetOfPlace(doc, place));
  const drawn = doc.lineAt(block.from).number !== doc.lineAt(block.to).number;
  // The editor is asked to show the position, never told how far to scroll: it knows the heights
  // of the lines it has drawn and guesses the others, and it finds the position whatever it guessed.
  // A line of text is shown from the line of the screen that has the character of the place. The
  // few pixels the editor leaves above it are those between the top of a line and its letters.
  view.dispatch({ effects: EditorView.scrollIntoView(drawn ? block.from : offsetOfPlace(doc, place), { y: 'start' }) });
  if (!drawn) return;
  // What stands for several lines is shown from its top. Once it is there, drawn and measured,
  // the view goes as far into it as the place is.
  view.dom.ownerDocument.defaultView?.requestAnimationFrame(() => {
    if (asked.get(view) !== place) return;
    const now = view.lineBlockAt(Math.min(view.state.doc.length, block.from));
    const rest = heightOf(stretchOf(view, now), place) - topEdge(view);
    if (Math.abs(rest) > 1 && rest < now.height) view.scrollDOM.scrollTop += rest;
  });
}
