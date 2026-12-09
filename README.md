<p align="center">
  <img src="https://raw.githubusercontent.com/flaviomauro/ayvumd/main/docs/logo.png" alt="AyvuMD — Visual Markdown" width="220" />
</p>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.pt-br.md">Português (BR)</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.it.md">Italiano</a>
</p>

# AyvuMD — Visual Markdown

## Why "AyvuMD"?

**Ayvu** (pronounced *ai-VOO*) comes from the Guarani Mbyá language and cosmology (*Ayvú Rapyta*), spoken by an Indigenous people in Brazil. It means **word**, **language**, and **soul** — representing the foundational essence of human expression. Created in Brazil, **AyvuMD** brings that focus to Markdown: turning plain text into a clear, visual, and fluid writing experience.

---

Visual Markdown editor and reader for VS Code. The file remains plain Markdown: the extension only
changes how you view and edit it.

- **Live preview.** Headings, bold, italic, lists, block quotes, links, images, and code blocks appear
  formatted as you type. Markup characters (`#`, `**`, `[ ]( )`…) disappear and reappear only on the
  span where the cursor is.
- **Cell-by-cell editable tables.** Click a cell to edit; `Tab` and `Enter` move across cells; the
  `⋯` menu inserts, moves, and deletes rows and columns, sorts rows by a column, and changes
  alignment.
- **Field-by-field front matter.** The YAML block at the top of the file appears as a property table:
  click a name or value to change it, toggle booleans with checkboxes, and use the `⋯` menu to
  insert and delete properties. Anything that doesn't fit in a field remains editable as text.
- **Alerts and footnotes.** A block quote starting with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`,
  `[!WARNING]`, or `[!CAUTION]` appears with a colored bar and title matching its type. `[^1]`
  appears as a footnote number, and clicking it jumps to the note and back to the text. In reading
  mode, exported pages, and copied formatted text, footnotes are gathered at the end in numerical
  order.
- **Common HTML.** `<kbd>`, `<sub>`, `<sup>`, `<br>`, sized images (`<img width>`), centered
  paragraphs, tables (`<table>`, including cells spanning multiple columns or rows), lists (`<ul>`,
  `<ol>`), and collapsible sections (`<details>`) are rendered. Inside a Markdown table cell,
  `<ul><li>…</li></ul>` becomes a list. The supported element list is fixed: everything else appears
  as written.
- **Mermaid and PlantUML diagrams.** ` ```mermaid ` and ` ```plantuml ` blocks are rendered inline.
  Click a diagram to edit its code, with the diagram updating right below as you type. Two buttons
  over the diagram enlarge it or save it as an image (PNG or SVG).
- **Formulas.** Inline `$…$`, and `$$…$$` or ` ```math ` blocks on their own lines, are rendered as
  math formulas following VS Code's Markdown preview rules. Click a formula to edit its source, with
  the rendered formula updating right next to it as you type.
- **Also inside lists and block quotes.** A table, diagram, formula, video, HTML block, or
  collapsible section written inside a list item, block quote, or alert is rendered right there,
  aligned with the surrounding text, and edited just like top-level blocks.
- **Links between project documents.** A link to another Markdown file opens that file in the visual
  editor, jumping straight to the target heading. A command lets you pick the document and heading
  and writes the link for you.
- **Suggestions while typing.** Inside a link address, a dropdown lists project files and folders and,
  after `#`, headings; after `][`, labels defined in the document; after `[^`, footnotes; after a
  code block fence, languages; and `/` at the start of a line lists what can be inserted there:
  headings, lists, tables, diagrams, alerts, footnotes.
- **Drag and drop.** Images insert as images, videos become players, and other documents or web
  URLs become links.
- **Paste.** A copied image or screenshot is saved next to the document and inserted into the text;
  a URL pasted over selected text becomes a link; formatted text copied from a web page or
  spreadsheet becomes Markdown, preserving tables, lists, and emphasis.
- **Table of contents.** A command writes the list of the document's headings, each with a link, and
  keeps it in sync as you type.
- **Go to heading, warnings, and quick fixes.** `Ctrl/Cmd+Shift+O` lists the document's headings.
  Issues reported by a spell checker or another extension appear underlined, and `Ctrl/Cmd+.` lists
  available quick fixes.
- **Foldable sections by heading.** A triangle in the gutter folds what is under a heading and
  unfolds it again. Text editor fold/unfold shortcuts do the same, and two commands fold or unfold
  all headings at once. The file itself is not modified.
- **Right-click context menu.** Over a link, opens the link or copies its address; in text, gathers
  format and insert commands and copies as formatted text; anywhere in the editor, jumps to a
  heading, folds or unfolds all headings, and switches to the text editor.
- **Copy as formatted text.** A command copies the selection, or the entire document, ready to paste
  into an email, document, or chat with headings, lists, tables, and links instead of raw Markdown
  syntax.
- **Export to HTML.** A command saves the document as a self-contained single-page HTML file that
  opens directly in any browser, with project images, diagrams, and formulas embedded, and syntax-highlighted
  code blocks.
- **Export to PDF.** Another command generates a PDF of the document using a browser already
  installed on your computer (Chrome, Edge, Chromium, or Brave), headlessly and without installing
  anything extra.
- **Document structure in the sidebar.** A view in the Explorer lists the document's headings as a
  tree, follows the section at the top of the editor, and jumps to any clicked heading.
- **Word count.** The status bar displays the document's word count and estimated reading time, or
  the number of words in the current selection.
- **Synced scrolling.** With the visual editor and text editor open side by side on the same file,
  scrolling one moves the other to the same line. Two visual editors on the same file also stay in
  sync.
- **Text-editor typing feel.** Brackets and parentheses auto-close, typing a markup character over a
  selection wraps it, and multiple cursors type together.
- **Default editor, if you want.** One command makes all Markdown files open directly in the visual
  editor, and another reverts it. When switching between the text and visual editors, your position
  in the document is preserved.
- **Reading mode.** A button in the editor toolbar toggles between editing and read-only viewing.
- **Light and dark theme.** A button switches between your preferred light and dark VS Code themes.
- **In six languages.** English, Brazilian Portuguese, Spanish (with vocabulary adapted for seven
  countries), French, German, and Italian, matching your VS Code display language.
- **Your text is never rewritten.** Only the characters you change are touched. Unsupported HTML and
  double-bracket links remain untouched as written in the file.

The file list, version control, search, and agent chat remain VS Code's own: the extension only adds
the editor.

## How to use

Open a `.md` file and use any of these options:

- the **Open in Visual Editor** button in the text editor title bar: it has the Markdown icon, an `M`
  with a downward arrow. The page-with-magnifying-glass button next to it is VS Code's built-in
  **Open Preview to the Side**, which opens VS Code's standard preview, not this editor;
- the file's context menu in the Explorer: **Open in Visual Editor**;
- the Command Palette: **AyvuMD: Open in Visual Editor**;
- **Open With…** → **AyvuMD — Visual Markdown**.

The **Open in Text Editor** button takes you back to the plain text editor. Both can be open side
by side for the same file: changes in one immediately appear in the other.

When switching between editors using these buttons, your place is preserved: the same selection, in
the same direction, and the same top visible line. In the text editor, that line is the first line of
the editor viewport; when sticky scroll (`editor.stickyScroll.enabled`) is enabled, VS Code draws
the sticky headers over the top lines just as it does when you scroll manually. Switching back and
forth without scrolling returns each editor to where it was.

### Default editor for Markdown files

Once installed, the extension only offers itself as an option: Markdown files continue opening in
the text editor. To make them open directly in the visual editor, run **AyvuMD: Open Markdown Files
in the Visual Editor by Default** from the Command Palette or from the `…` menu in the visual
editor toolbar. **Open Markdown Files in the Text Editor by Default** reverts this.

Both commands write to your user `workbench.editorAssociations` setting, and only when you run them.
The first associates the filename patterns recognized by the extension (`*.md`, `*.markdown`,
`*.mdown`, `*.mkd`, `*.mkdn`, and `*.mdwn`) with the visual editor; the second removes only those
associations. Associations you configured for other file types remain untouched. Manually, it looks
like this:

```json
"workbench.editorAssociations": {
  "*.md": "ayvumd.editor"
}
```

With the visual editor set as default:

- Files opened from the Explorer, Quick Open, or a link open in the visual editor.
- Diff views comparing two versions, such as in Source Control, remain plain text.
- Another extension requesting the text editor for a file still receives the text editor.
- A request to open a file at a specific line opens the visual editor at the top of the document: VS
  Code does not pass line numbers to custom editors like this one.
- If the workspace has its own `workbench.editorAssociations` (in `.vscode/settings.json`), it
  takes precedence over your user setting. The commands warn you when this happens and do not modify
  workspace settings.
- If the extension is uninstalled, the association remains in your settings and VS Code falls back to
  opening files in the text editor. To avoid leaving it behind, run the second command before
  uninstalling.

### Tables

Tables are rendered visually as tables. Click a cell to edit it: when you leave the cell, only that
cell's text changes in the file. The `⋯` menu in the corner of the table (`Shift+F10` or the menu
key while editing a cell) acts on the row and column of the active cell:

| Entry | What it does |
|---|---|
| **Insert row above**, **below**; **Insert column to the left**, **to the right** | Inserts an empty row or column, with the new cell ready to type in |
| **Move row up**, **down** | Swaps the row with its neighbor, like `Alt+↑` and `Alt+↓` inside a cell |
| **Move column to the left**, **to the right** | Swaps the column with its neighbor across all rows; alignment moves with it |
| **Sort rows by this column, ascending**, **descending** | Reorders rows by the values in that column |
| **Delete row**, **Delete column** | Removes the row or column |
| **Align column to the left**, **Center column**, **Align column to the right** | Changes alignment; picking the current alignment clears it |
| **Edit table as text** | Shows the raw Markdown of the table until the cursor leaves it |

- **Nothing is reformatted.** Moving and sorting keep every row and cell exactly as written,
  including the spacing that aligns columns in the source file. Each operation is a single undo
  step.
