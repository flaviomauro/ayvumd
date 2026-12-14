// Live preview of the constructs that take whole lines: the front matter, tables, diagrams
// (Mermaid, PlantUML), formulas on lines of their own, videos, HTML written on lines of its own
// and the sections of HTML that open and close ("<details>").
//
// Replacing whole lines changes the height of the document, so these decorations come from a
// state field (the editor needs them before it decides what is visible). To stay cheap on large
// documents the field only walks the top-level blocks and what lists and quotes hold, reads again
// only the lines a change reached (see `scanBlocks`), and on a mere cursor movement rebuilds
// nothing unless a block opens or closes.

import { syntaxTree } from '@codemirror/language';
import { MapMode, StateField, type ChangeDesc, type EditorState, type Line, type Range, type Text, type Transaction } from '@codemirror/state';
import { Decoration, EditorView, type DecorationSet } from '@codemirror/view';
import { NodeProp, Tree, type TreeBuffer } from '@lezer/common';
import { texOf } from '../../shared/math';
import { mathMode, readingMode } from '../environment';
import { parseFrontMatter } from '../frontMatter';
import { readBlock, type Piece } from '../htmlSubset';
import { isLead, placeOf, withoutLead, type Nest } from '../nest';
import { lineReader } from '../lineReader';
import { looksLikeVideo, parseVideo } from '../video';
import { DiagramWidget } from '../widgets/diagram';
import { FrontMatterWidget } from '../widgets/frontMatter';
import { HtmlWidget, SectionWidget } from '../widgets/html';
import { MathBlockWidget } from '../widgets/math';
import { TableWidget } from '../widgets/table';
import { VideoWidget } from '../widgets/video';
import { alertOf } from './alerts';
import { editBlockSource, refreshBlocks, showPosition, toggleSection } from './effects';
import { footnoteField, NO_FOOTNOTES, type Footnotes } from './footnotes';
import { NO_REFERENCES, referenceField, type References } from './references';

export interface Block {
  /** `math` is a formula on lines of its own; `details` is the start of a section that opens and closes, `detailsEnd` the line that ends it. */
  kind: 'frontmatter' | 'table' | 'mermaid' | 'plantuml' | 'math' | 'video' | 'html' | 'details' | 'detailsEnd';
  /** Start of the first line and end of the last line of the block. */
  from: number;
  to: number;
  /** Source of the front matter or of the table, code of the diagram, TeX of the formula, or HTML of the video or of the block. */
  text: string;
  /** The start of a section: true when it says the section starts open. */
  open?: boolean;
  /** The start of a section: where the line that ends the section ends. */
  end?: number;
  /** A block inside lists and quotes: where it stands there. Its text is then without the leads of its lines, but for a table. */
  nest?: Nest;
}

/** A piece of a block of HTML, placed from the start of the block as the document has it. */
type PlacedPiece = Piece & {
  /** Of a nested block: the text of the piece without the leads of its lines. */
  text?: string;
};

/** Lines that are not shown: what a closed section holds, with the line that ends it. */
interface Fold {
  from: number;
  to: number;
}

export interface BlockState {
  blocks: readonly Block[];
  /** What the document was read as, for the next change to be read from. */
  scan: Scan;
  decorations: DecorationSet;
  /** Ranges the cursor skips: the front matter, each table and what a closed section hides, together with the line breaks around them. */
  atomic: DecorationSet;
  /** A position inside the front matter or the table being edited as text, or -1. */
  sourceAt: number;
  /** The sections opened or closed here, by where they start: true for open. Any other is as its text says. */
  chosen: ReadonlyMap<number, boolean>;
  /** What the closed sections hide, in order; a section inside a closed one is hidden with it. */
  folded: readonly Fold[];
  /** What the decorations were built for; when it does not change they are kept. */
  signature: string;
}

const atomicMark = Decoration.mark({});
/** Whole lines taken out of sight, with nothing in their place. */
const hiddenLines = Decoration.replace({ block: true });
const NONE_CHOSEN: ReadonlyMap<number, boolean> = new Map();

/**
 * What a fenced block is drawn as, going by the word after its opening fence: a kind of diagram
 * or, where formulas are drawn, the formula a block of the language "math" holds.
 */
