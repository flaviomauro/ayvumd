// Markdown as the editor understands it: CommonMark plus the GitHub extensions (tables, task
// lists, strikethrough, bare links, footnotes) and formulas between dollars, with an optional YAML
// front matter block at the top.
// Fenced code blocks are highlighted in their own language, loaded only when a block uses it.
import { commonmarkLanguage, markdown } from '@codemirror/lang-markdown';
import { yamlLanguage } from '@codemirror/lang-yaml';
import { HighlightStyle, Language, LanguageDescription, LanguageSupport } from '@codemirror/language';
import { languages } from '@codemirror/language-data';
import type { Extension } from '@codemirror/state';
import { parseMixed } from '@lezer/common';
import { styleTags, tags } from '@lezer/highlight';
import type { BlockContext, Line, MarkdownConfig } from '@lezer/markdown';
import { bounded, guarded } from '../shared/parseGuard';
import { markdownSyntax } from '../shared/syntax';
import { CODE_KINDS, type CodeKind } from './codeKinds';
import { colouring } from './colouring';

/**
 * Names a block of code is often given that the list of languages does not have: most are the
 * endings of the files of a language, which GitHub also reads. Each one with a name the list has.
 */
export const ALSO_NAMED: ReadonlyMap<string, string> = new Map([
  ['py', 'python'],
  ['rs', 'rust'],
  ['kt', 'kotlin'],
  ['kts', 'kotlin'],
  ['md', 'markdown'],
  ['hs', 'haskell'],
  ['pl', 'perl'],
  ['golang', 'go'],
  ['docker', 'dockerfile'],
  ['ps1', 'powershell'],
  ['pwsh', 'powershell'],
  ['mjs', 'javascript'],
  ['cjs', 'javascript'],
  ['mts', 'typescript'],
  ['cts', 'typescript'],
  ['htm', 'html'],
  ['svg', 'xml'],
  ['patch', 'diff'],
  ['proto', 'protobuf'],
  ['gradle', 'groovy'],
  ['erl', 'erlang'],
  ['clj', 'clojure'],
  ['jl', 'julia'],
  ['ml', 'ocaml'],
  ['pas', 'pascal'],
  ['vb', 'vb.net'],
  ['vbnet', 'vb.net'],
  ['cc', 'cpp'],
  ['cxx', 'cpp'],
  ['hpp', 'cpp'],
  ['h', 'c'],
  ['fs', 'fsharp'],
  ['postgres', 'postgresql'],
  ['pgsql', 'postgresql'],
  ['objectivec', 'objc'],
  ['ksh', 'shell'],
  ['styl', 'stylus'],
  ['cr', 'crystal'],
  ['wasm', 'webassembly'],
  ['wat', 'webassembly'],
]);

/** What a block is called when it holds no code: these names hold "tex", and are not LaTeX. */
const PLAIN_TEXT: ReadonlySet<string> = new Set(['text', 'plaintext']);

/**
 * The language of a block of code, by the first word written after its fence: one of the names
 * of a language of the list, a name that holds one ("jsonc", "python3") or one of the names above.
 */
export function codeLanguageNamed(info: string): LanguageDescription | null {
  const name = info.toLowerCase();
  if (PLAIN_TEXT.has(name)) return null;
  return LanguageDescription.matchLanguageName(languages, ALSO_NAMED.get(name) ?? name, true);
}

/** A language as the editor reads blocks of code in it: with its parser guarded (see parseGuard.ts). */
const guardedLanguages = new WeakMap<Language, Language>();

/**
 * The language the editor reads a block of code in, by the first word after its fence. Until the
 * language is loaded the editor leaves the block as text, loads it and reads the block again;
 * from then on its parser goes through the guard, and it is always the same one for a language.
 */
function codeLanguage(info: string): Language | LanguageDescription | null {
  const description = codeLanguageNamed(info);
  const loaded = description?.support?.language;
  if (!loaded) return description;
  let safe = guardedLanguages.get(loaded);
  if (!safe) {
    safe = new Language(loaded.data, guarded(loaded.parser), [], loaded.name);
    guardedLanguages.set(loaded, safe);
  }
  return safe;
}

/**
 * YAML front matter at the top of a document ("---" on the first line, closed by another "---").
 * Parsed as a Markdown block extension instead of wrapping the whole body in `yamlFrontmatter`'s
 * outer LRParser, so typing in the middle or end of a long document never re-scans the body.
 */
