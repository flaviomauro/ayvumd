import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { CompletionContext, insertCompletionText, type CompletionResult, type CompletionSource } from '@codemirror/autocomplete';
import { EditorState, type Extension } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import type { PathSuggestion, SectionSuggestion } from '../src/shared/protocol';
import { WEBVIEW_STRINGS } from '../src/shared/strings';
import { insertFootnote } from '../src/webview/commands';
import {
  completionExtensions,
  encodePathSegment,
  footnoteSource,
  languageSource,
  linkSource,
  linkTyping,
  referenceSource,
  slashSource,
  writtenLiterally,
  type Insertion,
  type SuggestionSource,
} from '../src/webview/completion';
import { ALSO_NAMED, codeLanguageNamed } from '../src/webview/language';
import { blockField } from '../src/webview/livePreview/blocks';
import { freeNoteLabel, writtenNotes } from '../src/webview/livePreview/footnotes';
import { writtenDefinitions } from '../src/webview/livePreview/references';
import { FakeView, stateOf } from './support/preview';

const folder = (name: string): PathSuggestion => ({ name, kind: 'folder' });
const file = (name: string, kind: PathSuggestion['kind'] = 'markdown'): PathSuggestion => ({ name, kind });

/** A made-up project to complete from. It keeps what was asked of it and what it was told to insert. */
class Project implements SuggestionSource {
  readonly asked: string[] = [];
  readonly inserted: Insertion[] = [];

  constructor(
    private readonly folders: Record<string, PathSuggestion[]> = {},
    private readonly documents: Record<string, SectionSuggestion[]> = {},
    private readonly texts: (key: string) => string | undefined = () => undefined,
  ) {}

  paths(typed: string): Promise<PathSuggestion[]> {
    this.asked.push(`paths:${typed}`);
    return Promise.resolve(this.folders[typed] ?? []);
  }

  sections(path: string): Promise<SectionSuggestion[]> {
    this.asked.push(`sections:${path}`);
    return Promise.resolve(this.documents[path] ?? []);
  }

  text(key: string): string {
    return this.texts(key) ?? WEBVIEW_STRINGS[key] ?? key;
  }

  insert(what: Insertion): void {
    this.inserted.push(what);
  }
}

const project = (): Project =>
  new Project(
    {
      '': [folder('guide'), folder('my notes'), file('other.md'), file('sample.md'), file('data (old).csv', 'other'), file('pixel.png', 'image')],
      'my%20notes/': [file('ideia nova.md')],
      'my notes/': [file('ideia nova.md')],
      '../': [folder('docs'), file('README.md')],
    },
    {
      'other.md': [
        { anchor: 'other', text: 'Other', level: 1 },
        { anchor: 'details', text: 'Details', level: 2 },
        { anchor: '', text: '', level: 2 },
      ],
    },
  );

interface Asked {
  view: FakeView;
  result: CompletionResult | null;
  /** The cursor, where "|" was. */
  at: number;
}

/** What a source suggests in `marked`, where "|" is the cursor. */
async function ask(source: CompletionSource, marked: string, options: { explicit?: boolean; extra?: Extension[] } = {}): Promise<Asked> {
  const at = marked.indexOf('|');
  const view = new FakeView(stateOf(marked.replace('|', ''), at, options.extra));
  const result = await source(new CompletionContext(view.state, at, options.explicit === true));
  return { view, result, at };
}

/** The suggestions as they are listed: the name and, after a dash, what goes with it. */
const listed = (result: CompletionResult | null): string[] =>
  (result?.options ?? []).map((option) => (option.detail ? `${option.label} — ${option.detail}` : option.label));

/** Takes the suggestion with this name, as Enter does, and returns the document with "|" at the cursor. */
function take({ view, result, at }: Asked, label: string): string {
  assert.ok(result, 'something is suggested');
  const option = result.options.find((candidate) => candidate.label === label);
  assert.ok(option, `"${label}" is suggested: ${listed(result).join(', ')}`);
  const to = result.to ?? at;
  if (typeof option.apply === 'function') option.apply(view.asView, option, result.from, to);
  else view.dispatch(insertCompletionText(view.state, option.apply ?? option.label, result.from, to));
  const { head } = view.state.selection.main;
  return `${view.text.slice(0, head)}|${view.text.slice(head)}`;
}

