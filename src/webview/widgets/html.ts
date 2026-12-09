// What stands for HTML written on lines of its own: the drawing of a block whose elements are
// all on the closed list, and the summary of a section that opens and closes.
//
// Nothing here is handed to an HTML parser. The text was read by hand (htmlSubset.ts) into a
// small tree, and the page is given elements created one by one, each with a name from a fixed
// set and with no attribute taken from the document but the ones listed there.
import { EditorView, WidgetType } from '@codemirror/view';
import { environment, isLinkClick, text, type Environment } from '../environment';
import { isVisible, parseFragment, readOpener, type HtmlCell, type HtmlPart, type HtmlTable } from '../htmlSubset';
import { listElement, toDom, type InlineNode } from '../inlineRender';
import { toggleSection } from '../livePreview/effects';
import { leadLength, sameNest, type Nest } from '../nest';
import { setIn } from './nest';

function isBlock(part: HtmlPart): part is Exclude<HtmlPart, InlineNode> {
  return typeof part !== 'string' && ('align' in part || 'items' in part || part.tag === 'details' || part.tag === 'pre' || part.tag === 'table');
}

/** A table written as HTML: its caption, and its rows in the part of the table each one is of. */
function tableElement(table: HtmlTable, env: Environment, onResize?: () => void): HTMLElement {
  // What holds the table lets it be scrolled sideways when it is wider than the text.
  const wrap = document.createElement('div');
  wrap.className = table.centered ? 'mv-html-table-wrap mv-html-table-centered' : 'mv-html-table-wrap';
  const element = document.createElement('table');
  element.className = 'mv-html-table';
  if (table.caption) {
    const caption = document.createElement('caption');
    caption.append(partsToDom(table.caption, env, onResize));
    element.append(caption);
  }
  const group = (name: 'thead' | 'tbody' | 'tfoot', rows: readonly HtmlCell[][]): void => {
    if (rows.length === 0) return;
    const section = document.createElement(name);
    for (const cells of rows) {
      const row = document.createElement('tr');
      for (const cell of cells) {
        // One of two names, and two numbers: nothing else of the cell is taken from the document.
        const box = document.createElement(cell.header ? 'th' : 'td');
        if (cell.align) box.className = `mv-align-${cell.align}`;
        if (cell.columns > 1) box.colSpan = cell.columns;
        if (cell.rows > 1) box.rowSpan = cell.rows;
        box.append(partsToDom(cell.children, env, onResize));
        row.append(box);
      }
      section.append(row);
    }
    element.append(section);
  };
  group('thead', table.head);
  group('tbody', table.body);
  group('tfoot', table.foot);
  wrap.append(element);
  return wrap;
}

/** Builds the elements of a tree read from HTML. `onResize` is called when what was built changes its height. */
export function partsToDom(parts: readonly HtmlPart[], env: Environment, onResize?: () => void): DocumentFragment {
  const fragment = document.createDocumentFragment();
  let run: InlineNode[] = [];
  const flush = (): void => {
    if (run.length > 0) fragment.append(toDom(run, env, onResize));
    run = [];
  };
  for (const part of parts) {
    if (!isBlock(part)) {
      run.push(part);
      continue;
    }
    flush();
    if (part.tag === 'details') {
      const details = document.createElement('details');
      details.open = part.open;
      details.addEventListener('toggle', () => onResize?.());
      if (part.summary) {
        const summary = document.createElement('summary');
        summary.append(partsToDom(part.summary, env, onResize));
        details.append(summary);
      }
      details.append(partsToDom(part.children, env, onResize));
      fragment.append(details);
    } else if (part.tag === 'table') {
      fragment.append(tableElement(part, env, onResize));
    } else if (part.tag === 'pre') {
      const pre = document.createElement('pre');
      pre.className = 'mv-html-pre';
      pre.append(toDom(part.children, env, onResize));
      fragment.append(pre);
    } else if ('items' in part) {
      fragment.append(listElement(part, (item: HtmlPart[]) => partsToDom(item, env, onResize)));
    } else {
      // A paragraph, a division or a heading: one of a fixed set of names.
      const element = document.createElement(part.tag);
      if (part.align) element.className = `mv-align-${part.align}`;
      element.append(partsToDom(part.children, env, onResize));
      fragment.append(element);
    }
  }
  flush();
  return fragment;
}

/** The link an event happened on, if any: what is drawn for one carries its address. */
export function linkOf(event: Event): string | null {
  const link = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-href]') : null;
  return link?.dataset.href ?? null;
}

/**
 * A block of HTML, drawn. It replaces its lines while the cursor is elsewhere and sits below
 * them while they are being edited, as a diagram does.
 */
