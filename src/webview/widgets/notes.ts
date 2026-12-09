// The footnotes of the document, gathered at its end: what a page that is read shows in place
// of each note where it is written (see livePreview/gathered.ts).
import { syntaxTree } from '@codemirror/language';
import { WidgetType, type EditorView } from '@codemirror/view';
import { environment, text } from '../environment';
import { footnoteAddress, footnoteField, NO_FOOTNOTES } from '../livePreview/footnotes';
import { NO_REFERENCES, referenceField } from '../livePreview/references';
import { noteAt, noteParts } from '../noteParts';
import { linkOf, partsToDom } from './html';

/** A note as the end of the document shows it. */
export interface ShownNote {
  number: number;
  label: string;
  /** Where the note starts in the document. */
  from: number;
  /** The note as it is written: what is shown is another when this is. */
  source: string;
}

export class GatheredNotesWidget extends WidgetType {
  constructor(readonly notes: readonly ShownNote[]) {
    super();
  }

  override eq(other: GatheredNotesWidget): boolean {
    // Where a note is written does not change what is shown of it.
    return (
      other.notes.length === this.notes.length &&
      other.notes.every((note, index) => {
        const mine = this.notes[index]!;
        return note.number === mine.number && note.label === mine.label && note.source === mine.source;
      })
    );
  }

  toDOM(view: EditorView): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'mv-footnotes';
    const { state } = view;
    const env = state.facet(environment);
    const tree = syntaxTree(state);
    const source = state.doc.toString();
    const references = state.field(referenceField, false) ?? NO_REFERENCES;
    const footnotes = state.field(footnoteField, false) ?? NO_FOOTNOTES;
    const back = text(view, 'footnote.back');
    for (const note of this.notes) {
      const row = document.createElement('div');
      row.className = 'mv-footnotes-note';
      row.dataset.note = note.label;
      // The number leads back to where the text first refers to the note, as it does in front of a note.
      const number = document.createElement('span');
      number.className = 'mv-footnote-label';
      number.textContent = `${note.number}.`;
      number.dataset.href = footnoteAddress(note.label, true);
      number.title = back;
      number.setAttribute('aria-label', back);
      const body = document.createElement('div');
      body.className = 'mv-footnotes-text';
      const read = noteAt(tree, note.from);
      // A note the document no longer has as it was read is shown as it is written.
      if (read) body.append(partsToDom(noteParts(read, source, references, footnotes), env, () => view.requestMeasure()));
      else body.textContent = note.source;
      row.append(number, body);
      wrap.append(row);
    }
    // Nothing is edited where this is shown: a click follows a link, as everywhere on the page then.
    wrap.addEventListener('click', (event) => {
      const href = linkOf(event);
      if (href === null) return;
      event.preventDefault();
      env.openLink(href);
    });
    return wrap;
  }

  override ignoreEvent(): boolean {
    return true;
  }
}

/** The note of this label among the ones gathered at the end of the page, once it is drawn there. */
export function gatheredNoteElement(view: EditorView, label: string): HTMLElement | null {
  for (const row of view.dom.querySelectorAll<HTMLElement>('.mv-footnotes-note')) {
    if (row.dataset.note === label) return row;
  }
  return null;
}
