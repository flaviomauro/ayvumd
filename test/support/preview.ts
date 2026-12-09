// Helpers to look at what the live preview does to a document, without a browser.
import { ensureSyntaxTree, syntaxTreeAvailable } from '@codemirror/language';
import { EditorState, Transaction, type Extension, type TransactionSpec } from '@codemirror/state';
import type { Decoration, DecorationSet, EditorView } from '@codemirror/view';
import { readingMode } from '../../src/webview/environment';
import { language } from '../../src/webview/language';
import { scanFootnotes } from '../../src/webview/livePreview/footnotes';
import { buildInlineDecorations } from '../../src/webview/livePreview/inline';
import { scanReferences } from '../../src/webview/livePreview/references';

/**
 * The state with its whole document parsed.
 *
 * A state exposes the syntax tree it was created with, and creating a state only parses for a few
 * milliseconds. In the editor a background task goes on and announces its progress in a
 * transaction; here the parser is run to the end and an empty transaction adopts the result, so
 * that no test depends on how fast the machine is.
 */
export function parsed(state: EditorState): EditorState {
  ensureSyntaxTree(state, state.doc.length, 5000);
  return state.update({}).state;
}

/** How many times a change is applied again before the tree it left is taken as it is. */
const TRIES = 20;

/**
 * The state after a change, with its whole document parsed.
 *
 * A transaction gives the parser twenty milliseconds and goes on with the tree it has by then.
 * The few lines of a test take a fraction of that, unless the machine is too busy to give this
 * process a processor in the meantime: what a field makes of the change and of the tree together
 * (a section that opens when its last line is written) would then be different. The change is
 * applied again until the tree came whole with it, so that no test depends on how fast the
 * machine is. The state it is applied to must be parsed whole itself.
 */
export function changed(state: EditorState, spec: TransactionSpec): EditorState {
  for (let attempt = 1; ; attempt++) {
    const next = state.update(spec).state;
    if (attempt >= TRIES || syntaxTreeAvailable(next)) return parsed(next);
  }
}

export function stateOf(doc: string, selection: number | [number, number] = 0, extra: Extension[] = []): EditorState {
  const [anchor, head] = typeof selection === 'number' ? [selection, selection] : selection;
  return parsed(EditorState.create({ doc, selection: { anchor, head }, extensions: [language, ...extra] }));
}

interface Item {
  from: number;
  to: number;
  decoration: Decoration;
}

export function items(set: DecorationSet): Item[] {
  const list: Item[] = [];
  for (const cursor = set.iter(); cursor.value; cursor.next()) {
    list.push({ from: cursor.from, to: cursor.to, decoration: cursor.value });
  }
  return list;
}

function widgetToken(widget: { constructor: { name: string } } & Record<string, unknown>): string {
  switch (widget.constructor.name) {
    case 'BulletWidget':
      return '•';
    case 'RuleWidget':
      return '―';
    case 'CheckboxWidget':
      return widget.checked ? '☑' : '☐';
    case 'ImageWidget': {
      // An image of HTML may say its size: "<img a.png 200pxx>" is 200 pixels wide, of any height.
      const size = widget.width || widget.height ? ` ${String(widget.width)}x${String(widget.height)}` : '';
      return `<img ${String(widget.source)}${size}>`;
    }
    case 'LineBreakWidget':
      return '<br>';
    case 'FenceWidget':
      return `«${String(widget.language)}»`;
    case 'AlertTitleWidget':
      return `{!${String(widget.kind)}}`;
    case 'FootnoteWidget':
      return widget.ofNote ? `{${String(widget.number)}.}` : `{^${String(widget.number)}}`;
    case 'MathWidget': {
      // A formula as it is written; "~" for the drawing that stays next to the one being edited.
      const marks = widget.display ? '$$' : '$';
      return `{${widget.live ? '~' : ''}${marks}${String(widget.tex)}${marks}}`;
    }
    default:
      return `<${widget.constructor.name}>`;
  }
}

export interface Preview {
  /** The text as drawn: hidden syntax removed, widgets shown as tokens. */
  text: string;
  /** Classes (and inline style) of each line that has any, by line number starting at 1. */
  lines: Record<number, string>;
  /** Classes applied to spans of text. */
  marks: { text: string; class: string; href?: string }[];
}

export function preview(doc: string, selection: number | [number, number] | null, reading = false): Preview {
  // A cursor is always somewhere; "null" parks it in an extra empty line at the end.
  const source = selection === null ? `${doc}\n\n` : doc;
  const state = stateOf(source, selection === null ? source.length : selection);
  const set = buildInlineDecorations(state, [{ from: 0, to: source.length }], {
    reading,
    linkHint: 'hint',
    references: scanReferences(state.doc.iterLines()),
    footnotes: scanFootnotes(state.doc.iterLines()),
    footnoteBack: 'back',
  });

  let text = '';
  let position = 0;
  const lines: Record<number, string> = {};
  const marks: Preview['marks'] = [];
  for (const { from, to, decoration } of items(set)) {
    const spec = decoration.spec as { class?: string; widget?: never; attributes?: Record<string, string> };
    const widget = spec.widget as ({ constructor: { name: string } } & Record<string, unknown>) | undefined;
    // The editor refuses, from what draws the lines, text that is replaced across a line break:
    // the whole document would stop being drawn. No document may lead to it.
    if (!spec.class && source.slice(from, to).includes('\n')) {
      throw new Error(`a line break is replaced, from ${from} to ${to} of ${JSON.stringify(source)}`);
    }
    if (from === to && !widget) {
      const style = spec.attributes?.style;
      lines[state.doc.lineAt(from).number] = style ? `${spec.class ?? ''} {${style}}`.trim() : (spec.class ?? '');
    } else if (spec.class) {
      const href = spec.attributes?.['data-href'];
      marks.push({ text: source.slice(from, to), class: spec.class, ...(href ? { href } : {}) });
    } else if (from >= position) {
      text += source.slice(position, from) + (widget ? widgetToken(widget) : '');
      position = to;
    }
  }
  text += source.slice(position);
  return { text: selection === null ? text.slice(0, -2) : text, lines, marks };
}

/** Just enough of an editor view for the commands: a state and a way to change it. */
export class FakeView {
  constructor(public state: EditorState) {}

  dispatch(...specs: (TransactionSpec | Transaction)[]): void {
    for (const spec of specs) {
      this.state = spec instanceof Transaction ? parsed(spec.state) : changed(this.state, spec);
    }
  }

  focus(): void {
    // nothing to focus
  }

  get text(): string {
    return this.state.doc.toString();
  }

  get asView(): EditorView {
    return this as unknown as EditorView;
  }
}

export function viewOf(doc: string, selection: number | [number, number] = 0, reading = false): FakeView {
  return new FakeView(stateOf(doc, selection, [readingMode.of(reading)]));
}
