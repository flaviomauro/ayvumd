import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isLead, leadLength, leadShared, placeOf, sameNest, withoutLead } from '../src/webview/nest';

describe('what the lines of a nested block start with', () => {
  it('is spaces and the marks of quotes, and nothing else', () => {
    for (const lead of ['', '  ', '   ', '> ', '>', '> > ', '  > ', '>   ', '>> ']) assert.equal(isLead(lead), true, JSON.stringify(lead));
    // The marker of a list item is on one line only; a tab has no width to go by.
    for (const lead of ['- ', '* ', '+ ', '1. ', '10) ', '> - ', '  - ', '\t', ' \t', '> x', '- [ ] ']) assert.equal(isLead(lead), false, JSON.stringify(lead));
  });

  it('says how deep in quotes the block is and how many columns in', () => {
    assert.deepEqual(placeOf(''), { quote: 0, columns: 0 });
    assert.deepEqual(placeOf('   '), { quote: 0, columns: 3 });
    assert.deepEqual(placeOf('> '), { quote: 1, columns: 0 }, 'the space after the mark is part of the mark');
    assert.deepEqual(placeOf('>'), { quote: 1, columns: 0 });
    assert.deepEqual(placeOf('> > '), { quote: 2, columns: 0 });
    assert.deepEqual(placeOf('>> '), { quote: 2, columns: 0 });
    assert.deepEqual(placeOf('  > '), { quote: 1, columns: 2 }, 'a quote in a list item');
    assert.deepEqual(placeOf('>   '), { quote: 1, columns: 2 }, 'a list item in a quote');
    assert.deepEqual(placeOf('>  > '), { quote: 2, columns: 1 });
  });
});

describe('where the cursor goes to edit a line of a nested block', () => {
  it('is past the spaces and the marks of quotes the line starts with', () => {
    assert.equal(leadLength(''), 0);
    assert.equal(leadLength('text'), 0);
    assert.equal(leadLength('   | a |'), 3);
    assert.equal(leadLength('> | a |'), 2);
    assert.equal(leadLength('>'), 1);
    assert.equal(leadLength('> > x'), 4);
    assert.equal(leadLength('  >   <p>'), 6);
    assert.equal(leadLength('  - item'), 2, 'the marker of a list is not part of it');
    assert.equal(leadLength('\tcode'), 0, 'nor is a tab');
  });

  it('is no further than the lead of the first line of the block', () => {
    assert.equal(leadShared('   ```mermaid', '   graph TD'), 3);
    assert.equal(leadShared('   ```mermaid', '     A --> B'), 3, 'the indentation of the code is the code');
    assert.equal(leadShared('> ```mermaid', '> graph TD'), 2);
    assert.equal(leadShared('> ```mermaid', '>'), 1, 'an empty line of a quote holds its mark alone');
    assert.equal(leadShared('  ```mermaid', ''), 0, 'and an empty line of a list item, nothing');
    assert.equal(leadShared('```mermaid', '  graph TD'), 0, 'a block that is not nested');
  });
});

describe('the lines of a nested block without their lead', () => {
  it('are what follows it on each line', () => {
    assert.equal(withoutLead(['  <p>', '  a', '  </p>'], '  '), '<p>\na\n</p>');
    assert.equal(withoutLead(['> <p>', '>   a', '> </p>'], '> '), '<p>\n  a\n</p>', 'what is beyond the lead stays');
    assert.equal(withoutLead(['x'], ''), 'x');
    assert.equal(withoutLead([], '> '), '');
  });

  it('take a line that holds nothing but the marks as an empty one', () => {
    assert.equal(withoutLead(['> a', '>', '> b'], '> '), 'a\n\nb');
    assert.equal(withoutLead(['  a', '', '  b'], '  '), 'a\n\nb');
    assert.equal(withoutLead(['  a', ' ', '  b'], '  '), 'a\n\nb', 'or fewer spaces than the lead has');
    assert.equal(withoutLead(['>   a', '>', '> ', '>   b'], '>   '), 'a\n\n\nb');
    assert.equal(withoutLead(['> > a', '> >', '> > b'], '> > '), 'a\n\nb');
    assert.equal(withoutLead(['> > a', '>', '> > b'], '> > '), 'a\n\nb', 'a line that stops at an outer mark');
  });

  it('are not read when a line starts otherwise', () => {
    assert.equal(withoutLead(['> a', 'b'], '> '), null, 'a line without the mark');
    assert.equal(withoutLead(['> a', '>b'], '> '), null, 'a mark without its space');
    assert.equal(withoutLead(['   a', '  b'], '   '), null, 'less indentation');
    assert.equal(withoutLead(['  a', '> b'], '  '), null);
  });
});

describe('two places of a block', () => {
  it('are the same when they say the same', () => {
    const nest = { quote: 1, columns: 2, alert: 'note' };
    assert.equal(sameNest(nest, nest), true);
    assert.equal(sameNest(nest, { ...nest }), true);
    assert.equal(sameNest(undefined, undefined), true);
    assert.equal(sameNest(nest, undefined), false);
    assert.equal(sameNest(undefined, nest), false);
    assert.equal(sameNest(nest, { ...nest, quote: 2 }), false);
    assert.equal(sameNest(nest, { ...nest, columns: 3 }), false);
    assert.equal(sameNest(nest, { ...nest, alert: '' }), false);
  });
});