describe('the address of a link being typed', () => {
  it('is read up to the cursor: the folder typed so far and where the name starts', () => {
    assert.deepEqual(linkTyping('See [x]('), { kind: 'path', from: 8, folder: '', bracketed: false, image: false });
    assert.deepEqual(linkTyping('[x](guide/se'), { kind: 'path', from: 10, folder: 'guide/', bracketed: false, image: false });
    assert.deepEqual(linkTyping('[x](../a/b/'), { kind: 'path', from: 11, folder: '../a/b/', bracketed: false, image: false });
    assert.deepEqual(linkTyping('text [a](b) and [c](d'), { kind: 'path', from: 20, folder: '', bracketed: false, image: false });
  });

  it('knows an image from a link, also when the text of a link holds an image', () => {
    assert.deepEqual(linkTyping('![alt](img/pi'), { kind: 'path', from: 11, folder: 'img/', bracketed: false, image: true });
    assert.deepEqual(linkTyping('[![alt](a.png)](do'), { kind: 'path', from: 16, folder: '', bracketed: false, image: false });
    assert.equal((linkTyping('\\![alt](a') as { image: boolean }).image, false, 'an escaped "!" is only a character');
  });

  it('may hold spaces between angle brackets', () => {
    assert.deepEqual(linkTyping('[x](<my fo'), { kind: 'path', from: 5, folder: '', bracketed: true, image: false });
    assert.deepEqual(linkTyping('[x](<my folder/se'), { kind: 'path', from: 15, folder: 'my folder/', bracketed: true, image: false });
  });

  it('names a section after "#": of the file typed before it, or of the document itself', () => {
    assert.deepEqual(linkTyping('[x](guide/setup.md#inst'), { kind: 'section', from: 19, path: 'guide/setup.md' });
    assert.deepEqual(linkTyping('[x](#'), { kind: 'section', from: 5, path: '' });
    assert.deepEqual(linkTyping('[x](<my notes/a.md#'), { kind: 'section', from: 19, path: 'my notes/a.md' });
  });

  it('is read in the definition of a link too, which the note of a footnote is not', () => {
    assert.deepEqual(linkTyping('[ref]: ../do'), { kind: 'path', from: 10, folder: '../', bracketed: false, image: false });
    assert.deepEqual(linkTyping('  [ref]: <a b/c'), { kind: 'path', from: 14, folder: 'a b/', bracketed: true, image: false });
    assert.equal(linkTyping('[^1]: no'), null);
    assert.equal(linkTyping('    [ref]: code'), null, 'four spaces in, the line is code');
  });

  it('is not one when what is typed is not a path of the project', () => {
    for (const before of ['[x](http://ex', '[x](https:', '[x](mailto:a', '[x](C:/Us', '[x](//host/a', '[x](a?b']) {
      assert.equal(linkTyping(before), null, before);
    }
  });

  it('is not one outside the parentheses of a link', () => {
    for (const before of ['plain text', '[a](b)', '[a](b) ', '[x](a b', '[x](a "ti', 'x](a', '\\[x](a', '[x\\](a', '[x] (a', '[x]']) {
      assert.equal(linkTyping(before), null, before);
    }
  });
});

describe('a name written in the address of a link', () => {
  it('keeps its accents and encodes what the address would read as something else', () => {
    assert.equal(encodePathSegment('instalação.md', false), 'instalação.md');
    assert.equal(encodePathSegment('set up.md', false), 'set%20up.md');
    assert.equal(encodePathSegment('data (old).csv', false), 'data%20%28old%29.csv');
    assert.equal(encodePathSegment('a#b?c%d.md', false), 'a%23b%3Fc%25d.md');
    assert.equal(encodePathSegment('back\\slash', false), 'back%5Cslash');
    assert.equal(encodePathSegment(`no${String.fromCharCode(0xa0)}break`, false), 'no%C2%A0break', 'a space that is not the ordinary one');
    assert.equal(encodePathSegment(`tab${String.fromCharCode(9)}bed`, false), 'tab%09bed');
  });

  it('keeps spaces and parentheses between angle brackets, which may not hold the brackets themselves', () => {
    assert.equal(encodePathSegment('set up (1).md', true), 'set up (1).md');
    assert.equal(encodePathSegment('a<b>.md', true), 'a%3Cb%3E.md');
    assert.equal(encodePathSegment('a#b?c%d.md', true), 'a%23b%3Fc%25d.md');
  });
});

describe('where nothing is suggested', () => {
  const inside = (marked: string, extra: Extension[] = []): boolean => {
    const at = marked.indexOf('|');
    return writtenLiterally(stateOf(marked.replace('|', ''), at, extra), at);
  };

  it('is a block of code, closed or not, and a block of HTML', () => {
    assert.equal(inside('```js\nco|de\n```\n\ntext'), true);
    assert.equal(inside('```js\ncode\n```\n\nte|xt'), false);
    assert.equal(inside('text\n\n```\ncode|'), true, 'a block that is not closed yet, at the end of the document');
    assert.equal(inside('<div>\nte|xt\n</div>\n\nafter'), true);
    assert.equal(inside('<div>\ntext\n</div>\n\naf|ter'), false);
  });

  it('is code in a line, but not its very edges', () => {
    assert.equal(inside('a `co|de` b'), true);
    assert.equal(inside('a |`code` b'), false);
    assert.equal(inside('a `code`| b'), false);
    assert.equal(inside('a <b|r> b'), true);
  });

  it('is the front matter', () => {
    assert.equal(inside('---\ntit|le: x\n---\n\nbody', [blockField]), true);
    assert.equal(inside('---\ntitle: x\n---\n\nbo|dy', [blockField]), false);
  });
});

