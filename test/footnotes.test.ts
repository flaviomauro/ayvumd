import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EditorState } from '@codemirror/state';
import { GFM, parser } from '@lezer/markdown';
import { headingsOf } from '../src/host/outline';
import { footnoteSyntax, normalizeNoteLabel, noteMarkerLength, noteReferenceEnd } from '../src/shared/footnotes';
import { renderInline, type InlineNode } from '../src/webview/inlineRender';
import { blockField } from '../src/webview/livePreview/blocks';
import { flashAt, flashField } from '../src/webview/livePreview/flash';
import { findFootnote, footnoteAddress, footnoteAt, footnoteField, footnoteTarget, noteAround, scanFootnotes, writtenNotes, type Footnotes } from '../src/webview/livePreview/footnotes';
import { buildInlineDecorations } from '../src/webview/livePreview/inline';
import { pasteContext } from '../src/webview/paste';
import { TableWidget } from '../src/webview/widgets/table';
import { FootnoteWidget } from '../src/webview/widgets/simple';
import { changed, items, preview, stateOf } from './support/preview';

const markdown = parser.configure([GFM, footnoteSyntax]);
const SHOWN = new Set(['FootnoteReference', 'FootnoteDefinition', 'FootnoteLabel', 'Link', 'LinkReference', 'InlineCode', 'Paragraph', 'SetextHeading2', 'HorizontalRule']);

/** The nodes of a text that matter here, in order: "Name:text". */
function nodes(text: string): string[] {
  const found: string[] = [];
  markdown.parse(text).iterate({
    enter(node) {
      if (SHOWN.has(node.name)) found.push(`${node.name}:${text.slice(node.from, node.to)}`);
    },
  });
  return found;
}

/** What each note of a text holds: its label, and the blocks written in it. */
function notesOf(text: string): string[] {
  const found: string[] = [];
  markdown.parse(text).iterate({
    enter(node) {
      if (node.name !== 'FootnoteDefinition') return;
      const parts: string[] = [];
      for (let child = node.node.firstChild; child; child = child.nextSibling) parts.push(child.name === 'FootnoteLabel' ? text.slice(child.from, child.to) : child.name);
      found.push(parts.join(' '));
    },
  });
  return found;
}