- **The active cell moves along** with the moved row or column, so you can keep moving or typing.
  The header row does not move and is not included in sorting.
- **How sorting compares values.** Numbers come before text and are sorted numerically: with either
  a comma or a dot for decimals, thousands separators, signs, currency, percentages, or units
  (`1.5`, `-3`, `$1,200.00`, `40%`, `1.5 GB`). Text follows the alphabetical order of VS Code's
  display language, with embedded numbers compared numerically (`item 2` before `item 10`). Empty
  cells always sort last in both directions, and rows with equal values keep their original relative
  order.
- **Sorting compares what the cell displays**, not its markup: `**10**` is treated as the number
  10, and a link is sorted by its link text.
- **Wide tables scroll horizontally.** No word is broken mid-word to force a table to fit: columns
  narrow as long as there are spaces to wrap at, and beyond that the table scrolls horizontally
  inside its own frame, just like in exported HTML. This also applies to HTML tables. While editing
  a cell, its raw content (such as a long link URL) wraps anywhere and columns stay fixed.

### Front matter

Front matter is the YAML block between two `---` lines at the very top of the file:

```markdown
---
title: Installation guide
draft: false
tags: [guide, setup]
description: >
  A longer text,
  spanning multiple lines.
author:
  name: Ana
aliases:
  - Setup
  - How to install
---
```

The editor displays it as a property table, with property names on the left and values on the right:

| In the file | In the table | How to edit |
|---|---|---|
| `title: Installation guide` | The value | Click the value and type |
| `draft: true` or `false` | A checkbox | Click the checkbox, or press `Space` when focused |
| `tags: [guide, setup]` | One tag pill per item | Click and type comma-separated items |
| `description: >` or `\|`, with text on following lines | The text | Click and type; `Enter` inserts a line break |
| `author:` with nested properties below | Nested properties, indented under the name | Same as above for each property |
| `aliases:` with one item per line (`- item`) | The items, indented under the name | Each item edited like a value |
| Anchors/aliases (`&a`, `*a`), tags (`!!str`), `{a: 1}`, arrays of maps, multiline bracketed arrays | Raw YAML as written | Clicking opens the front matter as text at that spot |

- Clicking a property name renames it. An empty name or one that duplicates another property in the
  same group is rejected and the previous name is restored.
- `Tab` and `Shift+Tab` move between fields; `Enter` and up/down arrow keys move down/up the
  column; `Esc` discards your edits and returns to the text. Inside multiline text, `Enter` and
  arrow keys behave as normal text editing. Nothing is written to the document while a field is open:
  changes are written when focus leaves the field.
- The `⋯` menu next to the table (`Shift+F10` or the menu key while focused on a field) inserts a
  property below the focused one or deletes the property along with everything nested under it. In a
  one-item-per-line list, it inserts and deletes items. **Edit front matter as text** shows the raw
  YAML until the cursor leaves it.
- **Insert Front Matter** (in the editor toolbar `…` menu and Command Palette) creates the block in
  a document that doesn't have one, with a first property whose name is pre-selected for you to type
  over. In a document that already has front matter, it moves focus to the first field.
- Pressing Up Arrow on the line right below the front matter enters the last field. Pressing
  `Backspace` on that line selects the front matter; pressing it again deletes it.
- In reading mode, the property table is displayed without editing controls.

The YAML is never rewritten: only the characters of the modified field change. Comments, quotes, key
order, and indentation remain untouched in the file.

Good to know:

- What you type in a value is written unquoted whenever YAML parses it back as the same string, and
  quoted when quotes are needed (such as `a: b`, or a value starting with `#` or `[`). A value
  that was already quoted stays quoted. Therefore, typing `true`, `12`, or `2024-01-01` into an
  unquoted value makes it a boolean, number, or date to YAML parsers.
- Comments (`# …`) are preserved, though not shown in the table. A front matter block containing only
  comments is shown as plain text so nothing is hidden.
- Only `true` and `false` (lowercase, capitalized, or uppercase) become checkboxes. `yes`, `no`, `on`,
  and `off` appear as text.
- Front matter with invalid YAML, or that isn't a key-value mapping (a top-level list or scalar, a
  key that is a list or alias, or multiple YAML documents), appears as text so it can be fixed in
  place.
- Front matter only exists when the first line of the file is `---` and another `---` line closes
  it. Until the closing line exists, everything after the opening line is treated as YAML and shown
  as text.
- While the property table is rendered, the text cursor sits below it. To edit the YAML directly, use
  **Edit front matter as text** or open the text editor.

### Alerts

A block quote whose first line is solely one of these markers becomes a GitHub-style alert:

```markdown
> [!NOTE]
> Useful information that users should know, even when skimming content.

> [!WARNING]
> Urgent info that needs immediate user attention.
```

The editor replaces the marker with a localized title and colors both the title and quote bar
according to the alert type:

| Marker | Title | Color |
|---|---|---|
| `[!NOTE]` | Note | Blue |
| `[!TIP]` | Tip | Green |
| `[!IMPORTANT]` | Important | Purple |
| `[!WARNING]` | Warning | Yellow |
| `[!CAUTION]` | Caution | Red |

- Markers are case-insensitive and must appear alone on the first line of the block quote. Any other
  word inside the brackets, or extra text on that line, makes it a regular block quote.
- The title is displayed in VS Code's language; the marker itself remains in the file. When the
  cursor is on the first line, the raw marker is shown so you can change or delete it.
- Colors use VS Code's theme chart colors (`charts.blue`, `charts.green`, `charts.purple`,
  `charts.yellow`, and `charts.red`), so they automatically adapt to light, dark, and high-contrast
  themes. There are no icons: the title and color distinguish the alert types.
- An alert inside a list or another block quote renders the same way (note that GitHub's own
  documentation states alerts cannot be nested inside other elements on GitHub).
