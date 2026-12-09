// What is written into the document for something dropped on the editor.
// No dependency on the VS Code API, and nothing here reads a file or reaches the network: a web
// address is described only by what the drag itself carried.
import { markdownAutolink, markdownImage, markdownLink, videoElement } from '../shared/markdownWrite';
import { fileKind, fileName, withoutExtension, type FileKind } from './links';

export interface Snippet {
  text: string;
  /** True for what goes on lines of its own (a video); false for what goes inside a line. */
  block: boolean;
}

const MAX_TITLE_LENGTH = 200;

function tidy(title: string): string {
  return title.replace(/\s+/g, ' ').trim().slice(0, MAX_TITLE_LENGTH);
}

function decode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * A web address that was dragged. `title` is the name that came with it (the text of the link,
 * or the title of the page when its tab or its address was dragged); it may be empty.
 *  - the address of a picture becomes an image;
 *  - with a title, a link that shows the title, followed by the section when the address names one;
 *  - without one, the address itself.
 * Null when the text is not an http(s) address.
 */
export function webSnippet(address: string, title: string): Snippet | null {
  let url: URL;
  try {
    url = new URL(address.trim());
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  // As it was dragged, unless it holds what an address may not: then as the parser spells it.
  const target = /[\s<>"\\]/.test(address.trim()) ? url.href : address.trim();
  const name = tidy(title);
  if (fileKind(url.pathname) === 'image') {
    return { text: markdownImage(name || withoutExtension(fileName(url.pathname)), target), block: false };
  }
  if (name === '' || name === target || name === url.href) return { text: markdownAutolink(target), block: false };
  // "#:~:text=..." is a highlight made by the browser, not a section of the page.
  const section = url.hash.startsWith('#:~:') ? '' : decode(url.hash.slice(1)).trim();
  return { text: markdownLink(section === '' ? name : `${name} (#${section})`, target), block: false };
}

/**
 * A file or folder of the project that was dragged. `target` is the path from the document to
 * it, as a link writes it; `title` is what a Markdown document calls itself, when known.
 */
export function localSnippet(kind: FileKind | 'folder', target: string, title: string): Snippet {
  const name = fileName(target);
  switch (kind) {
    case 'image':
      return { text: markdownImage(withoutExtension(name), target), block: false };
    case 'video':
      return { text: videoElement(target, withoutExtension(name)), block: true };
    case 'markdown':
      return { text: markdownLink(tidy(title) || withoutExtension(name), target), block: false };
    case 'folder':
      return { text: markdownLink(name, target.endsWith('/') ? target : `${target}/`), block: false };
    default:
      return { text: markdownLink(name, target), block: false };
  }
}

/** The pieces dropped together, as the text and the blocks to insert, in the order they came. */
export function joinSnippets(snippets: readonly Snippet[]): { inline: string; blocks: string[] } {
  return {
    inline: snippets
      .filter((snippet) => !snippet.block)
      .map((snippet) => snippet.text)
      .join(' '),
    blocks: snippets.filter((snippet) => snippet.block).map((snippet) => snippet.text),
  };
}