function drawnAs(info: string, math: boolean): 'mermaid' | 'plantuml' | 'math' | null {
  const word = /^([a-z]+)(?:\s|$|\{)/i.exec(info.trim())?.[1]?.toLowerCase();
  if (word === 'mermaid') return 'mermaid';
  if (word === 'plantuml' || word === 'puml') return 'plantuml';
  return math && word === 'math' ? 'math' : null;
}

/** True for the blocks that are edited field by field, and shown as text only on request. */
function hasFields(block: Block): boolean {
  return block.kind === 'frontmatter' || block.kind === 'table';
}

/** A block that is drawn whole, in place of its lines or below them. */
type Drawing = Block & { kind: 'mermaid' | 'plantuml' | 'math' | 'video' | 'html' };

/** True for the start of a section that has its end. */
function isSection(block: Block): block is Block & { end: number } {
  return block.kind === 'details' && block.end !== undefined;
}

/** True when a section is open: as it was left here or, untouched, as its text says. */
export function sectionOpen(chosen: ReadonlyMap<number, boolean>, block: Block): boolean {
  return chosen.get(block.from) ?? block.open === true;
}

/** The place of what is in no list item and in no quote. */
const TOP_LEVEL = -1;

/**
 * Where the start or the end of a section is: the list item or the quote it is in, by where that
 * one starts, or TOP_LEVEL. It is kept apart from the blocks, which are shown and compared as
 * they are.
 */
const scopes = new WeakMap<Block, number>();

/**
 * The blocks as they are drawn: of the starts and the ends of sections, the ones that go
 * together, each start told where its section ends. A start without an end, or an end without a
 * start, is left as text. The two go together only when they are in the same place: both at the
 * top level, or both in the same list item or quote. What was found is not changed, since the
 * next change is read from it: a start that has its end is given as a copy.
 */
function pairSections(found: readonly Block[]): readonly Block[] {
  /** The starts that wait for their end, by where they are; each by its index among what was found. */
  const open = new Map<number, number[]>();
  /** Where the section of a start ends, by the index of the start. */
  const ends = new Map<number, number>();
  const alone = new Set<number>();
  found.forEach((block, index) => {
    if (block.kind !== 'details' && block.kind !== 'detailsEnd') return;
    const scope = scopes.get(block) ?? TOP_LEVEL;
    if (block.kind === 'details') {
      const starts = open.get(scope);
      if (starts) starts.push(index);
      else open.set(scope, [index]);
    } else {
      const start = open.get(scope)?.pop();
      if (start === undefined) alone.add(index);
      else ends.set(start, block.to);
    }
  });
  for (const starts of open.values()) for (const index of starts) alone.add(index);
  if (ends.size === 0 && alone.size === 0) return found;
  const blocks: Block[] = [];
  found.forEach((block, index) => {
    if (alone.has(index)) return;
    const end = ends.get(index);
    blocks.push(end === undefined ? block : { ...block, end });
  });
  return blocks;
}

/** The lines of the document from the one at `from` to the one at `to`. */
function linesOf(doc: Text, from: number, to: number): string[] {
  const lines: string[] = [];
  for (let position = from; position <= to; ) {
    const line = doc.lineAt(position);
    lines.push(line.text);
    position = line.to + 1;
  }
  return lines;
}

/**
 * The pieces of a nested block of HTML, which were read from its text without the leads, as the
 * document has them: a piece is whole lines, so it is the same lines of the document.
 */
function placed(doc: Text, from: number, source: string, pieces: readonly Piece[]): PlacedPiece[] {
  const first = doc.lineAt(from).number;
  let offset = 0;
  let line = 0;
  /** The number of the line of the source `position` is on; asked for in ascending order. */
  const lineAt = (position: number): number => {
    for (; offset < position; offset++) if (source.charCodeAt(offset) === 10) line += 1;
    return line;
  };
  return pieces.map((piece) => {
    const start = doc.line(first + lineAt(piece.from)).from - from;
    const end = doc.line(first + lineAt(piece.to)).to - from;
    return { ...piece, from: start, to: end, text: source.slice(piece.from, piece.to) };
  });
}

/** The code of "<", what an element starts with. */
const LESS_THAN = 60;

/** Where a nested block stands, and what each of its lines starts with. */
interface Place {
  lead: string;
  nest: Nest;
}

/**
 * The blocks whose lines are between `from` and `to`: the front matter, when it is closed, and the
 * tables, diagram blocks, videos and blocks of HTML, the ones that are direct children of the
 * document and the ones inside lists and quotes, whose lines all start with the same lead. So are
 * the formulas written on lines of their own. Of the sections, every start and every end is
 * given, whether they go together or not.
 * A nested block that starts on the line of a list marker is left as text.
 */
function collect(state: EditorState, from: number, to: number): Block[] {
  const { doc } = state;
  const blocks: Block[] = [];
  const math = state.facet(mathMode);
  const startOf = lineReader(doc);
  /** Where the list items and the quotes around the node being visited start, the innermost last; and the quotes alone. */
  const around: number[] = [];
  const quotes: number[] = [];
  const add = (kind: Block['kind'], start: number, end: number, text: string, place?: Place): Block => {
    const block: Block = { kind, from: start, to: end, text };
    if (place) block.nest = place.nest;
    blocks.push(block);
    return block;
  };
  /**
   * Where a block that starts at `at`, on the line `first`, stands: undefined at the top level,
   * null when it cannot be drawn where it is.
   */
  const placeAt = (first: Line, at: number): Place | null | undefined => {
    if (around.length === 0) return undefined;
    const lead = first.text.slice(0, at - first.from);
    if (!isLead(lead)) return null;
    let alert = '';
    const quote = quotes[quotes.length - 1];
    if (quote !== undefined) {
      const line = doc.lineAt(quote);
      alert = alertOf(line.text.slice(quote - line.from))?.kind ?? '';
    }
    return { lead, nest: { ...placeOf(lead), alert } };
  };
  /** A block of HTML: the lines that can be drawn, and the ones that start or end a section. */
  const html = (start: number, end: number, place: Place | undefined): void => {
    let pieces: readonly PlacedPiece[];
    if (place) {
      const source = withoutLead(linesOf(doc, start, end), place.lead);
      pieces = source === null ? [] : placed(doc, start, source, readBlock(source));
    } else {
      pieces = readBlock(doc.sliceString(start, end));
    }
    const scope = around[around.length - 1] ?? TOP_LEVEL;
    for (const piece of pieces) {
      const pieceFrom = start + piece.from;
      const pieceTo = start + piece.to;
      const kind = piece.kind === 'html' ? 'html' : piece.kind === 'open' ? 'details' : 'detailsEnd';
      const block = add(kind, pieceFrom, pieceTo, piece.text ?? doc.sliceString(pieceFrom, pieceTo), place);
      if (piece.kind === 'open') block.open = piece.open;
      if (kind !== 'html') scopes.set(block, scope);
    }
  };
  syntaxTree(state).iterate({
    from,
    to,
    enter(node) {
      if (node.name === 'Document' || node.name === 'BulletList' || node.name === 'OrderedList') return true;
      if (node.name === 'ListItem' || node.name === 'Blockquote') {
        around.push(node.from);
        if (node.name === 'Blockquote') quotes.push(node.from);
        return true;
      }
      if (node.name === 'Frontmatter') {
        // It opens with a line of dashes and is a block once another such line closes it.
        const opening = node.node.firstChild;
        const closing = node.node.lastChild;
        if (opening && closing && closing.name === 'DashLine' && closing.from > opening.from) {
          const end = doc.lineAt(closing.from).to;
          add('frontmatter', node.from, end, doc.sliceString(node.from, end));
        }
      } else if (node.name === 'Table') {
        const first = doc.lineAt(node.from);
        const place = placeAt(first, node.from);
        if (place !== null) {
          // The text of a table is its lines as they are: what reads it knows about leads.
          const end = doc.lineAt(node.to).to;
          add('table', first.from, end, doc.sliceString(first.from, end), place);
        }
      } else if (node.name === 'MathBlock') {
        const first = doc.lineAt(node.from);
        const place = placeAt(first, node.from);
        if (place !== null) {
          add('math', first.from, doc.lineAt(node.to).to, texOf(node.node, (start, end) => doc.sliceString(start, end)), place);
        }
      } else if (node.name === 'FencedCode') {
        const fenced = node.node;
        const info = fenced.getChild('CodeInfo');
        const kind = info ? drawnAs(doc.sliceString(info.from, info.to), math) : null;
        if (kind) {
          const first = doc.lineAt(node.from);
          const place = placeAt(first, node.from);
          if (place !== null) {
            // Inside a list or a quote the code comes in one part for each line, without the lead.
            const code = fenced.getChildren('CodeText').map((part) => doc.sliceString(part.from, part.to)).join('');
            add(kind, first.from, doc.lineAt(node.to).to, code, place);
          }
        }
      } else if (node.name === 'Paragraph' || node.name === 'HTMLBlock') {
        // A video element alone on its lines. Few paragraphs start like one, so few are read:
        // most of the blocks of a document are paragraphs, and this is asked of every one.
        const start = startOf(node.from);
        const video = start.charCodeAt(0) === LESS_THAN && looksLikeVideo(start) ? doc.sliceString(node.from, node.to) : null;
        const isVideo = video !== null && parseVideo(video) !== null;
        // Most blocks of a document are paragraphs that are neither: their lines are not looked up.
        if (isVideo || node.name === 'HTMLBlock') {
          const first = doc.lineAt(node.from);
          const place = placeAt(first, node.from);
          if (place !== null) {
            const end = doc.lineAt(node.to).to;
            if (isVideo) add('video', first.from, end, video.trim(), place);
            else html(first.from, end, place);
          }
        }
      }
      return false; // nothing else has blocks inside it
    },
    leave(node) {
      if (node.name !== 'ListItem' && node.name !== 'Blockquote') return;
      around.pop();
      if (node.name === 'Blockquote') quotes.pop();
    },
  });
  return blocks;
}

/**
 * What a document holds directly, in order, and where each one starts: the front matter, then
 * each block of the Markdown. A change to a document builds anew only the ones it reaches: the
 * others are the same objects as before, wherever they stand now.
 */
interface Row {
  readonly nodes: readonly (Tree | TreeBuffer)[];
  readonly starts: readonly number[];
}

function rowOf(tree: Tree): Row {
  const nodes: (Tree | TreeBuffer)[] = [];
  const starts: number[] = [];
  /** The trees being walked, the innermost last, and which of what each holds comes next. */
  const open: { tree: Tree; offset: number; next: number }[] = [{ tree, offset: 0, next: 0 }];
  for (let top = open[0]; top; top = open[open.length - 1]) {
    if (top.next >= top.tree.children.length) {
      open.pop();
      continue;
    }
    const index = top.next;
    top.next += 1;
    const child = top.tree.children[index]!;
    const start = top.offset + top.tree.positions[index]!;
    if (child instanceof Tree) {
      // The Markdown is mounted, whole, in the place of a node of the document.
      const mounted = child.prop(NodeProp.mounted);
      const inner = mounted && !mounted.overlay ? mounted.tree : child;
      // A node with no name only keeps a long row balanced: the row goes on inside it.
      if (inner.type.isAnonymous || inner.type.isTop) {
        open.push({ tree: inner, offset: start, next: 0 });
        continue;
      }
    }
    nodes.push(child);
    starts.push(start);
  }
  return { nodes, starts };
}

/** What a document was read as, kept so that the next change is read from it. */
export interface Scan {
  /** The tree that was read, and what the document holds directly in it. */
  tree: Tree;
  row: Row;
  /** Whether formulas are drawn. */
  math: boolean;
  /** Every block found, in order; of the sections, every start and every end. */
  found: readonly Block[];
  /** The blocks as they are drawn (see `pairSections`). */
  blocks: readonly Block[];
}

/** Lines of a changed document that are read again. */
interface Stale {
  from: number;
  to: number;
  /** How many characters longer the document is between the two than it was. */
  grown: number;
}

/** With more stretches of lines than this to read again, the whole document is read: it is as quick. */
const MOST_STALE = 24;

/**
 * The lines of a changed document that have to be read again, given what it held directly before
 * (`old`) and holds now (`row`): the lines that were written in, and the ones of every node that
 * is not the same object as before. They are whole lines and whole nodes of the row, in order and
 * apart from each other, so a block is either inside one of the stretches or outside them all.
 * Null when the whole document is to be read.
 */
function staleLines(doc: Text, old: Row, row: Row, changes: ChangeDesc): Stale[] | null {
  let ranges: Stale[] = [];
  changes.iterChangedRanges((_fromA, _toA, fromB, toB) => ranges.push({ from: fromB, to: toB, grown: 0 }));
  if (ranges.length > MOST_STALE) return null;
  const written = ranges.length;

  // The two rows are walked together. Where they do not hold the same node, each is followed, the
  // one that is behind first, up to the next node they both hold: what was built anew is between.
  const endOf = (of: Row, index: number): number => of.starts[index]! + of.nodes[index]!.length;
  let before = 0;
  let now = 0;
  while (before < old.nodes.length || now < row.nodes.length) {
    if (before < old.nodes.length && now < row.nodes.length && old.nodes[before] === row.nodes[now]) {
      before += 1;
      now += 1;
      continue;
    }
    const firstBefore = before;
    const firstNow = now;
    for (;;) {
      if (before >= old.nodes.length) now = row.nodes.length;
      else if (now >= row.nodes.length) before = old.nodes.length;
      else if (old.nodes[before] !== row.nodes[now]) {
        // A node that is the same in both stands where it stood, as the changes moved it.
        if (changes.mapPos(old.starts[before]!, 1) <= row.starts[now]!) before += 1;
        else now += 1;
        continue;
      }
      break;
    }
    let from = Infinity;
    let to = -Infinity;
    if (now > firstNow) {
      from = row.starts[firstNow]!;
      to = endOf(row, now - 1);
    }
    // What the document held and no longer holds, where it stood.
    if (before > firstBefore) {
      from = Math.min(from, changes.mapPos(old.starts[firstBefore]!, -1));
      to = Math.max(to, changes.mapPos(endOf(old, before - 1), 1));
    }
    ranges.push({ from, to, grown: 0 });
    if (ranges.length > MOST_STALE) return null;
  }
  if (ranges.length === 0) return ranges;

  for (const range of ranges) {
    range.from = Math.max(0, Math.min(range.from, doc.length));
    range.to = Math.max(range.from, Math.min(range.to, doc.length));
  }
  // Each stretch grows to the whole nodes of the row it reaches and to whole lines, and the ones
  // that then meet become one, until nothing changes.
  for (let settled = false; !settled; ) {
    settled = true;
    for (const range of ranges) {
      let { from, to } = range;
      // The first node that ends at `from` or after it, and the last one that starts at `to` or before it.
      let low = 0;
      let high = row.nodes.length;
      while (low < high) {
        const middle = (low + high) >> 1;
        if (endOf(row, middle) < from) low = middle + 1;
        else high = middle;
      }
      if (low < row.nodes.length && row.starts[low]! <= to) from = Math.min(from, row.starts[low]!);
      low = 0;
      high = row.nodes.length;
      while (low < high) {
        const middle = (low + high) >> 1;
        if (row.starts[middle]! <= to) low = middle + 1;
        else high = middle;
      }
      if (low > 0 && endOf(row, low - 1) >= from) to = Math.max(to, endOf(row, low - 1));
      from = doc.lineAt(from).from;
      to = doc.lineAt(to).to;
      if (from !== range.from || to !== range.to) settled = false;
      range.from = from;
      range.to = to;
    }
    ranges.sort((one, other) => one.from - other.from);
    const apart: Stale[] = [];
    for (const range of ranges) {
      const last = apart[apart.length - 1];
      // One that starts on the line after another ends goes with it.
      if (last && range.from <= last.to + 1) {
        last.to = Math.max(last.to, range.to);
        settled = false;
      } else {
        apart.push(range);
      }
    }
    ranges = apart;
  }

  // What was written is inside the stretches, each change in one of them.
  let inside = 0;
  let index = 0;
  changes.iterChangedRanges((fromA, toA, fromB, toB) => {
    while (index < ranges.length && ranges[index]!.to < fromB) index += 1;
    const range = ranges[index];
    if (!range || range.from > fromB || range.to < toB) return;
    range.grown += toB - fromB - (toA - fromA);
    inside += 1;
  });
  return inside === written ? ranges : null;
}

function sameNest(a: Nest | undefined, b: Nest | undefined): boolean {
  if (a === b) return true;
  return a !== undefined && b !== undefined && a.quote === b.quote && a.columns === b.columns && a.alert === b.alert;
}

function sameBlock(a: Block, b: Block): boolean {
  if (a === b) return true;
  return (
    a.kind === b.kind &&
    a.from === b.from &&
    a.to === b.to &&
    a.text === b.text &&
    a.open === b.open &&
    a.end === b.end &&
    scopes.get(a) === scopes.get(b) &&
    sameNest(a.nest, b.nest)
  );
}

/** A block that stands `by` characters further into the document than it did. */
function moved(block: Block, by: number): Block {
  if (by === 0) return block;
  const there: Block = { ...block, from: block.from + by, to: block.to + by };
  const scope = scopes.get(block);
  if (scope !== undefined) scopes.set(there, scope === TOP_LEVEL ? scope : scope + by);
  return there;
}

/**
 * The blocks of a document (see `collect`), and the same as they are drawn.
 *
 * After a change, `previous` is what the document was read as before it: only the lines the
 * change reached are read again (see `staleLines`), and the blocks of the others are the ones
 * found before, moved to where they stand now. A key in a long document then costs what its own
 * lines cost, not a walk through every block of the document.
 */
export function scanBlocks(state: EditorState, previous?: { scan: Scan; changes: ChangeDesc }): Scan {
  const tree = syntaxTree(state);
  const math = state.facet(mathMode);
  const row = rowOf(tree);
  const stale = previous && previous.scan.math === math ? staleLines(state.doc, previous.scan.row, row, previous.changes) : null;
  if (!previous || !stale) {
    const all = collect(state, 0, state.doc.length);
    return { tree, row, math, found: all, blocks: pairSections(all) };
  }
  const { scan } = previous;
  if (stale.length === 0) return scan.tree === tree ? scan : { ...scan, tree, row };
  const found: Block[] = [];
  /** How much further into the document than before what comes next stands. */
  let shift = 0;
  let next = 0;
  for (const range of stale) {
    // What was found before these lines stands as far from the ones read before them as it did.
    for (; next < scan.found.length && scan.found[next]!.to < range.from - shift; next++) found.push(moved(scan.found[next]!, shift));
    let match = next;
    for (const block of collect(state, range.from, range.to)) {
      if (shift === 0) {
        while (match < scan.found.length && scan.found[match]!.from < block.from) match += 1;
        if (match < scan.found.length && sameBlock(block, scan.found[match]!)) {
          found.push(scan.found[match]!);
          match += 1;
          continue;
        }
      }
      found.push(block);
    }
    shift += range.grown;
    // What was found on these lines, as they were, is what was just read again, or is gone.
    while (next < scan.found.length && scan.found[next]!.from <= range.to - shift) next += 1;
  }
  for (; next < scan.found.length; next++) found.push(moved(scan.found[next]!, shift));
  // Nothing new and nothing moved: the list is the one of before, and so is what is drawn.
  if (found.length === scan.found.length && found.every((block, index) => sameBlock(block, scan.found[index]!))) return { ...scan, tree, row };
  return { tree, row, math, found, blocks: pairSections(found) };
}

/** The blocks of a document, as they are drawn (see `scanBlocks`). */
export function findBlocks(state: EditorState): readonly Block[] {
  return scanBlocks(state).blocks;
}

/** Index of the first block that starts at or after `position`. */
function lowerBound(blocks: readonly Block[], position: number): number {
  let low = 0;
  let high = blocks.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (blocks[middle]!.from < position) low = middle + 1;
    else high = middle;
  }
  return low;
}

