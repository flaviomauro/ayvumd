import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ChangeSet } from '@codemirror/state';
import { Session } from '../src/host/session';
import { hashText } from '../src/shared/hash';
import { fromWire, hashDoc, textOf, toWire } from '../src/webview/sync';
import { FakeDocument, settle, wireAt } from './support/fakeDocument';
import { Peer } from './support/peer';

function setup(text: string, peers = 1): { document: FakeDocument; session: Session; views: Peer[] } {
  const document = new FakeDocument(text);
  const session = new Session(document);
  document.onChange = (changes, reason) => session.documentChanged(changes, reason);
  const views = Array.from({ length: peers }, () => new Peer(session, text, session.revision));
  return { document, session, views };
}

/** Delivers everything, in a fixed order, until nothing moves any more. */
async function drain(document: FakeDocument, views: Peer[]): Promise<void> {
  for (let round = 0; round < 200; round++) {
    let moved = false;
    for (const view of views) {
      view.client.flush();
      while (view.send()) moved = true;
    }
    await settle();
    while (document.deliver()) {
      moved = true;
      await settle();
    }
    for (const view of views) while (view.receive()) moved = true;
    if (!moved && views.every((view) => !view.client.pending)) return;
  }
  throw new Error('The views did not settle.');
}

describe('wire format', () => {
  it('describes changes by line and character and reads them back', () => {
    const doc = textOf('first\nsecond line\nthird');
    const changes = ChangeSet.of(
      [
        { from: 2, to: 4, insert: 'XX' },
        { from: 6, to: 18, insert: 'two\nlines' },
      ],
      doc.length,
    );
    const wire = toWire(changes, doc);
    assert.deepEqual(wire, [
      [0, 2, 0, 4, 'XX'],
      [1, 0, 2, 0, 'two\nlines'],
    ]);
    assert.equal(fromWire(wire, doc).apply(doc).toString(), changes.apply(doc).toString());
  });

  it('refuses replacements that do not fit the document', () => {
    const doc = textOf('ab\ncd');
    assert.throws(() => fromWire([[2, 0, 2, 0, 'x']], doc), RangeError);
    assert.throws(() => fromWire([[0, 3, 0, 3, 'x']], doc), RangeError);
  });

  it('hashes the editor content like the host hashes the document text', () => {
    const text = 'título\n\n| a | b |\n|---|---|\n';
    assert.equal(hashDoc(textOf(text)), hashText(text));
    assert.notEqual(hashDoc(textOf(`${text}x`)), hashText(text));
  });

  it('treats CRLF and CR as line breaks when the content arrives', () => {
    assert.equal(textOf('a\r\nb\rc').lines, 3);
  });
});

