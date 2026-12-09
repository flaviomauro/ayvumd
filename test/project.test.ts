// Checks that the pieces of the project that must agree with each other do: the manifest, its
// translations, the texts used in the code and the diagram templates.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { MARKDOWN_PATTERNS } from '../src/host/associations';
import { isMarkdownPath } from '../src/host/links';
import { LOCALES } from '../src/host/locale';
import { DIAGRAM_TEMPLATES, fencedDiagram } from '../src/host/templates';
import { hashChunks, hashText } from '../src/shared/hash';
import { CONTEXT_DIAGRAM, CONTEXT_LINK, CONTEXT_MATH, CONTEXT_MODE, HOST_COMMANDS, PDF_PAPERS, VIEW_COMMANDS } from '../src/shared/protocol';
import { DIAGRAM_LABELS, WEBVIEW_STRINGS } from '../src/shared/strings';
import { findBlocks } from '../src/webview/livePreview/blocks';
import { stateOf } from './support/preview';

// The tests run with the project folder as working directory (see scripts/test.mjs).
const root = process.cwd();
const read = (file: string): string => fs.readFileSync(path.join(root, file), 'utf8');
const json = <T>(file: string): T => JSON.parse(read(file)) as T;

interface Manifest {
  main: string;
  l10n?: string;
  engines: { vscode: string };
  dependencies?: Record<string, string>;
  devDependencies: Record<string, string>;
  activationEvents: string[];
  capabilities: { untrustedWorkspaces: { restrictedConfigurations: string[] } };
  contributes: {
    commands: { command: string; title: string; category?: string; icon?: string }[];
    customEditors: { viewType: string; selector: { filenamePattern: string }[]; priority: string }[];
    submenus: { id: string; label: string }[];
    /** An entry is a command or a menu that opens from it. */
    menus: Record<string, { command?: string; submenu?: string; when?: string; group?: string }[]>;
    keybindings: { command: string; key: string; mac?: string; when?: string }[];
    configuration: { properties: Record<string, { default: unknown; description: string; scope?: string; enum?: string[] }> };
    views: Record<string, { id: string; name: string; when?: string; visibility?: string }[]>;
  };
}

const manifest = json<Manifest>('package.json');

function sourceFiles(directory: string): string[] {
  return fs.readdirSync(path.join(root, directory), { withFileTypes: true }).flatMap((entry) => {
    const file = `${directory}/${entry.name}`;
    if (entry.isDirectory()) return sourceFiles(file);
    return entry.name.endsWith('.ts') ? [file] : [];
  });
}

/** Every text written directly in a call to the localisation function. */
function localizedLiterals(): string[] {
  const found: string[] = [];
  for (const file of sourceFiles('src')) {
    for (const match of read(file).matchAll(/l10n\.t\(\s*'((?:[^'\\]|\\.)*)'/g)) found.push(match[1]!.replace(/\\(.)/g, '$1'));
  }
  return found;
}

/** What a translation must keep: "{0}" for an argument and, in the texts of the editor library, "$" for a number. */
const placeholders = (text: string): string[] => [...text.matchAll(/\{\d+\}|\$/g)].map((match) => match[0]).sort();

/** The languages with texts of their own: the file with all of them, then the files of what a country says differently. */
const complete = [...new Set(LOCALES.flatMap((locale) => locale.files.slice(0, 1)))];
const regional = LOCALES.filter((locale) => locale.files.length > 1).map((locale) => ({
  tag: locale.tag,
  base: locale.files[0]!,
  file: locale.files[1]!,
}));
/** "bundle.l10n.pt-br.json" → "pt-br": the display language of VS Code the file is for. */
const languageOf = (file: string): string => /^bundle\.l10n\.(.+)\.json$/.exec(file)?.[1] ?? '';

