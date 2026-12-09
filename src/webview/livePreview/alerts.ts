// Alerts as GitHub writes them: a block quote whose first line is a marker such as "[!NOTE]",
// alone on that line. It is drawn as a quote in the colour of its kind, with a title in place of
// the marker.

export const ALERT_KINDS = ['note', 'tip', 'important', 'warning', 'caution'] as const;
export type AlertKind = (typeof ALERT_KINDS)[number];

const MARKER = /^>[ \t]{0,3}(\[!(note|tip|important|warning|caution)\])[ \t]*$/i;

/**
 * The alert a block quote opens. `firstLine` is the first line of the quote from its ">" on;
 * `from` and `to` say where the marker is in it. Null when the quote is an ordinary one.
 */
export function alertOf(firstLine: string): { kind: AlertKind; from: number; to: number } | null {
  const match = MARKER.exec(firstLine);
  if (!match) return null;
  const from = firstLine.indexOf('[');
  return { kind: match[2]!.toLowerCase() as AlertKind, from, to: from + match[1]!.length };
}
