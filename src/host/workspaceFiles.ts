// Reading the Markdown files of the workspace, through the VS Code API.
import * as vscode from 'vscode';
import type { Heading } from '../shared/headings';
import { headingsOf } from './outline';

/** A Markdown file larger than this is not read for its title and sections. */
export const MAX_OUTLINE_LENGTH = 2 * 1024 * 1024;

/** True where formulas are read in the file: the setting of VS Code for them. */
export function readsMath(uri: vscode.Uri): boolean {
  return vscode.workspace.getConfiguration('markdown.math', uri).get<unknown>('enabled') !== false;
}

/**
 * The headings of a Markdown file: as it is in the editor when it is open (unsaved changes
 * included), as it is on disk otherwise. Empty when the file cannot be read or is too large.
 */
export async function outlineOf(uri: vscode.Uri): Promise<Heading[]> {
  try {
    const open = vscode.workspace.textDocuments.find((document) => document.uri.toString() === uri.toString());
    if (open) {
      const text = open.getText();
      return text.length > MAX_OUTLINE_LENGTH ? [] : headingsOf(text, readsMath(uri));
    }
    const stat = await vscode.workspace.fs.stat(uri);
    if (stat.size > MAX_OUTLINE_LENGTH) return [];
    return headingsOf(new TextDecoder('utf-8').decode(await vscode.workspace.fs.readFile(uri)), readsMath(uri));
  } catch {
    return [];
  }
}
