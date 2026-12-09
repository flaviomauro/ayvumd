import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { frontMatterEnd } from '../src/host/outline';
import { countWords, readingMinutes, WORDS_PER_MINUTE, type TextRange } from '../src/shared/words';

const words = (text: string): number => countWords(text.split('\n')).words;
/** How many words of the text are selected when these words of it are. */
function selected(text: string, ...pieces: string[]): number {
  const ranges = pieces.map((piece): TextRange => {
    const from = text.indexOf(piece);
    assert.ok(from >= 0, piece);
    return [from, from + piece.length];
  });
  return countWords(text.split('\n'), ranges).selected;
}

describe('the words of a document', () => {
  it('are what is read as text', () => {
    assert.equal(words(''), 0);
    assert.equal(words('\n\n  \n'), 0);
    assert.equal(words('One two three.'), 3);
    assert.equal(words('One, two; three: four! (five) "six" — seven'), 7);
    assert.equal(words("Don't count well-known words twice, e.g. this file_name or 3.14."), 10);
    assert.equal(words('Ação, coração e maçã: três acentos.'), 6);
    // The same letters written with marks that are characters of their own.
    assert.equal(words('Ação e maçã'.normalize('NFD')), 3);
    assert.equal(words('L’été, l’hôtel'), 2, 'an apostrophe joins what is on its two sides');
  });

  it('do not include the marks of Markdown', () => {
    assert.equal(words('# A title\n\nSome **bold**, *italic*, ~~struck~~ and `code` text.'), 9);
    assert.equal(words('Title\n=====\n\nUnder\n-----\n\n---\n\n***'), 2);
    assert.equal(words('- one\n- two\n  - three\n* four\n+ five'), 5);
    assert.equal(words('1. one\n2. two\n10) three'), 3, 'the number of a list item is not a word');
    assert.equal(words('- [ ] to do\n- [x] done\n- [X] done too'), 5, 'nor is the box of a task');
    assert.equal(words('> a quote\n> > inside another\n> - with an item'), 7);
    assert.equal(words('| Name | Qty |\n| --- | ---: |\n| Pen | 2 |'), 4);
    assert.equal(words('In 1984 the 2 of them met.'), 7, 'a number in the text is one');
  });

  it('leave out the addresses of links, and pictures', () => {
    assert.equal(words('A [link to it](https://example.com/some/page "The title") here.'), 5);
    assert.equal(words('A [link](<my file.md>) and [another](other(1).md).'), 4);
    assert.equal(words('By [reference][the-label] and by [itself][].'), 5);
    assert.equal(words('[the-label]: https://example.com/a/b "Title"\n\nText.'), 1, 'the line that gives a label its address is not text');
    assert.equal(words('Before ![a picture of it](img/pic.png) after.'), 2, 'the description of a picture is not read');
    assert.equal(words('See https://example.com/a/b?c=d for more.'), 4, 'an address written by itself is one word');
    assert.equal(words('See <https://example.com/a> and <me@example.com>.'), 2);
  });

  it('leave out the front matter, code, formulas on lines of their own and HTML', () => {
    assert.equal(words('---\ntitle: Not counted\ntags: [a, b]\n---\n\nOne two.'), 2);
    assert.equal(words('---\ntitle: never closed\n\nOne two.'), 0, 'a front matter that is not closed goes on to the end');
    assert.equal(words('One.\n\n---\nnot: a front matter\n---\n'), 5, 'only at the very start');
    assert.equal(words('Before.\n\n```js\nconst notCounted = 1;\n```\n\nAfter.'), 2);
    assert.equal(words('~~~\ncode\n```\nstill code\n~~~\ntext'), 1, 'a fence is closed by one of its own kind');
    assert.equal(words('````\n```\ncode\n````\ntext'), 1, 'and at least as long');
    assert.equal(words('- item\n\n  ```mermaid\n  graph LR\n  ```\n\n> ```\n> quoted code\n> ```\n\ntext'), 2);
    assert.equal(words('```\nnever closed\nto the end'), 0);
    assert.equal(words('```npm test``` runs the tests.\n\nAnd more.'), 7, 'code between three backticks in a line of text opens no block');
    assert.equal(words('[a]: a.md "Title"\n\n[Note]: this is important'), 4, 'the definition of a link is not read; a line that only starts like one is');
    assert.equal(words('Text.\n\n$$\nx = \\frac{a}{b}\n$$\n\n$$E = mc^2$$\n\nMore text.'), 3);
    assert.equal(words('Press <kbd>Ctrl</kbd> and <b>go</b>.<br>'), 4, 'what is between tags is read, the tags are not');
    assert.equal(words('<details>\n<summary>More to see</summary>\n\nInside.\n\n</details>'), 4);
    assert.equal(words('Text <!-- a comment --> more.\n\n<!-- toc -->\n\n<!--\nseveral\nlines\n--> after'), 3);
    assert.equal(words('&copy; 2024 &mdash; all&nbsp;rights'), 3, 'a character written by its name is not a word');
  });

  it('read footnotes and alerts as text, without their labels', () => {
    assert.equal(words('A claim[^1] and another[^note].\n\n[^1]: The first note.\n[^note]: The second one.'), 10);
    assert.equal(words('> [!NOTE]\n> Mind this.\n\n> [!WARNING]\n> And that.'), 4);
  });

  it('count each character of a script written without spaces', () => {
    assert.equal(words('日本語のテキスト'), 8);
    assert.equal(words('A 日本語 word'), 5);
    assert.equal(words('한국어 텍스트'), 2, 'a script written with spaces is counted by them');
  });

  it('agree with the editor on where the front matter ends', () => {
    for (const text of [
      '---\na: 1\n---\nOne two.',
      '---\n---\nOne two.',
      '---\n\n---\nOne two.',
      '---\na: 1\nOne two.',
      '--- \na: 1\n---\nOne two.',
      '----\na: 1\n---\nOne two.',
      'One.\n---\na: 1\n---\n',
      '\n---\na: 1\n---\nOne two.',
    ]) {
      assert.equal(words(text), words(text.slice(frontMatterEnd(text))), JSON.stringify(text));
    }
  });
});

