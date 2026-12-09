// Draws the extension icon (media/icon.png): a rounded square with an "M" and a down arrow.
// The picture is computed here, so there is no binary source to keep in sync and no image tool
// to install. Run it again only to change the drawing:  node scripts/make-icon.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodePng } from './lib/png.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SIZE = 256;
const BACKGROUND = [29, 79, 143];
const INK = [255, 255, 255];
const STROKE = 9.5; // half of the line width, in units of a 128-pixel icon

// Coordinates on a 128 x 128 grid.
const strokes = [
  // M
  [[26, 90], [26, 40]],
  [[26, 40], [46, 64]],
  [[46, 64], [66, 40]],
  [[66, 40], [66, 90]],
  // arrow
  [[93, 38], [93, 86]],
  [[77, 68], [93, 88]],
  [[109, 68], [93, 88]],
];

function distanceToSegment(x, y, [[ax, ay], [bx, by]]) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - (ax + t * dx), y - (ay + t * dy));
}

/** Signed distance to a rounded square centred on the grid; negative inside. */
function roundedSquare(x, y, half, radius) {
  const qx = Math.abs(x - 64) - (half - radius);
  const qy = Math.abs(y - 64) - (half - radius);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
}

const scale = SIZE / 128;
const rgba = new Uint8Array(SIZE * SIZE * 4);
const coverage = (distance) => Math.max(0, Math.min(1, 0.5 - distance * scale)); // one pixel of soft edge
for (let py = 0; py < SIZE; py++) {
  for (let px = 0; px < SIZE; px++) {
    const x = (px + 0.5) / scale;
    const y = (py + 0.5) / scale;
    const shape = coverage(roundedSquare(x, y, 60, 22));
    const ink = coverage(Math.min(...strokes.map((stroke) => distanceToSegment(x, y, stroke))) - STROKE);
    const offset = (py * SIZE + px) * 4;
    for (let channel = 0; channel < 3; channel++) {
      rgba[offset + channel] = Math.round(BACKGROUND[channel] * (1 - ink) + INK[channel] * ink);
    }
    rgba[offset + 3] = Math.round(shape * 255);
  }
}

const target = path.join(root, 'media', 'icon.png');
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, encodePng(SIZE, SIZE, rgba));
console.log(`media/icon.png  ${SIZE} x ${SIZE}`);
