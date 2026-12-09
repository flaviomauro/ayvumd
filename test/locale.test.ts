// Which language the extension speaks for a display language of VS Code and, for Spanish, of
// which country; how a text is completed with its arguments; how a file of translations is read.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { chooseLocale, ENGLISH, format, LOCALES, parseTexts } from '../src/host/locale';

const tag = (display: unknown, hints: readonly unknown[] = []): string => chooseLocale(display, hints).tag;

describe('language of the extension', () => {
  it('is the one VS Code is shown in, when it has a translation', () => {
    assert.deepEqual(chooseLocale('pt-br'), { tag: 'pt-BR', files: ['bundle.l10n.pt-br.json'] });
    assert.deepEqual(chooseLocale('fr'), { tag: 'fr', files: ['bundle.l10n.fr.json'] });
    assert.deepEqual(chooseLocale('de'), { tag: 'de', files: ['bundle.l10n.de.json'] });
    assert.deepEqual(chooseLocale('it'), { tag: 'it', files: ['bundle.l10n.it.json'] });
    assert.deepEqual(chooseLocale('es'), { tag: 'es-419', files: ['bundle.l10n.es.json'] });
  });

  it('does not depend on how the tag is written', () => {
    assert.equal(tag('PT-BR'), 'pt-BR');
    assert.equal(tag('pt_BR'), 'pt-BR');
    assert.equal(tag('  fr  '), 'fr');
    assert.equal(tag('DE'), 'de');
    assert.equal(tag('ES'), 'es-419');
  });

  it('uses the translation of the language for a region without one of its own, as VS Code does for the manifest', () => {
    assert.equal(tag('fr-ca'), 'fr');
    assert.equal(tag('fr-FR'), 'fr');
    assert.equal(tag('de-ch'), 'de');
    assert.equal(tag('de-AT'), 'de');
    assert.equal(tag('it-ch'), 'it');
    assert.equal(tag('pt-br-x-anything'), 'pt-BR');
  });

  it('is American English for English, whatever the region, and reads no file for it', () => {
    for (const display of ['en', 'en-us', 'en-US', 'en-gb', 'en-au']) assert.deepEqual(chooseLocale(display), ENGLISH, display);
    assert.deepEqual(ENGLISH, { tag: 'en-US', files: [] });
  });

  it('is English for a language without a translation', () => {
    // Portuguese has a translation for Brazil only: "pt-pt" falls back to "pt", which has none.
    for (const display of ['ja', 'zh-cn', 'zh-tw', 'ko', 'ru', 'tr', 'pl', 'cs', 'hu', 'nl', 'ca', 'pt', 'pt-pt', 'qps-ploc']) {
      assert.deepEqual(chooseLocale(display), ENGLISH, display);
    }
  });

  it('is English when the language cannot be identified', () => {
    for (const display of [undefined, null, '', '   ', 42, true, {}, [], 'x', '-', '_', 'e', '12', 'english!', 'fr.UTF-8']) {
      assert.deepEqual(chooseLocale(display), ENGLISH, String(display));
    }
    // Words every JavaScript object answers to are not languages.
    for (const display of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
      assert.deepEqual(chooseLocale(display), ENGLISH, display);
    }
  });

  it('asks the hints for nothing unless VS Code is shown in Spanish', () => {
    assert.equal(tag('fr', ['es-mx']), 'fr');
    assert.equal(tag('pt-br', ['es-ar']), 'pt-BR');
    assert.equal(tag('en', ['es-es']), 'en-US');
    assert.equal(tag('ja', ['es-co']), 'en-US');
  });

  it('knows thirteen languages, each under its own tag', () => {
    const tags = LOCALES.map((locale) => locale.tag);
    assert.deepEqual(
      [...tags].sort(),
      ['de', 'en-US', 'es-419', 'es-AR', 'es-CL', 'es-CO', 'es-ES', 'es-MX', 'es-PE', 'es-UY', 'fr', 'it', 'pt-BR'],
    );
    // Every one of them is a tag a browser accepts for the language of a page.
    for (const each of tags) assert.equal(new Intl.Locale(each).toString(), each);
  });
});