describe('translations of the texts used in the code', () => {
  const english = new Set([...Object.values(WEBVIEW_STRINGS), ...Object.values(DIAGRAM_LABELS), ...localizedLiterals()]);
  const bundle = (file: string): Record<string, string> => json<Record<string, string>>(`l10n/${file}`);

  it('finds the texts passed to the localisation function', () => {
    assert.ok(localizedLiterals().length >= 5);
  });

  it('are the files the languages name, and no other', () => {
    assert.deepEqual(fs.readdirSync(path.join(root, 'l10n')).sort(), [...complete, ...regional.map((entry) => entry.file)].sort());
    assert.deepEqual(complete.map(languageOf).sort(), ['de', 'es', 'fr', 'it', 'pt-br']);
    assert.equal(regional.length, 7, 'the Spanish of seven countries');
  });

  it('are read by the extension itself: VS Code is not asked to load one', () => {
    // VS Code would load the file named after its display language, and knows one Spanish only.
    assert.equal(manifest.l10n, undefined);
    for (const file of sourceFiles('src')) assert.doesNotMatch(read(file), /vscode\.l10n\.t\(/, file);
  });

  for (const file of complete) {
    describe(file, () => {
      const translations = bundle(file);

      it('has a translation for every text', () => {
        assert.deepEqual([...english].filter((text) => !(text in translations)), []);
      });

      it('has no translation of a text that is no longer used', () => {
        assert.deepEqual(Object.keys(translations).filter((text) => !english.has(text)), []);
      });

      it('keeps the placeholders and leaves nothing empty', () => {
        for (const [text, translation] of Object.entries(translations)) {
          assert.equal(typeof translation, 'string', text);
          assert.notEqual(translation.trim(), '', text);
          assert.equal(translation, translation.trim(), text);
          assert.deepEqual(placeholders(translation), placeholders(text), text);
        }
      });
    });
  }

  for (const { tag, base, file } of regional) {
    describe(`${file} (${tag})`, () => {
      const general = bundle(base);
      const differences = bundle(file);

      it('says differently only texts the language has', () => {
        assert.ok(Object.keys(differences).length > 0);
        assert.deepEqual(Object.keys(differences).filter((text) => !(text in general)), []);
      });

      it('holds differences only, with the placeholders kept', () => {
        for (const [text, translation] of Object.entries(differences)) {
          assert.equal(typeof translation, 'string', text);
          assert.notEqual(translation.trim(), '', text);
          assert.equal(translation, translation.trim(), text);
          assert.notEqual(translation, general[text], `${text}: the same as in ${base}`);
          assert.deepEqual(placeholders(translation), placeholders(text), text);
        }
      });
    });
  }
});

describe('translations of the manifest', () => {
  const base = json<Record<string, string>>('package.nls.json');
  const used = new Set([...read('package.json').matchAll(/"%([^%"]+)%"/g)].map((match) => match[1]!));
  const translated = fs.readdirSync(root).filter((name) => /^package\.nls\..+\.json$/.test(name)).sort();

  it('defines every text the manifest refers to, and nothing else', () => {
    assert.deepEqual([...used].filter((key) => !(key in base)), []);
    assert.deepEqual(Object.keys(base).filter((key) => !used.has(key)), []);
  });

  it('exist for the languages the texts of the code are in', () => {
    // VS Code looks for the file of its display language, then of that language without its last part.
    assert.deepEqual(translated, complete.map((file) => `package.nls.${languageOf(file)}.json`).sort());
  });

  for (const file of translated) {
    it(`${file} translates exactly the same keys`, () => {
      const texts = json<Record<string, string>>(file);
      assert.deepEqual(Object.keys(texts).sort(), Object.keys(base).sort());
      for (const [key, value] of Object.entries(texts)) {
        assert.equal(typeof value, 'string', key);
        assert.notEqual(value.trim(), '', key);
        assert.equal(value, value.trim(), key);
      }
    });
  }
});

describe('files of translations', () => {
  /** A character that cannot be seen, or that ends a line otherwise than a line feed does. */
  const invisible = (code: number): boolean =>
    (code < 0x20 && code !== 0x0a) ||
    (code >= 0x7f && code <= 0xa0) ||
    code === 0xad ||
    (code >= 0x200b && code <= 0x200f) ||
    (code >= 0x2028 && code <= 0x202f) ||
    code === 0x2060 ||
    code === 0xfeff;

  it('are not alone in showing every character: the code and the documents do too', () => {
    // A character that cannot be seen in the code is one nobody reviews. Where one is meant, it is
    // written by its number: String.fromCharCode(0xa0).
    const folders = ['src', 'test', 'scripts'];
    const files = fs.readdirSync(root).filter((name) => /\.(md|json|mjs|cjs|js|ts)$/.test(name) && !/^package-lock\.json$/.test(name));
    const walk = (folder: string): void => {
      for (const entry of fs.readdirSync(path.join(root, folder), { withFileTypes: true })) {
        const relative = `${folder}/${entry.name}`;
        if (entry.isDirectory()) walk(relative);
        else if (/\.(ts|mjs|cjs|js|json|css|html|md)$/.test(entry.name)) files.push(relative);
      }
    };
    folders.forEach(walk);
    assert.ok(files.length > 60, `${files.length} files`);
    for (const file of files) {
      // A tab is seen as the space it leaves; the rest of what cannot be seen is not.
      const found = [...read(file)].map((char) => char.codePointAt(0)!).filter((code) => invisible(code) && code !== 0x09);
      assert.deepEqual([...new Set(found)].map((code) => `U+${code.toString(16)}`), [], file);
    }
  });

  it('show every character: a no-break space is written as its escape', () => {
    const files = [
      ...fs.readdirSync(path.join(root, 'l10n')).map((name) => `l10n/${name}`),
      ...fs.readdirSync(root).filter((name) => /^package\.nls.*\.json$/.test(name)),
    ];
    assert.ok(files.length >= 18);
    for (const file of files) {
      const found = [...read(file)].map((char) => char.codePointAt(0)!).filter(invisible);
      assert.deepEqual(found.map((code) => `U+${code.toString(16)}`), [], file);
    }
  });
});

describe('manifest', () => {
  const commands = manifest.contributes.commands.map((entry) => entry.command);

  it('starts the bundled extension and bundles everything it needs', () => {
    assert.equal(manifest.main, './dist/extension.js');
    assert.deepEqual(Object.keys(manifest.dependencies ?? {}), [], 'nothing is installed next to the extension');
    assert.deepEqual(manifest.activationEvents, [], 'VS Code derives the activation from what is contributed');
  });

  it('asks for the VS Code version whose API it is compiled against', () => {
    assert.equal(manifest.engines.vscode, `^${manifest.devDependencies['@types/vscode']}`);
  });

  it('pins every dependency to one exact version', () => {
    for (const [name, version] of Object.entries(manifest.devDependencies)) assert.match(version, /^\d+\.\d+\.\d+$/, name);
  });

  it('gives every command a category and uses one prefix for all of them', () => {
    assert.equal(new Set(commands).size, commands.length);
    for (const entry of manifest.contributes.commands) {
      assert.match(entry.command, /^markdownVisual\.[A-Za-z]+$/);
      assert.equal(entry.category, '%command.category%', entry.command);
    }
  });

  it('draws the button that opens this editor unlike the preview of VS Code, and each button of the title bar unlike the others', () => {
    const icon = (name: string | undefined): string => manifest.contributes.commands.find((entry) => entry.command === name)?.icon ?? '';
    // In the title bar of a Markdown file this button stands beside "Open Preview to the Side" of
    // VS Code, which is drawn as "$(open-preview)": drawn alike, one is taken for the other.
    assert.equal(icon('markdownVisual.openVisualEditor'), '$(markdown)');
    const buttons = (manifest.contributes.menus['editor/title'] ?? []).filter((entry) => entry.group?.startsWith('navigation@'));
    assert.ok(buttons.length >= 7);
    for (const button of buttons) {
      assert.match(icon(button.command), /^\$\([a-z-]+\)$/, `${button.command} is drawn, not written`);
      assert.equal(['$(open-preview)', '$(preview)'].includes(icon(button.command)), false, button.command);
    }
    const drawn = buttons.map((button) => icon(button.command));
    assert.equal(new Set(drawn).size, drawn.length, 'no two buttons are drawn alike');
  });

  it('lets the editor ask only for commands it declares, the ones that insert something', () => {
    for (const name of HOST_COMMANDS) {
      assert.ok(commands.includes(`markdownVisual.${name}`), name);
      assert.match(name, /^insert[A-Z]/, name);
    }
  });

  it('has a switch, on by default, for the list "/" opens', () => {
    const { properties } = manifest.contributes.configuration;
    assert.equal(properties['markdownVisual.slashCommands']?.default, true);
  });

  it('has a switch, on by default, for the tables of contents that follow the headings as they are typed', () => {
    const { properties } = manifest.contributes.configuration;
    assert.equal(properties['markdownVisual.updateTableOfContents']?.default, true);
    assert.equal(properties['markdownVisual.updateTableOfContents']?.scope, properties['markdownVisual.slashCommands']?.scope);
  });

  it('places in menus only commands it declares, and limits each one in the command palette', () => {
    const submenus = manifest.contributes.submenus.map((entry) => entry.id);
    for (const [menu, entries] of Object.entries(manifest.contributes.menus)) {
      for (const entry of entries) {
        const name = entry.command ?? entry.submenu ?? '';
        // Either a command of the extension or one of its own menus, never both.
        assert.equal(entry.command === undefined, entry.submenu !== undefined, `${menu}: ${name}`);
        if (entry.command !== undefined) assert.ok(commands.includes(entry.command), `${menu}: ${name}`);
        else assert.ok(submenus.includes(name), `${menu}: ${name}`);
        assert.ok(entry.when && entry.when.trim() !== '', `${menu}: ${name} is shown everywhere`);
      }
    }
    const palette = (manifest.contributes.menus.commandPalette ?? []).map((entry) => entry.command);
    assert.deepEqual([...palette].sort(), [...commands].sort());
  });

  it('has, for each menu of its own, a name and something in it', () => {
    const { submenus, menus } = manifest.contributes;
    assert.equal(new Set(submenus.map((entry) => entry.id)).size, submenus.length);
    for (const { id, label } of submenus) {
      assert.match(id, /^markdownVisual\.[A-Za-z]+$/);
      assert.match(label, /^%menu\.[A-Za-z]+%$/, id);
      assert.ok((menus[id] ?? []).length > 0, `${id} is empty`);
      // A menu that is opened from nowhere is never seen.
      assert.ok(Object.values(menus).some((entries) => entries.some((entry) => entry.submenu === id)), `${id} is opened from no menu`);
    }
  });

  it('adds to the menu of a right click only in its own editor, by what the page says of the click', () => {
    const entries = manifest.contributes.menus['webview/context'] ?? [];
    assert.ok(entries.length > 0);
    const HERE = "webviewId == 'markdownVisual.editor'";
    const whenOf = (name: string): string => entries.find((entry) => (entry.command ?? entry.submenu) === `markdownVisual.${name}`)?.when ?? '';
    for (const entry of entries) assert.ok(entry.when?.startsWith(`${HERE}`), `${entry.command ?? entry.submenu}: ${entry.when}`);
    // What changes the document is offered for the text of a document that is being edited.
    const edited = `${HERE} && ${CONTEXT_MODE} == 'edit' && webviewSection == 'text'`;
    for (const name of ['formatMenu', 'insertMenu', 'pasteAsPlainText']) assert.equal(whenOf(name), edited, name);
    // What copies it is offered for the text of any document, edited or only read.
    assert.equal(whenOf('copyAsFormattedText'), `${HERE} && webviewSection == 'text'`);
    // What a link is asked from the menu is offered on a link, and nowhere else: not in the palette.
    const palette = manifest.contributes.menus.commandPalette ?? [];
    for (const name of ['openLink', 'copyLinkAddress']) {
      assert.equal(whenOf(name), `${HERE} && ${CONTEXT_LINK}`, name);
      assert.equal(palette.find((entry) => entry.command === `markdownVisual.${name}`)?.when, 'false', name);
    }
    // The page says nothing else: every other name in these conditions is one VS Code has.
    const names = new Set(entries.flatMap((entry) => [...(entry.when ?? '').matchAll(/[A-Za-z][\w.]*(?= *(?:==|&&|$))/g)].map((match) => match[0])));
    assert.deepEqual([...names].sort(), [CONTEXT_DIAGRAM, CONTEXT_LINK, CONTEXT_MODE, 'webviewId', 'webviewSection'].sort());
    // What is done with a drawing is offered on a diagram that is drawn, edited or only read, and
    // by name for the diagram the cursor is in.
    for (const name of ['enlargeDiagram', 'saveDiagram']) {
      assert.equal(whenOf(name), `${HERE} && ${CONTEXT_DIAGRAM}`, name);
      assert.equal(palette.find((entry) => entry.command === `markdownVisual.${name}`)?.when, "activeCustomEditorId == 'markdownVisual.editor'", name);
      assert.equal((HOST_COMMANDS as readonly string[]).includes(name), false, name);
    }
    // Cut, copy and paste are VS Code's, in a group this menu adds two entries to: one after
    // its "Copy", which is the second of the group, and one after its "Paste", the third.
    assert.deepEqual(
      entries.filter((entry) => entry.group?.startsWith('5_cutcopypaste')).map((entry) => [entry.command, entry.group]),
      [
        ['markdownVisual.copyAsFormattedText', '5_cutcopypaste@2.5'],
        ['markdownVisual.pasteAsPlainText', '5_cutcopypaste@4'],
      ],
    );
  });

  it('has a place in the menus for the commands that change nothing in the document, and a key for those that fold', () => {
    const { menus, keybindings } = manifest.contributes;
    for (const name of VIEW_COMMANDS) {
      const command = `markdownVisual.${name}`;
      // Not limited to a document that is being edited: they change nothing in it.
      const shownIn = (menu: string): string => (menus[menu] ?? []).find((entry) => entry.command === command)?.when ?? '(missing)';
      for (const menu of ['commandPalette', 'editor/title', 'webview/context']) {
        assert.equal(shownIn(menu).includes('markdownVisual.mode'), false, `${menu}: ${name}`);
        assert.notEqual(shownIn(menu), '(missing)', `${menu}: ${name}`);
      }
      const key = keybindings.find((entry) => entry.command === command);
      if (!/fold/i.test(name)) {
        // Copying has the key VS Code gives it; this other copy is asked for by name, or given a key by who wants one.
        assert.equal(key, undefined, name);
        continue;
      }
      assert.ok(key, name);
      // The keys the text editor of VS Code has for the same thing, with Cmd where a Mac has it.
      assert.match(key.key, /^ctrl\+k ctrl\+[0j]$/, name);
      assert.equal(key.mac, key.key.replace(/ctrl/g, 'cmd'), name);
      assert.ok(key.when?.includes("activeCustomEditorId == 'markdownVisual.editor'"), name);
    }
  });

  it('offers what writes a formula only where formulas are read', () => {
    const { menus } = manifest.contributes;
    const command = 'markdownVisual.insertMath';
    const whenIn = (menu: string): string | undefined => (menus[menu] ?? []).find((entry) => entry.command === command)?.when;
    // In the menu of the title and in the palette, by what the extension says of the editor in front.
    const edited = `activeCustomEditorId == 'markdownVisual.editor' && ${CONTEXT_MODE} == 'edit' && ${CONTEXT_MATH}`;
    assert.equal(whenIn('editor/title'), edited);
    assert.equal(whenIn('commandPalette'), edited);
    // In the menu of a right click, by what the page says of the document that was clicked.
    assert.equal(whenIn('markdownVisual.insertMenu'), `webviewId == 'markdownVisual.editor' && ${CONTEXT_MATH}`);
    // Nothing else is held back by it.
    const others = Object.values(menus)
      .flat()
      .filter((entry) => entry.command !== command && entry.when?.includes(CONTEXT_MATH));
    assert.deepEqual(others, []);
  });

  it('offers the export where the tools of the editor are, for a document that is edited or only read', () => {
    const { menus } = manifest.contributes;
    for (const name of ['exportHtml', 'exportPdf']) {
      const command = `markdownVisual.${name}`;
      for (const menu of ['commandPalette', 'editor/title']) {
        const entry = (menus[menu] ?? []).find((candidate) => candidate.command === command);
        assert.equal(entry?.when, "activeCustomEditorId == 'markdownVisual.editor'", `${name} in ${menu}`);
      }
      // It is asked of the document, not of a place in it: the menu of a right click does not have it.
      assert.equal((menus['webview/context'] ?? []).some((entry) => entry.command === command), false, name);
      // The page runs it when the extension says so, and never asks for it itself.
      assert.equal((HOST_COMMANDS as readonly string[]).includes(name), false, name);
      assert.equal((VIEW_COMMANDS as readonly string[]).includes(name), false, name);
    }
  });

  it('lets only the user, and no workspace, name the program that makes a PDF', () => {
    const { properties } = manifest.contributes.configuration;
    // A setting of the machine is read from the settings of the user: a workspace cannot give it a value.
    assert.equal(properties['markdownVisual.pdfBrowserPath']?.scope, 'machine');
    assert.equal(properties['markdownVisual.pdfBrowserPath']?.default, '');
    // The extension reads it from there alone, whatever VS Code makes of the scope.
    assert.match(read('src/host/provider.ts'), /inspect<unknown>\('pdfBrowserPath'\)\?\.globalValue/);
    assert.equal(/get<[^>]*>\('pdfBrowserPath'\)/.test(read('src/host/provider.ts')), false);
    // The paper is one of two, the one most of the world uses unless told otherwise.
    assert.deepEqual(properties['markdownVisual.pdfPaperSize']?.enum, [...PDF_PAPERS]);
    assert.equal(properties['markdownVisual.pdfPaperSize']?.default, 'A4');
  });

  it('starts another program in one place only, by its path and with no shell', () => {
    const starters = sourceFiles('src').filter((file) => /node:child_process|\bchild_process\b/.test(read(file)));
    assert.deepEqual(starters, ['src/host/pdf.ts']);
    const source = read('src/host/pdf.ts');
    assert.match(source, /import \{ execFile \} from 'node:child_process';/);
    for (const other of ['exec(', 'execSync', 'spawn', 'fork(']) assert.equal(source.includes(other), false, other);
    assert.equal(/\bshell\s*:\s*(?:true|['"`])/.test(source), false, 'a shell is asked for');
    // The browser is never told to do without its own sandbox, nor to listen to anything.
    for (const flag of ['--no-sandbox', '--remote-debugging', '--disable-web-security', '--allow-file-access']) assert.equal(source.includes(flag), false, flag);
  });

  it('shows the structure of the document in the side bar while a visual editor is open, and has a command to bring it in sight', () => {
    const { views, menus, commands } = manifest.contributes;
    assert.deepEqual(Object.keys(views), ['explorer']);
    assert.deepEqual(views.explorer, [
      {
        id: 'markdownVisual.structure',
        name: '%view.structure.name%',
        contextualTitle: '%customEditor.displayName%',
        when: 'markdownVisual.hasEditors',
        visibility: 'collapsed',
      },
    ]);
    const command = 'markdownVisual.showStructure';
    for (const menu of ['commandPalette', 'editor/title']) {
      assert.equal((menus[menu] ?? []).find((entry) => entry.command === command)?.when, "activeCustomEditorId == 'markdownVisual.editor'", menu);
    }
    assert.equal((menus['webview/context'] ?? []).find((entry) => entry.command === command)?.when, "webviewId == 'markdownVisual.editor'");
    // What a heading of the view runs is not offered anywhere: it is nothing without a heading.
    assert.equal(commands.some((entry) => entry.command === 'markdownVisual.revealHeading'), false);
    assert.match(read('src/extension.ts'), /command\('revealHeading'/);
  });

  it('goes to a footnote and back with the key VS Code has for going to where something is defined', () => {
    const { menus, keybindings } = manifest.contributes;
    const command = 'markdownVisual.goToFootnote';
    const edited = "activeCustomEditorId == 'markdownVisual.editor' && markdownVisual.mode == 'edit'";
    // It moves the cursor: where nothing is edited there is none, and a click on the number does it.
    assert.equal((menus.commandPalette ?? []).find((entry) => entry.command === command)?.when, edited);
    assert.deepEqual(
      keybindings.filter((entry) => entry.command === command),
      [{ command, key: 'f12', when: edited }],
    );
  });

  it('offers the editor for the file names the links recognise as Markdown, as an option', () => {
    const [editor] = manifest.contributes.customEditors;
    assert.ok(editor);
    assert.equal(editor.viewType, 'markdownVisual.editor');
    assert.equal(editor.priority, 'option', 'never takes over Markdown files by itself');
    for (const { filenamePattern } of editor.selector) {
      assert.match(filenamePattern, /^\*\.[a-z]+$/);
      assert.equal(isMarkdownPath(filenamePattern.replace('*', 'file')), true, filenamePattern);
    }
    // Asked to, the extension makes this editor the default for these same names, and no other.
    assert.deepEqual(
      editor.selector.map((entry) => entry.filenamePattern),
      [...MARKDOWN_PATTERNS],
    );
  });

  it('keeps remote images off by default and out of reach of an untrusted workspace', () => {
    const { properties } = manifest.contributes.configuration;
    for (const name of Object.keys(properties)) assert.match(name, /^markdownVisual\.[A-Za-z]+$/);
    assert.equal(properties['markdownVisual.allowRemoteImages']?.default, false);
    assert.deepEqual(manifest.capabilities.untrustedWorkspaces.restrictedConfigurations, ['markdownVisual.allowRemoteImages']);
  });
});

describe('diagram templates', () => {
  it('have distinct ids and a name each', () => {
    const ids = DIAGRAM_TEMPLATES.map((template) => template.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.deepEqual([...ids].sort(), Object.keys(DIAGRAM_LABELS).sort());
  });

  it('are inserted as blocks the editor recognises as diagrams', () => {
    for (const template of DIAGRAM_TEMPLATES) {
      const block = fencedDiagram(template);
      assert.deepEqual(
        findBlocks(stateOf(block)),
        [{ kind: template.language, from: 0, to: block.length, text: template.code }],
        template.id,
      );
    }
  });
});

describe('content hash', () => {
  it('is FNV-1a of 32 bits', () => {
    assert.equal(hashText(''), 0x811c9dc5);
    assert.equal(hashText('a'), 0xe40c292c);
    assert.equal(hashText('foobar'), 0xbf9cf968);
  });

  it('does not depend on how the text is cut into pieces', () => {
    const text = 'line one\nline two\nação ✓ 🙂';
    assert.equal(hashChunks(['line one\n', 'line two', '\naçã', 'o ✓ 🙂']), hashText(text));
    assert.equal(hashChunks([]), hashText(''));
    assert.notEqual(hashText('ab'), hashText('ba'));
  });
});
