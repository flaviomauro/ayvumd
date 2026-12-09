// A line lit up for a moment: where a click on a footnote took the reader, when nothing else
// shows it (the view may not even have had to scroll).
import { StateEffect, StateField } from '@codemirror/state';
import { Decoration, EditorView, type DecorationSet } from '@codemirror/view';

/** Lights up the line of this position; a negative position puts the light out. */
export const flashAt = StateEffect.define<number>();

const lit = Decoration.line({ class: 'mv-flash' });

export const flashField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(value, transaction) {
    let next = value.map(transaction.changes);
    for (const effect of transaction.effects) {
      if (!effect.is(flashAt)) continue;
      const position = effect.value;
      next = position < 0 ? Decoration.none : Decoration.set([lit.range(transaction.state.doc.lineAt(Math.min(position, transaction.state.doc.length)).from)]);
    }
    return next;
  },
  provide: (field) => EditorView.decorations.from(field),
});
