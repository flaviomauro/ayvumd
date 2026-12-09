// Live preview of everything that fits inside a line: emphasis, code, links, images, formulas,
// headings, lists, quotes, alerts, footnotes, rules, the lines of code blocks and, of the HTML
// written in the text, the elements of a closed list (see htmlSubset.ts).
//
// The document text is never changed here. Syntax characters are hidden or replaced by a widget
// while the cursor is away, and shown again as soon as a cursor or selection touches them, so the
// user always edits the real Markdown. Only the visible part of the document is decorated.

import { syntaxTree } from '@codemirror/language';
import type { EditorState, Line, Range } from '@codemirror/state';
import { Decoration, type DecorationSet, type EditorView, ViewPlugin, type ViewUpdate } from '@codemirror/view';
import type { SyntaxNode, SyntaxNodeRef } from '@lezer/common';
import { normalizeNoteLabel } from '../../shared/footnotes';
import { texOf } from '../../shared/math';
import { addressNode, normalizeHref } from '../destination';
import { environment, readingMode, text } from '../environment';
import { FORMAT_CLASS, formatOf, hrefOf, imageOf, readTag, type HtmlImage } from '../htmlSubset';
import { MAX_INLINE_DEPTH } from '../inlineRender';
import { MathWidget } from '../widgets/math';
import { AlertTitleWidget, breakWidget, bulletWidget, CheckboxWidget, FenceWidget, FootnoteWidget, ImageWidget, ruleWidget } from '../widgets/simple';
import { alertOf } from './alerts';
import { footnoteAddress, footnoteField, NO_FOOTNOTES, type Footnotes } from './footnotes';
import { NO_REFERENCES, referenceAddress, referenceField, type References } from './references';

export interface InlineOptions {
  /** Reading mode: nothing is revealed. */
  reading: boolean;
  /** Tooltip line added to links, for example "Cmd + click to open". */
  linkHint: string;
  /** The link definitions of the document; reference links take their address from them. */
  references?: References;
  /** The notes of the document that are referred to: a footnote is drawn as the number of its note. */
  footnotes?: Footnotes;
  /** Tooltip of the number in front of a note, for example "Back to the text". */
  footnoteBack?: string;
}

/** What a tag of HTML written in the text is, once the tags around it were looked at. */
type TagRole =
  | { kind: 'break' }
  | { kind: 'image'; image: HtmlImage }
  /** Opens an element: where its content starts and ends, where its closing tag ends, how the content is drawn. */
  | { kind: 'open'; from: number; contentFrom: number; contentTo: number; to: number; look: Decoration | null; drawn: boolean }
  /** Closes the element that opens at `from`. */
  | { kind: 'close'; from: number };

interface LineInfo {
  classes: string[];
  /** Width, in monospace columns, of what precedes the text of a list item on this line. */
  columns: number;
  /** Nesting depth of block quotes on this line. */
  quote: number;
}

const TAB_SIZE = 4;
const hidden = Decoration.replace({});
const markCache = new Map<string, Decoration>();

function markOf(className: string): Decoration {
  let decoration = markCache.get(className);
  if (!decoration) {
    decoration = Decoration.mark({ class: className });
    markCache.set(className, decoration);
  }
  return decoration;
}

function isBlank(code: number): boolean {
  return code === 32 || code === 9;
}

export function columnsOf(prefix: string): number {
  let columns = 0;
  for (let index = 0; index < prefix.length; index++) {
    columns = prefix.charCodeAt(index) === 9 ? columns + TAB_SIZE - (columns % TAB_SIZE) : columns + 1;
  }
  return columns;
}

/**
 * What may be written inside another of its kind, each one drawn as an element inside the one
 * before: emphasis in emphasis, in a link. They are drawn MAX_INLINE_DEPTH deep and no deeper:
 * a page takes ever longer to lay out elements as they are nested (most of a second for eight
 * hundred), and no text meant to be read nests them far. What is deeper stays as it is written.
 */
