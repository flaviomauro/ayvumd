// What goes into and comes out of the PlantUML engine, as text. Nothing here touches the page.

/**
 * The files the engine asks for when a diagram uses a theme or an icon. They are shipped next to
 * it; the rest of PlantUML's standard library (C4, the icons of cloud providers...) is not.
 */
export const PLANTUML_EXTRA_FILES: readonly string[] = ['themes.js', 'emoji.js', 'openiconic.js'];

/** A line that opens a diagram: "@startuml", "@startmindmap", "@startgantt"... */
const START = /^[ \t]*@start[a-z]+\b/im;

export interface PlantUmlSource {
  lines: string[];
  /** Lines put before the code of the document, to be discounted from the line an error names. */
  added: number;
}

/**
 * The code of a block as the engine wants it. A block may leave "@startuml" and "@enduml" out,
 * as most Markdown tools allow; they are added then.
 */
export function plantUmlSource(code: string): PlantUmlSource {
  const lines = code.replace(/\r\n?/g, '\n').split('\n');
  if (START.test(code)) return { lines, added: 0 };
  return { lines: ['@startuml', ...lines, '@enduml'], added: 1 };
}

const ENTITIES: Readonly<Record<string, string>> = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" };

function decodeXml(text: string): string {
  return text.replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z]+));/gi, (whole, decimal?: string, hex?: string, name?: string) => {
    if (name) return ENTITIES[name.toLowerCase()] ?? whole;
    const code = Number.parseInt(decimal ?? hex ?? '', decimal ? 10 : 16);
    return Number.isInteger(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
  });
}

/** The pieces of text a drawing shows, in the order they are written in it. */
function textsOf(svg: string): string[] {
  const texts: string[] = [];
  for (const match of svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)) texts.push(decodeXml(match[1]!));
  return texts;
}

/**
 * The engine answers a mistake in the code with a picture of the mistake: the code up to the
 * line it could not read and, below it, what is wrong. This reads that picture and returns the
 * message, so that it is shown as the editor shows every other problem; null for a real drawing.
 */
export function plantUmlError(svg: string, added = 0): string | null {
  const texts = textsOf(svg);
  if (texts.some((text) => /\bhas crashed\b/.test(text))) return 'PlantUML could not draw this diagram.';
  // The picture of a mistake opens with the version of the engine and the place of the mistake.
  const where = texts.slice(0, 2).findIndex((text) => /^\[From .*\(line \d+\) \]$/.test(text));
  if (where < 0) return null;
  const line = Number(/\(line (\d+)\)/.exec(texts[where]!)![1]) - added;
  const said = texts
    .slice(where + 1)
    .map((text) => text.trim())
    .filter((text) => text !== '');
  const message = said[said.length - 1] ?? '';
  return line > 0 ? `Line ${line}: ${message}` : message;
}

/** What a failed call reports, without the name of the internal error class in front. */
export function plantUmlFailure(message: string): string {
  return message.replace(/^(?:[A-Za-z_$][\w$]*\.)+[A-Za-z_$][\w$]*(?:Exception|Error):\s*/, '').trim() || message.trim();
}

export interface PlantUmlPicture {
  /** The drawing as the address of an image. */
  url: string;
  width: number;
  height: number;
}

/**
 * The drawing as a picture. Shown as an image, nothing inside it can run, load anything or be
 * clicked, whatever the code of the diagram asked for (links, for example).
 */
export function plantUmlPicture(svg: string): PlantUmlPicture | null {
  const root = /^\s*(?:<\?xml[^>]*\?>\s*)?<svg\b([^>]*)>/.exec(svg);
  if (!root || !/\bxmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(root[1]!)) return null;
  const size = (name: string): number => {
    const value = Number(new RegExp(`\\b${name}="(\\d+(?:\\.\\d+)?)(?:px)?"`).exec(root[1]!)?.[1]);
    return Number.isFinite(value) && value > 0 ? value : 0;
  };
  return { url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, width: size('width'), height: size('height') };
}
