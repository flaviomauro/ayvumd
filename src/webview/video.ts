// Reads the one piece of HTML the editor draws: a video element written on lines of its own,
// "<video src="clip.mp4" controls></video>". The text is read here, by hand; it is never given
// to an HTML parser, and nothing but the address and the title is taken from it.
import { decodeEntity } from '../shared/entities';

export interface Video {
  /** The path as written in the document. */
  source: string;
  title: string;
}

/** The whole block: an opening tag with its attributes, nothing but white space, the closing tag. */
const ELEMENT = /^<video\b((?:[^>"']|"[^"]*"|'[^']*')*)>\s*<\/video\s*>$/i;
const ATTRIBUTE = /([a-zA-Z_:][-\w:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function decode(value: string): string {
  return value.replace(/&(?:#\d+|#x[0-9a-f]+|[a-z]+);/gi, decodeEntity);
}

/**
 * True for text that may be a video element; cheap, to be asked before reading the whole block.
 * `start` is how the block starts: its first line, or the first characters of it.
 */
export function looksLikeVideo(start: string): boolean {
  return /^<video(?:[\s>]|$)/i.test(start);
}

/** The video a block of text describes, or null when the block is anything else. */
export function parseVideo(html: string): Video | null {
  const attributes = ELEMENT.exec(html.trim())?.[1];
  if (attributes === undefined) return null;
  let source = '';
  let title = '';
  for (const match of attributes.matchAll(ATTRIBUTE)) {
    const name = match[1]!.toLowerCase();
    const value = decode(match[2] ?? match[3] ?? match[4] ?? '');
    if (name === 'src') source = value.trim();
    else if (name === 'title') title = value.trim();
  }
  return source === '' ? null : { source, title };
}
