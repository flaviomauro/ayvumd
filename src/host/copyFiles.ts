// Where a file pasted into a document is saved, and under which name.
//
// These are the rules of VS Code's own Markdown editor (the settings `markdown.copyFiles.*`), so
// that a paste in the visual editor leaves the file exactly where a paste in the text editor
// would. Paths are the paths of URIs: "/" between the parts, "/c:/..." on Windows.
// No dependency on the VS Code API.

export type MediaKind = 'image' | 'video' | 'audio';

/** What is copied into the workspace: pictures, videos and sound, told by the type the clipboard names. */
export function mediaKind(mime: string): MediaKind | null {
  const type = mime.trim().toLowerCase();
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('video/')) return 'video';
  if (type.startsWith('audio/')) return 'audio';
  return null;
}

/** The extension of a file that came without one, by the type of its content. */
const EXTENSIONS: Readonly<Record<string, string>> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/bmp': 'bmp',
  'image/avif': 'avif',
  'image/svg+xml': 'svg',
  'image/tiff': 'tiff',
  'image/x-icon': 'ico',
  'image/vnd.microsoft.icon': 'ico',
  'image/apng': 'apng',
  'image/heic': 'heic',
  'image/heif': 'heif',
  'image/jxl': 'jxl',
  'video/mp4': 'mp4',
  'video/quicktime': 'mov',
  'video/webm': 'webm',
  'video/ogg': 'ogv',
  'video/mpeg': 'mpeg',
  'video/x-matroska': 'mkv',
  'video/x-msvideo': 'avi',
  'audio/mpeg': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/aac': 'aac',
  'audio/ogg': 'ogg',
  'audio/opus': 'opus',
  'audio/flac': 'flac',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/webm': 'weba',
  'audio/aiff': 'aiff',
  'audio/x-aiff': 'aiff',
  'audio/midi': 'mid',
};

/** The extensions a pasted file may be saved with: those of pictures, videos and sound. */
const MEDIA_EXTENSIONS: ReadonlySet<string> = new Set([
  ...Object.values(EXTENSIONS),
  ...['jpeg', 'jpe', 'jfif', 'tif', 'cur', 'psd', 'm4v', 'mpg', 'wmv', '3gp', 'oga', 'aif', 'wma', 'midi'],
]);

/** Names Windows keeps for devices, whatever the extension. */
const RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
/** Characters a file name cannot have on one system or another. */
const FORBIDDEN = '<>:"|?*';
const MAX_STEM_LENGTH = 100;

/**
 * The name a pasted file is saved under. The clipboard chooses a name, never a place: only the
 * last part of what it gives is kept, and what a file system would refuse, or would read as
 * something else (a hidden file, a device), is taken out.
 *
 * The name always ends as a picture, a video or a sound file does. A file said to be a picture
 * and named "build.sh" is saved as "build.sh.png": a paste never leaves a script behind, and
 * never takes the place of a file of the project, even when files of the same name are replaced.
 * Null when no such ending is known for it.
 */
export function safeFileName(name: string, mime: string): string | null {
  const last = name.replace(/\\/g, '/').split('/').pop() ?? '';
  let cleaned = '';
  for (const char of last) {
    const code = char.codePointAt(0) ?? 0;
    cleaned += code < 32 || code === 127 || FORBIDDEN.includes(char) ? '-' : char;
  }
  cleaned = cleaned.trim().replace(/^\.+/, '').replace(/[. ]+$/, '');
  const dot = cleaned.lastIndexOf('.');
  let stem = dot > 0 ? cleaned.slice(0, dot) : cleaned;
  let extension = dot > 0 ? cleaned.slice(dot + 1) : '';
  if (!/^[A-Za-z0-9]{1,10}$/.test(extension)) {
    // "notes of 3.5 weeks" has no extension: the dot is part of the name.
    stem = cleaned;
    extension = '';
  }
  if (!MEDIA_EXTENSIONS.has(extension.toLowerCase())) {
    const byType = EXTENSIONS[mime.trim().toLowerCase()];
    if (byType === undefined) return null;
    stem = cleaned;
    extension = byType;
  }
  stem = stem.trim();
  if (stem === '') stem = mediaKind(mime) ?? 'file';
  if (RESERVED.test(stem)) stem = `_${stem}`;
  stem = [...stem].slice(0, MAX_STEM_LENGTH).join('').trim();
  return `${stem}.${extension}`;
}

