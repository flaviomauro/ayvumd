# Known Limitations

- Inside lists and block quotes: a block written on the same line as a list marker (`- | a | b |`)
  appears as plain text. Tab-indented blocks and HTML blocks whose lines don't share an identical
  prefix also stay as text. Inside a block quote, Markdown after an HTML block is not parsed until
  the quote ends, so Markdown inside a `<details>` block there appears unformatted (inside a list
  item, it parses normally).
- HTML tables and lists: a blank line inside them ends the HTML block, leaving both halves as raw
  text—for example, Markdown blocks inside table cells separated by blank lines. They do not support
  cell-by-cell editing or table commands. Widths, borders, colors, `valign`, `<col>` attributes, and
  list `type`/`value` attributes are ignored. A cell placed directly in a table without `<tr>`, or a
  list nested directly inside another without `<li>`, keeps the block as raw text. Very large tables
  exceeding HTML block limits (20,000 characters or 2,000 tags) are not rendered.
- HTML: anything outside the [allowed list](../README.md#visual-editing--live-preview) renders as written, including `<span>`,
  `<center>`, `<font>`, `<hr>`, `<blockquote>`, `<dl>`, `<picture>`, and HTML comments (`<!-- -->`).
  Markdown inside HTML blocks is not parsed, matching GitHub. A `<div align="center">` wrapping
  Markdown paragraphs separated by blank lines shows both tags as raw text and does not center the
  content. HTML headings (`<h2>`) render visually, but don't appear in **Go to Heading…** or act as
  link targets. `align` on `<img>` is ignored. Tags containing `<` inside an attribute value are not
  parsed. Only common named character entities are decoded.
- Collapsible sections (`<details>`): text on the same line after `</summary>`, or anything extra on
  the `</details>` line, prevents section recognition. Open/closed state belongs to the editor tab,
  not the file. Up/Down arrow keys step right over a section summary (Left/Right arrow keys enter
  it). The toggle triangle is not keyboard-focusable—use the fold/unfold shortcuts instead. On
  non-US keyboard layouts where brackets sit on different keys, those shortcuts were only verified
  via simulation (see [Tests](../CONTRIBUTING.md#tests)).
- Folding sections: only headings fold (lists, block quotes, and code blocks do not), and HTML
  headings (`<h2>`) do not fold. Gutter triangles only appear on mouse hover and are not
  keyboard-focusable—use keyboard shortcuts. A folded section does not automatically grow when new
  text is appended: if its closing heading is deleted, the newly included lines appear after `…`. Up
  to 2,000 folded sections are remembered across tab switches. In large documents still being
  parsed, the triangle, shortcuts, and commands show a notice and wait—just retry a moment later.
  The two-key chords (`Ctrl/Cmd+K Ctrl/Cmd+0` and `Ctrl/Cmd+K Ctrl/Cmd+J`) were not physically
  pressed inside VS Code: automated tests invoke the underlying commands directly.
- Right-click menu: **Cut**, **Copy**, and **Paste** belong to VS Code and always appear; in
  reading mode, **Cut** and **Paste** are no-ops. When `markdown.math.enabled` is off, **Insert
  Formula** disappears from menus and the Command Palette; any custom keybinding you assigned still
  runs it and inserts raw `$$` delimiters as plain text. Footnote numbers are not treated as links in
  the context menu. Which items show up is governed by VS Code based on manifest `when` clauses and
  webview click context: both sides are tested, though the native OS context menu itself is not
  opened by automated tests (see [Tests](../CONTRIBUTING.md#tests)).
- Copy as formatted text: formulas, diagrams, and videos copy as source text/markup rather than
  rendered visuals; workspace images are not embedded; syntax-highlighting colors and Markdown image
  dimensions are omitted. Exact paste fidelity depends on the target application. Automated tests do
  not write to the real OS clipboard or verify pasting into external apps (see [Tests](../CONTRIBUTING.md#tests)).
  Content copied via the `…` menu or Command Palette and pasted into a *different* visual editor
  instance is parsed as standard rich HTML from outside: reference links become inline links.
- Enlarged and saved diagrams: the hover buttons are pointer-only; via keyboard, use the Command
  Palette with the cursor inside the diagram code. An enlarged diagram is a snapshot from when it
  was opened and does not live-update if edited behind it. Saved images always use light colors and
  standard fonts rather than your editor theme; Mermaid labels export as SVG text and may wrap at
  different points than in the editor. Diagrams wider or taller than 8,192 pixels, or too large for
  the browser canvas, export at a lower PNG scale factor or as SVG only. The save dialog is not
  exercised by automated tests (see [Tests](../CONTRIBUTING.md#tests)).
- Deeply nested text:
  - Block nesting (block quotes in block quotes, lists in lists) stops at 100 levels; any deeper
    marker stays plain text. A list counts as two levels (list + item), giving 50 nested lists or
    100 nested block quotes, matching VS Code's Markdown preview. Non-container blocks (headings, code
    blocks, tables) parse at any depth.
  - Inline nesting (emphasis inside emphasis inside links, or nested HTML tags) renders up to 32
    levels; deeper spans show as raw text with markup. The same applies to heading text in quick-pick
    lists and the Document Structure view.
  - Code blocks nested deeper than 1,500 levels (e.g., thousands of nested parentheses) render
    without syntax highlighting in both the editor and exported HTML, and equally deep front matter
    shows as raw text. Real-world long operator or method-call chains stay well below this limit and
    keep highlighting.
  - Documents whose total parse tree exceeds 2,000 levels (such as a paragraph with thousands of
    nested emphasis marks or deeply nested front matter YAML), or where the parser fails, fall back
    entirely to plain editable text with no widgets and no warning, automatically restoring visual
    rendering once fixed. In export and formatted copy, unparseable text falls back to raw text and
    headings from such a file are omitted from heading lists.
  - Parsing a paragraph with thousands of nested emphasis marks no longer scales quadratically: the
    extension replaces the parser's delimiter matcher with a linear-time implementation producing
    identical trees (`src/shared/markPairing.ts`). In unit tests on this Mac, 20,000 nesting levels
    in one paragraph parse in ~20 ms versus 1.3 s with the built-in matcher. Inside VS Code on that
    document, each keystroke takes around 16 ms, whereas the built-in matcher froze the editor.
    Remaining quadratic behavior inside the underlying parser itself was left untouched: thousands
    of consecutive links in a single paragraph (~0.15 s at 10k, 0.5 s at 20k, 2 s at 40k) and
    thousands of unmatched emphasis openers followed by unmatched closing brackets (0.3 s at 20k
    total marks, 1.1 s at 40k) per re-parse. With one link per paragraph, time stays linear.
- Export to HTML: syntax colors follow built-in page palettes rather than your VS Code theme and
  match the token categories highlighted in the editor (added/removed `diff` lines, for instance,
  are uncolored in both). Code nested beyond 1,500 levels exports unhighlighted, like in the editor.
  Links to other workspace documents keep their `.md` paths rather than pointing to exported HTML
  files. Root-relative paths starting with `/` stay as written, working when hosted at the project
  root rather than opened from disk. Images exceeding size or count limits stay as relative paths
  and break if the HTML file is moved away from them; the same holds for videos, which are never
  embedded. Beyond 200 images, 200 diagrams, or 2,000 formulas, excess items fall back to paths or
  raw code. Mermaid labels render as SVG text rather than HTML and may wrap differently than in the
  editor. Formulas add ~0.4 MB for KaTeX styles and fonts; in apps that strip `<style>` tags (such
  as some email clients), formulas render as unstyled symbol sequences. Save dialogs and opening in a
  browser are not exercised by automated tests (see [Tests](../CONTRIBUTING.md#tests)).
- Export to PDF: requires a Chromium-based browser (Chrome, Edge, Chromium, Brave) on the machine
  where the extension runs; Safari and Firefox are not supported. In remote windows (SSH, WSL,
  containers), that means the remote host, which typically lacks a browser. Verified on macOS with
  Chrome; Windows and Linux paths and invocations are covered by unit tests, though the command was
  not run end-to-end on those OSes, and sandboxed packages (Snap, Flatpak) may block access to the
  temp directory. Links to other workspace files become plain text, and oversized or missing images
  fall back to alt text. Margins and page-number footers are fixed; page numbers require recent
  browsers (Chrome 131+). PDFs do not include bookmark outlines or headers. Save dialogs and the
  Open PDF prompt are not exercised by automated tests.
- Document Structure view: the selected heading tracks the top of the viewport, not the cursor, and
  updates only when scrolling or jumping to a heading. HTML headings (`<h2>`) are excluded from the
  tree, just as in **Go to Heading…**. The view exists only while a visual editor is open, and its
  appearance (icons, indentation) is controlled by VS Code.
- Synced scrolling: when driven by the visual editor, the text editor converges on the exact top line
  by refining its scroll request, which can appear as one or two tiny adjustments right after
  scrolling. Inside multi-line wrapped paragraphs, alignment can be off by up to one screen line;
  inside tables or diagrams, positioning is proportional rather than exact. Endpoints are also
  approximate near the end of the document (past where the text editor can scroll), in text editors
  showing fewer than ~10 lines, or when folded code ranges are visible (where refinement is skipped
  and the target may land inside a fold). With `editor.stickyScroll` enabled, the aligned line is the
  first line of the viewport and VS Code draws sticky headers over the top lines. Briefly after
  resizing a visual editor (such as splitting panes), scroll sync is suppressed. Tested in
  two-column layouts; mouse wheel and scrollbar dragging are not simulated in automated tests.
- Word count: computed line by line without running the Markdown parser, keeping it fast on large
  files. Inline code (in backticks) and inline math count as the words they contain, and text inside
  HTML tags is counted. Reading time is fixed at 200 words per minute with no rate setting.
- Formulas: a blank line closes an unclosed block formula and leaves its lines as plain text (whereas
  VS Code's preview lets an unclosed `$$` swallow the rest of the document), so blank lines are not
  allowed inside block formulas. Inline formulas over 4,000 characters, or any formula over 10,000
  characters, stay as plain text. Macros defined inside a formula (`\newcommand`, `\def`) apply only
  to that formula; use `markdown.math.macros` for document-wide macros. A block formula on the same
  line as a list marker (`- $$`) stays as plain text. KaTeX error messages are in English. Copying a
  selection containing a formula copies its LaTeX source, not the rendered visual.
- PlantUML: layout uses PlantUML's built-in layouter rather than Graphviz, so diagrams may differ
  from local Java PlantUML output. Only standard-library themes, emojis, and OpenIconic icons are
  bundled; external libraries such as C4 are unavailable. Some diagram types are missing in this JS
  engine and show an error in place of the diagram. Text inside a PlantUML diagram cannot be
  selected.
- Video: VS Code does not support WebM (VP8, VP9), AV1, or MPEG-4 Part 2; H.264 in `.mp4` and `.mov`
  works. Tested using silent video files.
- Drag and drop: files from outside the workspace are rejected. Paste accepts them and saves a copy.
- Paste: undo does not delete the saved media file. Audio pastes as a link without an inline player.
  When converting rich text, colors, fonts, and sizes are dropped, merged table cells become empty
  cells, and embedded images are not imported.
- Diagnostics from other extensions: not displayed inside rendered tables, diagrams, or videos. VS
  Code's built-in text-field spell checker does not run inside the editor.
- Front matter: comments are omitted from the property table; non-field YAML (anchors/aliases, tags,
  inline maps, arrays of maps) displays and edits as raw text; `yes`, `no`, `on`, and `off` do not
  become checkboxes; unquoted values that look like booleans, numbers, or dates are interpreted as
  such by YAML parsers.
- Footnotes: while editing, footnotes appear where written; gathered at the end like GitHub occurs in
  reading mode, exported HTML, PDF, and copied formatted text. Unreferenced footnotes and duplicate
  definitions always remain where written. When gathered in reading mode, footnotes are unreachable
  by the text cursor, and Find still matches their original hidden lines without anything visible to
  highlight; block quotes inside gathered footnotes lack left bars, and headings render at body size.
  In very large documents, footnotes written beyond the currently parsed range (~100,000 characters
  ahead of the viewport) join the end list once parsed—either by scrolling there or clicking a
  reference, which triggers parsing to the end; if parsing takes longer than a second, clicking jumps
  to where the footnote is written instead. Inside a footnote, tables, diagrams, block formulas,
  videos, and HTML blocks render as raw text during editing, though they render normally in exported
  HTML and formatted copy. An indented code block immediately after a footnote is treated as a
  footnote paragraph, per GitHub rules—separate them with a paragraph or use a fenced code block. A
  footnote definition inside an HTML block or block formula is treated as block text, though
  references to it still show numbers. Via keyboard, **Go to Footnote** acts on the reference or
  definition at the text cursor: inside a rendered table cell or in reading mode, use the mouse.
  `F12` follows VS Code's standard Go to Definition key; customize it in **Keyboard Shortcuts**
  (`ayvumd.goToFootnote`).
- Table of contents: auto-updates track edits made in this editor just under a second after typing
  stops. Changes from undo/redo, a side-by-side editor, or an external program do not trigger an
  auto-update until your next keystroke or manual command run. Auto-updating is also inactive in
  reading mode, read-only files, and documents that fail to parse to the end within 30 ms (use the
  command manually there). Undoing right after an auto-update undoes the TOC update first and then
  your edit; undoing does not trigger another auto-update. All heading levels are included with no
  depth limit. Markers inside lists or block quotes are ignored. In large documents still being
  parsed, the command shows a notice and waits—retry a moment later.
- Suggestions while typing: right after a list item marker, `/` does not offer tables, diagrams, or
  formulas, and commands inserting those blocks place them below the list instead of inside it; to
  place them inside an item, use an indented continuation line (see
  [Smart suggestions](../README.md#productivity--navigation)). Table of contents always inserts at column
  0 outside lists and quotes. Language suggestions appear only with the cursor at the end of the
  first word after the fence and list highlighted languages—unrecognized names aren't listed but can
  still be typed. For filenames with spaces, type the beginning of the name and pick from the list:
  outside `<` and `>`, spaces end a link destination and typed `%20` is not matched against
  filenames. Starting a new footnote moves the cursor to the definition at the end of the document;
  `Ctrl/Cmd+click` on the number in front of it highlights the reference again while leaving the
  cursor in the footnote until you click elsewhere.
- Wide tables: an unbroken string (a URL or dotted identifier) widens its entire column and forces
  horizontal scrolling; dates and hyphenated words break at hyphens. While editing a cell, a long
  word wraps inside the current column width until you close the cell, when the column resizes. In a
  table that otherwise fits the text width, opening a cell with a long URL still reflows column widths
  while open.
- Sorting a table: standalone `1,234` and `1.234` are ambiguous and parsed using VS Code's locale
  convention (dot for decimals and comma for thousands in English; comma for decimals and dot for
  thousands in Portuguese). Dates sort properly only in ISO year-first format (`2024-03-01`). Units
  are not converted: `900 MB` sorts after `1.5 GB`. Moving a column in a table written without outer
  pipes rewrites the padding spaces of the two swapped cells.
- Front matter fields and table cells: while a field is open, `Ctrl/Cmd+Z` stays scoped to that input
  rather than document undo. Whether undo inside an open field works inside VS Code was not verified;
  `Esc` cancels all changes in the field. Document undo resumes once the field closes.
- Very large documents: typing gets slower as more text precedes the cursor. In a 20,000-line
  document, each keystroke takes 3–5 ms; at 100,000 lines (3.4 MB), 5 ms in the middle and 23 ms at
  the end—longer than one display frame. Most of that time is spent in the editor library's Markdown
  parser re-scanning already-parsed blocks (~3 ms at 20,000 lines, hitting its 20 ms per-edit budget
  at the end of 100,000 lines). Everything the extension computes per edit (tracking tables,
  diagrams, sections, and tree depth for the 2,000-level guard) takes under 1 ms at the end of a
  20,000-line document (see [Keeping it lightweight](../CONTRIBUTING.md#keeping-it-lightweight)). Right after jumping
  far down a document that size, the first few keystrokes take ~22 ms each until the parser catches
  up to that offset.
- Code blocks: syntax colors arrive shortly after the text the first time a page displays a block
  with a known language, because the languages bundle is loaded on demand then (observed at
  40–100 ms after request).
- Default editor: with the visual editor set as default, requests to open a file at a specific line
  open at the top of the document. Tested with VS Code's open-at-line command; clicking search
  results and Problems panel entries uses the same code path, though not clicked manually.
- Switching editors: scroll position and selection are preserved only via the extension's toolbar
  buttons and commands. VS Code's **Reopen Editor With…** and **Open With…** bypass them. Only the
  primary selection is transferred: secondary cursors are dropped. If the top line of the text
  editor falls inside a table, diagram, or video, the visual editor aligns to the start of that
  rendered block.
- The editor's Find bar replaces VS Code's built-in Find widget inside this editor.
- Languages: Spanish, French, German, and Italian strings follow VS Code's terminology in those
  languages, though they have not been reviewed by native speakers.
- Tested on VS Code 1.147 and 1.148 for macOS (Apple Silicon). The extension contains no native
  code, so the same package works on Windows, Linux, and macOS (Intel or ARM); those other
  platforms have not yet been exercised end-to-end.

