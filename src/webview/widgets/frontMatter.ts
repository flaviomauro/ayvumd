// The YAML front matter drawn as a table of properties, edited field by field.
//
// Like the table widget, this one never holds document positions: when something has to change it
// asks the editor where it is, checks that the text there is still the front matter it was built
// from, and dispatches the smallest change computed by `frontMatter`.

import { EditorView, WidgetType } from '@codemirror/view';
import { environment, text, type Environment } from '../environment';
import {
  deleteRow,
  editText,
  insertRowAfter,
  isEditable,
  isMultiline,
  listItems,
  parseFrontMatter,
  setKey,
  setList,
  setValue,
  toggle,
  type FrontMatter,
} from '../frontMatter';
import { editBlockSource } from '../livePreview/effects';
import type { TextChange } from '../tableModel';
import { BlockMenu, type MenuItem } from './menu';

type Action = 'insert' | 'delete' | 'editSource';

/** The two columns of the table: the name of a property and its value. */
const KEY = 0;
const VALUE = 1;

const ROW_HEIGHT = 28;
const controllers = new WeakMap<HTMLElement, FrontMatterController>();

interface CellRef {
  row: number;
  column: number;
}

/** What was typed in a cell. The page may write a line break as an element instead of a character. */
function typedText(cell: HTMLElement): string {
  let typed = '';
  for (const node of cell.childNodes) typed += node.nodeName === 'BR' ? '\n' : (node.textContent ?? '');
  return typed;
}

export class FrontMatterWidget extends WidgetType {
  constructor(
    /** The block as it is written, from its opening line to its closing line. */
    readonly source: string,
    readonly reading: boolean,
    readonly selected: boolean,
  ) {
    super();
  }

  override eq(other: FrontMatterWidget): boolean {
    return other.source === this.source && other.reading === this.reading && other.selected === this.selected;
  }

  override get estimatedHeight(): number {
    let lines = 1;
    for (let index = 0; index < this.source.length; index++) if (this.source.charCodeAt(index) === 10) lines++;
    return Math.max(1, lines - 2) * ROW_HEIGHT;
  }

  toDOM(view: EditorView): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = this.selected ? 'mv-frontmatter-wrap mv-selected' : 'mv-frontmatter-wrap';
    const model = parseFrontMatter(this.source);
    if (!model) {
      // Not drawn at all in that case (see blocks.ts); this is only what a stale drawing would show.
      wrap.classList.add('mv-frontmatter-raw');
      wrap.textContent = this.source;
      return wrap;
    }
    controllers.set(wrap, new FrontMatterController(view, wrap, model, this.reading || view.state.readOnly));
    return wrap;
  }

  override ignoreEvent(): boolean {
    return true;
  }

  override destroy(dom: HTMLElement): void {
    controllers.get(dom)?.destroy();
  }
}

/** The controller of the front matter drawn at this document position, if it is on screen. */
export function frontMatterControllerAt(view: EditorView, position: number): FrontMatterController | null {
  for (const wrap of view.contentDOM.querySelectorAll<HTMLElement>('.mv-frontmatter-wrap')) {
    const controller = controllers.get(wrap);
    if (controller && controller.position() === position) return controller;
  }
  return null;
}

export class FrontMatterController {
  /** The cell being typed in, or the check box that has the focus (`box`). */
  private editing: (CellRef & { cell: HTMLElement; original: string; box: HTMLInputElement | null }) | null = null;
  /** The cell the focus is in or was last in; none once the focus has left the table. */
  private current: CellRef | null = null;

  destroy(): void {
    this.menu?.close();
  }
  /** Position of the front matter when this drawing was replaced by a newer one. */
  private replacedAt = -1;
  private readonly env: Environment;
  /** The menu of the table; none when the document cannot be changed. */
  private readonly menu: BlockMenu | null = null;

