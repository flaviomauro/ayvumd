// A GFM table drawn as a real table, editable cell by cell.
//
// The widget never holds document positions: when something has to change it asks the editor
// where it is, checks that the text there is still the table it was built from, and dispatches
// the smallest change computed by `tableModel`.

import { EditorView, WidgetType } from '@codemirror/view';
import { environment, IS_MAC, mathMode, text, type Environment } from '../environment';
import { renderInline, toDom } from '../inlineRender';
import { editBlockSource } from '../livePreview/effects';
import { NO_FOOTNOTES, type Footnotes } from '../livePreview/footnotes';
import { NO_REFERENCES, type References } from '../livePreview/references';
import { mathGeneration } from '../math';
import { sameNest, type Nest } from '../nest';
import {
  HEADER,
  cellText,
  deleteColumn,
  deleteRow,
  encodeCell,
  insertColumn,
  insertRow,
  moveColumn,
  moveRow,
  parseTable,
  reorderRows,
  setAlign,
  setCell,
  sortOrder,
  type Table,
  type TextChange,
} from '../tableModel';
import { BlockMenu, type MenuItem } from './menu';
import { setIn } from './nest';

type Action =
  | 'rowAbove'
  | 'rowBelow'
  | 'columnLeft'
  | 'columnRight'
  | 'moveRowUp'
  | 'moveRowDown'
  | 'moveColumnLeft'
  | 'moveColumnRight'
  | 'sortAscending'
  | 'sortDescending'
  | 'deleteRow'
  | 'deleteColumn'
  | 'alignLeft'
  | 'alignCenter'
  | 'alignRight'
  | 'editSource';

/** The entries of the menu: what each does, its name and, for the first of a group, the line above it. */
const MENU: readonly (readonly [action: Action, key: string, separated?: true])[] = [
  ['rowAbove', 'table.rowAbove'],
  ['rowBelow', 'table.rowBelow'],
  ['columnLeft', 'table.columnLeft'],
  ['columnRight', 'table.columnRight'],
  ['moveRowUp', 'table.moveRowUp', true],
  ['moveRowDown', 'table.moveRowDown'],
  ['moveColumnLeft', 'table.moveColumnLeft'],
  ['moveColumnRight', 'table.moveColumnRight'],
  ['sortAscending', 'table.sortAscending', true],
  ['sortDescending', 'table.sortDescending'],
  ['deleteRow', 'table.deleteRow', true],
  ['deleteColumn', 'table.deleteColumn'],
  ['alignLeft', 'table.alignLeft', true],
  ['alignCenter', 'table.alignCenter'],
  ['alignRight', 'table.alignRight'],
  ['editSource', 'table.editSource', true],
];

const ROW_HEIGHT = 32;
const controllers = new WeakMap<HTMLElement, TableController>();

interface CellRef {
  row: number;
  column: number;
}

export class TableWidget extends WidgetType {
  private height = 0;
  private readonly generation = mathGeneration();

  constructor(
    readonly source: string,
    readonly reading: boolean,
    readonly selected: boolean,
    /** The definitions of the document, for the reference links of the cells. */
    readonly references: References = NO_REFERENCES,
    /** The notes of the document, for the footnotes of the cells. */
    readonly footnotes: Footnotes = NO_FOOTNOTES,
    /** Where the table stands, when it is inside lists and quotes. */
    readonly nest?: Nest,
    /** True where the formulas of the cells are drawn. */
    readonly math = true,
  ) {
    super();
  }

  override eq(other: TableWidget): boolean {
    return (
      other.source === this.source &&
      other.reading === this.reading &&
      other.selected === this.selected &&
      sameNest(other.nest, this.nest) &&
      // Only a table with a dollar in it can hold a formula.
      ((other.math === this.math && other.generation === this.generation) || !this.source.includes('$')) &&
      // Only a table with brackets in it can hold a reference link, or a footnote.
      (other.references === this.references || !this.source.includes('[')) &&
      (other.footnotes === this.footnotes || !this.source.includes('[^'))
    );
  }

