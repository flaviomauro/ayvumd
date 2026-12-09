// Just enough of a tree of HTML for the tests of what a paste becomes: elements and text, built
// by hand. In the editor the tree comes from the browser, which parses the HTML of the clipboard.
import type { HtmlNode } from '../../src/webview/pasteHtml';

export function text(value: string): HtmlNode {
  return { nodeType: 3, nodeName: '#text', nodeValue: value, childNodes: [] };
}

/** An element. Attributes are given as an object; children are nodes or plain text. */
export function el(name: string, ...content: (HtmlNode | string | Record<string, string>)[]): HtmlNode {
  const attributes: Record<string, string> = {};
  const childNodes: HtmlNode[] = [];
  for (const item of content) {
    if (typeof item === 'string') childNodes.push(text(item));
    else if ('nodeType' in item) childNodes.push(item as HtmlNode);
    else Object.assign(attributes, item);
  }
  return {
    nodeType: 1,
    nodeName: name.toUpperCase(),
    nodeValue: null,
    childNodes,
    getAttribute: (attribute: string) => attributes[attribute.toLowerCase()] ?? null,
  };
}

/** A comment, which a browser keeps in the tree. */
export function comment(value: string): HtmlNode {
  return { nodeType: 8, nodeName: '#comment', nodeValue: value, childNodes: [] };
}

/** The body of a pasted page. */
export function body(...content: (HtmlNode | string)[]): HtmlNode {
  return el('body', ...content);
}
