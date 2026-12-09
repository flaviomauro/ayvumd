// State shared by the pieces of the editor: where images come from, the texts of the interface,
// whether the view is in reading mode, and how to reach the host.
import { Facet } from '@codemirror/state';
import type { EditorView } from '@codemirror/view';
import { destination } from './destination';

export interface Environment {
  /** Webview URI of the folder of the document; null for a document without a folder. */
  baseUri: string | null;
  /** Webview URI of the workspace folder; null outside a workspace. */
  rootUri: string | null;
  allowRemoteImages: boolean;
  strings: Record<string, string>;
  /** Which of the texts names the key that, with a click, follows a link while editing. */
  linkKey: string;
  openLink(href: string): void;
  /** Sends to the document, now, whatever was typed and not sent yet. */
  flush(): void;
  /** Writes a line to the log of the extension (Output panel), for a problem worth looking into. */
  report(message: string): void;
  /** Tells the user something, in the bar at the top of the editor: `key` names one of the texts. */
  notice(key: string): void;
}

const EMPTY: Environment = {
  baseUri: null,
  rootUri: null,
  allowRemoteImages: false,
  strings: {},
  linkKey: 'key.ctrl',
  openLink: () => undefined,
  flush: () => undefined,
  report: () => undefined,
  notice: () => undefined,
};

export const environment = Facet.define<Environment, Environment>({
  combine: (values) => values[0] ?? EMPTY,
});

/** True in reading mode: nothing is revealed as source and nothing can be edited. */
export const readingMode = Facet.define<boolean, boolean>({
  combine: (values) => values[0] ?? false,
});

/**
 * True where formulas are drawn: the setting of VS Code for them (`markdown.math.enabled`). The
 * language of the editor is chosen by the same setting (see language.ts).
 */
export const mathMode = Facet.define<boolean, boolean>({
  combine: (values) => values[0] ?? true,
});

export function text(view: EditorView, key: string): string {
  return view.state.facet(environment).strings[key] ?? key;
}

/** True on macOS, where Command does what Control does elsewhere. */
export const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

/** True when this click is the one that follows a link while editing: made with the key `linkKey` names. */
export function isLinkClick(event: Pick<MouseEvent, 'altKey' | 'metaKey' | 'ctrlKey'>, env: Pick<Environment, 'linkKey'>): boolean {
  if (env.linkKey === 'key.alt' || env.linkKey === 'key.option') return event.altKey;
  return env.linkKey === 'key.cmd' ? event.metaKey : event.ctrlKey;
}

export type MediaTarget = { kind: 'ok'; url: string } | { kind: 'remote' } | { kind: 'invalid' };
export type ImageTarget = MediaTarget;

const DATA_IMAGE = /^data:image\/(png|jpe?g|gif|webp|bmp|avif|svg\+xml)[;,]/i;

/**
 * Turns the path written in the document into something the webview may load:
 *  - `data:` URIs of image types;
 *  - `https:` only when remote images are allowed (the page's security policy enforces it too);
 *  - anything else is a path relative to the document, or to the workspace when it starts with "/".
 * Whether a file is actually readable is decided by VS Code (only the workspace and the folder of
 * the document are), so a path that climbs out of them simply fails to load.
 */
export function resolveImage(
  source: string,
  env: Pick<Environment, 'baseUri' | 'rootUri' | 'allowRemoteImages'>,
): ImageTarget {
  const value = destination(source);
  if (value === '') return { kind: 'invalid' };
  if (DATA_IMAGE.test(value)) return { kind: 'ok', url: value };
  const scheme = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(value)?.[1]?.toLowerCase();
  if (scheme && scheme.length > 1) {
    if (scheme === 'https') return env.allowRemoteImages ? { kind: 'ok', url: value } : { kind: 'remote' };
    return scheme === 'http' ? { kind: 'remote' } : { kind: 'invalid' };
  }
  return resolvePath(value, env);
}

/**
 * A video is played only from the files next to the document or in the workspace, never from
 * the network: `source` is a path, read the same way as the path of an image.
 */
export function resolveVideo(source: string, env: Pick<Environment, 'baseUri' | 'rootUri'>): MediaTarget {
  const value = source.trim();
  if (value === '') return { kind: 'invalid' };
  const scheme = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(value)?.[1]?.toLowerCase();
  if (scheme && scheme.length > 1) return scheme === 'http' || scheme === 'https' ? { kind: 'remote' } : { kind: 'invalid' };
  return resolvePath(value, env);
}

/** A path relative to the document, or to the workspace when it starts with "/", as an address the webview may load. */
function resolvePath(value: string, env: Pick<Environment, 'baseUri' | 'rootUri'>): MediaTarget {
  // A path may be written the Windows way.
  const path = value.replace(/\\/g, '/');
  if (path.startsWith('//')) return { kind: 'remote' }; // another machine
  const base = path.startsWith('/') ? env.rootUri : env.baseUri;
  if (!base) return { kind: 'invalid' };
  try {
    const folder = new URL(base.endsWith('/') ? base : `${base}/`);
    const resolved = new URL(path.replace(/^\/+/, ''), folder);
    // The result must be a file served from where the document is. Text the URL parser reads as
    // another scheme or host ("C:\pic.png", or a scheme with a tab inside) is not such a path.
    return resolved.origin === folder.origin ? { kind: 'ok', url: resolved.toString() } : { kind: 'invalid' };
  } catch {
    return { kind: 'invalid' };
  }
}
