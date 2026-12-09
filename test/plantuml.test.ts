import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { PLANTUML_EXTRA_FILES, plantUmlError, plantUmlFailure, plantUmlPicture, plantUmlSource } from '../src/webview/plantuml';

const HEAD = '<svg xmlns="http://www.w3.org/2000/svg" version="1.1" viewBox="0 0 413 134" width="413" height="134"><defs/><g>';
const TAIL = '</g></svg>';
const line = (text: string, extra = ''): string =>
  `<text x="5" y="17" font-size="14" fill="#33FF02" xml:space="preserve" style="white-space: pre" font-weight="bold"${extra} font-family="sans-serif">${text}</text>`;

/** The picture the engine draws for a mistake, as it writes it (captured from the engine, shortened). */
const mistake = (at: number, code: string[], message: string): string =>
  HEAD +
  line('PlantUML version $version$ / $git.commit.id$ [Unknown compile time]', ' font-style="italic"') +
  line(`[From textarea (line ${at}) ]`) +
  line(' ') +
  code.map((text, index) => line(text, index === code.length - 1 ? ' text-decoration="wavy underline"' : '')).join('') +
  line(` ${message}`) +
  TAIL;

/** A real drawing: the texts are the names of the participants. */
const DRAWING =
  '<svg xmlns="http://www.w3.org/2000/svg" version="1.1" viewBox="0 0 67 104" width="67" height="104"><defs/><g>' +
  '<text x="12" y="25" font-size="14" fill="#000000" xml:space="preserve" style="white-space: pre" font-family="sans-serif">A</text>' +
  '<text x="45.34" y="25" font-size="14" fill="#000000" xml:space="preserve" style="white-space: pre" font-family="sans-serif">B</text>' +
  '<?plantuml-src SrJGjLDm0W00?></g></svg>';

describe('the code handed to the PlantUML engine', () => {
  it('is passed line by line, as written, when it says what kind of diagram it is', () => {
    assert.deepEqual(plantUmlSource('@startuml\nA -> B\n@enduml'), { lines: ['@startuml', 'A -> B', '@enduml'], added: 0 });
    assert.deepEqual(plantUmlSource('@startmindmap\n* a\n@endmindmap'), { lines: ['@startmindmap', '* a', '@endmindmap'], added: 0 });
    assert.equal(plantUmlSource("' a comment first\n  @startgantt\n@endgantt").added, 0);
    assert.equal(plantUmlSource('@STARTUML\n@ENDUML').added, 0);
  });

  it('gets the opening and closing lines when the block leaves them out', () => {
    assert.deepEqual(plantUmlSource('A -> B\nB -> A'), { lines: ['@startuml', 'A -> B', 'B -> A', '@enduml'], added: 1 });
    assert.deepEqual(plantUmlSource('note: write to me @startup'), { lines: ['@startuml', 'note: write to me @startup', '@enduml'], added: 1 });
  });

  it('reads the line endings of any system', () => {
    assert.deepEqual(plantUmlSource('A -> B\r\nB -> A\rC -> A').lines, ['@startuml', 'A -> B', 'B -> A', 'C -> A', '@enduml']);
  });
});

