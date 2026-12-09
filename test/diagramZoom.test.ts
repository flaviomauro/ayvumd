import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MAX_RASTER_DOTS, MAX_RASTER_SIDE, rasterScale } from '../src/webview/raster';
import { clampZoom, fitZoom, ICONS, MAX_ZOOM, MIN_ZOOM, stepZoom, wheelZoom } from '../src/webview/widgets/diagramZoom';

describe('a diagram shown large', () => {
  it('is first shown whole, with room around it', () => {
    // A drawing twice as wide as the room, less its margins, is shown at half its size.
    assert.equal(fitZoom(1904, 400, 1000, 800), 0.5);
    // The side that has less room decides.
    assert.equal(fitZoom(400, 1504, 1000, 800), 0.5);
    // A small drawing is made larger, to fill the room.
    assert.equal(fitZoom(238, 100, 1000, 800), 4);
  });

  it('is never made larger or smaller than the view goes', () => {
    assert.equal(fitZoom(10, 10, 4000, 4000), MAX_ZOOM);
    assert.equal(fitZoom(100_000, 100, 1000, 800), MIN_ZOOM);
    assert.equal(clampZoom(1000), MAX_ZOOM);
    assert.equal(clampZoom(0), MIN_ZOOM);
    assert.equal(clampZoom(-3), MIN_ZOOM);
    assert.equal(clampZoom(1.5), 1.5);
  });

  it('is shown as it is when it has no size, or the room has none', () => {
    assert.equal(fitZoom(0, 0, 1000, 800), 1);
    assert.equal(fitZoom(300, 0, 1000, 800), 1);
    assert.equal(fitZoom(Number.NaN, 200, 1000, 800), 1);
    assert.equal(fitZoom(300, 200, 0, 0), 1);
    assert.equal(fitZoom(300, 200, 40, 40), 1, 'a room with nothing but its margins');
    assert.equal(clampZoom(Number.NaN), 1);
    assert.equal(clampZoom(Number.POSITIVE_INFINITY), 1);
  });

  it('gets larger and smaller by the same step, which leads back', () => {
    assert.equal(stepZoom(1, 1), 1.25);
    assert.equal(stepZoom(1.25, -1), 1);
    assert.equal(stepZoom(MAX_ZOOM, 1), MAX_ZOOM);
    assert.equal(stepZoom(MIN_ZOOM, -1), MIN_ZOOM);
    let zoom = 1;
    for (let step = 0; step < 100; step++) zoom = stepZoom(zoom, 1);
    assert.equal(zoom, MAX_ZOOM);
    for (let step = 0; step < 100; step++) zoom = stepZoom(zoom, -1);
    assert.equal(zoom, MIN_ZOOM);
  });

  it('follows the wheel: a notch is a step, and many small turns add up to one', () => {
    const near = (actual: number, expected: number): void => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);
    // Away from the user is larger, towards the user is smaller; a mouse notch, however much it says, is one step.
    near(wheelZoom(1, -120), 1.25);
    near(wheelZoom(1, -50), 1.25);
    near(wheelZoom(1.25, 120), 1);
    near(wheelZoom(2, -1000), 2.5);
    // Two fingers pinching say little, often.
    let zoom = 1;
    for (let turn = 0; turn < 10; turn++) zoom = wheelZoom(zoom, -5);
    near(zoom, 1.25);
    assert.equal(wheelZoom(1, 0), 1);
    assert.equal(wheelZoom(MAX_ZOOM, -120), MAX_ZOOM);
    assert.equal(wheelZoom(MIN_ZOOM, 120), MIN_ZOOM);
    assert.equal(wheelZoom(1.5, Number.NaN), 1.5);
  });

  it('has a picture for each button, drawn inside its sixteen dots', () => {
    assert.deepEqual(Object.keys(ICONS).sort(), ['close', 'enlarge', 'fit', 'save', 'zoomIn', 'zoomOut']);
    for (const [name, outline] of Object.entries(ICONS)) {
      // Only what an outline is written with: moves, lines and numbers.
      assert.match(outline, /^[MmLlHhVvZz\d\s.,-]+$/, name);
      assert.ok(outline.length < 300, name);
    }
  });
});

describe('a diagram painted as a picture', () => {
  it('has two dots for each one of the drawing, when that fits', () => {
    assert.equal(rasterScale(800, 600), 2);
    assert.equal(rasterScale(1, 1), 2);
    assert.equal(rasterScale(800, 600, 1), 1);
  });

  it('has fewer when the picture would be longer or larger than a browser paints', () => {
    // The longest side decides...
    assert.equal(rasterScale(MAX_RASTER_SIDE, 100), 1);
    assert.equal(rasterScale(100, MAX_RASTER_SIDE * 2), 0.5);
    // ...or the number of dots.
    const scale = rasterScale(6000, 6000);
    assert.ok(scale < MAX_RASTER_SIDE / 6000);
    assert.ok(Math.round(6000 * scale) ** 2 <= MAX_RASTER_DOTS * 1.001, String(scale));
    for (const [width, height] of [
      [100_000, 10],
      [10, 100_000],
      [50_000, 50_000],
      [8193, 8193],
    ] as const) {
      const fitted = rasterScale(width, height);
      assert.ok(fitted > 0 && fitted <= 2);
      assert.ok(width * fitted <= MAX_RASTER_SIDE + 1 && height * fitted <= MAX_RASTER_SIDE + 1, `${width} x ${height}`);
      assert.ok(width * fitted * height * fitted <= MAX_RASTER_DOTS * 1.001, `${width} x ${height}`);
    }
  });

  it('is not painted for a drawing with no size', () => {
    for (const [width, height] of [
      [0, 100],
      [100, 0],
      [-5, 100],
      [Number.NaN, 100],
      [100, Number.POSITIVE_INFINITY],
    ] as const) {
      assert.equal(rasterScale(width, height), 0, `${width} x ${height}`);
    }
  });
});