describe('footnotes as the parser reads them', () => {
  it('reads a reference in the text, and leaves links and code alone', () => {
    assert.deepEqual(nodes('Text[^1] and[^note][^2], [^x](http://e.com), [^y][ref], [^ not], `[^1]`.'), [
      'Paragraph:Text[^1] and[^note][^2], [^x](http://e.com), [^y][ref], [^ not], `[^1]`.',
      'FootnoteReference:[^1]',
      'FootnoteReference:[^note]',
      'FootnoteReference:[^2]',
      'Link:[^x](http://e.com)',
      'Link:[^y][ref]',
      'Link:[^ not]',
      'InlineCode:`[^1]`',
    ]);
  });

  it('takes a parenthesis that is not an address for text that follows the reference', () => {
    assert.deepEqual(nodes('see[^1](which says so)').slice(1), ['FootnoteReference:[^1]']);
    assert.deepEqual(nodes('see[^1] (aside)').slice(1), ['FootnoteReference:[^1]']);
    assert.deepEqual(nodes('a [^1](http://e.com "title") link').slice(1), ['Link:[^1](http://e.com "title")']);
  });

  it('reads a paragraph that starts with a label and a colon as a note', () => {
    assert.deepEqual(nodes('[^1]: Word.\n\nAfter.'), ['FootnoteDefinition:[^1]: Word.', 'FootnoteLabel:[^1]:', 'Paragraph:Word.', 'Paragraph:After.']);
  });

  it('goes on with what is written four columns in: more paragraphs, a list, code', () => {
    const text = '[^1]: First paragraph.\n\n    Second paragraph,\n    two lines.\n\n    - a list\n\n    ```js\n    code\n    ```\n\nAfter the note.';
    assert.deepEqual(notesOf(text), ['[^1]: Paragraph Paragraph BulletList FencedCode']);
    assert.equal(nodes(text).at(-1), 'Paragraph:After the note.');
    assert.deepEqual(notesOf('[^1]: note\n\n\tafter a tab'), ['[^1]: Paragraph Paragraph'], 'a tab reaches the fourth column');
    assert.deepEqual(notesOf('[^1]: note\n\n   three columns in'), ['[^1]: Paragraph'], 'three columns are not enough');
    assert.deepEqual(notesOf('[^1]: note\n\n        eight columns in'), ['[^1]: Paragraph CodeBlock'], 'four more are code, in the note');
  });

  it('takes a label alone on its line, with the text of the note below it', () => {
    assert.deepEqual(notesOf('[^1]:\n    Starts below.\n\nAfter.'), ['[^1]: Paragraph']);
    assert.deepEqual(notesOf('[^1]:\nnot indented'), ['[^1]:'], 'a line that is not indented is not in the note');
  });

  it('starts no note inside a note: there, a label is text', () => {
    const text = '[^1]: a\n\n    [^2]: not a note\n\n[^3]: c';
    assert.deepEqual(notesOf(text), ['[^1]: Paragraph Paragraph', '[^3]: Paragraph']);
    assert.ok(nodes(text).includes('FootnoteReference:[^2]'));
  });

  it('reads a note four or more columns in where the item of a list it is in starts there', () => {
    assert.deepEqual(notesOf('- item\n  - nested\n\n    [^n]: in the nested item\n\n        more of it'), ['[^n]: Paragraph Paragraph']);
    assert.deepEqual(notesOf('1. one\n   1. two\n      1. three\n\n         [^a]: nine columns in'), ['[^a]: Paragraph']);
    assert.deepEqual(notesOf('    [^1]: four columns in, in no list: code'), []);
  });

  it('lets a note hold a heading, which is then a section of the document like any other', () => {
    const text = '[^a]: # In a note\n\n    ## Another\n\n# Real\n';
    assert.deepEqual(notesOf(text), ['[^a]: ATXHeading1 ATXHeading2']);
    assert.deepEqual(
      headingsOf(text).map((heading) => heading.text),
      ['In a note', 'Another', 'Real'],
    );
  });

  it('starts a note on its own line, right below text or below another note', () => {
    assert.deepEqual(nodes('Text.\n[^1]: First.\n[^2]: Second\ngoes on.\n\nAfter.'), [
      'Paragraph:Text.',
      'FootnoteDefinition:[^1]: First.',
      'FootnoteLabel:[^1]:',
      'Paragraph:First.',
      'FootnoteDefinition:[^2]: Second\ngoes on.',
      'FootnoteLabel:[^2]:',
      'Paragraph:Second\ngoes on.',
      'Paragraph:After.',
    ]);
  });

  it('keeps a note whose first line reads like the definition of a link', () => {
    assert.deepEqual(nodes('[^1]: word\ncontinued here'), ['FootnoteDefinition:[^1]: word\ncontinued here', 'FootnoteLabel:[^1]:', 'Paragraph:word\ncontinued here']);
    assert.deepEqual(nodes('[^1]: http://e.com\n"title"\n\nAfter.').filter((node) => !node.startsWith('Paragraph')), [
      'FootnoteDefinition:[^1]: http://e.com\n"title"',
      'FootnoteLabel:[^1]:',
    ]);
  });

  it('still reads the definition of a link, and a note right below it', () => {
    assert.deepEqual(nodes('[ref]: http://e.com\n[^1]: note'), ['LinkReference:[ref]: http://e.com', 'FootnoteDefinition:[^1]: note', 'FootnoteLabel:[^1]:', 'Paragraph:note']);
  });

  it('reads the text of a note as text, with its emphasis and its own references', () => {
    assert.deepEqual(nodes('[^1]: see `code` and[^2]'), [
      'FootnoteDefinition:[^1]: see `code` and[^2]',
      'FootnoteLabel:[^1]:',
      'Paragraph:see `code` and[^2]',
      'InlineCode:`code`',
      'FootnoteReference:[^2]',
    ]);
  });

  it('reads a note inside a quote and inside an item of a list', () => {
    assert.deepEqual(nodes('> [^1]: Quoted\n> goes on.'), ['FootnoteDefinition:[^1]: Quoted\n> goes on.', 'FootnoteLabel:[^1]:', 'Paragraph:Quoted\n> goes on.']);
    assert.deepEqual(nodes('- [^1]: In a list'), ['FootnoteDefinition:[^1]: In a list', 'FootnoteLabel:[^1]:', 'Paragraph:In a list']);
    assert.deepEqual(nodes('1. item\n\n   [^1]: Below it'), ['Paragraph:item', 'FootnoteDefinition:[^1]: Below it', 'FootnoteLabel:[^1]:', 'Paragraph:Below it']);
    assert.deepEqual(nodes('- [ ] [^1]: a task'), ['FootnoteReference:[^1]'], 'the text of a task is not a note');
  });

  it('is read the same way by the host: a note above a line of dashes is not a heading', () => {
    assert.deepEqual(
      headingsOf('[^1]: note\n---\n\n# Real\n').map((heading) => heading.text),
      ['Real'],
    );
  });
});

