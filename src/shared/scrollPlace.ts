// The place of a document two editors of it scroll to together: the number of a line, counted
// from zero, and after the point how far into that line. A text editor that wraps its lines can
// start in the middle of one, and so can the visual editor: a line number alone would leave the
// other still while a long paragraph goes by, and then make it jump.

/** True for what may be a place: a number that is not less than nothing. Which line it means is for the document to say. */
export function isPlace(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= Number.MAX_SAFE_INTEGER;
}

/** The place a text editor is at when the first thing it shows is this character of a line of this length. */
export function placeOf(line: number, character: number, length: number): number {
  return line + Math.min(Math.max(0, character), length) / (length + 1);
}

/** The line a place is in, in a document of this many lines: the last one for a place beyond it. */
export function lineOf(place: number, lines: number): number {
  return Math.max(0, Math.min(lines - 1, Math.floor(place)));
}

/** The character of its line a place is at, when the line is this long. */
export function characterOf(place: number, length: number): number {
  const into = place - Math.floor(place);
  // What a division left of a whole number is not one character less.
  return Math.min(length, Math.floor(into * (length + 1) + 1e-6));
}
