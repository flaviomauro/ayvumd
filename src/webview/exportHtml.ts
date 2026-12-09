// "Export to HTML": the document written as one page a browser opens by itself, with its style
// sheet, its pictures and its diagrams inside it.
//
// The page is written by the writer of markdownHtml.ts, with what a page of its own can have and
// a copy cannot: links to the sections of the document and to files beside it, pictures of the
// project (handed in as data), diagrams and formulas drawn, sections that open and close. Nothing
// in the page runs: it has no script, and it says so itself in a security policy, so that a
// browser would refuse one even if it were there. A formula is the drawing the library makes of
// it, which is text; the style sheet that shows it is handed in with it.
import type { SyntaxNode, Tree } from '@lezer/common';
import { collectHeadings, findHeading, type Heading } from '../shared/headings';
import { MAX_READ_IMAGES, type PdfPaper } from '../shared/protocol';
import { destination, normalizeHref } from './destination';
import type { DiagramKind } from './diagrams';
import type { AlertKind } from './livePreview/alerts';
import {
  escapeAttribute,
  escapeText,
  HtmlWriter,
  isOneWord,
  parseMarkdown,
  webAddress,
  type ImageNode,
  type NoteNode,
  type WriterContext,
} from './markdownHtml';
import type { Align } from './htmlSubset';
import { looksLikeVideo, parseVideo } from './video';

export interface ExportOptions extends WriterContext {
  /** The name a browser shows for the page. */
  title: string;
  /** The language the document says it is written in, as a browser names it ("pt-BR"); empty when it does not say. */
  language: string;
  /** What the page says by itself: next to a diagram, on the way back from a note, for a section without a name. */
  texts: { diagram: string; back: string; details: string };
  /**
   * For a page made to be turned into a PDF, and not to be opened in a browser: the paper it is
   * for, and whether its pictures of the web (https only, as in the editor) are fetched when the
   * PDF is made. Such a page is read where it is not kept: it names no file beside it, its
   * sections are all open, and it is told to load nothing but what it holds. Left out for a page
   * of its own.
   */
  pdf?: { paper: PdfPaper; remoteImages: boolean };
  /**
   * Whether the page may load the pictures and videos of the web (https only, as in the editor).
   * Follows the setting that turns remote images on; left out, they are allowed. Not used by a PDF,
   * which has its own `pdf.remoteImages`.
   */
  remoteImages?: boolean;
}

/** A drawing as the address of a picture that holds it, with its size when known (0 otherwise). */
export interface Drawing {
  url: string;
  width: number;
  height: number;
}

/** What the page is given from outside the text: nothing here reads a file or draws. */
export interface ExportResources {
  /** A picture of the project, named as the document names it: an address that holds it ("data:…"), or null when it was not read. */
  image(address: string): string | null;
  /** A diagram drawn, or null when it could not be. */
  diagram(kind: DiagramKind, code: string): Drawing | null;
  /** A formula drawn, as the text of what shows it, or null when it could not be drawn. */
  formula(tex: string, display: boolean): string | null;
  /** The style sheet the drawings of the formulas need; it is part of the page when a formula is. */
  formulaStyle?: string;
  /**
   * The code of a block with the colours of its language, as what its element holds (see
   * codeColours.ts), or null when the language is not known. `language` is the name the block
   * gives, in small letters. Without it no block has colours.
   */
  code?(language: string, code: string): string | null;
}

/** What a document needs from outside to be exported: each thing once. */
export interface ExportNeeds {
  images: string[];
  diagrams: { kind: DiagramKind; code: string }[];
  formulas: { tex: string; display: boolean }[];
  /** The names its blocks of code give their languages, in small letters. */
  languages: string[];
}

/** The most of each that one export asks for: what is beyond stays as an address, or as text. */
export const MAX_EXPORT_IMAGES = MAX_READ_IMAGES;
export const MAX_EXPORT_DIAGRAMS = 200;
export const MAX_EXPORT_FORMULAS = 2000;
export const MAX_EXPORT_LANGUAGES = 60;
/** The longest block of code that gets colours, and the most code one page colours: beyond them a block is plain. */
export const MAX_COLOURED_BLOCK = 100_000;
export const MAX_COLOURED_LENGTH = 1_000_000;

