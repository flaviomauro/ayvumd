// "Insert Link to Document…": the user picks a Markdown document of the workspace and then,
// when the document has headings, one of its sections. The link is written as standard Markdown,
// with the path that leads from the document being edited to the one picked.
import * as vscode from 'vscode';
import { l10n } from './l10n';
import { fileName, relativeTarget, withoutExtension } from './links';
import { listLabel, titleOf } from './outline';
import { outlineOf } from './workspaceFiles';

const MARKDOWN_FILES = '**/*.{md,markdown,mdown,mkd,mkdn,mdwn}';
/** Folders that hold other people's documents by the thousand, and are never what is looked for. */
const SKIPPED_FOLDERS = '**/{node_modules,.git}/**';
const MAX_FILES = 5000;

/** Shows a list and returns the entry the user chose, if any. */
export type Pick = <T extends vscode.QuickPickItem>(items: readonly T[], placeHolder: string) => Thenable<T | undefined>;

export interface DocumentLink {
  /** What the link points at: a path, a path and a section, or a section of the document itself. */
  target: string;
  /** What the link shows when no text is selected in the editor. */
  text: string;
}

interface FileItem extends vscode.QuickPickItem {
  uri: vscode.Uri;
  target: string;
  path: string;
}

interface SectionItem extends vscode.QuickPickItem {
  anchor: string;
  text: string;
}

async function pickFile(from: vscode.Uri, pick: Pick): Promise<FileItem | undefined> {
  const folder = vscode.Uri.joinPath(from, '..').path;
  const severalFolders = (vscode.workspace.workspaceFolders?.length ?? 0) > 1;
  const items: FileItem[] = [];
  for (const uri of await vscode.workspace.findFiles(MARKDOWN_FILES, SKIPPED_FOLDERS, MAX_FILES)) {
    // A relative path exists only between files kept in the same place.
    if (uri.scheme !== from.scheme || uri.authority !== from.authority) continue;
    const target = relativeTarget(folder, uri.path);
    if (target === null) continue;
    const path = vscode.workspace.asRelativePath(uri, severalFolders);
    const slash = path.lastIndexOf('/');
    const own = uri.toString() === from.toString();
    items.push({
      label: path.slice(slash + 1),
      description: own ? l10n.t('this document') : path.slice(0, Math.max(0, slash)),
      uri,
      target,
      path,
    });
  }
  if (items.length === 0) {
    void vscode.window.showInformationMessage(l10n.t('No Markdown document was found in the workspace.'));
    return undefined;
  }
  items.sort((a, b) => a.path.localeCompare(b.path));
  return pick(items, l10n.t('Select the document to link to'));
}

export async function pickDocumentLink(from: vscode.Uri, pick: Pick): Promise<DocumentLink | undefined> {
  if (from.scheme === 'untitled') {
    void vscode.window.showInformationMessage(
      l10n.t('Save the document first: a link to another document is written as the path from this one.'),
    );
    return undefined;
  }
  const file = await pickFile(from, pick);
  if (!file) return undefined;

  const own = file.uri.toString() === from.toString();
  const headings = await outlineOf(file.uri);
  const title = titleOf(headings) || withoutExtension(fileName(file.uri.path));
  if (headings.length === 0) {
    if (!own) return { target: file.target, text: title };
    void vscode.window.showInformationMessage(l10n.t('This document has no headings to link to.'));
    return undefined;
  }

  const sections: SectionItem[] = headings.map((heading) => ({
    label: listLabel(heading.level, heading.text || heading.anchor),
    description: `#${heading.anchor}`,
    anchor: heading.anchor,
    text: heading.text,
  }));
  if (!own) sections.unshift({ label: l10n.t('The whole document'), description: file.path, anchor: '', text: title });
  const section = await pick(sections, l10n.t('Select the section to link to'));
  if (!section) return undefined;
  if (section.anchor === '') return { target: file.target, text: title };
  return { target: own ? `#${section.anchor}` : `${file.target}#${section.anchor}`, text: section.text || title };
}
