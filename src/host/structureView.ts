// The structure of the document of the visual editor in front, in a view of the side bar: its
// headings as a tree, as the Outline of VS Code shows the symbols of a text editor (which it
// cannot do for an editor like this one). A click on a heading shows it in the editor, and the
// section at the top of the editor is the one selected in the view.
//
// What the view shows and which heading it selects is worked out in structureModel.ts, which
// knows nothing of VS Code; here is only what hands that over to VS Code and back.
import * as vscode from 'vscode';
import { l10n } from './l10n';
import { MAX_STRUCTURE_HEADINGS, type StructureNode } from './outline';
import { itemOf, labelOf, listed, noteFor, StructureModel, type StructureHeadings, type StructureNote } from './structureModel';

export const STRUCTURE_VIEW = 'markdownVisual.structure';

/** Where the view takes what it shows from. */
export interface StructureSource {
  /** Told when what the view shows may be another: with `true` when it is the document in front that changed, as it does while it is typed in. */
  readonly onDidChangeStructure: vscode.Event<boolean>;
  /** Told when the visual editor in front was scrolled: the line now at its top, counted from zero. */
  readonly onDidScrollActive: vscode.Event<number>;
  /**
   * The headings of the document of the visual editor in front, each with its line: undefined
   * with no such editor in front, null for a document too long to be read.
   */
  activeHeadings(): StructureHeadings;
}

/** What the view shows, for the integration tests to look at. */
export interface StructureSnapshot {
  visible: boolean;
  message: string;
  /** Each heading as the view lists it, set in by two spaces for each section it is in. */
  items: string[];
  /** The headings selected in the view. */
  selected: string[];
}

export class StructureView implements vscode.TreeDataProvider<StructureNode>, vscode.Disposable {
  private readonly changed = new vscode.EventEmitter<void>();
  readonly onDidChangeTreeData = this.changed.event;
  private readonly view: vscode.TreeView<StructureNode>;
  private readonly model = new StructureModel(() => this.changed.fire());
  private readonly disposables: vscode.Disposable[];

  constructor(private readonly source: StructureSource) {
    this.view = vscode.window.createTreeView(STRUCTURE_VIEW, { treeDataProvider: this, showCollapseAll: true });
    this.disposables = [
      this.view,
      this.changed,
      source.onDidChangeStructure((typing) => this.model.refresh(typing)),
      source.onDidScrollActive((line) => this.follow(line)),
    ];
  }

  dispose(): void {
    this.model.dispose();
    for (const disposable of this.disposables) disposable.dispose();
  }

  getTreeItem(node: StructureNode): vscode.TreeItem {
    const shown = itemOf(node);
    const item = new vscode.TreeItem(shown.label, shown.expandable ? vscode.TreeItemCollapsibleState.Expanded : vscode.TreeItemCollapsibleState.None);
    item.tooltip = l10n.t('line {0}', shown.line);
    // Plain values only: what a command is given travels as JSON. The title is never shown.
    item.command = { command: 'markdownVisual.revealHeading', title: 'Go to Heading', arguments: shown.arguments };
    return item;
  }

  /** VS Code asks for the top of the tree when the view is in sight and what it shows may be another. */
  getChildren(node?: StructureNode): StructureNode[] {
    if (node) return node.children;
    const { roots, note } = this.model.show(this.source.activeHeadings());
    this.view.message = messageFor(note);
    return roots;
  }

  getParent(node: StructureNode): StructureNode | undefined {
    return node.parent;
  }

  /** Selects the heading of the section at the top of the editor, while the view is in sight. */
  private follow(line: number): void {
    if (!this.view.visible) return;
    const node = this.model.follow(line);
    if (!node) return;
    // The view may be drawing another document by now: a heading it no longer has is not selected.
    void Promise.resolve(this.view.reveal(node, { select: true, focus: false })).then(undefined, () => undefined);
  }

  /**
   * Only for the integration tests: what the view shows of the document in front, read as the
   * view reads it, without changing what the view holds.
   */
  snapshot(): StructureSnapshot {
    const headings = this.source.activeHeadings();
    return { visible: this.view.visible, message: messageFor(noteFor(headings)) ?? '', items: listed(headings), selected: this.view.selection.map(labelOf) };
  }
}

/** What the view says above its headings, or in place of them, in the language of VS Code. */
function messageFor(note: StructureNote | null): string | undefined {
  switch (note) {
    case 'noEditor':
      return l10n.t('The structure of a document is shown here while its visual editor is in front.');
    case 'tooLong':
      return l10n.t('This document is too long for its structure to be shown.');
    case 'noHeadings':
      return l10n.t('This document has no headings.');
    case 'capped':
      return l10n.t('Only the first {0} headings are shown.', new Intl.NumberFormat(l10n.language).format(MAX_STRUCTURE_HEADINGS));
    default:
      return undefined;
  }
}