const SCHEME = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
/** A picture written into the document itself. */
const DATA_IMAGE = /^data:image\/(?:png|jpe?g|gif|webp|bmp|avif|svg\+xml)[;,]/i;
/** The arrow that leads back from a note. Written by its number: this file holds only plain characters. */
const BACK = String.fromCodePoint(0x21a9);

function decoded(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * A path of the project as the page may write it: one that leads from the document, kept as
 * written, which holds while the page is beside it. Null for an address of another kind (one
 * with a scheme, a drive of Windows, another machine).
 */
export function localAddress(raw: string): string | null {
  const href = normalizeHref(raw).replace(/\\/g, '/');
  if (href === '' || href.startsWith('#') || href.startsWith('//') || SCHEME.test(href)) return null;
  const written = href.replace(/ /g, '%20');
  return isOneWord(written) ? written : null;
}

class ExportWriter extends HtmlWriter {
  private readonly headings: Heading[];
  private readonly anchors = new Map<number, string>();
  /** The notes referred to so far, and the notes written so far: the first of each is where the other leads. */
  private readonly referred = new Set<number>();
  /** The sections open at this point, and how many of them were open where the blocks being written started. */
  private open = 0;
  private floor = 0;
  /** True once a formula was written as a drawing: the page then needs the style sheet that draws it. */
  drewFormulas = false;
  /** How much code got colours so far. */
  private colouredLength = 0;

  constructor(
    source: string,
    private readonly options: ExportOptions,
    private readonly resources: ExportResources,
    tree: Tree,
  ) {
    super(source, options);
    this.headings = collectHeadings(tree, (from, to) => source.slice(from, to));
    for (const heading of this.headings) this.anchors.set(heading.from, heading.anchor);
  }

  /** Where a link leads, as the page may write it; null when it leads nowhere a page of its own can go. */
  private address(raw: string): string | null {
    const web = webAddress(raw);
    if (web) return web;
    const href = normalizeHref(raw);
    if (href.startsWith('#')) {
      // A section of this document: by the anchor its heading has in the page.
      const heading = findHeading(this.headings, decoded(href.slice(1)));
      return heading ? `#${heading.anchor}` : isOneWord(href) ? href : null;
    }
    // A PDF is not beside the files of the document: a path from the document would lead nowhere.
    return this.options.pdf ? null : localAddress(raw);
  }

  protected override link(href: string, inner: string): string {
    const address = this.address(href);
    return address ? `<a href="${escapeAttribute(address)}">${inner}</a>` : inner;
  }

  protected override picture(node: ImageNode): string {
    const written = normalizeHref(node.src);
    const { pdf } = this.options;
    let src: string | null;
    if (DATA_IMAGE.test(written)) src = isOneWord(written) ? written : null;
    // Of the addresses that say what they are, only those of the web are pictures to show. What
    // makes a PDF fetches them only where the editor would, and only as the editor would.
    else if (SCHEME.test(written)) src = /^https:/i.test(written) && (pdf ? pdf.remoteImages : this.options.remoteImages ?? true) ? webAddress(node.src) : null;
    // A picture of the project: inside the page when it was read; by its path otherwise, which a PDF cannot follow.
    else src = localAddress(node.src) === null ? null : (this.resources.image(destination(node.src)) ?? (pdf ? null : localAddress(node.src)));
    return src ? this.imageElement(src, node) : this.imageText(node);
  }

  protected override noteMark(node: NoteNode): string {
    const first = !this.referred.has(node.number);
    this.referred.add(node.number);
    return `<sup class="footnote-ref"><a href="#fn:${node.number}"${first ? ` id="fnref:${node.number}"` : ''}>${node.number}</a></sup>`;
  }

  protected override noteElement(number: number, inner: string, rest: string): string {
    const back = `<a class="footnote-back" href="#fnref:${number}" aria-label="${escapeAttribute(this.options.texts.back)}">${BACK}</a>`;
    const opening = `<sup>${number}</sup>${inner === '' ? '' : ` ${inner}`} ${back}`;
    // A note of one paragraph is that paragraph; a longer one is a part of the page that holds its blocks.
    return rest === '' ? `<p class="footnote" id="fn:${number}">${opening}</p>` : `<div class="footnote" id="fn:${number}"><p>${opening}</p>\n${rest}</div>`;
  }

  /** The notes are a part of the page of their own, at its end, set apart by a line. */
  protected override withNotes(body: string, notes: readonly string[]): string {
    return `${body === '' ? '' : `${body}\n`}<div class="footnotes">\n${notes.join('\n')}\n</div>`;
  }

  private drawn(tex: string, display: boolean): string | null {
    const drawing = this.resources.formula(tex, display);
    if (drawing !== null) this.drewFormulas = true;
    return drawing;
  }

  protected override formula(tex: string, display: boolean): string {
    return this.drawn(tex, display) ?? super.formula(tex, display);
  }

  protected override formulaBlock(tex: string): string {
    const drawing = this.drawn(tex, true);
    return drawing ? `<div class="math">${drawing}</div>` : super.formulaBlock(tex);
  }

  protected override headingElement(node: SyntaxNode, level: number, inner: string): string {
    const anchor = this.anchors.get(node.from);
    return `<h${level}${anchor ? ` id="${escapeAttribute(anchor)}"` : ''}>${inner}</h${level}>`;
  }

  protected override task(ticked: boolean, inner: string): string {
    return `<input type="checkbox" disabled${ticked ? ' checked' : ''}> ${inner}`;
  }

  protected override item(inner: string, task: boolean): string {
    return task ? `<li class="task">${inner}</li>` : `<li>${inner}</li>`;
  }

  protected override fenced(language: string, code: string): string {
    const word = language.toLowerCase();
    const kind: DiagramKind | null = word === 'mermaid' ? 'mermaid' : word === 'plantuml' || word === 'puml' ? 'plantuml' : null;
    if (kind && code.trim() !== '') {
      const drawing = this.resources.diagram(kind, code);
      if (drawing) {
        const size = drawing.width > 0 && drawing.height > 0 ? ` width="${Math.round(drawing.width)}" height="${Math.round(drawing.height)}"` : '';
        return `<figure class="diagram"><img src="${escapeAttribute(drawing.url)}" alt="${escapeAttribute(this.options.texts.diagram)}"${size}></figure>`;
      }
    }
    if (word === 'math' && this.options.math && code.trim() !== '') return this.formulaBlock(code.trim());
    // The name of a kind of diagram is not the name of a language of code.
    return (kind ? null : this.coloured(language, code)) ?? super.fenced(language, code);
  }

  /**
   * A block of code with the colours of its language. Null when it names no language, when its
   * language is not known, and when it is beyond what one page colours.
   */
  private coloured(language: string, code: string): string | null {
    if (language === '' || code.trim() === '') return null;
    if (code.length > MAX_COLOURED_BLOCK || this.colouredLength + code.length > MAX_COLOURED_LENGTH) return null;
    const inner = this.resources.code?.(language.toLowerCase(), code) ?? null;
    if (inner === null) return null;
    this.colouredLength += code.length;
    return this.codeBlock(language, inner);
  }

  protected override alert(kind: AlertKind, title: string, inner: string): string {
    // One of five names, never a name taken from the document.
    return `<div class="alert alert-${kind}"><p class="alert-title">${escapeText(title)}</p>${inner}</div>`;
  }

  protected override cell(tag: 'th' | 'td', align: Align, inner: string, spans = ''): string {
    return `<${tag}${spans}${align === '' ? '' : ` style="text-align:${align}"`}>${inner}</${tag}>`;
  }

  protected override tableBox(inner: string, centered: boolean): string {
    return `<table${centered ? ' class="centered"' : ''}>${inner}</table>`;
  }

  protected override tableElement(head: string, body: string): string {
    return `<table><thead>${head}</thead>${body === '' ? '' : `<tbody>${body}</tbody>`}</table>`;
  }

  private summary(written: string | null): string {
    return `<summary>${written === null || written.trim() === '' ? escapeText(this.options.texts.details) : written}</summary>`;
  }

  /** How a section starts: open when the document has it open, and always on paper, where nothing opens it. */
  private details(open: boolean): string {
    return `<details${open || this.options.pdf ? ' open' : ''}>`;
  }

  protected override section(summary: string | null, inner: string, open: boolean): string {
    return `${this.details(open)}${this.summary(summary)}${inner}</details>`;
  }

  protected override sectionStart(summary: string, open: boolean): string {
    this.open += 1;
    return `${this.details(open)}${this.summary(summary)}`;
  }

  protected override sectionEnd(): string {
    // One that ends nothing that started among these blocks is not written.
    if (this.open <= this.floor) return '';
    this.open -= 1;
    return '</details>';
  }

  /**
   * A video element alone on its lines, written as the editor shows one: a player, of a file
   * beside the page or of the web. Null for text that is anything else.
   */
  private video(text: string): string | null {
    if (!looksLikeVideo(text)) return null;
    const video = parseVideo(text);
    if (!video) return null;
    const web = webAddress(video.source);
    // On a page of its own a video of the web plays only over https and only where remote media are on.
    const remote = this.options.pdf ? /^https?:/i.test(web ?? '') : /^https:/i.test(web ?? '') && (this.options.remoteImages ?? true);
    const src = web ? (remote ? web : null) : localAddress(video.source);
    if (!src) return null;
    if (this.options.pdf) {
      // Paper plays nothing: a video of the web is a link to it, and one of the project its name.
      const named = escapeText(video.title === '' ? src : video.title);
      return web ? `<p><a href="${escapeAttribute(src)}">${named}</a></p>` : `<p>${named}</p>`;
    }
    const title = video.title === '' ? '' : ` title="${escapeAttribute(video.title)}"`;
    return `<video controls src="${escapeAttribute(src)}"${title}></video>`;
  }

  /** A video on one line is read as a paragraph; on more than one, as a block of HTML. */
  protected override paragraph(node: SyntaxNode, from: number, tight: boolean): string {
    return this.video(this.source.slice(from, node.to)) ?? super.paragraph(node, from, tight);
  }

  protected override html(node: SyntaxNode): string {
    return this.video(this.unquoted(node)) ?? super.html(node);
  }

  override blocks(parent: SyntaxNode, from = parent.from, tight = false): string {
    const floor = this.floor;
    this.floor = this.open;
    let out = super.blocks(parent, from, tight);
    // A section that started among these blocks ends with them at the latest.
    for (; this.open > this.floor; this.open -= 1) out += '</details>';
    this.floor = floor;
    return out;
  }
}

/**
 * How the page looks: the colours and sizes of a plain document, light or dark as the reader's
 * system is, and on paper always dark on white. A diagram is a picture drawn for a light page,
 * so in the dark it stands on a light card.
 */
/**
 * The colours of the words of code, for a light page and for a dark one: each stands out from the
 * background of a block of code. On paper they are the ones of the light page, which are dark.
 */
const CODE_LIGHT = '--code-keyword:#cf222e;--code-string:#0a3069;--code-constant:#0550ae;--code-type:#953800;--code-function:#6639ba;--code-tag:#116329';
const CODE_DARK = '--code-keyword:#ff7b72;--code-string:#a5d6ff;--code-constant:#79c0ff;--code-type:#ffa657;--code-function:#d2a8ff;--code-tag:#7ee787';
/** The colours of a light page: the ones a PDF has, too. */
const LIGHT = `--fg:#1f2328;--muted:#59636e;--bg:#fff;--border:#d1d9e0;--soft:#f6f8fa;--link:#0969da;--note:#0969da;--tip:#1a7f37;--important:#8250df;--warning:#9a6700;--caution:#cf222e;${CODE_LIGHT}`;

const STYLE = `
:root{color-scheme:light dark;${LIGHT}}
@media (prefers-color-scheme:dark){:root{--fg:#e6edf3;--muted:#9198a1;--bg:#0d1117;--border:#3d444d;--soft:#151b23;--link:#4493f8;--note:#4493f8;--tip:#3fb950;--important:#ab7df8;--warning:#d29922;--caution:#f85149;${CODE_DARK}}}
@media print{:root{--fg:#000;--muted:#444;--bg:#fff;--border:#bbb;--soft:#f4f4f4;--link:#000;--note:#000;--tip:#000;--important:#000;--warning:#000;--caution:#000;${CODE_LIGHT}}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif;overflow-wrap:break-word}
main{max-width:860px;margin:0 auto;padding:32px 24px 64px}
h1,h2,h3,h4,h5,h6{margin:1.5em 0 .6em;line-height:1.25}
h1{font-size:2em}h2{font-size:1.5em}h3{font-size:1.25em}h4{font-size:1em}h5{font-size:.875em}h6{font-size:.85em;color:var(--muted)}
h1,h2{padding-bottom:.3em;border-bottom:1px solid var(--border)}
main>:first-child{margin-top:0}
p,ul,ol,pre,table,blockquote,figure,details,.alert,.math,.footnote{margin:0 0 1em}
a{color:var(--link)}
img,video{max-width:100%;height:auto}
code,pre{font-family:ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,"Liberation Mono",monospace;font-size:.875em}
code{padding:.15em .35em;border-radius:6px;background:var(--soft)}
pre{padding:16px;overflow:auto;border-radius:6px;background:var(--soft);line-height:1.45}
pre code{padding:0;background:none;font-size:1em}
.tok-keyword{color:var(--code-keyword)}
.tok-string{color:var(--code-string)}
.tok-number,.tok-atom,.tok-property{color:var(--code-constant)}
.tok-comment{color:var(--muted);font-style:italic}
.tok-type{color:var(--code-type)}
.tok-function{color:var(--code-function)}
.tok-meta{color:var(--code-tag)}
kbd{padding:.1em .4em;border:1px solid var(--border);border-bottom-width:2px;border-radius:6px;background:var(--soft);font:.85em ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
mark{background:#fff8c5;color:#1f2328}
table{display:block;width:max-content;max-width:100%;overflow:auto;border-collapse:collapse}
th,td{padding:6px 13px;border:1px solid var(--border)}
th{background:var(--soft);font-weight:600}
table.centered{margin-left:auto;margin-right:auto}
caption{padding:.3em 0;color:var(--muted);font-size:.9em}
th>:last-child,td>:last-child{margin-bottom:0}
blockquote{padding:0 1em;border-left:.25em solid var(--border);color:var(--muted)}
blockquote>:last-child,.alert>:last-child,li>:last-child,details>:last-child,.footnote>:last-child{margin-bottom:0}
.alert{padding:.5em 1em;border-left:.25em solid var(--kind)}
.alert-title{margin-bottom:.4em;color:var(--kind);font-weight:600}
.alert-note{--kind:var(--note)}.alert-tip{--kind:var(--tip)}.alert-important{--kind:var(--important)}.alert-warning{--kind:var(--warning)}.alert-caution{--kind:var(--caution)}
ul,ol{padding-left:2em}
li.task{list-style:none}
li.task>input:first-child,li.task>p:first-child>input:first-child{margin:0 .5em 0 -1.4em;vertical-align:middle}
hr{height:1px;margin:1.5em 0;border:0;background:var(--border)}
figure.diagram{text-align:center}
.math{overflow:auto;text-align:center}
.math .katex-display{margin:0}
sup{line-height:0}
.footnotes{margin-top:2em;padding-top:1em;border-top:1px solid var(--border)}
.footnotes>:last-child{margin-bottom:0}
.footnote{font-size:.9em;color:var(--muted)}
.footnote-ref a,.footnote-back{text-decoration:none}
summary{cursor:pointer;font-weight:600}
details>summary+*{margin-top:.6em}
:target{scroll-margin-top:1em}
@media (prefers-color-scheme:dark){figure.diagram img{padding:8px;border-radius:6px;background:#fff}}
@media print{main{max-width:none;padding:0}pre,table,figure,.alert,blockquote{break-inside:avoid}h1,h2,h3,h4,h5,h6{break-after:avoid}figure.diagram img{padding:0}pre{white-space:pre-wrap;overflow-wrap:anywhere}table{display:table;width:auto}tr{break-inside:avoid}}
`.trim();

/** The sizes of paper a PDF may be made for, as a style sheet names them. */
const PAPERS: Readonly<Record<PdfPaper, string>> = { A4: 'A4', Letter: 'letter' };

/**
 * What a page made for a PDF adds to the style sheet: the paper and its margins, with the number
 * of each page at the bottom (where the browser that makes the PDF knows how), and the colours of
 * the light page in place of black on white, backgrounds included: a PDF is read on a screen more
 * often than it is printed.
 */
function pdfStyle(paper: PdfPaper): string {
  return [
    `@page{size:${PAPERS[paper]};margin:18mm 16mm 20mm;@bottom-center{content:counter(page) " / " counter(pages);font:9pt -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;color:#59636e}}`,
    `@media print{:root{${LIGHT}}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-size:14px}}`,
  ].join('\n');
}

/**
 * What a browser is told the page may do: load pictures and videos (the ones inside it, the ones
 * beside it and the ones of the web), use the style sheets written in it and the fonts written
 * in them. Nothing else: no script, no frame, no form, no file of fonts and no connection.
 */
export function exportPolicy(remoteImages: boolean): string {
  // Never plain `http:`: a page that reaches out unencrypted can be read and altered on the way.
  const web = remoteImages ? ' https:' : '';
  return `default-src 'none'; img-src data:${web} file:; media-src${web} file:; style-src 'unsafe-inline'; font-src data:`;
}

/** The policy of a page that may load the pictures and videos of the web. */
export const EXPORT_POLICY = exportPolicy(true);

/**
 * What the browser that makes a PDF is told the page may do: show the pictures it holds and,
 * only where the editor would load them, the ones of the web over https. No file, no video, no
 * script and no connection.
 */
export function pdfPolicy(remoteImages: boolean): string {
  return `default-src 'none'; img-src data:${remoteImages ? ' https:' : ''}; style-src 'unsafe-inline'; font-src data:`;
}

/** Said in the page of the style sheet that draws its formulas: whose it is, and under which terms it is passed on. */
const FORMULA_NOTICE = '/* Formulas are drawn by the style sheet and the fonts of KaTeX: MIT License and SIL Open Font License 1.1. */';

/** The style sheet of the formulas as a part of the page; nothing for one that would end the part it is written in. */
function formulaSheet(style: string | undefined): string {
  return style === undefined || style.trim() === '' || /<\/style/i.test(style) ? '' : `<style>\n${FORMULA_NOTICE}\n${style}\n</style>\n`;
}

function page(options: ExportOptions, body: string, formulas = ''): string {
  return `<!DOCTYPE html>
<html${options.language === '' ? '' : ` lang="${escapeAttribute(options.language)}"`}>
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${escapeAttribute(options.pdf ? pdfPolicy(options.pdf.remoteImages) : exportPolicy(options.remoteImages ?? true))}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeText(options.title)}</title>
<style>
${options.pdf ? `${STYLE}\n${pdfStyle(options.pdf.paper)}` : STYLE}
</style>
${formulas}</head>
<body>
<main>
${body}
</main>
</body>
</html>
`;
}

/** The document as a page of its own. `markdown` is the document without its front matter. */
export function exportHtml(markdown: string, options: ExportOptions, resources: ExportResources): string {
  const source = markdown.replace(/\r\n?/g, '\n');
  const tree = parseMarkdown(source, options.math);
  const writer = new ExportWriter(source, options, resources, tree);
  const body = writer.whole(tree);
  return page(options, body, writer.drewFormulas ? formulaSheet(resources.formulaStyle) : '');
}

/**
 * What has to be read, drawn and loaded before the document is exported: each picture, diagram,
 * formula and language of code once, in the order they come.
 */
export function exportNeeds(markdown: string, options: ExportOptions): ExportNeeds {
  const images = new Set<string>();
  const diagrams = new Map<string, { kind: DiagramKind; code: string }>();
  const formulas = new Map<string, { tex: string; display: boolean }>();
  const languages = new Set<string>();
  exportHtml(markdown, options, {
    code: (language) => {
      if (languages.size < MAX_EXPORT_LANGUAGES) languages.add(language);
      return null;
    },
    image: (address) => {
      if (images.size < MAX_EXPORT_IMAGES) images.add(address);
      return null;
    },
    diagram: (kind, code) => {
      if (diagrams.size < MAX_EXPORT_DIAGRAMS) diagrams.set(`${kind}\n${code}`, { kind, code });
      return null;
    },
    formula: (tex, display) => {
      if (formulas.size < MAX_EXPORT_FORMULAS) formulas.set(`${display ? 'D' : 'I'}${tex}`, { tex, display });
      return null;
    },
  });
  return { images: [...images], diagrams: [...diagrams.values()], formulas: [...formulas.values()], languages: [...languages] };
}

/** The name of the document as its text gives it: its first heading of the first level, or its first heading. Empty without one. */
export function headingTitle(markdown: string, math: boolean): string {
  const source = markdown.replace(/\r\n?/g, '\n');
  const headings = collectHeadings(parseMarkdown(source, math), (from, to) => source.slice(from, to));
  return (headings.find((heading) => heading.level === 1) ?? headings[0])?.text ?? '';
}
