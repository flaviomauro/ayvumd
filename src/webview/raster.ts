// A drawing as a PNG: the picture a program that knows nothing of SVG takes (a slide, a mail, a
// chat). The drawing is shown as an image, where nothing in it runs, and painted on a white sheet.

/** The longest side of a picture, and the most dots one has: beyond them a browser may refuse to paint. */
export const MAX_RASTER_SIDE = 8192;
export const MAX_RASTER_DOTS = 32_000_000;
/** How many dots of the picture stand for one of the drawing, when it fits: sharp on any screen. */
const WANTED_SCALE = 2;

/**
 * How many dots of the picture stand for one of a drawing of this size: `wanted`, or as many as
 * fit in the largest picture made. Zero for a drawing that has no size.
 */
export function rasterScale(width: number, height: number, wanted = WANTED_SCALE): number {
  if (!(width > 0) || !(height > 0) || !Number.isFinite(width) || !Number.isFinite(height)) return 0;
  const bySide = MAX_RASTER_SIDE / Math.max(width, height);
  const byDots = Math.sqrt(MAX_RASTER_DOTS / (width * height));
  return Math.min(wanted, bySide, byDots);
}

/**
 * The drawing at `address` (the address of an image that holds it), of `width` by `height`, as
 * the bytes of a PNG. Null when it cannot be painted: a drawing with no size, or one the browser
 * does not show or does not let be read back.
 */
export async function rasterize(address: string, width: number, height: number): Promise<Uint8Array | null> {
  const scale = rasterScale(width, height);
  if (scale === 0) return null;
  const image = new Image();
  const loaded = await new Promise<boolean>((resolve) => {
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = address;
  });
  if (!loaded) return null;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d');
  if (!context) return null;
  try {
    // A drawing made for paper is dark on nothing: on a white sheet it reads anywhere.
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
  } catch {
    // The browser does not hand back what it painted.
    return null;
  }
}
