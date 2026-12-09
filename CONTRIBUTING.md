# Contributing to AyvuMD

Requirements: Node.js 22.12 or later, and npm.

```sh
npm run deps            # installs dependencies (npm ci)
npm run typecheck       # type checking
npm run test            # unit tests
npm run test:coverage   # unit tests with per-file coverage across src/
npm run build           # builds dist/ (dev mode with source maps)
npm run harness         # browser test harness at http://127.0.0.1:5179/
npm run e2e             # end-to-end tests inside your local VS Code
npm run package         # production build in dist/ and ayvumd-<version>.vsix in repo root
```

To try the extension from source, open this folder in VS Code and launch **Run and Debug → Run
Extension** (`F5`).

`AYVUMD_DIST` redirects the build, harness, and VS Code tests to an alternate output directory
without touching `dist/`. Useful when developing while another VS Code window is running from
`dist/`:

```sh
AYVUMD_DIST=/path/to/dist-dev npm run build
AYVUMD_DIST=/path/to/dist-dev npm run harness
AYVUMD_DIST=/path/to/dist-dev npm run e2e
```

To install the packaged extension: **Extensions → … → Install from VSIX…**, or
`code --install-extension ayvumd-<version>.vsix`. In organizations managing VS Code with an
extension allowlist (`extensions.allowed`), VS Code refuses the VSIX until the extension is added to
the allowlist.

### Tests

`npm test` runs unit tests under Node alone. `npm run e2e` launches an isolated VS Code window with
a temporary profile and extensions folder to test the real editor end-to-end: typing, tables
(moving, sorting, horizontal scroll), front matter, alerts, footnotes, HTML and collapsible sections,
HTML tables and lists, blocks inside lists and quotes, deeply nested code beyond highlighting
limits, quotes/lists/emphasis nested thousands of levels deep, table of contents, folding sections by
headings, right-click menu context and actions, word count, synced scrolling between editors and
between two visual editors, copy as formatted text, export to HTML and PDF, Document Structure view,
diagrams, formulas, links, autocomplete suggestions, video, drag and drop, paste, headings, third-party
diagnostics, bracket pairs and multi-cursors, commands, default editor toggling, switching editors,
saving, external file edits, a 20,000-line document, and localized strings in every language. Your
personal settings, extensions, open windows, and clipboard are untouched: test settings go strictly
into the disposable profile and temp folder.

Unit tests are written to be machine-speed independent. ReDoS/performance guards (glob matching, HTML
parsing, drag payloads) measure CPU time consumed rather than wall-clock time, which on a busy
machine is mostly wait time. Tests that modify a document and inspect editor state retry if the
Markdown parser hasn't finished within the editor library's 20 ms per-edit budget: when behind, a
`<details>` section whose closing line was written by another editor is recognized on the next pass,
staying as written until then (typed directly in this editor, it opens immediately because the cursor
is inside it).

| Command | What it does |
|---|---|
| `npm run e2e` | Tests the working build (run `npm run build` first). |
| `npm run e2e -- --coverage` | Same, plus code coverage across the VS Code host and editor webview. |
| `npm run e2e -- --profile=dir` | Same, saving V8 CPU profiles into `dir`: one `.cpuprofile` (openable in Chromium DevTools) for each page startup and one for each marked test phase, such as typing in the long document test. Timing assertions are disabled because profiling adds overhead. Incompatible with `--coverage`. |
| `npm run e2e -- --vsix` | Tests the packaged build: inspects `.vsix` contents, extracts into a temp folder, and runs tests against that copy. |
| `npm run e2e -- --vsix --install` | Same, testing the copy installed by VS Code itself into a disposable profile. |
| `npm run e2e -- --only=words` | Runs only tests whose names match `words`; separate multiple patterns with a pipe (`--only="one phrase\|another phrase"`). |
| `npm run e2e -- --focus` | Waits before running for the test VS Code window to receive OS focus (click inside it). |
| `npm run e2e -- --display=pointer` | Leaves the test window wherever VS Code opens it: on the display holding the mouse pointer. |
| `npm run e2e -- --keep` | Keeps the temp directory (profile and logs); with `--coverage`, also keeps a trace log of webview activity. |
| `npm run e2e -- --trace` | Like `--keep`, with verbose VS Code logging enabled. |

