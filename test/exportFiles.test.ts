import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { dataAddress, exportName, imageType, isPng, isSvg, MAX_EXPORT_IMAGE_BYTES, MAX_EXPORT_IMAGES_BYTES, pictureFormat, pictureName } from '../src/host/exportFiles';
import { MAX_EXPORT_LENGTH, MAX_READ_IMAGES } from '../src/shared/protocol';

describe('the pictures an exported page holds', () => {
  it('are the kinds of picture the editor shows, told by the name of the file', () => {
    for (const [path, type] of [
      ['/project/img/a.png', 'image/png'],
      ['/project/img/a.PNG', 'image/png'],
      ['/project/img/photo.jpg', 'image/jpeg'],
      ['/project/img/photo.jpeg', 'image/jpeg'],
      ['/project/img/move.gif', 'image/gif'],
      ['/project/img/w.webp', 'image/webp'],
      ['/project/img/b.bmp', 'image/bmp'],
      ['/project/img/n.avif', 'image/avif'],
      ['/project/img/drawing.svg', 'image/svg+xml'],
      ['/project/v1.2/a.b.png', 'image/png'],
    ] as const) {
      assert.equal(imageType(path), type, path);
    }
  });

  it('are no other file, whatever the document calls a picture', () => {
    for (const path of [
      '/project/notes.md',
      '/project/secret.env',
      '/project/.ssh/id_rsa',
      '/project/img/a.png.exe',
      '/project/img/a.html',
      '/project/img/png',
      '/project/img.png/readme',
      '/project/img/',
      '',
    ]) {
      assert.equal(imageType(path), undefined, path);
    }
  });

  it('are written as an address that holds their bytes', () => {
    assert.equal(dataAddress('image/png', new Uint8Array([1, 2, 3])), 'data:image/png;base64,AQID');
    assert.equal(dataAddress('image/svg+xml', new Uint8Array(0)), 'data:image/svg+xml;base64,');
  });

  it('fit in the page: all of them, written as text, with room for the document', () => {
    assert.ok(MAX_EXPORT_IMAGE_BYTES <= MAX_EXPORT_IMAGES_BYTES);
    // Bytes written as base64 take a third more.
    assert.ok(Math.ceil(MAX_EXPORT_IMAGES_BYTES / 3) * 4 < MAX_EXPORT_LENGTH);
    assert.ok(MAX_READ_IMAGES > 0);
  });
});

describe('a diagram saved as a picture', () => {
  const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

  it('is taken for a PNG only when its bytes start as one does', () => {
    assert.equal(isPng(new Uint8Array([...PNG, 0, 0, 0, 13])), true);
    assert.equal(isPng(new Uint8Array(PNG)), false, 'nothing after what a PNG starts with');
    assert.equal(isPng(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0])), false, 'a JPEG');
    assert.equal(isPng(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>')), false);
    assert.equal(isPng(new Uint8Array(0)), false);
  });

  it('is taken for an SVG only when its text is one picture, from its first mark to its last', () => {
    assert.equal(isSvg('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect/></svg>'), true);
    assert.equal(isSvg('<svg>\n</svg>\n'), true);
    for (const text of [
      '',
      'text',
      '<svgx></svgx>',
      ' <svg></svg>',
      '<html><body><svg></svg></body></html>',
      '<script>alert(1)</script><svg></svg>',
      '<svg></svg><script>alert(1)</script>',
      '<svg>',
      '<?xml version="1.0"?><svg></svg>',
    ]) {
      assert.equal(isSvg(text), false, text);
    }
  });

  it('is named after the document, with a word for what it is and which of its diagrams it is', () => {
    assert.equal(pictureName('/project/docs/notes.md', 'diagram', 1, 'png'), 'notes-diagram-1.png');
    assert.equal(pictureName('/project/docs/release notes.markdown', 'diagrama', 12, 'svg'), 'release notes-diagrama-12.svg');
    assert.equal(pictureName('', 'diagram', 2, 'svg'), 'document-diagram-2.svg');
  });

  it('is saved as a PNG, unless the name asks for an SVG or there is no PNG', () => {
    assert.equal(pictureFormat('/out/a.png', true), 'png');
    assert.equal(pictureFormat('/out/a.svg', true), 'svg');
    assert.equal(pictureFormat('/out/a.SVG', true), 'svg');
    assert.equal(pictureFormat('/out/a', true), 'png');
    assert.equal(pictureFormat('/out/a.svg.png', true), 'png');
    assert.equal(pictureFormat('/out/a.png', false), 'svg');
    assert.equal(pictureFormat('/out/a.svg', false), 'svg');
  });
});

describe('the name of an exported document', () => {
  it('is the name of its file, as a page', () => {
    assert.equal(exportName('/project/docs/notes.md'), 'notes.html');
    assert.equal(exportName('/project/docs/release notes.markdown'), 'release notes.html');
    assert.equal(exportName('/project/docs/v1.2.md'), 'v1.2.html');
    assert.equal(exportName('/project/docs/README'), 'README.html');
  });

  it('is the name of its file, as a PDF, when it is exported to one', () => {
    assert.equal(exportName('/project/docs/notes.md', 'pdf'), 'notes.pdf');
    assert.equal(exportName('/project/docs/release notes.markdown', 'pdf'), 'release notes.pdf');
    assert.equal(exportName('', 'pdf'), 'document.pdf');
  });

  it('is a plain one for a document that has no name', () => {
    assert.equal(exportName(''), 'document.html');
    assert.equal(exportName('/'), 'document.html');
  });
});
