// What other extensions report about a document (VS Code calls them diagnostics), as the list
// sent to the editor view, which underlines them. No dependency on the VS Code API.
import { MAX_PROBLEM_LENGTH, MAX_PROBLEMS, type WireProblem } from '../shared/protocol';
import type { Heading } from '../shared/headings';

/** The part of a VS Code diagnostic that is used. */
export interface DiagnosticLike {
  range: { start: { line: number; character: number }; end: { line: number; character: number } };
  /** 0 for an error, 1 for a warning, 2 for information, 3 for a hint. */
  severity: number;
  message: string;
  /** Who reported it: the name of a spelling checker, of a linter. */
  source?: string;
}

/** The problems as they are sent: the worst first when there are too many to send them all. */
export function wireProblems(diagnostics: readonly DiagnosticLike[]): WireProblem[] {
  const kept = diagnostics.length > MAX_PROBLEMS ? [...diagnostics].sort((a, b) => a.severity - b.severity).slice(0, MAX_PROBLEMS) : diagnostics;
  return kept.map((diagnostic) => {
    const { start, end } = diagnostic.range;
    const message = diagnostic.message.replace(/\s+/g, ' ').trim();
    const text = diagnostic.source ? `${message} (${diagnostic.source})` : message;
    return [start.line, start.character, end.line, end.character, diagnostic.severity, text.slice(0, MAX_PROBLEM_LENGTH)];
  });
}

export interface HeadingLine extends Heading {
  /** Line of the heading, counted from zero. */
  line: number;
}

/** The headings with the line each one is on. `text` uses "\n" as line break, as the headings were read from. */
export function withLines(headings: readonly Heading[], text: string): HeadingLine[] {
  let line = 0;
  let at = 0;
  return headings.map((heading) => {
    for (let found = text.indexOf('\n', at); found >= 0 && found < heading.from; found = text.indexOf('\n', at)) {
      line += 1;
      at = found + 1;
    }
    return { ...heading, line };
  });
}
