// The PlantUML engine is published without type declarations; this is the part the editor uses.
declare module '@plantuml/core' {
  export interface RenderOptions {
    /** Draw for a dark background. */
    dark?: boolean;
    /** Largest width or height of a drawing, in pixels; beyond it the call fails. 0 means no limit. */
    maxSvgSize?: number;
  }

  /**
   * Draws a diagram. Calls are queued; each one gets exactly one of its callbacks, once. A mistake
   * in the code is answered with a drawing of the mistake, through `onSuccess`.
   */
  export function renderToString(
    lines: string[],
    onSuccess: (svg: string) => void,
    onError: (message: string) => void,
    options?: RenderOptions | null,
  ): void;
}
