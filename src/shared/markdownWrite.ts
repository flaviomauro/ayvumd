// Writes small pieces of Markdown: a link, an image, a video. Text in, text out.

/**
 * A title as the text of a link or the description of an image. What Markdown would read as
 * syntax is escaped, so that the title is shown exactly as it is.
 */
export function escapeLinkText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[\\`*[\]<]/g, '\\$&')
    // An underscore inside a word is only an underscore; at the edge of a word it would start emphasis.
    .replace(/(?<![\p{L}\p{N}])_|_(?![\p{L}\p{N}])/gu, '\\_')
    .replace(/&(?=#?\w+;)/g, '\\&');
}

/** True when the parentheses of a target would end the link before its end. */
function unbalanced(target: string): boolean {
  let depth = 0;
  for (const char of target) {
    if (char === '(') depth += 1;
    else if (char === ')' && --depth < 0) return true;
  }
  return depth > 0;
}

/**
 * A path or an address as the target of a link. Markdown reads a target up to the first space,
 * so one with spaces (or with parentheses that do not pair up) goes between angle brackets.
 */
export function linkDestination(target: string): string {
  const bracketed = target.startsWith('<') || /[\s\u0000-\u001f\u007f]/.test(target) || unbalanced(target);
  return bracketed ? `<${target.replace(/[\\<>]/g, '\\$&')}>` : target.replace(/\\/g, '\\\\');
}

export function markdownLink(text: string, target: string): string {
  return `[${escapeLinkText(text)}](${linkDestination(target)})`;
}

export function markdownImage(description: string, target: string): string {
  return `![${escapeLinkText(description)}](${linkDestination(target)})`;
}

/** A web address shown as itself. */
export function markdownAutolink(url: string): string {
  // Between angle brackets an address may hold neither spaces nor angle brackets.
  return /[\s<>]/.test(url) ? markdownLink(url, url) : `<${url}>`;
}

function escapeAttribute(value: string): string {
  return value.replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]!);
}

/**
 * A video as Markdown allows it: the HTML element, on a line of its own. Other Markdown tools
 * show it as a player too.
 */
export function videoElement(source: string, title: string): string {
  const name = title.trim() === '' ? '' : ` title="${escapeAttribute(title.replace(/\s+/g, ' ').trim())}"`;
  return `<video src="${escapeAttribute(source)}" controls${name}></video>`;
}
