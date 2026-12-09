// Having a text editor of VS Code start at a place of its document.
//
// Asked to show a line "at the top", that editor keeps some rows of the screen above the line:
// the room of its sticky headings (`editor.stickyScroll`), or the lines it keeps around the
// cursor. It can be asked for nothing else, and it does not tell how it wraps its lines. So it
// is asked to show what is that many rows below the place, by a guess of how wide its rows are,
// and where it then starts tells how good the guess was: between where it starts and what it
// was asked for there are as many rows as it keeps above, whatever is written in them.
//
// A line is taken to fill one row after another with `width` characters. Rows that break between
// words hold a little less and not all the same: what is asked for is the middle of a row, which
// is still in that row when the rows are a little wider or narrower than they were taken to be.
// No dependency on VS Code.

/** A place in a text: a line, counted from zero, and a character of it. */
export interface TextPlace {
  line: number;
  character: number;
}

/** The lines of a text: how many there are and how long each one is. */
export interface TextLines {
  count: number;
  length(line: number): number;
}

/** Rows narrower than this are not guessed. */
export const MIN_WIDTH = 8;
/** Rows wider than this are no rows: the editor does not wrap its lines. */
export const MAX_WIDTH = 1000;
/** How wide the rows of an editor that wraps its lines are taken to be before it showed anything. */
export const FIRST_WIDTH = 80;
/** How many times an editor is asked before it is left where it is. */
export const MAX_ASKS = 4;

/** How many rows a line takes from one of its characters to its end. An empty line takes one. */
function rowsLeft(length: number, character: number, width: number): number {
  return Math.max(1, Math.ceil((length - character) / width));
}

function same(a: TextPlace, b: TextPlace): boolean {
  return a.line === b.line && a.character === b.character;
}

function before(a: TextPlace, b: TextPlace): boolean {
  return a.line < b.line || (a.line === b.line && a.character < b.character);
}

/**
 * How many rows an editor keeps above what it is asked to show at the top: as many as it is set
 * to keep, and no more than half of the rows it shows.
 */
export function rowsKept(set: number, shown: number): number {
  const kept = Math.floor(Math.min(set, shown / 2));
  return Number.isFinite(kept) && kept > 0 ? kept : 0;
}

/** The place that is `rows` rows of the screen below `from`: as far into its row as `from` is into its own. At most the end of the last line. */
export function rowsBelow(lines: TextLines, from: TextPlace, rows: number, width: number): TextPlace {
  let line = Math.min(Math.max(0, from.line), lines.count - 1);
  let character = Math.min(Math.max(0, from.character), lines.length(line));
  let left = Math.max(0, Math.floor(rows));
  while (left > 0) {
    const inLine = rowsLeft(lines.length(line), character, width);
    if (left < inLine) return { line, character: character + left * width };
    if (line + 1 >= lines.count) return { line, character: lines.length(line) };
    left -= inLine;
    line += 1;
    character = 0;
  }
  return { line, character };
}

/**
 * How many rows of the screen `to` is below `from`: what `rowsBelow` is given to get from one to
 * the other. Nothing when it is not below. The end of a line is in the last row of that line,
 * also when the line fills its rows to the last character.
 */
export function rowsBetween(lines: TextLines, from: TextPlace, to: TextPlace, width: number): number {
  if (!before(from, to)) return 0;
  const into = (start: number): number => Math.min(Math.floor((to.character - start) / width), rowsLeft(lines.length(to.line), start, width) - 1);
  if (from.line === to.line) return into(from.character);
  let rows = rowsLeft(lines.length(from.line), from.character, width);
  for (let line = from.line + 1; line < to.line; line++) rows += rowsLeft(lines.length(line), 0, width);
  return rows + into(0);
}

/**
 * What an editor is asked to show for it to start at `wanted`: the middle of the row that is
 * `kept` rows below the one `wanted` is in.
 */
export function placeToShow(lines: TextLines, wanted: TextPlace, kept: number, width: number): TextPlace {
  const place = rowsBelow(lines, wanted, kept, width);
  if (kept <= 0 || !Number.isFinite(width)) return place;
  const start = Math.floor(place.character / width) * width;
  const end = Math.min(start + width, lines.length(place.line));
  return { line: place.line, character: Math.floor((start + end) / 2) };
}

/**
 * How wide the rows of an editor are, by what it did: asked to show `asked` it starts at `top`,
 * and it keeps `kept` rows above what it shows. Of the widths that tell what was seen, the one
 * nearest to the width the rows were taken to have, which stays when no width tells it: lines
 * that are folded, the end of the document. Infinite for an editor that does not wrap its lines.
 */
