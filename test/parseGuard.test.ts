import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';
import { htmlLanguage } from '@codemirror/lang-html';
import { javascriptLanguage } from '@codemirror/lang-javascript';
import { syntaxTree } from '@codemirror/language';
import { MountedTree, NodeProp, NodeType, Parser, Tree, TreeFragment, type Input, type PartialParse } from '@lezer/common';
import { highlightTree } from '@lezer/highlight';
import { headingsOf } from '../src/host/outline';
import { MAX_BLOCK_NESTING } from '../src/shared/nesting';
import { MAX_CODE_DEPTH, MAX_DOCUMENT_DEPTH, bounded, deeperThan, guarded, levelsOf, unfailing, unread } from '../src/shared/parseGuard';
import { markdownParser } from '../src/shared/syntax';
import { pageHighlighter } from '../src/webview/codeColours';
import { exportHtml, type ExportOptions, type ExportResources } from '../src/webview/exportHtml';
import { parseFrontMatter } from '../src/webview/frontMatter';
import { renderInline } from '../src/webview/inlineRender';
import { codeLanguageNamed } from '../src/webview/language';
import { HtmlWriter } from '../src/webview/markdownHtml';
import { markdownToHtml, PLAIN_COPY } from '../src/webview/richCopy';
import { changed, stateOf } from './support/preview';

const js = javascriptLanguage.parser;
const FENCE = '```';
/** Parentheses inside parentheses, `levels` of them, around something. */
const nested = (levels: number, inside = '1'): string => '('.repeat(levels) + inside + ')'.repeat(levels);

/** How many nodes the deepest node of a tree is inside, as a cursor sees the tree. */
function depthOf(tree: Tree): number {
  const cursor = tree.cursor();
  let depth = 0;
  let deepest = 0;
  for (;;) {
    if (cursor.firstChild()) {
      depth += 1;
      deepest = Math.max(deepest, depth);
      continue;
    }
    while (!cursor.nextSibling()) {
      if (!cursor.parent()) return deepest;
      depth -= 1;
    }
  }
}

/** Whether a tree is the one that stands for text read with no structure. */
const isPlain = (tree: Tree, length: number): boolean => unread(tree) && tree.length === length && tree.topNode.firstChild === null;

/** How deep the deepest node of a tree is, the trees laid over its nodes counted. */
function depthWithMounts(tree: Tree): number {
  let depth = 0;
  while (deeperThan(tree, depth)) depth += 1;
  return depth;
}

/** A tree of `levels` nodes, each inside the one before; built from the innermost out, by no function that calls itself. */
function chain(levels: number): Tree {
  const type = NodeType.define({ id: 1, name: 'Level', top: true });
  let tree = new Tree(type, [], [], 1);
  for (let level = 1; level < levels; level++) tree = new Tree(type, [tree], [0], 1);
  return tree;
}

/** A parser that gives the tree it was made with, whatever the text. */
class Giving extends Parser {
  constructor(private readonly tree: Tree) {
    super();
  }

  override createParse(_input: Input): PartialParse {
    return { parsedPos: this.tree.length, stoppedAt: null, stopAt: () => undefined, advance: () => this.tree };
  }
}

/** Walks a tree as the colours of code do, and tells how many pieces it coloured. */
function coloured(tree: Tree): number {
  let spans = 0;
  highlightTree(tree, pageHighlighter, () => void (spans += 1));
  return spans;
}

/** A parser that fails, when it is asked to start or at its first step. */
class Failing extends Parser {
  constructor(
    private readonly when: 'start' | 'step',
    private readonly error: Error = new RangeError('Maximum call stack size exceeded'),
  ) {
    super();
  }

  override createParse(_input: Input): PartialParse {
    if (this.when === 'start') throw this.error;
    const { error } = this;
    return {
      parsedPos: 0,
      stoppedAt: null,
      stopAt: () => undefined,
      advance: () => {
        throw error;
      },
    };
  }
}