  override get estimatedHeight(): number {
    if (this.height === 0) {
      let lines = 1;
      for (let index = 0; index < this.source.length; index++) if (this.source.charCodeAt(index) === 10) lines++;
      this.height = Math.max(1, lines - 1) * ROW_HEIGHT;
    }
    return this.height;
  }

  toDOM(view: EditorView): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = this.selected ? 'mv-table-wrap mv-selected' : 'mv-table-wrap';
    const table = parseTable(this.source);
    if (!table) {
      wrap.classList.add('mv-table-raw');
      wrap.textContent = this.source;
      return setIn(wrap, this.nest);
    }
    controllers.set(wrap, new TableController(view, wrap, table, this.reading || view.state.readOnly, this.references, this.footnotes));
    return setIn(wrap, this.nest);
  }

  override ignoreEvent(): boolean {
    return true;
  }

  override destroy(dom: HTMLElement): void {
    controllers.get(dom)?.destroy();
  }
}

/** The controller of the table drawn at this document position, if it is on screen. */
export function tableControllerAt(view: EditorView, position: number): TableController | null {
  for (const wrap of view.contentDOM.querySelectorAll<HTMLElement>('.mv-table-wrap')) {
    const controller = controllers.get(wrap);
    if (controller && controller.position() === position) return controller;
  }
  return null;
}

export class TableController {
  private editing: (CellRef & { cell: HTMLElement; original: string }) | null = null;
  private current: CellRef = { row: HEADER, column: 0 };

  destroy(): void {
    this.menu?.close();
  }
  /** The menu of the table; none when the table cannot be changed. */
  private readonly menu: BlockMenu | null = null;
  /** Position of the table when this drawing was replaced by a newer one. */
  private replacedAt = -1;
  private readonly env: Environment;

  constructor(
    private readonly view: EditorView,
    private readonly wrap: HTMLElement,
    private readonly table: Table,
    private readonly locked: boolean,
    private readonly references: References = NO_REFERENCES,
    private readonly footnotes: Footnotes = NO_FOOTNOTES,
  ) {
    this.env = view.state.facet(environment);
    // The table scrolls sideways inside its own box, so the menu drawn over it is not clipped.
    const scroller = document.createElement('div');
    scroller.className = 'mv-table-scroll';
    scroller.append(this.render());
    wrap.append(scroller);
    wrap.addEventListener('click', (event) => this.onClick(event));
    if (locked) return;
    this.menu = new BlockMenu(
      wrap,
      text(view, 'table.menu'),
      () => this.menuItems(),
      (action) => this.run(action as Action),
    );
    wrap.append(this.menu.button());
    wrap.addEventListener('mousedown', (event) => this.onMouseDown(event));
    wrap.addEventListener('keydown', (event) => this.onKeyDown(event));
    wrap.addEventListener('focusout', (event) => this.onFocusOut(event));
  }

  get lastRow(): number {
    return this.table.rows.length - 1;
  }

  /** Document position of the table, or -1 when this drawing is no longer in the editor. */
  position(): number {
    if (!this.wrap.isConnected) return -1;
    try {
      return this.view.posAtDOM(this.wrap);
    } catch {
      return -1;
    }
  }

  /** Opens a cell for editing. Whatever was being edited is committed first. */
  startEdit(row: number, column: number): void {
    if (this.locked) return;
    this.menu?.close(); // its entries were for the cell the focus was in
    if (this.editing) {
      const base = this.position();
      if (this.commit()) {
        tableControllerAt(this.view, base)?.startEdit(row, column);
        return;
      }
    }
    const cell = this.cellAt(row, column);
    if (!cell) return;
    const original = cellText(this.table, row, column);
    this.current = { row, column };
    this.editing = { row, column, cell, original };
    // What is written may be much longer than what was drawn (the address of a link). While it is
    // edited the cell breaks its text anywhere and keeps at least the width it had, so that
    // opening a cell does not move the columns of a table that scrolls sideways.
    cell.style.minWidth = getComputedStyle(cell).width;
    cell.textContent = original;
    try {
      cell.contentEditable = 'plaintext-only';
    } catch {
      cell.contentEditable = 'true';
    }
    cell.classList.add('mv-cell-editing');
    this.wrap.classList.add('mv-block-active');
    cell.focus();
    const selection = window.getSelection();
    if (selection) {
      const range = document.createRange();
      range.selectNodeContents(cell);
      range.collapse(false);
      selection.removeAllRanges();
      selection.addRange(range);
    }
  }

