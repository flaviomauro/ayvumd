import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { decodeEntities, decodeEntity } from '../src/shared/entities';

describe('character references', () => {
  it('reads a number, in decimal or in hexadecimal', () => {
    assert.equal(decodeEntity('&#65;'), 'A');
    assert.equal(decodeEntity('&#x42;'), 'B');
    assert.equal(decodeEntity('&#X43;'), 'C');
    assert.equal(decodeEntity('&#233;'), String.fromCodePoint(0xe9));
    assert.equal(decodeEntity('&#x1F642;'), String.fromCodePoint(0x1f642));
  });

  it('reads the names it knows', () => {
    const expected: [string, number][] = [
      ['amp', 0x26],
      ['lt', 0x3c],
      ['gt', 0x3e],
      ['quot', 0x22],
      ['apos', 0x27],
      ['nbsp', 0xa0],
      ['copy', 0xa9],
      ['reg', 0xae],
      ['trade', 0x2122],
      ['hellip', 0x2026],
      ['mdash', 0x2014],
      ['ndash', 0x2013],
      ['lsquo', 0x2018],
      ['rsquo', 0x2019],
      ['ldquo', 0x201c],
      ['rdquo', 0x201d],
      ['laquo', 0xab],
      ['raquo', 0xbb],
      ['bull', 0x2022],
      ['middot', 0xb7],
      ['times', 0xd7],
      ['deg', 0xb0],
      ['larr', 0x2190],
      ['uarr', 0x2191],
      ['rarr', 0x2192],
      ['darr', 0x2193],
      ['euro', 0x20ac],
    ];
    for (const [name, code] of expected) assert.equal(decodeEntity(`&${name};`), String.fromCodePoint(code), name);
  });

  it('leaves as written a number that is no character and a name it does not know', () => {
    for (const entity of ['&#0;', '&#x110000;', '&#99999999;', '&unknown;', '&AMP;', '&;']) assert.equal(decodeEntity(entity), entity);
  });

  it('always answers with text, even for a name that every object has', () => {
    // Looked up in a plain object these would find a function, and what draws a table would fail.
    for (const name of ['constructor', 'toString', 'valueOf', 'hasOwnProperty', '__proto__', 'prototype']) {
      const decoded = decodeEntity(`&${name};`);
      assert.equal(typeof decoded, 'string', name);
      assert.equal(decoded, `&${name};`, name);
    }
  });

  it('replaces every reference of a text and nothing else', () => {
    assert.equal(decodeEntities('a &amp; b &lt;c&gt; &#65;&#x42; &copy; 2026'), `a & b <c> AB ${String.fromCodePoint(0xa9)} 2026`);
    assert.equal(decodeEntities('no reference here'), 'no reference here');
    assert.equal(decodeEntities('&amp &; & amp; &#; &#x; &constructor; &frac12;'), '&amp &; & amp; &#; &#x; &constructor; &frac12;');
    assert.equal(decodeEntities('&amp;amp;'), '&amp;', 'what a reference gives is not read again');
  });
});
