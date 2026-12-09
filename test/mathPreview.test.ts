import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EditorState } from '@codemirror/state';
import type { Decoration } from '@codemirror/view';
import { mathMode, readingMode } from '../src/webview/environment';
import { renderInline, type InlineNode } from '../src/webview/inlineRender';
import { languageFor } from '../src/webview/language';
import { blockField, findBlocks } from '../src/webview/livePreview/blocks';
import { drawMath, markUnknown, mathGeneration, MAX_TEX_LENGTH, setMathMacros } from '../src/webview/math';
import { MathBlockWidget, MathWidget } from '../src/webview/widgets/math';
import { TableWidget } from '../src/webview/widgets/table';
import { items, parsed, preview, stateOf } from './support/preview';

const open = (doc: string, selection: number | [number, number] = 0, reading = false): EditorState =>
  stateOf(doc, selection, [blockField, readingMode.of(reading)]);

/** What stands for the blocks of a document: the name of each widget, where it is, and whether it replaces its lines. */
function drawn(state: EditorState): string[] {
  return items(state.field(blockField).decorations).map(({ from, to, decoration }) => {
    const widget = ((decoration as Decoration).spec as { widget?: Record<string, unknown> & { constructor: { name: string } } }).widget;
    const live = widget && 'live' in widget && widget.live ? ' live' : '';
    return `${widget?.constructor.name ?? 'hidden'}${live} ${from}-${to}`;
  });
}

const flat = (nodes: readonly InlineNode[]): string =>
  nodes
    .map((node) => {
      if (typeof node === 'string') return node;
      if (node.tag === 'math') return `<math${node.display ? '!' : ''}=${node.tex}>`;
      return 'children' in node ? `<${node.tag}>${flat(node.children)}</${node.tag}>` : `<${node.tag}>`;
    })
    .join('');

describe('live preview: formulas in the text', () => {
  it('draws a formula in place of its text, away from the cursor', () => {
    assert.equal(preview('The area is $\\pi r^2$ here.', null).text, 'The area is {$\\pi r^2$} here.');
    assert.equal(preview('See $$E = mc^2$$ now.', null).text, 'See {$$E = mc^2$$} now.');
    assert.equal(preview('**bold $x$** and [a $y$](b.md)', null).text, 'bold {$x$} and a {$y$}');
  });

  it('shows the text of the formula the cursor touches, with its drawing right after it', () => {
    const doc = 'Now $a^2$ and $b$.';
    const touched = preview(doc, 6);
    assert.equal(touched.text, 'Now $a^2${~$a^2$} and {$b$}.');
    assert.deepEqual(
      touched.marks.filter((mark) => mark.class === 'mv-math-source').map((mark) => mark.text),
      ['$a^2$'],
    );
    assert.deepEqual(
      touched.marks.filter((mark) => mark.class === 'mv-syntax').map((mark) => mark.text),
      ['$', '$'],
    );
    assert.equal(preview(doc, 4).text, 'Now $a^2${~$a^2$} and {$b$}.', 'touching its start counts');
    assert.equal(preview(doc, 9).text, 'Now $a^2${~$a^2$} and {$b$}.', 'touching its end counts');
    assert.equal(preview(doc, 2).text, 'Now {$a^2$} and {$b$}.');
  });

  it('never shows the text of a formula in reading mode', () => {
    assert.equal(preview('Now $a^2$ here.', 6, true).text, 'Now {$a^2$} here.');
  });

  it('leaves money, escaped dollars and marks with nothing between them as they are written', () => {
    assert.equal(preview('It costs $5 and then $10.', null).text, 'It costs $5 and then $10.');
    assert.equal(preview('An escaped \\$x$ stays.', null).text, 'An escaped $x$ stays.');
    assert.equal(preview('Nothing in $ $ here.', null).text, 'Nothing in $ $ here.');
    assert.equal(preview('Code `$x$` stays code.', null).text, 'Code $x$ stays code.');
  });

  it('draws a formula that goes on to the next line without replacing the line break', () => {
    // The helper throws when a line break is replaced: the editor would stop drawing the document.
    assert.equal(preview('A $a +\nb$ c', null).text, 'A {$a +\nb$}\n c');
    assert.equal(preview('> A $a +\n> b$ c', null).text, 'A {$a +\n b$}\n c');
    // While it is edited the mark of the quote on its second line is a mark like any other.
    const touched = preview('> A $a +\n> b$ c', 6);
    assert.equal(touched.text.includes('{~$a +\n b$}'), true);
  });

  it('shows the lines of a formula of its own as its text when it is not drawn', () => {
    const result = preview('Text\n\n$$\nx = 1\n$$\n\nMore', 10);
    assert.equal(result.lines[3], 'mv-mathblock');
    assert.equal(result.lines[4], 'mv-mathblock');
    assert.equal(result.lines[5], 'mv-mathblock');
    assert.deepEqual(
      result.marks.filter((mark) => mark.class === 'mv-syntax').map((mark) => mark.text),
      ['$$', '$$'],
    );
    assert.equal(result.text, 'Text\n\n$$\nx = 1\n$$\n\nMore');
  });
});