describe('the marks of a footnote in a line of text', () => {
  it('measures the label a note starts with', () => {
    assert.equal(noteMarkerLength('[^1]: x'), 5);
    assert.equal(noteMarkerLength('[^a-b_c]:x'), 9);
    for (const text of ['[^1] : x', '[^]: x', '[^a b]: x', 'x [^1]: y', '[1]: x', '[^a[b]]: x']) assert.equal(noteMarkerLength(text), 0, text);
  });

  it('finds where a reference ends, and tells it from a link', () => {
    assert.equal(noteReferenceEnd('a[^1]b', 1), 5);
    assert.equal(noteReferenceEnd('a[^1]b', 0), -1);
    assert.equal(noteReferenceEnd('[^1][^2]', 0), 4, 'two references side by side');
    assert.equal(noteReferenceEnd('[^1] (x)', 0), 4);
    assert.equal(noteReferenceEnd('[^1](not an address)', 0), 4);
    for (const link of ['[^1](x.md)', '[^1](<my file.md>)', "[^1](x.md 'title')", '[^1]()', '[^1][ref]', '[^1][]']) assert.equal(noteReferenceEnd(link, 0), -1, link);
  });

  it('compares labels without minding the case of their letters', () => {
    assert.equal(normalizeNoteLabel('NoTe-1'), 'note-1');
  });
});

/** The notes of a document in the order of their numbers: "label=number: text". */
const scan = (doc: string): string[] => [...scanFootnotes(doc.split('\n'))].map(([label, note]) => `${label}=${note.number}: ${note.text}`);

