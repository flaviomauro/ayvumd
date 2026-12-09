// The colours of code, and of the marks of Markdown, in the editor.
//
// The library gives them with a walk of the tree of the document that goes, block by block, from
// the first block to the ones on screen, at every change and at every scroll: near the end of a
// document of twenty thousand lines that is ten thousand steps for a screenful of colours. Here
// the blocks on screen are reached by where they are, and each one is then coloured by that same
// library: the colours are the ones it gives.
import { syntaxTree, type HighlightStyle } from '@codemirror/language';
import { Prec, RangeSetBuilder, type Extension } from '@codemirror/state';
import { Decoration, EditorView, ViewPlugin, type DecorationSet, type ViewUpdate } from '@codemirror/view';
import type { Tree } from '@lezer/common';
import { highlightTree, type Highlighter } from '@lezer/highlight';

/**
 * Tells `put` the parts of a tree between `from` and `to` that have a colour, in order, each with
 * the names `highlighter` gives it: what `highlightTree` tells for a tree whose top nodes (the
 * document, and the Markdown mounted in it) have no colour of their own.
 */
export function colourTree(
  tree: Tree,
  highlighter: Highlighter | readonly Highlighter[],
  put: (from: number, to: number, classes: string) => void,
  from = 0,
  to = tree.length,
): void {
  tree.iterate({
    from,
    to,
    enter(node) {
      // What a top node holds is reached by where it is: the ones before `from` are not walked.
      if (node.type.isTop) return true;
      // A small node may be kept in a row of numbers with its neighbours: it is given a tree of its own.
      const block = node.tree ?? node.node.toTree();
      const start = node.from;
      highlightTree(
        block,
        highlighter,
        (spanFrom, spanTo, classes) => put(spanFrom + start, spanTo + start, classes),
        Math.max(0, from - start),
        Math.min(block.length, to - start),
      );
      return false;
    },
  });
}

/** The colours of what is on screen, kept up to date as the document and the view change. */
class Colours {
  decorations: DecorationSet;
  private tree: Tree;
  /** Up to where the colours were given when they were last made. */
  private colouredTo: number;
  private readonly marks = new Map<string, Decoration>();

  constructor(
    view: EditorView,
    private readonly style: HighlightStyle,
  ) {
    this.tree = syntaxTree(view.state);
    this.decorations = this.colour(view);
    this.colouredTo = view.viewport.to;
  }

  update(update: ViewUpdate): void {
    const tree = syntaxTree(update.state);
    const { viewport } = update.view;
    const colouredTo = update.changes.mapPos(this.colouredTo, 1);
    if (tree.length < viewport.to && tree.type === this.tree.type && colouredTo >= viewport.to) {
      // The document is not read as far as what is shown yet (it will be, in a moment): the
      // colours stay on the text they were given to, instead of going away and coming back.
      this.decorations = this.decorations.map(update.changes);
      this.colouredTo = colouredTo;
    } else if (tree !== this.tree || update.viewportChanged) {
      this.tree = tree;
      this.decorations = this.colour(update.view);
      this.colouredTo = viewport.to;
    }
  }

  private colour(view: EditorView): DecorationSet {
    if (this.tree.length === 0) return Decoration.none;
    const builder = new RangeSetBuilder<Decoration>();
    for (const { from, to } of view.visibleRanges) {
      colourTree(
        this.tree,
        this.style,
        (spanFrom, spanTo, classes) => {
          let mark = this.marks.get(classes);
          if (!mark) {
            mark = Decoration.mark({ class: classes });
            this.marks.set(classes, mark);
          }
          builder.add(spanFrom, spanTo, mark);
        },
        from,
        to,
      );
    }
    return builder.finish();
  }
}

/** What gives the editor the colours of `style`, with the rules of the style themselves. */
export function colouring(style: HighlightStyle): Extension {
  const plugin = ViewPlugin.define((view) => new Colours(view, style), { decorations: (colours) => colours.decorations });
  return [Prec.high(plugin), style.module ? EditorView.styleModule.of(style.module) : []];
}
