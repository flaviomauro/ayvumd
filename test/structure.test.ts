import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { headingsOf, lineNow, MAX_STRUCTURE_HEADINGS, sectionAt, structureOf, type StructureNode } from '../src/host/outline';
import { withLines } from '../src/host/problems';
import { stopwatch } from './support/clock';

/** The headings of a text, each with its line, as the view of the structure is given them. */
const read = (text: string): { level: number; text: string; line: number }[] => withLines(headingsOf(text), text);
/** A tree as lines: each heading with its line, set in by two spaces for each section it is in. */
function drawn(nodes: readonly StructureNode[], depth = 0): string[] {
  return nodes.flatMap((node) => [`${'  '.repeat(depth)}${node.text} @${node.line}`, ...drawn(node.children, depth + 1)]);
}

const DOC = [
  '# Guide', // 0
  '',
  'Text.',
  '',
  '## Install', // 4
  '',
  '### On macOS', // 6
  '',
  '### On Linux', // 8
  '',
  '## Use', // 10
  '',
  '#### Deep', // 12
  '',
  '# Appendix', // 14
  '',
  'Setext', // 16
  '------',
  '',
].join('\n');

describe('the structure of a document', () => {
  it('has each heading under the nearest larger one before it', () => {
    const { roots, all } = structureOf(read(DOC));
    assert.deepEqual(drawn(roots), ['Guide @0', '  Install @4', '    On macOS @6', '    On Linux @8', '  Use @10', '    Deep @12', 'Appendix @14', '  Setext @16']);
    assert.deepEqual(
      all.map((node) => node.text),
      ['Guide', 'Install', 'On macOS', 'On Linux', 'Use', 'Deep', 'Appendix', 'Setext'],
    );
    assert.deepEqual(
      all.map((node) => node.index),
      [0, 1, 2, 3, 4, 5, 6, 7],
    );
    // Each one knows the section it is in.
    assert.deepEqual(
      all.map((node) => node.parent?.text ?? null),
      [null, 'Guide', 'Install', 'Install', 'Guide', 'Use', null, 'Appendix'],
    );
    for (const node of all) for (const child of node.children) assert.equal(child.parent, node);
  });

  it('takes a document that starts small, skips levels or repeats itself', () => {
    assert.deepEqual(drawn(structureOf(read('### Small\n\n## Larger\n\n# Largest\n\n### Skipped\n\n# Largest\n')).roots), [
      'Small @0',
      'Larger @2',
      'Largest @4',
      '  Skipped @6',
      'Largest @8',
    ]);
    assert.deepEqual(drawn(structureOf(read('## A\n\n## A\n\n### A\n')).roots), ['A @0', 'A @2', '  A @4']);
    // A heading with no text is one all the same.
    assert.deepEqual(drawn(structureOf(read('# \n\n## Under\n')).roots), [' @0', '  Under @2']);
    assert.deepEqual(structureOf([]), { roots: [], all: [] });
    assert.deepEqual(structureOf(read('No heading here.\n')), { roots: [], all: [] });
  });

  it('counts the lines of the whole file, front matter included, and leaves out what is code', () => {
    const text = '---\ntitle: T\n---\n\n# One\n\n```md\n# Not a heading\n```\n\n## Two\n';
    assert.deepEqual(drawn(structureOf(read(text)).roots), ['One @4', '  Two @10']);
  });

  it('holds no more headings than a view can show', () => {
    const many = Array.from({ length: MAX_STRUCTURE_HEADINGS + 20 }, (_, index) => ({ level: (index % 3) + 1, text: `H${index}`, line: index * 2 }));
    const { roots, all } = structureOf(many);
    assert.equal(all.length, MAX_STRUCTURE_HEADINGS);
    assert.equal(all[all.length - 1]!.text, `H${MAX_STRUCTURE_HEADINGS - 1}`);
    assert.equal(drawn(roots).length, MAX_STRUCTURE_HEADINGS);
  });

  it('is made in good time for a document written to take forever', () => {
    const spent = stopwatch();
    const text = '#\n'.repeat(200000);
    const headings = read(text);
    assert.equal(headings.length, 200000);
    assert.equal(structureOf(headings).all.length, MAX_STRUCTURE_HEADINGS);
    // Levels that go down and up without end.
    const steps = Array.from({ length: 60000 }, (_, index) => ({ level: (index % 6) + 1, text: 'x', line: index }));
    assert.equal(structureOf(steps).all.length, MAX_STRUCTURE_HEADINGS);
    assert.ok(spent() < 5000, `took ${spent()} ms`);
  });
});

describe('the section a line is in', () => {
  const { all } = structureOf(read(DOC));
  const at = (line: number): string | undefined => sectionAt(all, line)?.text;

  it('is the one of the last heading at or before the line', () => {
    assert.equal(at(0), 'Guide');
    assert.equal(at(3), 'Guide');
    assert.equal(at(4), 'Install');
    assert.equal(at(5), 'Install');
    assert.equal(at(6), 'On macOS');
    assert.equal(at(9), 'On Linux');
    assert.equal(at(13), 'Deep');
    assert.equal(at(14), 'Appendix');
    assert.equal(at(16), 'Setext');
    assert.equal(at(100000), 'Setext');
  });

  it('is none before the first heading, and none in a document without headings', () => {
    const late = structureOf(read('Text.\n\nMore.\n\n# Late\n')).all;
    assert.equal(sectionAt(late, 0), undefined);
    assert.equal(sectionAt(late, 3), undefined);
    assert.equal(sectionAt(late, 4)?.text, 'Late');
    assert.equal(sectionAt(late, -1), undefined);
    assert.equal(sectionAt([], 5), undefined);
  });
});

describe('the line a heading of a list is on now', () => {
  const now = read(DOC);

  it('is the line of the heading at the same place, when it reads the same', () => {
    assert.equal(lineNow(now, { index: 1, line: 4, text: 'Install' }), 4);
    // Lines were added above since the list was made: the heading is where it is now.
    assert.equal(lineNow(now, { index: 4, line: 7, text: 'Use' }), 10);
  });

  it('is the line of the nearest heading that reads the same, when the headings before it changed', () => {
    // One was added before it, or taken away.
    assert.equal(lineNow(now, { index: 3, line: 8, text: 'Use' }), 10);
    assert.equal(lineNow(now, { index: 6, line: 12, text: 'Use' }), 10);
    const twice = read('# A\n\n## Same\n\n# B\n\n## Same\n\n# C\n');
    assert.equal(lineNow(twice, { index: 7, line: 1, text: 'Same' }), 2);
    assert.equal(lineNow(twice, { index: 7, line: 5, text: 'Same' }), 6);
    assert.equal(lineNow(twice, { index: 7, line: 4, text: 'Same' }), 2);
  });

  it('is the line it was on, when no heading reads the same any more', () => {
    assert.equal(lineNow(now, { index: 2, line: 6, text: 'Gone' }), 6);
    assert.equal(lineNow([], { index: 0, line: 3, text: 'Guide' }), 3);
  });
});
