import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ensureSyntaxTree } from '@codemirror/language';
import { frontMatterEnd, headingsOf, listLabel, titleOf } from '../src/host/outline';
import { collectHeadings, findHeading, slug, uniqueAnchors, type Heading } from '../src/shared/headings';
import { stateOf } from './support/preview';

/** The headings as the editor finds them in the document it has open. */
function inEditor(doc: string): Heading[] {
  const state = stateOf(doc);
  const tree = ensureSyntaxTree(state, state.doc.length, 5000);
  assert.ok(tree);
  return collectHeadings(tree, (from, to) => state.doc.sliceString(from, to));
}

const brief = (headings: readonly Heading[]): string[] => headings.map((heading) => `${heading.level} ${heading.text} #${heading.anchor}`);

describe('anchor of a heading', () => {
  it('is the text in lower case with spaces turned into hyphens', () => {
    assert.equal(slug('Getting Started'), 'getting-started');
    assert.equal(slug('  Install on macOS  '), 'install-on-macos');
    assert.equal(slug('snake_case and kebab-case'), 'snake_case-and-kebab-case');
    assert.equal(slug('Version 2.0 (beta)'), 'version-20-beta');
  });

  it('keeps the letters of any language and drops punctuation and symbols', () => {
    assert.equal(slug('Configuração e Instalação'), 'configuração-e-instalação');
    assert.equal(slug('日本語 の 見出し'), '日本語-の-見出し');
    assert.equal(slug('What? Why! How: so...'), 'what-why-how-so');
    assert.equal(slug('🚀 Launch'), '-launch');
  });

  it('turns each space into a hyphen, as GitHub does, so what was between two spaces leaves two hyphens', () => {
    assert.equal(slug('Tables & Diagrams'), 'tables--diagrams');
    assert.equal(slug('C++ / Rust'), 'c--rust');
  });

  it('numbers the headings that repeat', () => {
    assert.deepEqual(uniqueAnchors(['Intro', 'Usage', 'Intro', 'Intro']), ['intro', 'usage', 'intro-1', 'intro-2']);
    assert.deepEqual(uniqueAnchors(['a', 'a-1', 'a']), ['a', 'a-1', 'a-2'], 'never the anchor of another heading');
    assert.deepEqual(uniqueAnchors(['!!!', '???']), ['', '-1']);
    assert.deepEqual(uniqueAnchors([]), []);
  });
});

describe('headings of a document', () => {
  const DOC = [
    '# Project **Notes**',
    '',
    'text',
    '',
    '## Install `npm` [here](https://e.com "t")',
    '',
    'Setext title',
    '============',
    '',
    '### Trailing marks ###',
    '',
    '> ## Inside a quote',
    '',
    '- ## Inside a list',
    '',
    '```',
    '# not a heading',
    '```',
    '',
    '## Install `npm` [here](https://e.com "t")',
    '',
    '#### Escaped \\* star &amp; entity <b>html</b> ![pic](a.png)',
  ].join('\n');

  const EXPECTED = [
    '1 Project Notes #project-notes',
    '2 Install npm here #install-npm-here',
    '1 Setext title #setext-title',
    '3 Trailing marks #trailing-marks',
    '2 Inside a quote #inside-a-quote',
    '2 Inside a list #inside-a-list',
    '2 Install npm here #install-npm-here-1',
    '4 Escaped * star & entity html #escaped--star--entity-html',
  ];

  it('are read from the text of a file, marks removed', () => {
    assert.deepEqual(brief(headingsOf(DOC)), EXPECTED);
  });

  it('are the same in the editor that has the document open', () => {
    assert.deepEqual(brief(inEditor(DOC)), EXPECTED);
    assert.deepEqual(
      inEditor(DOC).map((heading) => heading.from),
      headingsOf(DOC).map((heading) => heading.from),
    );
  });

  it('start where the heading starts', () => {
    const headings = headingsOf(DOC);
    assert.equal(headings[0]!.from, 0);
    assert.equal(headings[1]!.from, DOC.indexOf('## Install'));
    assert.equal(headings[2]!.from, DOC.indexOf('Setext title'));
  });

  it('do not take the front matter for a heading, on either side', () => {
    const doc = '---\ntitle: Sample\ntags: [a]\n---\n\n# Real Title\n\n## Part';
    assert.deepEqual(brief(headingsOf(doc)), ['1 Real Title #real-title', '2 Part #part']);
    assert.deepEqual(brief(inEditor(doc)), ['1 Real Title #real-title', '2 Part #part']);
    assert.equal(headingsOf(doc)[0]!.from, doc.indexOf('# Real'));
  });

  it('are read from a file with the line endings of Windows', () => {
    assert.deepEqual(brief(headingsOf('# One\r\n\r\ntext\r\n\r\n## Two\r\n')), ['1 One #one', '2 Two #two']);
  });

  it('are none in a document without headings', () => {
    assert.deepEqual(headingsOf(''), []);
    assert.deepEqual(headingsOf('just text\n\n- a list'), []);
  });

  it('follow emphasis inside emphasis only so far, and are read, or are none, however deep a heading nests it', () => {
    const nesting = (levels: number, inside = 'x'): string => `# ${'*a '.repeat(levels)}${inside}${' a*'.repeat(levels)}`;
    assert.equal(headingsOf(nesting(3))[0]!.text, 'a a a x a a a');
    // Thirty-two levels are read; what is inside them is taken as it is written.
    const deepest = `${'a '.repeat(32)}${'*a '.repeat(8)}x${' a*'.repeat(8)}${' a'.repeat(32)}`;
    assert.equal(headingsOf(nesting(40))[0]!.text, deepest);
    assert.equal(inEditor(nesting(40))[0]!.text, deepest);
    assert.equal(headingsOf(`# [${'*a '.repeat(40)}x${' a*'.repeat(40)}](u)`)[0]!.text, `${'a '.repeat(31)}${'*a '.repeat(9)}x${' a*'.repeat(9)}${' a'.repeat(31)}`);
    for (const levels of [300, 1500]) {
      const text = `${nesting(levels)}\n\n## After\n`;
      assert.deepEqual(headingsOf(text).map((heading) => heading.level), [1, 2], `${levels} levels`);
      assert.ok(headingsOf(text)[0]!.text.startsWith('a a a '), `${levels} levels`);
    }
    // Deeper still, the Markdown parser itself runs out of stack sooner or later: at some 2,300
    // levels when that is the first thing a program reads, further once it has read much. The file
    // then has no headings, as any text that cannot be read, and nothing fails.
    const deep = headingsOf(`${nesting(2400)}\n\n## After\n`).map((heading) => heading.level);
    assert.ok(deep.length === 0 || deep.join() === '1,2', `2400 levels: ${deep.join()}`);
    // In the editor a document that deep is plain text, and has no headings.
    assert.equal(inEditor(`${nesting(1500)}\n\n## After\n`).length, 2);
    assert.deepEqual(inEditor(`${nesting(2400)}\n\n## After\n`), []);
  });

  it('give the document its title: the first heading of the top level', () => {
    assert.equal(titleOf(headingsOf('## Part\n\n# The Title\n\n# Another')), 'The Title');
    assert.equal(titleOf(headingsOf('## Only parts')), '');
    assert.equal(titleOf(headingsOf('#\n\n# Named')), 'Named', 'an empty heading names nothing');
  });

  it('are set in according to their level in a list, with spaces a list keeps', () => {
    const space = String.fromCharCode(0xa0);
    assert.equal(listLabel(1, 'Top'), 'Top');
    assert.equal(listLabel(2, 'Part'), `${space.repeat(3)}Part`);
    assert.equal(listLabel(4, 'Deep'), `${space.repeat(9)}Deep`);
    assert.equal(listLabel(0, 'Odd'), 'Odd');
    // An ordinary space at the start of an entry is dropped by the list, which is why it is not used.
    assert.equal(listLabel(3, 'Part').includes(' '), false);
    assert.equal(listLabel(3, 'Part').trim(), 'Part');
  });
});