describe('how deep a tree is', () => {
  it('is told level by level, for any tree', () => {
    for (const levels of [0, 1, 7, 60]) {
      const tree = js.parse(nested(levels));
      const depth = depthOf(tree);
      assert.ok(depth >= levels, `${levels} parentheses give at least as many levels (${depth})`);
      assert.equal(deeperThan(tree, depth), false, `a tree of ${depth} levels is not deeper than ${depth}`);
      assert.equal(deeperThan(tree, depth + 5), false);
      assert.equal(deeperThan(tree, depth - 1), true, `and is deeper than ${depth - 1}`);
    }
    assert.equal(deeperThan(Tree.empty, 0), false);
    assert.equal(deeperThan(js.parse(''), 0), false, 'a tree of one node has no level under it');
  });

  it('counts a tree that stands in the place of a node of another', () => {
    const plainScript = htmlLanguage.parser.parse('<script>1</script>');
    const deepScript = htmlLanguage.parser.parse(`<script>${nested(60)}</script>`);
    const shallow = depthOf(plainScript);
    assert.equal(deeperThan(plainScript, shallow), false);
    assert.equal(deeperThan(deepScript, shallow + 50), true, 'the code of a script counts with the page it is in');
  });

  it('counts a tree laid over parts of a node, which a cursor does not enter', () => {
    const inner = js.parse(nested(60));
    const type = NodeType.define({ id: 1, name: 'Host', top: true });
    const leaf = new Tree(NodeType.define({ id: 2, name: 'Leaf' }), [], [], inner.length);
    const bare = new Tree(type, [leaf], [0], inner.length);
    const host = new Tree(type, [leaf], [0], inner.length, [[NodeProp.mounted, new MountedTree(inner, [{ from: 0, to: inner.length }], js)]]);
    assert.equal(depthOf(host), 1, 'a cursor sees the node and what it holds itself');
    assert.equal(deeperThan(bare, 1), false);
    assert.equal(deeperThan(host, 1), true);
    assert.equal(deeperThan(host, depthOf(inner)), true, 'the tree laid over it is one level further down');
    assert.equal(deeperThan(host, depthOf(inner) + 1), false);
    // The same in a page: the code of an attribute is laid over the attribute.
    const page = htmlLanguage.parser.parse(`<a onclick="${nested(60)}">x</a>`);
    assert.ok(depthOf(page) < 20, `a cursor does not enter the code of an attribute (${depthOf(page)})`);
    assert.equal(deeperThan(page, 50), true, 'and it is counted all the same');
    assert.equal(deeperThan(htmlLanguage.parser.parse('<a onclick="1">x</a>'), 50), false);
  });

  it('is counted in levels the same, for a tree seen for the first time', () => {
    const trees: [string, Tree][] = [
      ['no code', js.parse('')],
      ['a little code', js.parse('f(g(h(1)), [2, {a: 3}])')],
      ...[1, 7, 60, 400].map((levels): [string, Tree] => [`${levels} parentheses`, js.parse(nested(levels))]),
      ['a long chain', js.parse(Array.from({ length: 3000 }, () => '1').join('+'))],
      ['a long list', js.parse(Array.from({ length: 3000 }, (_, index) => `let a${index} = [${index}];`).join('\n'))],
      ['a document', markdownParser(true).parse('# T\n\n> a *b **c** d* e\n> - f\n>   - g `h`\n\n| a |\n|---|\n| *b* |\n')],
      ['a long document', markdownParser(true).parse(Array.from({ length: 2000 }, (_, index) => `## ${index}\n\n- *a* [b](c)\n`).join('\n'))],
      ['quotes', markdownParser(true).parse(`${'>'.repeat(60)} x\n`)],
      ['emphasis', markdownParser(true).parse(`${'*a '.repeat(300)}x${' a*'.repeat(300)}\n`)],
    ];
    for (const [name, tree] of trees) {
      // A tree of one node has one level, and no level under it.
      assert.equal(levelsOf(tree) - 1, depthOf(tree), name);
      assert.equal(levelsOf(tree), levelsOf(tree), `${name}, asked again`);
    }
    assert.equal(levelsOf(Tree.empty), 0, 'a tree with nothing in it, not even a name, has no level');
    // A node without a name only keeps a long row balanced: it is not a level.
    const named = NodeType.define({ id: 1, name: 'Named', top: true });
    const leaf = new Tree(NodeType.define({ id: 2, name: 'Leaf' }), [], [], 1);
    const balanced = new Tree(named, [new Tree(NodeType.none, [leaf, new Tree(NodeType.none, [leaf], [0], 1)], [0, 1], 2)], [0], 2);
    assert.equal(levelsOf(balanced), 2);
    assert.equal(depthOf(balanced), 1);
  });

  it('counts in levels a tree in the place of a node, and one laid over a node, under that node', () => {
    const inner = js.parse(nested(60));
    const type = NodeType.define({ id: 1, name: 'Host', top: true });
    const leaf = new Tree(NodeType.define({ id: 2, name: 'Leaf' }), [], [], inner.length);
    assert.equal(levelsOf(new Tree(type, [leaf], [0], inner.length)), 2);
    const host = new Tree(type, [leaf], [0], inner.length, [[NodeProp.mounted, new MountedTree(inner, [{ from: 0, to: inner.length }], js)]]);
    assert.equal(levelsOf(host), levelsOf(inner) + 1);
    assert.equal(levelsOf(host) - 1, depthWithMounts(host));
    const page = htmlLanguage.parser.parse(`<a onclick="${nested(60)}">x</a>`);
    assert.equal(levelsOf(page) - 1, depthWithMounts(page));
    // In the place of a node: what walks the tree does not see the node itself, which is counted
    // here all the same. One level too many is on the safe side.
    const script = htmlLanguage.parser.parse(`<script>${nested(60)}</script>`);
    assert.equal(levelsOf(script) - 1, depthOf(script) + 1);
  });

  it('is counted without a function that calls itself, however deep the tree', () => {
    assert.equal(levelsOf(chain(1)), 1);
    assert.equal(levelsOf(chain(300_000)), 300_000);
    assert.equal(deeperThan(chain(300_000), 200_000), true);
  });

  it('is counted for each tree a change leaves, from the trees it kept', () => {
    const doc = ['---', 'title: x', '---', '', '# One', '', '> a quote', '> > with *one **more** inside*', '', '- a', '  - b', '', `${FENCE}js`, nested(40), FENCE, '', 'End.', ''].join('\n');
    let state = stateOf(doc);
    // A mounted sub-tree (like YAML in FrontmatterContent) adds one level where its host node sits.
    const check = (what: string, mounted = 0): void =>
      assert.equal(levelsOf(syntaxTree(state)) - 1 - mounted, depthWithMounts(syntaxTree(state)), what);
    check('as it was opened', 1);
    const before = levelsOf(syntaxTree(state));
    state = changed(state, { changes: { from: doc.indexOf('End.'), insert: `${'>'.repeat(70)} deeper\n\n` } });
    check('with quotes added');
    assert.ok(levelsOf(syntaxTree(state)) > before);
    state = changed(state, { changes: { from: doc.indexOf('a quote'), insert: `${'*a '.repeat(90)}x${' a*'.repeat(90)} ` } });
    check('with emphasis added in a quote that was there');
    assert.ok(levelsOf(syntaxTree(state)) > 90);
    state = changed(state, { changes: { from: 0, to: state.doc.length, insert: '# Only this\n' } });
    check('with all of it replaced');
    assert.equal(levelsOf(syntaxTree(state)), 3);
  });

  it('is counted the same change after change, and document after document, whatever was counted before', () => {
    // The count keeps the nodes of the count before in the order it met them, and looks there
    // first for the ones of the next tree. What it tells must be what a tree seen for the first
    // time is told: two documents are changed in turn, by chance (the same at every run), each
    // tree built from the one before it, and every tree is also counted with a cursor.
    const parser = markdownParser(true);
    let seed = 5;
    const next = (): number => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 0x1_0000_0000;
    };
    const pick = <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)]!;
    const pieces = (): string[] => [
      'A paragraph of text.',
      `## A heading ${Math.floor(next() * 100)}`,
      `${'>'.repeat(1 + Math.floor(next() * 30))} a quote`,
      `${'*a '.repeat(1 + Math.floor(next() * 40))}x${' a*'.repeat(40)}`,
      '- one\n  - two\n    - three *with **more***',
      `${FENCE}\ncode\n${FENCE}`,
      '| a |\n|---|\n| *b* |',
    ];
    const documentOf = (blocks: number): string => Array.from({ length: blocks }, () => pick(pieces())).join('\n\n');
    /** The blocks a document holds directly: what is under the nodes with no name that keep its row balanced. */
    const blocksOf = (tree: Tree): Set<Tree> => {
      const blocks = new Set<Tree>();
      const open = [tree];
      for (let top = open.pop(); top; top = open.pop()) {
        for (const child of top.children) {
          if (!(child instanceof Tree)) continue;
          if (child.type.isAnonymous) open.push(child);
          else blocks.add(child);
        }
      }
      return blocks;
    };
    const documents = [documentOf(300), documentOf(200)].map((text) => {
      const tree = parser.parse(text);
      return { text, tree, fragments: TreeFragment.addTree(tree) };
    });
    let kept = 0;
    for (let step = 0; step < 240; step++) {
      // One document for a few changes, then the other: the row of the last count is then of another document.
      const document = documents[Math.floor(step / 3) % 2]!;
      const { text } = document;
      const from = Math.floor(next() * (text.length + 1));
      const kind = next();
      // Something written, a few characters taken out, or a third of the document taken out at once.
      const to = kind < 0.5 ? from : Math.min(text.length, from + (kind < 0.9 ? Math.floor(next() * 40) : Math.floor(text.length / 3)));
      const written = kind < 0.5 || next() < 0.5 ? `${pick(['x', '\n\n', '> ', '*', `${pick(pieces())}\n\n`])}` : '';
      document.text = text.slice(0, from) + written + text.slice(to);
      const fragments = TreeFragment.applyChanges(document.fragments, [{ fromA: from, toA: to, fromB: from, toB: from + written.length }]);
      const before = blocksOf(document.tree);
      document.tree = parser.parse(document.text, fragments);
      document.fragments = TreeFragment.addTree(document.tree, fragments);
      const told = `step ${step}: ${JSON.stringify(written.slice(0, 20))} in the place of ${to - from} characters at ${from}`;
      assert.equal(levelsOf(document.tree) - 1, depthOf(document.tree), told);
      assert.equal(levelsOf(document.tree), levelsOf(document.tree), `${told}, asked again`);
      // Most of the blocks of the tree are the ones of the tree before it: what the count looks for.
      const now = blocksOf(document.tree);
      let same = 0;
      for (const block of now) if (before.has(block)) same += 1;
      if (same * 2 > now.size) kept += 1;
    }
    assert.ok(kept > 150, `${kept} of the trees were built mostly with the nodes of the tree before`);
  });
});

