// How the keyboard behaves around the drawn front matter, tables, diagrams and sections that open and close.
//
// A drawn block hides several lines of text behind one widget, so the plain text behaviour of some
// keys would damage it without the user seeing why: typing next to a table would add to its first
// or last row, and Backspace after it would delete it whole. These rules replace that behaviour.

import { EditorSelection, EditorState, type Extension } from '@codemirror/state';
import { EditorView, type Command, type KeyBinding } from '@codemirror/view';
import { readingMode } from '../environment';
import { HEADER } from '../tableModel';
import { frontMatterControllerAt } from '../widgets/frontMatter';
import { tableControllerAt } from '../widgets/table';
import { blockAt, blockField, blocksNear, isDrawn, sectionOpen, type Block } from './blocks';
import { toggleSection } from './effects';
import { foldAtCursor, unfoldAtCursor } from './folding';

/** True for the blocks edited field by field: the front matter and the tables. */
function hasFields(block: Block): boolean {
  return block.kind === 'frontmatter' || block.kind === 'table';
}

/** Blocks around `position` that are currently drawn (not open as text). */
function drawnNear(state: EditorState, position: number): Block[] {
  return blocksNear(state.field(blockField).blocks, position).filter((block) => isDrawn(state, block));
}

/** Up and Down step into a table, or up into the front matter, instead of jumping over it. */
function enterTable(forward: boolean): Command {
  return (view) => {
    const { state } = view;
    const { main } = state.selection;
    if (!main.empty || state.readOnly || state.facet(readingMode)) return false;
    const target = view.moveVertically(main, forward).head;
    const { blocks } = state.field(blockField);
    const crossed = (block: Block): boolean => {
      if (!hasFields(block) || !isDrawn(state, block)) return false;
      if (forward) return main.head < block.from && target >= block.to;
      // Nothing is above the front matter: going up from the line below it ends inside it.
      return main.head > block.to && target <= (block.kind === 'table' ? block.from : block.to);
    };
    const found = forward ? blocks.find(crossed) : [...blocks].reverse().find(crossed);
    if (!found) return false;
    if (found.kind === 'frontmatter') return frontMatterControllerAt(view, found.from)?.enter(forward ? 'first' : 'last') ?? false;
    const controller = tableControllerAt(view, found.from);
    if (!controller) return false;
    controller.startEdit(forward ? HEADER : controller.lastRow, 0);
    return true;
  };
}

/**
 * Backspace right after a block, or Delete right before it: a table or the front matter is
 * selected first (a second press deletes it); a diagram opens for editing with the cursor at that
 * end of its code.
 */
function approach(backward: boolean): Command {
  return (view) => {
    const { state } = view;
    const { main } = state.selection;
    if (!main.empty || state.readOnly) return false;
    const position = main.head;
    for (const block of drawnNear(state, position)) {
      const whole = hasFields(block);
      const adjacent = backward
        ? position === block.to + 1 || (whole && position === block.to)
        : position === block.from - 1 || (whole && position === block.from);
      if (!adjacent) continue;
      view.dispatch({
        selection: whole ? EditorSelection.range(block.from, block.to) : EditorSelection.cursor(backward ? block.to : block.from),
        scrollIntoView: true,
      });
      return true;
    }
    return false;
  };
}

/** Enter at the end of a table starts a paragraph below it, separated by an empty line. */
const breakAfterTable: Command = (view) => {
  const { state } = view;
  const { main } = state.selection;
  if (!main.empty || state.readOnly) return false;
  const table = drawnNear(state, main.head).find((block) => block.kind === 'table' && block.to === main.head);
  if (!table) return false;
  view.dispatch({
    changes: { from: main.head, insert: '\n\n' },
    selection: { anchor: main.head + 2 },
    userEvent: 'input',
    scrollIntoView: true,
  });
  return true;
};

/**
 * Closes the section ("<details>") the cursor is in: the innermost one that is open. The cursor
 * goes to the end of its first lines, which stay in sight and from where it can be opened again.
 */
const closeSection: Command = (view) => {
  const { state } = view;
  const field = state.field(blockField, false);
  if (!field) return false;
  const { head } = state.selection.main;
  let section: Block | undefined;
  for (const block of field.blocks) {
    if (block.from > head) break;
    if (block.kind === 'details' && block.end !== undefined && head <= block.end && sectionOpen(field.chosen, block)) section = block;
  }
  if (!section) return false;
  view.dispatch({ effects: toggleSection.of(section.from), selection: { anchor: section.to }, scrollIntoView: true });
  return true;
};

/** Opens the closed section whose first lines the cursor is on. */
const openSection: Command = (view) => {
  const { state } = view;
  const field = state.field(blockField, false);
  const section = field ? blockAt(field.blocks, state.selection.main.head) : undefined;
  if (!field || !section || section.kind !== 'details' || section.end === undefined || sectionOpen(field.chosen, section)) return false;
  view.dispatch({ effects: toggleSection.of(section.from) });
  return true;
};

