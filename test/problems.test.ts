import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EditorState, Text } from '@codemirror/state';
import { wireProblems, withLines, type DiagnosticLike } from '../src/host/problems';
import type { Heading } from '../src/shared/headings';
import { MAX_PROBLEM_LENGTH, MAX_PROBLEMS, type WireProblem } from '../src/shared/protocol';
import { placeProblems, problemField, setProblems, type Problem } from '../src/webview/problems';
import { stopwatch } from './support/clock';
import { items } from './support/preview';

function diagnostic(line: number, from: number, to: number, message: string, severity = 1, source?: string): DiagnosticLike {
  return { range: { start: { line, character: from }, end: { line, character: to } }, severity, message, ...(source ? { source } : {}) };
}

describe('problems as they are sent to the editor', () => {
  it('carry where they are, how bad they are and what they say', () => {
    const sent = wireProblems([diagnostic(2, 4, 12, '"mispeled": Unknown word.', 2, 'Spell Checker'), diagnostic(0, 0, 3, 'No source', 0)]);
    assert.deepEqual(sent, [
      [2, 4, 2, 12, 2, '"mispeled": Unknown word. (Spell Checker)'],
      [0, 0, 0, 3, 0, 'No source'],
    ]);
    assert.deepEqual(wireProblems([]), []);
  });

  it('say it in one line, of a length that fits a hint', () => {
    const [first] = wireProblems([diagnostic(0, 0, 1, '  several\n\tlines   of text ')]);
    assert.equal(first?.[5], 'several lines of text');
    const [long] = wireProblems([diagnostic(0, 0, 1, 'x'.repeat(MAX_PROBLEM_LENGTH * 2), 1, 'source')]);
    assert.equal(long?.[5].length, MAX_PROBLEM_LENGTH);
  });

  it('are the worst ones when there are more than the editor shows', () => {
    const hints = Array.from({ length: MAX_PROBLEMS }, (_unused, index) => diagnostic(index, 0, 1, 'hint', 3));
    const sent = wireProblems([...hints, diagnostic(5000, 0, 1, 'error', 0), diagnostic(5001, 0, 1, 'warning', 1)]);
    assert.equal(sent.length, MAX_PROBLEMS);
    assert.deepEqual(sent.slice(0, 2).map((problem) => problem[5]), ['error', 'warning']);
    assert.equal(sent.filter((problem) => problem[4] === 3).length, MAX_PROBLEMS - 2);
    // Up to that many, they are sent in the order they came.
    assert.deepEqual(wireProblems([diagnostic(1, 0, 1, 'b', 3), diagnostic(0, 0, 1, 'a', 0)]).map((problem) => problem[5]), ['b', 'a']);
  });
});

describe('the line of each heading', () => {
  const heading = (from: number, text: string): Heading => ({ from, level: 1, text, anchor: text.toLowerCase() });

  it('is counted from the start of the text', () => {
    const text = '# One\n\ntext\n\n## Two\n### Three';
    const headings = [heading(0, 'One'), heading(13, 'Two'), heading(20, 'Three')];
    assert.deepEqual(withLines(headings, text).map((item) => [item.text, item.line]), [['One', 0], ['Two', 4], ['Three', 5]]);
    assert.deepEqual(withLines([], text), []);
  });

  it('keeps what is known about the heading', () => {
    assert.deepEqual(withLines([heading(4, 'Late')], '\n\n\n\n# Late'), [{ from: 4, level: 1, text: 'Late', anchor: 'late', line: 4 }]);
  });

  it('is found in one pass over a long document', () => {
    const lines = Array.from({ length: 20_000 }, (_unused, index) => `# Heading ${index}`);
    const text = lines.join('\n');
    let from = 0;
    const headings = lines.map((line, index) => {
      const item = heading(from, `Heading ${index}`);
      from += line.length + 1;
      return item;
    });
    const spent = stopwatch();
    const placed = withLines(headings, text);
    assert.equal(placed[19_999]?.line, 19_999);
    assert.ok(spent() < 1000, `took ${spent()} ms`);
  });
});

