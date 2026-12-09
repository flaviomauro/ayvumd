// Bundles the extension into `dist/`.
//
//   node scripts/build.mjs               development build, with source maps
//   node scripts/build.mjs --production  minified, without source maps, with the third-party notices
//   node scripts/build.mjs --watch       rebuilds on change
//
// MARKDOWN_VISUAL_DIST names another folder to build into, for trying a change in the bench (see
// scripts/harness.mjs) without touching `dist`: a VS Code window that has the extension loaded
// from this folder reads `dist` again for every editor it opens.
//
// Five scripts are produced: the extension itself (CommonJS, runs in VS Code's extension host),
// the editor shown in the webview and, apart from it, the languages of blocks of code, the
// Mermaid library and the KaTeX library, which the editor loads only when a document has a block
// of code in a language it knows, a Mermaid diagram or a formula. The PlantUML engine is not
// built here: its files are copied as its authors publish them (see `copyPlantUml`).
//
// Each script of the page is ONE file, on purpose. VS Code hands files to a webview through a
// queue with a fixed number of places, and a page that is closed while its files are on their way
// keeps their places taken for half a minute. A library cut into dozens of small files could take
// every place at once - switching tabs while a diagram loaded then left the next editor blank for
// thirty seconds. With one file per library, a page has only a handful of requests under way.
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { anchoredSourceMaps } from './lib/sourcemaps.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.resolve(root, process.env.MARKDOWN_VISUAL_DIST ?? 'dist');
const production = process.argv.includes('--production');
const watch = process.argv.includes('--watch');

/**
 * The PlantUML engine, as published by its authors: the engine itself and the files it asks for
 * when a diagram uses them (themes, icons). The package also holds Graphviz compiled to
 * WebAssembly, for the layout of some diagrams; it is left out, and the engine then uses the
 * layout it has built in. That way the page needs no permission to run WebAssembly.
 */
const PLANTUML_PACKAGE = '@plantuml/core';
const PLANTUML_FOLDER = 'plantuml';
const PLANTUML_FILES = ['plantuml.js', 'themes.js', 'emoji.js', 'openiconic.js'];

/**
 * The KaTeX library draws formulas with fonts of its own, which its style sheet names as files
 * next to it. The fonts are written into the style sheet here, and the style sheet goes into the
 * script of the library, so that everything formulas need reaches the page as ONE file (see the
 * note above). Of the three formats each font comes in, WOFF2 is kept: every VS Code reads it.
 */
const KATEX_PACKAGE = 'katex';
const KATEX_FACE = /src:url\(fonts\/([\w-]+)\.woff2\) format\("woff2"\),url\(fonts\/\1\.woff\) format\("woff"\),url\(fonts\/\1\.ttf\) format\("truetype"\)/g;
/** What every font of KaTeX says of itself, in its own data; the notices repeat it. */
const KATEX_FONT_LICENCE = 'SIL Open Font License, Version 1.1';

function katexFolder() {
  return path.join(root, 'node_modules', KATEX_PACKAGE, 'dist');
}

