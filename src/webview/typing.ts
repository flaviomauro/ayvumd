// What typing does besides writing a character, the way VS Code's own editor does it for
// Markdown: a bracket closes itself, a mark typed over a selection goes around it, and several
// cursors can be placed and typed at together. Each follows the setting VS Code has for it.
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';
import { EditorSelection, EditorState, Prec, type Extension, type TransactionSpec } from '@codemirror/state';
import { EditorView, keymap, rectangularSelection } from '@codemirror/view';
import type { AutoCloseMode, AutoSurroundMode, CursorModifier } from '../shared/protocol';
import { IS_MAC } from './environment';

/** The pairs VS Code closes by itself in Markdown. */
const CLOSING: Readonly<Record<string, string>> = { '(': ')', '[': ']', '{': '}', '<': '>' };
/** What VS Code puts around a selection in Markdown when it is typed over one. */
const SURROUNDING: Readonly<Record<string, string>> = {
  ...CLOSING,
  '`': '`',
  _: '_',
  '*': '*',
  "'": "'",
  '"': '"',
  '~': '~',
  $: '$',
};
/** For the setting that tells quotes from brackets, these are the quotes. */
const QUOTES = new Set(['`', "'", '"']);

export interface TypingSettings {
  autoClose: AutoCloseMode;
  autoSurround: AutoSurroundMode;
  cursorModifier: CursorModifier;
}

/**
 * What typing `typed` over the selection does when it is one of the marks that go around text:
 * the change that puts the pair around every selection, or the plain replacement when the
 * settings say that this mark is only a character. Null when the typing is not about a
 * selection, and is left to the editor.
 */
export function surround(state: EditorState, typed: string, mode: AutoSurroundMode): TransactionSpec | null {
  const close = SURROUNDING[typed];
  if (close === undefined || state.readOnly || state.selection.ranges.some((range) => range.empty)) return null;
  const allowed = mode === 'languageDefined' || (mode === 'quotes' && QUOTES.has(typed)) || (mode === 'brackets' && !QUOTES.has(typed));
  if (!allowed) {
    // A bracket would otherwise be put around the selection by the part that closes brackets.
    return typed in CLOSING ? { ...state.replaceSelection(typed), userEvent: 'input.type', scrollIntoView: true } : null;
  }
  return {
    ...state.changeByRange((range) => ({
      changes: [
        { from: range.from, insert: typed },
        { from: range.to, insert: close },
      ],
      // The text stays selected, between the two marks.
      range: EditorSelection.range(range.anchor + typed.length, range.head + typed.length),
    })),
    userEvent: 'input.type',
    scrollIntoView: true,
  };
}

/** True when this click adds a cursor instead of moving the only one. */
export function addsCursor(event: Pick<MouseEvent, 'altKey' | 'metaKey' | 'ctrlKey' | 'shiftKey'>, modifier: CursorModifier, mac = IS_MAC): boolean {
  if (modifier === 'alt') return event.altKey && !event.shiftKey;
  return mac ? event.metaKey : event.ctrlKey;
}

/** True when this click follows a link while editing: the key that does not add a cursor. */
export function followsLink(event: Pick<MouseEvent, 'altKey' | 'metaKey' | 'ctrlKey'>, modifier: CursorModifier, mac = IS_MAC): boolean {
  if (modifier === 'ctrlCmd') return event.altKey;
  return mac ? event.metaKey : event.ctrlKey;
}

/** The text that names the key that follows a link (see WEBVIEW_STRINGS). */
export function linkKey(modifier: CursorModifier, mac = IS_MAC): string {
  if (modifier === 'ctrlCmd') return mac ? 'key.option' : 'key.alt';
  return mac ? 'key.cmd' : 'key.ctrl';
}

export function typingExtensions(settings: TypingSettings): Extension[] {
  const extensions: Extension[] = [
    EditorState.allowMultipleSelections.of(true),
    EditorView.clickAddsSelectionRange.of((event) => addsCursor(event, settings.cursorModifier)),
    // Shift+Alt and a drag select a rectangle, one cursor per line.
    rectangularSelection({ eventFilter: (event) => event.altKey && event.shiftKey && event.button === 0 }),
    EditorView.inputHandler.of((view, _from, _to, text) => {
      if (view.composing || text.length !== 1) return false;
      const change = surround(view.state, text, settings.autoSurround);
      if (!change) return false;
      view.dispatch(change);
      return true;
    }),
  ];
  if (settings.autoClose !== 'never') {
    extensions.push(
      // Ahead of what the language of a code block says about its own brackets: in VS Code a
      // Markdown file has one set of pairs, whatever is written in it.
      Prec.high(
        EditorState.languageData.of(() => [
          {
            closeBrackets: {
              brackets: Object.keys(CLOSING),
              // Before white space only, or also before what usually follows a closing bracket.
              // White space always counts; an empty list would be read as "the usual one".
              before: settings.autoClose === 'beforeWhitespace' ? ' ' : ')]}:;>,.',
            },
          },
        ]),
      ),
      closeBrackets(),
      keymap.of(closeBracketsKeymap),
    );
  }
  return extensions;
}
