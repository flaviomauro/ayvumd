// No parser may take the editor down, whatever the document holds.
//
// Text nested thousands of levels deep (parentheses inside parentheses in a block of code,
// brackets in the YAML of a front matter, tags of HTML that are never closed, emphasis inside
// emphasis in a paragraph) gives a tree as deep, and both what builds such a tree and what walks
// it level by level afterwards, as the colours of code do, can run out of stack. How soon depends
// on how much stack the program that runs the page has. With one megabyte, the tree of JavaScript
// nested 3,000 levels deep is not built, and the error, thrown while the editor reads its
// document, would leave it unable to open that document at all; a tree of 4,000 levels is built
// but not coloured, and that error takes the colours of code away until the editor is opened
// again. The Markdown parser, which calls itself twice for each level of emphasis inside
// emphasis, does not read a paragraph nested some 2,300 levels deep when that is the first thing
// the program reads, and reads deeper ones once it has read much.
//
// So the parsers go through the guards of this file. One whose parser fails, or gives a tree that
// is too deep, is read as text with no structure: a block of code then has no colours, a front
// matter is shown as it is written, and a whole document is shown as plain text. Everything else
// goes on as usual.
//
// Blocks of Markdown inside blocks (a quote in a quote, a list in a list) never get that far: the
// Markdown itself stops them much sooner (see nesting.ts).
import { NodeProp, NodeType, Parser, Tree, TreeBuffer, type Input, type PartialParse, type TreeFragment } from '@lezer/common';

/**
 * The deepest the tree of a block of code, or of a front matter, may be. The parsers themselves
 * stop a little under 3,000 levels, which a small stack does not hold. A long chain of operators
 * or of calls, which is real code, stays near 1,150 levels however long it is.
 */
export const MAX_CODE_DEPTH = 1500;

/**
 * The most levels the tree of a whole document may have, the code and the front matter in it
 * counted. What colours code calls itself once for each level, and with a stack of one megabyte
 * it gets through a little under 4,000 of them: this is half of that. It is also more than a
 * block of code as deep as it may be, inside blocks as deep as they may be.
 */
export const MAX_DOCUMENT_DEPTH = 2000;

/** What is read with no structure: a tree with nothing in it, of the length of what it stands for. */
function plain(length: number): Tree {
  return new Tree(NodeType.none, [], [], Math.max(0, length));
}

/** True for what a guard gave in the place of a tree: the text was read with no structure. */
export function unread(tree: Tree): boolean {
  return tree.type === NodeType.none;
}

/**
 * Whether a tree is nested deeper than `limit`, the trees mounted in it counted. It is walked
 * with a cursor and a list of what is left to walk, never by a function that calls itself.
 */
export function deeperThan(tree: Tree, limit: number): boolean {
  const pending: { tree: Tree; depth: number }[] = [{ tree, depth: 0 }];
  for (let next = pending.pop(); next; next = pending.pop()) {
    let { depth } = next;
    if (depth > limit) return true;
    const cursor = next.tree.cursor();
    walk: for (;;) {
      // A tree mounted over parts of a node is not entered by a cursor; what colours code enters it.
      const mounted = cursor.tree?.prop(NodeProp.mounted);
      if (mounted?.overlay) pending.push({ tree: mounted.tree, depth: depth + 1 });
      if (cursor.firstChild()) {
        depth += 1;
        if (depth > limit) return true;
        continue;
      }
      while (!cursor.nextSibling()) {
        if (!cursor.parent()) break walk;
        depth -= 1;
      }
    }
  }
  return false;
}

/**
 * The levels of what a buffer holds. A buffer keeps small nodes in a row of numbers, four for
 * each: the last of the four is where, in the row, what the node holds ends.
 */
