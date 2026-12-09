// Reads what a drag carries: the addresses of files and web pages, and the name that came with
// a web address. Nothing here touches the page or the network.
import { decodeEntity } from '../shared/entities';
import { MAX_DROPPED, MAX_LINK_LENGTH, MAX_TITLE_LENGTH } from '../shared/protocol';

/** The part of a browser's DataTransfer that is used. */
export interface Transfer {
  readonly types: readonly string[];
  getData(type: string): string;
  readonly files: { readonly length: number };
}

export interface Dropped {
  uris: string[];
  title: string;
  /** Files that came without an address: dragged from outside VS Code. */
  outside: number;
}

/**
 * The lists of addresses a drag may carry. The first is written by VS Code and has every file
 * dragged from the Explorer; the standard one, last, may hold only the first of them.
 */
const VSCODE_URI_LIST = 'application/vnd.code.uri-list';
const RESOURCE_URLS = 'resourceurls';
const URI_LIST = 'text/uri-list';
/** Written by Firefox: the address on the first line, the title on the second. */
const MOZ_URL = 'text/x-moz-url';

const MAX_HTML_LENGTH = 20_000;

/**
 * True when a drag brings files or addresses, which the editor turns into images, videos and
 * links. Text that is only text (a selection being moved, for example) is left to the editor's
 * ordinary handling.
 */
export function carriesReferences(types: readonly string[]): boolean {
  const lower = types.map((type) => type.toLowerCase());
  return [VSCODE_URI_LIST, RESOURCE_URLS, URI_LIST, MOZ_URL, 'files'].some((type) => lower.includes(type));
}

/**
 * Where the tag that starts at `from` ends: its ">", which a quoted value may hold without
 * ending it. The length of the text when the tag is never closed.
 */
function tagEnd(html: string, from: number): number {
  let quote = '';
  for (let at = from; at < html.length; at++) {
    const char = html[at]!;
    if (quote !== '') {
      if (char === quote) quote = '';
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === '>') {
      return at;
    }
  }
  return html.length;
}

// The HTML of a drag is written by whatever page the link came from. It is read by position, in
// one pass: a pattern such as "a tag, anything, its closing tag" is tried again from every "<" of
// a text made of unfinished tags, and the time it takes grows with the square of the length.

/** The text between the tags. A tag that is never closed is text. */
function withoutTags(html: string): string {
  const pieces: string[] = [];
  let at = 0;
  for (let open = html.indexOf('<'); open >= 0; open = html.indexOf('<', at)) {
    const close = tagEnd(html, open);
    if (close === html.length) break;
    pieces.push(html.slice(at, open));
    at = close + 1;
  }
  pieces.push(html.slice(at));
  return pieces.join('');
}

function plain(html: string): string {
  return withoutTags(html)
    .replace(/&(?:#\d+|#x[0-9a-f]+|[a-z]+);/gi, decodeEntity)
    .replace(/\s+/g, ' ')
    .trim();
}

const DESCRIPTION = /\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i;

/** The description of the first picture that has one. */
function imageDescription(html: string): string {
  const image = /<img\b/gi;
  for (let found = image.exec(html); found; found = image.exec(html)) {
    const close = tagEnd(html, found.index);
    const description = DESCRIPTION.exec(html.slice(found.index, close));
    if (description) return plain(description[1] ?? description[2] ?? '');
    image.lastIndex = close;
  }
  return '';
}

/**
 * The name a dragged link shows, read from the HTML a browser puts next to the address: the text
 * of the link or, for a picture that is a link, its description. Only text is taken, as text.
 */
export function titleFromHtml(html: string): string {
  const text = html.slice(0, MAX_HTML_LENGTH);
  const start = text.search(/<a\b/i);
  if (start < 0) return '';
  const rest = text.slice(tagEnd(text, start) + 1);
  const close = rest.search(/<\/a\s*>/i);
  if (close < 0) return '';
  const inner = rest.slice(0, close);
  return plain(inner) || imageDescription(inner);
}

function lines(value: string): string[] {
  return value.split(/\r\n|\r|\n/);
}

export function readDrop(transfer: Transfer): Dropped {
  const uris = new Set<string>();
  const add = (value: string): void => {
    const uri = value.trim();
    // An address has a scheme; anything else in these lists is ignored.
    if (uri.length > 0 && uri.length <= MAX_LINK_LENGTH && /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(uri)) uris.add(uri);
  };
  for (const line of lines(transfer.getData(VSCODE_URI_LIST))) add(line);
  if (uris.size === 0) {
    try {
      const list: unknown = JSON.parse(transfer.getData(RESOURCE_URLS) || '[]');
      if (Array.isArray(list)) for (const item of list) if (typeof item === 'string') add(item);
    } catch {
      // Not the list it should be: the standard one below is read instead.
    }
  }
  if (uris.size === 0) {
    for (const line of lines(transfer.getData(URI_LIST))) if (!line.startsWith('#')) add(line);
  }
  const moz = lines(transfer.getData(MOZ_URL));
  if (uris.size === 0) add(moz[0] ?? '');

  const title = uris.size === 1 ? titleFromHtml(transfer.getData('text/html')) || (moz[1] ?? '').trim() : '';
  return {
    uris: [...uris].slice(0, MAX_DROPPED),
    title: title.slice(0, MAX_TITLE_LENGTH),
    outside: uris.size === 0 ? transfer.files.length : 0,
  };
}