describe('a parser that is guarded', () => {
  it('gives the tree of the parser it guards, for code as deep as code gets', () => {
    const samples = ['', 'const a = 1; // one', 'class A { m() { return f("s", null); } }', nested(MAX_CODE_DEPTH - 200, '"text"')];
    for (const code of samples) {
      const tree = guarded(js).parse(code);
      assert.equal(tree.type.name, 'Script');
      assert.equal(tree.toString(), js.parse(code).toString(), code.slice(0, 20));
    }
    // A long chain of operators, of names or of conditions is real code: the parser itself keeps
    // its tree far from the limit, however long the chain is.
    const chains = [
      Array.from({ length: 12_000 }, () => '1').join('+'),
      Array.from({ length: 12_000 }, () => 'a').join('.'),
      Array.from({ length: 6_000 }, () => 'if (a) {}').join(' else '),
    ];
    for (const code of chains) {
      const tree = guarded(js).parse(code);
      assert.equal(tree.type.name, 'Script', code.slice(0, 20));
      assert.ok(depthOf(tree) < MAX_CODE_DEPTH, `${code.slice(0, 12)}: ${depthOf(tree)} levels`);
    }
  });

  it('reads with no structure the code that gives a tree deeper than the limit', () => {
    for (const levels of [MAX_CODE_DEPTH + 100, 5000, 20_000]) {
      const code = nested(levels, '"text"');
      assert.ok(isPlain(guarded(js).parse(code), code.length), `${levels} levels`);
    }
    const open = '('.repeat(200_000);
    assert.ok(isPlain(guarded(js).parse(open), open.length), 'parentheses that are never closed');
    const tags = '<div>'.repeat(20_000);
    assert.ok(isPlain(guarded(htmlLanguage.parser).parse(tags), tags.length), 'tags that are never closed');
    // What comes after is read as ever.
    assert.equal(guarded(js).parse('let a;').toString(), js.parse('let a;').toString());
  });

  it('reads with no structure what its parser fails on, whatever the failure', () => {
    const text = 'x'.repeat(50);
    for (const when of ['start', 'step'] as const) {
      for (const error of [new RangeError('Maximum call stack size exceeded'), new Error('cannot read'), new TypeError('not a tree')]) {
        assert.ok(isPlain(guarded(new Failing(when, error)).parse(text), text.length), `${when}: ${error.name}`);
        assert.ok(isPlain(unfailing(new Failing(when, error)).parse(text), text.length), `${when}: ${error.name}, for a whole document`);
      }
    }
    // Asked for a part of a text, as a block inside a document is: the tree has the length of the part.
    const parse = guarded(new Failing('step')).startParse(text, [], [{ from: 10, to: 30 }]);
    assert.equal(parse.parsedPos, 0);
    const tree = parse.advance();
    assert.ok(tree && isPlain(tree, 20));
    assert.equal(parse.parsedPos, 30, 'and the part counts as read');
    assert.equal(parse.stoppedAt, null);
    const never = guarded(new Failing('start')).startParse(text, [], [{ from: 10, to: 30 }]);
    assert.equal(never.parsedPos, 30);
    never.stopAt(20);
    const none = never.advance();
    assert.ok(none && isPlain(none, 20));
  });

  it('is one guard for each parser, always the same', () => {
    assert.equal(guarded(js), guarded(js));
    assert.equal(guarded(guarded(js)), guarded(js), 'a guard is not guarded again');
    assert.notEqual(guarded(js), guarded(htmlLanguage.parser));
    assert.equal(unfailing(js), unfailing(js));
    assert.notEqual(unfailing(js), guarded(js));
    assert.equal(bounded(js), bounded(js));
    assert.equal(bounded(bounded(js)), bounded(js));
    assert.notEqual(bounded(js), guarded(js));
    assert.notEqual(bounded(js), unfailing(js));
  });

  it('for a text read once, does not look at how deep its tree is', () => {
    const code = nested(MAX_CODE_DEPTH + 100);
    assert.equal(unfailing(js).parse(code).toString(), js.parse(code).toString());
    assert.ok(isPlain(guarded(js).parse(code), code.length));
    const deep = chain(50_000);
    assert.equal(unfailing(new Giving(deep)).parse('x'), deep);
  });

  it('for the document of an editor, reads with no structure a tree of more levels than a document may have', () => {
    const most = chain(MAX_DOCUMENT_DEPTH);
    assert.equal(bounded(new Giving(most)).parse('x'), most, 'as many levels as a document may have');
    assert.ok(isPlain(bounded(new Giving(chain(MAX_DOCUMENT_DEPTH + 1))).parse('x'), 1), 'one level more');
    assert.ok(isPlain(bounded(new Giving(chain(100_000))).parse('x'), 1));
    // Code is held to less: a block of it is inside a document.
    const code = chain(MAX_CODE_DEPTH + 1);
    assert.equal(guarded(new Giving(code)).parse('x'), code, 'the deepest node of code may be this far under the first');
    assert.ok(isPlain(guarded(new Giving(chain(MAX_CODE_DEPTH + 2))).parse('x'), 1));
    assert.equal(bounded(new Giving(chain(MAX_CODE_DEPTH + 2))).parse('x').type.name, 'Level');
    assert.ok(MAX_DOCUMENT_DEPTH > MAX_CODE_DEPTH + 2 * MAX_BLOCK_NESTING, 'a block of code as deep as code goes fits inside blocks as deep as blocks go');
    // And what fails is read with no structure, as for code.
    for (const when of ['start', 'step'] as const) assert.ok(isPlain(bounded(new Failing(when)).parse('text'), 4), when);
  });
});

