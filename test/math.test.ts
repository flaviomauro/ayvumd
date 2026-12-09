import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { syntaxTree } from '@codemirror/language';
import { EditorState } from '@codemirror/state';
import { blockTex, isMathBlock, mathMacros, mathSpanAt, MAX_INLINE_MATH, MAX_MACRO_LENGTH, MAX_MACRO_NAME, MAX_MACROS, texOf } from '../src/shared/math';
import { languageFor } from '../src/webview/language';
import { parsed, stateOf } from './support/preview';

/** The formula that starts at the first "$" of `text`, as the text it covers; null when that "$" starts none. */
function span(text: string): string | null {
  const from = text.indexOf('$');
  const found = mathSpanAt(text, from, from > 0 ? text.charCodeAt(from - 1) : -1);
  return found ? `${found.display ? 'display' : 'inline'}:${text.slice(from, found.end)}` : null;
}

/** The formulas the parser finds in `doc`: the kind of each one and its TeX. */
function formulas(doc: string, state = stateOf(doc)): string[] {
  const found: string[] = [];
  syntaxTree(state).iterate({
    enter(node) {
      if (node.name === 'InlineMath' || node.name === 'DisplayMath') {
        found.push(`${node.name}:${texOf(node.node, (from, to) => doc.slice(from, to))}`);
      } else if (node.name === 'MathBlock') {
        found.push(`MathBlock:${doc.slice(node.from, node.to)}`);
      }
    },
  });
  return found;
}

/** The names of the nodes of `doc` that are blocks of the document itself, in order. */
function blocks(doc: string): string[] {
  const names: string[] = [];
  const tree = syntaxTree(stateOf(doc));
  for (let node = tree.topNode.firstChild?.firstChild ?? null; node; node = node.nextSibling) names.push(node.name);
  return names;
}

describe('what opens and closes a formula in the text', () => {
  it('reads "$…$" between spaces, signs and the ends of the text', () => {
    assert.equal(span('$x$'), 'inline:$x$');
    assert.equal(span('so $a + b$ is'), 'inline:$a + b$');
    assert.equal(span('($x$)'), 'inline:$x$');
    assert.equal(span('é $x$.'), 'inline:$x$');
    // Spaces inside the marks do not matter, as in the preview of VS Code.
    assert.equal(span('$ x $'), 'inline:$ x $');
  });

  it('leaves money and other dollars as text', () => {
    assert.equal(span('$5 and $10'), null);
    assert.equal(span('costs $5'), null);
    assert.equal(span('a$b$'), null, 'a letter right before the opening mark');
    assert.equal(span('$a$b'), null, 'a letter right after the closing mark');
    assert.equal(span('$a$1'), null, 'a digit right after the closing mark');
    assert.equal(span('x_$a$'), null, 'an underscore counts as a letter');
    assert.equal(span('$'), null);
    assert.equal(span('$ never closed'), null);
  });

  it('tries only the first "$" that follows', () => {
    // The "$" before "x" cannot close a formula, and the one before "5" is not given another chance.
    assert.equal(span('$5 and $x$ here'), null);
    assert.equal(mathSpanAt('$5 and $x$ here', 7, 32)?.end, 10);
  });

  it('skips a "$" that a backslash escapes', () => {
    assert.equal(span('$a \\$ b$'), 'inline:$a \\$ b$');
    assert.equal(span('$a \\\\$ b$'), 'inline:$a \\\\$', 'two backslashes are a backslash, not an escape');
    assert.equal(mathSpanAt('\\$x$', 1, 92), null, 'an escaped opening mark');
  });

  it('reads "$$…$$" with two dollars at each end, never three', () => {
    assert.equal(span('$$x$$'), 'display:$$x$$');
    assert.equal(span('see $$a + b$$ there'), 'display:$$a + b$$');
    assert.equal(span('word$$x$$word'), 'display:$$x$$', 'letters may touch the pairs');
    assert.equal(span('$$a \\$$ b$$'), 'display:$$a \\$$ b$$');
    assert.equal(span('$$$x$$'), null);
    assert.equal(span('$$x$$$'), null);
    assert.equal(span('$$$$'), null, 'nothing between the pairs');
    assert.equal(span('$$x'), null);
    assert.equal(span('$$x$'), null);
    assert.equal(span('$$a\\\\$$'), null, 'a backslash right before the closing pair');
  });

  it('never takes a "$" that touches another for a single one', () => {
    assert.equal(span('$a$$b$'), null);
    assert.equal(mathSpanAt('$$a$', 1, 36), null, 'the second "$" of an unclosed pair');
  });

  it('goes over a line break', () => {
    assert.equal(span('$a +\nb$ and'), 'inline:$a +\nb$');
  });
});