  /** Moves the cursor of the editor to just before or after the table. */
  leave(side: 'before' | 'after'): void {
    const base = this.position();
    if (base < 0) return;
    const length = this.view.state.doc.length;
    const anchor = side === 'after' ? Math.min(length, base + this.table.source.length + 1) : Math.max(0, base - 1);
    this.view.dispatch({ selection: { anchor }, scrollIntoView: true });
    this.view.focus();
  }

  /** The first cell that shows a link to this address, if the table has one. */
  cellLinkingTo(href: string): HTMLElement | null {
    for (const link of this.wrap.querySelectorAll<HTMLElement>('[data-href]')) {
      if (link.dataset.href === href) return link.closest<HTMLElement>('th, td');
    }
    return null;
  }

  /** For the tests: types `value` into a cell and commits it. */
  setCellText(row: number, column: number, value: string): boolean {
    this.startEdit(row, column);
    if (!this.editing) return false;
    this.editing.cell.textContent = value;
    return this.commit();
  }

  // -------------------------------------------------------------------------------------------

  private render(): HTMLTableElement {
    const table = document.createElement('table');
    table.className = 'mv-table';
    table.setAttribute('aria-label', text(this.view, 'suggest.table'));
    const head = table.createTHead().insertRow();
    for (let column = 0; column < this.table.columns; column++) {
      const cell = document.createElement('th');
      cell.scope = 'col';
      this.fill(cell, HEADER, column);
      head.append(cell);
    }
    const body = table.createTBody();
    this.table.rows.forEach((_, row) => {
      const line = body.insertRow();
      for (let column = 0; column < this.table.columns; column++) this.fill(line.insertCell(), row, column);
    });
    return table;
  }

  private fill(cell: HTMLElement, row: number, column: number): void {
    cell.dataset.row = String(row);
    cell.dataset.column = String(column);
    const align = this.table.align[column];
    if (align) cell.style.textAlign = align;
    const line = row === HEADER ? this.table.header : this.table.rows[row];
    const span = line?.cells[column];
    const source = span && !span.empty ? this.table.source.slice(span.from, span.to) : '';
    const nodes = renderInline(source, this.references, this.footnotes, this.view.state.facet(mathMode));
    // A formula that is drawn a moment later may change the height of its row.
    cell.replaceChildren(toDom(nodes, this.env, () => this.view.requestMeasure()));
  }

  private cellAt(row: number, column: number): HTMLElement | null {
    return this.wrap.querySelector<HTMLElement>(`[data-row="${row}"][data-column="${column}"]`);
  }

  private cellOf(target: EventTarget | null): (CellRef & { cell: HTMLElement }) | null {
    const cell = target instanceof Element ? target.closest<HTMLElement>('th, td') : null;
    if (!cell || cell.dataset.row === undefined || cell.dataset.column === undefined) return null;
    return { cell, row: Number(cell.dataset.row), column: Number(cell.dataset.column) };
  }

  /** Writes the cell being edited back to the document. True when the document changed. */
  private commit(): boolean {
    const editing = this.editing;
    if (!editing) return false;
    this.editing = null;
    const { cell, row, column, original } = editing;
    this.close(cell);
    const value = encodeCell(cell.textContent ?? '');
    const change = value === encodeCell(original) ? null : setCell(this.table, row, column, value);
    if (change && this.dispatch([change])) return true;
    this.fill(cell, row, column);
    return false;
  }

  private cancel(): void {
    const editing = this.editing;
    if (!editing) return;
    this.editing = null;
    this.close(editing.cell);
    this.fill(editing.cell, editing.row, editing.column);
  }

