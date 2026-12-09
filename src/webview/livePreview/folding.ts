// Folding by headings: a heading puts the lines of its section out of sight and brings them back.
//
// The folded ranges are kept by the editor library (its code folding): it draws what stands for
// a hidden range, follows the document as it changes and opens a fold the cursor is put into, as
// a search or a link does. What is here is which lines fold (the headings, and nothing else),
// the mark in the margin, the commands and the keys, and the rules that keep what is hidden from
// being changed without being seen. Folded or not is a state of the editor, not of the file.
import { codeFolding, ensureSyntaxTree, foldedRanges, foldEffect, syntaxTree, unfoldEffect } from '@codemirror/language';
import { EditorSelection, EditorState, RangeSet, RangeValue, type Extension, type StateEffect, type TransactionSpec } from '@codemirror/state';
import { EditorView, gutter, GutterMarker, type BlockInfo, type Command } from '@codemirror/view';
import type { SyntaxNode, Tree } from '@lezer/common';
import { environment, text } from '../environment';
import { blockField } from './blocks';
import { showPosition } from './effects';

/** What a folded heading hides: from the end of its line to the end of the last line of its section. */
export interface FoldRange {
  from: number;
  to: number;
}

/** How long the whole document may take to be read when a heading is folded: where its section ends is known only then. */
const READ_BUDGET_MS = 1000;
/** No more folds than this are put back when a page is shown again. */
export const MAX_SAVED_FOLDS = 2000;

/** The level of the heading a node is, from 1 to 6; 0 for any other node. */
function levelOf(name: string): number {
  if (!name.startsWith('ATXHeading') && !name.startsWith('SetextHeading')) return 0;
  const level = name.charCodeAt(name.length - 1) - 48;
  return level >= 1 && level <= 6 ? level : 0;
}

/** The heading that starts on the line from `lineFrom` to `lineTo`, if one does. */
function headingOn(tree: Tree, lineFrom: number, lineTo: number): SyntaxNode | null {
  for (let node: SyntaxNode | null = tree.resolveInner(lineTo, -1); node; node = node.parent) {
    if (node.from < lineFrom) return null;
    if (levelOf(node.name) > 0) return node;
  }
  return null;
}

/**
 * The end of what a section that opens and closes ("<details>") holds, when `position` is inside
 * one: a heading written in there has its section end with it, and what ends the "<details>"
 * stays in sight.
 */
function limitAt(state: EditorState, position: number): number {
  let limit = state.doc.length;
  for (const block of state.field(blockField, false)?.blocks ?? []) {
    if (block.from > position) break;
    // The innermost one comes last.
    if (block.kind === 'details' && block.end !== undefined && block.end >= position) limit = state.doc.lineAt(block.end).from - 1;
  }
  return limit;
}

/**
 * What the heading that starts on this line hides when it is folded. Its section goes on until
 * the next heading of the same level or of a higher one, among those that stand where it stands
 * (in the document, in the same quote, in the same list item); the empty lines that end the
 * section stay in sight. Null for a line that starts no heading, and for a heading with nothing
 * under it.
 */
export function headingFold(state: EditorState, lineFrom: number, lineTo: number, tree: Tree = syntaxTree(state)): FoldRange | null {
  const heading = headingOn(tree, lineFrom, lineTo);
  if (!heading) return null;
  const level = levelOf(heading.name);
  let last = heading;
  for (let next = heading.nextSibling; next; next = next.nextSibling) {
    const other = levelOf(next.name);
    if (other > 0 && other <= level) break;
    // The mark a line of a quote starts with is not something the section holds: the one of
    // the line of the next heading comes before that heading.
    if (next.name !== 'QuoteMark') last = next;
  }
  if (last === heading) return null;
  const { doc } = state;
  // What is hidden ends after the heading itself: the line that underlines one is part of it.
  const headingEnd = Math.max(lineTo, heading.to);
  let line = doc.lineAt(Math.min(last.to, limitAt(state, heading.from)));
  while (line.from > headingEnd && line.text.trim() === '') line = doc.line(line.number - 1);
  return line.from > headingEnd ? { from: lineTo, to: line.to } : null;
}

/**
 * Whether the heading that starts on this line has something to fold: what `headingFold` would
 * say, without looking for where the section ends. The mark in the margin asks this for every
 * heading on screen each time the document changes, and the section of a title goes on to the
 * end of the document.
 */
