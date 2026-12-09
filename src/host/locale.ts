// Which language the extension speaks, and which files hold its texts. No dependency on the VS
// Code API.
//
// The language is the one VS Code is shown in. VS Code translates the manifest itself (command
// titles, settings) from `package.nls.<language>.json`. The texts used by the code are chosen
// here, by the same rule, because VS Code knows one Spanish and this extension has eight: the
// Spanish of Latin America, in `bundle.l10n.es.json`, and what seven countries say differently,
// each in a file that holds those differences only. `vscode.l10n` reads a single file, named
// after the display language, so it could not tell them apart.

/** A translation: the text in the language, by the English text. */
export type Texts = ReadonlyMap<string, string>;

export interface Locale {
  /** BCP 47 tag of the language, e.g. "es-MX". */
  tag: string;
  /** Files of the `l10n` folder with its texts; a later file overrides the ones before it. */
  files: readonly string[];
}

/** American English: the texts as they are written in the code. */
export const ENGLISH: Locale = { tag: 'en-US', files: [] };

const SPANISH = 'bundle.l10n.es.json';

/** What every Spanish-speaking country without a file of its own gets. */
const LATIN_AMERICA: Locale = { tag: 'es-419', files: [SPANISH] };

/** The countries whose Spanish has a file of differences, by ISO 3166 code in lower case. */
const SPANISH_COUNTRIES: ReadonlyMap<string, Locale> = new Map(
  ['ar', 'cl', 'co', 'es', 'mx', 'pe', 'uy'].map((country): [string, Locale] => [
    country,
    { tag: `es-${country.toUpperCase()}`, files: [SPANISH, `bundle.l10n.es-${country}.json`] },
  ]),
);

/** The other translations, by display language of VS Code. */
const LANGUAGES: ReadonlyMap<string, Locale> = new Map<string, Locale>([
  ['pt-br', { tag: 'pt-BR', files: ['bundle.l10n.pt-br.json'] }],
  ['fr', { tag: 'fr', files: ['bundle.l10n.fr.json'] }],
  ['de', { tag: 'de', files: ['bundle.l10n.de.json'] }],
  ['it', { tag: 'it', files: ['bundle.l10n.it.json'] }],
]);

/** Every language the extension can speak. */
export const LOCALES: readonly Locale[] = [ENGLISH, ...LANGUAGES.values(), LATIN_AMERICA, ...SPANISH_COUNTRIES.values()];

interface Tag {
  language: string;
  /** Two-letter country, in lower case; empty when the tag names none ("es", "es-419"). */
  country: string;
}

/** Reads a language tag such as "es-MX", "es_mx" or "es-Latn-MX". Null for anything else. */
function parse(tag: unknown): Tag | null {
  if (typeof tag !== 'string') return null;
  const [language = '', ...rest] = tag.trim().toLowerCase().split(/[-_]/);
  if (!/^[a-z]{2,3}$/.test(language)) return null;
  for (const part of rest) {
    if (/^[a-z]{2}$/.test(part)) return { language, country: part };
    // A script ("Latn") may come before the country; whatever else comes first means there is none.
    if (!/^[a-z]{4}$/.test(part)) break;
  }
  return { language, country: '' };
}

/**
 * Which Spanish, given language tags in order of how much they tell. The first that is a Spanish
 * of some country decides: that country's Spanish, or the one of Latin America for a country
 * without a file of its own. When none is, the first tag in another language that names one of
 * those countries says where the user is ("en-AR" on a system in English).
 */
function spanish(tags: readonly unknown[]): Locale {
  let place: Locale | undefined;
  for (const tag of tags) {
    const parsed = parse(tag);
    if (!parsed || parsed.country === '') continue;
    const own = SPANISH_COUNTRIES.get(parsed.country);
    if (parsed.language === 'es') return own ?? LATIN_AMERICA;
    place ??= own;
  }
  return place ?? LATIN_AMERICA;
}

/**
 * The language to speak when VS Code is shown in `display` (`vscode.env.language`): the
 * translation of that language or, as VS Code does for the manifest, of the language without its
 * last part ("fr-CA" uses "fr"). English when the language cannot be read or has no translation.
 *
 * VS Code has one Spanish, whatever the country, so for Spanish the `hints` say which one: the
 * locale the user asked VS Code for and the ones of the system, most telling first.
 */
export function chooseLocale(display: unknown, hints: readonly unknown[] = []): Locale {
  const shown = parse(display);
  if (typeof display !== 'string' || !shown) return ENGLISH;
  if (shown.language === 'es') return spanish([display, ...hints]);
  let tag = display.trim().toLowerCase().replace(/_/g, '-');
  while (tag !== '') {
    const locale = LANGUAGES.get(tag);
    if (locale) return locale;
    tag = tag.slice(0, Math.max(0, tag.lastIndexOf('-')));
  }
  return ENGLISH;
}

/**
 * Replaces "{0}", "{1}"… by the arguments, as `vscode.l10n.t` does. A number without an argument
 * stays as written.
 */
export function format(message: string, args: readonly (string | number)[]): string {
  if (args.length === 0) return message;
  return message.replace(/\{(\d+)\}/g, (placeholder, index: string) => {
    const value = args[Number(index)];
    return value === undefined ? placeholder : String(value);
  });
}

/**
 * The texts of a file of translations: a JSON object of translations by English text, the format
 * of the `bundle.l10n.<language>.json` files of VS Code. What is not a text is left out.
 */
export function parseTexts(json: string): Map<string, string> {
  const parsed: unknown = JSON.parse(json);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('A file of translations holds one JSON object.');
  }
  const texts = new Map<string, string>();
  for (const [english, translation] of Object.entries(parsed)) {
    if (typeof translation === 'string' && translation !== '') texts.set(english, translation);
  }
  return texts;
}
