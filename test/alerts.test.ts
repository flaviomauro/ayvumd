import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { WEBVIEW_STRINGS } from '../src/shared/strings';
import { ALERT_KINDS, alertOf } from '../src/webview/livePreview/alerts';
import { preview } from './support/preview';

describe('the alert a block quote opens', () => {
  it('is told by a marker alone on the first line, in any case', () => {
    assert.deepEqual(alertOf('> [!NOTE]'), { kind: 'note', from: 2, to: 9 });
    assert.deepEqual(alertOf('>[!tip]  '), { kind: 'tip', from: 1, to: 7 });
    assert.deepEqual(alertOf('>   [!Caution]\t'), { kind: 'caution', from: 4, to: 14 });
    for (const kind of ALERT_KINDS) assert.equal(alertOf(`> [!${kind.toUpperCase()}]`)?.kind, kind);
  });

  it('is none when the line has anything else, or a marker of no known kind', () => {
    for (const line of ['> [!NOTE] text', '> text [!NOTE]', '> [!OTHER]', '> [NOTE]', '> !NOTE', '> text', '>', '[!NOTE]', '>     [!NOTE]']) {
      assert.equal(alertOf(line), null, line);
    }
  });

  it('has a title for each kind', () => {
    for (const kind of ALERT_KINDS) assert.ok(WEBVIEW_STRINGS[`alert.${kind}`], kind);
  });
});

describe('live preview: alerts', () => {
  const doc = '> [!WARNING]\n> Take **care**.\n\nAfter.';

  it('draws the quote in the colour of its kind, with a title in place of the marker', () => {
    const away = preview(doc, null);
    assert.equal(away.text, '{!warning}\nTake care.\n\nAfter.');
    assert.equal(away.lines[1], 'mv-alert mv-alert-warning mv-quote {--mv-quote:1}');
    assert.equal(away.lines[2], 'mv-alert mv-alert-warning mv-quote {--mv-quote:1}');
    assert.equal(away.lines[4], undefined);
  });

  it('shows the marker while the cursor is on its line, and only then', () => {
    const on = preview(doc, 4);
    assert.equal(on.text, '> [!WARNING]\nTake care.\n\nAfter.');
    assert.deepEqual(
      on.marks.filter((mark) => mark.class === 'mv-syntax').map((mark) => mark.text),
      ['>', '[!WARNING]'],
    );
    assert.equal(on.lines[1], 'mv-alert mv-alert-warning mv-quote {--mv-quote:1}', 'the line keeps its colour');
    assert.equal(preview(doc, 18).text, '{!warning}\n> Take care.\n\nAfter.', 'the cursor on another line of the alert');
    assert.equal(preview(doc, 4, true).text, '{!warning}\nTake care.\n\nAfter.', 'never in reading mode');
  });

  it('leaves an ordinary quote as it was, also when it mentions a marker further down', () => {
    assert.equal(preview('> text\n> [!NOTE]', null).lines[1], 'mv-quote {--mv-quote:1}');
    assert.equal(preview('> [!NOTE] with text\n> more', null).lines[1], 'mv-quote {--mv-quote:1}');
  });

  it('draws an alert that has only its marker', () => {
    const alone = preview('> [!TIP]\n\nAfter.', null);
    assert.equal(alone.text, '{!tip}\n\nAfter.');
    assert.equal(alone.lines[1], 'mv-alert mv-alert-tip mv-quote {--mv-quote:1}');
  });

  it('draws an alert inside another quote, and a quote inside an alert', () => {
    const inner = preview('> > [!NOTE]\n> > x', null);
    assert.equal(inner.text, '{!note}\nx');
    assert.equal(inner.lines[1], 'mv-alert mv-alert-note mv-quote {--mv-quote:2}');
    const outer = preview('> [!NOTE]\n> > quoted', null);
    assert.equal(outer.lines[2], 'mv-alert mv-alert-note mv-quote {--mv-quote:2}');
  });

  it('draws an alert inside a list item', () => {
    const listed = preview('- item\n\n  > [!IMPORTANT]\n  > text', null);
    assert.ok(listed.lines[3]?.includes('mv-alert-important'), listed.lines[3]);
    assert.ok(listed.text.includes('{!important}'), listed.text);
  });
});