/** The block whose lines contain `position`, boundaries included. */
export function blockAt(blocks: readonly Block[], position: number): Block | undefined {
  const index = lowerBound(blocks, position + 1) - 1;
  const block = blocks[index];
  return block && position >= block.from && position <= block.to ? block : undefined;
}

/**
 * True when a block is drawn at this moment, and not shown as the text it is written in: a
 * table or a front matter that is not being edited as text (and, for the front matter, whose
 * YAML the table of properties can show); any other block the selection is not inside of.
 */
export function isDrawn(state: EditorState, block: Block): boolean {
  if (!hasFields(block)) {
    const { main } = state.selection;
    return !(main.from >= block.from && main.to <= block.to);
  }
  const { sourceAt } = state.field(blockField);
  if (sourceAt >= block.from && sourceAt <= block.to) return false;
  return block.kind === 'table' || parseFrontMatter(block.text) !== null;
}

/** The blocks next to `position`: the last one starting at or before it and the first one after. */
export function blocksNear(blocks: readonly Block[], position: number): Block[] {
  const index = lowerBound(blocks, position + 1);
  const near: Block[] = [];
  const before = blocks[index - 1];
  const after = blocks[index];
  if (before) near.push(before);
  if (after) near.push(after);
  return near;
}

function references(state: EditorState): References {
  return state.field(referenceField, false) ?? NO_REFERENCES;
}

