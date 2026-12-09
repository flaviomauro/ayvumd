// The displays of this computer, for the window of the integration tests to be put on one the
// user is not working on. Only on macOS, where a script can ask the system for them: it is
// asked through `osascript`, which here sends nothing to any other program and controls
// nothing. It only reads what the system knows of its displays.
//
// Rectangles are counted as VS Code counts them: from the top left corner of the main display,
// y growing downwards.
import { spawnSync } from 'node:child_process';

const DISPLAYS = `
ObjC.import('AppKit');
ObjC.import('CoreGraphics');
function run() {
  const screens = $.NSScreen.screens;
  const main = screens.objectAtIndex(0).frame;
  const flip = (frame) => ({
    x: Math.round(frame.origin.x),
    y: Math.round(main.size.height - (frame.origin.y + frame.size.height)),
    width: Math.round(frame.size.width),
    height: Math.round(frame.size.height),
  });
  const displays = [];
  for (let index = 0; index < screens.count; index++) {
    const screen = screens.objectAtIndex(index);
    const id = screen.deviceDescription.objectForKey('NSScreenNumber').unsignedIntValue;
    displays.push({
      name: ObjC.unwrap(screen.localizedName),
      builtIn: $.CGDisplayIsBuiltin(id) !== 0,
      bounds: flip(screen.frame),
      workArea: flip(screen.visibleFrame),
    });
  }
  return JSON.stringify(displays);
}`;

/**
 * The displays of this computer, the main one first: `{ name, builtIn, bounds, workArea }`, the
 * last one being the room the display leaves for windows. Null where they cannot be told:
 * another system, no answer in time, an answer that is not what was asked.
 */
export function displays() {
  if (process.platform !== 'darwin') return null;
  const result = spawnSync('/usr/bin/osascript', ['-l', 'JavaScript', '-e', DISPLAYS], { encoding: 'utf8', timeout: 10_000 });
  if (result.status !== 0) return null;
  try {
    const answer = JSON.parse(result.stdout);
    return Array.isArray(answer) ? answer : null;
  } catch {
    return null;
  }
}

/**
 * The display a window goes to so as to be out of the way: on a computer that has a display of
 * its own, the first one that is not it. Null with a single display, and where no display is
 * the computer's own: nothing tells then which one the user is working on.
 */
export function otherDisplay(all) {
  if (!all || !all.some((display) => display.builtIn === true)) return null;
  return all.find((display) => display.builtIn === false) ?? null;
}

/** A window of a size in the middle of the room a display leaves for windows, made smaller where it does not fit. */
export function placeOn(display, size) {
  const area = display.workArea;
  const width = Math.min(size.width, area.width);
  const height = Math.min(size.height, area.height);
  return { x: Math.round(area.x + (area.width - width) / 2), y: Math.round(area.y + (area.height - height) / 2), width, height };
}

/** Whether a rectangle is on a display: its middle is. */
export function isOn(display, rectangle) {
  const x = rectangle.x + rectangle.width / 2;
  const y = rectangle.y + rectangle.height / 2;
  const { bounds } = display;
  return x >= bounds.x && x < bounds.x + bounds.width && y >= bounds.y && y < bounds.y + bounds.height;
}
