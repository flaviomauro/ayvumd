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

## Warum „AyvuMD“?

**Ayvu** (ausgesprochen *ai-WUU*) stammt aus der Sprache und Kosmologie der Guarani Mbyá (*Ayvú Rapyta*), eines indigenen Volkes in Brasilien. Es bedeutet **Wort**, **Sprache** und **Seele** — und steht für die grundlegende Essenz menschlichen Ausdrucks. Entwickelt in Brasilien, bringt **AyvuMD** genau diesen Fokus in Markdown: Aus einfachem Text wird ein klares, visuelles und flüssiges Schreiberlebnis.

---

**AyvuMD** ist ein visueller Markdown-Editor und -Reader für VS Code und Open-VSX-kompatible Editoren. Ihre Dateien bleiben reines Markdown — die Erweiterung ändert lediglich, wie Sie sie anzeigen und bearbeiten, ohne jemals unberührten Text umzuschreiben.

## Funktionen

### Visuelle Bearbeitung & Live-Vorschau
- **Live-Vorschau beim Tippen:** Überschriften, Fett- und Kursivschrift, Listen, Blockzitate, Links, Bilder und Codeblöcke werden direkt inline dargestellt. Auszeichnungszeichen (`#`, `**`, `[ ]( )`) bleiben verborgen und erscheinen nur dort, wo sich Ihr Cursor befindet.
- **Bearbeitbare Tabellen:** Klicken Sie zum Bearbeiten in eine beliebige Zelle; navigieren Sie mit `Tab` und `Enter`; nutzen Sie das Menü `⋯`, um Zeilen oder Spalten einzufügen, zu verschieben oder zu löschen, zu sortieren und die Ausrichtung zu ändern.
- **YAML-Front-Matter Feld für Feld:** Bearbeiten Sie Eigenschaften in einer übersichtlichen Tabelle mit Kontrollkästchen für boolesche Werte und einem `⋯`-Menü zum Hinzufügen oder Entfernen von Feldern.
- **Hinweise & Fußnoten:** Unterstützt die Callouts `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` und `[!CAUTION]` sowie anklickbare Fußnoten (`[^1]`), die im Lesemodus und in Exporten am Ende gesammelt werden.
- **Gängiges HTML & Medien:** Stellt `<kbd>`, `<sub>`, `<sup>`, `<br>`, `<img width>`, zentrierte Absätze, `<table>` (einschließlich `colspan`/`rowspan`), `<ul>`, `<ol>`, `<details>` und `<video>`-Player dar — sogar innerhalb von Listen und Blockzitaten.
- **Texteditor-Gefühl:** Automatisch schließende Klammern, Umschließen von Markierungen, mehrere Cursor, Umschalten des Lesemodus sowie Wechsel zwischen hellem und dunklem Design.