/** The style sheet of KaTeX with its fonts inside it, and the names of those fonts. */
function katexStyles() {
  const folder = katexFolder();
  const css = fs.readFileSync(path.join(folder, 'katex.min.css'), 'utf8');
  const fonts = [];
  const styles = css.replace(KATEX_FACE, (_face, name) => {
    fonts.push(name);
    const data = fs.readFileSync(path.join(folder, 'fonts', `${name}.woff2`)).toString('base64');
    return `src:url(data:font/woff2;base64,${data}) format("woff2")`;
  });
  const faces = (css.match(/@font-face/g) ?? []).length;
  if (fonts.length === 0 || fonts.length !== faces || /url\((?!data:)/.test(styles)) {
    throw new Error(`The style sheet of ${KATEX_PACKAGE} is not written as expected: ${fonts.length} of its ${faces} fonts could be put into it.`);
  }
  return { styles, fonts };
}

/**
 * The notice that goes with the fonts. Each font carries its licence in its own data; the build
 * stops when one does not say what the notice says.
 */
function katexFontsNotice(fonts) {
  const folder = path.join(katexFolder(), 'fonts');
  // The texts of a font are written two bytes to the letter.
  const said = Buffer.from(KATEX_FONT_LICENCE, 'utf16le').swap16();
  for (const name of fonts) {
    if (!fs.readFileSync(path.join(folder, `${name}.ttf`)).includes(said)) {
      throw new Error(`The font ${name} of ${KATEX_PACKAGE} does not name the licence the notices give for it.`);
    }
  }
  return (
    `The fonts of this package (${fonts.length} of them, in the WOFF2 format) are included unchanged,\n` +
    'inside dist/katex.js. Each font carries its own notice, which reads as follows, with the name\n' +
    'of its family (KaTeX_AMS, KaTeX_Main and so on) where <name> stands:\n\n' +
    '  Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)\n' +
    '  Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),\n' +
    '  with Reserved Font Name <name>.\n\n' +
    `  This Font Software is licensed under the ${KATEX_FONT_LICENCE}.\n` +
    '  This license available with a FAQ at:\n' +
    '  http://scripts.sil.org/OFL'
  );
}

const common = {
  absWorkingDir: root,
  bundle: true,
  minify: production,
  sourcemap: !production,
  legalComments: 'none',
  logLevel: 'info',
  metafile: true,
  // Development only: the source maps name the sources where they are, so that the debugger and
  // the coverage report find them even when `dist` is a link to a folder elsewhere.
  plugins: production ? [] : [anchoredSourceMaps(root)],
};

/**
 * The languages of blocks of code (more than a hundred of them, over a megabyte: more than the
 * rest of the editor) are a file of their own, `languages.js`, which the page asks for the first
 * time a document has a block of code in a language it knows. Every page is made anew each time
 * its tab is shown, and most of what is read and written is not code: the page then loads less
 * than half of what it did.
 *
 * The list of the languages is a package (`LANGUAGE_DATA`) that says, for each, its names and
 * what to import when a block needs it. The names stay in the script of the page; the imports
 * are made to go through `languages.js` (see `languagesApart`).
 *
 * The two scripts are built apart, and what a language is made with has to be the very thing the
 * editor is made with (a parser of one copy of the library is nothing to another copy of it). So
 * the packages both would hold are held by the page alone, which hands them to `languages.js`
 * under the name `SHARED` when it loads it; `sharedPackages` finds which they are.
 */
const LANGUAGE_DATA = '@codemirror/language-data';
const LANGUAGES_FILE = 'languages.js';
const SHARED = 'markdownVisualShared';

/** The package a file of `node_modules` belongs to, or what is imported by a name; null for the code of this project. */
function packageOf(file) {
  const marker = 'node_modules/';
  const normal = file.split(path.sep).join('/');
  const at = normal.lastIndexOf(marker);
  const parts = (at < 0 ? normal : normal.slice(at + marker.length)).split('/');
  if (at < 0 && (normal.startsWith('.') || path.isAbsolute(file) || normal.includes(':'))) return null;
  return parts[0].startsWith('@') ? `${parts[0]}/${parts[1]}` : parts[0];
}

/** The packages whose code is in what a build wrote. */
function packagesIn(metafile) {
  const packages = new Set();
  for (const output of Object.values(metafile.outputs)) {
    for (const [input, { bytesInOutput }] of Object.entries(output.inputs)) {
      const name = input.includes('node_modules/') ? packageOf(input) : null;
      if (name && bytesInOutput > 0) packages.add(name);
    }
  }
  return packages;
}

/** What the list of languages imports when a block of code needs a language: the source of the list, and each name once. */
function languageImports() {
  // Where the file really is: `node_modules` may be a link to a folder elsewhere.
  const file = fs.realpathSync(path.join(root, 'node_modules', ...LANGUAGE_DATA.split('/'), 'dist', 'index.js'));
  const source = fs.readFileSync(file, 'utf8');
  const names = [...source.matchAll(/\bimport\((['"])([^'"]+)\1\)/g)].map((match) => match[2]);
  if (names.length === 0 || names.length !== (source.match(/\bimport\b\s*\(/g) ?? []).length) {
    throw new Error(`${LANGUAGE_DATA} is not written as expected: ${names.length} of its imports of languages could be read.`);
  }
  return { file, source, names: [...new Set(names)] };
}

/**
 * In the script of the page: the list of languages asks `languages.js` for a language instead of
 * importing it, and the page hands `languages.js` the packages of `shared` when it loads it.
 */
function languagesApart(shared) {
  const { file, source } = languageImports();
  return {
    name: 'languages-apart',
    setup(build) {
      build.onLoad({ filter: /[\\/]dist[\\/]index\.js$/ }, (args) => {
        if (fs.realpathSync(args.path) !== file) return undefined;
        const contents = source.replace(/\bimport\((['"])([^'"]+)\1\)/g, (_import, _quote, name) => `languageApart(${JSON.stringify(name)})`);
        return { contents: `import { languageApart } from 'languages-apart';\n${contents}`, loader: 'js', resolveDir: path.dirname(file) };
      });
      build.onResolve({ filter: /^languages-apart$/ }, () => ({ path: 'languages-apart', namespace: 'languages-apart' }));
      build.onResolve({ filter: /^\.\/languages\.js$/, namespace: 'languages-apart' }, () => ({ path: `./${LANGUAGES_FILE}`, external: true }));
      build.onLoad({ filter: /.*/, namespace: 'languages-apart' }, () => {
        const names = [...shared].sort();
        return {
          contents: [
            ...names.map((name, index) => `import * as shared${index} from ${JSON.stringify(name)};`),
            // Each package as what it exports, said to be a module, so that it is read as one.
            'const asModule = (exported) => Object.defineProperty(Object.create(null, Object.getOwnPropertyDescriptors(exported)), "__esModule", { value: true });',
            'let apart = null;',
            'export function languageApart(name) {',
            '  if (!apart) {',
            `    globalThis.${SHARED} = { ${names.map((name, index) => `${JSON.stringify(name)}: asModule(shared${index})`).join(', ')} };`,
            `    apart = import("./${LANGUAGES_FILE}");`,
            '  }',
            '  return apart.then((languages) => languages.load(name));',
            '}',
          ].join('\n'),
          loader: 'js',
          resolveDir: root,
        };
      });
    },
  };
}

/** In `languages.js`: a package of `shared` is the one the page handed over, not a copy of it. */
function handedOver(shared) {
  return {
    name: 'handed-over',
    setup(build) {
      build.onResolve({ filter: /^[^./]/ }, (args) => {
        const name = packageOf(args.path);
        if (!name || !shared.has(name)) return undefined;
        if (name !== args.path) return { errors: [{ text: `${args.path} is part of ${name}, which the page hands to ${LANGUAGES_FILE} whole: it cannot be imported by itself.` }] };
        return { path: name, namespace: 'handed-over' };
      });
      build.onLoad({ filter: /.*/, namespace: 'handed-over' }, (args) => ({
        contents: `module.exports = globalThis.${SHARED}[${JSON.stringify(args.path)}];`,
        loader: 'js',
      }));
    },
  };
}

/** The script of the page; `shared` is what it hands to `languages.js`. */
function pageBuild(shared) {
  return {
    ...common,
    entryPoints: { webview: 'src/webview/main.ts' },
    outdir: dist,
    platform: 'browser',
    format: 'esm',
    target: 'chrome128',
    define: { 'process.env.NODE_ENV': '"production"' },
    // The languages of blocks of code and the libraries that draw diagrams and formulas are files
    // of their own (the languages, Mermaid and KaTeX are built below, PlantUML is copied).
    plugins: [
      ...common.plugins,
      languagesApart(shared),
      {
        name: 'libraries-apart',
        setup(build) {
          build.onResolve({ filter: /^mermaid$/ }, () => ({ path: './mermaid.js', external: true }));
          build.onResolve({ filter: /^@plantuml\/core$/ }, () => ({ path: `./${PLANTUML_FOLDER}/plantuml.js`, external: true }));
          build.onResolve({ filter: /^math-library$/ }, () => ({ path: './katex.js', external: true }));
        },
      },
    ],
  };
}

/** `languages.js`: every language the list names, each one run only when a block of code needs it. */
function languagesBuild(shared) {
  const { names } = languageImports();
  return {
    ...common,
    stdin: {
      contents: [
        'const languages = {',
        ...names.map((name) => `  ${JSON.stringify(name)}: () => import(${JSON.stringify(name)}),`),
        '};',
        'export function load(name) {',
        '  return languages[name]();',
        '}',
      ].join('\n'),
      resolveDir: root,
      sourcefile: 'languages-entry.js',
    },
    outfile: path.join(dist, LANGUAGES_FILE),
    platform: 'browser',
    format: 'esm',
    target: 'chrome128',
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [...common.plugins, handedOver(shared)],
  };
}

/** The packages the script of the page and `languages.js` would both hold, each built by itself. */
async function sharedPackages() {
  const alone = { write: false, logLevel: 'silent', sourcemap: false, minify: false };
  const shared = new Set();
  // What the page hands over may bring other packages into it: asked again until none is in both.
  for (let round = 0; round < 6; round++) {
    const [page, languages] = await Promise.all([esbuild.build({ ...pageBuild(shared), ...alone }), esbuild.build({ ...languagesBuild(shared), ...alone })]);
    const inPage = packagesIn(page.metafile);
    const both = [...packagesIn(languages.metafile)].filter((name) => inPage.has(name));
    // Of the packages found, the ones a language imports itself: the others came with those.
    if (both.length === 0) return new Set([...shared].filter((name) => `handed-over:${name}` in languages.metafile.inputs));
    for (const name of both) shared.add(name);
  }
  throw new Error(`The packages of the page and of ${LANGUAGES_FILE} could not be told apart.`);
}

/** Stops the build when a package is in both scripts all the same: the two copies would not know each other. */
function checkApart(page, languages) {
  const inPage = packagesIn(page);
  const twice = [...packagesIn(languages)].filter((name) => inPage.has(name));
  if (twice.length > 0) throw new Error(`These packages are both in the script of the page and in ${LANGUAGES_FILE}: ${twice.join(', ')}.`);
}

const shared = await sharedPackages();

/** @type {import('esbuild').BuildOptions[]} */
const builds = [
  {
    ...common,
    entryPoints: ['src/extension.ts'],
    outfile: path.join(dist, 'extension.js'),
    platform: 'node',
    format: 'cjs',
    target: 'node20',
    external: ['vscode'],
  },
  pageBuild(shared),
  languagesBuild(shared),
  {
    ...common,
    entryPoints: { katex: 'src/webview/mathLibrary.ts' },
    outdir: dist,
    platform: 'browser',
    format: 'esm',
    target: 'chrome128',
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [
      ...common.plugins,
      {
        name: 'katex-styles',
        setup(build) {
          build.onResolve({ filter: /^katex-styles$/ }, (args) => ({ path: args.path, namespace: 'katex-styles' }));
          build.onLoad({ filter: /.*/, namespace: 'katex-styles' }, () => ({ contents: katexStyles().styles, loader: 'text' }));
        },
      },
    ],
  },
  {
    ...common,
    stdin: { contents: "export { default } from 'mermaid';", resolveDir: root, sourcefile: 'mermaid-entry.js' },
    outfile: path.join(dist, 'mermaid.js'),
    platform: 'browser',
    format: 'esm',
    target: 'chrome128',
    define: { 'process.env.NODE_ENV': '"production"' },
  },
  {
    ...common,
    entryPoints: { webview: 'src/webview/styles.css' },
    outdir: dist,
  },
];

/** `dist` may be a symbolic link to a folder elsewhere: empty it, never replace it. */
function cleanDist() {
  fs.mkdirSync(dist, { recursive: true });
  for (const entry of fs.readdirSync(dist)) fs.rmSync(path.join(dist, entry), { recursive: true, force: true });
}

/**
 * Copies the PlantUML engine into `dist`, byte for byte: what the page runs is exactly what the
 * package holds. It is a program of several megabytes already compiled into one file; bundling
 * it again would only risk changing it.
 */
function copyPlantUml() {
  const source = path.join(root, 'node_modules', ...PLANTUML_PACKAGE.split('/'));
  const target = path.join(dist, PLANTUML_FOLDER);
  fs.mkdirSync(target, { recursive: true });
  let bytes = 0;
  for (const file of PLANTUML_FILES) {
    fs.copyFileSync(path.join(source, file), path.join(target, file));
    bytes += fs.statSync(path.join(target, file)).size;
  }
  console.log(`  dist/${PLANTUML_FOLDER}/  ${PLANTUML_FILES.length} files, ${(bytes / 1024 / 1024).toFixed(1)}mb (copied from ${PLANTUML_PACKAGE})`);
  return source;
}

/**
 * Lists every package whose code ended up in `dist`, with its licence text. `also` holds, by
 * the name of a package, what else has to be said of it.
 */
function writeNotices(metafiles, copied, also) {
  const packages = new Map(copied);
  for (const metafile of metafiles) {
    for (const input of Object.keys(metafile.inputs)) {
      const absolute = path.resolve(root, input);
      const marker = `${path.sep}node_modules${path.sep}`;
      const at = absolute.lastIndexOf(marker);
      if (at < 0) continue;
      const parts = absolute.slice(at + marker.length).split(path.sep);
      const name = parts[0].startsWith('@') ? `${parts[0]}/${parts[1]}` : parts[0];
      if (!packages.has(name)) packages.set(name, path.join(absolute.slice(0, at + marker.length), name));
    }
  }
  const sections = [];
  for (const [name, directory] of [...packages].sort(([a], [b]) => a.localeCompare(b))) {
    let manifest = {};
    try {
      manifest = JSON.parse(fs.readFileSync(path.join(directory, 'package.json'), 'utf8'));
    } catch {
      // A folder without a manifest of its own: keep the name only.
    }
    const licenceFile = fs.existsSync(directory)
      ? fs.readdirSync(directory).find((file) => /^(licen[cs]e|copying|notice)(\.|$)/i.test(file))
      : undefined;
    const licence = typeof manifest.license === 'string' ? manifest.license : 'see the text below';
    const text = licenceFile ? fs.readFileSync(path.join(directory, licenceFile), 'utf8').trim() : '(no licence file in the package)';
    const more = also.has(name) ? `\n\n${also.get(name)}` : '';
    sections.push(`${'='.repeat(80)}\n${name} ${manifest.version ?? ''}\nLicence: ${licence}\n${'='.repeat(80)}\n\n${text}${more}\n`);
  }
  const header =
    'This extension includes code from the open source packages listed below.\n' +
    `Each one is distributed under its own licence. ${packages.size} packages.\n\n`;
  fs.writeFileSync(path.join(dist, 'THIRD_PARTY_NOTICES.txt'), header + sections.join('\n'));
  console.log(`  dist/THIRD_PARTY_NOTICES.txt  ${packages.size} packages`);
}

cleanDist();
const plantUml = copyPlantUml();
if (watch) {
  const contexts = await Promise.all(builds.map((options) => esbuild.context(options)));
  await Promise.all(contexts.map((context) => context.watch()));
  console.log('Watching for changes…');
} else {
  const results = await Promise.all(builds.map((options) => esbuild.build(options)));
  checkApart(results[1].metafile, results[2].metafile);
  console.log(`  dist/${LANGUAGES_FILE} is handed, by the page: ${[...shared].sort().join(', ')}`);
  if (production) {
    const fonts = new Map([[KATEX_PACKAGE, katexFontsNotice(katexStyles().fonts)]]);
    writeNotices(results.map((result) => result.metafile).filter(Boolean), [[PLANTUML_PACKAGE, plantUml]], fonts);
  }
}
