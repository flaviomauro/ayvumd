// The menu of a drawn block (a table, the front matter): a button at its corner and the list of
// actions it opens. It works with the mouse and with the keyboard, and never takes the focus from
// the cell being edited by a click: leaving the cell would write it and draw the block again.
// From the keyboard the focus goes to its entries, and comes back to the cell when it closes.

export interface MenuItem {
  id: string;
  label: string;
  disabled?: boolean;
  /** True for the first entry of a group: a line is drawn above it. */
  separated?: boolean;
}

export class BlockMenu {
  private list: HTMLElement | null = null;
  private closeOnOutside: ((event: MouseEvent) => void) | null = null;
  /** What had the focus in the block when the menu opened. */
  private opener: HTMLElement | null = null;
  private toggleButton: HTMLElement | null = null;

  constructor(
    /** The element of the block: the menu is drawn over it and closes on a click anywhere else. */
    private readonly wrap: HTMLElement,
    /** What the button is called, for a pointer that rests on it and for a screen reader. */
    private readonly label: string,
    /** The entries, asked for each time the menu opens: they depend on where the cursor is. */
    private readonly items: () => readonly MenuItem[],
    private readonly choose: (id: string) => void,
  ) {}

  /** True when an event happened on the button or on the open menu. */
  holds(target: EventTarget | null): boolean {
    return target instanceof Element && target.closest('.mv-menu, .mv-menu-button') !== null;
  }

  button(): HTMLElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'mv-menu-button';
    button.textContent = '⋯';
    button.title = this.label;
    button.setAttribute('aria-label', this.label);
    button.setAttribute('aria-haspopup', 'menu');
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('mousedown', (event) => event.preventDefault());
    button.addEventListener('click', (event) => {
      if (this.list) {
        this.close();
      } else {
        this.open();
        if (event.detail === 0) this.focusItem(1);
      }
    });
    this.toggleButton = button;
    return button;
  }

  open(): void {
    if (this.list) return;
    const active = document.activeElement;
    this.opener = active instanceof HTMLElement && this.wrap.contains(active) ? active : null;
    const list = document.createElement('div');
    list.className = 'mv-menu';
    list.setAttribute('role', 'menu');
    for (const { id, label, disabled, separated } of this.items()) {
      if (separated) {
        const line = document.createElement('div');
        line.className = 'mv-menu-separator';
        line.setAttribute('role', 'separator');
        list.append(line);
      }
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'mv-menu-item';
      item.setAttribute('role', 'menuitem');
      item.textContent = label;
      item.disabled = disabled === true;
      item.addEventListener('mousedown', (event) => event.preventDefault());
      item.addEventListener('click', () => {
        this.close();
        this.choose(id);
      });
      list.append(item);
    }
    this.wrap.append(list);
    this.list = list;
    this.toggleButton?.setAttribute('aria-expanded', 'true');
    this.closeOnOutside = (event: MouseEvent): void => {
      if (event.target instanceof Node && !this.wrap.contains(event.target)) this.close();
    };
    document.addEventListener('mousedown', this.closeOnOutside, true);
  }

  close(): void {
    const { list } = this;
    if (!list) return;
    this.list = null;
    this.toggleButton?.setAttribute('aria-expanded', 'false');
    // An entry that has the focus goes away with the menu. The focus is given back first: left to
    // itself it would leave the block, which writes the cell being edited and closes it.
    if (list.contains(document.activeElement)) this.opener?.focus();
    this.opener = null;
    list.remove();
    if (this.closeOnOutside) document.removeEventListener('mousedown', this.closeOnOutside, true);
    this.closeOnOutside = null;
  }

  /**
   * A key pressed in the block while the menu is open. True when the key was for the menu and
   * nothing else is to be done with it: Escape closes it, the arrows go along its entries, Tab on
   * an entry closes it, and any other key on an entry is left to the entry (Enter and Space choose it).
   */
  handleKey(event: KeyboardEvent): boolean {
    if (!this.list) return false;
    const onEntry = this.holds(event.target);
    const leaves = event.key === 'Escape' || (onEntry && event.key === 'Tab');
    if (leaves || event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      event.stopPropagation();
      if (leaves) this.close();
      else this.focusItem(event.key === 'ArrowDown' ? 1 : -1);
      return true;
    }
    return onEntry;
  }

  /** Moves the focus to the next entry that can be chosen (1) or to the previous one (-1). */
  focusItem(step: 1 | -1): void {
    if (!this.list) return;
    const items = [...this.list.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
    if (items.length === 0) return;
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(index + step + items.length) % items.length]?.focus();
  }
}
