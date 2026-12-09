import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { syntaxTree } from '@codemirror/language';
import type { Heading } from '../src/shared/headings';
import { findTocs, newToc, tocFollowChanges, tocList, tocUpdates, TOC_CLOSE, TOC_OPEN } from '../src/webview/toc';
import { stateOf } from './support/preview';

const heading = (level: number, text: string, anchor = text.toLowerCase().replace(/ /g, '-')): Heading => ({ from: 0, level, text, anchor });

/** The document as the changes leave it. */
function applied(doc: string, changes: readonly { from: number; to: number; insert: string }[]): string {
  const state = stateOf(doc);
  return state.update({ changes: [...changes] }).state.doc.toString();
}

function updates(doc: string): ReturnType<typeof tocUpdates> {
  const state = stateOf(doc);
  return tocUpdates(syntaxTree(state), state.doc);
}

/** What is between the marks of each table of contents of `doc`. */
function ranges(doc: string): string[] {
  const state = stateOf(doc);
  return findTocs(syntaxTree(state), state.doc).map((range) => doc.slice(range.from, range.to));
}

describe('the list of a table of contents', () => {
  it('has one link for each heading, set under the heading it belongs to', () => {
    assert.equal(
      tocList([heading(2, 'Install'), heading(3, 'On Linux'), heading(3, 'On Windows'), heading(2, 'Use'), heading(3, 'First steps'), heading(4, 'Details')]),
      [
        '- [Install](#install)',
        '  - [On Linux](#on-linux)',
        '  - [On Windows](#on-windows)',
        '- [Use](#use)',
        '  - [First steps](#first-steps)',
        '    - [Details](#details)',
      ].join('\n'),
    );
  });

  it('goes one step in at a time, however many levels a heading skips', () => {
    assert.equal(tocList([heading(1, 'A'), heading(4, 'B'), heading(6, 'C'), heading(2, 'D')]), ['- [A](#a)', '  - [B](#b)', '    - [C](#c)', '  - [D](#d)'].join('\n'));
  });

  it('starts at the margin whatever the level of the first heading, and comes back to it', () => {
    assert.equal(tocList([heading(3, 'A'), heading(4, 'B'), heading(2, 'C'), heading(3, 'D'), heading(1, 'E')]), ['- [A](#a)', '  - [B](#b)', '- [C](#c)', '  - [D](#d)', '- [E](#e)'].join('\n'));
    assert.equal(tocList([heading(2, 'A'), heading(2, 'B')]), '- [A](#a)\n- [B](#b)');
  });

  it('writes the text of a heading so that it is shown as it is', () => {
    assert.equal(tocList([heading(2, 'Using *stars* and [brackets]', 'using-stars-and-brackets')]), '- [Using \\*stars\\* and \\[brackets\\]](#using-stars-and-brackets)');
    assert.equal(tocList([heading(2, 'snake_case and `code`', 'snake_case-and-code')]), '- [snake_case and \\`code\\`](#snake_case-and-code)');
    assert.equal(tocList([heading(2, 'Seção de configuração', 'seção-de-configuração')]), '- [Seção de configuração](#seção-de-configuração)');
  });

  it('leaves out a heading without text and one that has no anchor', () => {
    assert.equal(tocList([heading(2, '', ''), heading(2, 'A'), heading(3, '!!!', ''), heading(3, 'B')]), '- [A](#a)\n  - [B](#b)');
    assert.equal(tocList([]), '');
    assert.equal(tocList([heading(2, '', '')]), '');
  });
});