describe('live preview: formulas on lines of their own', () => {
  const DOC = 'Text\n\n$$\na = b\n+ c\n$$\n\nMore';
  const from = DOC.indexOf('$$');
  const to = DOC.lastIndexOf('$$') + 2;

  it('finds them, with what is between their marks', () => {
    assert.deepEqual(findBlocks(open(DOC)), [{ kind: 'math', from, to, text: 'a = b\n+ c' }]);
    assert.deepEqual(findBlocks(open('$$E = mc^2$$')), [{ kind: 'math', from: 0, to: 12, text: 'E = mc^2' }]);
    assert.deepEqual(findBlocks(open('$$ a\n+ b $$')), [{ kind: 'math', from: 0, to: 11, text: 'a\n+ b' }]);
    assert.deepEqual(findBlocks(open('$$\nnever closed\n\nText')), []);
  });

  it('takes a fenced block of the language "math" for one', () => {
    assert.deepEqual(findBlocks(open('```math\nx^2\n```')), [{ kind: 'math', from: 0, to: 15, text: 'x^2' }]);
    assert.deepEqual(findBlocks(open('~~~Math\nx^2\n~~~')).map((block) => block.kind), ['math']);
    assert.deepEqual(findBlocks(open('```mathematica\nx^2\n```')), []);
  });

  it('replaces the lines away from the cursor and sits below them while they are edited', () => {
    assert.deepEqual(drawn(open(DOC, 0)), [`MathBlockWidget ${from}-${to}`]);
    assert.deepEqual(drawn(open(DOC, from + 4)), [`MathBlockWidget live ${to}-${to}`]);
    assert.deepEqual(drawn(open(DOC, from + 4, true)), [`MathBlockWidget ${from}-${to}`], 'reading mode never opens it');
    // A selection that only passes over it keeps it drawn.
    assert.deepEqual(drawn(open(DOC, [0, DOC.length])), [`MathBlockWidget ${from}-${to}`]);
  });

  it('draws them inside list items and quotes, without what the lines start with there', () => {
    const inItem = '- item\n\n  $$\n  x\n  $$\n';
    assert.deepEqual(findBlocks(open(inItem)), [{ kind: 'math', from: 8, to: 21, text: 'x', nest: { quote: 0, columns: 2, alert: '' } }]);
    const inQuote = '> $$\n> a\n> + b\n> $$\n';
    assert.deepEqual(findBlocks(open(inQuote)), [{ kind: 'math', from: 0, to: 19, text: 'a\n + b', nest: { quote: 1, columns: 0, alert: '' } }]);
    // On the line of a list marker it stays as text, as every block does.
    assert.deepEqual(findBlocks(open('- $$\n  x\n  $$\n')), []);
  });

  it('draws nothing where the settings turn formulas off', () => {
    const off = (doc: string): EditorState =>
      parsed(EditorState.create({ doc, extensions: [languageFor(false), mathMode.of(false), blockField] }));
    assert.deepEqual(findBlocks(off(DOC)), []);
    assert.deepEqual(findBlocks(off('```math\nx^2\n```')), []);
    assert.deepEqual(findBlocks(off('```mermaid\npie\n```')).map((block) => block.kind), ['mermaid']);
  });
});

