// In reading mode the footnotes of the document are shown as a page that is read has them:
// gathered at its end, in the order of their numbers. The lines each note is written on are not
// shown, and a block after the last line of the document shows them all (see noteParts.ts).
// While the document is edited nothing of this is done: a note is edited where it is written.
//
// Hiding whole lines changes the height of the document, so these decorations come from a state
// field (the editor needs them before it decides what is visible). The field looks only at what
// may hold a note, and only when the document, what was read of it or the mode changed.
import { syntaxTree } from '@codemirror/language';
import { StateField, type EditorState, type Range, type Transaction } from '@codemirror/state';
import { Decoration, EditorView, type DecorationSet } from '@codemirror/view';
import { readingMode } from '../environment';
import { gatheredNotes, noteLines } from '../noteParts';
import { GatheredNotesWidget, type ShownNote } from '../widgets/notes';
import { footnoteField, NO_FOOTNOTES, type Footnotes } from './footnotes';

export interface GatheredState {
  /** The notes shown at the end of the document, in the order of their numbers. */
  notes: readonly ShownNote[];
  decorations: DecorationSet;
  /** Ranges the cursor skips: the lines of the notes that are not shown, with the line breaks around them. */
  atomic: DecorationSet;
}

const NOTHING: GatheredState = { notes: [], decorations: Decoration.none, atomic: Decoration.none };
const atomicMark = Decoration.mark({});
/** Whole lines taken out of sight, with nothing in their place. */
const hiddenLines = Decoration.replace({ block: true });

function footnotes(state: EditorState): Footnotes {
  return state.field(footnoteField, false) ?? NO_FOOTNOTES;
}

function build(state: EditorState): GatheredState {
  if (!state.facet(readingMode)) return NOTHING;
  const found = gatheredNotes(syntaxTree(state), (from, to) => state.sliceDoc(from, to), footnotes(state));
  if (found.length === 0) return NOTHING;
  const { doc } = state;
  const notes = found.map((note): ShownNote => ({ number: note.number, label: note.label, from: note.from, source: state.sliceDoc(note.from, note.to) }));
  const decorations: Range<Decoration>[] = [];
  const atomic: Range<Decoration>[] = [];
  for (const { from, to } of noteLines(doc, found)) {
    decorations.push(hiddenLines.range(from, to));
    atomic.push(atomicMark.range(Math.max(0, from - 1), Math.min(doc.length, to + 1)));
  }
  decorations.push(Decoration.widget({ widget: new GatheredNotesWidget(notes), block: true, side: 1 }).range(doc.length));
  return { notes, decorations: Decoration.set(decorations, true), atomic: Decoration.set(atomic, true) };
}

function update(value: GatheredState, transaction: Transaction): GatheredState {
  const { state, startState } = transaction;
  const reading = state.facet(readingMode);
  if (!reading && value === NOTHING) return value;
  // The notes change only with the document; what was read of it also grows by itself, in a long one.
  const changed = transaction.docChanged || reading !== startState.facet(readingMode) || syntaxTree(state) !== syntaxTree(startState);
  return changed ? build(state) : value;
}

/** The notes gathered at the end of the document while it is read. */
export const gatheredField = StateField.define<GatheredState>({
  create: build,
  update,
  provide: (field) => [
    EditorView.decorations.from(field, (value) => value.decorations),
    EditorView.atomicRanges.of((view) => view.state.field(field).atomic),
  ],
});
