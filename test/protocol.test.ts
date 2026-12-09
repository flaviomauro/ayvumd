import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { stopwatch } from './support/clock';
import { fromBase64, toBase64 } from '../src/shared/base64';
import {
  EDITOR_COMMANDS,
  MAX_CHANGES_PER_EDIT,
  MAX_DROPPED,
  MAX_EDIT_TEXT_LENGTH,
  MAX_EXPORT_LENGTH,
  MAX_FILE_NAME_LENGTH,
  MAX_LINK_LENGTH,
  MAX_LOG_LENGTH,
  MAX_MIME_LENGTH,
  MAX_PASTED_BYTES,
  MAX_PASTED_FILES,
  MAX_PICTURE_PNG_LENGTH,
  MAX_PICTURE_SVG_LENGTH,
  MAX_READ_IMAGES,
  MAX_TITLE_LENGTH,
  parseWebviewMessage,
} from '../src/shared/protocol';

describe('messages accepted from the editor view', () => {
  it('accepts every well-formed message', () => {
    const messages = [
      { type: 'ready', probe: new Uint8Array(1) },
      { type: 'ready', probe: null },
      { type: 'loadFailed', attempt: 0 },
      { type: 'loadFailed', attempt: 2 },
      { type: 'resync' },
      { type: 'edit', id: 1, rev: 0, changes: [[0, 0, 0, 0, 'a']] },
      { type: 'edit', id: 7, rev: 12, changes: [[0, 0, 2, 5, ''], [3, 1, 3, 1, 'x\ny']] },
      { type: 'flushed', id: 3 },
      { type: 'history', action: 'undo' },
      { type: 'history', action: 'redo' },
      { type: 'openLink', href: 'https://example.com' },
      { type: 'mode', mode: 'edit' },
      { type: 'mode', mode: 'read' },
      { type: 'selected', words: 0 },
      { type: 'selected', words: 1234 },
      { type: 'scrolled', place: 0 },
      { type: 'scrolled', place: 122.4935 },
      { type: 'suggest', id: 1, what: 'paths', path: '' },
      { type: 'suggest', id: 2, what: 'sections', path: 'guide/set%20up.md' },
      { type: 'readImages', id: 1, addresses: ['img/a.png'] },
      { type: 'readImages', id: 2, addresses: ['img/a.png', '../b c.jpg', 'x'.repeat(MAX_LINK_LENGTH)] },
      { type: 'export', html: '<!DOCTYPE html>', pdf: false },
      { type: 'export', html: '<!DOCTYPE html>', pdf: true },
      { type: 'picture', index: 1, svg: '<svg></svg>', png: '' },
      { type: 'picture', index: 7, svg: '<svg></svg>', png: 'iVBORw0KGgo=' },
      { type: 'run', command: 'insertTable' },
      { type: 'run', command: 'insertDiagram' },
      { type: 'run', command: 'insertDocumentLink' },
      { type: 'log', level: 'error', message: 'm' },
      { type: 'log', level: 'warn', message: 'm' },
      { type: 'testReply', id: 1, ok: true, value: { any: 'thing' } },
    ];
    for (const message of messages) assert.deepEqual(parseWebviewMessage(message), message, JSON.stringify(message));
  });

  it('keeps only the known fields', () => {
    assert.deepEqual(parseWebviewMessage({ type: 'ready', extra: 1, __proto__: { polluted: true } }), { type: 'ready', probe: null });
    assert.deepEqual(parseWebviewMessage({ type: 'flushed', id: 2, text: 'ignored' }), { type: 'flushed', id: 2 });
    const edit = parseWebviewMessage({ type: 'edit', id: 1, rev: 1, changes: [[0, 0, 0, 0, 'a']], force: true });
    assert.deepEqual(edit, { type: 'edit', id: 1, rev: 1, changes: [[0, 0, 0, 0, 'a']] });
  });

  it('drops what is not a message', () => {
    for (const raw of [null, undefined, 0, 'ready', true, [], [{ type: 'ready' }], {}, { type: 'unknown' }, { type: 1 }, { Type: 'ready' }]) {
      assert.equal(parseWebviewMessage(raw), null, JSON.stringify(raw));
    }
  });

  it('drops an edit whose shape or numbers are wrong', () => {
    const edit = (over: Record<string, unknown>): unknown => ({ type: 'edit', id: 1, rev: 0, changes: [[0, 0, 0, 0, 'a']], ...over });
    assert.notEqual(parseWebviewMessage(edit({})), null);
    for (const over of [
      { changes: [] },
      { changes: 'x' },
      { changes: null },
      { changes: [[0, 0, 0, 0]] },
      { changes: [[0, 0, 0, 0, 'a', 'b']] },
      { changes: [{ 0: 0, 1: 0, 2: 0, 3: 0, 4: 'a', length: 5 }] },
      { changes: [[-1, 0, 0, 0, 'a']] },
      { changes: [[0, 1.5, 0, 0, 'a']] },
      { changes: [[0, 0, Number.NaN, 0, 'a']] },
      { changes: [[0, 0, 0, Number.POSITIVE_INFINITY, 'a']] },
      { changes: [[0, 0, 0, 2 ** 53, 'a']] },
      { changes: [['0', 0, 0, 0, 'a']] },
      { changes: [[0, 0, 0, 0, 1]] },
      { changes: [[0, 0, 0, 0, null]] },
      { changes: [[0, 0, 0, 0, 'a'], 'second'] },
      { id: -1 },
      { id: '1' },
      { id: undefined },
      { rev: -1 },
      { rev: 0.5 },
      { rev: null },
    ]) {
      assert.equal(parseWebviewMessage(edit(over)), null, JSON.stringify(over));
    }
  });

  it('bounds the size of an edit', () => {
    const one = [0, 0, 0, 0, ''];
    const most = Array.from({ length: MAX_CHANGES_PER_EDIT }, () => one);
    assert.notEqual(parseWebviewMessage({ type: 'edit', id: 1, rev: 0, changes: most }), null);
    assert.equal(parseWebviewMessage({ type: 'edit', id: 1, rev: 0, changes: [...most, one] }), null);

    const half = 'x'.repeat(MAX_EDIT_TEXT_LENGTH / 2);
    const fits = [[0, 0, 0, 0, half], [1, 0, 1, 0, half]];
    assert.notEqual(parseWebviewMessage({ type: 'edit', id: 1, rev: 0, changes: fits }), null);
    // The limit is on the total, not on each replacement.
    assert.equal(parseWebviewMessage({ type: 'edit', id: 1, rev: 0, changes: [...fits, [2, 0, 2, 0, 'y']] }), null);
  });

  it('drops the other messages when a field is missing or of the wrong kind', () => {
    for (const raw of [
      { type: 'loadFailed' },
      { type: 'loadFailed', attempt: -1 },
      { type: 'loadFailed', attempt: '1' },
      { type: 'flushed' },
      { type: 'flushed', id: -2 },
      { type: 'history' },
      { type: 'history', action: 'delete' },
      { type: 'openLink' },
      { type: 'openLink', href: 5 },
      { type: 'openLink', href: 'x'.repeat(MAX_LINK_LENGTH + 1) },
      { type: 'mode', mode: 'source' },
      { type: 'selected' },
      { type: 'selected', words: -1 },
      { type: 'selected', words: 1.5 },
      { type: 'selected', words: '3' },
      { type: 'scrolled' },
      { type: 'scrolled', place: -1 },
      { type: 'scrolled', place: Number.NaN },
      { type: 'scrolled', place: Number.POSITIVE_INFINITY },
      { type: 'scrolled', place: '12' },
      { type: 'scrolled', line: 12 },
      { type: 'suggest', id: 1, what: 'files', path: '' },
      { type: 'suggest', id: 1, what: 'paths' },
      { type: 'suggest', id: -1, what: 'paths', path: '' },
      { type: 'suggest', what: 'sections', path: 'a.md' },
      { type: 'suggest', id: 1, what: 'paths', path: 'x'.repeat(MAX_LINK_LENGTH + 1) },
      // The pictures of an export: a list of addresses, not empty and not without end.
      { type: 'readImages' },
      { type: 'readImages', id: 1 },
      { type: 'readImages', id: 1, addresses: [] },
      { type: 'readImages', id: 1, addresses: 'img/a.png' },
      { type: 'readImages', id: -1, addresses: ['img/a.png'] },
      { type: 'readImages', id: 1, addresses: ['img/a.png', 5] },
      { type: 'readImages', id: 1, addresses: ['img/a.png', ''] },
      { type: 'readImages', id: 1, addresses: ['x'.repeat(MAX_LINK_LENGTH + 1)] },
      { type: 'readImages', id: 1, addresses: Array.from({ length: MAX_READ_IMAGES + 1 }, () => 'a.png') },
      // The exported page: text, and some of it.
      { type: 'export' },
      { type: 'export', html: '', pdf: false },
      { type: 'export', html: ['<p>'], pdf: false },
      { type: 'export', html: { length: 10 }, pdf: true },
      // And what it is for, said in so many words.
      { type: 'export', html: '<!DOCTYPE html>' },
      { type: 'export', html: '<!DOCTYPE html>', pdf: 'true' },
      { type: 'export', html: '<!DOCTYPE html>', pdf: 1 },
      { type: 'export', html: '<!DOCTYPE html>', pdf: null },
      // A diagram as a picture: which one, its text, and its PNG or none.
      { type: 'picture' },
      { type: 'picture', index: 0, svg: '<svg></svg>', png: '' },
      { type: 'picture', index: -1, svg: '<svg></svg>', png: '' },
      { type: 'picture', index: 1.5, svg: '<svg></svg>', png: '' },
      { type: 'picture', index: '1', svg: '<svg></svg>', png: '' },
      { type: 'picture', index: 1, svg: '', png: '' },
      { type: 'picture', index: 1, svg: ['<svg></svg>'], png: '' },
      { type: 'picture', index: 1, svg: '<svg></svg>' },
      { type: 'picture', index: 1, svg: '<svg></svg>', png: null },
      { type: 'picture', index: 1, svg: '<svg></svg>', png: new Uint8Array(4) },
      // Only the commands that insert something may be asked for by the page.
      { type: 'run' },
      { type: 'run', command: 'toggleBold' },
      { type: 'run', command: 'setAsDefaultEditor' },
      { type: 'run', command: 'workbench.action.closeWindow' },
      { type: 'run', command: ['insertTable'] },
      { type: 'log', level: 'info', message: 'm' },
      { type: 'log', level: 'error' },
      { type: 'log', level: 'error', message: { toString: () => 'm' } },
      { type: 'testReply', id: 1 },
      { type: 'testReply', id: 1, ok: 'yes' },
      { type: 'testReply', ok: true },
    ]) {
      assert.equal(parseWebviewMessage(raw), null, JSON.stringify(raw));
    }
    assert.notEqual(parseWebviewMessage({ type: 'openLink', href: 'x'.repeat(MAX_LINK_LENGTH) }), null);
    assert.notEqual(parseWebviewMessage({ type: 'readImages', id: 1, addresses: Array.from({ length: MAX_READ_IMAGES }, () => 'a.png') }), null);
  });

  it('accepts a drop: the addresses, the title that came with one, the files without address', () => {
    const drop = { type: 'drop', uris: ['file:///w/a.png', 'https://example.com'], title: 'Example', outside: 0 };
    assert.deepEqual(parseWebviewMessage({ ...drop, extra: 'ignored' }), drop);
    assert.deepEqual(parseWebviewMessage({ type: 'drop', uris: [], title: '', outside: 3 }), { type: 'drop', uris: [], title: '', outside: 3 });
    const long = parseWebviewMessage({ ...drop, title: 't'.repeat(MAX_TITLE_LENGTH + 50) });
    assert.equal(long?.type === 'drop' ? long.title.length : -1, MAX_TITLE_LENGTH);
  });

  it('drops a drop that is malformed or too large', () => {
    const most = Array.from({ length: MAX_DROPPED }, (_, index) => `file:///w/${index}.md`);
    assert.notEqual(parseWebviewMessage({ type: 'drop', uris: most, title: '', outside: 0 }), null);
    for (const raw of [
      { type: 'drop' },
      { type: 'drop', uris: 'file:///w/a.png', title: '', outside: 0 },
      { type: 'drop', uris: [...most, 'file:///w/one-more.md'], title: '', outside: 0 },
      { type: 'drop', uris: [5], title: '', outside: 0 },
      { type: 'drop', uris: [''], title: '', outside: 0 },
      { type: 'drop', uris: ['x'.repeat(MAX_LINK_LENGTH + 1)], title: '', outside: 0 },
      { type: 'drop', uris: [], title: null, outside: 0 },
      { type: 'drop', uris: [], title: '', outside: -1 },
      { type: 'drop', uris: [], title: '', outside: '2' },
      { type: 'drop', uris: [], title: '' },
    ]) {
      assert.equal(parseWebviewMessage(raw), null, JSON.stringify(raw).slice(0, 120));
    }
  });

  it('accepts pasted files: a name, a type and the bytes', () => {
    const bytes = new Uint8Array([137, 80, 78, 71]);
    const paste = { type: 'pasteFiles', files: [{ name: 'image.png', mime: 'image/png', data: bytes }], skipped: 2 };
    assert.deepEqual(parseWebviewMessage({ ...paste, extra: 'ignored' }), paste);
    assert.deepEqual(parseWebviewMessage({ type: 'pasteFiles', files: [], skipped: 0 }), { type: 'pasteFiles', files: [], skipped: 0 });

    // The bytes may arrive as the buffer they are in; a file keeps only its known fields.
    const parsed = parseWebviewMessage({ type: 'pasteFiles', files: [{ name: 'a.png', mime: 'image/png', data: bytes.buffer, path: '/etc/passwd' }], skipped: 0 });
    assert.equal(parsed?.type, 'pasteFiles');
    const [file] = parsed?.type === 'pasteFiles' ? parsed.files : [];
    assert.deepEqual(Object.keys(file ?? {}).sort(), ['data', 'mime', 'name']);
    assert.ok(file?.data instanceof Uint8Array);
    assert.deepEqual([...(file?.data ?? [])], [137, 80, 78, 71]);

    const most = Array.from({ length: MAX_PASTED_FILES }, (_, index) => ({ name: `${index}.png`, mime: 'image/png', data: bytes }));
    assert.notEqual(parseWebviewMessage({ type: 'pasteFiles', files: most, skipped: 0 }), null);
    const longest = { name: 'n'.repeat(MAX_FILE_NAME_LENGTH), mime: 'm'.repeat(MAX_MIME_LENGTH), data: bytes };
    assert.notEqual(parseWebviewMessage({ type: 'pasteFiles', files: [longest], skipped: 0 }), null);
  });

  it('drops pasted files that are malformed, too many or too large', () => {
    const bytes = new Uint8Array(4);
    const one = { name: 'image.png', mime: 'image/png', data: bytes };
    // Half of what one paste may carry, and a little more: twice is too much.
    const half = new Uint8Array(MAX_PASTED_BYTES / 2 + 1);
    for (const raw of [
      { type: 'pasteFiles' },
      { type: 'pasteFiles', files: one, skipped: 0 },
      { type: 'pasteFiles', files: [one] },
      { type: 'pasteFiles', files: [one], skipped: -1 },
      { type: 'pasteFiles', files: [one], skipped: '0' },
      { type: 'pasteFiles', files: Array.from({ length: MAX_PASTED_FILES + 1 }, () => one), skipped: 0 },
      { type: 'pasteFiles', files: [null], skipped: 0 },
      { type: 'pasteFiles', files: ['image.png'], skipped: 0 },
      { type: 'pasteFiles', files: [{ ...one, name: 5 }], skipped: 0 },
      { type: 'pasteFiles', files: [{ ...one, mime: undefined }], skipped: 0 },
      { type: 'pasteFiles', files: [{ ...one, name: 'n'.repeat(MAX_FILE_NAME_LENGTH + 1) }], skipped: 0 },
      { type: 'pasteFiles', files: [{ ...one, mime: 'm'.repeat(MAX_MIME_LENGTH + 1) }], skipped: 0 },
      { type: 'pasteFiles', files: [{ ...one, data: 'iVBORw0KGgo=' }], skipped: 0 },
      { type: 'pasteFiles', files: [{ ...one, data: [137, 80, 78, 71] }], skipped: 0 },
      { type: 'pasteFiles', files: [{ ...one, data: null }], skipped: 0 },
      { type: 'pasteFiles', files: [{ name: 'image.png', mime: 'image/png' }], skipped: 0 },
      { type: 'pasteFiles', files: [{ ...one, data: half }, { ...one, data: half }], skipped: 0 },
    ]) {
      assert.equal(parseWebviewMessage(raw), null, JSON.stringify(raw, (_key, value: unknown) => (value instanceof Uint8Array ? `${value.byteLength} bytes` : value)).slice(0, 120));
    }
    assert.notEqual(parseWebviewMessage({ type: 'pasteFiles', files: [{ ...one, data: half }], skipped: 0 }), null);
  });

  it('learns from the first message whether bytes arrive as bytes', () => {
    const probe = (value: unknown): unknown => {
      const parsed = parseWebviewMessage({ type: 'ready', probe: value });
      return parsed?.type === 'ready' ? parsed.probe : 'not a ready message';
    };
    assert.deepEqual(probe(new Uint8Array(1)), new Uint8Array(1));
    // What a byte looks like after a journey as text, and other things that are not one byte.
    for (const value of [{ 0: 0 }, { type: 'Buffer', data: [0] }, [0], 'AA==', 0, null, undefined, new Uint8Array(2), new Uint8Array(0), new Uint8Array(1).buffer]) {
      assert.equal(probe(value), null, JSON.stringify(value));
    }
  });

  it('accepts pasted files written as text where bytes do not travel as bytes', () => {
    const bytes = Uint8Array.from({ length: 70_000 }, (_, index) => (index * 7) % 256);
    const sent = { type: 'pasteFilesText', files: [{ name: 'image.png', mime: 'image/png', base64: toBase64(bytes), path: '/etc/passwd' }], skipped: 1 };
    // The extension is handed the same message either way: the files with their bytes.
    assert.deepEqual(parseWebviewMessage(sent), { type: 'pasteFiles', files: [{ name: 'image.png', mime: 'image/png', data: bytes }], skipped: 1 });
    assert.deepEqual(parseWebviewMessage({ type: 'pasteFilesText', files: [{ name: 'empty.png', mime: 'image/png', base64: '' }], skipped: 0 }), {
      type: 'pasteFiles',
      files: [{ name: 'empty.png', mime: 'image/png', data: new Uint8Array(0) }],
      skipped: 0,
    });

    const one = { name: 'image.png', mime: 'image/png', base64: 'AAAA' };
    for (const raw of [
      { type: 'pasteFilesText' },
      { type: 'pasteFilesText', files: [one] },
      { type: 'pasteFilesText', files: [{ ...one, base64: undefined }], skipped: 0 },
      { type: 'pasteFilesText', files: [{ ...one, base64: new Uint8Array(3) }], skipped: 0 },
      { type: 'pasteFilesText', files: [{ ...one, base64: 'AAA' }], skipped: 0 },
      { type: 'pasteFilesText', files: [{ ...one, base64: 'AA=A' }], skipped: 0 },
      { type: 'pasteFilesText', files: [{ ...one, base64: 'AA*A' }], skipped: 0 },
      { type: 'pasteFilesText', files: [{ ...one, base64: 'data:image/png;base64,AAAA' }], skipped: 0 },
      { type: 'pasteFilesText', files: [{ ...one, name: 'n'.repeat(MAX_FILE_NAME_LENGTH + 1) }], skipped: 0 },
      { type: 'pasteFilesText', files: Array.from({ length: MAX_PASTED_FILES + 1 }, () => one), skipped: 0 },
      // Bytes sent under the name of text, and text under the name of bytes.
      { type: 'pasteFilesText', files: [{ name: 'image.png', mime: 'image/png', data: new Uint8Array(3) }], skipped: 0 },
      { type: 'pasteFiles', files: [one], skipped: 0 },
    ]) {
      assert.equal(parseWebviewMessage(raw), null, JSON.stringify(raw).slice(0, 120));
    }
  });

  it('does not read a text that stands for more than one paste may carry', () => {
    // Longer than the base64 of the most a paste may hold: refused by its length, without decoding.
    const tooLong = 'A'.repeat(Math.ceil(MAX_PASTED_BYTES / 3) * 4 + 4);
    const spent = stopwatch();
    assert.equal(parseWebviewMessage({ type: 'pasteFilesText', files: [{ name: 'a.mp4', mime: 'video/mp4', base64: tooLong }], skipped: 0 }), null);
    assert.ok(spent() < 1000, `took ${spent()} ms`);
    // Two files that fit one by one and not together.
    const half = toBase64(new Uint8Array(MAX_PASTED_BYTES / 2 + 3));
    const file = { name: 'a.mp4', mime: 'video/mp4', base64: half };
    assert.notEqual(parseWebviewMessage({ type: 'pasteFilesText', files: [file], skipped: 0 }), null);
    assert.equal(parseWebviewMessage({ type: 'pasteFilesText', files: [file, file], skipped: 0 }), null);
  });

  it('accepts where the selection is and what is at the top, and nothing that is not four positions and a line', () => {
    const selection = { type: 'selection', id: 3, range: [0, 4, 2, 0], top: 1 };
    assert.deepEqual(parseWebviewMessage({ ...selection, extra: 'ignored' }), selection);
    // A selection made backwards: the cursor is at its start.
    const backwards = { type: 'selection', id: 4, range: [2, 0, 0, 4], top: 0 };
    assert.deepEqual(parseWebviewMessage(backwards), backwards);
    for (const raw of [
      { type: 'selection' },
      { type: 'selection', id: 3 },
      { type: 'selection', id: 3, top: 0 },
      { type: 'selection', range: [0, 0, 0, 0], top: 0 },
      { type: 'selection', id: -1, range: [0, 0, 0, 0], top: 0 },
      { type: 'selection', id: 3, range: [0, 0, 0], top: 0 },
      { type: 'selection', id: 3, range: [0, 0, 0, 0, 0], top: 0 },
      { type: 'selection', id: 3, range: [0, 0, 0, -1], top: 0 },
      { type: 'selection', id: 3, range: [0, 0, 0, 1.5], top: 0 },
      { type: 'selection', id: 3, range: [0, 0, 0, '1'], top: 0 },
      { type: 'selection', id: 3, range: '0,0,0,0', top: 0 },
      { type: 'selection', id: 3, range: [0, 0, 0, 0] },
      { type: 'selection', id: 3, range: [0, 0, 0, 0], top: -1 },
      { type: 'selection', id: 3, range: [0, 0, 0, 0], top: 0.5 },
      { type: 'selection', id: 3, range: [0, 0, 0, 0], top: '0' },
      { type: 'selection', id: 3, range: [0, 0, 0, 0], top: null },
    ]) {
      assert.equal(parseWebviewMessage(raw), null, JSON.stringify(raw));
    }
  });

  it('takes an exported page up to a size, and none beyond it', () => {
    const page = 'x'.repeat(MAX_EXPORT_LENGTH);
    assert.equal(parseWebviewMessage({ type: 'export', html: page, pdf: false })?.type, 'export');
    assert.equal(parseWebviewMessage({ type: 'export', html: `${page}x`, pdf: false }), null);
    assert.deepEqual(parseWebviewMessage({ type: 'export', html: '<p>', pdf: true, more: 1 }), { type: 'export', html: '<p>', pdf: true });
  });

  it('takes a diagram as a picture up to a size, and none beyond it', () => {
    const svg = 'x'.repeat(MAX_PICTURE_SVG_LENGTH);
    assert.equal(parseWebviewMessage({ type: 'picture', index: 1, svg, png: '' })?.type, 'picture');
    assert.equal(parseWebviewMessage({ type: 'picture', index: 1, svg: `${svg}x`, png: '' }), null);
    const png = 'A'.repeat(MAX_PICTURE_PNG_LENGTH);
    assert.equal(parseWebviewMessage({ type: 'picture', index: 1, svg: '<svg></svg>', png })?.type, 'picture');
    assert.equal(parseWebviewMessage({ type: 'picture', index: 1, svg: '<svg></svg>', png: `${png}A` }), null);
    assert.deepEqual(parseWebviewMessage({ type: 'picture', index: 2, svg: '<svg></svg>', png: '', path: '/etc/passwd' }), { type: 'picture', index: 2, svg: '<svg></svg>', png: '' });
  });

  it('hands on the addresses of the pictures as a list of its own', () => {
    const addresses = ['img/a.png'];
    const message = parseWebviewMessage({ type: 'readImages', id: 3, addresses, extra: true });
    assert.deepEqual(message, { type: 'readImages', id: 3, addresses: ['img/a.png'] });
    assert.notEqual(message?.type === 'readImages' && message.addresses, addresses);
  });

  it('shortens a long log line instead of dropping it', () => {
    const parsed = parseWebviewMessage({ type: 'log', level: 'warn', message: 'x'.repeat(MAX_LOG_LENGTH * 3) });
    assert.deepEqual(parsed, { type: 'log', level: 'warn', message: 'x'.repeat(MAX_LOG_LENGTH) });
  });
});

describe('bytes written as text', () => {
  it('are read back as the same bytes, whatever their number', () => {
    for (const length of [0, 1, 2, 3, 4, 5, 32_765, 32_766, 32_767, 65_532, 100_000]) {
      const bytes = Uint8Array.from({ length }, (_, index) => (index * 31 + length) % 256);
      const text = toBase64(bytes);
      assert.equal(text.length, Math.ceil(length / 3) * 4, `length of the text for ${length} bytes`);
      assert.deepEqual(fromBase64(text), bytes, `${length} bytes`);
    }
    assert.equal(toBase64(Uint8Array.from([137, 80, 78, 71])), 'iVBORw==');
    assert.deepEqual(fromBase64('iVBORw=='), Uint8Array.from([137, 80, 78, 71]));
  });

  it('are not read from a text that is not base64', () => {
    for (const text of ['A', 'AA', 'AAA', 'A===', '=AAA', 'AA=A', 'AAAA=', 'AA A', 'AAA\n', 'AA-_', 'data:,AAAA']) assert.equal(fromBase64(text), null, text);
  });
});

describe('editor commands', () => {
  it('have distinct names', () => {
    assert.equal(new Set(EDITOR_COMMANDS).size, EDITOR_COMMANDS.length);
  });
});