const frontmatterSyntax: MarkdownConfig = {
  defineNodes: [{ name: 'Frontmatter', block: true }, 'DashLine', 'FrontmatterContent'],
  props: [styleTags({ DashLine: tags.meta })],
  parseBlock: [
    {
      name: 'Frontmatter',
      before: 'HorizontalRule',
      parse(cx: BlockContext, line: Line): boolean {
        if (cx.lineStart !== 0 || line.text !== '---') return false;
        // A lone "---" with no following line is a thematic break, not front matter.
        if (!cx.nextLine()) return false;
        const opening = cx.elt('DashLine', 0, 3);
        let closeFrom = -1;
        do {
          if (line.text === '---') {
            closeFrom = cx.lineStart;
            break;
          }
        } while (cx.nextLine());
        if (closeFrom >= 0) {
          const children = [opening];
          if (closeFrom > 4) children.push(cx.elt('FrontmatterContent', 4, closeFrom - 1));
          children.push(cx.elt('DashLine', closeFrom, closeFrom + 3));
          const end = closeFrom + 3;
          cx.nextLine();
          cx.addElement(cx.elt('Frontmatter', 0, end, children));
        } else {
          const end = cx.prevLineEnd();
          const children = [opening];
          if (end > 4) children.push(cx.elt('FrontmatterContent', 4, end));
          cx.addElement(cx.elt('Frontmatter', 0, end, children));
        }
        return true;
      },
    },
  ],
  wrap: parseMixed((node) => (node.name === 'FrontmatterContent' ? { parser: yamlLanguage.parser } : null)),
};

/** The Markdown of the editor; `math` adds the formulas written between dollars. */
function markdownSupport(math: boolean): LanguageSupport {
  return markdown({
    base: commonmarkLanguage,
    extensions: [markdownSyntax(math), frontmatterSyntax],
    codeLanguages: codeLanguage,
    completeHTMLTags: false,
    // What a paste becomes is decided in one place (see paste.ts), by the settings of VS Code.
    pasteURLAsLink: false,
  });
}

/**
 * The language of a whole document: an optional front matter, then the Markdown. Its parser never
 * fails, and never gives a tree too deep to be walked: a document it would do either for is read
 * with no structure (see parseGuard.ts).
 */
function documentSupport(math: boolean): LanguageSupport {
  const whole = markdownSupport(math);
  const read = whole.language;
  return new LanguageSupport(new Language(read.data, bounded(read.parser), [], read.name), whole.support);
}

/**
 * Colours for code. A webview does not receive the token colours of the theme, only its interface
 * colours, so code borrows the ones VS Code uses for values in the debugger and for symbol kinds:
 * they exist in every theme, light, dark or high contrast.
 */
const KEYWORD_COLOUR = 'var(--vscode-symbolIcon-keywordForeground, var(--vscode-debugTokenExpression-name))';
const KIND_STYLES: Readonly<Record<CodeKind, { color: string; fontStyle?: string }>> = {
  keyword: { color: KEYWORD_COLOUR },
  string: { color: 'var(--vscode-debugTokenExpression-string)' },
  number: { color: 'var(--vscode-debugTokenExpression-number)' },
  atom: { color: 'var(--vscode-debugTokenExpression-boolean)' },
  comment: { color: 'var(--vscode-descriptionForeground)', fontStyle: 'italic' },
  type: { color: 'var(--vscode-symbolIcon-classForeground)' },
  function: { color: 'var(--vscode-symbolIcon-functionForeground)' },
  property: { color: 'var(--vscode-symbolIcon-propertyForeground)' },
  meta: { color: KEYWORD_COLOUR },
};
export const codeColours = HighlightStyle.define(CODE_KINDS.map(({ kind, tags }) => ({ tag: [...tags], ...KIND_STYLES[kind] })));

const colours = colouring(codeColours);

export const language: Extension = [documentSupport(true), colours];

let withoutMath: Extension | null = null;

/** The language of the editor, with formulas or, where the settings of VS Code turn them off, without. */
export function languageFor(math: boolean): Extension {
  if (math) return language;
  withoutMath ??= [documentSupport(false), colours];
  return withoutMath;
}