function bufferLevels(buffer: TreeBuffer): number {
  const nodes = buffer.buffer;
  /** Where the nodes the one at hand is inside of end, the outer one first. */
  const ends: number[] = [];
  let most = 0;
  for (let index = 0; index < nodes.length; index += 4) {
    while (ends.length > 0 && ends[ends.length - 1]! <= index) ends.pop();
    ends.push(nodes[index + 3]!);
    if (ends.length > most) most = ends.length;
  }
  return most;
}

/**
 * The levels of the trees looked at before. A tree is never changed once it is built, and a
 * change to a document builds only the trees of what changed: the others are the same objects.
 *
 * Only nodes that have a name are kept here, and the tree that was asked about. The ones with no
 * name, which only keep a long row of nodes balanced, are nearly all made anew at every change of
 * a long document (some 1,500 at each key, in one of 20,000 lines), so they were kept and hardly
 * ever asked for again; and what keeping them costs, to make room for them and to clear them
 * away, was most of the time this count took at a key, in pauses of several milliseconds.
 */
const measured = new WeakMap<Tree, number>();

/**
 * The nodes of the last count whose levels were known when they were met, in the order they were
 * met, with the levels of each. A long document changes little from one count to the next: nearly
 * every node of a count is one of the count before, in the same order. Finding a node at its
 * place in this row is one comparison; finding it in `measured`, among the fifty thousand nodes
 * of a document of a hundred thousand lines, cost four milliseconds at every key.
 */
let lastMet: readonly Tree[] = [];
let lastLevels: readonly number[] = [];

/** How many places further on a node is looked for, when it is not the next one of the row. */
const LOOK_AHEAD = 8;

/** A tree being measured. */
interface Open {
  tree: Tree;
  /** Which of what it holds is looked at next; after the last one comes what is mounted in it. */
  next: number;
  /** The most levels found under it so far. */
  under: number;
}

/**
 * How many levels of nodes a tree has, itself counted, as what walks it finds them: a node with
 * no name (the ones that only keep a long row of nodes balanced) is not a level, and a tree
 * mounted in a node is under that node.
 *
 * Unlike `deeperThan`, this does not walk a tree it has seen: it can be asked at every change of
 * a long document, and looks only at what the change built. Like it, it never calls itself.
 */
export function levelsOf(tree: Tree): number {
  const known = measured.get(tree);
  if (known !== undefined) return known;
  const met: Tree[] = [];
  const metLevels: number[] = [];
  /** Where in the row of the last count the node met next is expected. */
  let expected = 0;
  /** The levels of a tree that was measured before, undefined for one that was not. */
  const levelsKnown = (child: Tree): number | undefined => {
    let levels: number | undefined;
    if (lastMet[expected] === child) {
      levels = lastLevels[expected];
      expected += 1;
    } else {
      levels = measured.get(child);
      if (levels === undefined) return undefined;
      // Known, and not where the row has it: a few nodes before it are gone, or the row is of another document.
      for (let ahead = 1; ahead <= LOOK_AHEAD; ahead++) {
        if (lastMet[expected + ahead] !== child) continue;
        expected += ahead + 1;
        break;
      }
    }
    met.push(child);
    metLevels.push(levels!);
    return levels;
  };
  const open: Open[] = [{ tree, next: 0, under: 0 }];
  for (;;) {
    const top = open[open.length - 1]!;
    const { children } = top.tree;
    let entered = false;
    while (!entered && top.next <= children.length) {
      const child = top.next < children.length ? children[top.next] : top.tree.prop(NodeProp.mounted)?.tree;
      top.next += 1;
      if (!child) continue;
      const levels = child instanceof TreeBuffer ? bufferLevels(child) : levelsKnown(child);
      if (levels === undefined) {
        open.push({ tree: child as Tree, next: 0, under: 0 });
        entered = true;
      } else if (levels > top.under) {
        top.under = levels;
      }
    }
    if (entered) continue;
    const levels = top.under + (top.tree.type.isAnonymous ? 0 : 1);
    open.pop();
    const parent = open[open.length - 1];
    if (!parent || !top.tree.type.isAnonymous) measured.set(top.tree, levels);
    if (!parent) {
      lastMet = met;
      lastLevels = metLevels;
      return levels;
    }
    if (levels > parent.under) parent.under = levels;
  }
}