describe('suggestions for the address of a link', () => {
  it('are the folders and files of the folder of the document, folders and documents first', async () => {
    const from = project();
    const asked = await ask(linkSource(from), 'See [x](|');
    assert.deepEqual(from.asked, ['paths:']);
    assert.equal(asked.result?.from, asked.at);
    assert.deepEqual(listed(asked.result), ['guide/', 'my notes/', 'other.md', 'sample.md', 'data (old).csv', 'pixel.png']);
    assert.deepEqual(
      asked.result?.options.map((option) => option.apply),
      ['guide/', 'my%20notes/', 'other.md', 'sample.md', 'data%20%28old%29.csv', 'pixel.png'],
    );
  });

  it('are kept while a name is typed, and asked for again when the folder changes', async () => {
    const { result } = await ask(linkSource(project()), 'See [x](gu|');
    assert.equal(result?.from, 8, 'what is typed of the name is what gets replaced');
    const valid = result?.validFor as RegExp;
    assert.equal(valid.test('guide'), true);
    assert.equal(valid.test('set-up_2.md'), true);
    for (const text of ['guide/', 'a b', 'a#', 'a?', 'a)']) assert.equal(valid.test(text), false, text);
  });

  it('go on inside a folder once it is chosen', async () => {
    const from = project();
    const asked = await ask(linkSource(from), 'See [x](|)');
    assert.equal(take(asked, 'my notes/'), 'See [x](my%20notes/|)');
    assert.equal(asked.result?.options.find((option) => option.label === 'my notes/')?.type, 'folder', 'what tells the editor to suggest again');
    assert.equal(asked.result?.options.find((option) => option.label === 'other.md')?.type, undefined);

    const inside = await ask(linkSource(from), 'See [x](my%20notes/id|)');
    assert.deepEqual(from.asked, ['paths:', 'paths:my%20notes/']);
    assert.equal(inside.result?.from, 19);
    assert.equal(take(inside, 'ideia nova.md'), 'See [x](my%20notes/ideia%20nova.md|)');
  });

  it('put pictures before the other files in an image', async () => {
    const { result } = await ask(linkSource(project()), '![a](|');
    assert.deepEqual(listed(result), ['guide/', 'my notes/', 'pixel.png', 'other.md', 'sample.md', 'data (old).csv']);
  });

  it('write a name as it is between angle brackets', async () => {
    const from = project();
    const asked = await ask(linkSource(from), '[x](<|>)');
    assert.equal(take(asked, 'my notes/'), '[x](<my notes/|>)');
    const inside = await ask(linkSource(from), '[x](<my notes/|>)');
    assert.deepEqual(from.asked, ['paths:', 'paths:my notes/']);
    assert.equal((inside.result?.validFor as RegExp).test('ideia nova'), true, 'a space is part of the name there');
    assert.equal(take(inside, 'ideia nova.md'), '[x](<my notes/ideia nova.md|>)');
  });

  it('are given in the definition of a link, and for the folder above', async () => {
    const from = project();
    assert.deepEqual(listed((await ask(linkSource(from), '[ref]: |')).result).slice(0, 2), ['guide/', 'my notes/']);
    assert.deepEqual(listed((await ask(linkSource(from), '[x](../|')).result), ['docs/', 'README.md']);
    assert.deepEqual(from.asked, ['paths:', 'paths:../']);
  });

  it('are the sections of the document itself after "#", read from the document', async () => {
    const from = project();
    const asked = await ask(linkSource(from), '# One\n\n## Two words\n\nSee [x](#|');
    assert.deepEqual(from.asked, [], 'nothing is asked of the project');
    assert.equal(asked.result?.from, asked.at);
    assert.deepEqual(listed(asked.result), ['one — One', 'two-words — Two words']);
    assert.equal(take(asked, 'two-words'), '# One\n\n## Two words\n\nSee [x](#two-words|');
  });

  it('are the sections of the file named before "#"', async () => {
    const from = project();
    const asked = await ask(linkSource(from), 'See [x](other.md#de|)');
    assert.deepEqual(from.asked, ['sections:other.md']);
    assert.equal(asked.result?.from, 17);
    assert.deepEqual(listed(asked.result), ['other — Other', 'details — Details'], 'a heading without text has no address');
    assert.equal(take(asked, 'details'), 'See [x](other.md#details|)');
    assert.equal((asked.result?.validFor as RegExp).test('details-2'), true);
    assert.equal((asked.result?.validFor as RegExp).test('a b'), false);
  });

  it('are none where there is no link, where the folder is empty and where nothing can be written', async () => {
    const from = project();
    assert.equal((await ask(linkSource(from), 'plain |text')).result, null);
    assert.equal((await ask(linkSource(from), 'a `[x](|` b')).result, null);
    assert.equal((await ask(linkSource(from), '```\n[x](|\n```')).result, null);
    assert.equal((await ask(linkSource(from), '[x](|', { extra: [EditorState.readOnly.of(true)] })).result, null);
    assert.deepEqual(from.asked, [], 'and the project is not asked');
    assert.equal((await ask(linkSource(from), '[x](empty/|')).result, null);
    assert.equal((await ask(linkSource(from), '[x](missing.md#|')).result, null);
    assert.equal((await ask(linkSource(from), 'No headings here [x](#|')).result, null);
  });
});