describe('formulas in the cells of a table', () => {
  it('reads them as the text does', () => {
    assert.equal(flat(renderInline('$x^2$')), '<math=x^2>');
    assert.equal(flat(renderInline('**a** $b$ and $$c$$')), '<strong>a</strong> <math=b> and <math!=c>');
    assert.equal(flat(renderInline('$$E = mc^2$$')), '<math!=E = mc^2>', 'all a cell holds');
    assert.equal(flat(renderInline('costs $5 and $10')), 'costs $5 and $10');
    assert.equal(flat(renderInline('$ $')), '$ $');
    assert.equal(flat(renderInline('$$$$')), '$$$$');
  });

  it('leaves them as text where the settings turn formulas off', () => {
    assert.equal(flat(renderInline('$a*b*c$', new Map(), new Map(), false)), '$a<em>b</em>c$');
    assert.equal(flat(renderInline('$$x$$', new Map(), new Map(), false)), '$$x$$');
  });

  it('draws a table again when the formulas in it would be drawn differently', () => {
    const table = '| $x$ |\n|---|\n| 1 |';
    const plain = '| x |\n|---|\n| 1 |';
    const widget = (source: string, math = true): TableWidget => new TableWidget(source, false, false, new Map(), new Map(), undefined, math);
    assert.equal(widget(table).eq(widget(table)), true);
    assert.equal(widget(table).eq(widget(table, false)), false);
    assert.equal(widget(plain).eq(widget(plain, false)), true, 'a table without a dollar holds no formula');
    const before = widget(table);
    setMathMacros({ '\\RR': '\\mathbb{R}' });
    assert.equal(before.eq(widget(table)), false);
    assert.equal(widget(plain).eq(widget(plain)), true);
    setMathMacros({});
  });
});

describe('what draws formulas', () => {
  it('draws a formula again only when the macros of the settings change', () => {
    setMathMacros({});
    const start = mathGeneration();
    assert.equal(setMathMacros({}), false);
    assert.equal(setMathMacros({ '\\RR': '\\mathbb{R}' }), true);
    assert.equal(mathGeneration(), start + 1);
    assert.equal(setMathMacros({ '\\RR': '\\mathbb{R}' }), false, 'the same macros again');
    assert.equal(new MathWidget('x', false).eq(new MathWidget('x', false)), true);
    const inline = new MathWidget('x', false);
    const block = new MathBlockWidget('x', false, false);
    assert.equal(setMathMacros({}), true);
    assert.equal(inline.eq(new MathWidget('x', false)), false);
    assert.equal(block.eq(new MathBlockWidget('x', false, false)), false);
  });

  it('tells formulas apart by their text, by how they are set and by where they stand', () => {
    assert.equal(new MathWidget('x', false).eq(new MathWidget('y', false)), false);
    assert.equal(new MathWidget('x', false).eq(new MathWidget('x', true)), false);
    assert.equal(new MathWidget('x', false).eq(new MathWidget('x', false, true)), false);
    assert.equal(new MathBlockWidget('x', false, false).eq(new MathBlockWidget('x', true, false)), false);
    assert.equal(new MathBlockWidget('x', false, false).eq(new MathBlockWidget('x', false, true)), false);
    const nest = { quote: 1, columns: 0, alert: '' };
    assert.equal(new MathBlockWidget('x', false, false, nest).eq(new MathBlockWidget('x', false, false)), false);
    assert.equal(new MathBlockWidget('x', false, false, nest).eq(new MathBlockWidget('x', false, false, { ...nest })), true);
  });

  it('gives a command the library does not know the colour the theme has for mistakes', () => {
    const element = (color: string): { style: { color: string }; classList: { add(name: string): void }; classes: string[] } => {
      const classes: string[] = [];
      return { style: { color }, classList: { add: (name) => void classes.push(name) }, classes };
    };
    // The colour the library is told to use for it, as a page spells it, and one a formula may ask for.
    const unknown = element('rgb(204, 0, 1)');
    const chosen = element('rgb(204, 0, 0)');
    markUnknown({ querySelectorAll: () => [unknown, chosen] } as unknown as ParentNode);
    assert.deepEqual([unknown.style.color, unknown.classes], ['', ['mv-math-unknown']]);
    assert.deepEqual([chosen.style.color, chosen.classes], ['rgb(204, 0, 0)', []]);
  });

  it('shows a formula that is too long as its text, without asking for the library', () => {
    const classes = new Set<string>();
    const target = {
      dataset: {} as Record<string, string>,
      classList: { add: (name: string) => void classes.add(name), remove: (name: string) => void classes.delete(name) },
      textContent: '',
    };
    const long = 'x'.repeat(MAX_TEX_LENGTH + 1);
    drawMath(target as unknown as HTMLElement, long, false);
    assert.equal(target.dataset.state, 'raw');
    assert.equal(target.textContent, long);
    assert.equal(classes.has('mv-math-raw'), true);
  });
});