// ---------------------------------------------------------------------------------------------
// Paths

/** The folder of a path: "/a/b/c.md" gives "/a/b". */
export function dirname(path: string): string {
  const trimmed = path.length > 1 ? path.replace(/\/+$/, '') : path;
  const slash = trimmed.lastIndexOf('/');
  if (slash < 0) return '';
  return slash === 0 ? '/' : trimmed.slice(0, slash);
}

/** The last part of a path. */
export function basename(path: string): string {
  const trimmed = path.replace(/\/+$/, '');
  return trimmed.slice(trimmed.lastIndexOf('/') + 1);
}

/** The extension of a file name, with its dot: ".md"; empty when the name has none. */
export function extname(name: string): string {
  const base = basename(name);
  const dot = base.lastIndexOf('.');
  return dot > 0 ? base.slice(dot) : '';
}

/** An absolute path without "." and "..", which never climbs above the root. */
export function normalizePath(path: string): string {
  const parts: string[] = [];
  for (const part of path.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') parts.pop();
    else parts.push(part);
  }
  return `/${parts.join('/')}`;
}

/** The path that leads from the folder `from` to `to`, both absolute. */
export function relativePath(from: string, to: string): string {
  const source = normalizePath(from).split('/').filter(Boolean);
  const target = normalizePath(to).split('/').filter(Boolean);
  let shared = 0;
  while (shared < source.length && shared < target.length && source[shared] === target[shared]) shared += 1;
  return [...source.slice(shared).map(() => '..'), ...target.slice(shared)].join('/');
}

/** True when `path` is somewhere below the folder `root`. */
export function isInside(root: string, path: string): boolean {
  return path.startsWith(`${root.replace(/\/+$/, '')}/`);
}

/** What is at a path: nothing, a link that leads somewhere else, or an ordinary file or folder. */
export type PathEntry = 'none' | 'link' | 'other';

/**
 * Whether a file may be written at `target` when the settings that chose the place are not
 * trusted: the place is below the folder `root`, and nothing on the way to it is a link, which
 * could lead out of that folder. Both are absolute paths written with "/".
 */
export async function reachedSafely(root: string, target: string, entryAt: (path: string) => Promise<PathEntry>): Promise<boolean> {
  const base = normalizePath(root);
  // A path that changes when it is made plain could say one folder and mean another.
  if (normalizePath(target) !== target || !isInside(base, target)) return false;
  let current = base === '/' ? '' : base;
  const below = target.slice(current.length);
  if (below.includes('\\')) return false;
  for (const part of below.split('/').filter(Boolean)) {
    current = `${current}/${part}`;
    const entry = await entryAt(current);
    if (entry === 'none') return true; // from here on nothing exists yet: there is no link to follow
    if (entry === 'link') return false;
  }
  return true;
}

// ---------------------------------------------------------------------------------------------
// The setting `markdown.copyFiles.destination`

const MAX_GLOB_LENGTH = 500;
const MAX_DESTINATION_LENGTH = 2000;
const MAX_PATH_LENGTH = 4096;
const MAX_ALTERNATIVES = 64;

type GlobToken =
  | { kind: 'char'; char: string }
  /** "?": one character of a name. */
  | { kind: 'one' }
  /** "*": any run of characters of a name. */
  | { kind: 'name' }
  /** "**": any run of characters, folders included. */
  | { kind: 'any' }
  /** "**" followed by "/": no folder, or any number of them. */
  | { kind: 'folders' }
  /** "[...]": one character of a set. */
  | { kind: 'set'; ranges: [string, string][]; negated: boolean };

/** What a glob with "{a,b}" stands for: one glob for each choice. Empty when there are too many. */
function alternatives(glob: string): string[] {
  const open = glob.indexOf('{');
  const close = open < 0 ? -1 : glob.indexOf('}', open);
  if (open < 0 || close < 0) return [glob];
  const out: string[] = [];
  for (const rest of alternatives(glob.slice(close + 1))) {
    for (const choice of glob.slice(open + 1, close).split(',')) {
      out.push(glob.slice(0, open) + choice + rest);
      if (out.length > MAX_ALTERNATIVES) return [];
    }
  }
  return out;
}

