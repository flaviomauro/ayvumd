// HTML document of the editor webview. No dependency on the VS Code API.

export interface HtmlOptions {
  /** `webview.cspSource`. */
  cspSource: string;
  /** Webview URI of the extension's `dist` folder, without a trailing slash. */
  distUri: string;
  allowRemoteImages: boolean;
  language: string;
  title: string;
  /** A random value, new for every document: only the script that carries it may run inline. */
  nonce: string;
  /** How many times the page was loaded again because it did not start. Makes each attempt a new document. */
  attempt?: number;
}

const NONCE = /^[A-Za-z0-9+/_-]{16,}={0,2}$/;

/**
 * The only inline script of the page. It loads the style sheet and the editor, and tells the
 * host when one of them does not arrive, so that the host can give the page a fresh start: a
 * page whose script never loads would otherwise stay blank. It contains nothing of the document.
 *
 * The connection to the host can be obtained once per page, so it is kept for the editor.
 */
export const LOADER = `(() => {
  const host = acquireVsCodeApi();
  window.markdownVisualHost = host;
  const { dist, attempt } = document.currentScript.dataset;
  const failed = () => host.postMessage({ type: 'loadFailed', attempt: Number(attempt) });
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = dist + '/webview.css';
  style.addEventListener('error', failed);
  const script = document.createElement('script');
  script.type = 'module';
  script.src = dist + '/webview.js';
  script.addEventListener('error', failed);
  document.head.append(style, script);
})();`;

/** A host a policy source may name as it is: letters, digits, hyphens and dots, optional port. */
const PLAIN_HOST = /^[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*(?::\d+)?$/;
/** A source such as `https://*.example.net`; the group is the suffix every covered host ends with. */
const WILDCARD_SOURCE = /^https:\/\/\*((?:\.[A-Za-z0-9-]+)+)$/;
/** A path that cannot end the directive or the policy: no space, quote, comma or semicolon. */
const SAFE_PATH = /^(?:\/[A-Za-z0-9\-._~%!$&()*+=:@]*)+$/;

/**
 * The policy source that allows the extension's own bundle and nothing else.
 *
 * VS Code serves local files from a host such as `file+.vscode-resource.vscode-cdn.net`. A `+` is
 * not allowed in the host of a policy source, so a browser ignores the plain address of the folder
 * and blocks everything in it. What VS Code announces in `cspSource` is a valid host pattern that
 * covers that address; followed by the path of the bundle folder it allows that folder only.
 * When the address cannot be narrowed safely, the sources VS Code announces are used unchanged.
 */
export function bundleSource(options: Pick<HtmlOptions, 'cspSource' | 'distUri'>): string {
  const parts = /^https:\/\/([^/?#]+)(\/[^?#]*)$/.exec(options.distUri);
  if (!parts) return options.cspSource;
  const host = parts[1]!;
  const path = `${parts[2]!.replace(/\/+$/, '')}/`;
  if (!SAFE_PATH.test(path)) return options.cspSource;
  if (PLAIN_HOST.test(host)) return `https://${host}${path}`;
  for (const source of options.cspSource.split(/\s+/)) {
    const suffix = WILDCARD_SOURCE.exec(source)?.[1];
    if (suffix && host.toLowerCase().endsWith(suffix.toLowerCase())) return `${source}${path}`;
  }
  return options.cspSource;
}

/**
 * Everything is forbidden unless listed:
 *  - scripts and style sheets load only from the extension's own `dist` folder (no eval, nothing
 *    from the workspace even though workspace images are readable); the one inline script is the
 *    loader above, admitted by a random value that changes with every document;
 *  - inline styles are allowed because diagrams and the editor create style elements at run time;
 *  - images load from the webview resource roots and from `data:` URIs; `https:` only when the
 *    user turned remote images on;
 *  - videos play from the webview resource roots only (the workspace and the folder of the
 *    document), never from the network;
 *  - fonts are only the ones written, as data, into the style sheet that comes with the library
 *    that draws formulas: never a file, of the workspace or of the network;
 *  - no network connection, frame, form or worker.
 */
export function contentSecurityPolicy(options: HtmlOptions): string {
  if (!NONCE.test(options.nonce)) throw new Error('The page needs a random value for its inline script.');
  const own = bundleSource(options);
  const images = `${options.cspSource} data:${options.allowRemoteImages ? ' https:' : ''}`;
  return [
    "default-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    `img-src ${images}`,
    `media-src ${options.cspSource}`,
    'font-src data:',
    `style-src ${own} 'unsafe-inline'`,
    `script-src 'nonce-${options.nonce}' ${own}`,
  ].join('; ');
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

export function renderHtml(options: HtmlOptions): string {
  const dist = escapeHtml(options.distUri);
  const attempt = Number(options.attempt ?? 0);
  return `<!DOCTYPE html>
<html lang="${escapeHtml(options.language)}">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="${escapeHtml(contentSecurityPolicy(options))}">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(options.title)}</title>
</head>
<body data-attempt="${attempt}">
<div id="editor"></div>
<script nonce="${escapeHtml(options.nonce)}" data-dist="${dist}" data-attempt="${attempt}">${LOADER}</script>
</body>
</html>`;
}