function footnotes(state: EditorState): Footnotes {
  return state.field(footnoteField, false) ?? NO_FOOTNOTES;
}

// ---------------------------------------------------------------------------------------------
// Sections that open and close

/** What the closed sections hide: from the line after their start to the end of the line that ends them. */
function foldsOf(blocks: readonly Block[], chosen: ReadonlyMap<number, boolean>): Fold[] {
  const folds: Fold[] = [];
  let hiddenTo = -1;
  for (const block of blocks) {
    // A section inside a closed one is hidden with it, whatever its own state.
    if (!isSection(block) || block.from <= hiddenTo || sectionOpen(chosen, block)) continue;
    folds.push({ from: block.to + 1, to: block.end });
    hiddenTo = block.end;
  }
  return folds;
}

/** With `open` given to the sections `pick` chooses among the ones that are not in that state yet. */
function withSections(
  chosen: ReadonlyMap<number, boolean>,
  blocks: readonly Block[],
  open: boolean,
  pick: (section: Block & { end: number }) => boolean,
): ReadonlyMap<number, boolean> {
  let next: Map<number, boolean> | null = null;
  for (const block of blocks) {
    if (!isSection(block) || sectionOpen(next ?? chosen, block) === open || !pick(block)) continue;
    next ??= new Map(chosen);
    next.set(block.from, open);
  }
  return next ?? chosen;
}

