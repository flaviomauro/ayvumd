// The texts of the extension in the language it speaks: `l10n.t` takes the English text and gives
// the one to show. Which language that is, and why it is not left to `vscode.l10n`, is told in
// ./locale.
import * as vscode from 'vscode';
import { chooseLocale, ENGLISH, format, parseTexts, type Locale, type Texts } from './locale';

let locale: Locale = ENGLISH;
let texts: Texts = new Map();

export const l10n = {
  /** The text in the language of the extension; "{0}", "{1}"… are replaced by the arguments. */
  t(message: string, ...args: (string | number)[]): string {
    return format(texts.get(message) ?? message, args);
  },
  /** BCP 47 tag of that language, e.g. "pt-BR". */
  get language(): string {
    return locale.tag;
  },
};

/**
 * Where the user is, as far as it can be known here, for choosing among the Spanish of several
 * countries. VS Code tells its processes the locale it was asked for (`"locale"` in argv.json, or
 * `--locale`), the regional format of the system and the language of the system; the default
 * locale of the JavaScript runtime comes last. In a remote window these describe the remote
 * machine, not the one the user sits at: with nothing better, the Spanish of Latin America is used.
 */
export function regionHints(): string[] {
  const hints: unknown[] = [];
  try {
    const config = JSON.parse(process.env.VSCODE_NLS_CONFIG ?? 'null') as Record<string, unknown> | null;
    hints.push(config?.userLocale, config?.regionalLocale, config?.osLocale);
  } catch {
    // Not there, or not what it used to be: the runtime's own locale is still asked below.
  }
  try {
    hints.push(new Intl.DateTimeFormat().resolvedOptions().locale);
  } catch {
    // No locale data in this runtime: nothing more is known.
  }
  return hints.filter((hint): hint is string => typeof hint === 'string' && hint !== '');
}

/**
 * Reads the texts of the language VS Code is shown in, from the `l10n` folder of the extension.
 * Nothing is read for English. A file that cannot be read is reported in the log and the texts it
 * would bring stay in English.
 *
 * The language of VS Code changes only when VS Code starts again, so this is done once, when the
 * extension starts; the parameters are there for the tests.
 */
export async function loadTexts(
  folder: vscode.Uri,
  log: vscode.LogOutputChannel,
  display: string = vscode.env.language,
  hints: readonly string[] = regionHints(),
): Promise<void> {
  const chosen = chooseLocale(display, hints);
  const read = new Map<string, string>();
  for (const file of chosen.files) {
    try {
      const bytes = await vscode.workspace.fs.readFile(vscode.Uri.joinPath(folder, file));
      for (const [english, translation] of parseTexts(new TextDecoder().decode(bytes))) read.set(english, translation);
    } catch (error) {
      log.warn(`The translation ${file} could not be read; its texts stay in English. ${String(error)}`);
    }
  }
  texts = read;
  locale = read.size === 0 ? ENGLISH : chosen;
  // Said in the log so that a Spanish of the wrong country can be explained: it comes from these locales.
  log.info(`Texts in ${locale.tag}: VS Code is shown in "${display}"; locales it reports: ${hints.join(', ') || 'none'}.`);
}
