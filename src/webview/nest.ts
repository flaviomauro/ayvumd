// Blocks written inside lists and quotes. Every line of such a block starts with the same lead:
// the spaces that keep it in its list item and the marks (">") of the quotes around it. The lead
// says where the block stands, and is what its lines have to be read without.
// No dependency on the DOM or on the editor.

export interface Nest {
  /** How many quotes the block is inside of. */
  quote: number;
  /** The columns the block is set in by, as the lines of its list item are. */
  columns: number;
  /** The kind of alert the innermost quote is ("note", "tip"...), or '' when it is a plain quote or none. */
  alert: string;
}

const LEAD = /^[ >]*$/;

/**
 * True when `text`, what a line has before a block, can be the lead of all its lines. It cannot
 * when it holds the marker of a list item: the block then starts on the line of the marker, which
 * no other line of it repeats.
 */
export function isLead(text: string): boolean {
  return LEAD.test(text);
}

/** How many characters of `line` are spaces and marks of quotes before anything else: the most its lead can be. */
export function leadLength(line: string): number {
  let length = 0;
  while (line.charCodeAt(length) === 32 || line.charCodeAt(length) === 62) length += 1;
  return length;
}

/**
 * How far into `line`, a line of the block whose first line is `first`, its lead goes: where the
 * cursor is put to edit the line, as text typed before the lead would take the line out of its
 * list item or quote. A line may hold less than the lead of the block, as an empty line of a quote
 * that is its mark alone.
 */
export function leadShared(first: string, line: string): number {
  return Math.min(leadLength(first), leadLength(line));
}

/** How deep in quotes a lead puts a block, and how many columns in. */
export function placeOf(lead: string): { quote: number; columns: number } {
  let quote = 0;
  let columns = 0;
  for (let index = 0; index < lead.length; index++) {
    if (lead.charCodeAt(index) === 62) {
      quote += 1;
      // The space that follows the mark of a quote is part of the mark.
      if (lead.charCodeAt(index + 1) === 32) index += 1;
    } else {
      columns += 1;
    }
  }
  return { quote, columns };
}

/**
 * Lines without the lead each of them starts with, joined again; null when one of them starts
 * otherwise. A line with nothing after the marks may stop short of the spaces of the lead.
 */
export function withoutLead(lines: readonly string[], lead: string): string | null {
  const bare = lead.trimEnd();
  const out: string[] = [];
  for (const line of lines) {
    if (line.startsWith(lead)) out.push(line.slice(lead.length));
    else if (bare.startsWith(line.trimEnd())) out.push('');
    else return null;
  }
  return out.join('\n');
}

export function sameNest(one: Nest | undefined, other: Nest | undefined): boolean {
  if (one === other) return true;
  return one !== undefined && other !== undefined && one.quote === other.quote && one.columns === other.columns && one.alert === other.alert;
}
