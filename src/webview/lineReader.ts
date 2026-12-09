// Reads a document at many places, one after the other, for less than a lookup at each would cost.
import type { Text } from '@codemirror/state';

/**
 * What the function returned reads is the text from a position to the end of its line: nothing at
 * the end of a line and past the end of the document.
 *
 * One cursor goes forward through the document, so positions asked in ascending order cost next
 * to nothing each: this is for whoever walks a document from its start to its end. A position
 * before the end of the last line read is looked up by itself, which costs what a lookup costs.
 */
export function lineReader(doc: Text): (position: number) => string {
  const cursor = doc.iter();
  /** Where the cursor is: the end of what it read last. */
  let at = 0;
  return (position) => {
    if (position < at) {
      const line = doc.lineAt(position);
      return line.text.slice(position - line.from);
    }
    cursor.next(position - at);
    at = position + cursor.value.length;
    return cursor.lineBreak ? '' : cursor.value;
  };
}
