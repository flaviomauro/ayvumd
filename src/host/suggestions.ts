// What the address of a link may be completed with, as the extension works it out for the
// editor: which folder is meant by what was typed, and what of that folder is offered.
// No dependency on the VS Code API.
import { MAX_FILE_NAME_LENGTH, MAX_SUGGESTIONS, type PathSuggestion } from '../shared/protocol';
import { classifyLink, fileKind } from './links';

/** Left out of the list: hidden files and folders, and the folder of installed dependencies. */
function hidden(name: string): boolean {
  return name.startsWith('.') || name === 'node_modules';
}

const byName = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

/**
 * The entries of a folder as suggestions: folders first, each group in the order a list of files
 * shows them ("file2" before "file10"), and no more than the editor is prepared to show.
 */
export function pathSuggestions(entries: readonly (readonly [name: string, folder: boolean])[]): PathSuggestion[] {
  return entries
    .filter(([name]) => name !== '' && name.length <= MAX_FILE_NAME_LENGTH && !hidden(name))
    .map(([name, folder]): PathSuggestion => ({ name, kind: folder ? 'folder' : fileKind(name) }))
    .sort((a, b) => Number(b.kind === 'folder') - Number(a.kind === 'folder') || byName.compare(a.name, b.name) || (a.name < b.name ? -1 : 1))
    .slice(0, MAX_SUGGESTIONS);
}

/**
 * The folder meant by what is typed so far in the address of a link ("", "guide/", "../",
 * "/docs/"): a path relative to the document or, with `absolute`, to the workspace folder. Null
 * when what is typed is not a path of the project: an address with a scheme, another machine, a
 * drive of Windows.
 */
export function typedFolder(raw: string): { path: string; absolute: boolean } | null {
  if (raw === '') return { path: '.', absolute: false };
  const target = classifyLink(raw);
  if (target.kind !== 'file' || target.drive || target.fragment !== '') return null;
  return { path: target.path, absolute: target.absolute };
}

/** True when `path` is `root` itself or lies inside it. Both are absolute paths, as a URI has them. */
export function isInside(root: string, path: string): boolean {
  const base = root.endsWith('/') ? root : `${root}/`;
  return path === root || `${path}/` === base || path.startsWith(base);
}