describe('the words that are selected', () => {
  const TEXT = 'One two three.\n\n```\ncode here\n```\n\n- [x] four five [six](seven.md)\n';

  it('are the words of the text the selection reaches, wholly or in part', () => {
    assert.equal(selected(TEXT), 0);
    assert.equal(selected(TEXT, 'two three'), 2);
    assert.equal(selected(TEXT, 'wo thr'), 2);
    assert.equal(selected(TEXT, 'One two three.'), 3);
    assert.equal(selected(TEXT, ' '), 0, 'a selection between two words has none');
    assert.equal(selected(TEXT, TEXT), countWords(TEXT.split('\n')).words);
    assert.equal(countWords(TEXT.split('\n')).words, 6);
  });

  it('do not include what is not counted in the document', () => {
    assert.equal(selected(TEXT, 'code here'), 0);
    assert.equal(selected(TEXT, '- [x] four'), 1);
    assert.equal(selected(TEXT, '(seven.md)'), 0);
    assert.equal(selected(TEXT, 'three.\n\n```\ncode here\n```\n\n- [x] four'), 2);
  });

  it('are counted for every selection, in whatever order they are given', () => {
    assert.equal(selected(TEXT, 'five', 'One', 'three'), 3);
    assert.equal(countWords(TEXT.split('\n'), [[4, 4], [0, 0]]).selected, 0, 'a cursor selects nothing');
    const mixed = 'A 日本語 word';
    assert.equal(countWords([mixed], [[0, 3]]).selected, 2, 'in the order of the line, whatever the script');
    assert.equal(countWords([mixed], [[3, mixed.length]]).selected, 3);
  });
});

describe('the time to read', () => {
  it('is worked out at a fixed speed, and is a minute at least for any text', () => {
    assert.equal(WORDS_PER_MINUTE, 200);
    assert.equal(readingMinutes(0), 0);
    assert.equal(readingMinutes(1), 1);
    assert.equal(readingMinutes(200), 1);
    assert.equal(readingMinutes(299), 1);
    assert.equal(readingMinutes(300), 2);
    assert.equal(readingMinutes(1500), 8);
  });
});
