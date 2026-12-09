// How the marks of a paragraph are paired: an asterisk that opens emphasis with the one that
// closes it, and so for the other marks that come in pairs.
//
// The Markdown parser does it in a time that grows with the square of the number of marks when
// they nest (each closing mark walks back over all that the pairs before it left behind) and when
// thousands of closing marks have nothing to close (each walks back over all the others). A
// paragraph with twenty thousand such marks took more than a second, every time it was read.
//
// What is here pairs the same marks into the same nodes in a time that grows with their number.
// The parser has no place to put another way of pairing, so this one takes the place of its own
// (`InlineContext.resolveMarkers`) on the class itself, for every reader of Markdown in the
// program. The tests read thousands of texts with one and with the other and compare the trees.
import { Element, InlineContext, parser } from '@lezer/markdown';

/** How a kind of mark is paired: the node a pair of them becomes, and the node each of the two is. */
interface MarkKind {
  resolve?: string;
  mark?: string;
}

/** A mark, as the parser keeps it among the parts of a paragraph. */
interface Mark {
  type: MarkKind;
  from: number;
  to: number;
  /** `OPEN` when it may open, `CLOSE` when it may close, both for both. */
  side: number;
  /** How long it was when it was read: the rule of three goes by this, not by what is left of it. */
  size: number;
}

/** The paragraph being read, as far as pairing needs it. */
interface Reading {
  /** Nodes, marks, and what is neither. */
  parts: readonly unknown[];
  elt(type: string, from: number, to: number, children?: readonly Element[]): Element;
}

type Pairing = (this: Reading, from: number) => Element[];

const OPEN = 1;
const CLOSE = 2;

function isMark(part: unknown): part is Mark {
  return typeof part === 'object' && part !== null && !(part instanceof Element) && typeof (part as Mark).side === 'number' && typeof (part as Mark).type === 'object';
}

/**
 * The marks of emphasis (asterisks and underscores), which the parser tells from all others by
 * being them: only they are shortened by a pair, and only they follow the rule of three.
 */
let emphasis: ReadonlySet<MarkKind> = new Set();

/**
 * The marks of one kind that may still open, as places in the list of what is left: for emphasis
 * in six rows, by whether the mark may also close and by its length, which is what the rule of
 * three asks about; in one row for the others. In each row the nearest is the last.
 */
type Openers = number[][];

function rowOf(mark: Mark): number {
  return emphasis.has(mark.type) ? (mark.side & CLOSE ? 3 : 0) + (mark.size % 3) : 0;
}

/**
 * The nearest mark that `close` may close, as a place in the list, or -1. Two marks of emphasis
 * do not pair when one of them may both open and close and their lengths add up to a multiple
 * of three, unless both are multiples of three (the rule of three of CommonMark).
 */
function nearestOpener(openers: Openers | undefined, close: Mark): number {
  if (!openers) return -1;
  if (!emphasis.has(close.type)) return openers[0]!.at(-1) ?? -1;
  let nearest = -1;
  for (let row = 0; row < openers.length; row++) {
    const last = openers[row]!.at(-1);
    if (last === undefined || last < nearest) continue;
    const third = row % 3;
    if ((close.side & OPEN || row >= 3) && (third + close.size) % 3 === 0 && (third !== 0 || close.size % 3 !== 0)) continue;
    nearest = last;
  }
  return nearest;
}

/**
 * The nodes the parts of a paragraph become, from the part `from` on, once its marks are paired:
 * what `InlineContext.resolveMarkers` of the parser gives. The parts themselves are left as they
 * are: whoever asks for this lets go of them right after.
 */
export const pairMarks: Pairing = function (from) {
  const { parts } = this;
  /** What is left of the parts read so far: nodes, and marks that may still open. */
  const left: (Element | Mark)[] = [];
  const openers = new Map<MarkKind, Openers>();

  const keep = (mark: Mark): void => {
    let rows = openers.get(mark.type);
    if (!rows) {
      rows = emphasis.has(mark.type) ? [[], [], [], [], [], []] : [[]];
      openers.set(mark.type, rows);
    }
    rows[rowOf(mark)]!.push(left.length);
    left.push(mark);
  };

  /** Makes a node of the mark at `at`, of `close` and of what is between them. Gives what is left of `close`. */
  const pair = (at: number, close: Mark): Mark | null => {
    const open = left[at] as Mark;
    let type = close.type.resolve!;
    let start = open.from;
    let end = close.to;
    const shortens = emphasis.has(close.type);
    if (shortens) {
      // One character of each makes emphasis, two make strong emphasis; the rest stays a mark.
      const size = Math.min(2, open.to - open.from, close.to - close.from);
      start = open.to - size;
      end = close.from + size;
      type = size === 1 ? 'Emphasis' : 'StrongEmphasis';
    }
    const content: Element[] = [];
    if (open.type.mark) content.push(this.elt(open.type.mark, start, open.to));
    // The nodes between the two go inside the pair. A mark between them pairs with nothing now.
    for (let index = at + 1; index < left.length; index++) {
      const inner = left[index]!;
      if (inner instanceof Element) content.push(inner);
    }
    if (close.type.mark) content.push(this.elt(close.type.mark, close.from, end));
    left.length = at;
    for (const rows of openers.values()) {
      for (const row of rows) while (row.length > 0 && row.at(-1)! >= at) row.pop();
    }
    if (shortens && open.from !== start) keep({ type: open.type, from: open.from, to: start, side: open.side, size: open.size });
    left.push(this.elt(type, start, end, content));
    return shortens && close.to !== end ? { type: close.type, from: end, to: close.to, side: close.side, size: close.size } : null;
  };

  for (let index = from; index < parts.length; index++) {
    const part = parts[index];
    if (part instanceof Element) {
      left.push(part);
      continue;
    }
    // A mark of a kind that does not pair, such as the bracket of a link, is nothing here.
    if (!isMark(part) || !part.type.resolve) continue;
    let mark: Mark | null = part;
    // A long closing mark closes more than once: what a pair leaves of it closes the next.
    while (mark && mark.side & CLOSE) {
      const at = nearestOpener(openers.get(mark.type), mark);
      if (at < 0) break;
      mark = pair(at, mark);
    }
    // With nothing to close, it may still open. A mark that can only close is of no more use.
    if (mark && mark.side & OPEN) keep(mark);
  }
  return left.filter((part): part is Element => part instanceof Element);
};

/** The parser's own way of pairing, once this one took its place: the tests compare the two. */
export let pairingOfParser: Pairing | null = null;

/**
 * Has every reader of Markdown in the program pair its marks with `pairMarks`. False, with
 * nothing changed, where the parser is not made as this expects.
 */
export function pairMarksInLinearTime(): boolean {
  const reader = InlineContext.prototype as unknown as { resolveMarkers?: Pairing };
  if (reader.resolveMarkers === pairMarks) return true;
  const own = reader.resolveMarkers;
  if (typeof own !== 'function') return false;
  // The two kinds of mark of emphasis are found by reading a text that has one pair of each.
  const kinds = new Set<MarkKind>();
  reader.resolveMarkers = function (from) {
    for (const part of this.parts) if (isMark(part)) kinds.add(part.type);
    return own.call(this, from);
  };
  try {
    parser.parseInline('*a* _a_', 0);
  } catch {
    kinds.clear();
  } finally {
    reader.resolveMarkers = own;
  }
  if (kinds.size !== 2 || ![...kinds].every((kind) => kind.resolve === 'Emphasis' && typeof kind.mark === 'string')) return false;
  emphasis = kinds;
  pairingOfParser = own;
  reader.resolveMarkers = pairMarks;
  return true;
}