describe('finding the tables of contents of a document', () => {
  it('takes what is between a pair of marks, each alone on its line', () => {
    assert.deepEqual(ranges('# T\n\n<!-- toc -->\n\n- [A](#a)\n\n<!-- /toc -->\n\n## A\n'), ['\n\n- [A](#a)\n\n']);
    assert.deepEqual(ranges('<!-- toc -->\n- [A](#a)\n<!-- /toc -->\n'), ['\n- [A](#a)\n'], 'without empty lines');
    assert.deepEqual(ranges('<!-- toc -->\n<!-- /toc -->\n'), ['\n'], 'with nothing between them');
    assert.deepEqual(ranges('text\n<!-- toc -->\nold\n<!-- /toc -->\nmore\n'), ['\nold\n'], 'right after a paragraph');
  });

  it('reads the marks in any case and spacing, and the closing mark of other tools', () => {
    assert.deepEqual(ranges('<!-- TOC -->\nx\n<!-- /TOC -->\n'), ['\nx\n']);
    assert.deepEqual(ranges('<!--toc-->\nx\n<!--/toc-->\n'), ['\nx\n']);
    assert.deepEqual(ranges('<!--  toc\t-->\nx\n<!-- tocstop -->\n'), ['\nx\n']);
    assert.deepEqual(ranges('  <!-- toc -->\nx\n  <!-- /toc -->   \n'), ['\nx\n'], 'indented, and with spaces after');
  });

  it('finds them in a document that starts with a front matter', () => {
    const doc = '---\ntitle: T\n---\n\n# T\n\n<!-- toc -->\nx\n<!-- /toc -->\n\n## A\n';
    assert.deepEqual(ranges(doc), ['\nx\n']);
    assert.equal(applied(doc, updates(doc).changes), doc.replace('\nx\n', '\n\n- [A](#a)\n\n'));
  });

  it('finds every pair of the document', () => {
    assert.deepEqual(ranges('<!-- toc -->\na\n<!-- /toc -->\n\n## A\n\n<!-- toc -->\nb\n<!-- /toc -->\n'), ['\na\n', '\nb\n']);
  });

  it('takes nothing for a mark without the other one', () => {
    assert.deepEqual(ranges('<!-- toc -->\n\n- [A](#a)\n\n## A\n'), [], 'opened and never closed');
    assert.deepEqual(ranges('<!-- /toc -->\n\n## A\n'), [], 'closed and never opened');
    assert.deepEqual(ranges('<!-- /toc -->\n\n<!-- toc -->\n'), []);
    assert.deepEqual(ranges('<!-- toc -->\na\n<!-- toc -->\nb\n<!-- /toc -->\n'), ['\nb\n'], 'opened twice: the last one counts');
    assert.deepEqual(ranges('<!-- toc -->\na\n<!-- /toc -->\nb\n<!-- /toc -->\n'), ['\na\n'], 'closed twice: the first one counts');
  });

  it('takes nothing for what only looks like the marks', () => {
    for (const doc of [
      '```html\n<!-- toc -->\n<!-- /toc -->\n```\n',
      '    <!-- toc -->\n    <!-- /toc -->\n',
      '- item\n\n  <!-- toc -->\n\n  <!-- /toc -->\n',
      '> <!-- toc -->\n>\n> <!-- /toc -->\n',
      '<!-- toc --> text\n\n<!-- /toc -->\n',
      '<!-- toc -->\n\n<!-- /toc --> text\n',
      'see <!-- toc --> and <!-- /toc --> here\n',
      '<!--\ntoc\n-->\n\n<!-- /toc -->\n',
      '<!-- toc depth:2 -->\n\n<!-- /toc -->\n',
      '<!-- tocs -->\n\n<!-- /toc -->\n',
      '<!-- toc -->\n\n<!-- end toc -->\n',
      '',
    ]) {
      assert.deepEqual(ranges(doc), [], JSON.stringify(doc));
    }
  });
});