function tokensOf(glob: string): GlobToken[] {
  const tokens: GlobToken[] = [];
  for (let at = 0; at < glob.length; at++) {
    const char = glob[at] ?? '';
    if (char === '*') {
      if (glob[at + 1] !== '*') {
        tokens.push({ kind: 'name' });
        continue;
      }
      while (glob[at + 1] === '*') at += 1;
      if (glob[at + 1] === '/') {
        at += 1;
        tokens.push({ kind: 'folders' });
      } else {
        tokens.push({ kind: 'any' });
      }
    } else if (char === '?') {
      tokens.push({ kind: 'one' });
    } else if (char === '[' && glob.indexOf(']', at + 2) > 0) {
      const close = glob.indexOf(']', at + 2);
      const body = glob.slice(at + 1, close);
      const negated = body.startsWith('!') || body.startsWith('^');
      const chars = [...(negated ? body.slice(1) : body)];
      const ranges: [string, string][] = [];
      for (let index = 0; index < chars.length; index++) {
        const first = chars[index] ?? '';
        const last = chars[index + 1] === '-' && chars[index + 2] !== undefined ? chars[index + 2]! : first;
        if (last !== first) index += 2;
        ranges.push([first, last]);
      }
      tokens.push({ kind: 'set', ranges, negated });
      at = close;
    } else {
      tokens.push({ kind: 'char', char });
    }
  }
  return tokens;
}

/** True when the whole of `path` is what the tokens describe. The time it takes grows with length times length, never faster. */
function matchesTokens(tokens: readonly GlobToken[], path: string): boolean {
  const length = path.length;
  // `after[at]`: the tokens that follow the current one describe the path from `at` on.
  let after = new Uint8Array(length + 1);
  after[length] = 1;
  for (let index = tokens.length - 1; index >= 0; index--) {
    const token = tokens[index]!;
    const here = new Uint8Array(length + 1);
    // For "**/": some folder boundary from `at` on leads to a match.
    let boundary = 0;
    for (let at = length; at >= 0; at--) {
      const char = at < length ? path[at]! : '';
      const next = at < length ? here[at + 1]! : 0;
      const rest = at < length ? after[at + 1]! : 0;
      let matched = 0;
      switch (token.kind) {
        case 'char':
          matched = char === token.char ? rest : 0;
          break;
        case 'one':
          matched = char !== '' && char !== '/' ? rest : 0;
          break;
        case 'set': {
          const inSet = token.ranges.some(([first, last]) => char >= first && char <= last);
          matched = char !== '' && char !== '/' && inSet !== token.negated ? rest : 0;
          break;
        }
        case 'name':
          matched = after[at]! || (char !== '' && char !== '/' ? next : 0);
          break;
        case 'any':
          matched = after[at]! || (char !== '' ? next : 0);
          break;
        case 'folders':
          if (char === '/' && rest) boundary = 1;
          matched = after[at]! || boundary;
          break;
      }
      here[at] = matched ? 1 : 0;
    }
    after = here;
  }
  return after[0] === 1;
}

/**
 * Whether a path is what a glob of the setting describes: "*" stays within a name, "**" crosses
 * folders, "?" is one character, "{a,b}" is one of several and "[...]" one character of a set.
 * Names that start with a dot are matched like any other.
 */
export function matchesGlob(glob: string, path: string): boolean {
  if (glob.length > MAX_GLOB_LENGTH || path.length > MAX_PATH_LENGTH) return false;
  return alternatives(glob).some((choice) => matchesTokens(tokensOf(choice), path));
}

/** The globs one key of the setting stands for: from a workspace folder when it starts with "/", anywhere otherwise. */
function globsOf(key: string, workspaceFolders: readonly string[]): string[] {
  if (key.startsWith('/')) return workspaceFolders.map((folder) => `${folder.replace(/\/+$/, '')}${key}`);
  return [key.startsWith('**') ? key : `**/${key}`];
}

