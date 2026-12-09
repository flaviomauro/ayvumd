import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EditorState } from '@codemirror/state';
import { renderInline, type InlineNode } from '../src/webview/inlineRender';
import { normalizeLabel, referenceField, scanReferences } from '../src/webview/livePreview/references';

const scan = (doc: string): Record<string, string> => Object.fromEntries(scanReferences(doc.split('\n')));

describe('link definitions of a document', () => {
  it('are read from the lines that define them', () => {
    assert.deepEqual(scan('text [a][one]\n\n[one]: https://e.com/1\n[Two]: ./two.md "Title"\n   [three]:   <my file.md>   \'t\''), {
      one: 'https://e.com/1',
      two: './two.md',
      three: '<my file.md>',
    });
  });

  it('compare labels without minding case or the amount of white space', () => {
    assert.equal(normalizeLabel('  The   Guide\t'), 'the guide');
    assert.deepEqual(scan('[The   GUIDE]: g.md'), { 'the guide': 'g.md' });
  });

  it('keep the first definition of a label', () => {
    assert.deepEqual(scan('[a]: first.md\n[A]: second.md'), { a: 'first.md' });
  });

  it('may have the address on the following line', () => {
    assert.deepEqual(scan('[a]:\n  next.md\n[b]:\n\n[c]: c.md'), { a: 'next.md', c: 'c.md' });
  });

  it('are not read from code blocks, from the middle of a line or from notes', () => {
    assert.deepEqual(scan('```\n[a]: in-code.md\n```\n~~~~md\n[b]: in-code.md\n~~~\n[c]: still-code.md\n~~~~\ntext [d]: mid.md\n\n    [e]: indented.md\n\n[^1]: a note\n\n[]: empty.md\n\n[f]: real.md'), {
      f: 'real.md',
    });
  });

  it('are an address and, at most, a title: a line with anything else is text, as the parser reads it', () => {
    assert.deepEqual(scan('[Note]: this is important\n\n[1]: Smith et al., 2020\n\n[a]: real.md'), { a: 'real.md' });
    assert.deepEqual(scan('[a]: a.md "Title"\n[b]: b.md \'Title\'\n[c]: c.md (Title)\n[d]: <d e.md>   \n[e]: e.md"x"'), {
      a: 'a.md',
      b: 'b.md',
      c: 'c.md',
      d: '<d e.md>',
      e: 'e.md"x"',
    });
    for (const text of ['[a]: a.md "Title" more', '[a]: a.md "not closed', '[a]: <a b.md> more', '[a]: a.md\tmore', '[a]:\na.md more']) {
      assert.deepEqual(scan(text), {}, text);
    }
    // A title may come on the line below the address; text there is not one, and ends the definitions.
    assert.deepEqual(scan('[a]: a.md\n"Title"\n[b]: b.md\nnot a title\n[c]: c.md'), { a: 'a.md', b: 'b.md' });
    // What is not white space to Markdown is part of the address, as a no-break space is.
    const nbsp = String.fromCodePoint(0xa0);
    assert.deepEqual(scan(`[a]:${nbsp} a.md\n[b]:${nbsp} b.md\n\n[c]: c.md`), { c: 'c.md' });
  });

  it('start a paragraph, and are not read in the middle of one', () => {
    assert.deepEqual(scan('Some text\n[a]: a.md\n\n[b]: b.md'), { b: 'b.md' });
    assert.deepEqual(scan('- item\n[a]: a.md'), {});
    assert.deepEqual(scan('[^1]: a note\n[a]: a.md'), {}, 'the line goes on with the note');
    assert.deepEqual(scan('[a]: a.md more\n[b]: b.md'), {}, 'nor below a line that only starts like one');
    // A heading, a rule and the end of a block of code end what came before them.
    assert.deepEqual(scan('# Title\n[a]: a.md\nTitle\n===\n[b]: b.md\n---\n[c]: c.md\n```\ncode\n```\n[d]: d.md'), { a: 'a.md', b: 'b.md', c: 'c.md', d: 'd.md' });
  });

  it('are read below a line of text that starts like the fence of a code block', () => {
    // Code written between three backticks in the middle of a line is text with code in it, as the parser reads it.
    assert.deepEqual(scan('```npm test``` runs the tests.\n\n[a]: after.md'), { a: 'after.md' });
    assert.deepEqual(scan('~~~ `info` of a real fence\n[a]: in-code.md\n~~~\n[b]: after.md'), { b: 'after.md' });
  });

  it('accept brackets in a label only when escaped', () => {
    assert.deepEqual(scan('[a\\]b]: x.md\n[c[d]: y.md'), { 'a\\]b': 'x.md' });
  });
});