  constructor(
    private readonly view: EditorView,
    private readonly wrap: HTMLElement,
    private readonly model: FrontMatter,
    private readonly locked: boolean,
  ) {
    this.env = view.state.facet(environment);
    const drawn = this.render();
    if (drawn) wrap.append(drawn);
    else wrap.classList.add('mv-frontmatter-blank');
    if (locked) return;
    this.menu = new BlockMenu(
      wrap,
      text(view, 'frontMatter.menu'),
      () => this.menuItems(),
      (action) => this.run(action as Action),
    );
    wrap.append(this.menu.button());
    wrap.addEventListener('mousedown', (event) => this.onMouseDown(event));
    wrap.addEventListener('keydown', (event) => this.onKeyDown(event));
    wrap.addEventListener('focusout', (event) => this.onFocusOut(event));
  }

  /** Document position of the front matter, or -1 when this drawing is no longer in the editor. */
  position(): number {
    if (!this.wrap.isConnected) return -1;
    try {
      return this.view.posAtDOM(this.wrap);
    } catch {
      return -1;
    }
  }

  /**
   * Puts the focus in a cell: one that is typed in opens for editing, with its text selected when
   * `select` says so; a check box takes the focus. Whatever was being edited is committed first.
   */
  startEdit(row: number, column: number, select = false): void {
    if (this.locked) return;
    this.menu?.close(); // its entries were for the row the focus was in
    if (this.editing) {
      const base = this.position();
      if (this.commit()) {
        frontMatterControllerAt(this.view, base)?.startEdit(row, column, select);
        return;
      }
    }
    const cell = this.cellAt(row, column);
    if (!cell) return;
    const box = column === VALUE ? cell.querySelector<HTMLInputElement>('input') : null;
    if (!box && !isEditable(this.model, row, column)) return;
    this.current = { row, column };
    this.wrap.classList.add('mv-block-active');
    if (box) {
      this.editing = { row, column, cell, original: '', box };
      box.focus();
      return;
    }
    const original = editText(this.model, row, column);
    this.editing = { row, column, cell, original, box: null };
    cell.textContent = original;
    try {
      cell.contentEditable = 'plaintext-only';
    } catch {
      cell.contentEditable = 'true';
    }
    cell.classList.add('mv-cell-editing');
    cell.focus();
    const selection = window.getSelection();
    if (selection) {
      const range = document.createRange();
      range.selectNodeContents(cell);
      if (!select) range.collapse(false);
      selection.removeAllRanges();
      selection.addRange(range);
    }
  }

  /**
   * Puts the focus in the first cell or in the last one, for the keyboard coming from the text
   * below. False when the table has no cell to be in.
   */
  enter(side: 'first' | 'last'): boolean {
    const stops = this.stops();
    const stop = side === 'first' ? stops[0] : stops[stops.length - 1];
    if (!stop || this.locked) return false;
    this.startEdit(stop.row, stop.column);
    return true;
  }

  /** Moves the cursor of the editor to just after the front matter. */
  leave(): void {
    const base = this.position();
    if (base < 0) return;
    this.current = null;
    this.wrap.classList.remove('mv-block-active');
    const anchor = Math.min(this.view.state.doc.length, base + this.model.source.length + 1);
    this.view.dispatch({ selection: { anchor }, scrollIntoView: true });
    this.view.focus();
  }

  /** For the tests: types `value` into a cell and commits it. */
  setCellText(row: number, column: number, value: string): boolean {
    this.startEdit(row, column);
    if (!this.editing || this.editing.box) return false;
    this.editing.cell.textContent = value;
    return this.commit();
  }

  // -------------------------------------------------------------------------------------------