Undo/redo tests and tests for chords forwarded by VS Code (`Ctrl/Cmd+Shift+O` and `Ctrl/Cmd+.`)
require OS focus on the test window because VS Code routes those commands and keybindings based on
keyboard focus. Without focus they are skipped and reported in the skip summary; run with `--focus`
and click the window to include them.

The long-document test logs open time and per-keystroke latency at the start, middle, and end of the
file, failing if any keystroke exceeds 16 ms. Any measurement over the threshold is retried once
before failing: immediately after jumping to the middle or end, the first few keystrokes wait for the
Markdown parser to reach that offset (the editor library spends up to 20 ms per edit catching up,
measuring ~22 ms), and background CPU load on the machine can also slow a run. The summary notes
whenever a retry occurred or if the test window was occluded. To benchmark another line count without
timing assertions: `MVE_E2E_LONG_LINES=100000 npm run e2e -- --only="long document"`.

The page-load test opens and closes two small documents—one plain text and one with a code block—six
times, recording from load start when the webview script arrived, when it finished initializing, and
when the document appeared: the first cold run separately, and the median of the other five. Because
VS Code recreates a webview each time its tab is shown, this measures the cost of switching tabs.

The test window must also be actively painted. If minimized, hidden, or on another workspace/desktop
(e.g., behind a fullscreen app), VS Code assigns zero dimensions to the editor and layout-based
assertions cannot run. Tests hitting that condition are reported as skipped with the reason; keep
the test window visible for a full run.

Mouse or keyboard input inside the test window during a run reaches the editors under test:
scrolling, clicking, or typing there mid-run can cause spurious failures (for instance, the scroll-sync
test checks exact viewport positions at each step). VS Code always opens test windows on whichever
display holds the mouse pointer, with no setting or CLI flag to override it. Therefore, on a Mac
laptop with an external monitor, the runner moves the test window to the secondary monitor as soon
as it opens, out of your way and sized consistently (1440 × 900, or whatever fits), printing which
display it chose. To do this, test VS Code launches with `--remote-debugging-pipe` (Chromium's
pipe-based DevTools protocol visible only to the runner, opening no TCP port). With `--coverage`
(which already opens a debugging port on `127.0.0.1`), the window is moved via that port because VS
Code ignores pipe mode when both flags are passed. The page is granted window-management permission
solely for that move and revoked immediately afterward. On single-display setups, Macs without a
built-in screen, Windows, and Linux, the window stays where VS Code placed it; `--display=pointer`
forces that behavior anywhere.

What the VS Code end-to-end tests do not cover directly:

- **Real drag and drop.** Tests dispatch drop events carrying the exact payloads VS Code's Explorer
  and browsers produce, rather than dragging with a physical mouse.
- **Real paste.** Likewise, tests dispatch paste events containing the plain text, rich HTML, and
  files a clipboard would hold. Pressing `Ctrl/Cmd+V` with an OS screenshot on the clipboard is not
  automated.
- **Real mouse and keyboard inside tables and front matter.** Tests dispatch click and key events
  and type via the browser's text-insertion command. Behaviors tied to real browser focus (clicking
  outside a field to commit, `Enter` inserting a newline in multiline fields, `Space` toggling a
  checkbox, `Enter` picking a menu item) were verified manually in the browser harness rather than
  inside VS Code. The same goes for clicking footnote numbers with a physical mouse, tested in the
  harness. For suggestions: inside VS Code, tests type, dispatch navigation keys, and trigger
  `Ctrl+Space`, verifying displayed items and inserted text; physical keystrokes were verified in
  the harness—whether the OS or VS Code intercepts `Ctrl+Space` before it reaches the webview is not
  verified in VS Code. Likewise for `Alt+↑` and `Alt+↓` inside table cells: dispatched synthetically
  in VS Code tests and verified physically in the macOS browser harness.
- **Keyboard shortcuts on other OSes.** Tests send folding shortcuts matching the host OS they run
  on. For other OSes, the browser harness supports `?platform=Win32` and
  `?platform=Linux%20x86_64`, switching the editor to that platform's shortcuts. Shortcuts were
  verified there with both US and Brazilian (ABNT2) key events—a simulation not yet run physically
  on Windows or Linux.
