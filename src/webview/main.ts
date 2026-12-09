// Entry point of the webview.
import type { HostMessage, WebviewMessage } from '../shared/protocol';
import { Editor } from './editor';
import { counters, runProbe } from './testBridge';

interface VsCodeApi {
  postMessage(message: unknown): void;
  getState(): unknown;
  setState(state: unknown): void;
}
declare function acquireVsCodeApi(): VsCodeApi;
declare global {
  interface Window {
    /** The connection to the host, when the loader of the page already obtained it. */
    markdownVisualHost?: VsCodeApi;
  }
}

const MAX_REPORT_LENGTH = 500;

const api = window.markdownVisualHost ?? acquireVsCodeApi();
const post = (message: WebviewMessage): void => api.postMessage(message);
const report = (message: string): void => post({ type: 'log', level: 'error', message: message.slice(0, MAX_REPORT_LENGTH) });

let editor: Editor | null = null;
let testMode = false;

window.addEventListener('message', (event: MessageEvent<unknown>) => {
  const message = event.data as HostMessage | null;
  if (typeof message !== 'object' || message === null || typeof message.type !== 'string') return;
  if (message.type === 'init') {
    const root = document.getElementById('editor');
    if (!root) return;
    editor?.destroy();
    testMode = message.testMode;
    editor = new Editor(root, message, { post, getState: () => api.getState(), setState: (state) => api.setState(state) });
    // How long the page took to show the document, counted from the moment it began to load.
    document.documentElement.dataset.shownAfter = String(Math.round(performance.now()));
    return;
  }
  if (!editor) return;
  if (message.type === 'test') {
    if (!testMode) return;
    const { id } = message;
    runProbe(editor, message.op, message.arg).then(
      (value) => post({ type: 'testReply', id, ok: true, value }),
      (error: unknown) => post({ type: 'testReply', id, ok: false, value: error instanceof Error ? error.message : String(error) }),
    );
    return;
  }
  editor.receive(message);
});

// Problems are written to the extension's log (Output panel); nothing leaves the machine.
document.addEventListener('securitypolicyviolation', (event) => {
  counters.violations += 1;
  report(`Blocked by the content security policy: ${event.violatedDirective} ${event.blockedURI}`);
});
window.addEventListener('error', (event) => report(event.message));
window.addEventListener('unhandledrejection', (event) => {
  const reason: unknown = event.reason;
  report(reason instanceof Error ? reason.message : String(reason));
});

// The byte tells the extension, by how it arrives, whether files can be sent to it as bytes.
post({ type: 'ready', probe: new Uint8Array(1) });
