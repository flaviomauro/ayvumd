// What draws formulas: the KaTeX library, its style sheet and its fonts. This file is built
// apart, into one file of its own (see scripts/build.mjs), and the editor asks for it when the
// first formula of a document is drawn. The editor knows it as 'math-library'.
import katex, { type KatexOptions } from 'katex';
import styles from 'katex-styles';

/** Draws `tex` into `element`, in place of what it holds. */
export function render(tex: string, element: HTMLElement, options?: KatexOptions): void {
  katex.render(tex, element, options);
}

export { styles };