- **Save dialogs and opening browsers.** On HTML export and diagram image export, tests pass target
  paths directly instead of interacting with VS Code's save dialog and inspect the written files; the
  "Open in Browser" prompt button is not clicked. On enlarged diagrams, tests click toolbar buttons
  and send key events; mouse-wheel zoom, pinch zoom, and drag panning were verified manually in the
  harness. Exported images and diagrams are loaded by the test inside the webview rather than a
  standalone browser.
- **The PDF-generating browser.** One test swaps in a mock browser script that logs CLI arguments,
  captures the HTML input, and writes a mock PDF—verifying flags, HTML output, temp-folder cleanup,
  paper-size settings, browser failures, and missing-browser handling. Another test invokes the real
  installed browser when present (Chrome here) and verifies the generated PDF's title, web links,
  and absence of local machine paths; if no browser is installed, that test is skipped. Both pass
  the output path directly without opening save dialogs or clicking Open. On Windows, the mock test
  is skipped because the mock executable is a shell script. Page layout was inspected manually on a
  sample PDF.
- **Document Structure view.** Tree contents and active heading tracking are computed outside VS
  Code (`structureModel.ts`) and verified by unit tests, including typing-debounce behavior. Inside
  VS Code, tests inspect the tree items, indentation, message, and selection exposed by the provider
  and run the jump command as a click would. The rendered Explorer tree UI and physical clicks on it
  are not inspected visually.
- **Deeply nested text.** Stack exhaustion thresholds depend on the host platform. With Node's ~1 MB
  stack, unit tests reproduce the crashes guarded by the depth limits: syntax highlighting handles
  nearly 4,000 levels, and the document guard caps at half that (leaving a 2× safety margin, though
  a system with half the stack could still fail to highlight near the cap). The editor library's
  Markdown parser exhausts Node's stack around 2,200–2,400 nested emphasis levels when parsed cold
  (it gets deeper once warmed up), triggering the same plain-text fallback as the guard (and raw
  text in single-pass export, copy, and heading extraction). Consequently, tests guarantee parsing
  up to 1,500 emphasis levels and guarantee non-crashing behavior above that. In this Mac's VS Code
  test host the stack is larger, allowing e2e tests to verify the explicit limits themselves (100
  blocks, 32 rendered inline levels, 1,500 code levels, 2,000 document levels) independently of
  stack size. Each limit was temporarily disabled once to verify its tests fail: without the two
  document guards, a paragraph with 2,400 nested emphasis marks froze the editor.
- **Real third-party extensions.** Diagnostics and quick fixes are supplied by a mock spell checker
  registered by the test suite using VS Code's standard diagnostics/code-action APIs.
- **Untrusted workspaces.** The e2e test window trusts the test workspace. The rule blocking file
  writes outside an untrusted workspace is covered by unit tests.
- **Menus.** Tests run both default-editor commands and verify settings and opened editor types. Which
  command appears in menus and the Command Palette is controlled by VS Code via manifest `when`
  clauses, which tests do not visually open. The same applies to the right-click context menu: tests
  verify both ends—what context the webview reports on click (in text, table, link, reading mode) and
  what each menu command does—while unit tests verify all manifest conditions. Real right-clicks were
  verified manually in the macOS browser harness.
- **The real clipboard.** Tests do not overwrite the user's OS clipboard. For **Copy as Formatted
  Text**, they trigger the browser copy event on the webview and verify the generated rich HTML,
  plain Markdown, marker metadata, selection restoration, and VS Code clipboard permissions. Actual
  clipboard writes via the `…` menu or Command Palette and pasting into external apps are left to
  manual verification.
- **Mouse-wheel scrolling.** Tests scroll the text editor via VS Code's reveal-line API and scroll
  the visual editor directly, checking exact line alignment in both directions with default settings
  (`stickyScroll` on). The screen-row calculation aligning the text editor (`screenRows.ts`) is
  fuzz-tested in unit tests against a simulated VS Code line wrapper across thousands of random
  documents and viewport widths. Mouse wheels, keyboard scrolling, and scrollbars are not used by
  automated tests.
- **Two-key chords.** `Ctrl/Cmd+K Ctrl/Cmd+0` and `Ctrl/Cmd+K Ctrl/Cmd+J` are dispatched by VS Code
  based on keyboard focus. Tests run both commands directly and check their keybindings and `when`
  clauses in the manifest rather than pressing the chords physically.
