// Decides what a paste becomes: a file to save and link, a link around the selected text,
// formatted text turned into Markdown, or the plain text the editor would paste by itself.
// The choices follow the settings of VS Code's own Markdown editor.
import { syntaxTree } from '@codemirror/language';
import { EditorSelection, type EditorState } from '@codemirror/state';
import type { EditorView } from '@codemirror/view';
import type { SyntaxNode } from '@lezer/common';
import { linkDestination } from '../shared/markdownWrite';
import { MAX_PASTED_BYTES, MAX_PASTED_FILES, type PasteFilesMode, type PasteUrlMode } from '../shared/protocol';
import { htmlToMarkdown, type HtmlNode } from './pasteHtml';
import { MARKDOWN_SOURCE } from './richCopy';

export interface PasteSettings {
  /** `markdown.editor.pasteUrlAsFormattedLink.enabled`. */
  url: PasteUrlMode;
  /** `markdown.editor.filePaste.enabled`. */
  files: PasteFilesMode;
  /** Formatted text is pasted as Markdown. */
  markdown: boolean;
}

/** A file of the clipboard, as a browser gives it. */
export interface ClipboardFile {
  readonly name: string;
  readonly type: string;
  readonly size: number;
  arrayBuffer(): Promise<ArrayBuffer>;
}

/** The part of a browser's DataTransfer that is used. */
export interface Clipboard {
  readonly types: readonly string[];
  getData(type: string): string;
  readonly files: ArrayLike<ClipboardFile>;
}

export type PastePlan =
  /** Left to the editor: the plain text of the clipboard is pasted. */
  | { kind: 'default' }
  /** Pictures, videos or sound: the host saves them and answers with what to write. */
  | { kind: 'files'; files: ClipboardFile[]; skipped: number }
  /** A web address: a link around the selected text. */
  | { kind: 'link'; url: string }
  | { kind: 'markdown'; text: string };

/** Where the paste goes. */
export interface PasteContext {
  /** True inside code, HTML, a link or the front matter: there, text is only text. */
  literal: boolean;
  /** True when text is selected. */
  selection: boolean;
  /** The Markdown this editor last copied as formatted text, if it did. */
  copied?: string;
}

/** Written by VS Code when text is copied from one of its editors: such text is code, pasted as it is. */
const VSCODE_EDITOR_DATA = 'vscode-editor-data';
const MAX_HTML_LENGTH = 2 * 1024 * 1024;
const MAX_URL_LENGTH = 4096;

const isMedia = (type: string): boolean => /^(?:image|video|audio)\//i.test(type.trim());

