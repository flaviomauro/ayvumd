// One editor view as the session sees it, without a browser: an editor state, the sync client and
// the two message queues between them, so a test can deliver messages in any order.
import { EditorState, type ChangeSpec } from '@codemirror/state';
import type { PanelPort, Session } from '../../src/host/session';
import type { EditMessage, HostMessage, ResyncMessage } from '../../src/shared/protocol';
import { SyncClient, textOf, type SyncMessage } from '../../src/webview/sync';

export class Peer implements PanelPort {
  state: EditorState;
  readonly client: SyncClient;
  readonly toPeer: HostMessage[] = [];
  readonly toHost: (EditMessage | ResyncMessage)[] = [];
  readonly reports: string[] = [];
  refused = false;

  constructor(
    private readonly session: Session,
    text: string,
    rev: number,
  ) {
    this.state = EditorState.create({ doc: textOf(text) });
    this.client = new SyncClient(
      {
        send: (message) => this.toHost.push(message),
        applyRemote: (changes) => {
          this.state = this.state.update({ changes }).state;
        },
        replace: (doc, refused) => {
          this.state = EditorState.create({ doc });
          this.refused = refused;
        },
        doc: () => this.state.doc,
        report: (message) => this.reports.push(message),
      },
      rev,
      this.state.doc,
    );
    session.attach(this);
  }

  get text(): string {
    return this.state.doc.toString();
  }

  post(message: HostMessage): void {
    this.toPeer.push(message);
  }

  /** The user edits the content. */
  type(changes: ChangeSpec): void {
    const transaction = this.state.update({ changes });
    this.state = transaction.state;
    this.client.local(transaction.changes);
  }

  /** Delivers the oldest message addressed to this view. */
  receive(): boolean {
    const message = this.toPeer.shift();
    if (!message) return false;
    if (message.type === 'flush') {
      this.client.flush();
      this.session.flushed(message.id);
    } else if (
      message.type === 'update' ||
      message.type === 'ack' ||
      message.type === 'reject' ||
      message.type === 'reset' ||
      message.type === 'verify'
    ) {
      this.client.receive(message as SyncMessage);
    }
    return true;
  }

  /** Delivers the oldest message this view sent. */
  send(): boolean {
    const message = this.toHost.shift();
    if (!message) return false;
    if (message.type === 'edit') this.session.edit(this, message);
    else this.post(this.session.reset());
    return true;
  }
}