- **VS Code in other languages.** The test host ships without language packs and always runs in
  English. Tests switch the extension's internal locale as if VS Code were set to each language and
  verify webview and quick-pick strings. Manifest translations (`package.nls.<lang>.json`) are
  checked by file validation: matching keys and non-empty values. VS Code's acceptance of
  `"locale": "es-co"` while keeping Spanish UI was verified in VS Code's source code rather than in
  a Spanish-language window.

### Keeping it lightweight

Because VS Code destroys and recreates a webview every time its tab becomes visible, startup payload
is paid on every tab switch, and per-edit work is paid on every keystroke. Here is how the editor
keeps both costs small:

- **Webviews load only the editor.** The core webview bundle (`webview.js`) is 0.9 MB. Over a
  hundred code block languages (1.05 MB) live in `languages.js`, loaded on demand only when a
  document contains a fenced block with a recognized language—after the document is already on
  screen. Mermaid, PlantUML, and KaTeX are also separate bundles fetched only when a document has a
  diagram or formula. Because the language bundle is built separately, it must share the exact same
  runtime instances of core editor packages as `webview.js`; the webview hands those shared packages
  to `languages.js` when loading it, and the build checks for and fails on any accidental
  duplication.
- **Per-edit rescanning touches only changed lines.** Tables, diagrams, formulas, HTML blocks, and
  foldable sections are not re-scanned across the entire document on each edit: previously parsed
  blocks are shifted to their new offsets, and only the modified region is rescanned (`scanBlocks` in
  `src/webview/livePreview/blocks.ts`), identified by comparing the old and new syntax trees so
  unchanged subtrees stay identical objects. A unit test mutates documents in 3,000 ways and asserts
  the incremental result matches a full-document scan every time.
- **Highlighting jumps straight to visible blocks.** By default, the editor library's highlighter
  walks the syntax tree from the very first block down to the viewport on every edit and scroll—ten
  thousand steps near the end of a 20,000-line document. Instead, the editor seeks directly to blocks
  in the viewport and hands each one to the same highlighter (`src/webview/colouring.ts`), producing
  identical token colors; a test verifies parity across arbitrary document slices.
- **Tree-depth counting** (the 2,000-level parse guard in `src/shared/parseGuard.ts`) matches
  unchanged blocks sequentially against the previous pass before falling back to map lookups.

Measured on the same machine comparing before and after builds across alternating runs
(`npm run e2e -- --only="the page of an editor|a long document"`), two runs each, with the test
window behind another window:

| | Before | After |
|---|---|---|
| Script loaded by every webview | 1,904 KB | 899 KB |
| Keystroke at end of a 20,000-line doc (669 KB) | 7.1 and 7.2 ms | 4.6 and 4.3 ms |
| Keystroke in the middle | 6.9 and 6.2 ms | 5.2 and 4.6 ms |
| Keystroke at the start | 2.9 and 3.0 ms | 2.6 and 3.2 ms |
| Page ready, 20,000-line doc | 84 and 98 ms | 71 and 81 ms |
| Page ready, small plain-text doc (median of 5 loads) | 72 and 86 ms | 69 and 85 ms |
| Page ready, small doc with a code block | 66 and 79 ms | 61 and 54 ms |

What those numbers don't show: small-page load time barely moved. Fetching the script into the
webview takes 20–50 ms regardless, dominated by VS Code's webview file-serving pipeline rather than
file size; loading less than half as much JS saves the browser from parsing and retaining a megabyte
of code per tab (unmeasured), though little wall time. Total package size did not shrink either: the
two bundles combined are 47 KB larger than the single bundle was because `webview.js` keeps full
copies of packages shared with `languages.js`. And at the end of a 100,000-line document, a
keystroke still takes 23 ms because the library's Markdown parser uses its entire 20 ms per-edit
budget there.

At the end of a 20,000-line document, out of the ~4.5 ms per keystroke, ~3 ms is spent inside the
library's Markdown parser walking unchanged blocks, and the rest is rendering the line.
`npm run e2e -- --profile=dir` breaks down the exact per-function cost.

### Structure

