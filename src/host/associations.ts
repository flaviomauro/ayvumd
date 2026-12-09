// Which editor VS Code opens Markdown files in. That is the user's setting
// "workbench.editorAssociations": file name patterns, each with the editor for the files it names.
// The extension changes it only when asked to, and only for the patterns below.
// No dependency on the VS Code API.

/** The file names the visual editor is offered for: the patterns of the manifest. */
export const MARKDOWN_PATTERNS: readonly string[] = ['*.md', '*.markdown', '*.mdown', '*.mkd', '*.mkdn', '*.mdwn'];

/** A copy of what the setting holds; nothing when it is not a list of patterns. */
function copyOf(associations: unknown): Record<string, unknown> {
  return typeof associations === 'object' && associations !== null && !Array.isArray(associations)
    ? { ...(associations as Record<string, unknown>) }
    : {};
}

/** The associations with every Markdown pattern given to `editor`. The others stay as they are. */
export function withEditor(associations: unknown, editor: string): Record<string, unknown> {
  const next = copyOf(associations);
  for (const pattern of MARKDOWN_PATTERNS) next[pattern] = editor;
  return next;
}

/**
 * The associations without the Markdown patterns that name `editor`, so that those files open in
 * the text editor again. A pattern given to another editor is not touched, and neither is a
 * pattern of the user's own that names this one. Undefined when nothing is left: the setting is
 * then removed instead of being left empty.
 */
export function withoutEditor(associations: unknown, editor: string): Record<string, unknown> | undefined {
  const next = copyOf(associations);
  for (const pattern of MARKDOWN_PATTERNS) {
    if (next[pattern] === editor) delete next[pattern];
  }
  return Object.keys(next).length > 0 ? next : undefined;
}

/** True when, by these associations, a file named "*.md" opens in `editor`. */
export function opensIn(associations: unknown, editor: string): boolean {
  return copyOf(associations)['*.md'] === editor;
}
