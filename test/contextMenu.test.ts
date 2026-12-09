import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CONTEXT_DIAGRAM, CONTEXT_LINK, CONTEXT_MATH, CONTEXT_MODE, MAX_LINK_LENGTH } from '../src/shared/protocol';
import { clickContext, type Clicked } from '../src/webview/contextMenu';

const SCROLLER = '.cm-scroller';
const CONTENT = '.cm-content';
const LINE = '.cm-line';

/**
 * An element inside what these selectors name. `href` is the address of the link it is in, and
 * `self` what the element itself is.
 */
function element(inside: readonly string[], href?: string, self?: string): Clicked {
  const clicked: Clicked = {
    closest(selector: string): unknown {
      if (selector === '.mv-link[data-href]') return href === undefined ? null : { dataset: { href } };
      if (selector === self) return clicked;
      return inside.includes(selector) ? {} : null;
    },
  };
  return clicked;
}

describe('what VS Code is told about a right click', () => {
  it('says how the document is open', () => {
    const line = element([SCROLLER, CONTENT, LINE]);
    assert.equal(clickContext(line, 'edit', true)[CONTEXT_MODE], 'edit');
    assert.equal(clickContext(line, 'read', true)[CONTEXT_MODE], 'read');
  });

  it('says whether formulas are read in the document, either way', () => {
    const line = element([SCROLLER, CONTENT, LINE]);
    assert.equal(clickContext(line, 'edit', true)[CONTEXT_MATH], true);
    // Said and not left out: left out, what was last said of another editor would stand.
    assert.equal(clickContext(line, 'edit', false)[CONTEXT_MATH], false);
    assert.equal(clickContext(null, 'read', false)[CONTEXT_MATH], false);
  });

  it('tells the text of the document from what is drawn in place of lines', () => {
    const section = (clicked: Clicked | null): unknown => clickContext(clicked, 'edit', true).webviewSection;
    assert.equal(section(element([SCROLLER, CONTENT, LINE])), 'text', 'a line, or a picture, a formula, a check box in it');
    assert.equal(section(element([SCROLLER], undefined, CONTENT)), 'text', 'the empty room below the last line');
    assert.equal(section(element([SCROLLER])), 'text', 'the margins around the text');
    assert.equal(section(element([SCROLLER, CONTENT])), 'block', 'a table, a diagram, the front matter: no line holds them');
    assert.equal(section(element([])), 'other', 'the search panel, a notice');
    assert.equal(section(null), 'other');
  });

  it('gives the address of the link that was clicked, in the text or in a drawn block', () => {
    assert.equal(clickContext(element([SCROLLER, CONTENT, LINE], 'guide/setup.md#install'), 'edit', true)[CONTEXT_LINK], 'guide/setup.md#install');
    assert.deepEqual(clickContext(element([SCROLLER, CONTENT], 'https://example.org/'), 'read', true), {
      [CONTEXT_MODE]: 'read',
      [CONTEXT_MATH]: true,
      webviewSection: 'block',
      [CONTEXT_LINK]: 'https://example.org/',
    });
  });

  it('says nothing of a link where there is none, or one whose address is not an address', () => {
    const said = (href?: string): string[] => Object.keys(clickContext(element([SCROLLER, CONTENT, LINE], href), 'edit', true)).sort();
    const without = [CONTEXT_MATH, CONTEXT_MODE, 'webviewSection'];
    assert.deepEqual(said(), without);
    assert.deepEqual(said(''), without);
    assert.deepEqual(said('x'.repeat(MAX_LINK_LENGTH + 1)), without);
    assert.deepEqual(said('x'.repeat(MAX_LINK_LENGTH)), [CONTEXT_LINK, ...without].sort());
  });

  it('says which diagram was clicked, by the line it starts on, and nothing where none was', () => {
    const block = element([SCROLLER, CONTENT]);
    assert.deepEqual(clickContext(block, 'read', false, 12), { [CONTEXT_MODE]: 'read', [CONTEXT_MATH]: false, webviewSection: 'block', [CONTEXT_DIAGRAM]: '12' });
    assert.equal(clickContext(block, 'edit', true, 1)[CONTEXT_DIAGRAM], '1');
    // What the conditions of the menu take for "no diagram" is never said of one.
    for (const line of [undefined, 0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.equal(CONTEXT_DIAGRAM in clickContext(block, 'edit', true, line), false, String(line));
    }
  });

  it('is written as text VS Code reads back as it was meant', () => {
    const context = clickContext(element([SCROLLER, CONTENT, LINE], 'a "quoted" <name>.md'), 'edit', true);
    assert.deepEqual(JSON.parse(JSON.stringify(context)), context);
  });
});