| Folder | Contents |
|---|---|
| `src/extension.ts`, `src/host/` | Extension host code running in Node/VS Code: registers the custom editor, syncs document state, opens links, detects locale, builds drop payloads, saves pasted media, lists workspace files and headings, forwards diagnostics, transfers cursor/scroll on editor switch, drives scroll sync, computes status-bar word counts, powers the Document Structure sidebar view (`structureView.ts`, with VS Code–independent tree logic in `structureModel.ts`), launches the PDF browser (`pdf.ts`, the only file spawning an external process), and updates default-editor associations on request. |
| `src/webview/` | The visual editor itself (CodeMirror 6), running inside the VS Code webview. |
| `src/shared/` | Code shared between host and webview: message protocol, UI strings, heading anchors, Markdown parser configuration (`syntax.ts`) with footnotes, math, and block-nesting limits (`nesting.ts`), parse depth guards (`parseGuard.ts`), Markdown serializer, byte-to-text helpers, word counting, scroll-sync target mapping, wrapped screen-row calculation for exact text-editor sync (`screenRows.ts`), and linear-time emphasis delimiter pairing (`markPairing.ts`). |
| `test/` | Unit tests, VS Code end-to-end tests (`test/e2e`), and the browser harness (`test/harness`). |
| `scripts/` | Build, test, packaging, and icon generation scripts using Node only. |
| `l10n/`, `package.nls*.json` | Translations: runtime UI strings and manifest strings. |
| `dist/` | Build output: `extension.js` (host), `webview.js` and `webview.css` (editor), `languages.js` (code block grammars loaded when needed), `mermaid.js` and `plantuml/` (diagram engines loaded when needed), and `katex.js` (math engine with embedded stylesheet and fonts loaded when needed). |

VS Code's document model is the single source of truth. The webview holds a mirror copy and both
sides exchange incremental changes; if concurrent edits cross (typing while an external program
modifies the file), your local edit is rebased onto the external change without losing keystrokes.

Pasted files are sent from the webview to the host as raw bytes. VS Code preserves binary messages
only in installed extensions; when running from source with `dist` symlinked (see below), it
coerces them to strings in transit. The webview detects this via a probe byte on the initial
handshake and falls back to base64 transfer when raw bytes aren't preserved.

The webview deliberately loads very few files. VS Code serves extension webview assets through a
queue with limited concurrency, and cancelled requests from a quickly closed tab occupy queue slots
for a while. When the diagram library was split across dozens of chunks, switching tabs mid-diagram
load left the next editor blank for several seconds. Bundling each engine into a single file—and
embedding KaTeX's stylesheet and 20 fonts inside `katex.js`—avoids this bottleneck. If a webview
still fails to initialize, the extension detects it and reloads automatically up to three times.

### Translations

All source strings in code are written in US English. Each translation is a JSON file keyed by the
English string:

| File | Contents |
|---|---|
| `package.nls.json` | English manifest strings: command titles and setting descriptions. |
| `package.nls.<lang>.json` | Same strings in `pt-br`, `es`, `fr`, `de`, and `it`. Loaded automatically by VS Code. |
| `l10n/bundle.l10n.<lang>.json` | All runtime strings in `pt-br`, `es`, `fr`, `de`, and `it`. |
| `l10n/bundle.l10n.es-<country>.json` | Only country-specific Spanish overrides; everything else inherits from `bundle.l10n.es.json`. |

In host code, strings are looked up via `l10n.t('English text')` from `src/host/l10n.ts`; webview
strings live in `src/shared/strings.ts` and are sent pre-translated. While the file format matches
VS Code's `l10n` format, the extension loads them itself instead of using `vscode.l10n`, because VS
Code loads only a single display-language bundle without distinguishing Spanish country variants.
Language and country detection lives in `src/host/locale.ts`.

To add or change a string, update the source code and every full `bundle.l10n` file; update
country override files only when that country uses a different wording. `npm test` verifies that
every translation has all keys and no extras, preserves placeholders (`{0}`, `$`), keeps only genuine
overrides in country files, and contains no stray invisible characters (non-breaking spaces must be
escaped as `\u00a0`).

### Project in a cloud-synced folder

If your repository sits inside a cloud-synced folder (iCloud, Google Drive, OneDrive), keep
`node_modules` and `dist` outside it: create both directories elsewhere and symlink them into the
project root. `npm run deps` detects the symlink and installs into its target. Under this setup, do
not run `npm install` or `npm ci` directly in the project folder, as they would replace the symlink
with a real directory.

### Before publishing

`publisher` in `package.json` is `flaviomauro` and the license is MIT (`LICENSE`). Step-by-step
instructions for publishing to Open VSX are in [OPENVSX.md](OPENVSX.md).