describe('the editor, with what a parser fails on in its document', () => {
  before(async () => {
    // In the editor a language is loaded when a block first names it, and the block is read again.
    for (const name of ['js', 'html', 'json']) await codeLanguageNamed(name)!.load();
  });

  /** A document with a block of code between a heading and a paragraph, and where the block starts. */
  const around = (language: string, code: string): { doc: string; at: number } => {
    const head = `# Before\n\n${FENCE}${language}\n`;
    return { doc: `${head}${code}\n${FENCE}\n\n## After\n\nA paragraph with **bold** in it.\n`, at: head.length };
  };
  /** The name of the innermost node that has one, at a place of a tree. */
  const nameAt = (tree: Tree, at: number): string => {
    let node = tree.resolveInner(at, 1);
    while (node.type.isAnonymous && node.parent) node = node.parent;
    return node.name;
  };
  /** The names of the nodes of a tree, each with how many times it is there. */
  const names = (tree: Tree): Map<string, number> => {
    const found = new Map<string, number>();
    tree.iterate({ enter: (node) => void found.set(node.name, (found.get(node.name) ?? 0) + 1) });
    return found;
  };

  it('reads a block of code as its language reads it, when the code is as deep as code gets', () => {
    for (const code of ['const a = "text";', nested(1000, '"text"')]) {
      const { doc, at } = around('js', code);
      const tree = syntaxTree(stateOf(doc));
      assert.equal(tree.length, doc.length);
      assert.equal(nameAt(tree, at + code.indexOf('"text"') + 1), 'String', 'the words of the block have their kinds');
      assert.equal(names(tree).get('ATXHeading2'), 1);
    }
  });

  it('reads a block of code nested too deep as text, and the rest of the document as ever', () => {
    const blocks: [string, string][] = [
      ['js', nested(MAX_CODE_DEPTH + 100, '"text"')],
      ['js', nested(5000, '"text"')],
      ['js', '('.repeat(20_000)],
      ['js', `${'['.repeat(20_000)}"text"${']'.repeat(20_000)}`],
      ['html', '<div>'.repeat(20_000)],
      ['json', `${'['.repeat(20_000)}"text"${']'.repeat(20_000)}`],
    ];
    for (const [language, code] of blocks) {
      const { doc, at } = around(language, code);
      const tree = syntaxTree(stateOf(doc));
      const what = `${language} ${code.slice(0, 6)} x ${code.length}`;
      assert.equal(tree.length, doc.length, `${what}: the whole document is read`);
      const found = names(tree);
      assert.deepEqual([found.get('ATXHeading1'), found.get('ATXHeading2'), found.get('StrongEmphasis'), found.get('FencedCode')], [1, 1, 1, 1], what);
      const inside = at + (code.includes('"text"') ? code.indexOf('"text"') + 1 : 10);
      // What stands for its code is a tree with nothing in it, as while a language is being loaded.
      assert.equal(tree.resolveInner(inside, 1).type, NodeType.none, `${what}: the block has no words of a kind`);
      assert.equal(nameAt(tree, inside), 'FencedCode', `${what}: it is still a block of code`);
    }
  });

  it('goes on reading while such a block is typed in, and after it', () => {
    const { doc, at } = around('js', '('.repeat(5000));
    let state = stateOf(doc);
    state = changed(state, { changes: { from: at + 100, insert: '((' } });
    state = changed(state, { changes: { from: state.doc.length, insert: '\n## One more\n' } });
    const tree = syntaxTree(state);
    assert.equal(tree.length, state.doc.length);
    assert.equal(names(tree).get('ATXHeading2'), 2);
    // Made shallow again, the block is read as its language reads it.
    state = changed(state, { changes: { from: at, to: at + 5002, insert: 'const a = "text";' } });
    assert.equal(nameAt(syntaxTree(state), at + 11), 'String');
  });

  it('opens whatever the front matter and the HTML of a document nest', () => {
    const docs: string[] = [];
    for (const levels of [1000, 3000, 20_000]) {
      docs.push(`---\na: ${'['.repeat(levels)}\n---\n\n# Title\n\nEnd.\n`);
      docs.push(`---\na: ${'['.repeat(levels)}${']'.repeat(levels)}\n---\n\n# Title\n\nEnd.\n`);
      docs.push(`# Title\n\n${'<div>'.repeat(levels)}\n\n## After\n\nEnd.\n`);
      docs.push(`# Title\n\ntext ${'<b>'.repeat(levels)}bold${'</b>'.repeat(levels)}\n\nEnd.\n`);
    }
    for (const doc of docs) {
      // Read with its structure or, where a parser fails on it, as plain text: never a failure.
      const tree = syntaxTree(stateOf(doc));
      assert.equal(tree.length, doc.length, doc.slice(0, 24));
      assert.ok(tree.type.name === 'Document' || tree.type === NodeType.none, doc.slice(0, 24));
    }
  });

  it('leaves as text a front matter nested too deep to be read', () => {
    assert.equal(parseFrontMatter('---\ntitle: Hello\n---')?.rows.length, 1);
    for (const yaml of [`a: ${'['.repeat(5000)}${']'.repeat(5000)}`, `a: ${'['.repeat(1000)}`, Array.from({ length: 2500 }, (_, level) => `${' '.repeat(level)}k:`).join('\n')]) {
      assert.equal(parseFrontMatter(`---\n${yaml}\n---`), null, yaml.slice(0, 12));
    }
  });

  it('reads blocks nested thousands of levels deep no deeper than blocks go, and what colours code walks its tree', () => {
    const lines = [`${'>'.repeat(8000)} quoted`, `${'- '.repeat(8000)}item`, `${'1. '.repeat(8000)}item`, `${'> - '.repeat(4000)}both`];
    for (const line of lines) {
      const doc = `# Before\n\n${line}\n\n## After\n\nA paragraph with **bold** in it.\n`;
      const tree = syntaxTree(stateOf(doc));
      const what = line.slice(0, 8);
      assert.equal(tree.type.name, 'Document', what);
      assert.equal(tree.length, doc.length, what);
      assert.ok(levelsOf(tree) < MAX_BLOCK_NESTING + 20, `${what}: ${levelsOf(tree)} levels`);
      const found = names(tree);
      assert.deepEqual([found.get('ATXHeading1'), found.get('ATXHeading2'), found.get('StrongEmphasis')], [1, 1, 1], what);
      // Before blocks had a limit, this is where the editor lost its colours: the stack ran out.
      assert.doesNotThrow(() => coloured(tree), what);
    }
  });

  it('holds a block of code as deep as code goes inside blocks as deep as blocks go', () => {
    const lead = '>'.repeat(MAX_BLOCK_NESTING);
    const code = nested(MAX_CODE_DEPTH - 50, '"text"');
    const doc = `${lead} ${FENCE}js\n${lead} ${code}\n${lead} ${FENCE}\n\n## After\n`;
    const tree = syntaxTree(stateOf(doc));
    assert.equal(tree.type.name, 'Document');
    assert.equal(nameAt(tree, doc.indexOf('"text"') + 1), 'String', 'the code is read as code');
    assert.ok(levelsOf(tree) > MAX_CODE_DEPTH + MAX_BLOCK_NESTING - 50 && levelsOf(tree) <= MAX_DOCUMENT_DEPTH, `${levelsOf(tree)} levels`);
    assert.ok(coloured(tree) > 0, 'and coloured');
  });

  it('shows as plain text a document with text nested deeper than a tree may be, and reads it again once it is not', () => {
    const deep = `${'*a '.repeat(2400)}x${' a*'.repeat(2400)}`;
    const doc = `# Title\n\n${deep}\n\n## After\n`;
    let state = stateOf(doc);
    assert.ok(isPlain(syntaxTree(state), doc.length));
    assert.equal(coloured(syntaxTree(state)), 0);
    // Typed in, it stays as it is.
    state = changed(state, { changes: { from: state.doc.length, insert: '\nmore\n' } });
    assert.ok(isPlain(syntaxTree(state), state.doc.length));
    // Its paragraph written as paragraphs are, the whole document is read again.
    state = changed(state, { changes: { from: doc.indexOf(deep), to: doc.indexOf(deep) + deep.length, insert: '*a **b** c*' } });
    const found = names(syntaxTree(state));
    assert.deepEqual([found.get('ATXHeading1'), found.get('ATXHeading2'), found.get('StrongEmphasis')], [1, 1, 1]);

    // Nested deep, but within what a tree may be, a paragraph is read as it is written.
    const fine = `# Title\n\n${'*a '.repeat(1500)}x${' a*'.repeat(1500)}\n`;
    const tree = syntaxTree(stateOf(fine));
    assert.equal(tree.type.name, 'Document');
    assert.ok(levelsOf(tree) > 1500 && levelsOf(tree) <= MAX_DOCUMENT_DEPTH, `${levelsOf(tree)} levels`);
    assert.doesNotThrow(() => coloured(tree));
  });

  it('shows as plain text a document whose front matter nests deeper than a tree may be', () => {
    const doc = (levels: number): string => `---\na: ${'['.repeat(levels)}${']'.repeat(levels)}\n---\n\n# Title\n`;
    const read = syntaxTree(stateOf(doc(400)));
    assert.equal(names(read).get('ATXHeading1'), 1);
    assert.ok(levelsOf(read) > 800, `${levelsOf(read)} levels`);
    for (const levels of [1100, 5000]) assert.ok(isPlain(syntaxTree(stateOf(doc(levels))), doc(levels).length), `${levels} brackets`);
  });
});