export function widthSeen(lines: TextLines, top: TextPlace, asked: TextPlace, kept: number, taken: number): number {
  let width = taken;
  // An editor that starts inside a line wraps its lines, into rows no wider than what is before that start.
  if (top.character > 0 && width > top.character) width = top.character <= MAX_WIDTH ? Math.max(MIN_WIDTH, top.character) : FIRST_WIDTH;
  // Rows only get fewer as they get wider.
  const rows = (rowWidth: number): number => rowsBetween(lines, top, asked, rowWidth);
  const made = rows(width);
  if (made === kept) return width;
  // The longest stretch of one line between the two: rows wider than it are all the same.
  let longest = top.line === asked.line ? asked.character - top.character : Math.max(lines.length(top.line) - top.character, asked.character);
  for (let line = top.line + 1; line < asked.line; line++) longest = Math.max(longest, lines.length(line));
  let narrow = MIN_WIDTH;
  // No wider than one more than the widest row there can be, which is as good as no rows at
  // all: whatever the lines and the places are, the search below comes to an end.
  let wide = Math.min(MAX_WIDTH + 1, Math.max(MIN_WIDTH, longest + 1));
  if (made > kept) {
    // They are wider than that: the narrowest that make no more rows than there are.
    if (rows(Number.POSITIVE_INFINITY) > kept) return width;
    while (narrow < wide) {
      const middle = Math.floor((narrow + wide) / 2);
      if (rows(middle) <= kept) wide = middle;
      else narrow = middle + 1;
    }
  } else {
    // They are narrower: the widest that make no fewer rows than there are.
    if (rows(MIN_WIDTH) < kept) return width;
    while (narrow < wide) {
      const middle = Math.ceil((narrow + wide) / 2);
      if (rows(middle) >= kept) narrow = middle;
      else wide = middle - 1;
    }
  }
  return narrow > MAX_WIDTH ? Number.POSITIVE_INFINITY : narrow;
}

/** An editor that is being had to start at a place. */
export interface Asking {
  /** The place it is to start at. */
  wanted: TextPlace;
  /** What it was last asked to show. */
  asked: TextPlace;
  /** How many rows it keeps above what it is asked to show. */
  kept: number;
  /** How wide its rows are taken to be. */
  width: number;
  /** How many times it was asked for this place. */
  asks: number;
  /** Where it started when it was asked the time before, once it was asked more than once. */
  started?: TextPlace;
}

/** What an editor is first asked to show for it to start at `wanted`. */
export function firstAsk(lines: TextLines, wanted: TextPlace, kept: number, width: number): Asking {
  return { wanted, asked: placeToShow(lines, wanted, kept, width), kept, width, asks: 1 };
}

/**
 * True when an editor that starts at `top` starts where `wanted` is: at the start of its line
 * when that is the place, and otherwise within a row of it. How far into a paragraph a place
 * is, between two editors that wrap it differently, is not known more closely than that.
 */
export function startsAt(top: TextPlace, wanted: TextPlace, width: number): boolean {
  if (top.line !== wanted.line) return false;
  return wanted.character === 0 ? top.character === 0 : Math.abs(wanted.character - top.character) <= width;
}

/**
 * What an editor is asked next, now that it starts at `top`, and what is now known of how wide
 * its rows are. Nothing more is asked (`again` is null) when it starts at the place, when it
 * was asked often enough, and when where it starts tells nothing that would have it asked for
 * something else.
 */
export function nextAsk(lines: TextLines, asking: Asking, top: TextPlace): { again: Asking | null; width: number } {
  if (asking.kept <= 0) return { again: null, width: asking.width };
  const width = widthSeen(lines, top, asking.asked, asking.kept, asking.width);
  if (asking.asks >= MAX_ASKS || startsAt(top, asking.wanted, width)) return { again: null, width };
  // An editor that did not move when it was asked for something else has that in the row it
  // showed before, however wide its rows were taken to be: what is asked next is counted from it.
  const still = asking.started !== undefined && same(asking.started, top) && before(top, asking.wanted);
  const asked = still
    ? rowsBelow(lines, asking.asked, rowsBetween(lines, top, asking.wanted, width), width)
    : placeToShow(lines, asking.wanted, asking.kept, width);
  if (same(asked, asking.asked)) return { again: null, width };
  return { again: { ...asking, asked, width, asks: asking.asks + 1, started: top }, width };
}