describe('the notes of a document', () => {
  it('are numbered in the order the text first refers to them', () => {
    assert.deepEqual(scan('B[^b] then A[^a] and B again[^b].\n\n[^a]: Note A\n[^b]: Note B'), ['b=1: Note B', 'a=2: Note A']);
  });

  it('leave out a reference without a note and a note nothing refers to', () => {
    assert.deepEqual(scan('See[^missing] and[^1].\n\n[^1]: One\n[^unused]: Never'), ['1=1: One']);
    assert.deepEqual(scan('No footnotes here, only [^ brackets].'), []);
  });

  it('keep the first note of a label, whatever the case of its letters', () => {
    assert.deepEqual(scan('x[^A]\n\n[^a]: first\n[^A]: second'), ['a=1: first']);
  });

  it('skip what is written as code', () => {
    assert.deepEqual(scan('Write `[^9]` like this[^1].\n\n```\n[^9]: in code\nref[^9]\n```\n\n[^1]: Real\n[^9]: Defined'), ['1=1: Real']);
    assert.deepEqual(scan('~~~md\n[^1]: in code\n~~~\nx[^1]'), []);
  });

  it('are read inside quotes and with up to three spaces before them', () => {
    assert.deepEqual(scan('x[^q][^i][^deep]\n\n> [^q]: quoted\n   [^i]: indented\n    [^deep]: this is code'), ['q=1: quoted', 'i=2: indented']);
    assert.deepEqual(scan('x[^a][^b]\n\n>[^a]: no space\n> >   [^b]: twice quoted'), ['a=1: no space', 'b=2: twice quoted']);
  });

  it('are read inside the items of a list, as the parser reads them', () => {
    const doc = 'x[^a][^b][^c][^d][^e]\n\n- [^a]: bullet\n1. [^b]: numbered\n\n   [^c]: below the item\n    - [^d]: nested\n> * [^e]: quoted';
    assert.deepEqual(scan(doc), ['a=1: bullet', 'b=2: numbered', 'c=3: below the item', 'd=4: nested', 'e=5: quoted']);
    assert.deepEqual(scan('- [^a]: the only one'), [], 'a note is not a reference to itself');
    assert.deepEqual(scan('x[^t]\n\n- [ ] [^t]: a task\n-[^t]: no space\n*[^t]: emphasis*'), [], 'the text of a task and a dash without a space start no note');
    assert.equal(findFootnote('- [^a]: bullet\n\nx[^a]'.split('\n'), 'a', false), 8, 'a click leads to the text of the note');
  });

  it('take the text of a note from the line below a label that stands alone', () => {
    assert.deepEqual(scan('x[^1]\n\n[^1]:\n    Starts below.\n\nAfter.'), ['1=1: Starts below.']);
    assert.deepEqual(scan('x[^1]\n\n[^1]:\n\n    Two lines below.'), ['1=1: Two lines below.']);
    assert.deepEqual(scan('x[^1]\n\n[^1]:\nnot indented'), ['1=1: '], 'a line that is not indented is not in the note');
    assert.deepEqual(writtenNotes('[^1]:\n    Starts below.\n[^2]:'.split('\n')), [
      { label: '1', text: 'Starts below.' },
      { label: '2', text: '' },
    ]);
  });

  it('take a label written four columns in, below a note, for text of that note', () => {
    assert.deepEqual(scan('x[^1][^2][^3]\n\n[^1]: a\n\n    [^2]: not a note\n\n[^3]: c'), ['1=1: a', '3=2: c']);
    assert.deepEqual(scan('x[^1][^2]\n\n[^1]: a\n\n    more of it, and a reference[^2]\n\n[^2]: b'), ['1=1: a', '2=2: b']);
  });

  it('are read in the nested items of a list, however far in they are written', () => {
    const nested = 'x[^n][^m]\n\n- item\n  - nested\n\n    [^n]: in the nested item\n\n        more of the note[^m]\n\n    [^m]: another one there';
    assert.deepEqual(scan(nested), ['n=1: in the nested item', 'm=2: another one there']);
    assert.deepEqual(scan('x[^a]\n\n1. one\n   1. two\n      1. three\n\n         [^a]: nine columns in'), ['a=1: nine columns in']);
    assert.deepEqual(scan('x[^a]\n\n> - item\n>\n>   [^a]: in an item in a quote'), ['a=1: in an item in a quote']);
    assert.deepEqual(scan('x[^a]\n\n- item\n\ntext that ends the list\n\n    [^a]: code'), [], 'the list ended above it');
    assert.deepEqual(scan('x[^a]\n\n- - -\n\n    [^a]: code below a rule'), [], 'a rule is not a list');
    assert.deepEqual(scan('x[^a]\n\n-\n\n    [^a]: code below a marker left alone'), [], 'an item starts with one empty line at most');
    assert.deepEqual(scan('x[^a]\n\n-\n  [^a]: below the marker'), ['a=1: below the marker']);
    assert.deepEqual(scan('x[^a]\n\n* * *\n[^a]: a note below a rule'), ['a=1: a note below a rule']);
  });

  it('follow a paragraph that goes on without the indentation of its item, as the parser does', () => {
    // The item stays open under a line that only goes on with its text.
    assert.deepEqual(scan('x[^a]\n\n- item\nwhich goes on here\n\n    [^a]: in the item still'), ['a=1: in the item still']);
    assert.deepEqual(scan('x[^a]\n\n- item\n  - nested\nwhich goes on here\n\n    [^a]: in the nested item'), ['a=1: in the nested item']);
    assert.deepEqual(scan('x[^a][^b]\n\n[^a]: note\nwhich goes on here\n    [^b]: and here, four columns in'), ['a=1: note']);
    assert.deepEqual(scan('x[^a]\n\n> quote\nwhich goes on here\n    [^a]: and here'), []);
    // What ends the paragraph ends the blocks around it: a heading, text after an empty line, text after code.
    assert.deepEqual(scan('x[^a]\n\n- item\n# Heading\n\n    [^a]: code'), []);
    assert.deepEqual(scan('x[^a]\n\n- item\n\n      code in the item\ntext below the code\n\n    [^a]: code'), []);
    // So do a fence, a quote, a rule and the start of HTML; text that only starts with their marks goes on.
    assert.deepEqual(scan('x[^a]\n\n- item\n```\ncode\n```\n\n    [^a]: code'), [], 'a fence');
    assert.deepEqual(scan('x[^a]\n\n- item\n> quote\n\n    [^a]: code'), [], 'a quote');
    assert.deepEqual(scan('x[^a]\n\n- item\n***\n\n    [^a]: code'), [], 'a rule');
    assert.deepEqual(scan('x[^a]\n\n- item\n<div>\n\n    [^a]: code'), [], 'the start of HTML');
    assert.deepEqual(scan('x[^a]\n\n- item\n`code` and < less\n\n    [^a]: in the item'), ['a=1: in the item']);
    assert.deepEqual(scan('x[^a]\n\n- item\n```js `code` ``` and more\n\n    [^a]: in the item'), ['a=1: in the item']);
  });

  it('take for an item of a list only what interrupts a paragraph, as the parser does', () => {
    assert.deepEqual(scan('x[^a]\n\nTitle\n-\n\n    [^a]: code under a heading'), [], 'a dash alone under text underlines it');
    assert.deepEqual(scan('x[^a]\n\nThe year was\n2020. Then came this\n\n    [^a]: code'), [], 'a number that is not 1 goes on with the text');
    assert.deepEqual(scan('x[^a]\n\nSteps:\n1. First\n\n   [^a]: in the first step'), ['a=1: in the first step']);
    assert.deepEqual(scan('x[^a]\n\n9. nine\n10. ten\n\n    [^a]: in the tenth'), ['a=1: in the tenth'], 'in a list that is open, any number starts an item');
    assert.deepEqual(scan('x[^a]\n\n# Heading\n10. ten\n\n    [^a]: in the item'), ['a=1: in the item'], 'a heading is no paragraph to interrupt');
  });

  it('skip the code between fences wherever it is, and no further than the block around it', () => {
    assert.deepEqual(scan('x[^1]\n\n[^1]: note\n\n    ```\n    "[^3]"\n    ```\n\n[^3]: three'), ['1=1: note'], 'code in a note');
    assert.deepEqual(scan('x[^b]\n\n- item\n\n  ```\n  [^a]: in code[^a]\n  ```\n\n  [^b]: after the code'), ['b=1: after the code'], 'code in an item');
    assert.deepEqual(scan('x[^a]\n\n> ```\n> [^a]: quoted code[^a]\n> ```\n'), [], 'code in a quote');
    const ended = 'x[^a][^b]\n\n- item\n\n  ```\n  code\nthe item ends, and the code with it[^b]\n\n[^a]: a note\n[^b]: another';
    assert.deepEqual(scan(ended), ['a=1: a note', 'b=2: another']);
    assert.deepEqual(scan('x[^a]\n\n```js `not a fence` ```\n\n[^a]: below text that starts like a fence'), ['a=1: below text that starts like a fence']);
  });

  it('count a reference made in the text of another note', () => {
    assert.deepEqual(scan('x[^1]\n\n[^1]: see also[^2]\n[^2]: two'), ['1=1: see also[^2]', '2=2: two']);
  });

  it('do not take a link whose text starts with a caret for a reference', () => {
    assert.deepEqual(scan('[^top](#top) and [^1][ref]\n\n[^top]: not referred to\n[^1]: nor this'), []);
  });

  it('say where a click leads: to the text of the note, and back to the first reference', () => {
    const lines = 'x[^1] y[^1]\n\n[^1]: Note'.split('\n');
    assert.equal(findFootnote(lines, '1', false), 19, 'after the label and the space that follows it');
    assert.equal(findFootnote(lines, '1', true), 5, 'after the first reference');
    assert.equal(findFootnote(lines, 'other', false), -1);
    assert.equal(findFootnote('[^1]:no space'.split('\n'), '1', false), 5);
  });

  it('say which footnote the cursor is on: a reference, or the note it is in', () => {
    const text = 'One[^a] and two[^b].\n\n[^a]: Note A, see[^b] too.\n[^b]: Note B.\nLast line.';
    const at = (position: number): unknown => footnoteAt(text.split('\n'), position);
    const reference = (label: string, from = 0): number => text.indexOf(`[^${label}]`, from);
    // On a reference: before it, inside it and right after it.
    for (const position of [reference('a'), reference('a') + 2, reference('a') + 4]) {
      assert.deepEqual(at(position), { label: 'a', note: false, to: reference('a') + 4 }, String(position));
    }
    assert.deepEqual(at(reference('b') + 1), { label: 'b', note: false, to: reference('b') + 4 });
    // In the text between them, on neither.
    assert.equal(at(0), null);
    assert.equal(at(reference('a') + 6), null);
    assert.equal(at(text.indexOf('\n\n') + 1), null, 'the empty line');
    assert.equal(at(text.indexOf('Last line') + 3), null);
    // In a note: on its label and anywhere in its first line.
    const noteA = text.indexOf('[^a]:');
    for (const position of [noteA, noteA + 3, noteA + 6, text.indexOf('Note A') + 4, text.indexOf(' too.') + 5]) {
      assert.deepEqual(at(position), { label: 'a', note: true, to: noteA + 6 }, String(position));
    }
    // A reference written in a note is a reference: it leads to its own note.
    const inner = reference('b', noteA);
    assert.deepEqual(at(inner + 2), { label: 'b', note: false, to: inner + 4 });
    const noteB = text.indexOf('[^b]:');
    assert.deepEqual(at(noteB + 8), { label: 'b', note: true, to: noteB + 6 });
    // Labels are compared as the notes are: without the case of their letters.
    assert.deepEqual(footnoteAt(['See[^Note].', '', '[^NOTE]: x'], 5), { label: 'note', note: false, to: 10 });
  });

  it('say, as the parser read it, which note holds a line that follows its first', () => {
    const text = 'One[^a].\n\n[^a]: Note A\ngoes on.\n\n    Second paragraph.\n\nAfter.';
    const tree = markdown.parse(text);
    const around = (position: number): unknown => noteAround(tree, position, (from, to) => text.slice(from, to));
    const note = { label: 'a', note: true, to: text.indexOf('[^a]:') + 5 };
    for (const word of ['[^a]:', 'Note A', 'goes on', 'Second', 'paragraph.']) assert.deepEqual(around(text.indexOf(word) + 2), note, word);
    assert.deepEqual(around(text.indexOf('[^a]:')), note, 'where it starts');
    assert.deepEqual(around(text.indexOf('paragraph.') + 10), note, 'the end of its last line');
    assert.deepEqual(around(text.indexOf('goes on.') + 9), note, 'the empty line between its paragraphs');
    assert.equal(around(1), null);
    assert.equal(around(text.indexOf('After') + 2), null);
    assert.equal(around(text.indexOf('paragraph.') + 11), null, 'the empty line after it');
    // The text alone tells of its first line, and of a reference wherever it is.
    assert.equal(footnoteAt(text.split('\n'), text.indexOf('Second') + 2), null);
    assert.equal(noteAround(markdown.parse('No note here.'), 3, () => ''), null);
  });

  it('say of nothing that is not a footnote that it is one', () => {
    assert.equal(footnoteAt([], 0), null);
    assert.equal(footnoteAt(['plain text'], 3), null);
    assert.equal(footnoteAt(['`[^a]` is code'], 3), null);
    assert.equal(footnoteAt(['```', '[^a]: in a block of code', '```'], 8), null);
    assert.equal(footnoteAt(['[^a](https://example.com)'], 2), null, 'a link whose text starts with a caret');
    assert.equal(footnoteAt(['x[^a]'], 99), null, 'past the end of the document');
    // In a quote and in an item of a list, as the notes are read there.
    assert.deepEqual(footnoteAt(['> [^q]: quoted'], 10), { label: 'q', note: true, to: 8 });
    assert.deepEqual(footnoteAt(['- item[^q]'], 8), { label: 'q', note: false, to: 10 });
  });

  it('have addresses of their own, which no heading can have', () => {
    assert.deepEqual(footnoteTarget(footnoteAddress('a-1', false)), { label: 'a-1', back: false });
    assert.deepEqual(footnoteTarget(footnoteAddress('a-1', true)), { label: 'a-1', back: true });
    assert.equal(footnoteTarget('#section'), null);
    assert.equal(footnoteTarget('https://example.com/#^fn:a'), null);
    assert.ok(footnoteAddress('a', false).startsWith('#^'));
  });
});

