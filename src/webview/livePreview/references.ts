// Reference links: "[text][label]", "[text][]" and "[label]" take their address from a
// definition written elsewhere in the document ("[label]: address"). This keeps the list of
// definitions, so that such a link is drawn, and opened, like any other.
import { StateField, type Text } from '@codemirror/state';
import type { SyntaxNode } from '@lezer/common';

export type References = ReadonlyMap<string, string>;

export const NO_REFERENCES: References = new Map();

/** A label as Markdown compares it: neither case nor the amount of white space matters. */
export function normalizeLabel(label: string): string {
  return label.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * The address a link or an image that has none of its own takes from the definitions: the one
 * of its label or, when it has no label ("[text][]", "[text]"), the one of its own text.
 */
export function referenceAddress(
  node: SyntaxNode,
  slice: (from: number, to: number) => string,
  references: References,
): string | undefined {
  const [open, close] = node.getChildren('LinkMark');
  if (!open || !close || references.size === 0) return undefined;
  const label = node.getChild('LinkLabel');
  const written = label ? slice(label.from + 1, label.to - 1) : '';
  return references.get(normalizeLabel(written.trim() === '' ? slice(open.to, close.from) : written));
}

/** "[label]:" at the start of a line, and what the line holds after it. */
const DEFINITION = /^ {0,3}\[((?:[^\\[\]]|\\.)+)\]:[ \t]*(.*)$/;
/** An address ("<...>" may hold spaces), and what its line holds after it. */
const ADDRESS = /^(<(?:[^<>\\]|\\.)*>|[^ \t<][^ \t]*)[ \t]*(.*)$/;
/** The title of a link, and nothing after it. */
const TITLE = /^(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\((?:[^()\\]|\\.)*\))[ \t]*$/;
/** A line that is not empty and still ends what came before it: a heading, a rule, the line under a heading. */
const BREAK = /^ {0,3}(?:#{1,6}(?:[ \t]|$)|(?:[-*_][ \t]*){3,}$|=+[ \t]*$|-+[ \t]*$)/;

/**
 * The address a text starts with, when the text holds nothing else but the title of the link:
 * with anything else after its address, a line is not a definition, as the parser reads it.
 */
function addressOf(text: string): { address: string; titled: boolean } | null {
  const match = ADDRESS.exec(text);
  if (!match || (match[2] !== '' && !TITLE.test(match[2]!))) return null;
  return { address: match[1]!, titled: match[2] !== '' };
}
/** The fence that opens or closes a block of code. */
export const FENCE = /^ {0,3}(`{3,}|~{3,})/;

/**
 * The fence a line opens a block of code with, or '' when it opens none. A line that goes on
 * with a backtick after a fence of backticks is text with code in it, as the parser reads it.
 */
export function openingFence(line: string): string {
  const match = FENCE.exec(line);
  if (!match) return '';
  const mark = match[1]!;
  return mark.charCodeAt(0) === 96 /* ` */ && line.includes('`', match[0].length) ? '' : mark;
}

/** The definition of a link: its label as it is written, and the address it stands for. */
export interface Definition {
  label: string;
  address: string;
}

/**
 * Every definition in the lines of a document, in order, as the parser reads them: a label, an
 * address and, at most, a title; at the start of a paragraph, which a definition does not
 * interrupt. Code blocks are skipped, and so are the notes written as "[^1]: text", which are
 * not links.
 */
function* definitions(lines: Iterable<string>): Generator<Definition> {
  let fence = '';
  /** Label of a definition whose address is on the following line. */
  let waiting = '';
  /** A definition may start on the line being read: the line above does not hold the text of a paragraph. */
  let mayStart = true;
  /** The definition on the line above has no title: this line may be it. */
  let mayTitle = false;
  for (const line of lines) {
    if (fence !== '') {
      const mark = FENCE.exec(line)?.[1];
      if (mark && mark.startsWith(fence) && line.trim() === mark) fence = '';
      continue;
    }
    fence = openingFence(line);
    if (fence !== '') {
      waiting = '';
      mayStart = true;
      mayTitle = false;
      continue;
    }
    const titleHere = mayTitle;
    mayTitle = false;
    const text = line.replace(/^[ \t]+/, '');
    if (waiting !== '') {
      const label = waiting;
      waiting = '';
      const found = addressOf(text);
      if (found) {
        yield { label, address: found.address };
        mayStart = true;
        mayTitle = !found.titled;
      } else {
        // The label and this line are text.
        mayStart = text === '';
      }
      continue;
    }
    if (text === '' || (titleHere && TITLE.test(text))) {
      mayStart = true;
      continue;
    }
    if (mayStart && line.includes(']:')) {
      const match = DEFINITION.exec(line);
      const compared = match ? normalizeLabel(match[1]!) : '';
      if (match && compared !== '' && !compared.startsWith('^')) {
        if (match[2] === '') {
          waiting = match[1]!;
          continue;
        }
        const found = addressOf(match[2]!);
        if (found) {
          yield { label: match[1]!, address: found.address };
          mayTitle = !found.titled;
          continue;
        }
      }
    }
    mayStart = BREAK.test(line);
  }
}

/**
 * The definitions found in the lines of a document: address by normalised label. The first
 * definition of a label is the one that counts.
 */
export function scanReferences(lines: Iterable<string>): Map<string, string> {
  const found = new Map<string, string>();
  for (const { label, address } of definitions(lines)) {
    const compared = normalizeLabel(label);
    if (!found.has(compared)) found.set(compared, address);
  }
  return found;
}

/** The definitions of a document with their labels as they are written, in order: the first of each label. */
export function writtenDefinitions(lines: Iterable<string>): Definition[] {
  const seen = new Set<string>();
  const written: Definition[] = [];
  for (const { label, address } of definitions(lines)) {
    const compared = normalizeLabel(label);
    if (seen.has(compared)) continue;
    seen.add(compared);
    written.push({ label: label.trim().replace(/\s+/g, ' '), address });
  }
  return written;
}

/** True when lines `from`..`to` of a document could add, remove or change a definition. */
function mayMatter(doc: Text, from: number, to: number): boolean {
  // One line earlier too: the address of a definition may be on the line after its label. And
  // one line later: text typed right above a definition makes it a part of that text.
  const first = Math.max(1, doc.lineAt(from).number - 1);
  const last = Math.min(doc.lines, doc.lineAt(to).number + 1);
  for (let number = first; number <= last; number++) {
    const { text } = doc.line(number);
    if (text.includes(']:') || FENCE.test(text)) return true;
  }
  return false;
}

function same(a: References, b: References): boolean {
  if (a.size !== b.size) return false;
  for (const [label, address] of a) if (b.get(label) !== address) return false;
  return true;
}

/**
 * The definitions of the document. Reading them takes a pass over every line, so it is done when
 * the document opens and again only when an edit touches a line that could be a definition (or
 * the fence of a code block); ordinary typing costs nothing.
 */
export const referenceField = StateField.define<References>({
  create: (state) => scanReferences(state.doc.iterLines()),
  update(value, transaction) {
    if (!transaction.docChanged) return value;
    let relevant = false;
    transaction.changes.iterChangedRanges((fromA, toA, fromB, toB) => {
      relevant ||= mayMatter(transaction.startState.doc, fromA, toA) || mayMatter(transaction.state.doc, fromB, toB);
    });
    if (!relevant) return value;
    const next = scanReferences(transaction.state.doc.iterLines());
    return same(value, next) ? value : next;
  },
});