describe('a formula that is a paragraph of its own', () => {
  it('starts with "$$" and ends with the "$$" that closes it', () => {
    assert.equal(isMathBlock('$$x$$'), true);
    assert.equal(isMathBlock('$$\nx = 1\n$$'), true);
    assert.equal(isMathBlock('$$ x = 1\n+ 2 $$  '), true);
    assert.equal(isMathBlock('$$$$'), true, 'an empty one');
    assert.equal(isMathBlock('$$'), false);
    assert.equal(isMathBlock('$$$'), false);
    assert.equal(isMathBlock('$$x'), false);
    assert.equal(isMathBlock('$$x$$ and more'), false);
    assert.equal(isMathBlock('$$a$$ and $$b$$'), false, 'two formulas in a line of text');
    assert.equal(isMathBlock('text $$x$$'), false);
    assert.equal(isMathBlock(''), false);
  });

  it('gives what is between its marks', () => {
    assert.equal(blockTex('$$x$$'), 'x');
    assert.equal(blockTex('$$\n  a = b\n  + c\n$$\n'), 'a = b\n  + c');
    assert.equal(blockTex('  $$ x $$  '), 'x');
    assert.equal(blockTex('$$$$'), '');
    assert.equal(blockTex('$$'), '');
  });
});

describe('formulas in the Markdown of the editor', () => {
  it('finds the formulas of a paragraph and leaves their content alone', () => {
    assert.deepEqual(formulas('The area is $\\pi r^2$ and $$E = mc^2$$ too.'), ['InlineMath:\\pi r^2', 'DisplayMath:E = mc^2']);
    // What would be emphasis, a link or code outside a formula is part of it.
    const doc = 'Now $a*b*c$ and $[x](y)$ and $`z`$.';
    assert.deepEqual(formulas(doc), ['InlineMath:a*b*c', 'InlineMath:[x](y)', 'InlineMath:`z`']);
    const names = new Set<string>();
    syntaxTree(stateOf(doc)).iterate({ enter: (node) => void names.add(node.name) });
    assert.equal(names.has('Emphasis') || names.has('Link') || names.has('InlineCode'), false);
  });

  it('leaves dollars that are not formulas, and formulas inside code', () => {
    assert.deepEqual(formulas('It costs $5 and then $10.'), []);
    assert.deepEqual(formulas('Escaped \\$x$ here.'), []);
    assert.deepEqual(formulas('Code `$x$` here.'), []);
    assert.deepEqual(formulas('```\n$x$\n$$\ny\n$$\n```'), []);
    assert.deepEqual(formulas('    $$\n    y\n    $$'), [], 'four spaces in: code');
  });

  it('reads formulas inside emphasis, links, headings, list items and table cells', () => {
    assert.deepEqual(formulas('**bold $x$** and [link $y$](a.md)'), ['InlineMath:x', 'InlineMath:y']);
    assert.deepEqual(formulas('# Title $x^2$\n\n- item $y$\n\n| a |\n|---|\n| $z$ |'), ['InlineMath:x^2', 'InlineMath:y', 'InlineMath:z']);
  });

  it('reads a formula that goes on to the next line, without the mark of a quote', () => {
    assert.deepEqual(formulas('See $a +\nb$ here.'), ['InlineMath:a +\nb']);
    assert.deepEqual(formulas('> See $a +\n> b$ here.'), ['InlineMath:a +\n b']);
  });

  it('takes a closed "$$" paragraph for a formula of its own', () => {
    assert.deepEqual(formulas('$$x = 1$$'), ['MathBlock:$$x = 1$$']);
    assert.deepEqual(formulas('$$\nx = 1\n$$'), ['MathBlock:$$\nx = 1\n$$']);
    assert.deepEqual(formulas('Text.\n\n$$\na\n+ b\n$$\n\nMore.'), ['MathBlock:$$\na\n+ b\n$$']);
    assert.deepEqual(blocks('Text.\n\n$$\na\n$$\n\nMore.'), ['Paragraph', 'MathBlock', 'Paragraph']);
  });

  it('starts and ends the formula on its lines, with no empty line around it', () => {
    assert.deepEqual(blocks('Text right above\n$$\na\n$$\ntext right below'), ['Paragraph', 'MathBlock', 'Paragraph']);
    assert.deepEqual(blocks('$$a$$\n$$b$$'), ['MathBlock', 'MathBlock']);
    assert.deepEqual(formulas('$$a$$\n$$b$$'), ['MathBlock:$$a$$', 'MathBlock:$$b$$']);
  });

  it('takes the lines of a formula as they are, whatever they start with', () => {
    const doc = '$$\na = b\n+ c\n- d\n> 0\n# e\n1. f\n$$';
    assert.deepEqual(blocks(doc), ['MathBlock']);
    assert.deepEqual(formulas(doc), [`MathBlock:${doc}`]);
    // The line that closes it may have the end of the formula before the marks.
    assert.deepEqual(blocks('$$ a\n+ b $$\n\nText'), ['MathBlock', 'Paragraph']);
  });

  it('leaves an unclosed "$$" as text: nothing after the empty line is taken', () => {
    assert.deepEqual(formulas('$$\nx = 1\n\nA paragraph.\n\n| a |\n|---|\n| b |'), []);
    assert.deepEqual(blocks('$$\nx = 1\n\nA paragraph.\n\n| a |\n|---|\n| b |'), ['Paragraph', 'Paragraph', 'Table']);
    // An empty line ends a formula that was not closed yet: it is not one.
    assert.deepEqual(formulas('$$\na\n\nb\n$$'), []);
    assert.deepEqual(blocks('$$\na\n\nb\n$$'), ['Paragraph', 'Paragraph', 'Paragraph']);
    // What is right below it, up to the empty line, is text of that paragraph.
    assert.deepEqual(blocks('$$\n- a\n- b\n\n- c'), ['Paragraph', 'BulletList']);
    assert.deepEqual(blocks('$$'), ['Paragraph']);
  });

  it('reads a paragraph that only starts with "$$" as a paragraph', () => {
    const doc = '$$ is a mark, *really*, and $x$ is a formula.';
    const names: string[] = [];
    syntaxTree(stateOf(doc)).iterate({ enter: (node) => void names.push(node.name) });
    assert.deepEqual(names, ['Document', 'Document', 'Paragraph', 'Emphasis', 'EmphasisMark', 'EmphasisMark', 'InlineMath', 'MathMark', 'MathMark']);
  });

  it('ends an unclosed "$$" where the quote or the list item it is in ends', () => {
    assert.deepEqual(formulas('> $$\n> a\n\nb $$'), []);
    assert.deepEqual(formulas('> $$\n> a\nb $$'), []);
    assert.deepEqual(formulas('- $$\n  a\n\nb $$'), []);
  });

  it('reads two formulas on a line as text with two formulas', () => {
    assert.deepEqual(formulas('$$a$$ and $$b$$'), ['DisplayMath:a', 'DisplayMath:b']);
  });

  it('reads a formula of its own inside a list item and a quote', () => {
    assert.deepEqual(formulas('- item\n\n  $$\n  x\n  $$\n'), ['MathBlock:$$\n  x\n  $$']);
    assert.deepEqual(formulas('> $$\n> x\n> $$\n'), ['MathBlock:$$\n> x\n> $$']);
  });

  it('gives the marks of every formula', () => {
    const doc = '$a$ $$b$$\n\n$$\nc\n$$';
    const marks: string[] = [];
    syntaxTree(stateOf(doc)).iterate({
      enter(node) {
        if (node.name === 'MathMark') marks.push(`${node.from}-${node.to}`);
      },
    });
    assert.deepEqual(marks, ['0-1', '2-3', '4-6', '7-9', '11-13', '16-18']);
  });

  it('does not look for a formula longer than the limit', () => {
    const long = `$${'x'.repeat(MAX_INLINE_MATH)}$`;
    assert.deepEqual(formulas(long), []);
    const fits = `$${'x'.repeat(MAX_INLINE_MATH - 2)}$`;
    assert.equal(formulas(fits).length, 1);
  });

  it('reads no formula where the settings turn them off', () => {
    const doc = 'Now $a*b*c$ here.\n\n$$\nx\n$$';
    const state = parsed(EditorState.create({ doc, extensions: [languageFor(false)] }));
    assert.deepEqual(formulas(doc, state), []);
    const names = new Set<string>();
    syntaxTree(state).iterate({ enter: (node) => void names.add(node.name) });
    assert.equal(names.has('Emphasis'), true, 'the stars are emphasis again');
    assert.equal(formulas(doc, parsed(EditorState.create({ doc, extensions: [languageFor(true)] }))).length, 2);
  });
});