describe('keeping the notes up to date', () => {
  const state = EditorState.create({ doc: 'Text[^1].\n\nMore text.\n\n[^1]: Note', extensions: [footnoteField] });
  const before = state.field(footnoteField);

  it('reads nothing again when the typing is elsewhere', () => {
    assert.deepEqual([...before], [['1', { number: 1, text: 'Note' }]]);
    const typed = state.update({ changes: { from: 15, insert: 'x' } }).state;
    assert.equal(typed.field(footnoteField), before);
    assert.equal(state.update({ selection: { anchor: 3 } }).state.field(footnoteField), before);
  });

  it('keeps the same list when a line with a footnote changes without changing the notes', () => {
    const typed = state.update({ changes: { from: 0, insert: 'More ' } }).state;
    assert.equal(typed.field(footnoteField), before);
  });

  it('follows the text of a note, a reference that goes away and one that is typed', () => {
    const longer = state.update({ changes: { from: state.doc.length, insert: '!' } }).state;
    assert.equal(longer.field(footnoteField).get('1')?.text, 'Note!');
    const removed = state.update({ changes: { from: 4, to: 8 } }).state;
    assert.equal(removed.field(footnoteField).size, 0);
    const added = state.update({ changes: { from: 0, insert: '[^2] ' } }).state;
    assert.equal(added.field(footnoteField).size, 1, 'a reference alone is not a note');
    const defined = added.update({ changes: { from: added.doc.length, insert: '\n[^2]: Two' } }).state;
    assert.deepEqual(
      [...defined.field(footnoteField)].map(([label, note]) => `${label}=${note.number}`),
      ['2=1', '1=2'],
    );
  });

  it('reads the document again at every edit while its notes depend on how the lines are nested', () => {
    const nested = EditorState.create({ doc: 'x[^n]\n\n- item\n  - nested\n\n    [^n]: Note', extensions: [footnoteField] });
    assert.equal(nested.field(footnoteField).get('n')?.number, 1);
    // The items that made it a note go away, in lines that have no footnote: four columns in, it is code.
    const flat = nested.update({ changes: { from: nested.doc.line(3).from, to: nested.doc.line(4).to, insert: 'text' } }).state;
    assert.equal(flat.field(footnoteField).size, 0);
    // And they come back.
    const again = flat.update({ changes: { from: flat.doc.line(3).from, to: flat.doc.line(3).to, insert: '- item\n  - nested' } }).state;
    assert.equal(again.field(footnoteField).get('n')?.text, 'Note');
    // The text of a note written below its label follows what is typed there.
    const below = EditorState.create({ doc: 'x[^1]\n\n[^1]:\n    Starts', extensions: [footnoteField] });
    const typed = below.update({ changes: { from: below.doc.length, insert: ' below.' } }).state;
    assert.equal(typed.field(footnoteField).get('1')?.text, 'Starts below.');
    // Typing that changes nothing keeps the same list.
    const elsewhere = below.update({ changes: { from: 0, insert: 'y' } }).state;
    assert.equal(elsewhere.field(footnoteField), below.field(footnoteField));
  });

  it('follows a fence typed in a quote or in an item of a list', () => {
    const quoted = EditorState.create({ doc: 'x[^1]\n\n> text\n> [^1]: Note\n> text', extensions: [footnoteField] });
    assert.equal(quoted.field(footnoteField).size, 1);
    const fenced = quoted.update({ changes: [{ from: quoted.doc.line(3).from, to: quoted.doc.line(3).to, insert: '> ```' }] }).state;
    assert.equal(fenced.field(footnoteField).size, 0);
  });

  it('follows a code block that closes around a note', () => {
    const fenced = state.update({ changes: [{ from: 23, insert: '```\n' }, { from: state.doc.length, insert: '\n```' }] }).state;
    assert.equal(fenced.field(footnoteField).size, 0);
  });
});