const NESTS: ReadonlySet<string> = new Set(['Emphasis', 'StrongEmphasis', 'Strikethrough', 'Link']);

export function buildInlineDecorations(
  state: EditorState,
  ranges: readonly { from: number; to: number }[],
  options: InlineOptions,
): DecorationSet {
  const { doc } = state;
  const out: Range<Decoration>[] = [];
  const lines = new Map<number, LineInfo>();
  const selection = state.selection.ranges;

  /** True when a cursor or a selection touches [from, to]; never in reading mode. */
  const touches = (from: number, to: number): boolean => {
    if (options.reading) return false;
    for (const range of selection) if (range.from <= to && range.to >= from) return true;
    return false;
  };
  const lineInfo = (from: number): LineInfo => {
    let info = lines.get(from);
    if (!info) {
      info = { classes: [], columns: 0, quote: 0 };
      lines.set(from, info);
    }
    return info;
  };
  const lineClass = (from: number, className: string): void => {
    const info = lineInfo(from);
    if (!info.classes.includes(className)) info.classes.push(className);
  };
  /**
   * Replaces [from, to] one line at a time, `first` standing for what is on the first line and
   * the rest hidden. A link, an image or its address may be written over more than one line, and
   * the editor refuses text that is replaced across a line break: the document would not be drawn.
   */
  const replace = (from: number, to: number, first: Decoration): void => {
    let line = doc.lineAt(from);
    let start = from;
    let decoration = first;
    for (;;) {
      const end = Math.min(to, line.to);
      if (end > start) out.push(decoration.range(start, end));
      if (to <= line.to) return;
      line = doc.line(line.number + 1);
      start = line.from;
      decoration = hidden;
    }
  };
  const hide = (from: number, to: number): void => {
    if (to > from) replace(from, to, hidden);
  };
  const mark = (from: number, to: number, className: string): void => {
    if (to > from) out.push(markOf(className).range(from, to));
  };
  const linkMark = (href: string): Decoration => {
    const target = normalizeHref(href);
    return Decoration.mark({
      class: 'mv-link',
      attributes: target
        ? { 'data-href': target, title: options.reading ? target : `${target}\n${options.linkHint}` }
        : {},
    });
  };

  const references = options.references ?? NO_REFERENCES;
  const footnotes = options.footnotes ?? NO_FOOTNOTES;
  const slice = (from: number, to: number): string => doc.sliceString(from, to);
  /** What a tooltip says: its text and, while editing, how the click that follows it is made. */
  const hinted = (title: string): string => (options.reading ? title : title === '' ? options.linkHint : `${title}\n${options.linkHint}`);

  // HTML written in the text. A tag is one part of the text and knows nothing of the tag that
  // goes with it, so the tags of each piece of text are looked at together, once: an element is
  // an opening tag and the closing tag of the same name that follows it at the same level.
  const roles = new Map<number, TagRole>();
  const paired = new Set<string>();
  const pairTags = (parent: SyntaxNode): void => {
    const open: { name: string; from: number; to: number; look: Decoration | null }[] = [];
    for (let child = parent.firstChild; child; child = child.nextSibling) {
      if (child.name !== 'HTMLTag') continue;
      const tag = readTag(slice(child.from, child.to));
      if (!tag) continue;
      if (tag.closing) {
        let index = open.length - 1;
        while (index >= 0 && open[index]!.name !== tag.name) index--;
        if (index < 0) continue;
        const start = open[index]!;
        // What was opened after it and never closed stays as it is written.
        open.length = index;
        // So does an element inside more elements than are drawn one inside the other (see NESTS).
        if (index >= MAX_INLINE_DEPTH) continue;
        roles.set(start.from, { kind: 'open', from: start.from, contentFrom: start.to, contentTo: child.from, to: child.to, look: start.look, drawn: false });
        roles.set(child.from, { kind: 'close', from: start.from });
      } else if (tag.name === 'br') {
        roles.set(child.from, { kind: 'break' });
      } else if (tag.name === 'img') {
        const image = imageOf(tag);
        if (image) roles.set(child.from, { kind: 'image', image });
      } else {
        const format = formatOf(tag.name);
        const href = hrefOf(tag);
        if (format) open.push({ name: tag.name, from: child.from, to: child.to, look: markOf(FORMAT_CLASS[format]) });
        // A link that leads nowhere only names a place: its tags are hidden and nothing else changes.
        else if (tag.name === 'a') open.push({ name: tag.name, from: child.from, to: child.to, look: href === '' ? null : linkMark(href) });
      }
    }
  };
  const roleOf = (node: SyntaxNodeRef): TagRole | undefined => {
    const parent = node.node.parent;
    if (!parent) return undefined;
    const key = `${parent.type.id}:${parent.from}:${parent.to}`;
    if (!paired.has(key)) {
      paired.add(key);
      pairTags(parent);
    }
    return roles.get(node.from);
  };
  /** Draws the content of an element, once, whichever of its two tags is met first. */
  const drawContent = (role: TagRole | undefined): void => {
    if (role?.kind !== 'open' || role.drawn) return;
    role.drawn = true;
    if (role.look && role.contentTo > role.contentFrom) out.push(role.look.range(role.contentFrom, role.contentTo));
  };

  const tree = syntaxTree(state);
  for (const visible of ranges) {
    /** Calls `visit` for every line of [from, to] that is inside the visible range. */
    const eachLine = (from: number, to: number, visit: (line: Line) => void): void => {
      const start = Math.max(from, visible.from);
      const end = Math.min(to, visible.to);
      if (start > end) return;
      for (let line = doc.lineAt(start); ; line = doc.line(line.number + 1)) {
        visit(line);
        if (line.to >= end || line.number >= doc.lines) break;
      }
    };
    const inside = (line: Line): boolean => line.to >= visible.from && line.from <= visible.to;

    const enter = (node: SyntaxNodeRef): boolean | void => {
      const name = node.name;
      switch (name) {
        case 'Frontmatter':
          eachLine(node.from, Math.max(node.from, node.to - 1), (line) => lineClass(line.from, 'mv-frontmatter'));
          return false;

        case 'ATXHeading1':
        case 'ATXHeading2':
        case 'ATXHeading3':
        case 'ATXHeading4':
        case 'ATXHeading5':
        case 'ATXHeading6':
          lineClass(doc.lineAt(node.from).from, `mv-heading mv-h${name.charAt(10)}`);
          return;

        case 'SetextHeading1':
        case 'SetextHeading2': {
          const underline = node.node.getChild('HeaderMark');
          const end = underline ? Math.max(node.from, underline.from - 1) : node.to;
          eachLine(node.from, end, (line) => lineClass(line.from, `mv-heading mv-h${name.charAt(13)}`));
          return;
        }

        case 'HeaderMark': {
          const parent = node.node.parent;
          if (!parent) return false;
          const line = doc.lineAt(node.from);
          if (parent.name.startsWith('Setext')) {
            lineClass(line.from, 'mv-setext-mark');
            if (touches(parent.from, parent.to)) mark(node.from, node.to, 'mv-syntax');
            else hide(node.from, node.to);
          } else if (touches(line.from, line.to)) {
            mark(node.from, node.to, 'mv-syntax');
          } else if (node.from === parent.from) {
            // Opening marks go together with the space after them.
            let end = node.to;
            while (end < line.to && isBlank(line.text.charCodeAt(end - line.from))) end++;
            hide(node.from, end);
          } else {
            // Closing marks go together with the space before them.
            let start = node.from;
            while (start > parent.from && isBlank(line.text.charCodeAt(start - line.from - 1))) start--;
            hide(start, node.to);
          }
          return false;
        }

        case 'Emphasis':
          mark(node.from, node.to, 'mv-em');
          return;
        case 'StrongEmphasis':
          mark(node.from, node.to, 'mv-strong');
          return;
        case 'Strikethrough':
          mark(node.from, node.to, 'mv-strike');
          return;
        case 'InlineCode':
          mark(node.from, node.to, 'mv-code');
          return;

        case 'EmphasisMark':
        case 'StrikethroughMark':
        case 'CodeMark': {
          const parent = node.node.parent;
          if (!parent || (name === 'CodeMark' && parent.name !== 'InlineCode')) return false;
          if (touches(parent.from, parent.to)) mark(node.from, node.to, 'mv-syntax');
          else hide(node.from, node.to);
          return false;
        }

        case 'Escape':
          if (!touches(node.from, node.to)) hide(node.from, node.from + 1);
          return false;

        case 'Link': {
          const link = node.node;
          const url = addressNode(link);
          const [open, close] = link.getChildren('LinkMark');
          if (!open || !close) return;
          // A link without an address of its own takes the one defined for its label elsewhere in
          // the document. Bracketed text that leads nowhere is plain text.
          const href = url ? slice(url.from, url.to) : referenceAddress(link, slice, references);
          if (href === undefined) return;
          if (touches(node.from, node.to)) {
            mark(open.from, open.to, 'mv-syntax');
            mark(close.from, node.to, 'mv-syntax');
          } else {
            hide(open.from, open.to);
            hide(close.from, node.to);
          }
          if (close.from > open.to) {
            out.push(linkMark(href).range(open.to, close.from));
          }
          return;
        }

        case 'Image': {
          const image = node.node;
          const url = addressNode(image);
          const source = url ? slice(url.from, url.to) : referenceAddress(image, slice, references);
          if (source === undefined) return false;
          const [open, close] = image.getChildren('LinkMark');
          const alt = open && close ? doc.sliceString(open.to, close.from) : '';
          const widget = new ImageWidget(source, alt);
          if (touches(node.from, node.to)) {
            // While the reference is being edited the picture stays visible right after it.
            mark(node.from, node.to, 'mv-syntax');
            out.push(Decoration.widget({ widget, side: 1 }).range(node.to));
          } else {
            replace(node.from, node.to, Decoration.replace({ widget }));
          }
          return false;
        }

        case 'Autolink': {
          const url = node.node.getChild('URL');
          if (!url) return false;
          if (touches(node.from, node.to)) {
            mark(node.from, url.from, 'mv-syntax');
            mark(url.to, node.to, 'mv-syntax');
          } else {
            hide(node.from, url.from);
            hide(url.to, node.to);
          }
          out.push(linkMark(doc.sliceString(url.from, url.to)).range(url.from, url.to));
          return false;
        }

        case 'URL': {
          const parent = node.node.parent?.name;
          if (parent !== 'Link' && parent !== 'Image' && parent !== 'Autolink' && parent !== 'LinkReference') {
            out.push(linkMark(doc.sliceString(node.from, node.to)).range(node.from, node.to));
          }
          return false;
        }

        case 'LinkReference':
          mark(node.from, node.to, 'mv-syntax');
          return false;

        case 'FootnoteReference': {
          const label = normalizeNoteLabel(slice(node.from + 2, node.to - 1));
          const note = footnotes.get(label);
          // A reference to a note that is written nowhere is plain text.
          if (!note) return false;
          if (touches(node.from, node.to)) {
            mark(node.from, node.to, 'mv-syntax');
          } else {
            const widget = new FootnoteWidget(note.number, false, footnoteAddress(label, false), hinted(note.text));
            out.push(Decoration.replace({ widget }).range(node.from, node.to));
          }
          return false;
        }

        case 'InlineMath':
        case 'DisplayMath': {
          const tex = texOf(node.node, slice);
          // Marks with nothing but spaces between them are not a formula to draw.
          if (tex === '') return false;
          const display = name === 'DisplayMath';
          if (touches(node.from, node.to)) {
            // While the formula is being written its drawing stays right after it, as a picture
            // does. Its marks, and the mark a quote puts on a line it goes on to, are looked at below.
            mark(node.from, node.to, 'mv-math-source');
            out.push(Decoration.widget({ widget: new MathWidget(tex, display, true), side: 1 }).range(node.to));
            return;
          }
          replace(node.from, node.to, Decoration.replace({ widget: new MathWidget(tex, display) }));
          return false;
        }

        case 'MathBlock':
          // Reached only while the formula is open as text: drawn, it is replaced as a whole and
          // is not in the visible ranges.
          eachLine(node.from, node.to, (line) => lineClass(line.from, 'mv-mathblock'));
          return;

        case 'MathMark':
          mark(node.from, node.to, 'mv-syntax');
          return false;

        case 'FootnoteDefinition':
          eachLine(node.from, node.to, (line) => lineClass(line.from, 'mv-footnote'));
          return;

        case 'FootnoteLabel': {
          const label = normalizeNoteLabel(slice(node.from + 2, node.to - 2));
          const note = footnotes.get(label);
          // A note nothing refers to has no number: its label stays as it is written.
          if (!note || touches(node.from, node.to)) {
            mark(node.from, node.to, 'mv-syntax');
          } else {
            // The number stands for the label and for the space after it.
            const line = doc.lineAt(node.from);
            const spaceAfter = node.to < line.to && line.text.charCodeAt(node.to - line.from) === 32;
            const widget = new FootnoteWidget(note.number, true, footnoteAddress(label, true), hinted(options.footnoteBack ?? ''));
            out.push(Decoration.replace({ widget }).range(node.from, spaceAfter ? node.to + 1 : node.to));
          }
          return false;
        }

        case 'HTMLTag': {
          const role = roleOf(node);
          if (!role) {
            // Not on the list, or without the tag that goes with it: the text it is written in.
            mark(node.from, node.to, 'mv-html');
          } else if (role.kind === 'break') {
            if (touches(node.from, node.to)) {
              mark(node.from, node.to, 'mv-html');
            } else {
              // At the end of a line the text already goes on below: there the tag is only hidden.
              const line = doc.lineAt(node.to);
              const last = line.text.slice(node.to - line.from).trim() === '';
              replace(node.from, node.to, last ? hidden : Decoration.replace({ widget: breakWidget }));
            }
          } else if (role.kind === 'image') {
            const { image } = role;
            const widget = new ImageWidget(image.src, image.alt, image.width, image.height, image.title);
            if (touches(node.from, node.to)) {
              // As with an image of Markdown, the picture stays next to the tag being edited.
              mark(node.from, node.to, 'mv-html');
              out.push(Decoration.widget({ widget, side: 1 }).range(node.to));
            } else {
              replace(node.from, node.to, Decoration.replace({ widget }));
            }
          } else {
            const element = role.kind === 'open' ? role : roles.get(role.from);
            if (element?.kind !== 'open') return false;
            if (touches(element.from, element.to)) mark(node.from, node.to, 'mv-html');
            else hide(node.from, node.to);
            drawContent(element);
          }
          return false;
        }

        case 'Comment':
        case 'ProcessingInstruction':
          mark(node.from, node.to, 'mv-html');
          return false;

        case 'HTMLBlock':
        case 'CommentBlock':
        case 'ProcessingInstructionBlock':
          eachLine(node.from, node.to, (line) => lineClass(line.from, 'mv-htmlblock'));
          return false;

        case 'Blockquote': {
          // A quote that opens with a marker such as "[!NOTE]" is an alert: every line of it
          // takes the colour of its kind, and a title stands for the marker.
          const first = doc.lineAt(node.from);
          const alert = alertOf(first.text.slice(node.from - first.from));
          eachLine(node.from, node.to, (line) => {
            lineInfo(line.from).quote += 1;
            if (alert) lineClass(line.from, `mv-alert mv-alert-${alert.kind}`);
          });
          if (alert && inside(first)) {
            const from = node.from + alert.from;
            const to = node.from + alert.to;
            if (touches(first.from, first.to)) mark(from, to, 'mv-syntax');
            else out.push(Decoration.replace({ widget: new AlertTitleWidget(alert.kind) }).range(from, to));
          }
          return;
        }

        case 'QuoteMark': {
          const line = doc.lineAt(node.from);
          if (touches(line.from, line.to)) {
            mark(node.from, node.to, 'mv-syntax');
          } else {
            const spaceAfter = node.to < line.to && line.text.charCodeAt(node.to - line.from) === 32;
            hide(node.from, spaceAfter ? node.to + 1 : node.to);
          }
          return false;
        }

        case 'ListItem': {
          // Lines that continue the item hang under its text.
          const first = doc.lineAt(node.from);
          eachLine(first.to + 1, node.to, (line) => {
            if (line.from <= first.from) return;
            let blank = 0;
            while (blank < line.length && isBlank(line.text.charCodeAt(blank))) blank++;
            if (blank === 0 || blank === line.length) return;
            lineInfo(line.from).columns = columnsOf(line.text.slice(0, blank));
            mark(line.from, line.from + blank, 'mv-li-prefix');
          });
          return;
        }

        case 'ListMark': {
          const item = node.node.parent;
          const list = item?.parent;
          if (!item || !list) return false;
          const line = doc.lineAt(node.from);
          let start = node.from;
          while (start > line.from && isBlank(line.text.charCodeAt(start - line.from - 1))) start--;
          // Inside a quote, the space right after ">" belongs to the quote mark and is hidden with it.
          if (start > line.from && start < node.from && line.text.charCodeAt(start - line.from - 1) === 62) start++;
          const task = item.getChild('Task')?.getChild('TaskMarker');
          const end = Math.min(line.to, (task && task.to <= line.to ? task.to : node.to) + 1);
          lineInfo(line.from).columns = columnsOf(line.text.slice(start - line.from, end - line.from));
          // Indentation, marker and check box use the monospace font, so their width is known and
          // wrapped lines can be aligned with the text of the item.
          mark(start, end, 'mv-li-prefix');
          if (list.name === 'BulletList' && !touches(node.from, node.to)) {
            out.push(Decoration.replace({ widget: bulletWidget }).range(node.from, node.to));
          } else {
            mark(node.from, node.to, 'mv-li-mark');
          }
          return false;
        }

        case 'TaskMarker':
          if (touches(node.from, node.to)) {
            mark(node.from, node.to, 'mv-syntax');
          } else {
            const checked = /[xX]/.test(doc.sliceString(node.from + 1, node.from + 2));
            out.push(Decoration.replace({ widget: new CheckboxWidget(checked, options.reading) }).range(node.from, node.to));
          }
          return false;

        case 'FencedCode': {
          const code = node.node;
          const first = doc.lineAt(node.from);
          const last = doc.lineAt(node.to);
          const fences = code.getChildren('CodeMark');
          const open = fences[0];
          const close = fences.length > 1 ? fences[fences.length - 1] : undefined;
          const closed = close !== undefined && close.from >= last.from && last.number > first.number;
          const shown = touches(first.from, last.to);
          eachLine(node.from, node.to, (line) => lineClass(line.from, 'mv-codeblock'));
          if (open && inside(first)) {
            lineClass(first.from, 'mv-code-first');
            if (shown) {
              mark(open.from, first.to, 'mv-syntax');
            } else {
              const info = code.getChild('CodeInfo');
              const language = info ? doc.sliceString(info.from, info.to).trim() : '';
              out.push(Decoration.replace({ widget: new FenceWidget(language) }).range(open.from, first.to));
              lineClass(first.from, 'mv-fence');
            }
          }
          if (inside(last)) {
            lineClass(last.from, 'mv-code-last');
            if (closed && close) {
              if (shown) {
                mark(close.from, last.to, 'mv-syntax');
              } else {
                hide(close.from, last.to);
                lineClass(last.from, 'mv-fence');
              }
            }
          }
          return false;
        }

        case 'CodeBlock': {
          const first = doc.lineAt(node.from);
          const last = doc.lineAt(node.to);
          eachLine(node.from, node.to, (line) => lineClass(line.from, 'mv-codeblock'));
          if (inside(first)) lineClass(first.from, 'mv-code-first');
          if (inside(last)) lineClass(last.from, 'mv-code-last');
          return false;
        }

        case 'HorizontalRule': {
          const line = doc.lineAt(node.from);
          lineClass(line.from, 'mv-rule-line');
          if (touches(line.from, line.to)) mark(node.from, node.to, 'mv-syntax');
          else out.push(Decoration.replace({ widget: ruleWidget }).range(node.from, node.to));
          return false;
        }

        case 'Table':
          // Reached only when the table is shown as text (nested in a list or quote, or being
          // edited as text); otherwise it is replaced as a whole and is not in the visible ranges.
          eachLine(node.from, node.to, (line) => lineClass(line.from, 'mv-table-source'));
          return false;

        case 'CodeText':
        case 'CodeInfo':
        case 'LinkMark':
        case 'LinkTitle':
        case 'LinkLabel':
        case 'Entity':
        case 'HardBreak':
          return false;

        default:
          return;
      }
    };
    /** How many of the nodes of NESTS the node at hand is inside of. */
    let nesting = 0;
    tree.iterate({
      from: visible.from,
      to: visible.to,
      enter(node) {
        const nests = NESTS.has(node.name);
        if (nests && nesting >= MAX_INLINE_DEPTH) return false;
        const result = enter(node);
        // A node is left only when it was entered: the two are counted alike.
        if (nests && result !== false) nesting += 1;
        return result;
      },
      leave(node) {
        if (NESTS.has(node.name)) nesting -= 1;
      },
    });
  }

  for (const [from, info] of lines) {
    const style: string[] = [];
    if (info.columns > 0) style.push(`--mv-cols:${info.columns}`);
    if (info.quote > 0) {
      info.classes.push('mv-quote');
      style.push(`--mv-quote:${Math.min(info.quote, 6)}`);
    }
    if (info.classes.length === 0 && style.length === 0) continue;
    out.push(
      Decoration.line(
        style.length > 0
          ? { class: info.classes.join(' '), attributes: { style: style.join(';') } }
          : { class: info.classes.join(' ') },
      ).range(from),
    );
  }
  return Decoration.set(out, true);
}

export const inlinePreview = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = this.build(view);
    }

    update(update: ViewUpdate): void {
      if (
        update.docChanged ||
        update.viewportChanged ||
        update.selectionSet ||
        syntaxTree(update.startState) !== syntaxTree(update.state) ||
        update.startState.facet(readingMode) !== update.state.facet(readingMode) ||
        update.startState.field(referenceField, false) !== update.state.field(referenceField, false) ||
        update.startState.field(footnoteField, false) !== update.state.field(footnoteField, false) ||
        update.startState.facet(environment) !== update.state.facet(environment)
      ) {
        this.decorations = this.build(update.view);
      }
    }

    build(view: EditorView): DecorationSet {
      return buildInlineDecorations(view.state, view.visibleRanges, {
        reading: view.state.facet(readingMode),
        linkHint: text(view, 'link.open').replace('{0}', text(view, view.state.facet(environment).linkKey)),
        references: view.state.field(referenceField, false) ?? NO_REFERENCES,
        footnotes: view.state.field(footnoteField, false) ?? NO_FOOTNOTES,
        footnoteBack: text(view, 'footnote.back'),
      });
    }
  },
  { decorations: (plugin) => plugin.decorations },
);