describe('bringing a table of contents up to date', () => {
  const DOC = ['# Title', '', 'Intro.', '', '<!-- toc -->', '<!-- /toc -->', '', '## First', '', '### Part', '', '## Second', ''].join('\n');
  const LIST = '- [First](#first)\n  - [Part](#part)\n- [Second](#second)';

  it('writes the list of the headings that come after it', () => {
    const { tocs, changes } = updates(DOC);
    assert.equal(tocs, 1);
    assert.equal(changes.length, 1);
    assert.equal(applied(DOC, changes), DOC.replace('<!-- toc -->\n<!-- /toc -->', `<!-- toc -->\n\n${LIST}\n\n<!-- /toc -->`));
  });

  it('changes nothing when the list already says what the headings say', () => {
    const current = applied(DOC, updates(DOC).changes);
    assert.deepEqual(updates(current), { tocs: 1, changes: [] });
  });

  it('writes again a list that says something else, whatever is between the marks', () => {
    const stale = DOC.replace('<!-- toc -->\n<!-- /toc -->', '<!-- toc -->\n\n- [Gone](#gone)\n\nA line someone wrote.\n<!-- /toc -->');
    assert.equal(applied(stale, updates(stale).changes), applied(DOC, updates(DOC).changes));
    const tight = DOC.replace('<!-- toc -->\n<!-- /toc -->', `<!-- toc -->\n${LIST}\n<!-- /toc -->`);
    assert.equal(applied(tight, updates(tight).changes), applied(DOC, updates(DOC).changes), 'the empty lines around the list are part of it');
  });

  it('keeps the marks as they are written', () => {
    const other = DOC.replace('<!-- toc -->\n<!-- /toc -->', '<!-- TOC -->\nold\n<!-- tocstop -->');
    assert.equal(applied(other, updates(other).changes), DOC.replace('<!-- toc -->\n<!-- /toc -->', `<!-- TOC -->\n\n${LIST}\n\n<!-- tocstop -->`));
  });

  it('leaves the marks alone, with an empty line between them, when no heading comes after', () => {
    const last = '# Title\n\n## Only\n\n<!-- toc -->\n\n- [Old](#old)\n\n<!-- /toc -->\n';
    assert.equal(applied(last, updates(last).changes), '# Title\n\n## Only\n\n<!-- toc -->\n\n<!-- /toc -->\n');
    assert.deepEqual(updates('<!-- toc -->\n\n<!-- /toc -->\n'), { tocs: 1, changes: [] });
  });

  it('updates each table of contents with the headings after it', () => {
    const doc = '<!-- toc -->\n<!-- /toc -->\n\n## A\n\n<!-- toc -->\n<!-- /toc -->\n\n### B\n\n## C\n';
    const { tocs, changes } = updates(doc);
    assert.equal(tocs, 2);
    assert.equal(
      applied(doc, changes),
      '<!-- toc -->\n\n- [A](#a)\n  - [B](#b)\n- [C](#c)\n\n<!-- /toc -->\n\n## A\n\n<!-- toc -->\n\n- [B](#b)\n- [C](#c)\n\n<!-- /toc -->\n\n### B\n\n## C\n',
    );
    const half = doc.replace('<!-- toc -->\n<!-- /toc -->', '<!-- toc -->\n\n- [A](#a)\n  - [B](#b)\n- [C](#c)\n\n<!-- /toc -->');
    assert.equal(updates(half).changes.length, 1, 'only the one that is behind is written');
  });

  it('names each heading by the anchor a link reaches it by', () => {
    const doc = '<!-- toc -->\n<!-- /toc -->\n\n## Setup\n\n## Setup\n\n## Olá, *mundo*!\n\nSetext\n------\n';
    assert.equal(
      applied(doc, updates(doc).changes).split('<!-- /toc -->')[0],
      '<!-- toc -->\n\n- [Setup](#setup)\n- [Setup](#setup-1)\n- [Olá, mundo!](#olá-mundo)\n- [Setext](#setext)\n\n',
    );
  });

  it('counts the headings before it for the anchors, and lists none of them', () => {
    const doc = '# Notes\n\n## Notes\n\n<!-- toc -->\n<!-- /toc -->\n\n## Notes\n';
    assert.equal(applied(doc, updates(doc).changes), '# Notes\n\n## Notes\n\n<!-- toc -->\n\n- [Notes](#notes-2)\n\n<!-- /toc -->\n\n## Notes\n');
  });

  it('does not count a heading written between the marks, which goes away', () => {
    const doc = '<!-- toc -->\n\n## Notes\n\n<!-- /toc -->\n\n## Notes\n';
    const once = applied(doc, updates(doc).changes);
    assert.equal(once, '<!-- toc -->\n\n- [Notes](#notes)\n\n<!-- /toc -->\n\n## Notes\n');
    assert.deepEqual(updates(once).changes, [], 'and is up to date at once');
  });

  it('lists the headings inside lists and quotes, and none of what only looks like one', () => {
    const doc = '<!-- toc -->\n<!-- /toc -->\n\n## Real\n\n> ## Quoted\n\n```md\n## In code\n```\n\n    ## Indented\n\n<h2>HTML</h2>\n';
    assert.equal(applied(doc, updates(doc).changes).split('<!-- /toc -->')[0], '<!-- toc -->\n\n- [Real](#real)\n- [Quoted](#quoted)\n\n');
  });

  it('says that a document has none', () => {
    assert.deepEqual(updates('# Title\n\n## A\n'), { tocs: 0, changes: [] });
    assert.deepEqual(updates(''), { tocs: 0, changes: [] });
  });
});