/** The footnote widgets drawn for a document, as "kind number href | title". */
function widgets(doc: string, selection: number, reading = false): string[] {
  const state = stateOf(doc, selection);
  const set = buildInlineDecorations(state, [{ from: 0, to: doc.length }], {
    reading,
    linkHint: 'hint',
    footnotes: scanFootnotes(state.doc.iterLines()),
    footnoteBack: 'back',
  });
  return items(set)
    .map((item) => (item.decoration.spec as { widget?: unknown }).widget)
    .filter((widget): widget is FootnoteWidget => widget instanceof FootnoteWidget)
    .map((widget) => `${widget.ofNote ? 'note' : 'ref'} ${widget.number} ${widget.href} | ${widget.title}`);
}

describe('live preview: footnotes', () => {
  const doc = 'Text[^b] and[^a].\n\n[^a]: Note A\n[^b]: Note B';

  it('draws a reference as the number of its note, and the note with its number in front', () => {
    const away = preview(doc, null);
    assert.equal(away.text, 'Text{^1} and{^2}.\n\n{2.}Note A\n{1.}Note B');
    assert.equal(away.lines[3], 'mv-footnote');
    assert.equal(away.lines[4], 'mv-footnote');
  });

  it('gives each number the address of its other end, and says what a click does', () => {
    assert.deepEqual(widgets(`${doc}\n\n`, doc.length + 2), [
      'ref 1 #^fn:b | Note B\nhint',
      'ref 2 #^fn:a | Note A\nhint',
      'note 2 #^ref:a | back\nhint',
      'note 1 #^ref:b | back\nhint',
    ]);
    assert.deepEqual(widgets(`${doc}\n\n`, doc.length + 2, true), ['ref 1 #^fn:b | Note B', 'ref 2 #^fn:a | Note A', 'note 2 #^ref:a | back', 'note 1 #^ref:b | back']);
    assert.deepEqual(widgets('x[^1]\n\n[^1]:\n\n', 14), ['ref 1 #^fn:1 | hint', 'note 1 #^ref:1 | back\nhint'], 'a note without text on its first line');
  });

  it('shows a reference or a label as written while the cursor touches it', () => {
    assert.equal(preview(doc, 5).text, 'Text[^b] and{^2}.\n\n{2.}Note A\n{1.}Note B');
    assert.equal(preview(doc, 21).text, 'Text{^1} and{^2}.\n\n[^a]: Note A\n{1.}Note B', 'the cursor in the label of a note');
    assert.equal(preview(doc, 28).text, 'Text{^1} and{^2}.\n\n{2.}Note A\n{1.}Note B', 'the cursor in the text of a note');
    assert.equal(preview(doc, 5, true).text, 'Text{^1} and{^2}.\n\n{2.}Note A\n{1.}Note B', 'never in reading mode');
  });

  it('leaves a reference without a note as text, and a note nothing refers to with its label', () => {
    const result = preview('See[^x].\n\n[^y]: Unused', null);
    assert.equal(result.text, 'See[^x].\n\n[^y]: Unused');
    assert.deepEqual(
      result.marks.filter((mark) => mark.class === 'mv-syntax'),
      [{ text: '[^y]:', class: 'mv-syntax' }],
    );
    assert.equal(result.lines[3], 'mv-footnote');
  });

  it('draws a note written in a quote or in an item of a list', () => {
    const result = preview('x[^1] y[^2]\n\n- [^1]: In a list\n\n> [^2]: In a quote', null);
    const lines = result.text.split('\n');
    assert.equal(lines[0], 'x{^1} y{^2}');
    assert.match(lines[2]!, /\{1\.\}In a list$/);
    assert.match(lines[4]!, /\{2\.\}In a quote$/);
    assert.match(result.lines[3] ?? '', /mv-footnote/);
    assert.match(result.lines[5] ?? '', /mv-footnote/);
  });
  it('marks the lines of the paragraphs a note goes on with, and draws them like any other text', () => {
    const result = preview('x[^1]\n\n[^1]: First.\n\n    Second, with *emphasis*.\n\nAfter.', null);
    assert.equal(result.text, 'x{^1}\n\n{1.}First.\n\n    Second, with emphasis.\n\nAfter.');
    assert.deepEqual([result.lines[3], result.lines[4], result.lines[5], result.lines[7]], ['mv-footnote', 'mv-footnote', 'mv-footnote', undefined]);
  });

  it('numbers a note written in a nested item of a list, and one whose text starts below its label', () => {
    const nested = preview('x[^n]\n\n- item\n  - nested\n\n    [^n]: Deep note', null);
    assert.match(nested.text.split('\n')[5]!, /\{1\.\}Deep note$/);
    assert.deepEqual(widgets('x[^1]\n\n[^1]:\n    Starts below.\n\n', 28), ['ref 1 #^fn:1 | Starts below.\nhint', 'note 1 #^ref:1 | back\nhint']);
  });

  it('marks every line of a note, and draws the text of the note like any other', () => {
    const result = preview('x[^1]\n\n[^1]: A **bold** note\nthat goes on.\n\nAfter.', null);
    assert.equal(result.text, 'x{^1}\n\n{1.}A bold note\nthat goes on.\n\nAfter.');
    assert.deepEqual([result.lines[3], result.lines[4], result.lines[6]], ['mv-footnote', 'mv-footnote', undefined]);
  });
});

