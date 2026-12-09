// What draws formulas, as the editor loads it: the KaTeX library with its style sheet and its
// fonts, built apart into one file (see mathLibrary.ts and scripts/build.mjs).
declare module 'math-library' {
  import type { KatexOptions } from 'katex';

  /** Draws `tex` into `element`, in place of what it holds. */
  export function render(tex: string, element: HTMLElement, options?: KatexOptions): void;
  /** The style sheet the drawings need, with the fonts written into it. */
  export const styles: string;
}

/** The style sheet of KaTeX with its fonts written into it; made by the build. */
declare module 'katex-styles' {
  const styles: string;
  export default styles;
}