describe('front matter', () => {
  it('ends after the line that closes it', () => {
    assert.equal(frontMatterEnd('---\na: 1\n---\n# T'), 13);
    assert.equal(frontMatterEnd('---\n---\n# T'), 8, 'it may be empty');
    assert.equal(frontMatterEnd('---\n\n---\n# T'), 9);
    assert.equal(frontMatterEnd('---\na: 1\n---'), 12);
  });

  it('takes the rest of the text when it is never closed, as the editor does', () => {
    assert.equal(frontMatterEnd('---\na: 1\n# T'), 12);
    assert.deepEqual(headingsOf('---\na: 1\n# T'), []);
    assert.deepEqual(inEditor('---\na: 1\n# T'), []);
  });

  it('is absent when the text does not open with it', () => {
    for (const text of ['', '# T\n---\na\n---\n', '--- \na: 1\n---\n', '----\na\n---\n', '---', 'text']) {
      assert.equal(frontMatterEnd(text), 0, JSON.stringify(text));
    }
  });
});

describe('finding the section a link names', () => {
  const headings = headingsOf('# Guide\n\n## Tables & Diagrams\n\n## Usage\n\n## Usage\n\n## Configuração');

  it('finds the anchor written as this editor writes it', () => {
    assert.equal(findHeading(headings, 'tables--diagrams')?.text, 'Tables & Diagrams');
    assert.equal(findHeading(headings, 'usage')?.from, headings[2]!.from);
    assert.equal(findHeading(headings, 'usage-1')?.from, headings[3]!.from);
    assert.equal(findHeading(headings, 'configuração')?.text, 'Configuração');
  });

  it('finds one written by hand or by another tool', () => {
    assert.equal(findHeading(headings, 'Tables & Diagrams')?.anchor, 'tables--diagrams');
    assert.equal(findHeading(headings, 'tables-diagrams')?.anchor, 'tables--diagrams');
    assert.equal(findHeading(headings, 'GUIDE')?.anchor, 'guide');
    assert.equal(findHeading(headings, '  usage ')?.anchor, 'usage');
  });

  it('finds nothing for a section the document does not have', () => {
    assert.equal(findHeading(headings, 'missing'), undefined);
    assert.equal(findHeading(headings, ''), undefined);
    assert.equal(findHeading(headings, '!!!'), undefined);
    assert.equal(findHeading([], 'guide'), undefined);
  });
});
