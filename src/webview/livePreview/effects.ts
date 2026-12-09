import { StateEffect } from '@codemirror/state';

/** Shows the table or the front matter that contains this position as text until the cursor leaves it. */
export const editBlockSource = StateEffect.define<number>({
  map: (position, changes) => changes.mapPos(position),
});

/** Asks for the block widgets to be built again (the colour theme changed). */
export const refreshBlocks = StateEffect.define<null>();

/** Opens the section ("<details>") that starts at this position when it is closed, and closes it when it is open. */
export const toggleSection = StateEffect.define<number>({
  map: (position, changes) => changes.mapPos(position),
});

/** Makes this position visible: every closed section that holds it opens. */
export const showPosition = StateEffect.define<number>({
  map: (position, changes) => changes.mapPos(position),
});