describe('sync client and session together', () => {
  it('sends typing only when flushed and confirms it', async () => {
    const { document, views } = setup('hello');
    const [view] = views as [Peer];
    view.type({ from: 5, insert: ' world' });
    assert.equal(view.toHost.length, 0, 'nothing is sent before the flush');
    assert.equal(view.client.pending, true);
    await drain(document, views);
    assert.equal(document.getText(), 'hello world');
    assert.equal(view.client.pending, false);
    assert.equal(view.client.revision, 1);
  });

  it('groups what is typed between two flushes into one edit', async () => {
    const { document, session, views } = setup('');
    const [view] = views as [Peer];
    for (const char of 'abc') view.type({ from: view.state.doc.length, insert: char });
    await drain(document, views);
    assert.equal(document.getText(), 'abc');
    assert.equal(session.revision, 1, 'one edit, so one step of undo');
  });

  it('shows changes made elsewhere', async () => {
    const { document, views } = setup('one\ntwo', 2);
    document.external([wireAt(document.getText(), 4, 7, 'TWO')]);
    await drain(document, views);
    for (const view of views) assert.equal(view.text, 'one\nTWO');
  });

  it('keeps typing that raced with a change made elsewhere', async () => {
    const { document, views } = setup('alpha beta');
    const [view] = views as [Peer];
    view.type({ from: 10, insert: ' gamma' });
    view.client.flush();
    // The other change reaches the document before the edit does.
    document.external([wireAt(document.getText(), 0, 5, 'ALPHA')]);
    await drain(document, views);
    assert.equal(document.getText(), 'ALPHA beta gamma');
    assert.equal(view.text, document.getText());
  });

  it('orders concurrent insertions at the same place the same way on both sides', async () => {
    const { document, views } = setup('[]');
    const [view] = views as [Peer];
    view.type({ from: 1, insert: 'mine' });
    view.client.flush();
    document.external([wireAt(document.getText(), 1, 1, 'theirs')]);
    await drain(document, views);
    assert.equal(document.getText(), '[theirsmine]');
    assert.equal(view.text, document.getText());
  });

  it('rebases what was typed after the edit in flight as well', async () => {
    const { document, views } = setup('0123456789');
    const [view] = views as [Peer];
    view.type({ from: 10, insert: 'A' });
    view.client.flush();
    view.type({ from: 0, insert: 'B' }); // buffered behind the edit in flight
    document.external([wireAt(document.getText(), 5, 5, '-')]);
    await drain(document, views);
    assert.equal(document.getText(), 'B01234-56789A');
    assert.equal(view.text, document.getText());
  });

  it('keeps two views of the same document equal', async () => {
    const { document, views } = setup('shared', 2);
    const [first, second] = views as [Peer, Peer];
    first.type({ from: 0, insert: '1 ' });
    second.type({ from: 6, insert: ' 2' });
    await drain(document, views);
    assert.equal(document.getText(), '1 shared 2');
    assert.equal(first.text, document.getText());
    assert.equal(second.text, document.getText());
  });

  it('starts over when the view lost track of the revision', async () => {
    const { document, session, views } = setup('abc');
    const [view] = views as [Peer];
    view.client.receive({ type: 'update', rev: 7, changes: [[0, 0, 0, 0, 'x']] });
    assert.deepEqual(view.toHost, [{ type: 'resync' }]);
    await drain(document, views);
    assert.equal(view.text, 'abc');
    assert.equal(view.client.revision, session.revision);
    assert.equal(view.reports.length, 1);
  });

  it('reloads the content when the integrity check fails', async () => {
    const { document, session, views } = setup('abc');
    const [view] = views as [Peer];
    view.state = view.state.update({ changes: { from: 0, insert: 'corrupted ' } }).state; // not through the client
    session.verify();
    await drain(document, views);
    assert.equal(view.text, 'abc');
    assert.match(view.reports[0] ?? '', /differs/);
  });

  it('does not run the integrity check against a view that has unsent typing', async () => {
    const { session, views } = setup('abc');
    const [view] = views as [Peer];
    view.type({ from: 3, insert: 'd' });
    session.verify();
    while (view.receive());
    assert.equal(view.toHost.length, 0);
    assert.equal(view.text, 'abcd');
  });

  it('gives the content back and reports it when the document refuses the edit', async () => {
    const { document, views } = setup('read only');
    const [view] = views as [Peer];
    document.writable = false;
    view.type({ from: 0, insert: 'x' });
    await drain(document, views);
    assert.equal(view.text, 'read only');
    assert.equal(view.refused, true);
    assert.equal(view.client.pending, false);
  });

  it('carries undo and redo as the reason of the change', async () => {
    const { document, views } = setup('abc');
    const [view] = views as [Peer];
    document.external([wireAt('abc', 3, 3, 'd')], 'undo');
    const message = view.toPeer[0];
    assert.ok(message && message.type === 'update');
    assert.equal(message.reason, 'undo');
    await drain(document, views);
  });
});

/** Small deterministic random generator, so a failing run can be repeated. */
function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

describe('convergence under arbitrary interleavings', () => {
  const ALPHABET = ['a', 'b', ' ', '\n', '| x |', '**', 'ção'];

  it('ends with every view equal to the document, for 300 random histories', async () => {
    for (let seed = 1; seed <= 300; seed++) {
      const next = random(seed);
      const pick = (limit: number): number => Math.floor(next() * limit);
      const { document, session, views } = setup('line one\nline two\n\nline four', 2);
      const randomEdit = (length: number): { from: number; to: number; insert: string } => {
        const from = pick(length + 1);
        const to = Math.min(length, from + pick(4));
        return { from, to, insert: next() < 0.3 ? '' : ALPHABET[pick(ALPHABET.length)]! };
      };

      for (let step = 0; step < 60; step++) {
        const view = views[pick(views.length)]!;
        switch (pick(7)) {
          case 0:
          case 1:
            view.type(randomEdit(view.state.doc.length));
            break;
          case 2:
            view.client.flush();
            break;
          case 3:
            view.send();
            break;
          case 4:
            view.receive();
            break;
          case 5:
            document.deliver();
            break;
          default: {
            const text = document.getText();
            const edit = randomEdit(text.length);
            document.external([wireAt(text, edit.from, edit.to, edit.insert)]);
          }
        }
        await settle();
      }
      await drain(document, views);
      session.verify();
      await drain(document, views);
      for (const [index, view] of views.entries()) {
        assert.equal(view.text, document.getText(), `seed ${seed}, view ${index}`);
        assert.deepEqual(view.reports, [], `seed ${seed}, view ${index} had to reload`);
      }
    }
  });
});
