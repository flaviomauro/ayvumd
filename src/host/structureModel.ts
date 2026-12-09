// What the view of the structure of a document shows, and which heading it selects, worked out
// apart from VS Code: the view of structureView.ts only hands over what VS Code asks of it and
// draws what comes back, so that all of this can be tried without a window.
import { MAX_STRUCTURE_HEADINGS, sectionAt, structureOf, type Structure, type StructureNode } from './outline';

/** The headings the view is given: undefined with no visual editor in front, null for a document too long to be read. */
export type StructureHeadings = readonly { level: number; text: string; line: number }[] | null | undefined;

/** What the view says above its headings, or in place of them. */
export type StructureNote = 'noEditor' | 'tooLong' | 'noHeadings' | 'capped';

/** How long the document is left alone, while it is typed in, before the view is brought up to date with it. */
export const REFRESH_DELAY_MS = 400;

/** A heading as the view draws it. */
export interface StructureItem {
  label: string;
  /** Whether it holds other headings, which the view shows open. */
  expandable: boolean;
  /** The line of the heading as people count lines, from one: what the view shows on hover. */
  line: number;
  /** What a click sends, as plain values: where the heading is in the list of headings, its line counted from zero, and its text. */
  arguments: [index: number, line: number, text: string];
}

/** A heading as the view names it: one with no text is shown by its marks, as the list of "Go to Heading" shows it. */
export function labelOf(node: StructureNode): string {
  return node.text || '#'.repeat(node.level);
}

export function itemOf(node: StructureNode): StructureItem {
  return { label: labelOf(node), expandable: node.children.length > 0, line: node.line + 1, arguments: [node.index, node.line, node.text] };
}

/** What there is to say about these headings, if anything. */
export function noteFor(headings: StructureHeadings): StructureNote | null {
  if (headings === undefined) return 'noEditor';
  if (headings === null) return 'tooLong';
  if (headings.length === 0) return 'noHeadings';
  return headings.length > MAX_STRUCTURE_HEADINGS ? 'capped' : null;
}

/** The headings as the view lists them, top to bottom: each one set in by two spaces for each section it is in. */
export function listed(headings: StructureHeadings): string[] {
  // Headings have six sizes, so sections are never more than six deep.
  const list = (nodes: readonly StructureNode[], depth: number): string[] =>
    nodes.flatMap((node) => [`${'  '.repeat(depth)}${labelOf(node)}`, ...list(node.children, depth + 1)]);
  return list(structureOf(headings ?? []).roots, 0);
}

/** What sets a timer and takes it back: the ones of the program, unless a test brings its own. */
export interface Timers {
  set(run: () => void, delay: number): unknown;
  clear(timer: unknown): void;
}

const REAL_TIMERS: Timers = {
  set: (run, delay) => setTimeout(run, delay),
  clear: (timer) => clearTimeout(timer as ReturnType<typeof setTimeout>),
};

/** What the view holds between two questions of VS Code: the tree it last gave, and the heading it last selected. */
export class StructureModel {
  private structure: Structure = { roots: [], all: [] };
  private followed: StructureNode | undefined;
  private timer: unknown;

  /** `redraw` has the view ask again for what it shows. */
  constructor(
    private readonly redraw: () => void,
    private readonly timers: Timers = REAL_TIMERS,
  ) {}

  /**
   * The top of the tree for these headings and what to say with it. From here on the model
   * follows this tree, and the heading that was selected in the tree before is forgotten.
   */
  show(headings: StructureHeadings): { roots: StructureNode[]; note: StructureNote | null } {
    this.structure = structureOf(headings ?? []);
    this.followed = undefined;
    return { roots: this.structure.roots, note: noteFor(headings) };
  }

  /**
   * The heading to select for the line now at the top of the editor: the one of the section the
   * line is in. None when that heading is selected already, and none before the first heading.
   */
  follow(line: number): StructureNode | undefined {
    const node = sectionAt(this.structure.all, line);
    if (!node || node === this.followed) return undefined;
    this.followed = node;
    return node;
  }

  /** Has the view drawn again: at once, or, while the document is typed in, once the typing has paused. */
  refresh(typing: boolean): void {
    this.timers.clear(this.timer);
    this.timer = undefined;
    if (typing) {
      this.timer = this.timers.set(() => {
        this.timer = undefined;
        this.redraw();
      }, REFRESH_DELAY_MS);
    } else {
      this.redraw();
    }
  }

  dispose(): void {
    this.timers.clear(this.timer);
    this.timer = undefined;
  }
}