/**
 * The destination the setting gives for a document: the value of the first glob that matches
 * the path of the document. Undefined when none does, or when the setting is not what it should be.
 */
export function destinationFor(setting: unknown, documentPath: string, workspaceFolders: readonly string[]): string | undefined {
  if (typeof setting !== 'object' || setting === null || Array.isArray(setting)) return undefined;
  for (const [key, destination] of Object.entries(setting as Record<string, unknown>)) {
    if (typeof destination !== 'string' || destination.length > MAX_DESTINATION_LENGTH) continue;
    if (globsOf(key, workspaceFolders).some((glob) => matchesGlob(glob, documentPath))) return destination;
  }
  return undefined;
}

export interface CopyContext {
  /** Path of the document the file is pasted into. */
  documentPath: string;
  /** Path of the workspace folder of the document, when it is in one. */
  workspaceFolder: string | undefined;
  /** Name of the pasted file. */
  fileName: string;
  now: Date;
  /**
   * Whether the "${variable/pattern/replacement/}" form is carried out. The pattern is written
   * in the settings, and one written to take forever would stall the extension: it is used only
   * with settings the user trusts.
   */
  transforms: boolean;
}

const VARIABLE =
  /(?<escape>\\\$)|(?<!\\)\$\{(?<name>\w+)(?:\/(?<pattern>(?:\\\/|[^}/])+)\/(?<replacement>(?:\\\/|[^}/])*)\/)?\}/g;

const unescapeSlashes = (text: string): string => text.replace(/\\\//g, '/');

/**
 * The path of the new file for one destination of the setting. The destination may use the
 * variables VS Code documents (`${documentDirName}`, `${fileName}`, `${unixTime}`...); one that
 * starts with "/" is counted from the workspace folder, one that ends with "/" is a folder, and
 * anything else is counted from the folder of the document.
 */
export function resolveDestination(destination: string, context: CopyContext): string {
  let wanted = destination.trim();
  if (wanted === '') wanted = '${fileName}';
  if (wanted.startsWith('/')) wanted = `\${documentWorkspaceFolder}/${wanted.slice(1)}`;
  if (wanted.endsWith('/')) wanted += '${fileName}';

  const folder = dirname(context.documentPath);
  const documentName = basename(context.documentPath);
  const documentExtension = extname(documentName);
  const root = context.workspaceFolder;
  const variables = new Map<string, string>([
    ['documentDirName', folder],
    ['documentRelativeDirName', root === undefined ? folder : relativePath(root, folder)],
    ['documentFileName', documentName],
    ['documentBaseName', documentName.slice(0, documentName.length - documentExtension.length)],
    ['documentExtName', documentExtension.replace('.', '')],
    ['documentFilePath', context.documentPath],
    ['documentRelativeFilePath', root === undefined ? context.documentPath : relativePath(root, context.documentPath)],
    ['documentWorkspaceFolder', root ?? folder],
    ['fileName', context.fileName],
    ['fileExtName', extname(context.fileName).replace('.', '')],
    ['unixTime', String(context.now.getTime())],
    ['isoTime', context.now.toISOString()],
  ]);

  const resolved = wanted.replace(VARIABLE, (match: string, ...rest: unknown[]) => {
    const groups = rest[rest.length - 1] as Record<string, string | undefined>;
    if (groups.escape) return '$';
    const value = variables.get(groups.name ?? '');
    if (value === undefined) return match;
    if (groups.pattern && groups.replacement !== undefined && context.transforms) {
      try {
        return value.replace(new RegExp(unescapeSlashes(groups.pattern)), unescapeSlashes(groups.replacement));
      } catch {
        return value;
      }
    }
    return value;
  });
  return normalizePath(resolved.startsWith('/') ? resolved : `${folder}/${resolved}`);
}

/**
 * The n-th name tried for a file that must not replace another: the name itself, then
 * "name-1.png", "name-2.png"...
 */
export function numberedPath(path: string, attempt: number): string {
  if (attempt === 0) return path;
  const extension = extname(path);
  const folder = dirname(path);
  const name = basename(path);
  const stem = name.slice(0, name.length - extension.length);
  return `${folder === '/' ? '' : folder}/${stem}-${attempt}${extension}`;
}