export function hasSection(state: EditorState, lineFrom: number, lineTo: number, tree: Tree = syntaxTree(state)): boolean {
  const heading = headingOn(tree, lineFrom, lineTo);
  if (!heading) return false;
  let first = heading.nextSibling;
  while (first?.name === 'QuoteMark') first = first.nextSibling;
  if (!first) return false;
  const level = levelOf(first.name);
  if (level > 0 && level <= levelOf(heading.name)) return false;
  // Inside a section that opens and closes, what ends that section is not under the heading.
  return first.from <= limitAt(state, heading.from);
}

/** The folded ranges of the document, in order: one that is inside another comes after it. */
export function foldsOf(state: EditorState): FoldRange[] {
  const found: FoldRange[] = [];
  foldedRanges(state).between(0, state.doc.length, (from, to) => void found.push({ from, to }));
  // The library keeps the ones that are inside others apart, and gives them last.
  return found.sort((a, b) => a.from - b.from);
}

/** The fold that starts at this position: the end of the line of a folded heading. */
function foldFrom(state: EditorState, position: number): FoldRange | null {
  let found: FoldRange | null = null;
  foldedRanges(state).between(position, position, (from, to) => {
    if (from === position) found = { from, to };
  });
  return found;
}

/**
 * The tree of the whole document. Where a section ends is known only once the document was read
 * to its end; when that takes too long the user is told, and nothing is folded for now.
 */
function wholeTree(view: EditorView): Tree | null {
  const { state } = view;
  const tree = ensureSyntaxTree(state, state.doc.length, READ_BUDGET_MS);
  if (!tree) state.facet(environment).notice('fold.notRead');
  return tree;
}

/**
 * Folds these ranges, given in the order of the document. A cursor that would be left in what
 * is hidden goes to the end of the heading that hides it, which stays in sight.
 */
function folding(state: EditorState, ranges: readonly FoldRange[]): TransactionSpec {
  const { head } = state.selection.main;
  const over = ranges.find((range) => head > range.from && head <= range.to);
  return {
    effects: ranges.map((range) => foldEffect.of(range)),
    ...(over ? { selection: { anchor: over.from }, scrollIntoView: true } : {}),
  };
}

/** Folds the heading that starts on this line, or unfolds it. False when the line has nothing to fold. */
export function toggleFold(view: EditorView, lineFrom: number, lineTo: number): boolean {
  const folded = foldFrom(view.state, lineTo);
  if (folded) {
    view.dispatch({ effects: unfoldEffect.of(folded) });
    return true;
  }
  const tree = wholeTree(view);
  if (!tree) return true;
  const range = headingFold(view.state, lineFrom, lineTo, tree);
  if (!range) return false;
  view.dispatch(folding(view.state, [range]));
  return true;
}

/**
 * The headings whose sections hold `position`, the innermost first: the heading on that line,
 * then the one above it of a higher level, and so on, in each list item or quote around it and
 * then in the document.
 */
function headingsAround(tree: Tree, position: number): SyntaxNode[] {
  const found: SyntaxNode[] = [];
  for (let parent: SyntaxNode | null = tree.resolveInner(position, -1); parent; parent = parent.parent) {
    let below = 7;
    for (let child = parent.childBefore(position + 1); child; child = child.prevSibling) {
      const level = levelOf(child.name);
      if (level === 0 || level >= below) continue;
      found.push(child);
      below = level;
    }
  }
  return found;
}

/**
 * Folds the section the cursor is in: the innermost one that is not folded yet. Asked again, it
 * folds the section around that one.
 */
export const foldAtCursor: Command = (view) => {
  const { state } = view;
  const { head } = state.selection.main;
  const tree = wholeTree(view);
  if (!tree) return true;
  for (const heading of headingsAround(tree, head)) {
    const line = state.doc.lineAt(heading.from);
    if (foldFrom(state, line.to)) continue;
    const range = headingFold(state, line.from, line.to, tree);
    if (!range) continue;
    view.dispatch({ effects: foldEffect.of(range), selection: { anchor: range.from }, scrollIntoView: true });
    return true;
  }
  return false;
};

/** Unfolds the heading the cursor is on. */
export const unfoldAtCursor: Command = (view) => {
  const { state } = view;
  const folded = foldFrom(state, state.doc.lineAt(state.selection.main.head).to);
  if (!folded) return false;
  view.dispatch({ effects: unfoldEffect.of(folded) });
  return true;
};

