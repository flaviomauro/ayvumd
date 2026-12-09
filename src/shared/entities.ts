// Character references of HTML ("&amp;", "&#233;"), as Markdown reads them in ordinary text.

/**
 * The names that are understood, with the number of the character each one stands for. A map,
 * so that only what is listed here is ever found: looked up in a plain object, a name such as
 * "constructor" would find what every object carries and give back something that is not text.
 */
const NAMED: ReadonlyMap<string, number> = new Map([
  ['amp', 0x26],
  ['lt', 0x3c],
  ['gt', 0x3e],
  ['quot', 0x22],
  ['apos', 0x27],
  ['nbsp', 0xa0],
  ['copy', 0xa9],
  ['reg', 0xae],
  ['trade', 0x2122],
  ['hellip', 0x2026],
  ['mdash', 0x2014],
  ['ndash', 0x2013],
  ['lsquo', 0x2018],
  ['rsquo', 0x2019],
  ['ldquo', 0x201c],
  ['rdquo', 0x201d],
  ['laquo', 0xab],
  ['raquo', 0xbb],
  ['bull', 0x2022],
  ['middot', 0xb7],
  ['times', 0xd7],
  ['deg', 0xb0],
  ['larr', 0x2190],
  ['uarr', 0x2191],
  ['rarr', 0x2192],
  ['darr', 0x2193],
  ['euro', 0x20ac],
]);

/** The character a reference such as "&amp;" stands for; a reference that is not known stays as written. */
export function decodeEntity(entity: string): string {
  const body = entity.slice(1, -1);
  if (body.startsWith('#')) {
    const code = body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
    return Number.isInteger(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
  }
  const code = NAMED.get(body);
  return code === undefined ? entity : String.fromCodePoint(code);
}

/** Text with every character reference in it replaced by its character: the value of an attribute, the text of an element. */
export function decodeEntities(text: string): string {
  return text.includes('&') ? text.replace(/&(?:#\d{1,7}|#[xX][0-9a-fA-F]{1,6}|[a-zA-Z][a-zA-Z0-9]{1,31});/g, decodeEntity) : text;
}