  /** The cell is no longer being edited: it is drawn again, as wide as the table makes it. */
  private close(cell: HTMLElement): void {
    cell.contentEditable = 'false';
    cell.classList.remove('mv-cell-editing');
    cell.style.minWidth = '';
  }

  private dispatch(changes: readonly TextChange[]): boolean {
    const base = this.position();
    const { doc } = this.view.state;
    const { source } = this.table;
    // Never write through a drawing that no longer matches the document.
    if (base < 0 || doc.sliceString(base, base + source.length) !== source) return false;
    this.replacedAt = base;
    this.view.dispatch({
      changes: changes.map((change) => ({ from: base + change.from, to: base + change.to, insert: change.insert })),
      userEvent: 'input',
    });
    return true;
  }

  /** Commits, then continues in the cell `target` or leaves the table. */
  private move(target: CellRef | null, leave: 'before' | 'after'): void {
    const base = this.position();
    const controller = this.commit() ? tableControllerAt(this.view, base) : this;
    if (!controller) return;
    if (target) controller.startEdit(target.row, target.column);
    else controller.leave(leave);
  }

  private run(action: Action): void {
    const base = this.position();
    const { row, column } = this.current;
    const controller = this.commit() ? tableControllerAt(this.view, base) : this;
    controller?.apply(action, row, column, base);
  }

  private apply(action: Action, row: number, column: number, base: number): void {
    const { table } = this;
    let changes: TextChange[] = [];
    let focus: CellRef | null = null;
    switch (action) {
      case 'rowAbove':
        if (row === HEADER) return;
        changes = [insertRow(table, row - 1)];
        focus = { row, column };
        break;
      case 'rowBelow':
        changes = [insertRow(table, row)];
        focus = { row: row + 1, column };
        break;
      case 'columnLeft':
        changes = insertColumn(table, column);
        focus = { row, column };
        break;
      case 'columnRight':
        changes = insertColumn(table, column + 1);
        focus = { row, column: column + 1 };
        break;
      case 'moveRowUp':
      case 'moveRowDown': {
        const step = action === 'moveRowUp' ? -1 : 1;
        const change = moveRow(table, row, step);
        if (change) changes = [change];
        // The cell goes with its row; at an end of the table it stays open where it is.
        focus = { row: change ? row + step : row, column };
        break;
      }
      case 'moveColumnLeft':
      case 'moveColumnRight': {
        const step = action === 'moveColumnLeft' ? -1 : 1;
        changes = moveColumn(table, column, step);
        focus = { row, column: changes.length > 0 ? column + step : column };
        break;
      }
      case 'sortAscending':
      case 'sortDescending': {
        // By what each cell shows, in the language of the interface.
        const shown = table.rows.map((_, index) => this.cellAt(index, column)?.textContent ?? '');
        const order = sortOrder(shown, action === 'sortDescending', document.documentElement.lang || undefined);
        const change = reorderRows(table, order);
        if (change) changes = [change];
        focus = { row: row === HEADER ? HEADER : order.indexOf(row), column };
        break;
      }
      case 'deleteRow': {
        const change = deleteRow(table, row);
        if (change) changes = [change];
        break;
      }
      case 'deleteColumn':
        changes = deleteColumn(table, column);
        break;
      case 'alignLeft':
      case 'alignCenter':
      case 'alignRight': {
        const align = action === 'alignLeft' ? 'left' : action === 'alignCenter' ? 'center' : 'right';
        // Choosing the alignment a column already has removes it.
        const change = setAlign(table, column, table.align[column] === align ? null : align);
        if (change) changes = [change];
        focus = { row, column };
        break;
      }
      case 'editSource': {
        const span = (row === HEADER ? table.header : table.rows[row])?.cells[column];
        const anchor = base + (span ? span.from : 0);
        this.view.dispatch({ selection: { anchor }, effects: editBlockSource.of(anchor), scrollIntoView: true });
        this.view.focus();
        return;
      }
    }
    if (changes.length === 0) {
      // Nothing to write (a row at the end of the table, rows already in order): the cell stays open.
      if (focus) this.startEdit(focus.row, focus.column);
      return;
    }
    if (!this.dispatch(changes)) return;
    if (focus) tableControllerAt(this.view, base)?.startEdit(focus.row, focus.column);
    else this.view.focus();
  }

