// Webview side of the synchronisation with the document. No dependency on the DOM.
//
// The editor shows `confirmed · inflight · buffer`:
//   confirmed  the document as the host has it at revision `rev`;
//   inflight   the edit sent to the host and not answered yet (at most one);
//   buffer     what the user did after that, not sent yet.
// A change made elsewhere arrives against `confirmed`; `inflight` and `buffer` are rebased over
// it, and it is rebased over them before it is shown. Typing is never thrown away on a conflict.

import { ChangeSet, Text } from '@codemirror/state';
import { hashChunks } from '../shared/hash';
import type {
  AckMessage,
  EditMessage,
  RejectMessage,
  ResetMessage,
  ResyncMessage,
  UpdateMessage,
  VerifyMessage,
  WireChange,
} from '../shared/protocol';

export function textOf(text: string): Text {
  return Text.of(text.split(/\r\n?|\n/));
}

export function hashDoc(doc: Text): number {
  return hashChunks(doc.iter());
}

/** Describes `changes` (made on `before`) as line/character replacements. */
export function toWire(changes: ChangeSet, before: Text): WireChange[] {
  const wire: WireChange[] = [];
  changes.iterChanges((fromA, toA, _fromB, _toB, inserted) => {
    const start = before.lineAt(fromA);
    const end = toA === fromA ? start : before.lineAt(toA);
    wire.push([start.number - 1, fromA - start.from, end.number - 1, toA - end.from, inserted.toString()]);
  });
  return wire;
}

/** Builds the change set for replacements described against `doc`. Throws when one does not fit. */
export function fromWire(changes: readonly WireChange[], doc: Text): ChangeSet {
  const specs = changes.map(([fromLine, fromCh, toLine, toCh, text]) => {
    if (fromLine >= doc.lines || toLine >= doc.lines) throw new RangeError('Line outside the document');
    const start = doc.line(fromLine + 1);
    const end = doc.line(toLine + 1);
    if (fromCh > start.length || toCh > end.length) throw new RangeError('Character outside the line');
    return { from: start.from + fromCh, to: end.from + toCh, insert: text };
  });
  return ChangeSet.of(specs, doc.length);
}

export interface SyncView {
  send(message: EditMessage | ResyncMessage): void;
  /** Shows a change made elsewhere. */
  applyRemote(changes: ChangeSet, reason: 'undo' | 'redo' | undefined): void;
  /** Replaces the whole content of the editor. */
  replace(doc: Text, refused: boolean): void;
  /** Current content of the editor. */
  doc(): Text;
  /** Reports a problem worth a line in the log. */
  report(message: string): void;
}

export type SyncMessage = UpdateMessage | AckMessage | RejectMessage | ResetMessage | VerifyMessage;

const MAX_REJECTIONS = 8;

export class SyncClient {
  private inflight: { id: number; changes: ChangeSet } | null = null;
  private buffer: ChangeSet | null = null;
  private wantFlush = false;
  private waitingReset = false;
  private rejections = 0;
  private nextId = 1;

  constructor(
    private readonly view: SyncView,
    private rev: number,
    private confirmed: Text,
  ) {}

  get revision(): number {
    return this.rev;
  }

  /** True while something the user did is not yet part of the document. */
  get pending(): boolean {
    return this.inflight !== null || this.buffer !== null;
  }

  /** A change the user made; the editor already shows it. */
  local(changes: ChangeSet): void {
    if (this.waitingReset || changes.empty) return;
    this.buffer = this.buffer ? this.buffer.compose(changes) : changes;
  }

  /** Sends what is buffered, or does it as soon as the edit in flight is answered. */
  flush(): void {
    if (this.waitingReset || !this.buffer) return;
    if (this.inflight) {
      this.wantFlush = true;
      return;
    }
    const changes = this.buffer;
    this.buffer = null;
    this.wantFlush = false;
    this.sendEdit(changes);
  }

  receive(message: SyncMessage): void {
    switch (message.type) {
      case 'reset':
        this.onReset(message);
        break;
      case 'update':
        if (!this.waitingReset) this.onUpdate(message);
        break;
      case 'ack':
        if (!this.waitingReset) this.onAck(message);
        break;
      case 'reject':
        if (!this.waitingReset) this.onReject(message);
        break;
      case 'verify':
        if (this.waitingReset || this.pending || message.rev !== this.rev) break;
        if (hashDoc(this.view.doc()) !== message.hash) this.resync('the content shown differs from the document');
        break;
    }
  }

  private sendEdit(changes: ChangeSet): void {
    const wire = toWire(changes, this.confirmed);
    if (wire.length === 0) {
      // Nothing left to say (the changes cancelled out, or were rebased away).
      this.confirmed = changes.apply(this.confirmed);
      if (this.buffer && this.wantFlush) this.flush();
      return;
    }
    const id = this.nextId++;
    this.inflight = { id, changes };
    this.view.send({ type: 'edit', id, rev: this.rev, changes: wire });
  }

  private onUpdate(message: UpdateMessage): void {
    if (message.rev !== this.rev + 1) {
      this.resync(`expected revision ${this.rev + 1} and received ${message.rev}`);
      return;
    }
    let remote: ChangeSet;
    try {
      remote = fromWire(message.changes, this.confirmed);
    } catch {
      this.resync('a change does not fit the content shown');
      return;
    }
    this.confirmed = remote.apply(this.confirmed);
    this.rev = message.rev;
    this.rejections = 0;
    // Where both sides insert at the same place, the text that reached the document first comes first.
    if (this.inflight) {
      const mine = this.inflight.changes;
      this.inflight.changes = mine.map(remote);
      remote = remote.map(mine, true);
    }
    if (this.buffer) {
      const mine = this.buffer;
      this.buffer = mine.map(remote);
      remote = remote.map(mine, true);
    }
    this.view.applyRemote(remote, message.reason);
  }

  private onAck(message: AckMessage): void {
    if (!this.inflight || this.inflight.id !== message.id) return;
    if (message.rev !== this.rev && message.rev !== this.rev + 1) {
      this.resync(`the edit was confirmed at revision ${message.rev}, expected ${this.rev + 1}`);
      return;
    }
    this.confirmed = this.inflight.changes.apply(this.confirmed);
    this.rev = message.rev;
    this.inflight = null;
    this.rejections = 0;
    if (this.wantFlush) this.flush();
  }

  private onReject(message: RejectMessage): void {
    if (!this.inflight || this.inflight.id !== message.id) return;
    // By now `inflight` has been rebased over every change that made it outdated.
    const changes = this.buffer ? this.inflight.changes.compose(this.buffer) : this.inflight.changes;
    this.inflight = null;
    this.buffer = null;
    this.wantFlush = false;
    if (++this.rejections > MAX_REJECTIONS) {
      this.resync('the edit was rejected too many times');
      return;
    }
    this.sendEdit(changes);
  }

  private onReset(message: ResetMessage): void {
    this.waitingReset = false;
    this.inflight = null;
    this.buffer = null;
    this.wantFlush = false;
    this.rejections = 0;
    this.confirmed = textOf(message.text);
    this.rev = message.rev;
    this.view.replace(this.confirmed, message.refused === true);
  }

  /** Gives up on the local copy and asks for the content again. Unsent typing is lost; it is logged. */
  private resync(reason: string): void {
    this.waitingReset = true;
    this.inflight = null;
    this.buffer = null;
    this.wantFlush = false;
    this.view.report(`Content reloaded from the document: ${reason}.`);
    this.view.send({ type: 'resync' });
  }
}
