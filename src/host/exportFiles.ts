// What the extension knows about the files of an export: which files are pictures a page can
// hold, how much of them one export takes, and what the exported file is called. No dependency on
// the VS Code API.
import { toBase64 } from '../shared/base64';
import { fileName, withoutExtension } from './links';

/** The largest picture put inside an exported page; a larger one stays a file beside it. */
export const MAX_EXPORT_IMAGE_BYTES = 8 * 1024 * 1024;
/** The most pictures one exported page holds, all together. */
export const MAX_EXPORT_IMAGES_BYTES = 48 * 1024 * 1024;

const IMAGE_TYPES: ReadonlyMap<string, string> = new Map([
  ['png', 'image/png'],
  ['jpg', 'image/jpeg'],
  ['jpeg', 'image/jpeg'],
  ['gif', 'image/gif'],
  ['webp', 'image/webp'],
  ['bmp', 'image/bmp'],
  ['avif', 'image/avif'],
  ['svg', 'image/svg+xml'],
]);

/** What kind of picture a file is, told by its name: the kinds the editor shows. Undefined for a file that is no picture. */
export function imageType(path: string): string | undefined {
  const dot = path.lastIndexOf('.');
  return dot < 0 || path.indexOf('/', dot) >= 0 ? undefined : IMAGE_TYPES.get(path.slice(dot + 1).toLowerCase());
}

/** The bytes of a picture as an address that holds them. */
export function dataAddress(type: string, bytes: Uint8Array): string {
  return `data:${type};base64,${toBase64(bytes)}`;
}

export type PictureFormat = 'png' | 'svg';

const PNG_START = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** True for bytes that start the way a PNG file does. */
export function isPng(bytes: Uint8Array): boolean {
  return bytes.length > PNG_START.length && PNG_START.every((byte, index) => bytes[index] === byte);
}

/** True for text that is one SVG picture, from its first mark to its last. */
export function isSvg(text: string): boolean {
  return /^<svg[\s>]/.test(text) && /<\/svg>\s*$/.test(text);
}

/**
 * The name a diagram saved as a picture is given: the name of the document, `word` ("diagram",
 * in the language of VS Code) and which of the diagrams of the document it is.
 */
export function pictureName(path: string, word: string, index: number, format: PictureFormat): string {
  return `${withoutExtension(fileName(path)) || 'document'}-${word}-${index}.${format}`;
}

/** The kind of picture a file is saved as, told by the name the user gave it: a PNG, unless the name says SVG or there is no PNG to save. */
export function pictureFormat(path: string, hasPng: boolean): PictureFormat {
  return !hasPng || /\.svg$/i.test(path) ? 'svg' : 'png';
}

/** The name an exported document is given: the name of its file, as a page ("notes.md" gives "notes.html") or as a PDF ("notes.pdf"). */
export function exportName(path: string, as: 'html' | 'pdf' = 'html'): string {
  return `${withoutExtension(fileName(path)) || 'document'}.${as}`;
}