  // -------------------------------------------------------------------------------------------
  // Events

  private onClick(event: MouseEvent): void {
    const link = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-href]') : null;
    if (!link?.dataset.href) return;
    if (this.locked || (IS_MAC ? event.metaKey : event.ctrlKey)) {
      event.preventDefault();
      this.env.openLink(link.dataset.href);
    }
  }

  private onMouseDown(event: MouseEvent): void {
    if (event.button !== 0 || this.menu?.holds(event.target)) return;
    if (IS_MAC ? event.metaKey : event.ctrlKey) return; // a link is being opened
    const target = this.cellOf(event.target);
    if (!target || target.cell === this.editing?.cell) return; // inside the cell being edited: place the caret
    event.preventDefault();
    // This drawing may already have been replaced by the commit of another cell.
    const controller = this.wrap.isConnected ? this : tableControllerAt(this.view, this.replacedAt);
    controller?.startEdit(target.row, target.column);
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (this.menu?.handleKey(event)) return;
    const editing = this.editing;
    if (!editing || event.isComposing) return;
    const { row, column } = editing;
    const modifier = event.metaKey || event.ctrlKey;
    const last = this.lastRow;
    let handled = true;
    if (event.key === 'Escape') {
      this.cancel();
      this.leave('after');
    } else if (event.key === 'Enter' && !modifier) {
      this.move(row < last ? { row: row + 1, column } : null, 'after');
    } else if ((event.key === 'ArrowUp' || event.key === 'ArrowDown') && event.altKey && !modifier && !event.shiftKey) {
      // The keys that move a line in the text editor move the row.
      this.run(event.key === 'ArrowUp' ? 'moveRowUp' : 'moveRowDown');
    } else if (event.key === 'ArrowDown' && !modifier && !event.shiftKey) {
      this.move(row < last ? { row: row + 1, column } : null, 'after');
    } else if (event.key === 'ArrowUp' && !modifier && !event.shiftKey) {
      this.move(row > HEADER ? { row: row - 1, column } : null, 'before');
    } else if (event.key === 'Tab' && !modifier) {
      if (event.shiftKey) {
        if (column > 0) this.move({ row, column: column - 1 }, 'before');
        else if (row > HEADER) this.move({ row: row - 1, column: this.table.columns - 1 }, 'before');
      } else if (column < this.table.columns - 1) {
        this.move({ row, column: column + 1 }, 'after');
      } else if (row < last) {
        this.move({ row: row + 1, column: 0 }, 'after');
      } else {
        // Tab in the last cell adds a row, as in a word processor.
        this.current = { row, column: 0 };
        this.run('rowBelow');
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
      if (this.commit()) tableControllerAt(this.view, base)?.startEdit(row, column);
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
    if (!this.editing) return;
    const next = event.relatedTarget;
    if (next instanceof Node && this.wrap.contains(next)) return; // focus stays inside the table
    this.commit();
    this.wrap.classList.remove('mv-block-active');
    this.menu?.close();
  }

  // -------------------------------------------------------------------------------------------
  // Menu

  /** The entries of the menu, for the cell the cursor is in. */
  private menuItems(): MenuItem[] {
    const { row, column } = this.current;
    const { columns, rows } = this.table;
    const unavailable = (action: Action): boolean => {
      switch (action) {
        case 'rowAbove':
        case 'deleteRow':
          return row === HEADER;
        case 'moveRowUp':
          return row <= 0; // the header stays where it is, and the first row under it
        case 'moveRowDown':
          return row === HEADER || row >= rows.length - 1;
        case 'moveColumnLeft':
          return column <= 0;
        case 'moveColumnRight':
          return column >= columns - 1;
        case 'sortAscending':
        case 'sortDescending':
          return rows.length < 2;
        case 'deleteColumn':
          return columns <= 1;
        default:
          return false;
      }
    };
    return MENU.map(([action, key, separated]) => ({ id: action, label: text(this.view, key), disabled: unavailable(action), separated }));
  }
}
