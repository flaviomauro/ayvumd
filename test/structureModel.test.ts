import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { headingsOf, MAX_STRUCTURE_HEADINGS, structureOf } from '../src/host/outline';
import { withLines } from '../src/host/problems';
import { itemOf, labelOf, listed, noteFor, REFRESH_DELAY_MS, StructureModel, type StructureHeadings, type Timers } from '../src/host/structureModel';

/** The headings of a text, each with its line, as the view of the structure is given them. */
const read = (text: string): { level: number; text: string; line: number }[] => withLines(headingsOf(text), text);

const DOC = [
  '# Guide', // 0
  '',
  'Text.',
  '',
  '## Install', // 4
  '',
  '### On macOS', // 6
  '',
  '## Use', // 8
  '',
  '# Appendix', // 10
  '',
  'The end.', // 12
].join('\n');

/** Timers that go off when the test says so, and not before. */
class Hand implements Timers {
  private next = 1;
  readonly waiting = new Map<number, { run: () => void; delay: number }>();

  set(run: () => void, delay: number): unknown {
    this.waiting.set(this.next, { run, delay });
    return this.next++;
  }

  clear(timer: unknown): void {
    if (typeof timer === 'number') this.waiting.delete(timer);
  }

  /** The timers that are waiting go off. */
  ring(): void {
    const due = [...this.waiting.values()];
    this.waiting.clear();
    for (const { run } of due) run();
  }
}

/** A model, how many times it asked for the view to be drawn again, and its timers. */
function model(): { made: StructureModel; drawn: () => number; hand: Hand } {
  const hand = new Hand();
  let count = 0;
  return { made: new StructureModel(() => void (count += 1), hand), drawn: () => count, hand };
}

describe('a heading as the view of the structure draws it', () => {
  it('is named by its text, or by its marks when it has none', () => {
    const [guide, install] = structureOf(read(DOC)).all;
    assert.equal(labelOf(guide!), 'Guide');
    assert.equal(labelOf(install!), 'Install');
    const bare = structureOf([
      { level: 1, text: '', line: 0 },
      { level: 3, text: '', line: 2 },
    ]).all;
    assert.deepEqual(bare.map(labelOf), ['#', '###']);
  });

  it('is open when it holds other headings, and tells its line as people count lines', () => {
    const all = structureOf(read(DOC)).all;
    assert.deepEqual(
      all.map(itemOf),
      [
        { label: 'Guide', expandable: true, line: 1, arguments: [0, 0, 'Guide'] },
        { label: 'Install', expandable: true, line: 5, arguments: [1, 4, 'Install'] },
        { label: 'On macOS', expandable: false, line: 7, arguments: [2, 6, 'On macOS'] },
        { label: 'Use', expandable: false, line: 9, arguments: [3, 8, 'Use'] },
        { label: 'Appendix', expandable: false, line: 11, arguments: [4, 10, 'Appendix'] },
      ],
    );
  });

  it('sends plain values with a click: what a command is given travels as text', () => {
    for (const node of structureOf(read(`${DOC}\n\n## Quotes "and" \\ slashes\n`)).all) {
      const sent = itemOf(node).arguments;
      assert.deepEqual(JSON.parse(JSON.stringify(sent)), sent);
      assert.deepEqual(
        sent.map((value) => typeof value),
        ['number', 'number', 'string'],
      );
    }
  });
});

describe('what the view of the structure says with its headings', () => {
  it('says why it has none to show', () => {
    assert.equal(noteFor(undefined), 'noEditor');
    assert.equal(noteFor(null), 'tooLong');
    assert.equal(noteFor([]), 'noHeadings');
    assert.equal(noteFor(read('Text with no heading.\n')), 'noHeadings');
  });

  it('says nothing of the headings it shows, unless it cannot show them all', () => {
    const many = (count: number): StructureHeadings => Array.from({ length: count }, (_, line) => ({ level: 2, text: `Heading ${line}`, line }));
    assert.equal(noteFor(read(DOC)), null);
    assert.equal(noteFor(many(MAX_STRUCTURE_HEADINGS)), null);
    assert.equal(noteFor(many(MAX_STRUCTURE_HEADINGS + 1)), 'capped');
    assert.equal(listed(many(MAX_STRUCTURE_HEADINGS + 1)).length, MAX_STRUCTURE_HEADINGS, 'and then it lists as many as it can show');
  });
});