describe('the macros of the settings', () => {
  it('keeps names and expansions that are text', () => {
    assert.deepEqual(mathMacros({ '\\RR': '\\mathbb{R}', '\\half': '\\frac{1}{2}' }), { '\\RR': '\\mathbb{R}', '\\half': '\\frac{1}{2}' });
  });

  it('leaves out what is not a name with a text', () => {
    assert.deepEqual(mathMacros(null), {});
    assert.deepEqual(mathMacros('\\RR'), {});
    assert.deepEqual(mathMacros(['\\RR']), {});
    assert.deepEqual(mathMacros({ '': 'x', '\\a': 1, '\\b': null, '\\c': { nested: true }, '\\d': 'kept' }), { '\\d': 'kept' });
    assert.deepEqual(mathMacros({ ['x'.repeat(MAX_MACRO_NAME + 1)]: 'a', '\\long': 'y'.repeat(MAX_MACRO_LENGTH + 1) }), {});
  });

  it('keeps no more than the limit, and treats every name as a name', () => {
    const many: Record<string, string> = {};
    for (let index = 0; index < MAX_MACROS + 50; index++) many[`\\m${index}`] = String(index);
    assert.equal(Object.keys(mathMacros(many)).length, MAX_MACROS);
    const odd = mathMacros(JSON.parse('{"__proto__": "x", "constructor": "y"}'));
    assert.deepEqual(Object.keys(odd).sort(), ['__proto__', 'constructor']);
    assert.equal(Object.getPrototypeOf(odd), Object.prototype);
  });
});