  /** The table, or the button that adds the first property; nothing for an empty front matter that cannot be changed. */
  private render(): HTMLElement | null {
    const { rows } = this.model;
    if (rows.length === 0) {
      if (this.locked) return null;
      const add = document.createElement('button');
      add.type = 'button';
      add.className = 'mv-properties-add';
      add.textContent = text(this.view, 'frontMatter.insert');
      add.addEventListener('mousedown', (event) => event.preventDefault());
      add.addEventListener('click', () => this.run('insert'));
      return add;
    }
    const table = document.createElement('table');
    table.className = 'mv-properties';
    table.setAttribute('aria-label', text(this.view, 'frontMatter.label'));
    const body = table.createTBody();
    rows.forEach((row, index) => {
      const line = body.insertRow();
      line.className = 'mv-property';
      const key = document.createElement('th');
      key.scope = 'row';
      // A row of a group is set in under the name of the group.
      key.style.paddingLeft = `calc(10px + ${row.depth} * 1.4em)`;
      this.fill(key, index, KEY);
      line.append(key);
      this.fill(line.insertCell(), index, VALUE);
    });
    return table;
  }

  private fill(cell: HTMLElement, index: number, column: number): void {
    const row = this.model.rows[index];
    cell.dataset.row = String(index);
    cell.dataset.column = String(column);
    if (!row) return;
    if (column === KEY) {
      cell.className = row.kind === 'item' ? 'mv-property-key mv-property-bullet' : 'mv-property-key';
      cell.textContent = row.key?.text ?? '•';
      return;
    }
    const { value } = row;
    cell.className = `mv-property-value mv-property-${value.kind}`;
    switch (value.kind) {
      case 'scalar':
        if (value.boolean === null) cell.textContent = value.scalar.text;
        else cell.replaceChildren(this.checkBox(index, value.boolean, row.key?.text ?? ''));
        break;
      case 'list':
        cell.replaceChildren(
          ...value.items.map((item) => {
            const chip = document.createElement('span');
            chip.className = 'mv-chip';
            chip.textContent = item.text;
            return chip;
          }),
        );
        break;
      case 'text':
        cell.textContent = value.shown;
        break;
      case 'raw': {
        const code = document.createElement('code');
        code.textContent = value.text;
        cell.replaceChildren(code);
        break;
      }
      default:
        cell.textContent = '';
    }
  }

  /** The check box of a true-or-false value. The document decides what it shows: a click only asks for the change. */
  private checkBox(index: number, checked: boolean, label: string): HTMLInputElement {
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = checked;
    box.disabled = this.locked;
    box.setAttribute('aria-label', label);
    box.addEventListener('click', (event) => {
      event.preventDefault();
      if (this.locked) return;
      const base = this.position();
      const change = toggle(this.model, index);
      if (change && this.dispatch([change])) frontMatterControllerAt(this.view, base)?.startEdit(index, VALUE);
    });
    return box;
  }

  private cellAt(row: number, column: number): HTMLElement | null {
    return this.wrap.querySelector<HTMLElement>(`[data-row="${row}"][data-column="${column}"]`);
  }

  private cellOf(target: EventTarget | null): (CellRef & { cell: HTMLElement }) | null {
    const cell = target instanceof Element ? target.closest<HTMLElement>('th, td') : null;
    if (!cell || cell.dataset.row === undefined || cell.dataset.column === undefined) return null;
    return { cell, row: Number(cell.dataset.row), column: Number(cell.dataset.column) };
  }

  /** The cells the focus can be in, in the order of the document. */
  private stops(): CellRef[] {
    const stops: CellRef[] = [];
    this.model.rows.forEach((row, index) => {
      if (isEditable(this.model, index, KEY)) stops.push({ row: index, column: KEY });
      const ticked = row.value.kind === 'scalar' && row.value.boolean !== null;
      if (ticked || isEditable(this.model, index, VALUE)) stops.push({ row: index, column: VALUE });
    });
    return stops;
  }

  /** The cell after (1) or before (-1) a cell; in its own column only, when `column` says so. */
  private neighbour(from: CellRef, step: 1 | -1, column: boolean): CellRef | null {
    const stops = this.stops().filter((stop) => !column || stop.column === from.column);
    const index = stops.findIndex((stop) => stop.row === from.row && stop.column === from.column);
    return index < 0 ? null : (stops[index + step] ?? null);
  }

