import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { GFM, parser } from '@lezer/markdown';
import { classifyLink } from '../src/host/links';
import { escapeLinkText, linkDestination, markdownAutolink, markdownImage, markdownLink, videoElement } from '../src/shared/markdownWrite';
import { addressNode, destination } from '../src/webview/destination';
import { parseVideo } from '../src/webview/video';

const markdown = parser.configure([GFM]);

/** What Markdown reads back from a piece of text: the first link or image, its text and its target. */
function readBack(source: string): { kind: string; text: string; target: string } | null {
  const tree = markdown.parse(source);
  let found: { kind: string; text: string; target: string } | null = null;
  tree.iterate({
    enter(node) {
      if (found || (node.name !== 'Link' && node.name !== 'Image' && node.name !== 'Autolink')) return;
      const url = node.name === 'Autolink' ? node.node.getChild('URL') : addressNode(node.node);
      const [open, close] = node.node.getChildren('LinkMark');
      found = {
        kind: node.name,
        text: node.name === 'Autolink' ? '' : source.slice(open!.to, close!.from),
        target: url ? destination(source.slice(url.from, url.to)) : '',
      };
    },
  });
  return found;
}

describe('writing a link', () => {
  it('writes text and target as Markdown has them', () => {
    assert.equal(markdownLink('The guide', 'docs/guide.md'), '[The guide](docs/guide.md)');
    assert.equal(markdownLink('Part two', 'docs/guide.md#part-two'), '[Part two](docs/guide.md#part-two)');
    assert.equal(markdownImage('A chart', 'img/chart.png'), '![A chart](img/chart.png)');
  });

  it('puts a target with spaces between angle brackets', () => {
    assert.equal(linkDestination('my notes/a b.md'), '<my notes/a b.md>');
    assert.equal(linkDestination('a(1.md'), '<a(1.md>');
    assert.equal(linkDestination('a)b(.md'), '<a)b(.md>');
    assert.equal(linkDestination('a (1).md'), '<a (1).md>');
    assert.equal(linkDestination('<odd>.md'), '<\\<odd\\>.md>');
    assert.equal(linkDestination('tab\there.md'), '<tab\there.md>');
  });

  it('leaves a plain target alone, paired parentheses included', () => {
    for (const target of ['a.md', '../up/b.md', 'https://en.wikipedia.org/wiki/A_(b)', 'ação/título.md', '#section', '']) {
      assert.equal(linkDestination(target), target, target);
    }
  });

  it('escapes in the text what Markdown would read as syntax', () => {
    assert.equal(escapeLinkText('a [b] c'), 'a \\[b\\] c');
    assert.equal(escapeLinkText('2 * 3 `x` <y>'), '2 \\* 3 \\`x\\` \\<y>');
    assert.equal(escapeLinkText('back\\slash'), 'back\\\\slash');
    assert.equal(escapeLinkText('__init__ and snake_case_name'), '\\_\\_init\\_\\_ and snake_case_name');
    assert.equal(escapeLinkText('AT&T &amp; R&D'), 'AT&T \\&amp; R&D');
    assert.equal(escapeLinkText('  two\n lines \t here '), 'two lines here');
  });

  it('is read back by Markdown exactly as it was given', () => {
    const texts = ['Plain', 'a [b] c', '2 * 3 `x` <y>', '__init__', 'AT&T &amp; R&D', 'back\\slash', 'ends with ]', 'Ação: título (v2)'];
    const targets = ['a.md', 'my notes/a b.md', 'a(1.md', 'a (1).md#part', '<odd>.md', 'https://e.com/a_(b)?q=1#frag', '../x/y z.png', 'back\\slash.md'];
    for (const text of texts) {
      for (const target of targets) {
        const read = readBack(`before ${markdownLink(text, target)} after`);
        assert.ok(read, `${text} -> ${target}`);
        assert.equal(read.kind, 'Link');
        assert.equal(read.target, target, `target of ${markdownLink(text, target)}`);
        // The text is read with its escapes; without them it is the text that was given.
        assert.equal(read.text.replace(/\\([!-/:-@[-`{-~])/g, '$1'), text, `text of ${markdownLink(text, target)}`);
      }
    }
    assert.equal(readBack(markdownImage('A [chart]', 'img/my chart.png'))?.kind, 'Image');
    assert.equal(readBack(markdownImage('A [chart]', 'img/my chart.png'))?.target, 'img/my chart.png');
  });

  it('leads to the same file when the link is followed', () => {
    for (const path of ['a.md', 'my notes/a b.md', 'docs/a (1).md', 'ação/título.md', 'a%231.md', 'q%3F.md', 'p%25.md']) {
      const read = readBack(markdownLink('x', `${path}#part`));
      const followed = classifyLink(read!.target);
      assert.deepEqual(followed, { kind: 'file', path: decodeURIComponent(path), absolute: false, drive: false, fragment: 'part' }, path);
    }
  });
});

describe('writing a web address as itself', () => {
  it('uses angle brackets, which Markdown shows as the address', () => {
    assert.equal(markdownAutolink('https://example.com/a?b=1#c'), '<https://example.com/a?b=1#c>');
    assert.deepEqual(readBack(markdownAutolink('https://example.com/a?b=1#c')), { kind: 'Autolink', text: '', target: 'https://example.com/a?b=1#c' });
  });

  it('falls back to an ordinary link for an address angle brackets cannot hold', () => {
    assert.equal(markdownAutolink('https://example.com/a b'), '[https://example.com/a b](<https://example.com/a b>)');
    assert.equal(readBack(markdownAutolink('https://example.com/a b'))?.target, 'https://example.com/a b');
  });
});

describe('writing a video', () => {
  it('writes the HTML element on one line, with the name as its title', () => {
    assert.equal(videoElement('clips/demo.mp4', 'demo'), '<video src="clips/demo.mp4" controls title="demo"></video>');
    assert.equal(videoElement('clips/demo.mp4', '  '), '<video src="clips/demo.mp4" controls></video>');
  });

  it('escapes what would end an attribute, and is read back as it was given', () => {
    const element = videoElement('my clips/a "b" & <c>.mp4', 'Tom & "Jerry" <1>');
    assert.equal(element, '<video src="my clips/a &quot;b&quot; &amp; &lt;c&gt;.mp4" controls title="Tom &amp; &quot;Jerry&quot; &lt;1&gt;"></video>');
    assert.deepEqual(parseVideo(element), { source: 'my clips/a "b" & <c>.mp4', title: 'Tom & "Jerry" <1>' });
  });
});