describe('the headings as the view of the structure lists them', () => {
  it('sets each one in under the section it is in', () => {
    assert.deepEqual(listed(read(DOC)), ['Guide', '  Install', '    On macOS', '  Use', 'Appendix']);
    assert.deepEqual(listed(read('### Small\n\n# Large\n\n#\n\n## Under it\n')), ['Small', 'Large', '#', '  Under it']);
  });

  it('is empty with nothing to show', () => {
    assert.deepEqual(listed(undefined), []);
    assert.deepEqual(listed(null), []);
    assert.deepEqual(listed([]), []);
  });
});

describe('what the view of the structure holds', () => {
  it('gives the top of the tree of the headings it is shown, and what to say with it', () => {
    const { made } = model();
    const shown = made.show(read(DOC));
    assert.deepEqual(
      shown.roots.map((node) => node.text),
      ['Guide', 'Appendix'],
    );
    assert.deepEqual(
      shown.roots[0]!.children.map((node) => node.text),
      ['Install', 'Use'],
    );
    assert.equal(shown.note, null);
    assert.deepEqual(made.show(undefined), { roots: [], note: 'noEditor' });
    assert.deepEqual(made.show(null), { roots: [], note: 'tooLong' });
    assert.deepEqual(made.show([]), { roots: [], note: 'noHeadings' });
  });

  it('selects the heading of the section at the top of the editor, once', () => {
    const { made } = model();
    assert.equal(made.follow(4), undefined, 'with nothing shown yet there is nothing to select');
    const { roots } = made.show(read(`Before any heading.\n\n${DOC}`));
    const [guide, appendix] = roots;
    const [install, use] = guide!.children;
    assert.equal(made.follow(0), undefined, 'no section before the first heading');
    assert.equal(made.follow(1), undefined);
    // The headings are two lines further down than in DOC.
    assert.equal(made.follow(2), guide, 'the heading itself is in its section');
    assert.equal(made.follow(3), undefined, 'the same section is not selected again');
    assert.equal(made.follow(5), undefined);
    assert.equal(made.follow(7), install, 'the node is the one of the tree the view was given');
    assert.equal(made.follow(9), install!.children[0]);
    assert.equal(made.follow(8), undefined);
    assert.equal(made.follow(10), use);
    assert.equal(made.follow(7), install, 'going back selects again');
    assert.equal(made.follow(400), appendix, 'past the end is the last section');
  });

  it('forgets what was selected when it is shown headings again', () => {
    const { made } = model();
    const first = made.show(read(DOC)).roots[0];
    assert.equal(made.follow(1), first);
    assert.equal(made.follow(2), undefined);
    // The same document again: the tree is another one, and so are its headings.
    const second = made.show(read(DOC)).roots[0];
    assert.notEqual(second, first);
    assert.equal(made.follow(2), second, 'the heading of the tree now shown is selected');
    made.show(undefined);
    assert.equal(made.follow(2), undefined, 'with no editor in front nothing is');
  });

  it('is drawn again at once when what it shows is another document', () => {
    const { made, drawn, hand } = model();
    made.refresh(false);
    assert.equal(drawn(), 1);
    assert.equal(hand.waiting.size, 0);
    made.refresh(false);
    assert.equal(drawn(), 2);
  });

  it('waits for the typing to pause before it is drawn again', () => {
    const { made, drawn, hand } = model();
    made.refresh(true);
    made.refresh(true);
    made.refresh(true);
    assert.equal(drawn(), 0, 'nothing while the document is typed in');
    assert.deepEqual(
      [...hand.waiting.values()].map((timer) => timer.delay),
      [REFRESH_DELAY_MS],
      'one wait, started again by each change',
    );
    hand.ring();
    assert.equal(drawn(), 1);
    hand.ring();
    assert.equal(drawn(), 1, 'and once only');
    // Another document comes to the front while a wait is running: it is drawn at once, and no more.
    made.refresh(true);
    made.refresh(false);
    assert.equal(drawn(), 2);
    assert.equal(hand.waiting.size, 0);
    hand.ring();
    assert.equal(drawn(), 2);
  });

  it('asks for nothing once it is put away', () => {
    const { made, drawn, hand } = model();
    made.refresh(true);
    made.dispose();
    assert.equal(hand.waiting.size, 0);
    hand.ring();
    assert.equal(drawn(), 0);
    made.dispose();
  });

  it('counts time by the clock of the program when it is given no other', async () => {
    let count = 0;
    const made = new StructureModel(() => void (count += 1));
    made.refresh(false);
    assert.equal(count, 1);
    made.refresh(true);
    assert.equal(count, 1);
    made.dispose();
    await new Promise((resolve) => setTimeout(resolve, 5));
    assert.equal(count, 1, 'a wait that was taken back does not go off');
  });
});
