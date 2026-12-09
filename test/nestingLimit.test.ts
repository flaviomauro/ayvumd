import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { syntaxTree } from '@codemirror/language';
import type { SyntaxNode, Tree } from '@lezer/common';
import { GFM, parser } from '@lezer/markdown';
import { footnoteSyntax } from '../src/shared/footnotes';
import { mathSyntax } from '../src/shared/math';
import { MAX_BLOCK_NESTING } from '../src/shared/nesting';
import { markdownParser, markdownSyntax } from '../src/shared/syntax';
import { stopwatch } from './support/clock';
import { stateOf } from './support/preview';

/** The Markdown of the extension as it was read before blocks had a limit. */
const unlimited = parser.configure([GFM, footnoteSyntax, mathSyntax]);
const limited = parser.configure(markdownSyntax(true));

const QUOTES = ['Blockquote'];
const LISTS = ['BulletList', 'OrderedList'];
const HOLDERS = ['Blockquote', 'BulletList', 'OrderedList', 'ListItem', 'FootnoteDefinition'];

/** The node of this name that the text ending at `at` is in: the innermost one. */
function around(tree: Tree, at: number, name: string): SyntaxNode {
  for (let node: SyntaxNode | null = tree.resolveInner(at, -1); node; node = node.parent) if (node.name === name) return node;
  throw new Error(`no ${name} around ${at}`);
}

/** How many nodes of these names a node is inside of. */
function inside(node: SyntaxNode, names: readonly string[]): number {
  let count = 0;
  for (let parent = node.parent; parent; parent = parent.parent) if (names.includes(parent.name)) count += 1;
  return count;
}

/** How many nodes of this name a tree has. */
function count(tree: Tree, name: string): number {
  let found = 0;
  tree.iterate({ enter: (node) => void (node.name === name && found++) });
  return found;
}

/** The last paragraph of a text, what it says and how deep it is. */
function lastParagraph(text: string, tree = limited.parse(text)): { text: string; node: SyntaxNode } {
  const node = around(tree, text.trimEnd().length, 'Paragraph');
  return { text: text.slice(node.from, node.to), node };
}

