// Puts an export together in the page: what the document needs is drawn here (the diagrams, the
// formulas), loaded here (the languages of its blocks of code) or asked of the extension (the
// pictures of the project), and the page of exportHtml.ts is written with it.
import type { Parser } from '@lezer/common';
import { colourer } from './codeColours';
import { paperPicture, svgAddress } from './diagrams';
import { exportHtml, exportNeeds, headingTitle, type Drawing, type ExportOptions } from './exportHtml';
import { parseFrontMatter } from './frontMatter';
import { codeLanguageNamed } from './language';
import type { WriterContext } from './markdownHtml';
import { mathMarkup, mathStyles } from './math';
import { guarded } from '../shared/parseGuard';

export interface ExportJob {
  /** The document without its front matter. */
  markdown: string;
  /** The front matter, from its first line to its last, when the document has one. */
  frontMatter: string | null;
  context: WriterContext;
  texts: ExportOptions['texts'];
  /** The language the page is said to be in. */
  language: string;
  /** The name of the page when the document gives itself none: the name of its file. */
  fallbackTitle: string;
  /**
   * Asks the extension for pictures of the project, by the addresses the document has for them:
   * each comes back as an address that holds the picture ("data:…"), or null when it was not read.
   */
  images(addresses: string[]): Promise<readonly (string | null)[]>;
  /** For a page made to be turned into a PDF (see `ExportOptions.pdf`); left out for a page of its own. */
  pdf?: ExportOptions['pdf'];
  /** Whether the exported HTML page may load remote https: pictures and videos. */
  remoteImages?: ExportOptions['remoteImages'];
}

/** The title the front matter gives the document, when it has a plain one. */
function frontMatterTitle(block: string | null): string {
  if (block === null) return '';
  const row = parseFrontMatter(block)?.rows.find((candidate) => candidate.depth === 0 && candidate.key?.text.toLowerCase() === 'title');
  return row?.value.kind === 'scalar' ? row.value.scalar.text.trim() : '';
}

const keyOf = (first: string, second: string | boolean): string => `${String(second)}\n${first}`;

/** The document as a page of its own: the text of an HTML file. */
export async function buildExport(job: ExportJob): Promise<string> {
  const { markdown, context } = job;
  const options: ExportOptions = {
    ...context,
    title: frontMatterTitle(job.frontMatter) || headingTitle(markdown, context.math) || job.fallbackTitle,
    language: job.language,
    texts: job.texts,
    ...(job.pdf ? { pdf: job.pdf } : {}),
    ...(job.remoteImages !== undefined ? { remoteImages: job.remoteImages } : {}),
  };
  const needs = exportNeeds(markdown, options);

  const images = new Map<string, string>();
  const drawings = new Map<string, Drawing>();
  const formulas = new Map<string, string>();
  const read = async (): Promise<void> => {
    if (needs.images.length === 0) return;
    const answers = await job.images(needs.images);
    needs.images.forEach((address, index) => {
      const data = answers[index];
      // Only an address that holds a picture is written where a picture goes.
      if (typeof data === 'string' && data.startsWith('data:image/')) images.set(address, data);
    });
  };
  const draw = async (): Promise<void> => {
    // One after another: the engines draw one diagram at a time anyway.
    for (const { kind, code } of needs.diagrams) {
      const picture = await paperPicture(kind, code);
      if (picture) drawings.set(keyOf(code, kind), { url: svgAddress(picture.svg), width: picture.width, height: picture.height });
    }
  };
  const write = async (): Promise<void> => {
    for (const { tex, display } of needs.formulas) {
      const markup = await mathMarkup(tex, display);
      if (markup !== null) formulas.set(keyOf(tex, display), markup);
    }
  };
  const parsers = new Map<string, Parser>();
  const load = async (name: string): Promise<void> => {
    // The languages are the ones of the editor, by the names it knows them by, and their parsers
    // are guarded as the editor's are: a block has its colours in the page when it has them here.
    const description = codeLanguageNamed(name);
    if (!description) return;
    try {
      parsers.set(name, guarded((description.support ?? (await description.load())).language.parser));
    } catch {
      // The blocks of a language that does not load are written without colours.
    }
  };
  await Promise.all([read(), draw(), write(), ...needs.languages.map(load)]);

  return exportHtml(markdown, options, {
    code: colourer(parsers),
    // The drawings of the formulas are made by the style sheet of the library: it goes with them.
    formulaStyle: formulas.size > 0 ? await mathStyles() : '',
    image: (address) => images.get(address) ?? null,
    diagram: (kind, code) => drawings.get(keyOf(code, kind)) ?? null,
    formula: (tex, display) => formulas.get(keyOf(tex, display)) ?? null,
  });
}
