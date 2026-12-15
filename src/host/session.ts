// Host side of the synchronisation between one text document and the editors showing it.
//
// This module has no dependency on the VS Code API: the document and the panels are reached
// through the two small interfaces below, so the protocol can be tested in plain Node.
//
// Rules of the protocol:
//  - The document is the authority. Every change it goes through gets a revision number.
//  - An editor sends an edit together with the revision it was made on. An edit made on an older
//    revision is rejected; the editor rebases it over the changes it missed and sends it again.
//  - Edits are applied one at a time, in arrival order.

import { hashText } from '../shared/hash';
import type { EditMessage, HostMessage, ResetMessage, WireChange } from '../shared/protocol';

export interface DocumentPort {
  /** Full text with "\n" line breaks. */
  getText(): string;
  lineCount(): number;
  /** Length of a line in UTF-16 code units, without the line break. */
  lineLength(line: number): number;
  /**
   * Applies the replacements. Resolves to false when the document refused them or changed since
   * the call was made. When it resolves to true, the resulting change notification has already
   * been delivered through `Session.documentChanged`.
   */
  apply(changes: readonly WireChange[]): Promise<boolean>;
}

export interface PanelPort {
  post(message: HostMessage): void;
}

interface DocumentChange {
  changes: WireChange[];
  reason?: 'undo' | 'redo';
}

interface QueuedEdit {
  panel: PanelPort;
  message: EditMessage;
}

export const FLUSH_TIMEOUT_MS = 400;

export class Session {
  private rev = 0;
  private readonly panels = new Set<PanelPort>();
  private readonly queue: QueuedEdit[] = [];
  /** Changes notified while an edit is being applied; null when none is. */
  private observed: DocumentChange[] | null = null;
  private pumping = false;
  private idleWaiters: (() => void)[] = [];
  private readonly flushWaiters = new Map<number, () => void>();
  private flushSequence = 0;

  constructor(
    private readonly document: DocumentPort,
    private readonly onWarn?: (message: string) => void,
  ) {}

  get revision(): number {
    return this.rev;
  }

  get panelCount(): number {
    return this.panels.size;
  }

  /** True while an edit is queued or being applied. */
  get busy(): boolean {
    return this.pumping || this.queue.length > 0;
  }

  attach(panel: PanelPort): void {
    this.panels.add(panel);
  }

  /** Stops sending to the panel. Edits it already queued are still applied. */
  detach(panel: PanelPort): void {
    this.panels.delete(panel);
  }

  /** Current content and revision, for a panel that is starting or lost track. */
  reset(refused = false): ResetMessage {
    return refused
      ? { type: 'reset', rev: this.rev, text: this.document.getText(), refused: true }
      : { type: 'reset', rev: this.rev, text: this.document.getText() };
  }

  /**
   * Must be called for every change of the document, whoever made it, with the replacements in
   * ascending order and in coordinates of the document before the change.
   */
  documentChanged(changes: WireChange[], reason?: 'undo' | 'redo'): void {
    if (changes.length === 0) return;
    const change: DocumentChange = reason ? { changes, reason } : { changes };
    if (this.observed) this.observed.push(change);
    else this.broadcast(change, null);
  }

  /** Queues an edit sent by a panel. */
  edit(panel: PanelPort, message: EditMessage): void {
    this.queue.push({ panel, message });
    void this.pump();
  }

  /** Resolves when no edit is queued or being applied. */
  idle(): Promise<void> {
    if (!this.busy) return Promise.resolve();
    return new Promise((resolve) => this.idleWaiters.push(resolve));
  }

  /**
   * Asks every panel to send what it has not sent yet and waits until those edits are applied.
   * Used right before the document is saved. A panel that does not answer in time is not waited for.
   */
  async flush(timeoutMs = FLUSH_TIMEOUT_MS): Promise<void> {
    const answers = [...this.panels].map(
      (panel) =>
        new Promise<void>((resolve) => {
          const id = ++this.flushSequence;
          const timer = setTimeout(() => {
            this.flushWaiters.delete(id);
            this.onWarn?.(`Timed out waiting for editor panel flush after ${timeoutMs} ms.`);
            resolve();
          }, timeoutMs);
          this.flushWaiters.set(id, () => {
            clearTimeout(timer);
            resolve();
          });
          panel.post({ type: 'flush', id });
        }),
    );
    await Promise.all(answers);
    await this.idle();
  }

  flushed(id: number): void {
    const resolve = this.flushWaiters.get(id);
    if (!resolve) return;
    this.flushWaiters.delete(id);
    resolve();
  }

  /** Sends the integrity check. Skipped while an edit is in progress: its outcome triggers another. */
  verify(): void {
    if (this.busy || this.panels.size === 0) return;
    const hash = hashText(this.document.getText());
    for (const panel of this.panels) panel.post({ type: 'verify', rev: this.rev, hash });
  }

  private async pump(): Promise<void> {
    if (this.pumping) return;
    this.pumping = true;
    try {
      for (let next = this.queue.shift(); next; next = this.queue.shift()) {
        await this.applyOne(next);
      }
    } finally {
      this.pumping = false;
      for (const resolve of this.idleWaiters.splice(0)) resolve();
    }
  }

  private async applyOne({ panel, message }: QueuedEdit): Promise<void> {
    if (message.rev !== this.rev) {
      panel.post({ type: 'reject', id: message.id });
      return;
    }
    if (!this.inRange(message.changes)) {
      // The panel describes a document that does not exist: its copy is wrong. Start it over.
      panel.post(this.reset());
      return;
    }

    const observed: DocumentChange[] = [];
    this.observed = observed;
    let applied = false;
    try {
      applied = await this.document.apply(message.changes);
    } catch (error) {
      this.onWarn?.(`Document apply failed: ${error instanceof Error ? error.message : String(error)}`);
      applied = false;
    } finally {
      this.observed = null;
    }

    if (applied) {
      // The edit was applied on exactly the revision it was made on, so the first change notified
      // while it was in flight is the edit itself. Anything after it came from someone else.
      const [own, ...later] = observed;
      if (own) this.broadcast(own, panel);
      panel.post({ type: 'ack', id: message.id, rev: this.rev });
      for (const change of later) this.broadcast(change, null);
    } else if (observed.length > 0) {
      // Someone else changed the document first. Tell everyone, then let the panel rebase.
      for (const change of observed) this.broadcast(change, null);
      panel.post({ type: 'reject', id: message.id });
    } else {
      // Refused although nothing changed: the document cannot be written.
      panel.post(this.reset(true));
    }
  }

  private broadcast(change: DocumentChange, origin: PanelPort | null): void {
    this.rev += 1;
    for (const panel of this.panels) {
      if (panel === origin) continue;
      panel.post(
        change.reason
          ? { type: 'update', rev: this.rev, changes: change.changes, reason: change.reason }
          : { type: 'update', rev: this.rev, changes: change.changes },
      );
    }
  }

  /** Replacements must be ascending, must not overlap and must lie inside the document. */
  private inRange(changes: readonly WireChange[]): boolean {
    const lines = this.document.lineCount();
    let previousLine = 0;
    let previousCh = 0;
    for (const [fromLine, fromCh, toLine, toCh] of changes) {
      if (fromLine < previousLine || (fromLine === previousLine && fromCh < previousCh)) return false;
      if (toLine < fromLine || (toLine === fromLine && toCh < fromCh)) return false;
      if (toLine >= lines) return false;
      if (fromCh > this.document.lineLength(fromLine) || toCh > this.document.lineLength(toLine)) return false;
      previousLine = toLine;
      previousCh = toCh;
    }
    return true;
  }
}
