// Places of the document as the text editor of VS Code counts them: a line and a character of
// it, both from zero. It is what the two editors of a document tell each other when one takes
// over from the other, so that the second opens where the first was.
import type { Text } from '@codemirror/state';

/**
 * Where a line and a character of it are in the document. A line the document does not have is
 * its nearest one, and a character beyond the end of a line is the end of that line: the place
 * was true of the document when it was told, which may no longer be so.
 */
export function offsetAt(doc: Text, line: number, character: number): number {
  const at = doc.line(Math.min(doc.lines, Math.max(1, line + 1)));
  return at.from + Math.min(Math.max(0, character), at.length);
}

/** The line and the character of a position of the document. */
export function positionAt(doc: Text, offset: number): [line: number, character: number] {
  const line = doc.lineAt(offset);
  return [line.number - 1, offset - line.from];
}