describe('the notes a footnote may refer to', () => {
  const notes = '\n\n[^a]: Note A\n\n[^Prazo]: Conforme a cláusula\nque trata disso\n\n[^1]: One\n\n[^a]: Again';

  it('are read from the whole document, the first of each label', () => {
    assert.deepEqual(writtenNotes(`Text[^1]${notes}`.split('\n')), [
      { label: 'a', text: 'Note A' },
      { label: 'prazo', text: 'Conforme a cláusula' },
      { label: '1', text: 'One' },
    ]);
    assert.deepEqual(writtenNotes('No notes, only a reference[^1].'.split('\n')), []);
  });

  it('leave the first number free for a new one, counting the references too', () => {
    assert.equal(freeNoteLabel('Nothing yet.'.split('\n')), '1');
    assert.equal(freeNoteLabel(`Text${notes}`.split('\n')), '2');
    assert.equal(freeNoteLabel('a[^1] b[^2] c[^4]\n\n[^1]: one'.split('\n')), '3', 'a reference without a note has its label taken');
  });

  it('are suggested after "[^", with how each begins, and a new one after them', async () => {
    const asked = await ask(footnoteSource(project()), `Text[^|${notes}`);
    assert.equal(asked.result?.from, asked.at);
    assert.deepEqual(listed(asked.result), ['a — Note A', 'prazo — Conforme a cláusula', '1 — One', '2 — New footnote']);
  });

  it('are narrowed down by what is typed: those that start with it first, and a new note with that label', async () => {
    const typed = await ask(footnoteSource(project()), `Text[^PR|${notes}`);
    assert.equal(typed.result?.from, 6);
    assert.deepEqual(listed(typed.result), ['prazo — Conforme a cláusula', 'pr — New footnote']);
    assert.deepEqual(typed.result?.getMatch?.(typed.result.options[0]!), [0, 2], 'what was typed is shown in the label');

    const existing = await ask(footnoteSource(project()), `Text[^a|${notes}`);
    assert.deepEqual(listed(existing.result), ['a — Note A', 'prazo — Conforme a cláusula'], 'a label that exists is not offered as new');
    assert.deepEqual(listed((await ask(footnoteSource(project()), 'Text[^|')).result), ['1 — New footnote']);
  });

  it('close the reference, over the bracket that closed itself', async () => {
    assert.equal(take(await ask(footnoteSource(project()), `Text[^pr|] more${notes}`), 'prazo'), `Text[^prazo]| more${notes}`);
    assert.equal(take(await ask(footnoteSource(project()), `Text[^pr| more${notes}`), 'prazo'), `Text[^prazo]| more${notes}`);
  });

  it('start a new note at the end of the document, where the cursor goes', async () => {
    assert.equal(take(await ask(footnoteSource(project()), 'Text[^|] more\n\n[^1]: One'), '2'), 'Text[^2] more\n\n[^1]: One\n\n[^2]: |');
    assert.equal(take(await ask(footnoteSource(project()), 'Text[^novo|] more'), 'novo'), 'Text[^novo] more\n\n[^novo]: |');
    assert.equal(take(await ask(footnoteSource(project()), 'Text[^x|'), 'x'), 'Text[^x]\n\n[^x]: |');
  });

  it('are not suggested for an escaped bracket, in code, or where nothing can be written', async () => {
    assert.equal((await ask(footnoteSource(project()), `Text\\[^|${notes}`)).result, null);
    assert.equal((await ask(footnoteSource(project()), `a \`[^|\` b${notes}`)).result, null);
    assert.equal((await ask(footnoteSource(project()), `Text[^a]|${notes}`)).result, null, 'the reference is closed');
    assert.equal((await ask(footnoteSource(project()), `Text[^|${notes}`, { extra: [EditorState.readOnly.of(true)] })).result, null);
  });
});

describe('the labels a link may take its address from', () => {
  const definitions = '\n\n[Guide]: guide/setup.md "The guide"\n[the  Site]: <https://example.com/a b>\n\n[^1]: a note\n\n[guide]: other.md\n[late]:\n  late.md\n';
  const all = ['Guide — guide/setup.md', 'the Site — <https://example.com/a b>', 'late — late.md'];

  it('are read from the whole document as they are written, the first of each', () => {
    assert.deepEqual(writtenDefinitions(`Text${definitions}`.split('\n')), [
      { label: 'Guide', address: 'guide/setup.md' },
      { label: 'the Site', address: '<https://example.com/a b>' },
      { label: 'late', address: 'late.md' },
    ]);
    assert.deepEqual(writtenDefinitions('```\n[a]: in-code.md\n```\nNo definitions here.'.split('\n')), []);
  });

  it('are suggested after "][", in a link and in an image, each with its address', async () => {
    const asked = await ask(referenceSource(), `See [the guide][|${definitions}`);
    assert.equal(asked.result?.from, asked.at);
    assert.deepEqual(listed(asked.result), all);
    assert.deepEqual(listed((await ask(referenceSource(), `![a picture][|${definitions}`)).result), all);
    assert.deepEqual(listed((await ask(referenceSource(), `[a [nested] text][|${definitions}`)).result), all);
  });

  it('are narrowed down by what is typed, whatever its case: those that start with it first', async () => {
    const typed = await ask(referenceSource(), `See [it][T|${definitions}`);
    assert.equal(typed.result?.from, typed.at - 1);
    assert.deepEqual(listed(typed.result), ['the Site — <https://example.com/a b>', 'late — late.md']);
    assert.deepEqual(typed.result?.getMatch?.(typed.result.options[0]!), [0, 1], 'what was typed is shown in the label');
    assert.deepEqual(listed((await ask(referenceSource(), `See [it][the   s|${definitions}`)).result), ['the Site — <https://example.com/a b>'], 'whatever the white space');
    assert.equal((await ask(referenceSource(), `See [it][zzz|${definitions}`)).result, null);
  });

  it('close the link, over the bracket that closed itself', async () => {
    assert.equal(take(await ask(referenceSource(), `See [it][gu|] more${definitions}`), 'Guide'), `See [it][Guide]| more${definitions}`);
    assert.equal(take(await ask(referenceSource(), `See [it][| more${definitions}`), 'the Site'), `See [it][the Site]| more${definitions}`);
  });

  it('are not suggested where no link is being written', async () => {
    assert.equal((await ask(referenceSource(), `no link ][|${definitions}`)).result, null, 'nothing opens the text of a link');
    assert.equal((await ask(referenceSource(), `See [it\\][|${definitions}`)).result, null, 'an escaped bracket');
    assert.equal((await ask(referenceSource(), `See[^1][|${definitions}`)).result, null, 'after a footnote');
    assert.equal((await ask(referenceSource(), `See [it][^|${definitions}`)).result, null, 'the label of a footnote');
    assert.equal((await ask(referenceSource(), `a \`[it][|\` b${definitions}`)).result, null, 'in code');
    assert.equal((await ask(referenceSource(), `See [it][gu]|${definitions}`)).result, null, 'the label is closed');
    assert.equal((await ask(referenceSource(), 'See [it][|')).result, null, 'a document without definitions');
    assert.equal((await ask(referenceSource(), `See [it][|${definitions}`, { extra: [EditorState.readOnly.of(true)] })).result, null);
  });
});

