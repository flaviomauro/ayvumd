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

**AyvuMD** is a visual Markdown editor and reader for VS Code and Open VSX-compatible editors. Your files remain plain Markdown — the extension only changes how you view and edit them, without ever rewriting untouched text.

## Features

### Visual Editing & Live Preview
- **Live preview as you type:** Headings, bold, italic, lists, block quotes, links, images, and code blocks render inline. Markup characters (`#`, `**`, `[ ]( )`) stay hidden and reappear only where your cursor is.
- **Editable tables:** Click any cell to edit; use `Tab` and `Enter` to navigate; use the `⋯` menu to insert, move, or delete rows/columns, sort, and change alignment.
- **Field-by-field YAML front matter:** Edit properties in a clean table with checkboxes for booleans and a `⋯` menu to add or remove fields.
- **Alerts & footnotes:** Supports `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, and `[!CAUTION]` callouts, plus clickable `[^1]` footnotes gathered at the end in reading mode and exports.
- **Common HTML & media:** Renders `<kbd>`, `<sub>`, `<sup>`, `<br>`, `<img width>`, centered paragraphs, `<table>` (including `colspan`/`rowspan`), `<ul>`, `<ol>`, `<details>`, and `<video>` players — even inside lists and block quotes.
- **Text-editor feel:** Auto-closing brackets, selection wrapping, multiple cursors, reading mode toggle, and light/dark theme toggle.

### Diagrams & Math
- **Mermaid & PlantUML:** ` ```mermaid ` and ` ```plantuml ` blocks render inline. Click to edit with live preview, zoom in, or export as PNG/SVG.
- **Math formulas:** Inline `$…$` and block `$$…$$` / ` ```math ` render with KaTeX following VS Code's preview rules.

### Productivity & Navigation
- **Smart suggestions:** Type `/` at the start of a line for block commands, `[` or `(` for project files and `#headings`, `[^` for footnotes, and ```` ``` ```` for code languages.
- **Drag, drop & paste:** Drop or paste images/screenshots (saved next to the document), videos, URLs over selected text, or rich HTML from web pages and spreadsheets converted cleanly to Markdown.
- **Navigation & outline:** Document Structure view in the Explorer, `Ctrl/Cmd+Shift+O` to jump to headings, heading folding in the gutter, synced scrolling with the text editor, word count & reading time in the status bar, and automatic Table of Contents updates.
- **Diagnostics & quick fixes:** Spell checker and linter diagnostics appear underlined with `Ctrl/Cmd+.` quick fixes.

### Export & Sharing
- **Copy as formatted text:** Copy selections or the full document ready to paste into emails, docs, or chat.
- **Export to HTML:** Self-contained single-page HTML with embedded images, diagrams, formulas, and syntax highlighting.
- **Export to PDF:** Headless PDF generation using your locally installed browser (Chrome, Edge, Chromium, or Brave) with no extra dependencies.

## Getting Started

1. Open any `.md` file.
2. Click the **Open in Visual Editor** button in the editor title bar, or run **AyvuMD: Open in Visual Editor** from the Command Palette.
3. Click **Open in Text Editor** at any time to switch back (both can be open side by side with synced scrolling).

### Set as Default Editor (Optional)

Run **AyvuMD: Open Markdown Files in the Visual Editor by Default** from the Command Palette (or **Open Markdown Files in the Text Editor by Default** to revert). Or add to your user `settings.json`:

```json
"workbench.editorAssociations": {
  "*.md": "ayvumd.editor"
}
```

## Key Settings

| Setting | Default | Description |
|---|---|---|
| `ayvumd.defaultMode` | `"edit"` | Initial mode (`"edit"` or `"read"`) when opening a file. |
| `ayvumd.contentWidth` | `900` | Maximum content width in pixels (`0` for full width). |
| `ayvumd.allowRemoteImages` | `false` | Allow loading remote `https://` images in the editor and exports. |
| `ayvumd.pasteAsMarkdown` | `true` | Convert pasted HTML/rich text to Markdown. |
| `ayvumd.slashCommands` | `true` | Show `/` insert menu at the start of a line. |
| `ayvumd.updateTableOfContents` | `true` | Keep Table of Contents blocks updated automatically. |
| `ayvumd.pdfPaperSize` | `"A4"` | Paper size for PDF export (`"A4"` or `"Letter"`). |
| `ayvumd.pdfBrowserPath` | `""` | Custom browser path for PDF export (user-level setting only). |

## Languages

Available in **English**, **Português (Brasil)**, **Español** (with 7 regional variants), **Français**, **Deutsch**, and **Italiano**, automatically matching your VS Code display language.

## Privacy & Security

- Runs in a strict webview Content Security Policy (`default-src 'none'`, nonce-restricted scripts, no `eval`, no network).
- Remote images are **disabled by default** (`ayvumd.allowRemoteImages: false`) and plain `http:` is never loaded in exports.
- Links to `command:`, `vscode:`, `file:`, and `javascript:` are blocked.
- PDF export runs headless with network disabled (unless remote images are enabled) in a private temporary directory.

See [SECURITY.md](SECURITY.md) for the full security model and vulnerability reporting.

## Documentation & Contributing

- [Known Limitations](docs/LIMITATIONS.md) — edge cases and platform-specific details.
- [Contributing Guide](CONTRIBUTING.md) — building, running unit/E2E tests, harness, and translations.
- [Open VSX Publishing](OPENVSX.md) — packaging and publishing instructions.
- [Changelog](CHANGELOG.md) — release history.
- [License](LICENSE) — MIT License.

## Support AyvuMD

AyvuMD is free and open-source. If it saves you time, consider supporting its development via [GitHub Sponsors](https://github.com/sponsors/flaviomauro) or visiting the [project page](https://flaviomauro.github.io/ayvumd/).

Includes open-source third-party components (CodeMirror, Lezer, Mermaid, PlantUML, KaTeX); full notices are bundled in `dist/THIRD_PARTY_NOTICES.txt`.