/** The single web address a text is, or null: `http`, `https` or `mailto`, with nothing around it. */
export function singleUrl(text: string): string | null {
  const value = text.trim();
  if (value === '' || value.length > MAX_URL_LENGTH || /\s/.test(value)) return null;
  if (/^https?:\/\/[^\s/?#]+/i.test(value)) return value;
  return /^mailto:[^\s@]+@[^\s@]+$/i.test(value) ? value : null;
}

/**
 * What to do with what is on the clipboard. `parse` reads HTML into a tree where nothing runs;
 * it is asked only when the paste may be formatted text.
 */
export function planPaste(
  clipboard: Clipboard,
  context: PasteContext,
  settings: PasteSettings,
  parse: (html: string) => HtmlNode | null,
): PastePlan {
  const plain = clipboard.getData('text/plain');
  const smart = (mode: string): boolean => mode === 'always' || (mode !== 'never' && !context.literal);

  // A spreadsheet puts a picture of the cells next to their text: text wins, and files are for a
  // clipboard that has nothing else to say. A file copied in a file manager comes with its name
  // as text, which says nothing more than the file does.
  const files = Array.from(clipboard.files);
  const lines = plain
    .split(/\r\n|\r|\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '');
  const onlyNames = lines.every((line) => files.some((file) => line === file.name || line.endsWith(`/${file.name}`) || line.endsWith(`\\${file.name}`)));
  if (onlyNames && files.length > 0) {
    if (!smart(settings.files)) return { kind: 'default' };
    const media: ClipboardFile[] = [];
    let size = 0;
    for (const file of files) {
      if (!isMedia(file.type) || media.length >= MAX_PASTED_FILES || size + file.size > MAX_PASTED_BYTES) continue;
      media.push(file);
      size += file.size;
    }
    return { kind: 'files', files: media, skipped: files.length - media.length };
  }
  if (plain.trim() === '') return { kind: 'default' };

  const url = singleUrl(plain);
  if (url && smart(settings.url) && (settings.url !== 'smartWithSelection' || context.selection)) return { kind: 'link', url };

  const types = clipboard.types.map((type) => type.toLowerCase());
  // What "Copy as Formatted Text" copied comes with the Markdown it was made from: that is what is
  // pasted. The copy says so itself, or it is the one this editor remembers having made.
  const own = types.includes(MARKDOWN_SOURCE) || (context.copied !== undefined && plain.replace(/\r\n?/g, '\n') === context.copied);
  const asWritten = types.includes(VSCODE_EDITOR_DATA) || own;
  if (!settings.markdown || context.literal || url || asWritten || !types.includes('text/html')) {
    return { kind: 'default' };
  }
  const html = clipboard.getData('text/html');
  if (html === '' || html.length > MAX_HTML_LENGTH) return { kind: 'default' };
  const tree = parse(html);
  if (!tree) return { kind: 'default' };
  const converted = htmlToMarkdown(tree);
  return converted.rich ? { kind: 'markdown', text: converted.markdown } : { kind: 'default' };
}

/** Parts of a document where what is written is taken literally. */
const LITERAL = new Set([
  'FencedCode',
  'CodeBlock',
  'CodeText',
  'InlineCode',
  'HTMLBlock',
  'HTMLTag',
  'Comment',
  'CommentBlock',
  'ProcessingInstruction',
  'ProcessingInstructionBlock',
  'Frontmatter',
  'Link',
  'Image',
  'Autolink',
  'URL',
  'LinkReference',
  'FootnoteReference',
  'FootnoteLabel',
]);

/** Where a paste would go: the main selection, and whether it is in a part read literally. */
export function pasteContext(state: EditorState): PasteContext {
  const { main } = state.selection;
  let literal = false;
  for (const side of [1, -1] as const) {
    for (let node: SyntaxNode | null = syntaxTree(state).resolveInner(main.from, side); node; node = node.parent) {
      // At the very edge of such a part the cursor is outside it.
      if (LITERAL.has(node.name) && node.from < main.from && node.to > main.from) literal = true;
    }
  }
  return { literal, selection: !main.empty };
}

/**
 * Writes a link to a pasted address. Text selected on one line becomes the text of the link, as
 * it is; a cursor gets an empty link and waits inside it for the text.
 */
export function pasteLink(view: EditorView, url: string): boolean {
  const { state } = view;
  if (state.readOnly) return false;
  const target = linkDestination(url);
  const transaction = state.changeByRange((range) => {
    const selected = state.sliceDoc(range.from, range.to);
    if (selected.includes('\n')) {
      // Several lines cannot be the text of a link: the address replaces them, as any paste would.
      return { changes: { from: range.from, to: range.to, insert: url }, range: EditorSelection.cursor(range.from + url.length) };
    }
    const insert = `[${selected}](${target})`;
    return {
      changes: { from: range.from, to: range.to, insert },
      range: EditorSelection.cursor(selected.trim() === '' ? range.from + 1 + selected.length : range.from + insert.length),
    };
  });
  view.dispatch(state.update(transaction, { userEvent: 'input.paste', scrollIntoView: true }));
  return true;
}

/** Writes text over every selection, exactly as it is. */
export function pasteText(view: EditorView, text: string): boolean {
  const { state } = view;
  if (state.readOnly) return false;
  const transaction = state.replaceSelection(state.toText(text.replace(/\r\n?/g, '\n')));
  view.dispatch(state.update(transaction, { userEvent: 'input.paste', scrollIntoView: true }));
  return true;
}

/**
 * Writes pasted Markdown over the selection. What takes lines of its own (a table, a list,
 * several paragraphs) is set apart from the text around it by empty lines, so that it is read as
 * what it is and not as more of the paragraph it was pasted into.
 */
export function pasteMarkdown(view: EditorView, markdown: string): boolean {
  const { state } = view;
  if (state.readOnly) return false;
  if (!markdown.includes('\n') && !/^(?:#{1,6} |[-+] |\d+\. |> |\||```)/.test(markdown)) return pasteText(view, markdown);
  const { main } = state.selection;
  const first = state.doc.lineAt(main.from);
  const last = state.doc.lineAt(main.to);
  const before = first.text.slice(0, main.from - first.from);
  const after = last.text.slice(main.to - last.from);
  const above = first.number > 1 ? state.doc.line(first.number - 1).text.trim() : '';
  const below = last.number < state.doc.lines ? state.doc.line(last.number + 1).text.trim() : '';
  const splitsBefore = before.trim() !== '';
  const splitsAfter = after.trim() !== '';
  const lead = splitsBefore ? '\n\n' : above !== '' ? '\n' : '';
  const trail = splitsAfter ? '\n\n' : below !== '' ? '\n' : '';
  // Where a line is cut in two, the spaces that were around the cursor go with the cut: they
  // would end one line and start the other.
  const from = splitsBefore ? main.from - (before.length - before.trimEnd().length) : main.from;
  const to = splitsAfter ? main.to + (after.length - after.trimStart().length) : main.to;
  view.dispatch({
    changes: { from, to, insert: lead + markdown + trail },
    selection: { anchor: from + lead.length + markdown.length },
    userEvent: 'input.paste',
    scrollIntoView: true,
  });
  return true;
}