describe('blocks inside blocks', () => {
  it('are read as ever while they are nested as documents nest them', () => {
    const root = process.cwd();
    const samples = [
      fs.readFileSync(path.join(root, 'README.md'), 'utf8'),
      fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8'),
      '> a quote\n> > inside a quote\n> > > and one more\n\n- a list\n  - in a list\n    1. numbered\n       > quoted\n\n[^n]: a note\n\n    - with a list\n',
      '- [ ] a task\n  - [x] done\n\n1. one\n2. two\n   - three\n\n> - quoted item\n>   more of it\n> lazy line\n\n***\n\n- - - -\n',
      '10. ten\n\n2024 was a year\n\n* * *\n\n+ plus\n\n> # heading in a quote\n> ```js\n> code\n> ```\n> | a | b |\n> |---|---|\n> | 1 | 2 |\n',
      `${'>'.repeat(30)} thirty quotes\n\n${'- '.repeat(20)}twenty lists\n\n${'> 1. '.repeat(12)}mixed\n`,
      // At the limit itself: as many blocks as a line may be inside of, and not one more.
      `${'>'.repeat(MAX_BLOCK_NESTING)} the deepest quote\n`,
      `${'- '.repeat(MAX_BLOCK_NESTING / 2)}the deepest item\n`,
    ];
    for (const text of samples) {
      assert.equal(limited.parse(text).toString(), unlimited.parse(text).toString(), text.slice(0, 40));
    }
  });

  it('stop at the limit: the mark that would open one more quote is text', () => {
    const text = `# Title\n\n${'>'.repeat(MAX_BLOCK_NESTING + 50)} deep **bold**\n\n## After\n`;
    const tree = limited.parse(text);
    const { text: said, node } = lastParagraph(text.slice(0, text.indexOf('\n\n## After')), tree);
    assert.equal(inside(node, QUOTES), MAX_BLOCK_NESTING);
    assert.equal(count(tree, 'Blockquote'), MAX_BLOCK_NESTING);
    assert.equal(said, `${'>'.repeat(50)} deep **bold**`, 'the marks left over are what the paragraph says');
    assert.equal(count(tree, 'StrongEmphasis'), 1, 'and it is read as any paragraph is');
    assert.equal(count(tree, 'ATXHeading1') + count(tree, 'ATXHeading2'), 2, 'the rest of the document is read as ever');
    // Without the limit there is a quote for each mark.
    assert.equal(count(unlimited.parse(text), 'Blockquote'), MAX_BLOCK_NESTING + 50);
  });

  it('stop at the limit for lists, each of which is two blocks: the list and its item', () => {
    for (const [mark, name] of [['- ', 'BulletList'], ['* ', 'BulletList'], ['+ ', 'BulletList'], ['1. ', 'OrderedList'], ['7) ', 'OrderedList']] as const) {
      const text = `${mark.repeat(80)}item\n`;
      const tree = limited.parse(text);
      const { text: said, node } = lastParagraph(text, tree);
      assert.equal(inside(node, LISTS), MAX_BLOCK_NESTING / 2, mark);
      assert.equal(inside(node, HOLDERS), MAX_BLOCK_NESTING, mark);
      assert.equal(count(tree, name), MAX_BLOCK_NESTING / 2, mark);
      assert.equal(said, `${mark.repeat(30)}item`, mark);
    }
  });

  it('stop at the limit whatever is inside what', () => {
    const text = `${'> - '.repeat(60)}x\n`;
    const { text: said, node } = lastParagraph(text);
    assert.equal(inside(node, HOLDERS), MAX_BLOCK_NESTING);
    assert.equal(inside(node, QUOTES), 34, 'a quote, a list and its item, thirty-three times, and one quote more');
    assert.equal(said, `- ${'> - '.repeat(26)}x`);
    // A note is not written inside another, so one may still open where nothing else does.
    const noted = `${'>'.repeat(MAX_BLOCK_NESTING)} [^n]: a note\n`;
    const note = lastParagraph(noted);
    assert.equal(inside(note.node, QUOTES), MAX_BLOCK_NESTING);
    assert.equal(inside(note.node, ['FootnoteDefinition']), 1);
    assert.equal(lastParagraph(`${'>'.repeat(MAX_BLOCK_NESTING)} [^n]: > quoted\n`).text, '> quoted', 'and holds no quote of its own there');
  });

  it('leave a list at the limit able to take one more item, and what holds no blocks as it is anywhere', () => {
    const lead = '>'.repeat(MAX_BLOCK_NESTING);
    const lines = ['# Heading', '', '```js', 'code', '```', '', '| a | b |', '|---|---|', '| 1 | 2 |', '', 'text', '- not an item', '> not a quote', '3. not numbered'];
    const text = `${lines.map((line) => `${lead} ${line}`.trimEnd()).join('\n')}\n`;
    const tree = limited.parse(text);
    assert.equal(count(tree, 'Blockquote'), MAX_BLOCK_NESTING);
    assert.deepEqual([count(tree, 'ATXHeading1'), count(tree, 'FencedCode'), count(tree, 'Table')], [1, 1, 1]);
    assert.deepEqual([count(tree, 'BulletList'), count(tree, 'OrderedList')], [0, 0]);
    assert.equal(lastParagraph(text, tree).text, '3. not numbered');
    assert.equal(count(tree, 'Paragraph'), 4, 'the line of text, and one for each line that would open a block');

    // Fifty lists, the innermost with two items; what would be a list in the second is text.
    const indent = ' '.repeat(MAX_BLOCK_NESTING - 2);
    const items = `${'- '.repeat(MAX_BLOCK_NESTING / 2)}one\n${indent}- two\n${indent}  - three\n`;
    const listed = limited.parse(items);
    assert.equal(count(listed, 'BulletList'), MAX_BLOCK_NESTING / 2);
    assert.equal(count(listed, 'ListItem'), MAX_BLOCK_NESTING / 2 + 1);
    const three = lastParagraph(items, listed);
    assert.equal(three.text, '- three');
    assert.equal(inside(three.node, LISTS), MAX_BLOCK_NESTING / 2);
  });

  it('have the same limit wherever Markdown is read', () => {
    const text = `${'>'.repeat(300)} text\n`;
    for (const math of [true, false]) {
      assert.equal(count(markdownParser(math).parse(text), 'Blockquote'), MAX_BLOCK_NESTING, `read once, formulas ${math}`);
    }
    assert.equal(count(syntaxTree(stateOf(text)), 'Blockquote'), MAX_BLOCK_NESTING, 'in the editor');
    assert.equal(count(syntaxTree(stateOf(`---\ntitle: x\n---\n\n${text}`)), 'Blockquote'), MAX_BLOCK_NESTING, 'in the editor, after a front matter');
  });

  it('are read in a time that follows the length of the text, however many marks a line has', () => {
    // Without the limit the time grows with the square of the length: over a minute for these.
    const spent = stopwatch();
    for (const text of [`${'- '.repeat(80_000)}item\n`, `${'1. '.repeat(60_000)}item\n`, `${'>'.repeat(200_000)} text\n`, `${'> - '.repeat(50_000)}x\n`]) {
      const tree = limited.parse(text);
      assert.equal(tree.length, text.length);
      assert.ok(count(tree, 'Blockquote') + count(tree, 'BulletList') + count(tree, 'OrderedList') <= MAX_BLOCK_NESTING);
    }
    assert.ok(spent() < 5000, `read in ${spent()} ms`);
  });
});
