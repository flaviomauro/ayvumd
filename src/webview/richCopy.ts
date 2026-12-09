// "Copy as Formatted Text": Markdown turned into the HTML other programs take as formatted text
// (a mail, a document, a chat), for what was written here to be pasted there with its headings,
// lists, tables and links.
//
// The HTML is written by the writer of markdownHtml.ts as it is: only its elements are ever
// written, with no attribute taken from the document but the address of a link or of a picture
// on the web, and the text of the document always escaped. Nothing is drawn and nothing is
// loaded: a formula is copied as it is written, a diagram as its code, and a picture or a link
// that only means something inside the project as its text.
import { NO_FOOTNOTES } from './livePreview/footnotes';
import { NO_REFERENCES } from './livePreview/references';
import { HtmlWriter, parseMarkdown, webAddress, type WriterContext } from './markdownHtml';

export { webAddress };

/**
 * Says, next to the formatted text on the clipboard, that its plain text is the Markdown it was
 * made from: pasted back into this editor, that is what is written.
 */
export const MARKDOWN_SOURCE = 'application/x-markdown-source';

/** What the copy needs to know of the document it is made from. */
export type CopyContext = WriterContext;

export const PLAIN_COPY: CopyContext = { references: NO_REFERENCES, footnotes: NO_FOOTNOTES, math: true, alertTitle: (kind) => kind };

/** What is put on the clipboard: formatted text for other programs, and the Markdown it was made from. */
export interface FormattedCopy {
  html: string;
  text: string;
}

/** As much of a page as copying takes. */
export interface CopyTarget {
  addEventListener(type: string, listener: (event: ClipboardEvent) => void, capture: boolean): void;
  removeEventListener(type: string, listener: (event: ClipboardEvent) => void, capture: boolean): void;
  execCommand(command: string): boolean;
  /**
   * Has something selected for the time of the copy, where nothing is: a browser asked to copy
   * does so only when something is selected. Answers how to put the selection back as it was.
   */
  holdSelection(): () => void;
}

/**
 * Puts a copy on the clipboard the way a page may: the browser is asked to copy, and when it
 * asks the page what, it is given this. True when the browser took the copy.
 *
 * The editor answers the same question with the text that is selected: the answer is given
 * before the question gets to it.
 */
export function writeToClipboard(target: CopyTarget, copy: FormattedCopy): boolean {
  let written = false;
  const fill = (event: ClipboardEvent): void => {
    const data = event.clipboardData;
    if (!data) return;
    data.setData('text/html', copy.html);
    data.setData('text/plain', copy.text);
    data.setData(MARKDOWN_SOURCE, '1');
    event.preventDefault();
    event.stopImmediatePropagation();
    written = true;
  };
  target.addEventListener('copy', fill, true);
  let release: (() => void) | undefined;
  try {
    release = target.holdSelection();
    target.execCommand('copy');
  } catch {
    // A browser that refuses: nothing was copied.
  } finally {
    release?.();
    target.removeEventListener('copy', fill, true);
  }
  return written;
}

/**
 * A page to copy from. With nothing selected in it, a character out of sight is selected for the
 * time of the copy; what was selected, and which way, is put back at once, before anything on
 * the page is told that the selection changed.
 */
export function pageTarget(page: Document): CopyTarget {
  return {
    addEventListener: (type, listener, capture) => page.addEventListener(type, listener as EventListener, capture),
    removeEventListener: (type, listener, capture) => page.removeEventListener(type, listener as EventListener, capture),
    execCommand: (command) => page.execCommand(command),
    holdSelection: () => {
      const selection = page.getSelection();
      if (!selection || !selection.isCollapsed) return () => undefined;
      const { anchorNode, anchorOffset, focusNode, focusOffset } = selection;
      const held = page.createElement('span');
      held.textContent = '.';
      held.setAttribute('aria-hidden', 'true');
      held.style.position = 'fixed';
      held.style.left = '-9999px';
      held.style.top = '0';
      held.style.opacity = '0';
      held.style.userSelect = 'text';
      page.body.append(held);
      selection.selectAllChildren(held);
      return () => {
        held.remove();
        if (anchorNode?.isConnected && focusNode?.isConnected) selection.setBaseAndExtent(anchorNode, anchorOffset, focusNode, focusOffset);
        else selection.removeAllRanges();
      };
    },
  };
}

/** The HTML of some Markdown: a part of a document, or all of it without its front matter. */
export function markdownToHtml(markdown: string, context: CopyContext = PLAIN_COPY): string {
  const source = markdown.replace(/\r\n?/g, '\n');
  if (source.trim() === '') return '';
  return new HtmlWriter(source, context).whole(parseMarkdown(source, context.math));
}