describe('problems placed in the document', () => {
  //                    0123456789
  const doc = Text.of(['first line', '', 'third']);
  const place = (...wire: WireProblem[]): Problem[] => placeProblems(doc, wire);

  it('are at the positions the lines and characters name', () => {
    assert.deepEqual(place([0, 0, 0, 5, 1, 'a'], [2, 1, 2, 4, 0, 'b']), [
      { from: 0, to: 5, severity: 1, text: 'a' },
      { from: 13, to: 16, severity: 0, text: 'b' },
    ]);
    assert.deepEqual(place([0, 6, 2, 5, 3, 'over lines']), [{ from: 6, to: 17, severity: 3, text: 'over lines' }]);
  });

  it('end where the line ends when they name a character beyond it', () => {
    assert.deepEqual(place([2, 0, 2, 99, 1, 'a']), [{ from: 12, to: 17, severity: 1, text: 'a' }]);
  });

  it('are left out when they no longer fit in the document', () => {
    assert.deepEqual(place([3, 0, 3, 1, 1, 'beyond the last line'], [0, 5, 0, 2, 1, 'ends before it starts'], [1, 0, 1, 0, 1, 'on an empty line']), []);
  });

  it('are shown on a character when they have no width', () => {
    assert.deepEqual(place([0, 2, 0, 2, 1, 'in a line']), [{ from: 2, to: 3, severity: 1, text: 'in a line' }]);
    assert.deepEqual(place([0, 10, 0, 10, 1, 'at the end of a line']), [{ from: 9, to: 10, severity: 1, text: 'at the end of a line' }]);
    assert.deepEqual(place([2, 0, 2, 0, 1, 'at the start of a line']), [{ from: 12, to: 13, severity: 1, text: 'at the start of a line' }]);
  });

  it('are information when the severity is not one that is known', () => {
    assert.deepEqual(place([0, 0, 0, 1, 7, 'a'], [0, 2, 0, 3, -1, 'b']).map((problem) => problem.severity), [2, 2]);
  });

  it('come in the order of the document, and no more than the editor shows', () => {
    assert.deepEqual(place([2, 0, 2, 2, 1, 'c'], [0, 3, 0, 4, 1, 'b'], [0, 0, 0, 9, 1, 'a2'], [0, 0, 0, 2, 1, 'a1']).map((problem) => problem.text), ['a1', 'a2', 'b', 'c']);
    const many = Array.from({ length: MAX_PROBLEMS + 10 }, (): WireProblem => [0, 0, 0, 1, 1, 'x']);
    assert.equal(placeProblems(doc, many).length, MAX_PROBLEMS);
  });
});

describe('problems underlined in the editor', () => {
  const underlined = (state: EditorState) =>
    items(state.field(problemField)).map(({ from, to, decoration }) => {
      const spec = decoration.spec as { class: string; attributes: { title: string } };
      return { from, to, class: spec.class, title: spec.attributes.title };
    });
  const start = EditorState.create({ doc: 'a mispeled word', extensions: [problemField] });
  const shown = start.update({ effects: setProblems.of([{ from: 2, to: 10, severity: 1, text: 'Unknown word' }]) }).state;

  it('carry the kind of problem and what it says', () => {
    assert.deepEqual(underlined(start), []);
    assert.deepEqual(underlined(shown), [{ from: 2, to: 10, class: 'mv-problem mv-problem-warning', title: 'Unknown word' }]);
    const all = start.update({
      effects: setProblems.of([
        { from: 0, to: 1, severity: 0, text: 'e' },
        { from: 2, to: 3, severity: 2, text: 'i' },
        { from: 4, to: 5, severity: 3, text: 'h' },
      ]),
    }).state;
    assert.deepEqual(underlined(all).map((mark) => mark.class), ['mv-problem mv-problem-error', 'mv-problem mv-problem-info', 'mv-problem mv-problem-hint']);
  });

  it('follow the text while it is edited', () => {
    assert.deepEqual(underlined(shown.update({ changes: { from: 0, insert: 'xx' } }).state).map(({ from, to }) => [from, to]), [[4, 12]]);
    assert.deepEqual(underlined(shown.update({ changes: { from: 5, insert: 's' } }).state).map(({ from, to }) => [from, to]), [[2, 11]]);
    assert.deepEqual(underlined(shown.update({ changes: { from: 12, insert: 'x' } }).state).map(({ from, to }) => [from, to]), [[2, 10]]);
    // Typed right after the word, a letter is not part of what was underlined.
    assert.deepEqual(underlined(shown.update({ changes: { from: 10, insert: 'x' } }).state).map(({ from, to }) => [from, to]), [[2, 10]]);
  });

  it('go away with the text they were on', () => {
    assert.deepEqual(underlined(shown.update({ changes: { from: 2, to: 10 } }).state), []);
    assert.deepEqual(underlined(shown.update({ changes: { from: 0, to: 15, insert: 'new' } }).state), []);
  });

  it('are replaced by each list that arrives', () => {
    const next = shown.update({ effects: setProblems.of([{ from: 11, to: 15, severity: 0, text: 'Other' }]) }).state;
    assert.deepEqual(underlined(next), [{ from: 11, to: 15, class: 'mv-problem mv-problem-error', title: 'Other' }]);
    assert.deepEqual(underlined(next.update({ effects: setProblems.of([]) }).state), []);
  });

  it('are placed where the list says even when it arrives with a change', () => {
    const next = shown.update({ changes: { from: 0, insert: 'xx' }, effects: setProblems.of([{ from: 4, to: 12, severity: 1, text: 'Unknown word' }]) }).state;
    assert.deepEqual(underlined(next).map(({ from, to }) => [from, to]), [[4, 12]]);
  });
});