describe('Markdown read once, for what is exported, copied or listed', () => {
  const texts: [string, string][] = [
    ['quotes', `${'>'.repeat(50_000)} text`],
    ['lists', `${'- '.repeat(30_000)}text`],
    ['pictures', `${'!['.repeat(20_000)}text${'](u)'.repeat(20_000)}`],
    ['emphasis', `${'*a '.repeat(3000)}text${' a*'.repeat(3000)}`],
    ['brackets', `${'['.repeat(20_000)}text${']'.repeat(20_000)}`],
    ['tags', `${'<div>'.repeat(20_000)}text`],
    ['a heading', `# ${'*a '.repeat(3000)}text${' a*'.repeat(3000)}`],
  ];
  const options: ExportOptions = {
    references: new Map(),
    footnotes: new Map(),
    math: true,
    alertTitle: (kind) => kind,
    title: 'Title',
    language: '',
    texts: { diagram: 'Diagram', back: 'Back to the text', details: 'Details' },
  };
  const nothing: ExportResources = { image: () => null, diagram: () => null, formula: () => null };

  it('never fails, and leaves nothing of the text out, whatever the text nests', () => {
    for (const [name, text] of texts) {
      const tree = markdownParser(true).parse(text);
      assert.equal(tree.length, text.length, name);
      assert.ok(tree.type.name === 'Document' || unread(tree), name);
      assert.doesNotThrow(() => headingsOf(`# Title\n\n${text}\n`), name);
      assert.ok(markdownToHtml(text).includes('text'), `${name}, copied`);
      assert.ok(exportHtml(text, options, nothing).includes('text'), `${name}, exported`);
      assert.ok(renderInline(text).length > 0, `${name}, in a cell`);
    }
  });

  it('writes as it is written a text that could not be read', () => {
    const source = 'One <b> & two\nthree\n';
    const none = unfailing(new Failing('step')).parse(source);
    assert.ok(unread(none));
    assert.equal(new HtmlWriter(source, PLAIN_COPY).whole(none), '<p>One &lt;b&gt; &amp; two<br>three</p>');
    const read = markdownParser(true).parse(source);
    assert.equal(unread(read), false);
    assert.equal(new HtmlWriter(source, PLAIN_COPY).whole(read), new HtmlWriter(source, PLAIN_COPY).blocks(read.topNode));
  });

  it('is done by one parser for each way of reading what is between dollars', () => {
    assert.equal(markdownParser(true), markdownParser(true));
    assert.notEqual(markdownParser(true), markdownParser(false));
    const formulas = (math: boolean): boolean => markdownParser(math).parse('a $x$ b').toString().includes('InlineMath');
    assert.deepEqual([formulas(true), formulas(false)], [true, false]);
  });
});
