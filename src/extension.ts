import * as vscode from 'vscode';
import { pickDocumentLink } from './host/documentLink';
import { l10n, loadTexts, regionHints } from './host/l10n';
import { MarkdownVisualEditorProvider, VIEW_TYPE } from './host/provider';
import { diagramLabel } from './host/strings';
import { STRUCTURE_VIEW, StructureView } from './host/structureView';
import { DIAGRAM_LANGUAGE_NAMES, DIAGRAM_TEMPLATES, fencedDiagram } from './host/templates';
import { CONTEXT_DIAGRAM, CONTEXT_LINK, MAX_LINK_LENGTH, VIEW_COMMANDS, type EditorCommandName } from './shared/protocol';

/** Commands that are simply carried out by the focused visual editor. */
const FORWARDED: readonly EditorCommandName[] = [
  'toggleBold',
  'toggleItalic',
  'toggleStrikethrough',
  'toggleInlineCode',
  'insertLink',
  'toggleBulletList',
  'toggleNumberedList',
  'toggleTaskList',
  'toggleBlockquote',
  'insertCodeBlock',
  'insertMath',
  'insertFrontMatter',
  'tableOfContents',
  'goToFootnote',
];

/**
 * The address of the link a command was chosen for, in the menu VS Code shows for a right click
 * on the page: VS Code hands the command what the page said about the click.
 */
function clickedLink(context: unknown): string | undefined {
  if (typeof context !== 'object' || context === null) return undefined;
  const href = (context as Record<string, unknown>)[CONTEXT_LINK];
  return typeof href === 'string' && href !== '' && href.length <= MAX_LINK_LENGTH ? href : undefined;
}

/**
 * The line the diagram a command was chosen for starts on, in the menu VS Code shows for a right
 * click on the page. Undefined when the command was run from anywhere else.
 */
function clickedDiagram(context: unknown): number | undefined {
  if (typeof context !== 'object' || context === null) return undefined;
  const line = (context as Record<string, unknown>)[CONTEXT_DIAGRAM];
  return typeof line === 'string' && /^[1-9]\d{0,8}$/.test(line) ? Number(line) : undefined;
}

function activeResource(): vscode.Uri | undefined {
  const textEditor = vscode.window.activeTextEditor;
  if (textEditor) return textEditor.document.uri;
  const input = vscode.window.tabGroups.activeTabGroup.activeTab?.input;
  if (input instanceof vscode.TabInputText || input instanceof vscode.TabInputCustom) return input.uri;
  return undefined;
}