describe('footnotes in a table cell', () => {
  const notes: Footnotes = new Map([['1', { number: 3, text: 'The note' }]]);
  const flat = (nodes: readonly InlineNode[]): string =>
    nodes.map((node) => (typeof node === 'string' ? node : node.tag === 'note' ? `<note=${node.number}|${node.href}|${node.title}>` : `<${node.tag}>`)).join('');

  it('are drawn as the number of the note; a reference without a note stays as written', () => {
    assert.equal(flat(renderInline('Pen[^1] and[^x]', new Map(), notes)), 'Pen<note=3|#^fn:1|The note> and[^x]');
    assert.equal(flat(renderInline('Pen[^1]')), 'Pen[^1]');
  });

  it('make a table draw itself again when the notes of the document change', () => {
    const table = '| a[^1] |\n|---|\n| b |';
    const plain = '| a |\n|---|\n| b |';
    const other: Footnotes = new Map([['1', { number: 1, text: 'Changed' }]]);
    const links = new Map<string, string>();
    assert.equal(new TableWidget(table, false, false, links, notes).eq(new TableWidget(table, false, false, links, other)), false);
    assert.equal(new TableWidget(table, false, false, links, notes).eq(new TableWidget(table, false, false, links, notes)), true);
    assert.equal(new TableWidget(plain, false, false, links, notes).eq(new TableWidget(plain, false, false, links, other)), true, 'a table without footnotes does not');
  });

  it('reach the table when a note is written or changed elsewhere in the document', () => {
    const doc = '| a[^1] |\n|---|\n| b |\n\nText.\n';
    const tableOf = (state: EditorState): TableWidget => (items(state.field(blockField).decorations)[0]!.decoration.spec as { widget: TableWidget }).widget;
    const state = stateOf(doc, doc.length, [footnoteField, blockField]);
    const before = tableOf(state);
    assert.equal(before.footnotes.size, 0, 'no note yet: the reference is text');
    const typed = changed(state, { changes: { from: doc.length, insert: 'More.' } });
    assert.equal(tableOf(typed).eq(before), true, 'typing elsewhere leaves the drawing as it is');
    const noted = changed(state, { changes: { from: doc.length, insert: '\n[^1]: Note' } });
    assert.equal(tableOf(noted).footnotes.get('1')?.number, 1);
    assert.equal(tableOf(noted).eq(before), false, 'the table is drawn again, with the number');
  });
});

