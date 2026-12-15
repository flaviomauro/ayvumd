// Saves the files pasted into a document: pictures, videos and sound that were on the clipboard.
// Where they go and how they are named follows the settings of VS Code's own Markdown editor
// (`markdown.copyFiles.*`), read here through the VS Code API; the rules are in ./copyFiles.
// No dependency on Node except `lstat` for `file:` symlinks when checking untrusted destinations.
import { lstat } from 'node:fs/promises';
import * as vscode from 'vscode';
import {
  destinationFor,
  dirname,
  mediaKind,
  numberedPath,
  reachedSafely,
  resolveDestination,
  safeFileName,
  type MediaKind,
} from './copyFiles';

export interface PastedFile {
  name: string;
  mime: string;
  data: Uint8Array;
}

export interface SavedFile {
  uri: vscode.Uri;
  kind: MediaKind;
}

/** How many names are tried for a file that must not replace another. */
const MAX_ATTEMPTS = 10_000;

/**
 * True when pasted files are copied next to the document, which is what VS Code does unless
 * `markdown.editor.filePaste.copyIntoWorkspace` says "never".
 */
export function copiesPastedFiles(document: vscode.TextDocument): boolean {
  const value = vscode.workspace.getConfiguration('markdown', document.uri).get<unknown>('editor.filePaste.copyIntoWorkspace');
  return value !== 'never';
}

/** Saves the files of one paste. Names given out during the paste are not given out twice. */
export class PastedFileSaver {
  private readonly taken = new Set<string>();

  constructor(private readonly document: vscode.TextDocument) {}

  /** Saves one file and returns where; undefined when it is not media, or no safe name or place was found for it. */
  async save(file: PastedFile): Promise<SavedFile | undefined> {
    const kind = mediaKind(file.mime);
    if (!kind) return undefined;
    const { document } = this;
    const name = safeFileName(file.name, file.mime);
    if (name === null) return undefined;
    const settings = vscode.workspace.getConfiguration('markdown', document.uri);
    const overwrite = settings.get<unknown>('copyFiles.overwriteBehavior') === 'overwrite';
    const trusted = vscode.workspace.isTrusted;
    const workspaceFolder = vscode.workspace.getWorkspaceFolder(document.uri)?.uri;

    const beside = vscode.Uri.joinPath(document.uri, '..', name);
    const destination = destinationFor(
      settings.get<unknown>('copyFiles.destination'),
      document.uri.path,
      (vscode.workspace.workspaceFolders ?? []).map((folder) => folder.uri.path),
    );
    const wanted =
      destination === undefined
        ? beside
        : document.uri.with({
            path: resolveDestination(destination, {
              documentPath: document.uri.path,
              workspaceFolder: workspaceFolder?.path,
              fileName: name,
              now: new Date(),
              transforms: trusted,
            }),
          });

    // With settings the user trusts, the file goes wherever they say. Otherwise the place has to
    // be inside the workspace (or the folder of the document), and when the one the settings
    // name is not, the file goes next to the document.
    const candidates = wanted.toString() === beside.toString() ? [wanted] : [wanted, beside];
    for (const candidate of trusted ? [wanted] : candidates) {
      const target = await this.freeName(candidate, overwrite);
      if (!target) continue;
      if (!trusted && !(await this.isSafe(target))) continue;
      this.taken.add(target.toString());
      await vscode.workspace.fs.createDirectory(target.with({ path: dirname(target.path) }));
      await vscode.workspace.fs.writeFile(target, file.data);
      return { uri: target, kind };
    }
    return undefined;
  }

  /** The first name that no file has yet: the name itself, then "name-1", "name-2"... */
  private async freeName(wanted: vscode.Uri, overwrite: boolean): Promise<vscode.Uri | undefined> {
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const candidate = wanted.with({ path: numberedPath(wanted.path, attempt) });
      if (this.taken.has(candidate.toString())) continue;
      if (overwrite) return candidate;
      try {
        await vscode.workspace.fs.stat(candidate);
      } catch (error) {
        if (error instanceof vscode.FileSystemError && error.code !== 'FileNotFound') return undefined;
        return candidate;
      }
    }
    return undefined;
  }

  /**
   * Whether a place may be written to when the settings are not trusted: inside a workspace
   * folder (inside the folder of the document, for a document outside the workspace) and
   * reached without following a link to somewhere else.
   */
  private isSafe(target: vscode.Uri): Promise<boolean> {
    const { document } = this;
    let root: vscode.Uri | undefined;
    if (vscode.workspace.getWorkspaceFolder(document.uri)) {
      root = vscode.workspace.getWorkspaceFolder(target)?.uri;
    } else {
      const folder = vscode.Uri.joinPath(document.uri, '..');
      if (target.scheme === folder.scheme && target.authority === folder.authority) root = folder;
    }
    if (!root) return Promise.resolve(false);
    const within = root;
    return reachedSafely(within.path, target.path, async (path) => {
      const candidate = within.with({ path });
      if (candidate.scheme === 'file') {
        try {
          const stat = await lstat(candidate.fsPath);
          return stat.isSymbolicLink() ? 'link' : 'other';
        } catch {
          return 'none';
        }
      }
      try {
        const stat = await vscode.workspace.fs.stat(candidate);
        return stat.type & vscode.FileType.SymbolicLink ? 'link' : 'other';
      } catch {
        return 'none';
      }
    });
  }
}
