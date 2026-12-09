// Small widgets that stand in for Markdown syntax: bullets, rules, check boxes, images, code labels,
// the title of an alert, the number of a footnote and the line break of HTML.
import { EditorView, WidgetType } from '@codemirror/view';
import { environment, text } from '../environment';
import { imageElement } from '../inlineRender';
import type { AlertKind } from '../livePreview/alerts';

class BulletWidget extends WidgetType {
  override eq(): boolean {
    return true;
  }

  toDOM(): HTMLElement {
    const bullet = document.createElement('span');
    bullet.className = 'mv-bullet';
    bullet.textContent = '•';
    bullet.setAttribute('aria-hidden', 'true');
    return bullet;
  }
}

class RuleWidget extends WidgetType {
  override eq(): boolean {
    return true;
  }

  toDOM(): HTMLElement {
    const rule = document.createElement('span');
    rule.className = 'mv-rule';
    rule.setAttribute('role', 'separator');
    return rule;
  }
}

/** The line break a "<br>" in the middle of a line asks for. */
class LineBreakWidget extends WidgetType {
  override eq(): boolean {
    return true;
  }

  toDOM(): HTMLElement {
    const wrap = document.createElement('span');
    wrap.className = 'mv-br';
    wrap.append(document.createElement('br'));
    return wrap;
  }
}

export const bulletWidget = new BulletWidget();
export const ruleWidget = new RuleWidget();
export const breakWidget = new LineBreakWidget();

/** Label shown in place of the opening fence of a code block. */
export class FenceWidget extends WidgetType {
  constructor(readonly language: string) {
    super();
  }

  override eq(other: FenceWidget): boolean {
    return other.language === this.language;
  }

  toDOM(): HTMLElement {
    const label = document.createElement('span');
    label.className = 'mv-fence-label';
    label.textContent = this.language;
    return label;
  }
}

/** Check box of a task list item. Clicking it rewrites the "[ ]" or "[x]" it stands for. */
export class CheckboxWidget extends WidgetType {
  constructor(
    readonly checked: boolean,
    /** True when the document may not be changed from here (reading mode, read-only document). */
    readonly locked: boolean,
  ) {
    super();
  }

  override eq(other: CheckboxWidget): boolean {
    return other.checked === this.checked && other.locked === this.locked;
  }

  toDOM(view: EditorView): HTMLElement {
    const wrap = document.createElement('span');
    wrap.className = 'mv-task';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = this.checked;
    box.disabled = this.locked;
    box.setAttribute('aria-label', text(view, 'task.label'));
    box.addEventListener('mousedown', (event) => event.preventDefault());
    box.addEventListener('click', (event) => {
      event.preventDefault();
      if (this.locked || view.state.readOnly) return;
      const position = view.posAtDOM(wrap);
      if (!/^\[[ xX]\]$/.test(view.state.doc.sliceString(position, position + 3))) return;
      view.dispatch({
        changes: { from: position + 1, to: position + 2, insert: this.checked ? ' ' : 'x' },
        userEvent: 'input',
      });
    });
    wrap.append(box);
    return wrap;
  }

  override ignoreEvent(): boolean {
    return true;
  }
}

/** The title shown in place of the marker of an alert ("[!NOTE]"), in the language of the page. */
export class AlertTitleWidget extends WidgetType {
  constructor(readonly kind: AlertKind) {
    super();
  }

  override eq(other: AlertTitleWidget): boolean {
    return other.kind === this.kind;
  }

  toDOM(view: EditorView): HTMLElement {
    const title = document.createElement('span');
    title.className = 'mv-alert-title';
    title.textContent = text(view, `alert.${this.kind}`);
    return title;
  }

  // A click lands in the editor: the cursor goes to the line and the marker shows up.
  override ignoreEvent(): boolean {
    return false;
  }
}

/**
 * The number of a footnote: raised, where the text refers to the note, and in front of the note
 * itself. It carries the address of the other end, which a click follows as it follows a link.
 */
export class FootnoteWidget extends WidgetType {
  constructor(
    readonly number: number,
    /** True in front of the note; false where the text refers to it. */
    readonly ofNote: boolean,
    readonly href: string,
    readonly title: string,
  ) {
    super();
  }

  override eq(other: FootnoteWidget): boolean {
    return other.number === this.number && other.ofNote === this.ofNote && other.href === this.href && other.title === this.title;
  }

  toDOM(view: EditorView): HTMLElement {
    const mark = document.createElement(this.ofNote ? 'span' : 'sup');
    mark.className = this.ofNote ? 'mv-footnote-label' : 'mv-footnote-ref';
    mark.textContent = this.ofNote ? `${this.number}.` : String(this.number);
    mark.dataset.href = this.href;
    mark.title = this.title;
    mark.setAttribute('aria-label', this.ofNote ? text(view, 'footnote.back') : text(view, 'footnote.reference').replace('{0}', String(this.number)));
    return mark;
  }

  // A plain click lands in the editor, and the label shows up to be edited.
  override ignoreEvent(): boolean {
    return false;
  }
}

/** The picture an image reference points to, or an "<img>" of HTML, which may also say its size. */
export class ImageWidget extends WidgetType {
  constructor(
    readonly source: string,
    readonly alt: string,
    /** As a style takes them ("200px", "50%"); empty for the size of the picture itself. */
    readonly width = '',
    readonly height = '',
    readonly title = '',
  ) {
    super();
  }

  override eq(other: ImageWidget): boolean {
    return (
      other.source === this.source &&
      other.alt === this.alt &&
      other.width === this.width &&
      other.height === this.height &&
      other.title === this.title
    );
  }

  toDOM(view: EditorView): HTMLElement {
    const wrap = document.createElement('span');
    wrap.className = 'mv-image-wrap';
    // A share of the width is a share of the line: the frame takes it, and the picture fills the frame.
    const share = this.width.endsWith('%');
    if (share) wrap.style.width = this.width;
    wrap.append(
      imageElement(this.source, this.alt, view.state.facet(environment), () => view.requestMeasure(), {
        title: this.title,
        width: share ? '100%' : this.width,
        height: this.height,
      }),
    );
    return wrap;
  }

  // A click lands in the editor: the cursor moves next to the image and its source shows up.
  override ignoreEvent(): boolean {
    return false;
  }
}
