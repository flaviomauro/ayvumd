import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Session, type PanelPort } from '../src/host/session';
import { hashText } from '../src/shared/hash';
import type { EditMessage, HostMessage, WireChange } from '../src/shared/protocol';
import { FakeDocument, settle } from './support/fakeDocument';

class Panel implements PanelPort {
  readonly received: HostMessage[] = [];

  post(message: HostMessage): void {
    this.received.push(message);
  }

  take(): HostMessage[] {
    return this.received.splice(0);
  }
}

function setup(text: string): { document: FakeDocument; session: Session; panel: Panel } {
  const document = new FakeDocument(text);
  const session = new Session(document);
  document.onChange = (changes, reason) => session.documentChanged(changes, reason);
  const panel = new Panel();
  session.attach(panel);
  return { document, session, panel };
}

function edit(id: number, rev: number, ...changes: WireChange[]): EditMessage {
  return { type: 'edit', id, rev, changes };
}

describe('session', () => {
  it('applies an edit made on the current revision and confirms it to its author only', async () => {
    const { document, session, panel } = setup('abc');
    const other = new Panel();
    session.attach(other);
    session.edit(panel, edit(1, 0, [0, 3, 0, 3, 'd']));
    await settle();
    document.deliver();
    await settle();
    assert.equal(document.getText(), 'abcd');
    assert.deepEqual(panel.take(), [{ type: 'ack', id: 1, rev: 1 }]);
    assert.deepEqual(other.take(), [{ type: 'update', rev: 1, changes: [[0, 3, 0, 3, 'd']] }]);
  });

  it('rejects an edit made on an older revision without touching the document', async () => {
    const { document, session, panel } = setup('abc');
    document.external([[0, 0, 0, 0, 'x']]);
    panel.take();
    session.edit(panel, edit(1, 0, [0, 3, 0, 3, 'd']));
    await settle();
    assert.equal(document.waiting, 0);
    assert.equal(document.getText(), 'xabc');
    assert.deepEqual(panel.take(), [{ type: 'reject', id: 1 }]);
  });

  it('tells the change made elsewhere before rejecting the edit it overtook', async () => {
    const { document, session, panel } = setup('abc');
    session.edit(panel, edit(1, 0, [0, 3, 0, 3, 'd']));
    await settle();
    document.external([[0, 0, 0, 0, 'x']]); // reaches the document first
    document.deliver(); // so the edit is refused
    await settle();
    assert.equal(document.getText(), 'xabc');
    assert.deepEqual(panel.take(), [
      { type: 'update', rev: 1, changes: [[0, 0, 0, 0, 'x']] },
      { type: 'reject', id: 1 },
    ]);
  });

  it('attributes only the first change to the edit when another one follows it', async () => {
    const { document, session, panel } = setup('abc');
    // The other change happens right after the edit is applied, before the edit is answered.
    const original = document.onChange;
    let once = true;
    document.onChange = (changes, reason) => {
      original(changes, reason);
      if (once) {
        once = false;
        document.external([[0, 0, 0, 0, 'x']]);
      }
    };
    session.edit(panel, edit(1, 0, [0, 3, 0, 3, 'd']));
    await settle();
    document.deliver();
    await settle();
    assert.equal(document.getText(), 'xabcd');
    assert.deepEqual(panel.take(), [
      { type: 'ack', id: 1, rev: 1 },
      { type: 'update', rev: 2, changes: [[0, 0, 0, 0, 'x']] },
    ]);
  });

  it('applies queued edits one at a time, in arrival order', async () => {
    const { document, session, panel } = setup('');
    session.edit(panel, edit(1, 0, [0, 0, 0, 0, 'a']));
    session.edit(panel, edit(2, 1, [0, 1, 0, 1, 'b']));
    await settle();
    assert.equal(document.waiting, 1, 'the second edit waits for the first');
    document.deliver();
    await settle();
    document.deliver();
    await settle();
    assert.equal(document.getText(), 'ab');
    assert.deepEqual(panel.take(), [
      { type: 'ack', id: 1, rev: 1 },
      { type: 'ack', id: 2, rev: 2 },
    ]);
  });

  it('restarts a panel whose edit points outside the document', async () => {
    const { document, session, panel } = setup('abc');
    for (const changes of [
      [[5, 0, 5, 0, 'x']],
      [[0, 9, 0, 9, 'x']],
      [[0, 2, 0, 1, 'x']],
      [
        [0, 2, 0, 3, 'x'],
        [0, 1, 0, 1, 'y'],
      ],
    ] as WireChange[][]) {
      session.edit(panel, edit(1, 0, ...changes));
      await settle();
      assert.equal(document.waiting, 0);
      assert.deepEqual(panel.take(), [{ type: 'reset', rev: 0, text: 'abc' }]);
    }
  });

  it('gives the content back, marked as refused, when the document cannot be written', async () => {
    const { document, session, panel } = setup('abc');
    document.writable = false;
    session.edit(panel, edit(1, 0, [0, 0, 0, 0, 'x']));
    await settle();
    document.deliver();
    await settle();
    assert.deepEqual(panel.take(), [{ type: 'reset', rev: 0, text: 'abc', refused: true }]);
  });

  it('confirms an edit that changed nothing without advancing the revision', async () => {
    const { document, session, panel } = setup('abc');
    document.onChange = () => undefined; // the document reports no change
    session.edit(panel, edit(1, 0, [0, 0, 0, 1, 'a']));
    await settle();
    document.deliver();
    await settle();
    assert.deepEqual(panel.take(), [{ type: 'ack', id: 1, rev: 0 }]);
  });

  it('stops sending to a detached panel but still applies what it had queued', async () => {
    const { document, session, panel } = setup('abc');
    session.edit(panel, edit(1, 0, [0, 3, 0, 3, 'd']));
    session.detach(panel);
    await settle();
    document.deliver();
    await settle();
    assert.equal(document.getText(), 'abcd');
    assert.equal(session.panelCount, 0);
    document.external([[0, 0, 0, 0, 'x']]);
    assert.equal(panel.take().filter((message) => message.type === 'update').length, 0);
  });

  it('waits, before a save, for what the panels had not sent yet', async () => {
    const { document, session, panel } = setup('abc');
    let saved = false;
    const flushing = session.flush(1000).then(() => {
      saved = true;
    });
    const request = panel.take()[0];
    assert.ok(request && request.type === 'flush');
    // The panel answers with its pending edit followed by the acknowledgement.
    session.edit(panel, edit(1, 0, [0, 3, 0, 3, 'd']));
    session.flushed(request.id);
    await settle();
    assert.equal(saved, false, 'the edit is not applied yet');
    document.deliver();
    await flushing;
    assert.equal(document.getText(), 'abcd');
  });

  it('does not wait forever for a panel that does not answer', async () => {
    const { session } = setup('abc');
    const started = Date.now();
    await session.flush(30);
    assert.ok(Date.now() - started < 1000);
  });

  it('sends the integrity check only when no edit is in progress', async () => {
    const { document, session, panel } = setup('abc');
    session.verify();
    assert.deepEqual(panel.take(), [{ type: 'verify', rev: 0, hash: hashText('abc') }]);
    session.edit(panel, edit(1, 0, [0, 3, 0, 3, 'd']));
    session.verify();
    assert.deepEqual(panel.take(), []);
    await settle();
    document.deliver();
    await settle();
    assert.equal(session.busy, false);
  });

  it('ignores a notification without changes', () => {
    const { session, panel } = setup('abc');
    session.documentChanged([]);
    assert.equal(session.revision, 0);
    assert.deepEqual(panel.take(), []);
  });
});