describe('Spanish', () => {
  it('is the one of a country that has its own, added to the Spanish of Latin America', () => {
    for (const country of ['ar', 'cl', 'co', 'es', 'mx', 'pe', 'uy']) {
      assert.deepEqual(chooseLocale('es', [`es-${country}`]), {
        tag: `es-${country.toUpperCase()}`,
        files: ['bundle.l10n.es.json', `bundle.l10n.es-${country}.json`],
      });
    }
  });

  it('is the one of Latin America for every other country, and when no country is known', () => {
    for (const hint of ['es-ve', 'es-ec', 'es-bo', 'es-py', 'es-cr', 'es-gt', 'es-do', 'es-pr', 'es-cu', 'es-us', 'es-gq']) {
      assert.deepEqual(chooseLocale('es', [hint]), { tag: 'es-419', files: ['bundle.l10n.es.json'] }, hint);
    }
    assert.equal(tag('es'), 'es-419');
    assert.equal(tag('es', []), 'es-419');
    assert.equal(tag('es', ['es']), 'es-419');
    assert.equal(tag('es', ['es-419']), 'es-419');
  });

  it('is the one the display language names, before any hint', () => {
    assert.equal(tag('es-mx', ['es-ar']), 'es-MX');
    assert.equal(tag('es-ES'), 'es-ES');
    assert.equal(tag('ES_cl', ['es-mx']), 'es-CL');
    assert.equal(tag('es-us', ['es-ar']), 'es-419');
  });

  it('follows the first hint that is a Spanish of some country', () => {
    assert.equal(tag('es', ['es-mx', 'es-ar']), 'es-MX');
    assert.equal(tag('es', ['es-co', 'es-es', 'es-mx']), 'es-CO');
    // A country without a Spanish of its own in the list: Latin America, and the search ends there.
    assert.equal(tag('es', ['es-ve', 'es-ar']), 'es-419');
  });

  it('skips what names no country: a bare language, the region "Latin America"', () => {
    assert.equal(tag('es', ['es', 'es-pe']), 'es-PE');
    assert.equal(tag('es', ['es-419', 'es-co']), 'es-CO');
    assert.equal(tag('es-419', ['es-ar']), 'es-AR');
  });

  it('asks a hint in another language where the user is, when no Spanish hint names a country', () => {
    assert.equal(tag('es', ['en-ar']), 'es-AR');
    assert.equal(tag('es', ['ca-es']), 'es-ES');
    assert.equal(tag('es', ['en-us', 'en-cl', 'en-mx']), 'es-CL');
    // A Spanish hint counts for more, wherever it comes.
    assert.equal(tag('es', ['en-ar', 'es-mx']), 'es-MX');
    assert.equal(tag('es', ['en-us', 'es-uy']), 'es-UY');
    // Elsewhere in the world: the Spanish of Latin America.
    assert.equal(tag('es', ['en-us']), 'es-419');
    assert.equal(tag('es', ['pt-br', 'de-de']), 'es-419');
  });

  it('reads the country of a tag however it is written', () => {
    assert.equal(tag('es', ['es_AR']), 'es-AR');
    assert.equal(tag('es', ['ES-MX']), 'es-MX');
    assert.equal(tag('es', ['es-Latn-CO']), 'es-CO');
    assert.equal(tag('es', ['es-mx-u-ca-gregory']), 'es-MX');
    // The two letters of an extension are not a country.
    assert.equal(tag('es', ['es-u-nu-latn']), 'es-419');
    assert.equal(tag('es', ['es-valencia-es']), 'es-419');
  });

  it('ignores hints that are not language tags', () => {
    assert.equal(tag('es', [undefined, null, 7, '', 'x', {}, 'C', 'es-co']), 'es-CO');
    assert.equal(tag('es', [undefined, null, 7, '', 'x', {}, 'C']), 'es-419');
  });
});

describe('text with arguments', () => {
  it('puts each argument where its number is', () => {
    assert.equal(format('{0} + click to open', ['Ctrl']), 'Ctrl + click to open');
    assert.equal(format('Heading {0}', [3]), 'Heading 3');
    assert.equal(format('{1} before {0}, and {0} again', ['a', 'b']), 'b before a, and a again');
  });

  it('leaves alone a number that has no argument, and a text without arguments', () => {
    assert.equal(format('{0} and {1}', ['only']), 'only and {1}');
    assert.equal(format('nothing to fill in {0}', []), 'nothing to fill in {0}');
    assert.equal(format('{name} is not a number', ['x']), '{name} is not a number');
  });

  it('writes an argument as it is, whatever it contains', () => {
    assert.equal(format('Section not found: {0}', ['$& $1 {0} {1}']), 'Section not found: $& $1 {0} {1}');
    assert.equal(format('{0}', ['']), '');
    assert.equal(format('{0}', [0]), '0');
  });
});

describe('file of translations', () => {
  it('is a JSON object of translations by English text', () => {
    assert.deepEqual([...parseTexts('{"Find": "Buscar", "Replace": "Reemplazar"}')], [
      ['Find', 'Buscar'],
      ['Replace', 'Reemplazar'],
    ]);
    assert.equal(parseTexts('{}').size, 0);
    assert.equal(parseTexts('{"Section not found: {0}": "Section introuvable\\u00a0: {0}"}').get('Section not found: {0}'), 'Section introuvable\u00a0: {0}');
  });

  it('leaves out what is not a text', () => {
    const texts = parseTexts('{"a": "b", "empty": "", "number": 1, "list": ["x"], "object": {"message": "x"}, "nothing": null}');
    assert.deepEqual([...texts], [['a', 'b']]);
  });

  it('keeps texts named like something every object has, as texts', () => {
    const texts = parseTexts('{"constructor": "constructeur", "__proto__": "prototype"}');
    assert.equal(texts.get('constructor'), 'constructeur');
    assert.equal(texts.get('__proto__'), 'prototype');
    assert.equal(texts.get('toString'), undefined);
  });

  it('refuses anything else', () => {
    for (const content of ['', 'null', '[]', '["a"]', '"text"', '12', '{', '{"a": "b"']) {
      assert.throws(() => parseTexts(content), Error, content);
    }
  });
});