type Range = { from: number; to: number };
type TooDeep = (tree: Tree) => boolean;

/** A parse that ends with a tree whatever happens: the one of the parser it guards, or one with nothing in it. */
class GuardedParse implements PartialParse {
  private failed: boolean;

  constructor(
    private readonly parse: PartialParse | null,
    private readonly from: number,
    private readonly to: number,
    private readonly tooDeep: TooDeep | null,
  ) {
    this.failed = parse === null;
  }

  advance(): Tree | null {
    if (!this.parse || this.failed) return plain(this.to - this.from);
    let tree: Tree | null;
    try {
      tree = this.parse.advance();
    } catch {
      // Most likely the stack ran out. Whatever it was, it is the fault of this text read by this
      // parser, and nothing the editor can do about it: the text is read with no structure.
      this.failed = true;
      return plain(this.to - this.from);
    }
    return tree && this.tooDeep?.(tree) ? plain(tree.length) : tree;
  }

  get parsedPos(): number {
    return this.parse && !this.failed ? this.parse.parsedPos : this.to;
  }

  get stoppedAt(): number | null {
    return this.parse ? this.parse.stoppedAt : null;
  }

  stopAt(pos: number): void {
    this.parse?.stopAt(pos);
  }
}

class GuardedParser extends Parser {
  constructor(
    private readonly inner: Parser,
    private readonly tooDeep: TooDeep | null,
  ) {
    super();
  }

  createParse(input: Input, fragments: readonly TreeFragment[], ranges: readonly Range[]): PartialParse {
    const from = ranges[0]?.from ?? 0;
    const to = ranges[ranges.length - 1]?.to ?? input.length;
    let parse: PartialParse | null;
    try {
      parse = this.inner.startParse(input, fragments, ranges);
    } catch {
      parse = null; // as a failure of the parse itself: see `advance`
    }
    return new GuardedParse(parse, from, to, this.tooDeep);
  }
}

// One guard of a kind for each parser, always the same: a tree that was read is used again, when
// its text did not change, only by the parser that read it.
const codeGuards = new WeakMap<Parser, Parser>();
const documentGuards = new WeakMap<Parser, Parser>();
const unfailingGuards = new WeakMap<Parser, Parser>();

function guardOf(parser: Parser, tooDeep: TooDeep | null, known: WeakMap<Parser, Parser>): Parser {
  if (parser instanceof GuardedParser) return parser;
  let guard = known.get(parser);
  if (!guard) {
    guard = new GuardedParser(parser, tooDeep);
    known.set(parser, guard);
  }
  return guard;
}

const codeTooDeep: TooDeep = (tree) => deeperThan(tree, MAX_CODE_DEPTH);
const documentTooDeep: TooDeep = (tree) => levelsOf(tree) > MAX_DOCUMENT_DEPTH;

/**
 * The parser of a language of code, or of YAML, as the editor runs it: what makes it fail, and
 * what it gives a tree deeper than MAX_CODE_DEPTH for, is read with no structure.
 */
export function guarded(parser: Parser): Parser {
  return guardOf(parser, codeTooDeep, codeGuards);
}

/**
 * The parser of the document of an editor: a document that makes it fail, or that it gives a tree
 * of more than MAX_DOCUMENT_DEPTH levels for, is read with no structure and shown as plain text.
 * It is run at every change, so the levels are counted by `levelsOf`.
 */
export function bounded(parser: Parser): Parser {
  return guardOf(parser, documentTooDeep, documentGuards);
}

/**
 * The parser of a text that is read once, for what does not follow its tree level by level (what
 * is exported or copied, the headings of a file): one that makes it fail is read with no
 * structure.
 */
export function unfailing(parser: Parser): Parser {
  return guardOf(parser, null, unfailingGuards);
}
