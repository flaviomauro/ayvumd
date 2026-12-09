// Decides what a link clicked in the editor is allowed to do. No dependency on the VS Code API.

export type LinkTarget =
  | { kind: 'external'; url: string }
  | { kind: 'anchor'; id: string }
  | { kind: 'file'; path: string; absolute: boolean; drive: boolean; fragment: string }
  | { kind: 'blocked' };

/** Only these leave the editor. `command:`, `file:`, `javascript:`, `vscode:` and the rest never do. */
const EXTERNAL_SCHEMES = new Set(['http', 'https', 'mailto']);

function decode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function classifyLink(href: string): LinkTarget {
  const value = href.trim();
  if (value === '' || value.startsWith('//')) return { kind: 'blocked' };
  if (value.startsWith('#')) return { kind: 'anchor', id: decode(value.slice(1)) };

  const scheme = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(value)?.[1]?.toLowerCase();
  // A single letter before the colon is a Windows drive ("C:\notes\a.md"), not a scheme.
  if (scheme && scheme.length > 1) {
    return EXTERNAL_SCHEMES.has(scheme) ? { kind: 'external', url: value } : { kind: 'blocked' };
  }

  const hash = value.indexOf('#');
  const beforeFragment = hash < 0 ? value : value.slice(0, hash);
  const query = beforeFragment.indexOf('?');
  const path = decode(query < 0 ? beforeFragment : beforeFragment.slice(0, query)).replace(/\\/g, '/');
  if (path === '') return { kind: 'blocked' };
  const drive = /^[a-zA-Z]:\//.test(path);
  return {
    kind: 'file',
    path,
    absolute: drive || path.startsWith('/'),
    drive,
    fragment: hash < 0 ? '' : decode(value.slice(hash + 1)),
  };
}

const MARKDOWN_PATH = /\.(md|markdown|mdown|mkd|mkdn|mdwn)$/i;

export function isMarkdownPath(path: string): boolean {
  return MARKDOWN_PATH.test(path);
}

// ---------------------------------------------------------------------------------------------
// Writing links

export type FileKind = 'image' | 'video' | 'markdown' | 'other';

/** Pictures the editor shows in place: the formats a webview displays. */
const IMAGE_PATH = /\.(png|jpe?g|gif|webp|bmp|avif|svg)$/i;
/** Videos the editor shows as a player. Whether one plays depends on how it was encoded. */
const VIDEO_PATH = /\.(mp4|m4v|webm|ogv|mov)$/i;

export function fileKind(path: string): FileKind {
  if (IMAGE_PATH.test(path)) return 'image';
  if (VIDEO_PATH.test(path)) return 'video';
  return isMarkdownPath(path) ? 'markdown' : 'other';
}

/** The last part of a path, percent-decoded: the name of the file as the user knows it. */
export function fileName(path: string): string {
  const name = path.replace(/\/+$/, '').split('/').pop() ?? '';
  return decode(name);
}

/** A file name without its extension ("notes.final.md" gives "notes.final"). */
export function withoutExtension(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(0, dot) : name;
}

/**
 * One folder or file name as part of a link. The few characters a link would read as something
 * else are encoded; everything else, accents and spaces included, stays readable.
 */
function encodeSegment(segment: string): string {
  return segment.replace(/[%#?\\]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
}

const isDrive = (segment: string | undefined): boolean => segment !== undefined && /^[a-zA-Z]:$/.test(segment);

/**
 * The path that leads from a folder to a file, as a link writes it: relative, with "/" between
 * the parts. Both arguments are absolute paths as a URI has them ("/c:/notes/a.md" on Windows).
 * Null when no relative path exists, which is the case of two different drives.
 */
export function relativeTarget(fromFolder: string, toFile: string): string | null {
  const from = fromFolder.split('/').filter((part) => part !== '');
  const to = toFile.split('/').filter((part) => part !== '');
  if (to.length === 0) return null;
  if (isDrive(from[0]) || isDrive(to[0])) {
    // The letter of a drive is the same drive in either case.
    if (from[0]?.toLowerCase() !== to[0]?.toLowerCase()) return null;
    from[0] = to[0]!;
  }
  let shared = 0;
  while (shared < from.length && shared < to.length - 1 && from[shared] === to[shared]) shared += 1;
  const up = from.slice(shared).map(() => '..');
  const down = to.slice(shared).map(encodeSegment);
  return [...up, ...down].join('/');
}

/**
 * The line a fragment such as "L12" or "L12,5" names, counted from zero, for a link to a file
 * that is not Markdown ("build.gradle#L12" opens the file at line 12).
 */
export function lineOfFragment(fragment: string): { line: number; column: number } | null {
  const match = /^L(\d{1,7})(?:[,:](\d{1,7}))?(?:-L?\d+(?:[,:]\d+)?)?$/i.exec(fragment.trim());
  if (!match) return null;
  const line = Number(match[1]);
  const column = Number(match[2] ?? 1);
  return line >= 1 && column >= 1 ? { line: line - 1, column: column - 1 } : null;
}