  /** The change for what was typed in a cell; null when it changes nothing. */
  private changeFor(row: number, column: number, typed: string): TextChange | null {
    if (column === KEY) return setKey(this.model, row, typed);
    if (this.model.rows[row]?.value.kind === 'list') return setList(this.model, row, listItems(typed));
    return setValue(this.model, row, typed);
  }

  /** Writes the cell being edited back to the document. True when the document changed. */
  private commit(): boolean {
    const editing = this.editing;
    if (!editing) return false;
    this.editing = null;
    const { cell, row, column, original, box } = editing;
    if (box) return false;
    cell.contentEditable = 'false';
    cell.classList.remove('mv-cell-editing');
    const typed = typedText(cell);
    const change = typed === original ? null : this.changeFor(row, column, typed);
    if (change && this.dispatch([change])) return true;
    this.fill(cell, row, column);
    return false;
  }

  private cancel(): void {
    const editing = this.editing;
    if (!editing) return;
    this.editing = null;
    if (editing.box) return;
    editing.cell.contentEditable = 'false';
    editing.cell.classList.remove('mv-cell-editing');
    this.fill(editing.cell, editing.row, editing.column);
  }

  private dispatch(changes: readonly TextChange[]): boolean {
    const base = this.position();
    const { doc } = this.view.state;
    const { source } = this.model;
    // Never write through a drawing that no longer matches the document.
    if (base < 0 || doc.sliceString(base, base + source.length) !== source) return false;
    this.replacedAt = base;
    this.view.dispatch({
      changes: changes.map((change) => ({ from: base + change.from, to: base + change.to, insert: change.insert })),
      userEvent: 'input',
    });
    return true;
  }

  /** Commits, then continues in the cell `target`, or leaves the table when there is none. */
  private move(target: CellRef | null): void {
    const base = this.position();
    const controller = this.commit() ? frontMatterControllerAt(this.view, base) : this;
    if (!controller) return;
    if (target) controller.startEdit(target.row, target.column);
    else controller.leave();
  }

  /** Shows the front matter as text, with the cursor at a row (or at a position of the block). */
  private editSource(row: number | null, at?: number): void {
    const base = this.position();
    if (base < 0) return;
    const anchor = base + (at ?? (row === null ? undefined : this.model.rows[row]?.from) ?? this.model.bodyFrom);
    this.view.dispatch({ selection: { anchor }, effects: editBlockSource.of(anchor), scrollIntoView: true });
    this.view.focus();
  }

  /** Carries out an entry of the menu on the row the focus is in. */
  private run(action: Action): void {
    const base = this.position();
    const row = this.current?.row ?? null;
    const controller = this.commit() ? frontMatterControllerAt(this.view, base) : this;
    controller?.apply(action, row, base);
  }

  private apply(action: Action, row: number | null, base: number): void {
    const { rows } = this.model;
    if (action === 'editSource') {
      this.editSource(row);
      return;
    }
    if (action === 'delete') {
      const change = row === null ? null : deleteRow(this.model, row);
      if (change && this.dispatch([change])) this.view.focus();
      return;
    }
    // After the row the focus is in; with the focus elsewhere, after the last property.
    let after = row ?? rows.length - 1;
    if (row === null) while (after > 0 && rows[after]!.depth > 0) after--;
    const added = insertRowAfter(this.model, after, text(this.view, 'frontMatter.newKey'));
    if (!added || !this.dispatch([added.change])) return;
    // A new property is named first, with the name it was given selected; a new item is typed in.
    frontMatterControllerAt(this.view, base)?.startNew(added.row);
  }

  /** Opens the row just inserted: its name, or its value when it is an item. */
  startNew(row: number): void {
    const item = this.model.rows[row]?.kind === 'item';
    this.startEdit(row, item ? VALUE : KEY, !item);
  }

  // -------------------------------------------------------------------------------------------
  // Events