export async function activate(context: vscode.ExtensionContext): Promise<unknown> {
  const log = vscode.window.createOutputChannel('AyvuMD', { log: true });
  // Before anything is shown: every text below is asked in the language VS Code is shown in.
  await loadTexts(vscode.Uri.joinPath(context.extensionUri, 'l10n'), log);
  const provider = new MarkdownVisualEditorProvider(context, log);
  const structure = new StructureView(provider);
  const command = (name: string, handler: (...args: unknown[]) => unknown): vscode.Disposable =>
    vscode.commands.registerCommand(`ayvumd.${name}`, (...args: unknown[]) => {
      try {
        const result = handler(...args);
        if (result instanceof Promise) {
          return result.catch((error: unknown) => {
            log.error(`Command ayvumd.${name} failed: ${error instanceof Error ? error.message : String(error)}`);
            throw error;
          });
        }
        return result;
      } catch (error) {
        log.error(`Command ayvumd.${name} failed: ${error instanceof Error ? error.message : String(error)}`);
        throw error;
      }
    });

  context.subscriptions.push(
    log,
    provider,
    vscode.window.registerCustomEditorProvider(VIEW_TYPE, provider, {
      supportsMultipleEditorsPerDocument: true,
      // The view is rebuilt from the document when its tab is shown again, so no hidden page is
      // kept in memory. Search is provided by the editor itself: the built-in find widget only
      // sees the lines currently drawn.
      webviewOptions: { retainContextWhenHidden: false, enableFindWidget: false },
    }),
    command('openVisualEditor', (resource) => {
      const uri = resource instanceof vscode.Uri ? resource : activeResource();
      return uri ? provider.openVisualEditor(uri) : undefined;
    }),
    command('openTextEditor', () => provider.openTextEditor()),
    command('setAsDefaultEditor', () => provider.setDefaultEditor(true)),
    command('unsetAsDefaultEditor', () => provider.setDefaultEditor(false)),
    command('enterReadingMode', () => provider.setMode('read')),
    command('enterEditMode', () => provider.setMode('edit')),
    command('insertDiagram', async () => {
      const picked = await provider.pick(
        // The language is shown next to each name and can be typed to narrow the list down.
        DIAGRAM_TEMPLATES.map((template) => ({
          label: diagramLabel(template.id),
          description: DIAGRAM_LANGUAGE_NAMES[template.language],
          template,
        })),
        l10n.t('Select the kind of diagram'),
      );
      if (picked) provider.sendCommand('insertBlock', fencedDiagram(picked.template));
    }),
    command('insertDocumentLink', async () => {
      const from = provider.activeDocumentUri;
      if (!from) return;
      const link = await pickDocumentLink(from, provider.pick);
      if (link) provider.writeLink(from, link.target, link.text);
    }),
    // Light and dark are VS Code's: its own command switches between the two themes the user
    // chose for them in the settings, and the editor follows the theme of the window.
    command('toggleTheme', () => vscode.commands.executeCommand('workbench.action.toggleLightDarkThemes')),
    command('insertTable', () => {
      const first = l10n.t('Column 1');
      const second = l10n.t('Column 2');
      provider.sendCommand('insertTable', `| ${first} | ${second} |\n| --- | --- |\n|  |  |`);
    }),
    command('goToHeading', () => provider.goToHeading()),
    structure,
    // The view of the structure, brought in sight in the side bar: the command VS Code makes for every view.
    command('showStructure', () => vscode.commands.executeCommand(`${STRUCTURE_VIEW}.focus`)),
    // From a heading of that view. Run from anywhere else, with anything else, it does nothing.
    command('revealHeading', (index, line, text) => {
      const isLine = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
      return isLine(index) && isLine(line) && typeof text === 'string' ? provider.revealHeading(index, line, text) : undefined;
    }),
    command('exportHtml', () => provider.exportHtml()),
    command('exportPdf', () => provider.exportPdf()),
    // From the menu of a diagram, for that diagram; from anywhere else, for the one the cursor is in.
    command('enlargeDiagram', (context) => provider.diagramCommand('enlargeDiagram', clickedDiagram(context))),
    command('saveDiagram', (context) => provider.diagramCommand('saveDiagram', clickedDiagram(context))),
    command('quickFix', () => provider.quickFix()),
    command('pasteAsPlainText', () => provider.pasteAsPlainText()),
    // From the menu of a link. Without a link to act on (run from a key binding, say) they do nothing.
    command('openLink', (context) => {
      const href = clickedLink(context);
      if (href) provider.followLink(href);
    }),
    command('copyLinkAddress', (context) => {
      const href = clickedLink(context);
      return href ? provider.copyLinkAddress(href) : undefined;
    }),
    ...VIEW_COMMANDS.map((name) => command(name, () => provider.sendViewCommand(name))),
    command('setHeading', async () => {
      const items = [
        { label: l10n.t('Paragraph'), level: 0 },
        ...[1, 2, 3, 4, 5, 6].map((level) => ({ label: l10n.t('Heading {0}', level), level })),
      ];
      const picked = await provider.pick(items, l10n.t('Select the heading level'));
      if (picked) provider.sendCommand('setHeading', picked.level);
    }),
    ...FORWARDED.map((name) => command(name, () => provider.sendCommand(name))),
  );

  if (context.extensionMode !== vscode.ExtensionMode.Test) return undefined;
  return {
    test: {
      ...provider.testApi,
      /** The language VS Code is shown in, what is known of where the user is, and the language chosen. */
      language: () => ({ display: vscode.env.language, hints: regionHints(), tag: l10n.language }),
      /**
       * Speaks the language VS Code would ask for if it were shown in `display`, with these hints;
       * the real ones when left out. Editors already open keep the texts they were given.
       */
      useLanguage: (display?: string, hints?: readonly string[]) =>
        loadTexts(vscode.Uri.joinPath(context.extensionUri, 'l10n'), log, display, hints),
      /** What the view of the structure, in the side bar, shows. */
      structure: () => structure.snapshot(),
    },
  };
}

export function deactivate(): void {
  // Everything is released through `context.subscriptions`.
}