/** Opens the closed sections that hold one of these positions: a place that is shown, or the cursor. */
function revealed(chosen: ReadonlyMap<number, boolean>, blocks: readonly Block[], positions: readonly number[]): ReadonlyMap<number, boolean> {
  return withSections(chosen, blocks, true, (section) => positions.some((position) => position > section.to && position <= section.end));
}

/**
 * The chosen states after a change of the document. They follow the text; a document replaced
 * whole is as one just opened; and a section whose first or last lines were written in opens,
 * so that what is being written is seen: a section typed in the editor does not close under
 * the hand that types it.
 */
function followed(chosen: ReadonlyMap<number, boolean>, blocks: readonly Block[], transaction: Transaction): ReadonlyMap<number, boolean> {
  const { changes, startState, state } = transaction;
  const written: [number, number][] = [];
  let whole = false;
  changes.iterChangedRanges((fromA, toA, fromB, toB) => {
    if (fromA === 0 && toA === startState.doc.length && toA > 0) whole = true;
    written.push([fromB, toB]);
  });
  if (whole) return NONE_CHOSEN;
  let moved = chosen;
  if (chosen.size > 0) {
    const next = new Map<number, boolean>();
    for (const [position, open] of chosen) {
      const now = changes.mapPos(position, 1, MapMode.TrackDel);
      if (now !== null) next.set(now, open);
    }
    moved = next;
  }
  const touches = (from: number, to: number): boolean => written.some(([start, end]) => start <= to && end >= from);
  return withSections(moved, blocks, true, (section) => touches(section.from, section.to) || touches(state.doc.lineAt(section.end).from, section.end));
}