- To insert an alert, type `/` at the start of a line and pick the type (see
  [Suggestions while typing](#suggestions-while-typing)), or start a block quote and type the marker
  on its first line. There is no separate Command Palette entry for alerts.

### Footnotes

```markdown
The deadline is thirty days[^term], counting from delivery[^1].

[^1]: Calendar days.

[^term]: According to clause 4,
which covers deadlines.

    A second paragraph in the same footnote, indented four spaces.
```

- `[^label]` in the text renders as a superscript footnote number. The footnote definition starts
  with `[^label]:` anywhere in the document. While editing, each definition appears where it is
  written, prefixed with its number.
- **In reading mode, footnotes are gathered at the end of the document**, below a horizontal rule, in
  numerical order, each with all of its content (paragraphs, lists, code blocks), and are hidden from
  where they were written. This matches how web pages display them, and how they appear in
  [exported HTML](#export-to-html), [PDF](#export-to-pdf), and
  [copied formatted text](#copy-as-formatted-text). When you switch back to editing mode, each
  footnote returns to its original position in the file, where it can be edited.
- Continuation lines indented by four spaces (or a tab) belong to the footnote, just like on GitHub:
  additional paragraphs, lists, or code blocks. After a blank line, the first unindented line ends the
  footnote. A label may appear alone on its line with the content indented on the next line. You
  cannot start another footnote inside a footnote: `[^other]:` inside one is plain text.
- Footnote numbers follow the order of first reference in the text, just like on GitHub, rather than
  the order of definitions or label names: in the example above, `[^term]` is note 1 and `[^1]` is
  note 2. Adding an earlier reference automatically renumbers subsequent notes.
- `Ctrl/Cmd+click` on a footnote number jumps to its definition. `Ctrl/Cmd+click` on the number in
  front of a footnote jumps back to its first reference in the text. In reading mode, a plain click
  jumps to the footnote at the end of the document. The target line (or table cell, or endnote) is
  briefly highlighted, and the cursor stays where it was.
- **Go to Footnote** (`F12`, or via the Command Palette) does the same via keyboard and moves the
  cursor: with the cursor on a reference, it jumps to the start of the footnote text; with the cursor
  on any line of a footnote, it jumps back to the reference you came from (or the first reference if
  you didn't jump from one). If there is nowhere to go (a reference with no definition, an unused
  footnote, or the cursor outside a footnote), a banner at the top of the editor explains why.
- Hovering over a footnote number shows the beginning of the footnote text.
- Placing the cursor next to a number reveals the raw reference (or footnote label) as written.
- An unreferenced footnote keeps its raw label without a number and stays in place even in reading
  mode. A reference to a nonexistent footnote remains plain text.
- Labels cannot contain spaces or brackets, and are case-insensitive: `[^Term]` and `[^term]` refer
  to the same footnote. If two definitions share a label, the first wins; the second remains in
  place even in reading mode.
- References inside table cells also render as numbers and jump to their definitions. Definitions may
  also live inside block quotes or list items, including nested list items, where continuation lines
  use four or more spaces of indentation.
- `[^text](url)` and `[^text][ref]` remain normal links, as expected.
- After typing `[^`, a dropdown lists existing footnotes in the document plus an option to start a
  new one; `/` at the start of a line also offers **Footnote** (see
  [Suggestions while typing](#suggestions-while-typing)).

### Diagrams

A code block marked as `mermaid`, or as `plantuml` (or `puml`), is rendered inline:

````markdown
```plantuml
@startuml
Alice -> Bob: hello
@enduml
```
````

The **Insert Diagram…** command provides ready-to-use templates for both languages (flowchart,
sequence, class, state, use case, Gantt, mind map, and more). If the code has a syntax error, the
diagram area displays the engine's error message—for PlantUML, including the line number.

Both engines are bundled inside the extension. PlantUML uses the official engine compiled to
JavaScript: it requires no Java, Graphviz, or external server, and nothing about your diagram ever
leaves your machine.

When hovering over a rendered diagram, two buttons appear in its corner. The same two commands are
in the right-click menu on the diagram, and in the Command Palette when the cursor is inside a
diagram's code block. They also work in reading mode and never modify the document.

- **Enlarge Diagram** shows the diagram filling the editor viewport, initially scaled to fit. The
  top buttons, or the `+` and `-` keys, zoom in and out; `0` resets to fit; `Ctrl/Cmd` + mouse wheel,
  or pinch gestures, zoom around the pointer. Dragging, mouse wheel, or arrow keys pan the view.
  `Tab` cycles through the buttons, and `Esc` or the **Close** button returns to the editor.
- **Save Diagram as Picture…** prompts where to save and writes a PNG or, if the filename ends in
  `.svg`, an SVG. The suggested filename is based on the document name and diagram index
  (`notes-diagram-2.png`). The exported diagram uses light colors and standard system fonts: PNG
  has a white background at 2× resolution for crisp display in slides or documents; SVG can be opened
  and scaled losslessly in any SVG-capable app.

### Formulas

Formulas are written in LaTeX between dollar signs and rendered using KaTeX:

````markdown
The area of a circle is $\pi r^2$, and $$e^{i\pi} + 1 = 0$$ sits on its own line.

$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$

```math
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
```
````

- `$…$` renders inline within text. `$$…$$` written inline renders on its own centered line.
- Block formulas start on a line opening with `$$` and run until a line ending with `$$`; single-line
  blocks (`$$E = mc^2$$`) work too. A code block with language `math` renders the same way.
- When the cursor is inside an inline formula, its raw source is shown with the rendered math right
  next to it. Clicking a block formula opens its source with the live-rendered preview right below
  as you type. In reading mode, formulas always stay rendered.
- Currency amounts don't accidentally become formulas: `costs $5, not $10` stays plain text. The
  dollar-sign rules match VS Code's Markdown preview: an opening `$` cannot immediately follow a
  letter, digit, `\`, or another `$`; a closing `$` cannot immediately precede a letter or digit; and
  `\$` is always a literal dollar sign.
- Also works inside table cells, lists, block quotes, and alerts.
- A formula that KaTeX cannot parse appears as written in the theme's error color, with the KaTeX
  error message on hover. Unknown commands appear in the error color while the rest of the formula
  still renders.
- **Insert Formula** (in the editor toolbar `…` menu and Command Palette) inserts two `$$` lines
  below the cursor line and places the cursor between them. `/` at the start of a line also offers
  **Formula**, and typing `$` with text selected wraps the selection. When `markdown.math.enabled` is
  disabled, the command is hidden from the `…` menu, context menu, Command Palette, and `/` menu.

The extension honors both of VS Code's built-in math settings: `markdown.math.enabled` (when off,
dollar signs are plain text and `math` blocks are ordinary code blocks) and `markdown.math.macros`,
defining global macros available in every formula:

```json
"markdown.math.macros": { "\\RR": "\\mathbb{R}" }
```

KaTeX, along with its stylesheet and fonts, is bundled inside the extension and loaded only when the
document contains a formula. Nothing is fetched from the internet.

### Links between documents

Links use standard Markdown syntax with paths relative to the current document:

```markdown
See [installation](guide/install.md#requirements), the [section below](#details),
and [line 12 of the script](scripts/build.sh#L12).
```

- A link to another Markdown file opens it in the visual editor. With `#section`, the editor jumps
  straight to that heading; if it does not exist, a banner notifies you which heading wasn't found.
- `#section` alone jumps to a heading in the current document.
- Heading anchors are lowercase, with spaces replaced by hyphens and punctuation stripped, matching
  GitHub: `## How to use` becomes `#how-to-use`. Duplicate headings get `-1`, `-2`, and so on.
- A link to any other file type opens in VS Code's standard editor; `#L12` jumps to line 12.
- Reference-style links (`[text][ref]`, `[text][]`, and `[ref]`, with `[ref]: url` elsewhere in the
  document) work and open just like inline links. The same applies to reference images. Definitions
  follow Markdown rules: they must start a paragraph (preceded by a blank line, heading, or another
  definition) and contain only the URL and optional quoted title. A line like `[Note]: this is
  important` is plain text, and `[Note]` won't become a link.

**Insert Link to Document…** (in the editor toolbar `…` menu and Command Palette) lists Markdown
documents in the project and then the headings of the chosen document. Any selected text becomes the
link label; with no selection, the link uses the document or heading title. The current document
must be saved first, because the relative path is computed from its location.

In editing mode, links open on `Ctrl/Cmd+click`; in reading mode, a plain click opens them.

### Suggestions while typing

As you type, the editor offers contextual completions in a dropdown below the cursor, just like VS
Code's text editor. Use `↑` and `↓` to navigate, `Tab` or `Enter` to accept, and `Esc` to dismiss.
Continuing to type filters the list.

**In the address of a link or image**, right after `](`:

```markdown
See [installation](gu
```

- The list shows the contents of the document's folder: folders first, then Markdown documents (or
  image files for an image), and finally other files.
- Choosing a folder inserts its name with `/` and shows what's inside it. `../` goes up one folder,
  and a path starting with `/` resolves from the workspace root.
- After `#`, the list shows the headings of the file written before `#`, each alongside its heading
  text. `#` alone lists headings in the current document.
- Paths are encoded as link destinations require, matching VS Code's text editor suggestions: spaces
  become `%20`, and parentheses, `#`, `?`, and `%` are percent-encoded, while accented characters stay
  as-is. Inside angle brackets (`[guide](<my guide.md>)`), spaces and parentheses stay unencoded.
- The same completions work for link reference definitions (`[ref]: `).
- Dotfiles/dotfolders and `node_modules` are excluded, and up to 500 entries are shown per folder.
  Nothing is suggested inside web URLs.

**After `[^`**, the list shows existing footnotes in the document, each with the start of its text,
plus an option for a new footnote: using the label you typed if unused, or the next available number.
Picking an existing note inserts the reference. Picking the new footnote option inserts the
reference and starts the definition at the end of the document (`[^2]: `), moving the cursor there so
you can start typing.

**After `][`**, in a reference link or image (`[text][` or `![text][`), the list shows the labels
defined in the document (`[label]: url`), each next to its destination. Matching is case-insensitive,
with prefix matches listed before substring matches. Accepting inserts the label and closes the
bracket.

**After an opening code block fence** (` ``` ` or `~~~`), the list shows languages starting with
what you typed: rendered blocks first (`mermaid`, `plantuml`, and `math` when formulas are enabled),
followed by syntax-highlighted languages in alphabetical order.

- The list appears after the first letter and hides once the typed text is already a recognized name
  (`js`, `py`, `python`) so `Enter` inserts a newline. `Ctrl+Space` opens it anytime, including
  right after the fence to show all languages.
- Preferred canonical names are suggested (`cpp` for C++, `csharp` for C#), unless you're typing a
  different alias: `ba` suggests `bash`, while `she` suggests `shell`.
- Beyond full language names, the editor recognizes common short aliases (`py`, `rs`, `kt`, `md`,
  `golang`, `docker`, `ps1`, `patch`, etc.) and highlights the block accordingly. Blocks tagged
  `text` or `plaintext` stay unhighlighted.

**After `/` at the start of a line**, the list shows what can be inserted there, along with the
Markdown each entry writes:

| Entry | What it does |
|---|---|
| **Heading 1**, **Heading 2**, **Heading 3** | Turns the line into a heading |
| **Bullet list**, **Numbered list**, **Task list** | Starts a list |
| **Block quote** | Starts a block quote |
| **Code block** | Writes the opening and closing fences and leaves the cursor after the opening fence for the language |
| **Table** | Inserts a table with the first cell open for editing |
| **Diagram…** | Shows diagram templates and inserts the selected one |
| **Formula** | Writes two `$$` lines and places the cursor between them (only when `markdown.math.enabled` is on) |
| **Alert: Note**, **Tip**, **Important**, **Warning**, **Caution** | Inserts the alert marker and places the cursor on the text line |
| **Footnote** | Inserts a reference with the next available number and starts the footnote at the end of the document |
| **Link to document…** | Lets you pick a workspace document and heading and inserts the link |
| **Horizontal rule** | Inserts a rule and places the cursor below it |
| **Table of contents** | Writes a [table of contents](#table-of-contents) of headings following the cursor |
| **Front matter** | Creates front matter at the top of the document, or jumps to the existing one |

- Type after the slash to filter entries: `/tab`, `/alert`, `/h2`. Matches the start of any word in
  the entry's name in VS Code's language or in English, with or without accents. Formula also matches
  `/math` and `/latex`.
- Accepting removes the slash and any filter text. `Esc` closes the menu and leaves the slash in
  place.
- The menu opens only when `/` is the first character on the line and the cursor is right after it.
  Only indentation and block quote or list markers may precede it (`> /`, `- /`, `1. /`). Anywhere
  else, `/` is just a slash.
- Inside a block quote or list item, the list shows only what fits there, and the inserted Markdown
  is prefixed properly:
  - Inside a block quote (`> /`), everything except table of contents and front matter. Subsequent
    lines of the inserted block automatically get the `> ` prefix. Alerts are only offered on the
    first line of a quote, where their marker applies.
  - After a list marker (`- /`, `1. /`), items that can begin on that line: block quote, code block,
    alert, footnote, and link to document.
  - After a task checkbox (`- [ ] /`), inline items: footnote and link to document.
- Tables, diagrams, and formulas render in place of their lines and therefore need lines of their own.
  To insert one inside a list item, trigger the menu on an indented continuation line inside the item:
  after pressing `Enter` at the end of a list item, press `Backspace` to replace the new list marker
  with indentation. The block is inserted there with matching indentation on every line.
- `ayvumd.slashCommands` disables this automatic `/` menu.

`Ctrl+Space` opens suggestions manually when closed (on macOS, `Alt+Esc` also works). On an empty
line, it lists insertable blocks without needing a slash, and typing filters the list. This works
even when `ayvumd.slashCommands` is off.

No suggestions appear inside code, HTML, front matter, table cells, reading mode, or read-only
documents. Suggestions obey three built-in VS Code settings: `editor.suggestOnTriggerCharacters`
(when off, suggestions only open via `Ctrl+Space`), `editor.acceptSuggestionOnEnter` (when `off`,
only `Tab` accepts and `Enter` inserts a newline), and `markdown.suggest.paths.enabled` (when off,
file and heading path completions are disabled).

### Drag and drop

Drop over the text at the exact spot where the result should be inserted:

| What is dragged | What gets inserted |
|---|---|
| Workspace image | The image, sized to fit: `![name](path)` |
| Workspace video | A video player on its own line: `<video src="path" controls title="name"></video>` |
| Another Markdown document | A link with the document's title: `[Title](path)` |
| Another file or folder | A link with its name: `[name.ext](path)` |
| Web link from a browser | A link with the page's link text: `[Title](https://…)` |
| Web URL without title | An autolink: `<https://…>` |
| Web image URL | The image: `![name](https://…)`, shown only when remote images are enabled |

- **From VS Code's Explorer, hold `Shift` while dropping.** Without `Shift`, VS Code opens the
  dragged file as usual.
- When a web URL includes a fragment pointing to a section, it appears in the link text:
  `[Title (#section)](https://…#section)`.
- A web link's title comes from what the browser puts in the drag payload. The extension never
  fetches the web page: a URL dragged from the address bar arrives without a title and inserts as a
  bare URL.
- Nothing is copied into the workspace. Files dragged from outside the workspace (Finder, File
  Explorer) are not accepted, and a banner explains how to proceed: copy the file into the project
  first and drag it from VS Code's Explorer.
- Nothing can be dropped in reading mode or read-only documents.

### Paste

Clipboard contents determine what pasting does:

| What was copied | What gets inserted |
|---|---|
| An image: screenshot, image copied from an app, or image file copied in a file manager | The file is saved and the image is inserted: `![image](image.png)` |
| A video file | The file is saved and a video player is inserted on its own line |
| An audio file | The file is saved and a link is inserted: `[voice.mp3](voice.mp3)` |
| A web URL, with text selected | The selection becomes a link: `[selection](https://…)` |
| A web URL, with no selection | The URL as plain text |
| Formatted text from a web page, word processor, or spreadsheet | Markdown: headings, bold, italic, strikethrough, code, links, lists, block quotes, and tables |
| Anything else | Plain text, as usual |

Where and how pasted files are saved follows VS Code's built-in Markdown paste settings, so pasting
here puts files in the same place as pasting in the text editor:

- With default settings, the file is saved next to the document with its original name (`image.png`
  for screenshots). If a file with that name already exists, a number suffix is added: `image-1.png`.
- `markdown.copyFiles.destination` controls the destination folder, matched by document path
  pattern. For example, a per-document images folder:

  ```json
  "markdown.copyFiles.destination": {
    "**/*.md": "images/${documentBaseName}/"
  }
  ```

- Setting `markdown.copyFiles.overwriteBehavior` to `overwrite` replaces an existing file of the
  same name instead of numbering the new one.
- Setting `markdown.editor.filePaste.enabled` to `never` disables pasting files, and
  `markdown.editor.filePaste.copyIntoWorkspace` to `never` prevents copying them into the workspace.
- `markdown.editor.pasteUrlAsFormattedLink.enabled` controls when a pasted URL becomes a link: only
  over a selection (default), whenever possible, always, or never.

Good to know:

- Only images, videos, and audio files are saved, up to 20 files and 64 MB per paste, and always
  with an image, video, or audio file extension: a file claiming to be an image named `build.sh` is
  saved as `build.sh.png`. Anything else is rejected with a notification.
- The document must be saved first: otherwise there is no folder next to it.
- Inside a code block, HTML block, link, footnote reference, or front matter, pasted content goes in
  as plain text. The same applies when pasting text copied from a VS Code code editor.
- **Paste as Plain Text** (Command Palette and editor toolbar `…` menu) pastes unformatted text only.
  To disable formatted-text conversion altogether, turn off `ayvumd.pasteAsMarkdown`.
- Undoing a paste removes the inserted Markdown from the document, while the saved media file
  remains in the folder.
- Nothing can be pasted in reading mode or read-only documents.

### Copy as formatted text

**Copy as Formatted Text**, in the Command Palette, editor toolbar `…` menu, and right-click menu,
copies the current selection—or, if nothing is selected, the entire document without front matter—to
the clipboard. When pasted into an email, word processor, or chat app, the text arrives with
headings, lists, tables, bold styling, and links instead of raw Markdown characters. Also works in
reading mode.

- **What is included.** Headings, paragraphs, emphasis, code, lists (task lists with ☐ and ☑), block
  quotes, alerts with their title, tables with alignment, horizontal rules, code blocks, numbered
  footnotes gathered at the end below a rule in numerical order, and supported [HTML](#html),
  including HTML tables and lists. A reference link (`[text][label]`) carries its resolved URL even
  if the definition is outside the selection.
- **Workspace-only items become plain text.** Links to other workspace files or headings within the
  document keep only their link text, and workspace images become their alt text (or filename). Web
  links and images (`http`, `https`, and `mailto`) remain links and images.
- **Nothing is rendered.** Formulas are copied as written (`$x^2$`), diagrams as their source code,
  and videos as their HTML markup.
- **As plain text**, the clipboard also carries the raw Markdown for apps that only accept plain
  text. Pasting back into this editor uses that Markdown rather than re-converting the rich HTML.
- **Multiple selections** are copied sequentially in document order.
- **No default shortcut.** `Ctrl/Cmd+C` continues copying raw Markdown. To bind a shortcut to this
  command, configure it in VS Code's **Keyboard Shortcuts** (`ayvumd.copyAsFormattedText`).
- **From the `…` menu or Command Palette**, the copy happens a moment later once focus returns to
  the editor; the command refocuses the editor automatically. If the clipboard denies the write, a
  banner appears at the top of the editor.

### Export to HTML

**Export to HTML…**, in the Command Palette and editor toolbar `…` menu, saves the document as a
standalone single-page HTML file that opens cleanly in any browser: formatted text, stylesheet,
workspace images, diagrams, and formulas are all bundled inside the file. The command asks where to
save (defaulting to the same folder and filename with `.html`) and offers to open the page in your
browser afterward. The document is not modified, and the command works in reading mode too.

- **What the page includes.** Everything [Copy as Formatted Text](#copy-as-formatted-text) produces,
  plus features only a full web page supports: anchored headings, working links to document headings
  and sibling files, task checkboxes, colored alerts, footnotes gathered at the bottom with
  round-trip links, collapsible sections (`<details>`), and playable `<video>` elements.
- **Images.** Workspace images are embedded directly inside the HTML page, up to 8 MB each and 48 MB
  total. Above those limits, the relative path is kept, which works as long as the HTML file stays
  next to the document. Web images keep their URLs and are fetched by the reader's browser when
  opened.
- **Diagrams and formulas.** Each diagram is rendered in light colors and embedded as an SVG image
  with labels preserved as SVG text. Each formula is rendered just like in the editor, with KaTeX's
  stylesheet and fonts bundled directly inside the HTML file (about 0.4 MB extra, only when the
  document has rendered formulas). Any diagram or formula with an error falls back to its source
  code.
- **Code.** Fenced code blocks with a language tag (` ```js `, ` ```python `) get syntax
  highlighting—keywords, strings, numbers, comments, types, functions, and properties—using the same
  token categories and language aliases (`py`, `jsonc`, `sh`) as the editor. Colors come from
  built-in light and dark page palettes rather than your VS Code theme. Blocks without a language,
  with an unknown language, over 100,000 characters, or beyond 1,000,000 characters of code on the
  page are left unhighlighted.
- **Title and language.** The page title comes from front matter `title`, falling back to the first
  level-1 heading, the first heading, or the filename. Setting `lang` (or `language`) in front
  matter sets the HTML document language. Front matter itself is omitted from the exported page.
- **Light, dark, and print.** The page adapts to the viewer's OS color scheme. When printed from a
  browser, it switches to black-on-white (keeping light-mode code colors), wraps long code lines to
  fit the page, and avoids splitting tables, code blocks, or diagrams across page breaks. To produce
  a PDF directly without going through a browser, use [**Export to PDF…**](#export-to-pdf).
- **Nothing executes on the page.** It contains no scripts and declares a strict Content Security
  Policy forbidding scripts. Any HTML outside the [supported list](#html) is escaped as text, and
  only `http`/`https`/`mailto` URLs and workspace paths become clickable links.
- **Links to other documents** stay as written (`guide/install.md`): they point to the Markdown file,
  not to an exported HTML copy.

### Export to PDF

**Export to PDF…**, in the Command Palette and editor toolbar `…` menu, generates a PDF of the
document. The command asks where to save (defaulting to the same folder and filename with `.pdf`),
shows a cancellable progress notification, and offers to open the resulting PDF. The document is not
modified, and the command works in reading mode too.

PDF rendering uses a browser already installed on your machine: VS Code does not print, and the
extension installs nothing extra. It searches standard install locations in order for **Google
Chrome**, **Microsoft Edge**, **Chromium**, and **Brave**, and uses the first one found.

- **How the browser runs.** It runs headlessly just for the export (1–2 seconds for a typical
  document) using a fresh, empty temporary profile: it never touches your personal profile,
  bookmarks, passwords, or extensions, and doesn't appear in the Dock or taskbar. The temporary HTML
  page, profile, and PDF are stored in a dedicated temp folder that is deleted afterward whether
  export succeeds or fails; the finished PDF is copied to your chosen destination.
- **No browser found.** If none of the four browsers is found, a prompt offers **Export to HTML**
  (which any browser can print to PDF) or opens settings. `ayvumd.pdfBrowserPath` lets you point to
  any Chromium-based browser or a custom install path; on macOS, this can be an `.app` bundle
  (`…/Vivaldi.app`). This setting is read exclusively from your user settings, never from workspace
  settings.
- **What the PDF includes.** The same content as exported HTML, rendered in light theme: colored
  links and alerts, syntax-highlighted code blocks with background, and rendered diagrams and
  formulas. The PDF title uses the same fallback order as HTML (front matter `title`, first heading,
  or filename).
- **Paper size.** A4 by default; `ayvumd.pdfPaperSize` switches to `Letter`. Margins are fixed, and
  each page footer displays the page number and total (`2 / 5`). Long code lines wrap, tables are
  constrained to page width, and tables, code blocks, and diagrams only split across pages if taller
  than a single page.
- **Differences from HTML export.** A PDF doesn't live alongside project files. Therefore, links to
  other workspace files become plain text (while web, email, and in-document section links stay
  clickable), all `<details>` sections are expanded, and videos become links to their web URL or
  their workspace path.
- **Images.** Workspace images are embedded with the same limits as HTML (8 MB each, 48 MB total);
  any image exceeding the limit or missing falls back to its alt text. Remote images are only fetched
  if `ayvumd.allowRemoteImages` is enabled in a trusted workspace and only over `https`, matching the
  editor; otherwise, they fall back to alt text and the browser runs with network access disabled.
- **If something fails.** A browser that doesn't finish within 90 seconds is terminated. In that
  case, or if it exits without producing a PDF, an error notification offers **Export to HTML** and
  logs details in the **Output** panel under **AyvuMD**.

### Go to a heading

**Go to Heading…** (`Ctrl/Cmd+Shift+O`, the same shortcut that lists file symbols in the text
editor) displays the document's headings, indented by level and annotated with line numbers. The
selected heading scrolls to the top of the editor with the cursor at its end. Also works in reading
mode.

### Document structure in the sidebar

Whenever a visual editor is open, VS Code's Explorer gains the **Document Structure** view,
initially collapsed at the bottom of the sidebar. It provides for the visual editor what VS Code's
built-in **Outline** view does for the text editor (which cannot inspect custom editors).

- **What it displays.** Headings of the active visual editor as a tree: each heading nests under the
  nearest preceding higher-level heading. Hovering over a heading shows its line number. The button
  in the view header collapses all tree levels.
- **Clicking.** Clicking a heading scrolls the editor to it—placing the heading at the top with the
  cursor at its end, just like **Go to Heading…**. Focus stays in the sidebar view so you can keep
  navigating with arrow keys.
- **Follows the editor.** Scrolling the editor highlights the heading currently at the top of the
  viewport. While typing, the tree updates shortly after you pause.
- **How to open.** **Show Document Structure**, in the Command Palette, editor toolbar `…` menu, and
  right-click menu, opens and reveals the view. Like any VS Code view, you can drag it to the
  secondary sidebar or bottom panel.
- **When no visual editor is active** (e.g., a text editor or terminal is focused), the view explains
  its purpose and shows no headings. Once the last visual editor closes, it disappears from the
  Explorer.
- **Large documents.** The view lists up to 5,000 headings and notes when more exist. For documents
  over 2 MB, it skips outlining and explains why.

### Fold sections by headings

Hovering over the editor reveals a fold triangle in the left gutter next to any heading that has
content below it. Clicking the triangle folds the section: the heading stays visible followed by
`…`, and everything beneath it is hidden. Clicking the triangle or `…` again unfolds it. The triangle
on a folded heading stays visible even when the mouse moves away.

- **What gets folded.** Everything up to the next heading of the same or higher level, including any
  nested subheadings. Trailing blank lines at the end of the section stay visible. A heading inside
  a block quote, list item, or `<details>` section folds only within that container. Setext headings
  (`===`, `---`) fold just like ATX headings.
- **Keyboard shortcuts.** `Ctrl+Shift+[` folds the section containing the cursor, and pressing it
  again folds its enclosing section; `Ctrl+Shift+]` unfolds the heading at the cursor (on macOS,
  `⌥⌘[` and `⌥⌘]`). These are the same shortcuts as `<details>` sections: when the cursor is inside
  a `<details>` section, that section folds first.
- **Fold or unfold all.** **Fold All Headings** (`Ctrl/Cmd+K Ctrl/Cmd+0`) and **Unfold All
  Headings** (`Ctrl/Cmd+K Ctrl/Cmd+J`), using VS Code's standard folding chords, are also in the
  Command Palette, editor toolbar `…` menu, and right-click menu. When folded all, content before the
  first heading and top-level headings remain visible. Inner headings remain folded when an outer
  heading is unfolded.
- **The file is untouched.** Folding is per-tab editor state, just like `<details>` open/closed state:
  nothing is written to the file. State persists when switching tabs and resets when the tab closes.
  Two editors on the same file maintain independent fold states.
- **Nothing is deleted invisibly.** The cursor skips over folded content. Pressing `Backspace` right
  after a folded section, or `Delete` at the end of its heading, unfolds the section instead of
  deleting hidden text. Typing at the end of a folded heading edits the heading while keeping the
  section folded; pressing `Enter` there unfolds the section and inserts a newline. Selecting across
  a folded section includes the hidden text, so copy, cut, and delete operate on it too.
- **What auto-unfolds a section.** Anything moving the cursor inside or revealing a target inside
  it: clicking a link to a folded heading, **Go to Heading…**, Find, or an external edit inside that
  range from another program or a side-by-side text editor.
- Also works in reading mode and read-only documents.

### Word count

When a visual editor is focused, VS Code's status bar shows **Words: 1,234 · 6 min read** on the
right. With text selected, it shows how many words the selection spans: **Words: 12 of 1,234**. The
count updates as you type after a brief debounce and disappears when another editor takes focus.
Also works in reading mode.

- **What is counted.** Readable prose. Front matter, code blocks, block formulas, HTML comments and
  tags, link reference definitions, images, link URLs, footnote labels, alert markers, and Markdown
  punctuation are excluded. A bare URL in text counts as one word, as does a hyphenated or
  apostrophe word (`well-known`). In Chinese and Japanese, each character counts as one word.
- **Reading time** is calculated at 200 words per minute, rounded, with a 1-minute minimum.
- **Multiple selections** sum the words across all selections. A partially selected word counts.
- Numbers are formatted according to VS Code's display language (`1,234` in English, `1.234` in
  Portuguese). To hide the status bar item, right-click the status bar and uncheck **AyvuMD: Word
  Count**.

### Synced scrolling with the text editor

When the visual editor and text editor for the same file are visible side by side, scrolling one
moves the other to the same spot in the document, just like VS Code does between the text editor and
its Markdown preview. To place both side by side, split the editor (**Split Editor Right**) and
switch one pane with **Open in Text Editor**.

- **Text editor to visual editor.** The visual editor scrolls its top to the line currently at the
  top of the text editor. On a long paragraph spanning multiple wrapped screen lines, the visual
  editor aligns to the screen line showing the same part of the paragraph.
- **Visual editor to text editor.** The text editor scrolls its top to the line at the top of the
  visual editor: both sides match at the top line in both directions, and nothing jumps around when
  you start scrolling the other pane. Because VS Code's scroll-to-line API places a requested "top"
  line a few lines below the viewport top (to leave room for `editor.stickyScroll` or
  `editor.cursorSurroundingLines`), the extension requests an adjusted line offset, checks where
  the editor actually landed, and refines it up to four times within tenths of a second. On long
  wrapped paragraphs, the text editor aligns to the matching screen line within one screen line.
  With sticky scroll enabled, VS Code draws sticky headers over the top lines just as when you
  scroll manually.
- **Tables, diagrams, and folded sections** take a different vertical height in the visual editor
  than their raw source lines: inside them, scroll position is interpolated proportionally.
- **Only scrolling drives the other editor.** Typing without scrolling, resizing the window, or a
  diagram finishing rendering leaves the other pane where it is.
- **When opening or switching back to a tab**, the visual editor aligns to a visible text editor for
  the same file if one exists, otherwise to another visible visual editor for the same file, or else
  restores its own previous scroll position.
- **Each direction has its own setting**, reusing VS Code's Markdown preview settings:
  `markdown.preview.scrollPreviewWithEditor` (visual follows text) and
  `markdown.preview.scrollEditorWithPreview` (text follows visual). Both are enabled by default.
- **Two visual editors on the same file** side by side also sync with each other, controlled by
  `markdown.preview.scrollPreviewWithEditor`.
- Cursor and focus stay untouched: only scroll position syncs.

### Table of contents

**Insert or Update Table of Contents**, in the Command Palette and editor toolbar `…` menu, writes
a list of the document's headings, each linking to its section:

```markdown
<!-- toc -->

- [Installation](#installation)
  - [On Linux](#on-linux)
- [Usage](#usage)

<!-- /toc -->
```

- **Where it is inserted.** In a document without a table of contents, it is inserted below the
  cursor line. Only headings after it are included: the document title above it is excluded.
- **Auto-updates as you type.** Whenever you add, rename, or remove a heading, the table of contents
  rewrites itself automatically just under a second after your last keystroke, silently and as its
  own undo step. A TOC currently containing the cursor or touching the selection is not rewritten
  mid-edit, waiting for the next change outside it. `ayvumd.updateTableOfContents` disables
  auto-updating.
- **Manual update.** Run the command again with the cursor anywhere: the list is regenerated, and a
  banner indicates whether it changed or was already up to date. Undoing reverts the entire update
  in one step.
- **The two marker comments** are standard HTML comments invisible in rendered Markdown, shown as
  written in the editor so the TOC can be recognized. Everything between them is replaced on each
  update—don't put manual notes inside.
- **Nesting.** Each heading indents one level at a time under the nearest preceding higher-level
  heading, even if the document skips heading levels. Empty headings are skipped.
- **Multiple TOCs.** The **Table of contents** entry in the `/` menu inserts a TOC at the cursor even
  if the document already has one. Each TOC lists the headings that follow it, and the update
  command updates all of them.
- **Markers from other tools.** Uppercase `<!-- TOC -->` and `<!-- /TOC -->`, as well as
  `<!-- tocstop -->` as a closing marker, are also recognized and preserved as written.

### Diagnostics from other extensions

Issues flagged by other extensions (spell checkers, linters, VS Code's link validation) appear
underlined in the text using VS Code's colors for errors, warnings, and info. Hovering over an
underlined span displays the diagnostic message and its source extension.

**Quick Fix…** (`Ctrl/Cmd+.`) lists code actions offered by those extensions at the cursor—such as
spelling suggestions—and applies the chosen fix.

The extension includes no dictionary or linter rules of its own: without another Markdown diagnostic
extension installed, nothing is underlined. Underlines are hidden in reading mode.

### HTML

Common HTML found in Markdown files is rendered. The allowed list is closed: only the elements and
attributes in the table below are rendered, and everything else appears as written.

| Where | Elements | Attributes read |
|---|---|---|
| Inline and in table cells | `<b>`, `<strong>`, `<i>`, `<em>`, `<s>`, `<del>`, `<strike>`, `<u>`, `<ins>`, `<mark>`, `<small>`, `<sub>`, `<sup>`, `<kbd>`, `<code>`, `<br>` | None |
| Inline and in table cells | `<a>` | `href` |
| Inline and in table cells | `<img>` | `src`, `alt`, `title`, `width`, `height` |
| In table cells | `<ul>`, `<ol>`, and `<li>` | `start` on `<ol>` |
| On their own lines | All of the above, plus `<p>`, `<div>`, and `<h1>` through `<h6>` | `align` (`left`, `center`, or `right`) |
| On their own lines | `<details>` and `<summary>` | `open` |
| On their own lines | `<ul>`, `<ol>`, and `<li>` | `start` on `<ol>` |
| On their own lines | `<table>`, `<caption>`, `<thead>`, `<tbody>`, `<tfoot>`, `<tr>`, `<th>`, and `<td>` | `align`; on cells, also `colspan` and `rowspan` |
| On their own lines | `<colgroup>` and `<col>` | None: parsed, nothing rendered for them |
| On their own lines | `<pre>` | None |

```markdown
Press <kbd>Ctrl</kbd>+<kbd>S</kbd>. H<sub>2</sub>O, x<sup>2</sup>, and <mark>highlight</mark>.

<p align="center"><img src="img/logo.png" alt="Logo" width="200"></p>

<details>
<summary>How to install</summary>

Inside here, **Markdown** works: lists, tables, code blocks.

</details>

<table>
  <caption>Plans</caption>
  <tr><th>Plan</th><th colspan="2">Limits</th></tr>
  <tr><td rowspan="2">Basic</td><td>Projects</td><td align="right">3</td></tr>
  <tr><td>People</td><td align="right">5</td></tr>
</table>

| Step | What to do |
|------|------------|
| 1 | <ul><li>Download</li><li>**Install**</li></ul> |
```

- **Inline.** Tags disappear and content renders formatted. Moving the cursor inside an element
  reveals its tags, just like `**bold**`. `<br>` breaks the line. `<img>` renders at the requested
  size: `width` and `height` accept pixels or percentages. `<a href>` works like any link:
  `Ctrl/Cmd+click` opens it in editing mode, and plain click opens it in reading mode.
- **On their own lines.** An HTML block renders in place of its lines when every element inside it is
  on the allowed list and properly closed. Click the rendered output to edit its HTML code with the
  live result right below as you type, just like diagrams. A block containing any disallowed element
  (`<span>`, `<center>`, `<font>`…) renders entirely as raw text.
- **HTML tables.** Useful for features Markdown tables lack: cells spanning multiple columns
  (`colspan`) or rows (`rowspan`), a `<caption>`, `<thead>`/`<tfoot>`, and paragraphs, lists,
  `<pre>`, or nested tables inside a cell.
  - `align` works on cells, rows (`<tr>`), and table sections (`<thead>`, `<tbody>`, `<tfoot>`).
    `<table align="center">` centers the table.
  - Optional HTML closing tags may be omitted: `</td>`, `</th>`, `</tr>`, `</thead>`, `</tbody>`,
    `</tfoot>`, and `</li>`.
  - The whole table renders as a block and is edited as HTML source: clicking reveals the code with
    the table preview below. Individual cells are not edited inline like Markdown tables, and table
    commands (insert row, move, sort) do not apply.
  - Markdown inside HTML table cells is not parsed, matching GitHub: `**bold**` appears literally. Use
    `<b>`, `<i>`, `<code>`, and `<a href>`.
  - `width`, `border`, `bgcolor`, and `style` attributes are ignored: HTML tables inherit the
    editor's table styling. Wide tables scroll horizontally.
- **HTML lists.** `<ul>` and `<ol>` with `<li>`. `<ol start="3">` starts numbering at 3. Items may
  contain text, paragraphs, nested lists, or tables.
  - **Inside a Markdown table cell**, this is how to write a list:
    `<ul><li>one</li><li>two</li></ul>` renders as a list, and Markdown (`**bold**`, links) works
    inside `<li>` items. The list must be properly closed and contain no loose text outside `<li>`;
    otherwise it stays as written.
  - Inside regular paragraph text, list tags stay as plain text.
- **`<pre>`** preserves whitespace, line breaks, and blank lines in monospace font. Inline elements
  work inside it; `<` and `&` must be escaped as `&lt;` and `&amp;`.
- **A blank line ends an HTML block**, per CommonMark rules; `<pre>` is the exception. An HTML table
  or list with a blank line inside it won't render as HTML and shows as raw text—remove blank lines
  inside it.
- **A `<details>` section inside a list, table, or `<div>`**, without blank lines, renders with its
  enclosing block and toggles open/closed when clicking its summary.
- **Unsupported attributes are ignored.** `style`, `class`, `id`, and event handlers (`onclick`…)
  are stripped; the element renders without them. Tag names are case-insensitive (`<BR>`, `<br/>`,
  and `<br />` behave identically).
- **Collapsible sections (`<details>`).** `<details>` on its own line, with `<summary>` on the same
  line or the next, opens a collapsible section; `</details>` alone on a line closes it. Markdown
  works inside as long as there is a blank line after `</summary>`, just like on GitHub. Sections
  start collapsed unless written `<details open>`, showing only the summary with a toggle triangle.
  Without `<summary>`, the default summary is **Details**.
  - Click the triangle to open or close. In reading mode, clicking anywhere on the summary toggles
    it.
  - Open/closed state does not modify the file: it is per-window UI state, resetting to what's
    written when reopened.
  - Clicking the summary text places the cursor inside it and reveals the tags as written.
  - `Ctrl+Shift+[` closes the enclosing section and `Ctrl+Shift+]` opens the section whose summary
    holds the cursor (on macOS, `⌥⌘[` and `⌥⌘]`): the same folding shortcuts as the text editor. If
    the section is already closed, `Ctrl+Shift+[` moves up to fold its enclosing heading (see
    [Fold sections by headings](#fold-sections-by-headings)).
  - The cursor never stays inside hidden content: closing moves it after the section, and anything
    moving the cursor inside a closed section (a link to a heading inside it, **Go to Heading…**,
    Find, or `Backspace` right after it) opens it automatically.
  - A section currently being typed remains open.
- **Inside Markdown table cells**, the same inline elements work, plus `<ul>` and `<ol>` lists.
- Common named and numeric character entities (`&nbsp;`, `&copy;`, `&mdash;`, `&rarr;`, `&#8212;`…)
  render as their characters inside rendered HTML and table cells.

For what isn't supported, see [Known limitations](#known-limitations).

### Videos

A `<video>` element on its own line renders as an inline video player:

```markdown
<video src="media/demo.mp4" controls title="Demo"></video>
```

Only files from the workspace or the document's folder are played; remote videos from the internet
are never loaded. The format must be one VS Code can play: H.264 in `.mp4` or `.mov` works; WebM
and other codecs do not (see [Known limitations](#known-limitations)).

### Inside lists and block quotes

Tables, diagrams, block formulas, videos, HTML blocks, and collapsible sections also render when
placed inside a list item, block quote, or alert. Inside a list item, the block's lines are indented
to match the item's text; inside a block quote, every line starts with `>`:

``````markdown
1. Check the values:

   | Environment | Port |
   | --- | ---: |
   | staging | 8080 |

2. See the flow:

   ```mermaid
   graph LR
     A --> B
   ```

> [!NOTE]
> Plan limits:
>
> | Plan | Limit |
> | --- | ---: |
> | Basic | 10 |
``````

- The rendered block aligns with the item's text. Inside a block quote or alert, the vertical bar
  continues alongside it in the alert's color.
- Everything works just as at top level: cell-by-cell editing and the table menu, clicking to open
  diagram/formula/video/HTML source, and the collapsible section triangle. Inserting a row or column
  into a table preserves the indentation or `>` prefixes of the existing lines, and clicking to edit
  source places the cursor after the prefix.
- Works at any nesting depth: nested lists, block quotes inside list items, list items inside alerts.
- The block must begin on its own line, and all of its lines must share the exact same indentation
  and `>` prefix. Exceptions are listed under [Known limitations](#known-limitations).

### Light and dark theme

The **Toggle Light/Dark Theme** button in the editor toolbar runs VS Code's built-in toggle: it
switches between `workbench.preferredLightColorTheme` and `workbench.preferredDarkColorTheme` (or
the two high-contrast themes when applicable). The editor and diagrams follow the window's theme.
When `window.autoDetectColorScheme` is enabled, the OS controls the theme and VS Code shows a
message instead of toggling.

### Right-click menu

Right-clicking opens VS Code's context menu with **Cut**, **Copy**, and **Paste**. Depending on
where you click, the extension adds:

| Where | Added entries |
|---|---|
| On a link, in text, in a table cell, or in rendered HTML | **Open Link** and **Copy Link Address** |
| On a rendered diagram, editing or reading | **Enlarge Diagram** and **Save Diagram as Picture…** |
| In text, editing | **Format** (bold, italic, strikethrough, code, link; heading, lists, block quote), **Insert** (table, diagram, code block, formula; link to document; table of contents, front matter), and **Paste as Plain Text** |
| In text, editing or reading | **Copy as Formatted Text**, right below **Copy** |
| Anywhere in the editor | **Go to Heading…**, **Show Document Structure**, **Fold All Headings**, **Unfold All Headings**, and **Open in Text Editor** |

- **Open Link** follows the link just like clicking it: another workspace document opens in the
  visual editor, a section scrolls into view, and a web URL opens in your browser. **Copy Link
  Address** copies the link destination as written in the document (`guide/install.md#linux`), not
  the resolved full path on disk.
- **Format** and **Insert** act at the current cursor or selection, just as via the Command Palette.
  On macOS, right-clicking a word selects it, matching standard macOS apps, so **Format → Bold**
  applies to that word.
- **Copy as Formatted Text** copies the selection or, with no selection, the entire document (see
  [Copy as formatted text](#copy-as-formatted-text)).
- On a table, diagram, front matter, or other rendered block, **Format**, **Insert**, **Copy as
  Formatted Text**, and **Paste as Plain Text** are hidden because they would act at the text
  cursor rather than the clicked block. Table and front matter actions remain in their own `⋯`
  menus.
- In reading mode, the extension only shows entries that do not modify the document.

### Keyboard

| Shortcut | Action |
|---|---|
| `Ctrl/Cmd+B`, `Ctrl/Cmd+I` | Bold and italic |
| `Enter` in a list | Continues the list |
| `Tab`, `Shift+Tab` in a list | Indents or outdents the item |
| `Ctrl/Cmd+F` | Find and replace in the document |
| `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z` | Undo and redo (uses VS Code's document history) |
| `Ctrl/Cmd+click` on a link | Opens the link (plain click in reading mode) |
| `Ctrl/Cmd+click` on a footnote number | Jumps to the footnote or, from the footnote number, back to the text (plain click in reading mode) |
| `F12` on a footnote reference or inside a footnote | Jumps to the footnote or back to the reference you came from |
| `Ctrl/Cmd+Shift+O` | Lists document headings and jumps to the chosen one |
| `Ctrl/Cmd+.` | Lists quick fixes offered for the diagnostic under the cursor |
| `Ctrl+Space` (on macOS, `Alt+Esc` too) | Opens suggestions; on an empty line, lists insertable blocks |
| `↑`, `↓`, `PageUp`, `PageDown`, `Tab` or `Enter`, `Esc` with suggestions open | Navigates, accepts, and closes the suggestions list |
| `(`, `[`, `{`, `<` | Auto-closes pairs; typing the closing character types over the existing one |
| `*`, `_`, `~`, `"`, `'`, `$`, backtick, or a pair opener with text selected | Wraps the selection: pressing `*` twice makes bold |
| `Alt+click` | Adds a cursor |
| `Ctrl/Cmd+Alt+↑`, `Ctrl/Cmd+Alt+↓` | Adds a cursor above or below |
| `Ctrl/Cmd+D` | Selects the next occurrence of the current selection |
| `Shift+Alt` + drag | Column (box) selection with one cursor per line |
| Down or Up Arrow next to a table | Enters the table |
| `Tab`, `Shift+Tab`, `Enter`, arrow keys, `Esc` in a cell | Navigates cells; `Esc` cancels editing |
| `Alt+↑`, `Alt+↓` in a cell (on macOS, `⌥↑` and `⌥↓`) | Moves the table row up or down, like moving lines in the text editor |
| `Shift+F10` or menu key in a cell | Opens the table menu with focus on the first item |
| Arrow keys, `Enter` or `Space`, `Esc` in the menu | Navigates items, executes an action, and closes the menu returning focus to the cell |
| `Backspace` right after a table | Selects the table; pressing again deletes it |
| `Ctrl+Shift+[` (on macOS, `⌥⌘[`) | Closes the `<details>` section at the cursor; otherwise folds the heading section at the cursor, and pressing again folds its parent section |
| `Ctrl+Shift+]` (on macOS, `⌥⌘]`) | Opens the closed `<details>` section whose summary holds the cursor, or unfolds the folded heading at the cursor |
| `Ctrl/Cmd+K Ctrl/Cmd+0` | Folds all headings |
| `Ctrl/Cmd+K Ctrl/Cmd+J` | Unfolds all headings |
| `Backspace` right after a folded heading section, `Delete` at the end of its heading | Unfolds the section instead of deleting hidden content |
| `Enter` at the end of a folded heading | Unfolds the section and inserts a newline |
| `Backspace` right after a closed `<details>` section | Opens the section with the cursor at its end instead of deleting hidden content |
| `Delete` right before a `<details>` section | Moves the cursor into its start, revealing the summary tags |
| `Backspace` right after a rendered HTML block, `Delete` right before it | Opens the block's HTML source with the cursor at that edge |
| Up Arrow right below front matter | Enters the last front matter field |
| `Tab`, `Shift+Tab`, `Enter`, arrow keys, `Esc` in a front matter field | Navigates fields; `Esc` cancels editing |
| `Space` on a front matter checkbox | Toggles the checkbox |
| `Shift+F10` or menu key in a front matter field | Opens the front matter menu |
| `Backspace` right below front matter | Selects the front matter; pressing again deletes it |

All other commands (strikethrough, inline code, link, link to document, heading level, lists, block
quote, code block, insert table, insert diagram, insert formula, insert front matter, insert or
update table of contents, copy as formatted text, export to HTML, export to PDF, show document
structure, paste as plain text, and the two default-editor commands) are available in the Command
Palette under **AyvuMD** and in the editor toolbar `…` menu. **Enlarge Diagram** and **Save
Diagram as Picture…** are in the Command Palette and the diagram right-click menu. Format and insert
commands are also in the [right-click menu](#right-click-menu).

Auto-closing pairs and multi-cursor modifiers follow your VS Code editor settings. When
`editor.multiCursorModifier` is set to `ctrlCmd`, the modifiers swap: `Ctrl/Cmd+click` adds a
cursor and `Alt+click` opens links.

### Settings

| Setting | Default | Description |
|---|---|---|
| `ayvumd.defaultMode` | `edit` | Opens documents ready for editing (`edit`) or in reading mode (`read`). |
| `ayvumd.contentWidth` | `900` | Maximum width of the text column in pixels; `0` uses the full editor width. |
| `ayvumd.allowRemoteImages` | `false` | Loads images from the internet (`https` only). |
| `ayvumd.pasteAsMarkdown` | `true` | Pastes formatted text as Markdown; when off, pastes plain text only. |
| `ayvumd.slashCommands` | `true` | Typing `/` at the start of a line, or right after a quote or list item marker, lists insertable blocks; when off, the list only opens with `Ctrl+Space` on an empty line. |
| `ayvumd.updateTableOfContents` | `true` | Updates document tables of contents automatically shortly after headings change; when off, only **Insert or Update Table of Contents** updates them. |
| `ayvumd.pdfPaperSize` | `A4` | Paper size used by **Export to PDF…**: `A4` or `Letter`. |
| `ayvumd.pdfBrowserPath` | empty | Full path to the browser used to generate PDFs. When empty, uses the first found among Chrome, Edge, Chromium, and Brave. Read from user settings only: workspaces cannot override it. |

The extension also honors these built-in VS Code settings instead of duplicating them:

| VS Code setting | What it controls here |
|---|---|
| `markdown.preview.fontFamily`, `fontSize`, `lineHeight` | Font family, size, and line height of the text |
| `markdown.copyFiles.destination`, `markdown.copyFiles.overwriteBehavior` | Where pasted files are saved and how filename collisions are handled |
| `markdown.editor.filePaste.enabled`, `markdown.editor.filePaste.copyIntoWorkspace` | Whether pasted files are accepted and copied into the workspace |
| `markdown.editor.pasteUrlAsFormattedLink.enabled` | When a pasted URL becomes a formatted link |
| `markdown.suggest.paths.enabled` | Whether files and headings are suggested inside link destinations |
| `markdown.math.enabled`, `markdown.math.macros` | Whether formulas are rendered, and global macros available to all formulas |
| `markdown.preview.scrollPreviewWithEditor`, `markdown.preview.scrollEditorWithPreview` | Whether the visual editor follows text editor scrolling, and vice versa |
| `editor.suggestOnTriggerCharacters`, `editor.acceptSuggestionOnEnter` | Whether suggestions appear automatically and whether `Enter` accepts a suggestion |
| `editor.autoClosingBrackets`, `editor.autoSurround` | Whether pairs auto-close and wrap selections |
| `editor.multiCursorModifier` | Which modifier key adds cursors vs. opens links |

## Languages

The extension uses VS Code's display language (**Configure Display Language**):

| VS Code display language | Extension UI language |
|---|---|
| English (any region) | US English |
| Brazilian Portuguese (`pt-br`) | Brazilian Portuguese |
| Spanish (`es`) | Argentina, Chile, Colombia, Spain, Mexico, Peru, or Uruguay Spanish; Latin American Spanish for other countries |
| French (`fr`) | French |
| German (`de`) | German |
| Italian (`it`) | Italian |
| Any other or unrecognized language | English |

Regional variants without a dedicated translation fall back to their base language (`fr-ca` uses
French), just as VS Code does. European Portuguese has no separate translation and falls back to
English.

### Spanish by country

VS Code ships a single Spanish locale, so the country is detected from system information in this
order:

1. the locale configured for VS Code when it includes a country (`"locale": "es-co"`, see below);
2. the system regional format and then the system language, if they specify Spanish with a country;
3. the country code of a system set to another language (such as an English system with region
   Argentina: `en-AR`).

If none of these hints are present, or for countries outside the seven listed, Latin American Spanish
is used.

Country-specific differences are small and stored in tiny delta files: second-person verb forms
(*seleccioná* in Argentina and Uruguay; *selecciona* in Chile, Colombia, Spain, Mexico, and Peru;
*seleccione* elsewhere), regional vocabulary like *gráfico de torta*, *gráfica de pastel*, *vídeo*,
and *pulsar*, and Spain's verb tense (*no se ha podido*).

**To choose a country manually**, run **Preferences: Configure Runtime Arguments**, set
`"locale": "es-co"` (or `es-ar`, `es-cl`, `es-es`, `es-mx`, `es-pe`, `es-uy`), and restart VS Code.
VS Code remains in Spanish while the extension switches to the chosen country variant. **Output →
AyvuMD** logs the selected locale and the signals used to pick it.

### What stays the same across countries

- Command titles and setting descriptions are translated by VS Code itself, which only has one
  Spanish locale. They are phrased to work across all countries.
- In a remote window (SSH, WSL, container), the extension runs on the remote host and cannot see
  your local machine's country: it uses whatever the remote host reports, falling back to Latin
  American Spanish.
- Diagram error details come from Mermaid or PlantUML, and formula error details come from KaTeX,
  in English.

## Privacy and security

- The extension makes no network connections and collects no telemetry. Errors and diagnostics are
  written only to the local **Output → AyvuMD** panel.
- The extension launches an external program in only one case: the browser that generates the PDF
  when you run **Export to PDF…** (details below). Otherwise, no external processes are ever started.
- Remote images are not loaded unless you enable `ayvumd.allowRemoteImages`. In untrusted
  workspaces, they are never loaded. Remote videos are never loaded.
- Document content is never passed to an HTML parser/DOM innerHTML sink or executed. Supported HTML
  (see [HTML](#html) and [Videos](#videos)) is parsed by the editor itself as text, and elements
  are created one by one from an allowlist with only allowlisted attributes. `style`, `class`, `id`,
  and event attributes are dropped, and disallowed elements (`<script>`, `<iframe>`, `<style>`,
  `<span>`…) render as plain text. Link `href` values follow the link allowlist and `<img>` `src`
  values follow image loading rules. An HTML block exceeding 20,000 characters, 2,000 tags, or 32
  nesting levels is not rendered. Inline and inside table cells, nesting deeper than 32 levels stays
  as raw text. From an HTML table cell, only alignment and `colspan`/`rowspan` (capped at 1,000
  each) are read.
- Crafted or deeply nested text cannot crash or freeze the editor. Text nested thousands of levels
  deep (block quotes inside block quotes, lists inside lists, emphasis inside emphasis, parentheses
  inside parentheses in a code block, brackets in front matter YAML, or unclosed HTML tags) could
  otherwise exhaust the parser's call stack or cause quadratic parse times. Three guards prevent
  this. Block nesting stops at 100 (`nesting.ts`), matching VS Code's Markdown preview. Inline
  rendered elements stop nesting at 32 levels. And parsers run behind a guard (`parseGuard.ts`): any
  section where a parser fails or returns an overly deep tree falls back to plain text while the
  rest of the document renders normally (see [Known limitations](#known-limitations)).
- The editor webview only runs scripts from the extension's own directory: its Content Security
  Policy forbids `eval` and external scripts, and the single inline loader script is authorized by a
  per-webview random nonce.
- Mermaid diagrams render in `strict` mode: no scripts and no click actions. PlantUML diagrams render
  as static images, and the engine cannot read files or URLs: `!include` pointing to a file, URL,
  or unbundled library fails immediately.
- Formulas render via KaTeX with commands that reach outside the formula disabled: HTML links,
  images, classes, and styles (`\href`, `\url`, `\includegraphics`, `\htmlClass`, and similar) are
  ignored and appear only as their command name in the error color. Maximum math sizes are capped,
  and formulas over 10,000 characters are not rendered. KaTeX fonts are embedded directly in its
  stylesheet and the webview only allows `font-src data:` fonts—nothing is read from disk or
  fetched over the network.
- On drag and drop, the extension uses only the data included in the drop payload. It never fetches
  page titles over the internet and never writes or copies files.
- Beyond the active document itself, the extension only writes files in four cases: when pasting an
  image, video, or audio file, and when exporting to HTML, exporting to PDF, or saving a diagram as
  an image at the destination you choose in the save dialog. PDF export also uses a temporary folder
  that is deleted immediately afterward. When pasting media, only media files with media extensions
  are written to the location configured in VS Code's settings (next to the document by default),
  and existing files are never overwritten unless `markdown.copyFiles.overwriteBehavior` says so.
  Clipboard filenames never dictate the target folder. In an untrusted workspace, files are written
  strictly inside the workspace and never through symlinks; if the configured folder is unsuitable,
  files are saved next to the document. Every written path is logged in the **Output** panel.
- Pasted formatted text is parsed as untrusted data and converted to Markdown. Any scripts, styles,
  or embedded images in it are ignored and never executed or fetched, and only `http`, `https`, and
  `mailto` links are kept.
- For link path completions, the extension reads one folder at a time, restricted to workspace
  folders and the document's folder: paths escaping them (`../` above the workspace root, another
  drive, or a URI scheme) return nothing. The editor receives only file/folder names and, for
  Markdown files, their headings. The `/` menu only invokes three extension commands: insert table,
  insert diagram, and insert document link.
- Underlined diagnostics come from other extensions installed in your VS Code. AyvuMD only displays
  them and applies the edits provided by the source extension when you pick a quick fix.
- The extension only modifies one VS Code setting—user `workbench.editorAssociations`—and only
  when you explicitly run either default-editor command. It changes only Markdown filename patterns
  and leaves everything else untouched. Workspace settings are never modified.
- The extension writes to the clipboard only on explicit action: **Copy Link Address** in the
  right-click menu writes only that address, and **Copy as Formatted Text** writes the copied
  content as rich HTML and plain Markdown. To build the right-click menu, the webview tells VS Code
  the editor mode, whether the click hit text or a rendered block, and the link URL if over a link.
  This never leaves your machine.
- Formatted HTML generated by **Copy as Formatted Text** is built by the extension from a fixed
  element allowlist. Document text is always escaped as text, never passed as raw HTML; only `http`,
  `https`, and `mailto` URLs are kept. No images are read or embedded, and nothing is fetched over
  the network.
- Word count and synced scrolling run locally on the already-open document: nothing outside it is
  read.
- Saved diagram images are rendered locally and written only where you choose. Saved SVGs go through
  the same sanitizer as in-editor diagrams (no scripts, no click handlers, no executable URIs), since
  a standalone SVG opened in a browser runs outside a webview sandbox. Before writing, the extension
  verifies that the payload is valid SVG text or PNG bytes within size limits.
- **Export to HTML** builds the page locally and writes it only where you choose. To embed images,
  the extension reads only the image files referenced by the document (verified by image extension)
  within workspace folders or the document's folder, up to 8 MB each and 48 MB total, and only while
  an export you triggered is running. Nothing is fetched over the network: web images stay as URLs
  and are only fetched by whoever opens the exported page in a browser. The HTML is constructed from
  a fixed element allowlist with all document text escaped; it has no scripts and sets a Content
  Security Policy forbidding scripts, forms, frames, network connections, and external fonts (only
  inline fonts are allowed). Diagrams are embedded as static SVGs, and formulas are validated KaTeX
  output allowing only math rendering elements with no executable attributes or links. Code
  highlighting uses spans from a fixed list of nine token classes; code text is always escaped.
- **Export to PDF** is the only place the extension launches another program, and only when you run
  the command:
  - The program is an existing browser on your machine, searched in standard install locations
    (Chrome, Edge, Chromium, Brave) or specified in `ayvumd.pdfBrowserPath`. That setting is
    machine-scoped and read solely from your user settings: an open repository cannot choose the
    executable. Nothing is downloaded or installed.
  - The browser is launched directly by executable path without a shell, receiving only fixed flags
    and three paths inside a freshly created temp directory readable only by your user: the HTML
    file, an empty profile directory, and the output PDF path. The browser's sandbox is kept enabled,
    no remote debugging port is opened, and your personal profile, cookies, passwords, and
    extensions are never accessed.
  - The HTML page fed to it is the same script-free export output, with an even stricter Content
    Security Policy allowing only embedded images and referencing no local filesystem paths.
  - The browser runs offline with updates, reporting, sync, and DNS disabled—except when
    `ayvumd.allowRemoteImages` is enabled in a trusted workspace, allowing it to fetch `https`
    images referenced by the document, matching the editor.
  - The temp folder is deleted upon completion, error, cancellation, or the 90-second timeout. The
    PDF is copied from it solely to the path you picked in the save dialog.
  - The PDF does not embed its source path in headers or footers. Like any PDF produced by Chromium
    browsers, its metadata records the browser name and version.
- The **Document Structure** view reads only headings from the currently active visual editor.
  Nothing else is read.
- Links only open `http`, `https`, and `mailto` URLs, or local files inside VS Code.
- For locale selection, the extension reads VS Code's display language and OS locale locally on your
  machine.

## Known limitations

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
- HTML: anything outside the [allowed list](#html) renders as written, including `<span>`,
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
  via simulation (see [Tests](#tests)).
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
  opened by automated tests (see [Tests](#tests)).
- Copy as formatted text: formulas, diagrams, and videos copy as source text/markup rather than
  rendered visuals; workspace images are not embedded; syntax-highlighting colors and Markdown image
  dimensions are omitted. Exact paste fidelity depends on the target application. Automated tests do
  not write to the real OS clipboard or verify pasting into external apps (see [Tests](#tests)).
  Content copied via the `…` menu or Command Palette and pasted into a *different* visual editor
  instance is parsed as standard rich HTML from outside: reference links become inline links.
- Enlarged and saved diagrams: the hover buttons are pointer-only; via keyboard, use the Command
  Palette with the cursor inside the diagram code. An enlarged diagram is a snapshot from when it
  was opened and does not live-update if edited behind it. Saved images always use light colors and
  standard fonts rather than your editor theme; Mermaid labels export as SVG text and may wrap at
  different points than in the editor. Diagrams wider or taller than 8,192 pixels, or too large for
  the browser canvas, export at a lower PNG scale factor or as SVG only. The save dialog is not
  exercised by automated tests (see [Tests](#tests)).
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
  browser are not exercised by automated tests (see [Tests](#tests)).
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
  [Suggestions while typing](#suggestions-while-typing)). Table of contents always inserts at column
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
  20,000-line document (see [Keeping it lightweight](#keeping-it-lightweight)). Right after jumping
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

## Development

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

## Third-party components

The packaged extension includes open-source libraries (CodeMirror, Lezer, Mermaid, PlantUML, KaTeX,
and their dependencies) along with KaTeX's fonts under their own license (SIL Open Font License 1.1).
The full list and license texts are included in `dist/THIRD_PARTY_NOTICES.txt` inside the package.
