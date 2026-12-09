import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MARKDOWN_PATTERNS, opensIn, withEditor, withoutEditor } from '../src/host/associations';

const VISUAL = 'markdownVisual.editor';
const all = Object.fromEntries(MARKDOWN_PATTERNS.map((pattern) => [pattern, VISUAL]));

describe('the editor Markdown files open in', () => {
  it('becomes the visual editor for every kind of Markdown file name', () => {
    assert.deepEqual(withEditor(undefined, VISUAL), all);
    assert.deepEqual(withEditor({}, VISUAL), all);
    assert.equal(opensIn(withEditor(undefined, VISUAL), VISUAL), true);
    assert.deepEqual(Object.keys(withEditor(undefined, VISUAL)), ['*.md', '*.markdown', '*.mdown', '*.mkd', '*.mkdn', '*.mdwn']);
  });

  it('leaves what the user chose for other files as it is', () => {
    const before = { '*.csv': 'gc-excelviewer-csv-editor', '*.md': 'default', 'docs/**/*.md': 'vscode.markdown.preview.editor', '*.png': 'imagePreview.previewEditor' };
    const after = withEditor(before, VISUAL);
    assert.deepEqual(after, { ...before, ...all });
    assert.deepEqual(Object.keys(after).slice(0, 4), ['*.csv', '*.md', 'docs/**/*.md', '*.png'], 'in the order they were in');
    assert.deepEqual(before['*.md'], 'default', 'what was given is not changed');
  });

  it('is the text editor again when the visual editor is taken out', () => {
    assert.equal(withoutEditor(all, VISUAL), undefined, 'nothing is left: the setting goes away');
    assert.equal(withoutEditor(undefined, VISUAL), undefined);
    assert.equal(withoutEditor({}, VISUAL), undefined);
    assert.deepEqual(withoutEditor({ '*.csv': 'other', ...all }, VISUAL), { '*.csv': 'other' });
    assert.equal(opensIn(withoutEditor({ '*.csv': 'other', ...all }, VISUAL), VISUAL), false);
  });

  it('takes out only what naming the visual editor put in', () => {
    const own = { '*.md': 'default', '*.markdown': VISUAL, 'notes/**/*.md': VISUAL, '*.mdx': VISUAL };
    // "*.md" was given to another editor, and the last two are patterns of the user's own.
    assert.deepEqual(withoutEditor(own, VISUAL), { '*.md': 'default', 'notes/**/*.md': VISUAL, '*.mdx': VISUAL });
    assert.deepEqual(withoutEditor(withEditor({ '*.csv': 'other' }, VISUAL), VISUAL), { '*.csv': 'other' }, 'putting in and taking out leaves things as they were');
  });

  it('is read from the pattern for ".md" files', () => {
    assert.equal(opensIn({ '*.md': VISUAL }, VISUAL), true);
    assert.equal(opensIn({ '*.md': 'default' }, VISUAL), false);
    assert.equal(opensIn({ '*.markdown': VISUAL }, VISUAL), false);
    assert.equal(opensIn({}, VISUAL), false);
  });

  it('survives a setting that is not what it should be', () => {
    for (const odd of [null, 'markdownVisual.editor', 7, true, ['*.md'], [['*.md', VISUAL]]]) {
      assert.deepEqual(withEditor(odd, VISUAL), all, JSON.stringify(odd));
      assert.equal(withoutEditor(odd, VISUAL), undefined, JSON.stringify(odd));
      assert.equal(opensIn(odd, VISUAL), false, JSON.stringify(odd));
    }
    // Entries that are not an editor are the user's to fix: they are kept.
    assert.deepEqual(withoutEditor({ '*.md': VISUAL, '*.txt': 5, '*.log': null }, VISUAL), { '*.txt': 5, '*.log': null });
    // A name that means something to the language is only a name here.
    const named = JSON.parse('{"__proto__": "x", "constructor": "y"}') as unknown;
    const kept = withEditor(named, VISUAL);
    assert.equal(Object.getPrototypeOf(kept), Object.prototype);
    assert.deepEqual(Object.keys(kept).slice(0, 2), ['__proto__', 'constructor']);
    assert.equal(opensIn(JSON.parse('{"__proto__": {"*.md": "markdownVisual.editor"}}'), VISUAL), false);
  });
});
