// Problems other extensions found in the document (a spelling checker, a linter, the validation
// of links), underlined where they are, as VS Code underlines them in its text editor.
import { StateEffect, StateField, type Range, type Text } from '@codemirror/state';
import { Decoration, type DecorationSet, EditorView } from '@codemirror/view';
import { MAX_PROBLEMS, type WireProblem } from '../shared/protocol';

export interface Problem {
  from: number;
  to: number;
  /** 0 for an error, 1 for a warning, 2 for information, 3 for a hint. */
  severity: number;
  text: string;
}

const SEVERITY_CLASSES = ['mv-problem-error', 'mv-problem-warning', 'mv-problem-info', 'mv-problem-hint'] as const;

/**
 * The problems as positions of the document. One that no longer fits in the document is left
 * out; one without a width is shown on the character it stands at.
 */
export function placeProblems(doc: Text, items: readonly WireProblem[]): Problem[] {
  const offset = (line: number, character: number): number | null => {
    if (line >= doc.lines) return null;
    const at = doc.line(line + 1);
    return at.from + Math.min(character, at.length);
  };
  const problems: Problem[] = [];
  for (const [fromLine, fromCharacter, toLine, toCharacter, severity, text] of items.slice(0, MAX_PROBLEMS)) {
    let from = offset(fromLine, fromCharacter);
    let to = offset(toLine, toCharacter);
    if (from === null || to === null || to < from) continue;
    if (from === to) {
      const line = doc.lineAt(from);
      if (to < line.to) to += 1;
      else if (from > line.from) from -= 1;
      else continue; // an empty line has nothing to underline
    }
    problems.push({ from, to, severity: severity >= 0 && severity <= 3 ? severity : 2, text });
  }
  return problems.sort((a, b) => a.from - b.from || a.to - b.to);
}

function decorate(problems: readonly Problem[]): DecorationSet {
  const marks: Range<Decoration>[] = problems.map((problem) =>
    Decoration.mark({
      class: `mv-problem ${SEVERITY_CLASSES[problem.severity] ?? SEVERITY_CLASSES[2]}`,
      attributes: { title: problem.text },
    }).range(problem.from, problem.to),
  );
  return Decoration.set(marks, true);
}

/** Replaces the problems shown. */
export const setProblems = StateEffect.define<readonly Problem[]>();

/** The underlines. Between two lists from the host they follow the text as it is edited. */
export const problemField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(value, transaction) {
    let next = transaction.docChanged ? value.map(transaction.changes) : value;
    for (const effect of transaction.effects) {
      if (effect.is(setProblems)) next = decorate(effect.value);
    }
    return next;
  },
  provide: (field) => EditorView.decorations.from(field),
});
