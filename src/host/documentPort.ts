// Adapter between a VS Code text document and the synchronisation session.
import * as vscode from 'vscode';
import type { WireChange } from '../shared/protocol';
import type { DocumentPort } from './session';

/**
 * VS Code reports the replacements of one change event in coordinates of the document before the
 * event (it lists them from the end of the document to the start). The session wants them ascending.
 */
export function toWireChanges(event: vscode.TextDocumentChangeEvent): WireChange[] {
  return event.contentChanges
    .map(
      (change): WireChange => [
        change.range.start.line,
        change.range.start.character,
        change.range.end.line,
        change.range.end.character,
        change.text.replace(/\r\n?/g, '\n'),
      ],
    )
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

export class TextDocumentPort implements DocumentPort {
  constructor(private readonly document: vscode.TextDocument) {}

  getText(): string {
    const text = this.document.getText();
    return this.document.eol === vscode.EndOfLine.CRLF ? text.replace(/\r\n/g, '\n') : text;
  }

  lineCount(): number {
    return this.document.lineCount;
  }

  lineLength(line: number): number {
    return this.document.lineAt(line).text.length;
  }

  apply(changes: readonly WireChange[]): Promise<boolean> {
    const crlf = this.document.eol === vscode.EndOfLine.CRLF;
    const edit = new vscode.WorkspaceEdit();
    for (const [fromLine, fromCh, toLine, toCh, text] of changes) {
      edit.replace(
        this.document.uri,
        new vscode.Range(fromLine, fromCh, toLine, toCh),
        crlf ? text.replace(/\n/g, '\r\n') : text,
      );
    }
    // The edit carries the version of the document it was built on: VS Code refuses it when the
    // document changed in the meantime, which is what the session relies on.
    return Promise.resolve(vscode.workspace.applyEdit(edit));
  }
}