/** Parts of a document that cannot hold a heading: there is no need to look inside them. */
const WITHOUT_HEADINGS = new Set(['Paragraph', 'Table', 'FencedCode', 'CodeBlock', 'HTMLBlock', 'CommentBlock', 'LinkReference', 'Frontmatter', 'MathBlock']);

/** Folds every heading of the document: what is left in sight is its first headings, each one with its section inside. */
export function foldAll(view: EditorView): void {
  const tree = wholeTree(view);
  if (!tree) return;
  const { state } = view;
  const ranges: FoldRange[] = [];
  tree.iterate({
    enter(node) {
      if (levelOf(node.name) === 0) return !WITHOUT_HEADINGS.has(node.name);
      const line = state.doc.lineAt(node.from);
      const range = foldFrom(state, line.to) ? null : headingFold(state, line.from, line.to, tree);
      if (range) ranges.push(range);
      return false;
    },
  });
  if (ranges.length > 0) view.dispatch(folding(state, ranges));
}

export function unfoldAll(view: EditorView): void {
  const folded = foldsOf(view.state);
  if (folded.length > 0) view.dispatch({ effects: folded.map((range) => unfoldEffect.of(range)) });
}

/**
 * Folds again the headings that were folded when the page was last shown: `starts` is where each
 * of those folds started. One whose line no longer ends there, or no longer is a heading, is
 * left as it is. `also` goes in the same step: what the page shows after its folds are back.
 */
export function restoreFolds(view: EditorView, starts: readonly number[], also: readonly StateEffect<unknown>[] = []): void {
  const { state } = view;
  const tree = starts.length > 0 ? ensureSyntaxTree(state, state.doc.length, READ_BUDGET_MS) : null;
  const ranges: FoldRange[] = [];
  if (tree) {
    for (const start of [...new Set(starts)].sort((a, b) => a - b)) {
      const line = state.doc.lineAt(start);
      const range = line.to === start ? headingFold(state, line.from, line.to, tree) : null;
      if (range) ranges.push(range);
    }
  }
  if (ranges.length > 0 || also.length > 0) view.dispatch({ effects: [...ranges.map((range) => foldEffect.of(range)), ...also] });
}

// ---------------------------------------------------------------------------------------------
// The mark in the margin

class FoldMark extends GutterMarker {
  constructor(
    readonly folded: boolean,
    readonly level: number,
    readonly title: string,
  ) {
    super();
  }

  override eq(other: FoldMark): boolean {
    return other.folded === this.folded && other.level === this.level && other.title === this.title;
  }

  override toDOM(): HTMLElement {
    const mark = document.createElement('span');
    // As tall as the first line of its heading, whatever the size of the heading.
    mark.className = `mv-fold-mark mv-fold-h${this.level}${this.folded ? ' mv-folded' : ''}`;
    mark.setAttribute('role', 'button');
    mark.setAttribute('aria-expanded', String(!this.folded));
    mark.setAttribute('aria-label', this.title);
    mark.title = this.title;
    return mark;
  }
}

/**
 * The line of the document a block of the editor starts with. A folded heading is one block
 * with what it hides: the end of the block is not the end of the line of the heading.
 */
function firstLine(view: EditorView, block: BlockInfo): { from: number; to: number } {
  return view.state.doc.lineAt(block.from);
}

const foldMarks = gutter({
  class: 'mv-fold-gutter',
  lineMarker(view, block) {
    const { state } = view;
    const line = firstLine(view, block);
    const heading = headingOn(syntaxTree(state), line.from, line.to);
    if (!heading) return null;
    const folded = foldFrom(state, line.to) !== null;
    if (!folded && !hasSection(state, line.from, line.to)) return null;
    return new FoldMark(folded, levelOf(heading.name), text(view, folded ? 'details.expand' : 'details.collapse'));
  },
  lineMarkerChange: (update) =>
    foldedRanges(update.startState) !== foldedRanges(update.state) ||
    syntaxTree(update.startState) !== syntaxTree(update.state) ||
    update.startState.facet(environment) !== update.state.facet(environment),
  domEventHandlers: {
    mousedown(view, block, event) {
      if (!(event instanceof MouseEvent) || event.button !== 0) return false;
      if (!(event.target instanceof Element) || !event.target.closest('.mv-fold-mark')) return false;
      event.preventDefault();
      const line = firstLine(view, block);
      return toggleFold(view, line.from, line.to);
    },
  },
});

// ---------------------------------------------------------------------------------------------
// What is hidden is not changed without being seen