// ---------------------------------------------------------------------------------------------

function build(state: EditorState, scan: Scan, sourceAt: number, chosen: ReadonlyMap<number, boolean>): BlockState {
  const { blocks } = scan;
  const reading = state.facet(readingMode);
  const math = state.facet(mathMode);
  const defined = references(state);
  const notes = footnotes(state);
  /** The drawing of a diagram, a formula, a video or a block of HTML; `live` for the one shown below its code. */
  const drawing = (block: Drawing, live: boolean): DiagramWidget | MathBlockWidget | VideoWidget | HtmlWidget => {
    if (block.kind === 'video') return new VideoWidget(block.text, live, reading, block.nest);
    if (block.kind === 'html') return new HtmlWidget(block.text, live, reading, block.nest);
    if (block.kind === 'math') return new MathBlockWidget(block.text, live, reading, block.nest);
    return new DiagramWidget(block.kind, block.text, live, reading, block.nest);
  };
  const { main } = state.selection;
  const open = reading ? undefined : blockAt(blocks, main.from);
  // A diagram, a video or a block of HTML opens when the whole selection is inside it; selecting across it keeps it drawn.
  const openDiagram = open && !hasFields(open) && main.to <= open.to ? open : undefined;
  const asText = sourceAt < 0 ? undefined : blockAt(blocks, sourceAt);
  const folded = foldsOf(blocks, chosen);

  const decorations: Range<Decoration>[] = [];
  const atomic: Range<Decoration>[] = [];
  let signature = `${reading ? 'r' : 'e'}|${asText ? asText.from : -1}|${openDiagram ? openDiagram.from : -1}|`;
  let fold = 0;
  for (const block of blocks) {
    // What a closed section holds is not drawn: its lines are hidden as a whole, below.
    while (fold < folded.length && folded[fold]!.to < block.from) fold += 1;
    if (fold < folded.length && block.from >= folded[fold]!.from) continue;
    if (block.kind === 'frontmatter' || block.kind === 'table') {
      // YAML the table of properties cannot show stays as text, where it can be put right.
      if (block === asText || (block.kind === 'frontmatter' && !parseFrontMatter(block.text))) continue;
      const selected = !main.empty && main.from <= block.from && main.to >= block.to;
      if (selected) signature += `${block.from},`;
      const widget =
        block.kind === 'table'
          ? new TableWidget(block.text, reading, selected, defined, notes, block.nest, math)
          : new FrontMatterWidget(block.text, reading, selected);
      decorations.push(Decoration.replace({ widget, block: true }).range(block.from, block.to));
      atomic.push(atomicMark.range(Math.max(0, block.from - 1), Math.min(state.doc.length, block.to + 1)));
    } else if (block.kind === 'details') {
      // The start of a section is its summary, with what opens and closes it; under the cursor, its text.
      if (block === openDiagram) continue;
      const widget = new SectionWidget(block.text, sectionOpen(chosen, block), reading, block.nest);
      decorations.push(Decoration.replace({ widget, block: true }).range(block.from, block.to));
    } else if (block.kind === 'detailsEnd') {
      // The line that ends a section shows nothing; it is there, as text, for the cursor that reaches it.
      if (block !== openDiagram) decorations.push(hiddenLines.range(block.from, block.to));
    } else if (block === openDiagram) {
      decorations.push(Decoration.widget({ widget: drawing(block as Drawing, true), block: true, side: 1 }).range(block.to));
    } else {
      decorations.push(Decoration.replace({ widget: drawing(block as Drawing, false), block: true }).range(block.from, block.to));
    }
  }
  for (const { from, to } of folded) {
    decorations.push(hiddenLines.range(from, to));
    atomic.push(atomicMark.range(from - 1, Math.min(state.doc.length, to + 1)));
  }
  return {
    blocks,
    scan,
    decorations: Decoration.set(decorations, true),
    atomic: Decoration.set(atomic, true),
    sourceAt: asText ? sourceAt : -1,
    chosen,
    folded,
    signature,
  };
}