export class HtmlWidget extends WidgetType {
  constructor(
    /** The HTML of the block, as written. */
    readonly source: string,
    /** True for the drawing shown below the code being edited. */
    readonly live: boolean,
    /** True when the block may not be opened for editing (reading mode, read-only document). */
    readonly locked: boolean,
    /** Where the block stands, when it is inside lists and quotes. */
    readonly nest?: Nest,
  ) {
    super();
  }

  override eq(other: HtmlWidget): boolean {
    return other.source === this.source && other.live === this.live && other.locked === this.locked && sameNest(other.nest, this.nest);
  }

  toDOM(view: EditorView): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = this.live ? 'mv-html-block mv-html-live' : 'mv-html-block';
    const env = view.state.facet(environment);
    const parts = parseFragment(this.source);
    // The block was read before it was given a drawing; text that cannot be read is shown as it is.
    if (parts) wrap.append(partsToDom(parts, env, () => view.requestMeasure()));
    else wrap.textContent = this.source;

    wrap.addEventListener('click', (event) => {
      const href = linkOf(event);
      if (href === null || !(this.locked || isLinkClick(event, env))) return;
      event.preventDefault();
      env.openLink(href);
    });
    if (!this.live && !this.locked) {
      wrap.title = text(view, 'html.edit');
      wrap.addEventListener('mousedown', (event) => {
        if (event.button !== 0 || !(event.target instanceof Element)) return;
        // A section written inside the block opens and closes by itself; a link is followed by the click.
        if (event.target.closest('summary') || (linkOf(event) !== null && isLinkClick(event, env))) return;
        event.preventDefault();
        if (view.state.readOnly) return;
        // The start of the code, past what a nested block has before it.
        const line = view.state.doc.lineAt(view.posAtDOM(wrap));
        view.dispatch({ selection: { anchor: line.from + leadLength(line.text) } });
        view.focus();
      });
    }
    return setIn(wrap, this.nest);
  }

  override ignoreEvent(): boolean {
    return true;
  }
}

/**
 * The first lines of a section that opens and closes ("<details>" and its "<summary>"), drawn
 * as the summary with a mark in front of it. A click on the mark opens or closes the section;
 * while editing, a click on the summary puts the cursor in its text.
 */
export class SectionWidget extends WidgetType {
  constructor(
    /** The lines that start the section, as written. */
    readonly source: string,
    readonly open: boolean,
    /** True when nothing may be edited (reading mode, read-only document): the whole line opens and closes. */
    readonly locked: boolean,
    /** Where the section stands, when it is inside lists and quotes. */
    readonly nest?: Nest,
  ) {
    super();
  }

  override eq(other: SectionWidget): boolean {
    return other.source === this.source && other.open === this.open && other.locked === this.locked && sameNest(other.nest, this.nest);
  }

  toDOM(view: EditorView): HTMLElement {
    const env = view.state.facet(environment);
    const row = document.createElement('div');
    row.className = this.open ? 'mv-details mv-details-open' : 'mv-details';
    const mark = document.createElement('span');
    mark.className = 'mv-details-toggle';
    mark.setAttribute('role', 'button');
    mark.setAttribute('aria-expanded', String(this.open));
    mark.title = text(view, this.open ? 'details.collapse' : 'details.expand');
    mark.setAttribute('aria-label', mark.title);
    const summary = document.createElement('span');
    summary.className = 'mv-details-summary';
    const opener = readOpener(this.source);
    // A section without a summary, or with one that shows nothing, is given the usual name of one.
    if (opener && isVisible(opener.summary)) summary.append(partsToDom(opener.summary, env, () => view.requestMeasure()));
    else summary.textContent = text(view, 'details.summary');
    row.append(mark, summary);

    row.addEventListener('mousedown', (event) => {
      if (event.button !== 0 || !this.toggles(event)) return;
      event.preventDefault();
      // Where the link of a summary is followed, the click is for the link.
      if (this.locked && linkOf(event) !== null) return;
      view.dispatch({ effects: toggleSection.of(view.posAtDOM(row)) });
    });
    if (this.locked) {
      row.addEventListener('click', (event) => {
        const href = linkOf(event);
        if (href === null) return;
        event.preventDefault();
        env.openLink(href);
      });
    }
    return setIn(row, this.nest);
  }

  /** True for a click that opens or closes the section: on the mark or, where nothing is edited, anywhere on the line. */
  private toggles(event: Event): boolean {
    return this.locked || (event.target instanceof Element && event.target.closest('.mv-details-toggle') !== null);
  }

  // Any other click lands in the editor: the cursor goes to the lines of the summary, which show up as text.
  override ignoreEvent(event: Event): boolean {
    return this.toggles(event);
  }
}