describe('pasting next to a footnote', () => {
  it('is literal inside a reference and inside the label of a note, not in the text of the note', () => {
    assert.equal(pasteContext(stateOf('Text[^note] more', 8)).literal, true);
    assert.equal(pasteContext(stateOf('Text[^note] more', 14)).literal, false);
    assert.equal(pasteContext(stateOf('x[^1]\n\n[^1]: The note', 9)).literal, true);
    assert.equal(pasteContext(stateOf('x[^1]\n\n[^1]: The note', 17)).literal, false);
  });
});

describe('the line a click led to', () => {
  const lit = (state: EditorState): number[] => items(state.field(flashField)).map((item) => item.from);
  const state = EditorState.create({ doc: 'one\ntwo\nthree', extensions: [flashField] });

  it('is lit, follows the text typed before it, and goes out', () => {
    assert.deepEqual(lit(state), []);
    const on = state.update({ effects: flashAt.of(6) }).state;
    assert.deepEqual(lit(on), [4], 'the start of the line of that position');
    const moved = on.update({ changes: { from: 0, insert: 'zero\n' } }).state;
    assert.deepEqual(lit(moved), [9]);
    assert.deepEqual(lit(moved.update({ effects: flashAt.of(-1) }).state), []);
  });

  it('is the last line when the position is past the end of the document', () => {
    assert.deepEqual(lit(state.update({ effects: flashAt.of(999) }).state), [8]);
  });
});