### Diagramme & Mathematik
- **Mermaid & PlantUML:** ` ```mermaid `- und ` ```plantuml `-Blöcke werden an Ort und Stelle gezeichnet. Klicken Sie zum Bearbeiten mit Live-Vorschau, zum Vergrößern oder zum Exportieren als PNG/SVG.
- **Mathematische Formeln:** Inline-Formeln (`$…$`) und Blockformeln (`$$…$$` / ` ```math `) werden mit KaTeX gemäß den Vorschau-Regeln von VS Code gerendert.

### Produktivität & Navigation
- **Intelligente Vorschläge:** Tippen Sie `/` am Zeilenanfang für Blockbefehle, `[` oder `(` für Projektdateien und `#Überschriften`, `[^` für Fußnoten und ```` ``` ```` für Programmiersprachen.
- **Drag & Drop & Einfügen:** Ziehen Sie Bilder oder Screenshots (die direkt neben dem Dokument gespeichert werden), Videos, URLs über markierten Text oder formatiertes HTML aus Webseiten und Tabellenkalkulationen hinein oder fügen Sie sie ein — alles wird sauber in Markdown umgewandelt.
- **Navigation & Gliederung:** Ansicht **Dokumentstruktur** im Explorer, `Strg/Cmd+Umschalt+O` zum Springen zu Überschriften, Falten von Überschriften am Rand, synchronisiertes Scrollen mit dem Text-Editor, Wortzahl & Lesezeit in der Statusleiste sowie automatische Aktualisierung des Inhaltsverzeichnisses.
- **Diagnose & schnelle Problembehebung:** Hinweise der Rechtschreibprüfung und von Lintern werden unterstrichen dargestellt und bieten schnelle Problembehebungen über `Strg/Cmd+.`.

### Export & Teilen
- **Als formatierten Text kopieren:** Kopieren Sie Markierungen oder das gesamte Dokument, bereit zum Einfügen in E-Mails, Dokumente oder Chats.
- **Als HTML exportieren:** Eigenständige Einzelseiten-HTML-Datei mit eingebetteten Bildern, Diagrammen, Formeln und Syntaxhervorhebung.
- **Als PDF exportieren:** Headless-PDF-Erzeugung über Ihren lokal installierten Browser (Chrome, Edge, Chromium oder Brave) ohne zusätzliche Abhängigkeiten.

## Erste Schritte

1. Öffnen Sie eine beliebige `.md`-Datei.
2. Klicken Sie auf die Schaltfläche **Im visuellen Editor öffnen** in der Titelleiste des Editors oder führen Sie **AyvuMD: Im visuellen Editor öffnen** über die Befehlspalette aus.
3. Klicken Sie jederzeit auf **Im Text-Editor öffnen**, um zurückzuwechseln (beide können nebeneinander mit synchronisiertem Scrollen geöffnet bleiben).

### Als Standard-Editor festlegen (Optional)

Führen Sie **AyvuMD: Markdown-Dateien standardmäßig im visuellen Editor öffnen** über die Befehlspalette aus (oder **Markdown-Dateien standardmäßig im Text-Editor öffnen**, um dies rückgängig zu machen). Alternativ können Sie dies Ihrer Benutzer-`settings.json` hinzufügen:

```json
"workbench.editorAssociations": {
  "*.md": "ayvumd.editor"
}
```

## Wichtige Einstellungen

| Einstellung | Standard | Beschreibung |
|---|---|---|
| `ayvumd.defaultMode` | `"edit"` | Anfangsmodus (`"edit"` oder `"read"`) beim Öffnen einer Datei. |
| `ayvumd.contentWidth` | `900` | Maximale Breite der Textspalte in Pixeln (`0` für die volle Breite). |
| `ayvumd.allowRemoteImages` | `false` | Laden externer `https://`-Bilder im Editor und in Exporten erlauben. |
| `ayvumd.pasteAsMarkdown` | `true` | Eingefügten HTML-/formatierten Text in Markdown umwandeln. |
| `ayvumd.slashCommands` | `true` | `/`-Einfügemenü am Zeilenanfang anzeigen. |
| `ayvumd.updateTableOfContents` | `true` | Inhaltsverzeichnis-Blöcke automatisch aktuell halten. |
| `ayvumd.pdfPaperSize` | `"A4"` | Papierformat für den PDF-Export (`"A4"` oder `"Letter"`). |
| `ayvumd.pdfBrowserPath` | `""` | Benutzerdefinierter Browserpfad für den PDF-Export (nur Benutzereinstellung). |

## Sprachen

Verfügbar in **English**, **Português (Brasil)**, **Español** (mit 7 regionalen Varianten), **Français**, **Deutsch** und **Italiano** — automatisch passend zur Anzeigesprache Ihres VS Code.

## Datenschutz & Sicherheit

- Läuft unter einer strengen Webview-Content-Security-Policy (`default-src 'none'`, durch Nonce eingeschränkte Skripte, kein `eval`, kein Netzwerkzugriff).
- Externe Bilder sind **standardmäßig deaktiviert** (`ayvumd.allowRemoteImages: false`), und unverschlüsseltes `http:` wird in Exporten niemals geladen.
- Links zu `command:`, `vscode:`, `file:` und `javascript:` werden blockiert.
- Der PDF-Export läuft headless mit deaktiviertem Netzwerk (sofern externe Bilder nicht aktiviert sind) in einem privaten temporären Verzeichnis.

Informationen zum vollständigen Sicherheitsmodell und zur Meldung von Schwachstellen finden Sie in [SECURITY.md](SECURITY.md).

## Dokumentation & Mitwirken

- [Bekannte Einschränkungen](docs/LIMITATIONS.md) — Grenzfälle und plattformspezifische Details.
- [Leitfaden zum Mitwirken](CONTRIBUTING.md) — Bauen, Ausführen von Unit-/E2E-Tests, Test-Harness und Übersetzungen.
- [Veröffentlichung auf Open VSX](OPENVSX.md) — Anleitungen zum Paketieren und Veröffentlichen.
- [Änderungsprotokoll](CHANGELOG.md) — Versionsverlauf.
- [Lizenz](LICENSE) — MIT-Lizenz.

## AyvuMD unterstützen

AyvuMD ist kostenlos und Open Source. Wenn es dir Zeit spart, unterstütze die Weiterentwicklung gerne über [GitHub Sponsors](https://github.com/sponsors/flaviomauro) oder besuche die [Projektseite](https://flaviomauro.github.io/ayvumd/).

Enthält Open-Source-Komponenten von Drittanbietern (CodeMirror, Lezer, Mermaid, PlantUML, KaTeX); die vollständigen Hinweise sind in `dist/THIRD_PARTY_NOTICES.txt` gebündelt.