describe('a table of contents that follows what is typed', () => {
  const STALE = ['# Title', '', '<!-- toc -->', '', '- [Old](#old)', '', '<!-- /toc -->', '', '## First', '', '## Second', ''].join('\n');
  const LIST = '- [First](#first)\n- [Second](#second)';
  /** The changes that bring `doc` up to date with a cursor at each of `cursors`, or a selection between two numbers. */
  const follows = (doc: string, ...selected: (number | [number, number])[]): ReturnType<typeof tocFollowChanges> => {
    const state = stateOf(doc);
    const ranges = selected.map((range) => (typeof range === 'number' ? { from: range, to: range } : { from: range[0], to: range[1] }));
    return tocFollowChanges(syntaxTree(state), state.doc, ranges);
  };

  it('is written again as the command writes it, with the cursor anywhere else', () => {
    const expected = STALE.replace('- [Old](#old)', LIST);
    for (const cursor of [0, STALE.indexOf('<!-- toc -->') + 3, STALE.indexOf('<!-- /toc -->') + 1, STALE.indexOf('## First') + 4, STALE.length]) {
      assert.equal(applied(STALE, follows(STALE, cursor)), expected, `with the cursor at ${cursor}`);
    }
    assert.deepEqual(follows(STALE, 0), updates(STALE).changes);
    assert.equal(applied(STALE, follows(STALE)), expected, 'and with no cursor at all');
  });

  it('is left alone while a cursor is in it, from the end of its first mark to the start of its second', () => {
    const from = STALE.indexOf('<!-- toc -->') + '<!-- toc -->'.length;
    const to = STALE.indexOf('<!-- /toc -->');
    for (const cursor of [from, from + 1, STALE.indexOf('Old'), to - 1, to]) {
      assert.deepEqual(follows(STALE, cursor), [], `with the cursor at ${cursor}`);
    }
    assert.equal(follows(STALE, from - 1).length, 1, 'on the line of the first mark, before its end, the cursor is not in it');
    assert.equal(follows(STALE, to + 1).length, 1, 'nor on the line of the second mark, after its start');
    // One cursor of several is enough.
    assert.deepEqual(follows(STALE, 0, STALE.indexOf('Old')), []);
  });

  it('is left alone while a selection touches it', () => {
    const inside = STALE.indexOf('Old');
    assert.deepEqual(follows(STALE, [0, inside]), [], 'a selection that ends in it');
    assert.deepEqual(follows(STALE, [inside, STALE.length]), [], 'one that starts in it');
    assert.deepEqual(follows(STALE, [0, STALE.length]), [], 'one that has it whole');
    assert.equal(follows(STALE, [0, 3]).length, 1, 'one before it does not');
    assert.equal(follows(STALE, [STALE.indexOf('## First'), STALE.length]).length, 1, 'nor one after it');
  });

  it('follows by itself where another one is being written by hand', () => {
    const two = `${STALE}\n<!-- toc -->\n\n- [Old](#old)\n\n<!-- /toc -->\n\n## Third\n`;
    const second = two.lastIndexOf('Old');
    const changes = follows(two, second);
    assert.equal(changes.length, 1);
    assert.equal(applied(two, changes), two.replace('- [Old](#old)', `${LIST}\n- [Third](#third)`), 'the first is written, the second is as it was');
    const last = two.lastIndexOf('- [Old](#old)');
    assert.equal(
      applied(two, follows(two, two.indexOf('Old'))),
      `${two.slice(0, last)}- [Third](#third)${two.slice(last + '- [Old](#old)'.length)}`,
      'and the second is written while the first is the one a cursor is in',
    );
  });

  it('writes nothing where there is none, or where it says what the headings say', () => {
    assert.deepEqual(follows('# Title\n\n## First\n', 0), []);
    assert.deepEqual(follows('', 0), []);
    assert.deepEqual(follows(STALE.replace('- [Old](#old)', LIST), 0), []);
  });
});

describe('a new table of contents', () => {
  const DOC = '# Title\n\nIntro.\n\n## First\n\n### Part\n\n## Second\n';
  const block = (doc: string, position: number): string | null => {
    const state = stateOf(doc);
    return newToc(syntaxTree(state), state.doc, position);
  };

  it('lists the headings after the place it is asked for, between its marks', () => {
    assert.equal(block(DOC, DOC.indexOf('Intro.')), `${TOC_OPEN}\n\n- [First](#first)\n  - [Part](#part)\n- [Second](#second)\n\n${TOC_CLOSE}`);
    assert.equal(block(DOC, DOC.indexOf('## First') + 8), `${TOC_OPEN}\n\n- [Part](#part)\n- [Second](#second)\n\n${TOC_CLOSE}`, 'asked for on the line of a heading, it comes after it');
    assert.equal(block(DOC, 0), `${TOC_OPEN}\n\n- [First](#first)\n  - [Part](#part)\n- [Second](#second)\n\n${TOC_CLOSE}`, 'the title it is put under is not in it');
  });

  it('is found, and is up to date, once it is in the document', () => {
    const at = DOC.indexOf('## First');
    const written = `${DOC.slice(0, at)}${block(DOC, at - 1)}\n\n${DOC.slice(at)}`;
    assert.deepEqual(updates(written), { tocs: 1, changes: [] });
  });

  it('is nothing when no heading comes after', () => {
    assert.equal(block(DOC, DOC.indexOf('## Second') + 3), null);
    assert.equal(block('Just text.\n', 0), null);
    assert.equal(block('', 0), null);
  });
});