/**
 * The key that folds: it closes the section ("<details>") the cursor is in and, outside one,
 * folds the heading whose section the cursor is in. The key that unfolds opens what the cursor is on.
 */
const fold: Command = (view) => closeSection(view) || foldAtCursor(view);
const unfold: Command = (view) => openSection(view) || unfoldAtCursor(view);

export const blockKeymap: readonly KeyBinding[] = [
  { key: 'ArrowDown', run: enterTable(true) },
  { key: 'ArrowUp', run: enterTable(false) },
  { key: 'Backspace', run: approach(true) },
  { key: 'Delete', run: approach(false) },
  { key: 'Enter', run: breakAfterTable },
  // The keys that fold and unfold in VS Code: the mark in front of a summary is for the mouse only.
  { key: 'Ctrl-Shift-[', mac: 'Cmd-Alt-[', run: fold },
  { key: 'Ctrl-Shift-]', mac: 'Cmd-Alt-]', run: unfold },
  // The same keys by what they type with Shift held. A bracket is otherwise found by the number
  // of its key, which is the number the American keyboard gives it: on a keyboard that has the
  // brackets elsewhere (the Brazilian one, on Windows) one bracket would be taken for the other.
  { win: 'Ctrl-{', linux: 'Ctrl-{', run: fold },
  { win: 'Ctrl-}', linux: 'Ctrl-}', run: unfold },
];

/**
 * Text typed right before a table, right after it, or on the empty line below it would become
 * part of the table. It is placed in a paragraph of its own instead. So is text typed at the end
 * of the line that closes the front matter, which would open it again.
 */
export function typeNextToTable(view: EditorView, from: number, to: number, typed: string): boolean {
  if (from !== to || typed.includes('\n')) return false;
  const { state } = view;
  for (const block of drawnNear(state, from)) {
    if (block.kind === 'frontmatter' && from <= block.to) {
      view.dispatch({
        changes: { from: block.to, insert: `\n\n${typed}` },
        selection: { anchor: block.to + 2 + typed.length },
        userEvent: 'input.type',
        scrollIntoView: true,
      });
      return true;
    }
    if (block.kind !== 'table') continue;
    let insert: string | null = null;
    let cursor = from;
    if (from === block.from) {
      insert = `${typed}\n\n`;
      cursor = from + typed.length;
    } else if (from === block.to) {
      insert = `\n\n${typed}`;
      cursor = from + 2 + typed.length;
    } else if (from === block.to + 1 && state.doc.lineAt(from).length === 0) {
      insert = `\n${typed}`;
      cursor = from + 1 + typed.length;
    }
    if (insert === null) continue;
    view.dispatch({ changes: { from, insert }, selection: { anchor: cursor }, userEvent: 'input.type', scrollIntoView: true });
    return true;
  }
  return false;
}

export const typingNextToTables: Extension = EditorView.inputHandler.of(typeNextToTable);

/**
 * A section that closes hides what it holds. A cursor that was in there goes to the first place
 * after the section, where what is typed next is seen; at the end of the document, to the place
 * before the section.
 */
export const cursorOutOfClosedSection: Extension = EditorState.transactionFilter.of((transaction) => {
  if (transaction.docChanged || !transaction.effects.some((effect) => effect.is(toggleSection))) return transaction;
  const { startState } = transaction;
  const field = startState.field(blockField, false);
  if (!field) return transaction;
  const { main } = transaction.newSelection;
  for (const effect of transaction.effects) {
    if (!effect.is(toggleSection)) continue;
    const section = blockAt(field.blocks, effect.value);
    if (!section || section.kind !== 'details' || section.end === undefined || !sectionOpen(field.chosen, section)) continue;
    if (main.to <= section.to || main.from > section.end) continue;
    const anchor = section.end < startState.doc.length ? section.end + 1 : section.from > 0 ? section.from - 1 : section.to;
    return [transaction, { selection: { anchor }, sequential: true }];
  }
  return transaction;
});

/**
 * The drawn front matter is the first thing of the document: nothing can be written before it,
 * and what is in it is edited in its fields. A cursor that ends up there - Home, a click above
 * the table, the place another editor of the document was at - goes to the first place after it.
 */
export const cursorAfterFrontMatter: Extension = EditorState.transactionFilter.of((transaction) => {
  if (!transaction.selection && !transaction.docChanged) return transaction;
  const { main } = transaction.newSelection;
  if (!main.empty) return transaction;
  // A front matter opens on a first line of three dashes. Without one there is nothing to stay
  // out of, and the state this transaction leads to is not asked for before its time.
  if (transaction.newDoc.line(1).text !== '---') return transaction;
  const { state } = transaction;
  const first = state.field(blockField, false)?.blocks[0];
  if (!first || first.kind !== 'frontmatter' || main.head > first.to || !isDrawn(state, first)) return transaction;
  const after = Math.min(state.doc.length, first.to + 1);
  return main.head === after ? transaction : [transaction, { selection: { anchor: after }, sequential: true }];
});