describe('the language of a block of code', () => {
  const source = (math = true): CompletionSource => languageSource(project(), math);
  const suggested = async (marked: string, explicit = false, math = true): Promise<string[]> => listed((await ask(source(math), marked, { explicit })).result);

  it('is suggested once a letter is typed after the fence that opens the block', async () => {
    const asked = await ask(source(), 'Text\n\n```pyt|\n');
    assert.equal(asked.result?.from, asked.at - 3);
    assert.deepEqual(listed(asked.result), ['python — Python']);
    assert.deepEqual(asked.result?.getMatch?.(asked.result.options[0]!), [0, 3], 'what was typed is shown in the name');
    assert.equal(take(asked, 'python'), 'Text\n\n```python|\n');
    assert.deepEqual(await suggested('~~~ Type|'), ['typescript — TypeScript'], 'after tildes, after a space, in any case');
    assert.equal(take(await ask(source(), '~~~ Type|'), 'typescript'), '~~~ typescript|');
  });

  it('is the name the language is most often given, or the one being typed', async () => {
    assert.deepEqual(await suggested('```cp|'), ['cpp — C++']);
    assert.deepEqual(await suggested('```c+|'), ['c++ — C++']);
    assert.deepEqual(await suggested('```csh|'), ['csharp — C#']);
    assert.deepEqual(await suggested('```she|'), ['shell — Shell']);
    assert.deepEqual(await suggested('```ba|'), ['bash — Shell']);
  });

  it('puts first what a block is drawn as: a diagram and, where formulas are read, a formula', async () => {
    const withM = await suggested('```m|');
    assert.deepEqual(withM.slice(0, 2), ['mermaid — Mermaid', 'math — Formula']);
    assert.ok(withM.includes('markdown — Markdown'));
    assert.equal((await suggested('```m|', false, false)).includes('math — Formula'), false);
    assert.deepEqual(await suggested('```pu|'), ['puml — PlantUML', 'pug — Pug', 'puppet — Puppet']);
    // The languages after it come in the order of the names shown, whichever name of a language that is.
    assert.deepEqual((await suggested('```p|')).slice(0, 4), ['plantuml — PlantUML', 'pascal — Pascal', 'patch — diff', 'perl — Perl']);
    const afterM = withM.slice(2).map((entry) => entry.split(' — ')[0]!);
    assert.deepEqual(afterM, [...afterM].sort());
    assert.ok(afterM.includes('mjs') && afterM.includes('markdown'), 'a short name among the others');
  });

  it('goes away when what is typed is already a name, so that Enter breaks the line', async () => {
    for (const name of ['js', 'python', 'mermaid', 'puml', 'C++', 'py', 'rs', 'md', 'docker']) assert.equal((await ask(source(), `\`\`\`${name}|`)).result, null, name);
    assert.equal((await ask(source(), '```|')).result, null, 'and does not come up before a letter is typed');
    assert.equal((await ask(source(), '```zzz|')).result, null, 'nor for what no name starts with');
  });

  it('comes up when asked for: with everything, or with the names that start with what is typed', async () => {
    const all = await suggested('```|', true);
    assert.deepEqual(all.slice(0, 3), ['mermaid — Mermaid', 'plantuml — PlantUML', 'math — Formula']);
    assert.ok(all.length > 100, 'the languages code is highlighted in');
    const names = all.slice(3).map((entry) => entry.split(' — ')[0]!);
    assert.deepEqual(names, [...names].sort(), 'in the order of their names');
    assert.equal(new Set(names).size, names.length, 'each name once');
    assert.ok(names.every((name) => /^[^\s`]+$/.test(name)), 'each one a word that can follow a fence');
    assert.deepEqual(await suggested('```js|', true), ['js — JavaScript', 'json — JSON', 'jsonld — JSON-LD', 'jsx — JSX']);
  });

  it('knows the short names a block is also given, each one for a language code is highlighted in', async () => {
    assert.ok(ALSO_NAMED.size > 30);
    for (const [short, known] of ALSO_NAMED) {
      const language = codeLanguageNamed(short);
      assert.ok(language, short);
      assert.equal(language, codeLanguageNamed(known), `${short} is ${known}`);
      assert.ok(language.alias.includes(known), `${known} is a name of the list`);
    }
    // What the list has is read as before: a name, another name, and a name that holds one.
    assert.equal(codeLanguageNamed('JS')?.name, 'JavaScript');
    assert.equal(codeLanguageNamed('jsonc')?.name, 'JSON');
    assert.equal(codeLanguageNamed('latex')?.name, 'LaTeX');
    for (const plain of ['text', 'Text', 'plaintext']) assert.equal(codeLanguageNamed(plain), null, `${plain} is no language, though it holds "tex"`);
    assert.equal(codeLanguageNamed('constructor'), null, 'nor is a name every object has');
    assert.equal(codeLanguageNamed(''), null);
    // Typed, a short name is not replaced; asked for, the language is named in full.
    assert.deepEqual(await suggested('```py|', true), ['python — Python']);
    assert.deepEqual(await suggested('```gol|'), ['golang — Go']);
  });

  it('is suggested in a block inside an item of a list or a quote', async () => {
    assert.deepEqual(await suggested('- item\n\n  ```pyt|'), ['python — Python']);
    assert.deepEqual(await suggested('> ```pyt|'), ['python — Python']);
  });

  it('is not suggested on any other line, nor past the first word', async () => {
    assert.equal((await ask(source(), '```js\ncon|\n```')).result, null, 'a line of the code');
    assert.equal((await ask(source(), '```js\ncode\n```pyt|')).result, null, 'a line of the code that starts like a fence');
    assert.equal((await ask(source(), '```js ti|')).result, null, 'what follows the language');
    assert.equal((await ask(source(), '```j|s')).result, null, 'the middle of the word');
    assert.equal((await ask(source(), 'Text ```j|')).result, null, 'code in a line of text');
    assert.equal((await ask(source(), '    ```j|')).result, null, 'four spaces in: code written by its indentation');
    assert.equal((await ask(source(), '```pyt|', { extra: [EditorState.readOnly.of(true)] })).result, null);
  });
});

describe('a footnote started by a command', () => {
  /** Runs the command on `marked` ("|" is the cursor, or the two ends of the selection) and marks where the cursor ends up. */
  const start = (marked: string, label?: string): string => {
    const first = marked.indexOf('|');
    const second = marked.indexOf('|', first + 1);
    const view = new FakeView(stateOf(marked.replace(/\|/g, ''), second < 0 ? first : [first, second - 1]));
    assert.equal(insertFootnote(view.asView, label), true);
    const { head } = view.state.selection.main;
    return `${view.text.slice(0, head)}|${view.text.slice(head)}`;
  };

  it('writes the reference at the cursor and the note at the end, with an empty line before it', () => {
    assert.equal(start('Some text|.'), 'Some text[^1].\n\n[^1]: |');
    assert.equal(start('Some text|.\n'), 'Some text[^1].\n\n[^1]: |');
    assert.equal(start('Some text|.\n\n'), 'Some text[^1].\n\n[^1]: |');
    assert.equal(start('Some |text.\n\nMore.'), 'Some [^1]text.\n\nMore.\n\n[^1]: |');
  });

  it('keeps the note apart from a reference written at the very end', () => {
    assert.equal(start('Some text|'), 'Some text[^1]\n\n[^1]: |');
    assert.equal(start('Some text\n\n|'), 'Some text\n\n[^1]\n\n[^1]: |');
    assert.equal(start('|'), '[^1]\n\n[^1]: |');
  });

  it('takes the first number that is free, or the label it is given', () => {
    assert.equal(start('A[^1] b|\n\n[^1]: one\n[^3]: three'), 'A[^1] b[^2]\n\n[^1]: one\n[^3]: three\n\n[^2]: |');
    assert.equal(start('Text|', 'fonte'), 'Text[^fonte]\n\n[^fonte]: |');
  });

  it('goes after what is selected, and changes nothing in a document that cannot be changed', () => {
    assert.equal(start('a |word| b'), 'a word[^1] b\n\n[^1]: |');
    const view = new FakeView(stateOf('Text', 4, [EditorState.readOnly.of(true)]));
    assert.equal(insertFootnote(view.asView), false);
    assert.equal(view.text, 'Text');
  });
});

describe('what "/" offers to insert', () => {
  const portuguese = JSON.parse(readFileSync(join(process.cwd(), 'l10n', 'bundle.l10n.pt-br.json'), 'utf8')) as Record<string, string>;
  /** The project with the texts in Portuguese, as VS Code in that language gets them. */
  const inPortuguese = (): Project => new Project({}, {}, (key) => portuguese[WEBVIEW_STRINGS[key] ?? '']);
  const labels = (result: CompletionResult | null): string[] => (result?.options ?? []).map((option) => option.label);

  it('is everything, with the Markdown each one writes, when "/" starts the line', async () => {
    const asked = await ask(slashSource(project(), true), 'Text\n\n/|');
    assert.equal(asked.result?.from, asked.at - 1, 'the "/" goes away with what is chosen');
    assert.deepEqual(listed(asked.result), [
      'Heading 1 — #',
      'Heading 2 — ##',
      'Heading 3 — ###',
      'Bullet list — -',
      'Numbered list — 1.',
      'Task list — - [ ]',
      'Block quote — >',
      'Code block — ```',
      'Table — | |',
      'Diagram… — ```mermaid',
      'Formula — $$',
      'Alert: Note — > [!NOTE]',
      'Alert: Tip — > [!TIP]',
      'Alert: Important — > [!IMPORTANT]',
      'Alert: Warning — > [!WARNING]',
      'Alert: Caution — > [!CAUTION]',
      'Footnote — [^1]',
      'Link to document… — [ ]( )',
      'Horizontal rule — ---',
      'Table of contents — <!-- toc -->',
      'Front matter — ---',
    ]);
  });

  it('has a formula in it only where formulas are read', async () => {
    assert.deepEqual(labels((await ask(slashSource(project(), true), '/form|')).result), ['Formula']);
    assert.deepEqual(labels((await ask(slashSource(project(), true), '/math|')).result), ['Formula'], 'also by the names its language goes by');
    assert.deepEqual(labels((await ask(slashSource(project(), true), '/latex|')).result), ['Formula']);
    assert.deepEqual(labels((await ask(slashSource(inPortuguese(), true), '/fór|')).result), ['Fórmula']);
    assert.equal((await ask(slashSource(project(), true, false), '/form|')).result, null);
    assert.equal(labels((await ask(slashSource(project(), true, false), '/|')).result).length, 20);
  });

  it('is narrowed down by the start of any word of the name', async () => {
    assert.deepEqual(labels((await ask(slashSource(project(), true), '/tab|')).result), ['Table', 'Table of contents']);
    assert.deepEqual(labels((await ask(slashSource(project(), true), '/toc|')).result), ['Table of contents'], 'and by the short name of the table of contents');
    assert.deepEqual(labels((await ask(slashSource(project(), true), '/cont|')).result), ['Table of contents']);
    assert.deepEqual(labels((await ask(slashSource(project(), true), '/LIST|')).result), ['Bullet list', 'Numbered list', 'Task list']);
    assert.deepEqual(labels((await ask(slashSource(project(), true), '/h2|')).result), ['Heading 2']);
    assert.deepEqual(labels((await ask(slashSource(project(), true), '/note|')).result), ['Alert: Note']);
    assert.equal((await ask(slashSource(project(), true), '/able|')).result, null, 'the middle of a word does not count');
    assert.equal((await ask(slashSource(project(), true), '/xyz|')).result, null);
  });

  it('is found in the language of VS Code, with or without accents, and in English', async () => {
    assert.deepEqual(labels((await ask(slashSource(inPortuguese(), true), '/tab|')).result), ['Tabela', 'Sumário'], 'the second by its English name');
    assert.deepEqual(labels((await ask(slashSource(inPortuguese(), true), '/tabe|')).result), ['Tabela']);
    assert.deepEqual(labels((await ask(slashSource(inPortuguese(), true), '/sumario|')).result), ['Sumário']);
    assert.deepEqual(labels((await ask(slashSource(inPortuguese(), true), '/toc|')).result), ['Sumário']);
    assert.deepEqual(labels((await ask(slashSource(inPortuguese(), true), '/cod|')).result), ['Bloco de código']);
    assert.deepEqual(labels((await ask(slashSource(inPortuguese(), true), '/código|')).result), ['Bloco de código']);
    assert.deepEqual(labels((await ask(slashSource(inPortuguese(), true), '/nota|')).result), ['Alerta: Nota', 'Nota de rodapé']);
    assert.deepEqual(labels((await ask(slashSource(inPortuguese(), true), '/quote|')).result), ['Citação']);
    assert.deepEqual(labels((await ask(slashSource(inPortuguese(), true), '/tít|')).result), ['Título 1', 'Título 2', 'Título 3']);
  });

  it('shows what was typed in the name', async () => {
    const english = await ask(slashSource(project(), true), '/tab|');
    assert.deepEqual(english.result?.getMatch?.(english.result.options[0]!), [0, 3]);
    const translated = await ask(slashSource(inPortuguese(), true), '/cod|');
    assert.deepEqual(translated.result?.getMatch?.(translated.result.options[0]!), [9, 12]);
    const byEnglishName = await ask(slashSource(inPortuguese(), true), '/quote|');
    assert.deepEqual(byEnglishName.result?.getMatch?.(byEnglishName.result.options[0]!), [], 'nothing to show when the name was found by its English word');
  });

  it('comes up only when "/" is the first thing on the line and the cursor is at its end', async () => {
    for (const marked of ['a /|', 'a - /|', 'text > /|', '-/|', '    /|', '/tab| x', '/ta|b', 'e/ou|', '//|', '/a b|', '- /a b|']) {
      assert.equal((await ask(slashSource(project(), true), marked)).result, null, marked);
    }
    assert.equal(labels((await ask(slashSource(project(), true), '   /|')).result).length, 21, 'three spaces in is still the start of the line');
    assert.equal(labels((await ask(slashSource(project(), true), 'A paragraph\n/|')).result).length, 21, 'on a new line of a paragraph too');
  });

  it('comes up after the marks of a quote and after the marker of a list item, with what fits there', async () => {
    const at = async (marked: string, explicit = false): Promise<string[]> => labels((await ask(slashSource(project(), true), marked, { explicit })).result);
    // After a marker: what can start on its line. A table, a diagram and a formula are written on lines of their own.
    const inItem = ['Block quote', 'Code block', 'Alert: Note', 'Alert: Tip', 'Alert: Important', 'Alert: Warning', 'Alert: Caution', 'Footnote', 'Link to document…'];
    for (const marked of ['- /|', '1. /|', '* /|', '  - /|', '> - /|', '- item\n  - /|']) assert.deepEqual(await at(marked), inItem, marked);
    assert.deepEqual(await at('- |', true), inItem, 'asked for on the line of a marker');
    // After the box of a task: what goes in its text.
    assert.deepEqual(await at('- [ ] /|'), ['Footnote', 'Link to document…']);
    assert.deepEqual(await at('> 1. [x] /|'), ['Footnote', 'Link to document…']);
    // In a quote: everything but what belongs to the document as a whole.
    const inQuote = await at('> /|');
    assert.equal(inQuote.length, 19);
    assert.deepEqual(inQuote.slice(0, 4), ['Heading 1', 'Heading 2', 'Heading 3', 'Bullet list']);
    assert.equal(inQuote.includes('Table of contents') || inQuote.includes('Front matter'), false);
    assert.deepEqual(await at('>/|'), inQuote, 'the mark of a quote needs no space after it');
    // An alert is its mark on the first line of a quote: further down it is not offered.
    assert.ok(inQuote.includes('Alert: Note'));
    const below = await at('> text\n> /|');
    assert.equal(below.length, 14);
    assert.equal(below.some((label) => label.startsWith('Alert')), false);
    assert.ok((await at('> text\n> > /|')).includes('Alert: Note'), 'the first line of a quote inside the quote');
    assert.ok((await at('- > /|')).includes('Alert: Note'), 'a quote that starts on the line of a marker');
    // Four columns in, in a nested item, the line is not code: everything is offered, as at the start of a line.
    assert.equal((await at('- item\n  - nested\n\n    /|')).length, 21);
    // Typing narrows the list down as anywhere else, and only what was typed is taken away.
    assert.deepEqual(await at('> - /co|'), ['Code block']);
    assert.deepEqual(await at('> /tab|'), ['Table'], 'what does not fit is not found either');
    assert.equal((await ask(slashSource(project(), true), '- /h1|')).result, null);
    assert.equal((await ask(slashSource(project(), true), '- /tab|')).result, null);
    assert.equal(take(await ask(slashSource(project(), true), '- item\n- /quo|'), 'Block quote'), '- item\n- |');
    assert.equal(take(await ask(slashSource(project(), true), '> /h2|'), 'Heading 2'), '> |');
  });

  it('does not come up in code, in the front matter or where nothing can be written', async () => {
    assert.equal((await ask(slashSource(project(), true), '```\n/|\n```')).result, null);
    assert.equal((await ask(slashSource(project(), true), '---\n/|\n---\n\nbody', { extra: [blockField] })).result, null);
    assert.equal((await ask(slashSource(project(), true), '/|', { extra: [EditorState.readOnly.of(true)] })).result, null);
  });

  it('comes up without "/" when asked for on an empty line, also with the setting off', async () => {
    const asked = await ask(slashSource(project(), false), 'Text\n\n|', { explicit: true });
    assert.equal(labels(asked.result).length, 21);
    assert.equal(asked.result?.from, asked.at);
    assert.equal((await ask(slashSource(project(), false), 'Text\n\n|')).result, null, 'not by itself');
    assert.equal((await ask(slashSource(project(), false), 'Te|xt', { explicit: true })).result, null, 'not in the middle of a text');
    assert.equal((await ask(slashSource(project(), false), '/|')).result, null, 'the setting turns "/" off');
    assert.equal((await ask(slashSource(project(), false), '/|', { explicit: true })).result, null);
  });

  it('asked for without "/", is narrowed down by a word that is alone on its line', async () => {
    const asked = await ask(slashSource(project(), false), 'Text\n\n  tab|', { explicit: true });
    assert.deepEqual(labels(asked.result), ['Table', 'Table of contents']);
    assert.equal(asked.result?.from, asked.at - 3, 'the word is what the entry takes the place of');
    assert.deepEqual(asked.result?.getMatch?.(asked.result.options[0]!), [0, 3]);
    assert.equal(take(asked, 'Table'), 'Text\n\n  |');
    assert.deepEqual(labels((await ask(slashSource(inPortuguese(), false), 'citacao|', { explicit: true })).result), ['Citação']);
    assert.equal((await ask(slashSource(project(), true), 'tab|')).result, null, 'not by itself: a word is only a word');
    assert.equal((await ask(slashSource(project(), true), 'a tab|', { explicit: true })).result, null, 'not after another word');
    assert.equal((await ask(slashSource(project(), true), 'xyz|', { explicit: true })).result, null, 'nor when no entry has such a word');
    assert.deepEqual(labels((await ask(slashSource(project(), true), '/tab|', { explicit: true })).result), ['Table', 'Table of contents'], 'after "/", asked for or not');
  });

  it('takes away what was typed and hands over what was chosen', async () => {
    const from = project();
    assert.equal(take(await ask(slashSource(from, true), 'Text\n\n/tab|\n\nMore'), 'Table'), 'Text\n\n|\n\nMore');
    assert.equal(take(await ask(slashSource(from, true), '/warn|'), 'Alert: Warning'), '|');
    assert.equal(take(await ask(slashSource(from, true), '  /h3|'), 'Heading 3'), '  |');
    assert.equal(take(await ask(slashSource(from, true), '/foot|'), 'Footnote'), '|');
    assert.deepEqual(from.inserted, [
      { kind: 'command', command: 'insertTable' },
      { kind: 'alert', alert: 'warning' },
      { kind: 'heading', level: 3 },
      { kind: 'footnote' },
    ]);
  });
});

describe('the keys of the list of suggestions', () => {
  const keys = (acceptOnEnter: boolean): string[] => {
    const settings = { onType: true, acceptOnEnter, paths: true, slash: true, math: true };
    const state = EditorState.create({ extensions: completionExtensions(settings, project()) });
    return state
      .facet(keymap)
      .flat()
      .map((binding) => binding.key ?? binding.mac ?? '');
  };

  it('accept with Tab always, and with Enter unless the setting of VS Code says otherwise', () => {
    assert.ok(keys(true).includes('Tab'));
    assert.ok(keys(true).includes('Enter'));
    assert.ok(keys(false).includes('Tab'));
    assert.equal(keys(false).includes('Enter'), false);
  });

  it('ask for the list, move in it and close it', () => {
    for (const key of ['Ctrl-Space', 'Alt-Escape', 'Escape', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp']) {
      assert.ok(keys(true).includes(key), key);
    }
  });
});
