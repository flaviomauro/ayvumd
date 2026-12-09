// A stand-in for a VS Code text document, with the behaviour the session relies on:
//  - an edit is applied only if the document did not change since it was requested;
//  - the change notification is delivered before the edit request is answered;
//  - the test decides when a requested edit reaches the document.
import type { DocumentPort } from '../../src/host/session';
import type { WireChange } from '../../src/shared/protocol';

export function applyWire(text: string, changes: readonly WireChange[]): string {
  const lines = text.split('\n');
  const starts: number[] = [];
  let offset = 0;
  for (const line of lines) {
    starts.push(offset);
    offset += line.length + 1;
  }
  let result = text;
  for (const [fromLine, fromCh, toLine, toCh, insert] of [...changes].reverse()) {
    const from = starts[fromLine]! + fromCh;
    const to = starts[toLine]! + toCh;
    result = result.slice(0, from) + insert + result.slice(to);
  }
  return result;
}

/** Converts an offset replacement into the wire form, for a given text. */
export function wireAt(text: string, from: number, to: number, insert: string): WireChange {
  const position = (offset: number): [number, number] => {
    const before = text.slice(0, offset);
    const line = before.split('\n').length - 1;
    return [line, offset - (before.lastIndexOf('\n') + 1)];
  };
  const [fromLine, fromCh] = position(from);
  const [toLine, toCh] = position(to);
  return [fromLine, fromCh, toLine, toCh, insert];
}

export class FakeDocument implements DocumentPort {
  version = 1;
  writable = true;
  onChange: (changes: WireChange[], reason?: 'undo' | 'redo') => void = () => undefined;
  private text: string;
  private readonly requests: (() => void)[] = [];

  constructor(text: string) {
    this.text = text;
  }

  getText(): string {
    return this.text;
  }

  lineCount(): number {
    return this.text.split('\n').length;
  }

  lineLength(line: number): number {
    return this.text.split('\n')[line]!.length;
  }

  apply(changes: readonly WireChange[]): Promise<boolean> {
    const requestedAt = this.version;
    return new Promise((resolve) => {
      this.requests.push(() => {
        if (!this.writable || requestedAt !== this.version) {
          resolve(false);
          return;
        }
        this.mutate([...changes]);
        resolve(true);
      });
    });
  }

  /** Number of edits requested and not yet delivered. */
  get waiting(): number {
    return this.requests.length;
  }

  /** Lets the oldest requested edit reach the document. */
  deliver(): boolean {
    const request = this.requests.shift();
    if (!request) return false;
    request();
    return true;
  }

  /** A change made by someone else: another editor, an agent, a formatter. */
  external(changes: WireChange[], reason?: 'undo' | 'redo'): void {
    this.mutate(changes, reason);
  }

  private mutate(changes: WireChange[], reason?: 'undo' | 'redo'): void {
    this.text = applyWire(this.text, changes);
    this.version += 1;
    this.onChange(changes, reason);
  }
}

/** Lets pending promise continuations run. The session only waits on promises, never on timers. */
export async function settle(): Promise<void> {
  for (let turn = 0; turn < 12; turn++) await Promise.resolve();
}