/** A range the cursor does not stop in. */
class Skipped extends RangeValue {}
const skipped = new Skipped();
const skippedFor = new WeakMap<object, RangeSet<Skipped>>();

/**
 * What the cursor steps over: each fold with the line break that ends it, so that it goes from
 * the end of the heading to the start of the line that follows the section, and back.
 */
function skippedRanges(state: EditorState): RangeSet<Skipped> {
  const folded = foldedRanges(state);
  let set = skippedFor.get(folded);
  if (!set) {
    const ranges = foldsOf(state).map(({ from, to }) => skipped.range(from, Math.min(state.doc.length, to + 1)));
    set = RangeSet.of(ranges, true);
    skippedFor.set(folded, set);
  }
  return set;
}

/**
 * A key that deletes, pressed next to a folded heading, takes what the cursor steps over as one
 * thing: the whole section would go, unseen. The section opens instead, and nothing is deleted;
 * the key pressed again deletes what is then in sight. What was selected by hand is deleted as asked.
 */
const openInsteadOfDeleting = EditorState.transactionFilter.of((transaction) => {
  if (!transaction.docChanged || !transaction.isUserEvent('delete')) return transaction;
  const { selection } = transaction.startState;
  if (selection.ranges.some((range) => !range.empty)) return transaction;
  const folded = foldedRanges(transaction.startState);
  if (folded.size === 0) return transaction;
  const hidden: FoldRange[] = [];
  transaction.changes.iterChangedRanges((fromA, toA) => {
    folded.between(fromA, toA, (from, to) => {
      if (fromA <= from && toA >= to) hidden.push({ from, to });
    });
  });
  // A fold inside one that opens stays as it is.
  const opened = hidden.filter((fold) => !hidden.some((other) => other !== fold && other.from <= fold.from && other.to >= fold.to));
  if (opened.length === 0) return transaction;
  // With several cursors nothing is deleted at any of them: the key pressed again deletes at all.
  // A cursor that was after a section goes to the end of what was hidden; one before it stays.
  const cursors = selection.ranges.map((range) => {
    const fold = opened.find(({ from, to }) => range.head > from && range.head <= to + 1);
    return fold ? EditorSelection.cursor(fold.to) : range;
  });
  return {
    effects: opened.map((fold) => unfoldEffect.of(fold)),
    selection: EditorSelection.create(cursors, selection.mainIndex),
    scrollIntoView: true,
  };
});

/**
 * A change that reaches into a folded section opens it: what is written or deleted there is
 * seen. So does a place of it that is asked to be shown (a link, a note). Text written at the
 * end of the heading, on its line, is the heading's and leaves the fold as it is.
 */
const openWhenTouched = EditorState.transactionExtender.of((transaction) => {
  const { startState, changes } = transaction;
  const folded = foldedRanges(startState);
  if (folded.size === 0) return null;
  const now = (from: number, to: number): FoldRange => ({ from: changes.mapPos(from, 1), to: changes.mapPos(to, -1) });
  const opened = new Map<number, FoldRange>();
  if (transaction.docChanged) {
    changes.iterChanges((fromA, toA, _fromB, _toB, inserted) => {
      folded.between(fromA, toA, (from, to) => {
        if (toA <= from && inserted.lines === 1 && startState.doc.lineAt(from).from <= fromA) return;
        const range = now(from, to);
        if (range.from < range.to) opened.set(range.from, range);
      });
    });
  }
  for (const effect of transaction.effects) {
    if (!effect.is(showPosition)) continue;
    folded.between(0, startState.doc.length, (from, to) => {
      const range = now(from, to);
      if (range.from < effect.value && range.to >= effect.value) opened.set(range.from, range);
    });
  }
  return opened.size > 0 ? { effects: [...opened.values()].map((range) => unfoldEffect.of(range)) } : null;
});

/** Folding by headings: the folds, what stands for a hidden section, the marks in the margin and the rules above. */
export const headingFolding: Extension = [
  codeFolding({
    placeholderDOM(view, onclick) {
      const mark = document.createElement('span');
      mark.className = 'mv-fold-placeholder';
      mark.textContent = '…';
      mark.title = text(view, 'details.expand');
      mark.setAttribute('role', 'button');
      mark.setAttribute('aria-label', mark.title);
      mark.addEventListener('click', onclick);
      return mark;
    },
  }),
  foldMarks,
  EditorView.atomicRanges.of((view) => skippedRanges(view.state)),
  openInsteadOfDeleting,
  openWhenTouched,
];