describe('what the PlantUML engine answers', () => {
  it('takes a drawing for a drawing', () => {
    assert.equal(plantUmlError(DRAWING), null);
    assert.equal(plantUmlError('<svg xmlns="http://www.w3.org/2000/svg"></svg>'), null);
  });

  it('reads the mistake and its line out of the picture the engine draws for it', () => {
    const picture = mistake(3, ['@startuml', 'Alice -&gt; Bob: a &lt; b &amp; c', 'this is wrong'], 'Syntax Error? (Assumed diagram type: sequence)');
    assert.equal(plantUmlError(picture), 'Line 3: Syntax Error? (Assumed diagram type: sequence)');
    assert.equal(plantUmlError(mistake(2, ['@startuml', '!include other.puml'], 'cannot include other.puml')), 'Line 2: cannot include other.puml');
  });

  it('counts the lines of the block, not the ones that were added before it', () => {
    const picture = mistake(3, ['@startuml', 'A -&gt; B', 'this is wrong'], 'Syntax Error?');
    assert.equal(plantUmlError(picture, 1), 'Line 2: Syntax Error?');
    assert.equal(plantUmlError(mistake(1, ['@startuml'], 'Empty description'), 1), 'Empty description', 'a mistake in an added line names no line');
  });

  it('decodes what the picture escapes', () => {
    assert.equal(plantUmlError(mistake(2, ['@startuml', 'x'], 'Cannot find &lt;a&gt; &amp; &#34;b&#34; &#x27;c&#x27;')), 'Line 2: Cannot find <a> & "b" \'c\'');
  });

  it('is not misled by a diagram that merely shows such a text', () => {
    const drawing = DRAWING.replace('>B</text>', '>B</text>' + line('[From textarea (line 3) ]'));
    assert.equal(plantUmlError(drawing), null);
  });

  it('reports a crash of the engine in plain words', () => {
    const crash = HEAD + line('PlantUML $version$ has crashed.') + line('dot/GraphViz has crashed') + TAIL;
    assert.equal(plantUmlError(crash), 'PlantUML could not draw this diagram.');
  });

  it('drops the name of the internal error class from a failure', () => {
    assert.equal(plantUmlFailure('java.lang.RuntimeException: Unsupported diagram type'), 'Unsupported diagram type');
    assert.equal(plantUmlFailure('net.sourceforge.plantuml.SomeError: went wrong'), 'went wrong');
    assert.equal(plantUmlFailure('Failed to load themes.js'), 'Failed to load themes.js');
    assert.equal(plantUmlFailure('java.lang.RuntimeException: '), 'java.lang.RuntimeException:');
  });
});

describe('a PlantUML drawing as a picture', () => {
  it('becomes the address of an image, with the size the engine gave it', () => {
    const picture = plantUmlPicture(DRAWING);
    assert.ok(picture);
    assert.deepEqual([picture.width, picture.height], [67, 104]);
    assert.ok(picture.url.startsWith('data:image/svg+xml;charset=utf-8,'));
    assert.equal(decodeURIComponent(picture.url.slice(picture.url.indexOf(',') + 1)), DRAWING);
    assert.doesNotMatch(picture.url, /[<>"#\s]/, 'nothing that would end the address early');
  });

  it('accepts a drawing without a size, and one that starts with an XML declaration', () => {
    assert.deepEqual(
      [plantUmlPicture('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"></svg>')?.width, plantUmlPicture('<svg xmlns="http://www.w3.org/2000/svg" width="12.5px" height="8"></svg>')?.width],
      [0, 12.5],
    );
    assert.ok(plantUmlPicture('<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg"></svg>'));
  });

  it('refuses what is not an SVG drawing', () => {
    for (const text of ['', 'Syntax error', '<html><svg xmlns="http://www.w3.org/2000/svg"></svg></html>', '<svg></svg>', '<p>text</p><svg xmlns="http://www.w3.org/2000/svg"></svg>']) {
      assert.equal(plantUmlPicture(text), null, text);
    }
  });
});

describe('the files of the PlantUML engine', () => {
  it('are the ones the build copies into the package', () => {
    const build = fs.readFileSync(path.join(process.cwd(), 'scripts', 'build.mjs'), 'utf8');
    const copied = /const PLANTUML_FILES = \[([^\]]*)\]/.exec(build)?.[1];
    assert.ok(copied, 'the list of copied files is in scripts/build.mjs');
    const files = [...copied.matchAll(/'([^']+)'/g)].map((match) => match[1]);
    assert.deepEqual(files, ['plantuml.js', ...PLANTUML_EXTRA_FILES]);
    assert.ok(!files.some((file) => /viz|wasm/i.test(file)), 'nothing that needs WebAssembly is shipped');
  });
});