/** The signature `build` would produce, computed without building anything. */
function signatureOf(state: EditorState, blocks: readonly Block[], sourceAt: number): string {
  const reading = state.facet(readingMode);
  const { main } = state.selection;
  const open = reading ? undefined : blockAt(blocks, main.from);
  const openDiagram = open && !hasFields(open) && main.to <= open.to ? open : undefined;
  const asText = sourceAt < 0 ? undefined : blockAt(blocks, sourceAt);
  let signature = `${reading ? 'r' : 'e'}|${asText ? asText.from : -1}|${openDiagram ? openDiagram.from : -1}|`;
  if (!main.empty) {
    for (let index = lowerBound(blocks, main.from); index < blocks.length; index++) {
      const block = blocks[index]!;
      if (block.to > main.to) break;
      if (hasFields(block) && block !== asText && (block.kind === 'table' || parseFrontMatter(block.text))) signature += `${block.from},`;
    }
  }
  return signature;
}

function update(value: BlockState, transaction: Transaction): BlockState {
  const { state } = transaction;
  let { scan } = value;
  if (transaction.docChanged || syntaxTree(state) !== scan.tree || state.facet(mathMode) !== scan.math) {
    scan = scanBlocks(state, { scan, changes: transaction.changes });
  }
  const { blocks } = scan;

  let sourceAt = value.sourceAt < 0 ? -1 : transaction.changes.mapPos(value.sourceAt);
  // The links and footnotes drawn inside tables depend on the definitions of the document.
  let refresh = references(state) !== references(transaction.startState) || footnotes(state) !== footnotes(transaction.startState);
  let chosen = transaction.docChanged ? followed(value.chosen, blocks, transaction) : value.chosen;
  // The cursor is never inside what is hidden: text typed there would not be seen.
  const shown = [state.selection.main.head];
  for (const effect of transaction.effects) {
    if (effect.is(editBlockSource)) {
      sourceAt = effect.value;
    } else if (effect.is(refreshBlocks)) {
      refresh = true;
    } else if (effect.is(showPosition)) {
      shown.push(effect.value);
    } else if (effect.is(toggleSection)) {
      const section = blockAt(blocks, effect.value);
      if (section && isSection(section)) chosen = new Map(chosen).set(section.from, !sectionOpen(chosen, section));
    }
  }
  chosen = revealed(chosen, blocks, shown);
  if (sourceAt >= 0) {
    // The table or the front matter goes back to its drawn form once the cursor leaves it.
    const block = blockAt(blocks, sourceAt);
    const head = state.selection.main.head;
    if (!block || !hasFields(block) || head < block.from || head > block.to) sourceAt = -1;
  }

  if (blocks === value.blocks && !refresh && chosen === value.chosen && signatureOf(state, blocks, sourceAt) === value.signature) {
    // Nothing to draw anew; what the document was read as is kept for the next change.
    return scan === value.scan ? value : { ...value, scan };
  }
  return build(state, scan, sourceAt, chosen);
}

export const blockField = StateField.define<BlockState>({
  create: (state) => {
    const scan = scanBlocks(state);
    return build(state, scan, -1, revealed(NONE_CHOSEN, scan.blocks, [state.selection.main.head]));
  },
  update,
  provide: (field) => [
    EditorView.decorations.from(field, (value) => value.decorations),
    EditorView.atomicRanges.of((view) => view.state.field(field).atomic),
  ],
});