describe('keeping the definitions up to date', () => {
  const start = (doc: string): EditorState => EditorState.create({ doc, extensions: [referenceField] });
  const map = (state: EditorState): Record<string, string> => Object.fromEntries(state.field(referenceField));
  const DOC = 'intro [a]\n\nmore text\n\n[a]: one.md\n';

  it('reads them when the document opens', () => {
    assert.deepEqual(map(start(DOC)), { a: 'one.md' });
    assert.deepEqual(map(start('nothing here')), {});
  });

  it('does not read the document again for ordinary typing', () => {
    const before = start(DOC);
    const after = before.update({ changes: { from: 0, insert: 'More words. ' } }).state;
    assert.equal(after.field(referenceField), before.field(referenceField));
    const moved = after.update({ selection: { anchor: 3 } }).state;
    assert.equal(moved.field(referenceField), before.field(referenceField));
  });

  it('follows a definition that is added, changed or removed', () => {
    let state = start(DOC);
    state = state.update({ changes: { from: state.doc.length, insert: '[b]: two.md\n' } }).state;
    assert.deepEqual(map(state), { a: 'one.md', b: 'two.md' });
    const at = state.doc.toString().indexOf('one.md');
    state = state.update({ changes: { from: at, to: at + 3, insert: 'uno' } }).state;
    assert.deepEqual(map(state), { a: 'uno.md', b: 'two.md' });
    const line = state.doc.line(5);
    state = state.update({ changes: { from: line.from, to: line.to + 1 } }).state;
    assert.deepEqual(map(state), { b: 'two.md' });
  });

  it('follows an address written on the line after the label', () => {
    let state = start('[a]:\n  one.md\n');
    assert.deepEqual(map(state), { a: 'one.md' });
    state = state.update({ changes: { from: 7, to: 10, insert: 'two' } }).state;
    assert.deepEqual(map(state), { a: 'two.md' });
  });

  it('follows text typed right above a definition, which makes the definition a part of it', () => {
    const state = EditorState.create({ doc: 'See [a].\n\n\n[a]: a.md', extensions: [referenceField] });
    assert.equal(state.field(referenceField).get('a'), 'a.md');
    const joined = state.update({ changes: { from: state.doc.line(3).from, insert: 'text' } }).state;
    assert.equal(joined.field(referenceField).size, 0);
    const apart = joined.update({ changes: { from: joined.doc.line(3).to, insert: '\n' } }).state;
    assert.equal(apart.field(referenceField).get('a'), 'a.md');
  });

  it('follows a code block that opens or closes around a definition', () => {
    let state = start('text\n\n[a]: one.md\n');
    state = state.update({ changes: { from: 5, insert: '```\n' } }).state;
    assert.deepEqual(map(state), {});
    state = state.update({ changes: { from: 5, to: 9 } }).state;
    assert.deepEqual(map(state), { a: 'one.md' });
  });

  it('keeps the same list when an edit near a definition changes none', () => {
    const before = start(DOC);
    const at = DOC.indexOf('[a]: one.md') + 11;
    const after = before.update({ changes: { from: at, insert: ' "a title"' } }).state;
    assert.equal(after.field(referenceField), before.field(referenceField));
  });
});

describe('reference links in a table cell', () => {
  const flat = (nodes: readonly InlineNode[]): string =>
    nodes
      .map((node) => {
        if (typeof node === 'string') return node;
        if ('items' in node) return `<${node.tag}>${node.items.map((item) => `<li>${flat(item)}`).join('')}</${node.tag}>`;
        if (node.tag === 'br') return '<br>';
        if (node.tag === 'img') return `<img=${node.src}|${node.alt}>`;
        if (node.tag === 'note') return `<note=${node.number}|${node.href}|${node.title}>`;
        if (node.tag === 'math') return `<math${node.display ? '!' : ''}=${node.tex}>`;
        if (node.tag === 'a') return `<a=${node.href}>${flat(node.children)}</a>`;
        return `<${node.tag}>${flat(node.children)}</${node.tag}>`;
      })
      .join('');
  const references = new Map([
    ['guide', 'docs/guide.md'],
    ['pic', 'img/a.png'],
  ]);

  it('take their address from the definitions of the document', () => {
    assert.equal(flat(renderInline('see [the **guide**][guide], [Guide][] or [GUIDE]', references)), 'see <a=docs/guide.md>the <strong>guide</strong></a>, <a=docs/guide.md>Guide</a> or <a=docs/guide.md>GUIDE</a>');
    assert.equal(flat(renderInline('![alt][pic]', references)), '<img=img/a.png|alt>');
  });

  it('stay as written when nothing defines them', () => {
    assert.equal(flat(renderInline('[text][nowhere] and [alone]', references)), '[text][nowhere] and [alone]');
    assert.equal(flat(renderInline('[the guide][guide]')), '[the guide][guide]');
  });

  it('never replace the address a link has of its own', () => {
    assert.equal(flat(renderInline('[guide](other.md) and [https://shown.example/a b](real.md)', references)), '<a=other.md>guide</a> and <a=real.md>https://shown.example/a b</a>');
  });
});