  private onMouseDown(event: MouseEvent): void {
    if (event.button !== 0 || this.menu?.holds(event.target)) return;
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLButtonElement) return; // a check box, the button of an empty table
    const target = this.cellOf(event.target);
    if (!target || target.cell === this.editing?.cell) return; // inside the cell being edited: place the caret
    event.preventDefault();
    // This drawing may already have been replaced by the commit of another cell.
    const controller = this.wrap.isConnected ? this : frontMatterControllerAt(this.view, this.replacedAt);
    controller?.open(target.row, target.column);
  }

  /** What a click on a cell does: it opens for editing, or the nearest cell of its row that can be opened does. */
  private open(row: number, column: number): void {
    const value = this.model.rows[row]?.value;
    if (!value) return;
    if (column === VALUE && (value.kind === 'raw' || (value.kind === 'list' && !isEditable(this.model, row, VALUE)))) {
      // YAML that is not a field is edited as it is written.
      const base = this.position();
      if (this.commit()) frontMatterControllerAt(this.view, base)?.editSource(row, value.from);
      else this.editSource(row, value.from);
      return;
    }
    const stop = isEditable(this.model, row, column) ? column : column === KEY ? VALUE : KEY;
    this.startEdit(row, stop);
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (this.menu?.handleKey(event)) return;
    const editing = this.editing;
    if (!editing || event.isComposing) return;
    const from: CellRef = { row: editing.row, column: editing.column };
    const modifier = event.metaKey || event.ctrlKey;
    // In a cell of several lines Enter and the arrows are for the text; Tab still moves on.
    const lines = !editing.box && editing.column === VALUE && isMultiline(this.model, editing.row);
    let handled = true;
    if (event.key === 'Escape') {
      this.cancel();
      this.leave();
    } else if (event.key === 'Enter' && !modifier && !lines) {
      this.move(this.neighbour(from, 1, true));
    } else if (event.key === 'ArrowDown' && !modifier && !event.shiftKey && !lines) {
      this.move(this.neighbour(from, 1, true));
    } else if (event.key === 'ArrowUp' && !modifier && !event.shiftKey && !lines) {
      const above = this.neighbour(from, -1, true);
      if (above) this.move(above);
    } else if (event.key === 'Tab' && !modifier) {
      if (!event.shiftKey) this.move(this.neighbour(from, 1, false));
      else {
        const before = this.neighbour(from, -1, false);
        if (before) this.move(before);
      }
    } else if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
      this.menu?.open();
      this.menu?.focusItem(1);
    } else if (modifier && (event.key === 'z' || event.key === 'Z' || event.key === 'y' || event.key === 'Y')) {
      // Undo inside the cell is the browser's: keep the key away from VS Code's document undo.
      event.stopPropagation();
      return;
    } else if (modifier && (event.key === 's' || event.key === 'S')) {
      // Saving: write the cell first, send it, then let VS Code see the key.
      const base = this.position();
      if (this.commit()) frontMatterControllerAt(this.view, base)?.startEdit(from.row, from.column);
      this.env.flush();
      return;
    } else {
      handled = false;
    }
    if (handled) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  private onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.wrap.contains(next)) return; // the focus stays inside the table
    this.commit();
    this.current = null;
    this.wrap.classList.remove('mv-block-active');
    this.menu?.close();
  }

  // -------------------------------------------------------------------------------------------
  // Menu

  /** The entries of the menu: for the row the focus is in, or for the table when it is in none. */
  private menuItems(): MenuItem[] {
    const row = this.current ? this.model.rows[this.current.row] : undefined;
    const source: MenuItem = { id: 'editSource', label: text(this.view, 'frontMatter.editSource') };
    if (!row) return [{ id: 'insert', label: text(this.view, 'frontMatter.insert') }, source];
    const item = row.kind === 'item';
    return [
      { id: 'insert', label: text(this.view, item ? 'frontMatter.itemBelow' : 'frontMatter.propertyBelow') },
      { id: 'delete', label: text(this.view, item ? 'frontMatter.deleteItem' : 'frontMatter.deleteProperty') },
      source,
    ];
  }
}
