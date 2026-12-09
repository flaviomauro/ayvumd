// Translates the texts of the editor view. The translations live in `l10n/bundle.l10n.<language>.json`,
// keyed by the English text.
import { DIAGRAM_LABELS, WEBVIEW_STRINGS } from '../shared/strings';
import { l10n } from './l10n';

export function webviewStrings(): Record<string, string> {
  const translated: Record<string, string> = {};
  for (const [key, english] of Object.entries(WEBVIEW_STRINGS)) translated[key] = l10n.t(english);
  return translated;
}

export function diagramLabel(id: string): string {
  const english = DIAGRAM_LABELS[id];
  return english ? l10n.t(english) : id;
}
