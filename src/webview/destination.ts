// The target of a link or an image as it is written in Markdown, turned into the address it means.
import type { SyntaxNode } from '@lezer/common';

/**
 * The part of a link or an image that holds its address: the one written after the closing
 * bracket of its text. A web address inside the text is a part of the same kind and comes
 * first, so asking for "the address" of the link by kind alone would return the wrong one.
 */
export function addressNode(link: SyntaxNode): SyntaxNode | null {
  const close = link.getChildren('LinkMark')[1];
  for (let node = close?.nextSibling ?? null; node; node = node.nextSibling) {
    if (node.name === 'URL') return node;
  }
  return null;
}

/** A backslash before ASCII punctuation is an escape; before anything else it is a backslash. */
const ESCAPE = /\\([!-/:-@[-`{-~])/g;

/**
 * Removes what Markdown adds around and inside a destination: the angle brackets that allow
 * spaces ("<my file.md>") and the backslashes of escapes ("a\(1\).png").
 */
export function destination(raw: string): string {
  let value = raw.trim();
  if (value.length >= 2 && value.startsWith('<') && value.endsWith('>')) value = value.slice(1, -1).trim();
  return value.replace(ESCAPE, '$1');
}

/** The address a link leads to. Written without a scheme, "www.example.com" is a web address. */
export function normalizeHref(raw: string): string {
  const href = destination(raw);
  return /^www\./i.test(href) ? `https://${href}` : href;
}
