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

**Ayvu** (ausgesprochen *ai-WÚ*) stammt aus der Sprache und Kosmologie der Guarani Mbyá (*Ayvú Rapyta*), eines indigenen Volkes aus Brasilien. Das Wort bedeutet gleichzeitig **Wort**, **Sprache** und **Seele** — und steht für die Grundlage des menschlichen Ausdrucks. Entwickelt in Brasilien, überträgt **AyvuMD** dieses Konzept auf Markdown und verwandelt reinen Text in ein visuelles, klares und flüssiges Schreiberlebnis.

---

Visueller Markdown-Editor und -Reader für VS Code. Die Datei bleibt reines Markdown: Die Erweiterung verändert lediglich die Art, wie sie angezeigt und bearbeitet wird.

- **Live-Vorschau.** Überschriften, Fett- und Kursivschrift, Listen, Blockzitate, Links, Bilder und Codeblöcke werden bereits beim Tippen formatiert dargestellt. Die Markierungszeichen (`#`, `**`, `[ ]( )`…) verschwinden und erscheinen nur dort wieder, wo sich der Cursor befindet.
- **Zelle für Zelle bearbeitbare Tabellen.** Klicken Sie in eine Zelle, um sie zu bearbeiten; `Tab` und `Enter` bewegen sich durch die Zellen; das Menü `⋯` fügt Zeilen und Spalten ein, verschiebt oder löscht sie, sortiert Zeilen nach einer Spalte und ändert die Ausrichtung.
- **Front Matter Feld für Feld.** Der YAML-Block am Dateianfang erscheint als Eigenschaftstabelle: Klicken Sie auf einen Namen oder Wert, um ihn zu ändern, haken Sie Wahrheitswerte an und verwenden Sie das Menü `⋯`, um Eigenschaften einzufügen oder zu löschen. Was nicht in ein einzelnes Feld passt, bleibt als Text bearbeitbar.
- **Hervorhebungen und Fußnoten.** Ein Blockzitat, das mit `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` oder `[!CAUTION]` beginnt, erscheint mit Balken und Titel in der Farbe des jeweiligen Typs. `[^1]` wird als hochgestellte Fußnotennummer dargestellt, und ein Klick führt zur Fußnote und zurück in den Text. Im Lesemodus, auf der exportierten HTML-Seite und beim Kopieren als formatierter Text werden die Fußnoten am Dokumentende in numerischer Reihenfolge gesammelt.
- **Das gängigste HTML.** `<kbd>`, `<sub>`, `<sup>`, `<br>`, Bilder mit Breitenangabe (`<img width>`), zentrierte Absätze, Tabellen (`<table>`, auch mit Zellen über mehrere Spalten oder Zeilen), Listen (`<ul>`, `<ol>`) und auf- und zuklappbare Abschnitte (`<details>`) werden gerendert. In einer Markdown-Tabellenzelle wird `<ul><li>…</li></ul>` als Liste dargestellt. Die Liste der gerenderten Elemente ist fest definiert: alles andere erscheint so, wie es geschrieben wurde.
- **Mermaid- und PlantUML-Diagramme.** Blöcke mit ` ```mermaid ` und ` ```plantuml ` werden direkt an Ort und Stelle gezeichnet. Klicken Sie auf die Grafik, um den Code zu bearbeiten — das Diagramm wird direkt darunter aktualisiert, während Sie tippen. Zwei Schaltflächen über der Grafik vergrößern sie und speichern sie als Bild (PNG oder SVG).
- **Formeln.** `$…$` im Fließtext sowie `$$…$$` oder ein Block ` ```math ` in eigenen Zeilen werden nach den Regeln der Markdown-Vorschau von VS Code als Formel dargestellt. Klicken Sie auf die Formel, um ihren Ausdruck zu bearbeiten; die Darstellung daneben oder darunter wird während des Tippens aktualisiert.
- **Auch innerhalb von Listen und Blockzitaten.** Eine Tabelle, ein Diagramm, eine Formel, ein Video, ein HTML-Block oder ein klappbarer Abschnitt innerhalb eines Listenelements, eines Blockzitats oder einer Hervorhebung werden direkt dort gerendert, am umgebenden Text ausgerichtet und genauso bearbeitet wie alle anderen.
- **Links zwischen Projektdokumenten.** Ein Link auf eine andere Markdown-Datei öffnet diese Datei im visuellen Editor, direkt beim angegebenen Abschnitt. Ein Befehl lässt Dokument und Abschnitt auswählen und schreibt den Link.
- **Vorschläge beim Tippen.** In einer Linkadresse zeigt eine Liste die Dateien und Ordner des Projekts sowie nach `#` die Abschnitte; nach `][` die im Dokument definierten Verweisbezeichnungen; nach `[^` die Fußnoten; nach den Begrenzern eines Codeblocks die Sprachen; und `/` am Zeilenanfang listet auf, was dort eingefügt werden kann: Überschrift, Liste, Tabelle, Diagramm, Hervorhebung, Fußnote.
- **Ziehen und Ablegen.** Ein Bild wird als Bild eingefügt, ein Video als Player, ein anderes Dokument oder eine Webadresse als Link.
- **Einfügen.** Ein kopiertes Bild oder ein Screenshot wird neben dem Dokument gespeichert und in den Text eingefügt; eine auf eine Textauswahl eingefügte Webadresse wird zum Link; formatierter Text aus einer Webseite oder einer Tabellenkalkulation wird als Markdown mit Tabellen, Listen und Hervorhebungen eingefügt.
- **Inhaltsverzeichnis.** Ein Befehl schreibt die Liste der Überschriften des Dokuments mit jeweils einem Link und hält sie beim Tippen aktuell.
- **Gehe zu Überschrift, Warnungen und Korrekturen.** `Strg/Cmd+Umschalt+O` listet die Überschriften des Dokuments auf. Hinweise einer Rechtschreibprüfung oder einer anderen Erweiterung erscheinen unterstrichen, und `Strg/Cmd+.` listet die angebotenen Korrekturen auf.
- **Abschnitte über Überschriften falten.** Ein Dreieck am linken Rand faltet den Inhalt unter einer Überschrift ein und wieder aus. Die Tastenkürzel zum Falten und Auffalten des Text-Editors funktionieren genauso, und zwei Befehle falten oder entfalten alle Überschriften auf einmal. Die Datei bleibt unverändert.
- **Kontextmenü.** Über einem Link öffnet es den Link oder kopiert dessen Adresse; im Text bündelt es die Befehle zum Formatieren und Einfügen sowie das Kopieren als formatierter Text; an jeder Stelle ermöglicht es das Springen zu einer Überschrift, das Falten oder Auffalten aller Überschriften und das Öffnen im Text-Editor.
- **Als formatierten Text kopieren.** Ein Befehl kopiert die Auswahl oder das gesamte Dokument in die Zwischenablage, sodass es in eine E-Mail, ein Dokument oder einen Chat mit Überschriften, Listen, Tabellen und Links statt Markdown-Markierungen eingefügt werden kann.
- **Als HTML exportieren.** Ein Befehl speichert das Dokument als eigenständige einzelne Seite, die im Browser geöffnet werden kann — inklusive Projektbildern, Diagrammen, Formeln und Code mit Syntaxhervorhebung direkt in der Datei.
- **Als PDF exportieren.** Ein weiterer Befehl erstellt eine PDF-Datei des Dokuments mithilfe eines bereits auf dem Computer installierten Browsers (Chrome, Edge, Chromium oder Brave), ohne ein Fenster zu öffnen und ohne etwas nachzuinstallieren.
- **Dokumentstruktur in der Seitenleiste.** Eine Ansicht im Explorer stellt die Überschriften des Dokuments als Baum dar, folgt dem Abschnitt am oberen Rand des Editors und springt zur angeklickten Überschrift.
- **Wortanzahl.** Die Statusleiste zeigt an, wie viele Wörter das Dokument hat und wie lange die Lesezeit ist; bei einer Auswahl zeigt sie die Anzahl der ausgewählten Wörter.
- **Synchronisiertes Scrollen.** Sind visueller Editor und Text-Editor derselben Datei nebeneinander geöffnet, bewegt das Scrollen in einem den anderen zur selben Zeile des Dokuments. Auch zwei visuelle Editoren derselben Datei folgen einander.
- **Tippen wie im Text-Editor.** Klammern schließen sich automatisch, ein über einer Auswahl getipptes Markierungszeichen umschließt sie, und mehrere Cursor schreiben gemeinsam.
- **Auf Wunsch Standardeditor.** Ein Befehl legt fest, dass jede Markdown-Datei direkt im visuellen Editor geöffnet wird, ein anderer macht dies rückgängig. Beim Wechsel zwischen Text- und visuellem Editor bleiben Sie an derselben Stelle des Dokuments.
- **Lesemodus.** Eine Schaltfläche in der Editorleiste wechselt zwischen Bearbeiten und reinem Lesen.
- **Helles und dunkles Design.** Eine Schaltfläche wechselt zwischen den beiden in VS Code bevorzugten Designs.
- **In sechs Sprachen.** Englisch, brasilianisches Portugiesisch, Spanisch (mit Vokabular aus sieben Ländern), Französisch, Deutsch und Italienisch, passend zur Sprache von VS Code.
- **Der Text wird nicht umgeschrieben.** Nur die von Ihnen geänderten Zeichen ändern sich. Nicht in der Liste enthaltenes HTML sowie Links in doppelten eckigen Klammern erscheinen so, wie sie in der Datei stehen.

Dateiliste, Versionskontrolle, Suche und Agenten-Chat stammen direkt von VS Code: Die Erweiterung ergänzt lediglich den Editor.

## Verwendung

Öffnen Sie eine `.md`-Datei und nutzen Sie eine der folgenden Möglichkeiten:

- die Schaltfläche **Im visuellen Editor öffnen** in der Titelleiste des Text-Editors: Sie trägt das Markdown-Symbol, ein `M` mit einem Pfeil nach unten. Die Schaltfläche mit Seite und Lupe daneben ist **Vorschau zur Seite öffnen** von VS Code selbst: Sie zeigt die VS-Code-Vorschau und nicht diesen Editor;
- das Kontextmenü der Datei im Explorer: **Im visuellen Editor öffnen**;
- die Befehlspalette: **AyvuMD: Im visuellen Editor öffnen**;
- **Öffnen mit…** → **Visueller Markdown-Editor**.

Die Schaltfläche **Im Text-Editor öffnen** bringt Sie zurück zum gewohnten Editor. Beide können nebeneinander für dieselbe Datei geöffnet sein: Änderungen im einen erscheinen sofort im anderen.

Beim Wechsel zwischen den Editoren über diese Schaltflächen bleiben Sie an derselben Stelle: dieselbe Auswahl, in derselben Richtung gezogen, und dieselbe Zeile am oberen Rand. Im Text-Editor ist diese Zeile die erste des Editorbereichs; wenn fixierte Überschriften (`editor.stickyScroll.enabled`) aktiviert sind, zeichnet VS Code sie über die ersten Zeilen, genau wie beim manuellen Scrollen. Hin- und Zurückwechseln ohne Scrollen bringt jeden Editor wieder exakt an seine vorherige Position.

### Standardeditor für Markdown-Dateien

Nach der Installation bietet sich die Erweiterung lediglich an: Markdown-Dateien öffnen weiterhin im Text-Editor. Damit sie direkt im visuellen Editor geöffnet werden, führen Sie **AyvuMD: Markdown-Dateien standardmäßig im visuellen Editor öffnen** über die Befehlspalette oder das Menü `…` der Editorleiste aus. **Markdown-Dateien standardmäßig im Text-Editor öffnen** macht dies rückgängig.

Beide Befehle schreiben ausschließlich die Benutzereinstellung `workbench.editorAssociations`, und nur dann, wenn Sie sie ausführen. Der erste verknüpft die von der Erweiterung erkannten Dateinamen (`*.md`, `*.markdown`, `*.mdown`, `*.mkd`, `*.mkdn` und `*.mdwn`) mit dem visuellen Editor; der zweite entfernt nur genau diese Zuordnungen. Ihre Einstellungen für andere Dateitypen bleiben unberührt. Denselben Effekt erreichen Sie manuell mit:

```json
"workbench.editorAssociations": {
  "*.md": "ayvumd.editor"
}
```

Mit dem visuellen Editor als Standardeditor gilt:

- Eine über den Explorer, die Dateisuche oder einen Link geöffnete Datei öffnet im visuellen Editor.
- Ein Vergleich zweier Versionen, etwa in der Versionskontrolle, bleibt ein Textvergleich.
- Eine andere Erweiterung, die den Text-Editor einer Datei anfordert, erhält weiterhin den Text-Editor.
- Eine Anforderung, eine Datei bei einer bestimmten Zeile zu öffnen, öffnet den visuellen Editor am Anfang des Dokuments: VS Code reicht die Zeilennummer nicht an benutzerdefinierte Editoren wie diesen weiter.
- Besitzt der Arbeitsbereich eine eigene Einstellung `workbench.editorAssociations` (in `.vscode/settings.json`), hat diese Vorrang vor Ihrer Benutzereinstellung. Die Befehle weisen Sie in diesem Fall darauf hin und verändern sie nicht.
- Wenn die Erweiterung deinstalliert wird, verbleibt die Zuordnung in Ihren Einstellungen und VS Code öffnet Dateien wieder im Text-Editor. Um sie nicht zurückzulassen, führen Sie vor der Deinstallation den zweiten Befehl aus.

### Tabellen

Eine Tabelle wird als Tabelle gezeichnet. Klicken Sie in eine Zelle, um sie zu bearbeiten: Beim Verlassen der Zelle ändert sich in der Datei ausschließlich der Text dieser Zelle. Das Menü `⋯` in der Ecke der Tabelle (`Umschalt+F10` oder die Menütaste bei geöffneter Zelle) wirkt auf die Zeile und Spalte der Zelle, in der sich der Cursor befindet:

| Einträge | Wirkung |
|---|---|
| **Zeile oberhalb einfügen**, **Zeile unterhalb einfügen**; **Spalte links einfügen**, **Spalte rechts einfügen** | Fügt eine leere Zeile oder Spalte ein, mit der neuen Zelle sofort zur Eingabe bereit |
| **Zeile nach oben verschieben**, **Zeile nach unten verschieben** | Tauscht die Zeile mit der Nachbarzeile, genau wie `Alt+↑` und `Alt+↓` in einer Zelle |
| **Spalte nach links verschieben**, **Spalte nach rechts verschieben** | Tauscht die Spalte in allen Zeilen mit der Nachbarspalte; die Ausrichtung wandert mit |
| **Zeilen nach dieser Spalte aufsteigend sortieren**, **absteigend** | Sortiert die Zeilen nach den Werten dieser Spalte |
| **Zeile löschen**, **Spalte löschen** | Entfernt die Zeile oder Spalte |
| **Spalte linksbündig ausrichten**, **Spalte zentrieren**, **Spalte rechtsbündig ausrichten** | Ändert die Ausrichtung; erneutes Auswählen der aktuellen Ausrichtung hebt sie auf |
| **Tabelle als Text bearbeiten** | Zeigt das Markdown der Tabelle an, bis der Cursor sie verlässt |

- **Nichts wird umformatiert.** Verschieben und Sortieren übernehmen jede Zeile und jede Zelle genau so, wie sie geschrieben sind, einschließlich der Leerzeichen zur Spaltenausrichtung in der Datei. Jede Aktion ist ein eigener Schritt zum Rückgängigmachen.
- **Die geöffnete Zelle wandert mit** der verschobenen Zeile oder Spalte mit, sodass Sie direkt weiter verschieben oder tippen können. Die Kopfzeile wird weder verschoben noch in die Sortierung einbezogen.
- **Wie beim Sortieren verglichen wird.** Zahlen stehen vor Texten und werden nach ihrem Zahlenwert sortiert: mit Komma oder Punkt als Dezimaltrennzeichen, Tausendertrennzeichen, Vorzeichen, Währung, Prozent oder Einheit (`1,5`, `-3`, `R$ 1.200,00`, `40 %`, `1.5 GB`). Texte folgen der alphabetischen Reihenfolge der VS-Code-Sprache, und Zahlen darin werden numerisch sortiert (`item 2` vor `item 10`). Leere Zellen stehen in beiden Richtungen am Ende, und Zeilen mit gleichem Wert behalten ihre ursprüngliche Reihenfolge.
- **Entscheidend ist der angezeigte Inhalt**, nicht die Markierung: `**10**` zählt als Zahl 10, und ein Link wird nach seinem angezeigten Text sortiert.
- **Eine breite Tabelle scrollt seitwärts.** Kein Wort wird mitten im Wort abgeschnitten, damit die Tabelle passt: Die Spalten werden schmaler, solange Leerzeichen für Zeilenumbrüche vorhanden sind; darüber hinaus scrollt die Tabelle innerhalb ihres eigenen Rahmens seitlich, genau wie auf der exportierten HTML-Seite. Dies gilt auch für in HTML geschriebene Tabellen. Solange eine Zelle geöffnet ist, wird deren Text (etwa eine Linkadresse) an beliebiger Stelle umgebrochen und die Spalten bleiben an Ort und Stelle.

### Front Matter

Front Matter ist der YAML-Block zwischen zwei `---`-Zeilen am Dateianfang:

```markdown
---
title: Installationsanleitung
draft: false
tags: [anleitung, installation]
description: >
  Ein längerer Text
  über mehrere Zeilen.
author:
  name: Ana
aliases:
  - Installation
  - Wie man installiert
---
```

Der Editor zeigt ihn als Eigenschaftstabelle mit dem Namen links und dem Wert rechts:

| In der Datei | In der Tabelle | Bearbeitung |
|---|---|---|
| `title: Installationsanleitung` | Der Wert | Wert anklicken und tippen |
| `draft: true` oder `false` | Ein Kontrollkästchen | Kästchen anklicken oder `Leertaste` bei Fokus |
| `tags: [anleitung, installation]` | Ein Schlagwort pro Eintrag | Klicken und Einträge kommagetrennt eingeben |
| `description: >` oder `\|` mit Text in den Folgezeilen | Der Text | Klicken und tippen; `Enter` fügt einen Zeilenumbruch ein |
| `author:` mit Eigenschaften in den Folgezeilen | Die Eigenschaften, eingerückt unter dem Namen | Jede wie oben |
| `aliases:` mit einem Eintrag pro Zeile (`- eintrag`) | Die Einträge, eingerückt unter dem Namen | Jeder Eintrag als einzelner Wert |
| Referenzen (`&a`, `*a`), Typen (`!!str`), `{a: 1}`, Listen von Gruppen, mehrzeilige Listen in eckigen Klammern | Das YAML wie geschrieben | Ein Klick öffnet das Front Matter an dieser Stelle als Text |

- Ein Klick auf einen Namen benennt ihn um. Ein leerer Name oder ein Name, der in derselben Gruppe bereits vorkommt, wird nicht übernommen: der vorherige Name bleibt bestehen.
- `Tab` und `Umschalt+Tab` wechseln zwischen den Feldern; `Enter` sowie Pfeil nach oben und unten bewegen sich durch die Spalte; `Esc` verwirft die Eingabe und kehrt in den Text zurück. In mehrzeiligen Textfeldern gelten `Enter` und die Pfeiltasten für den Text. Solange ein Feld geöffnet ist, wird nichts in das Dokument geschrieben: erst beim Verlassen des Fokus wird gespeichert.
- Das Menü `⋯` neben der Tabelle (`Umschalt+F10` oder Menütaste bei Fokus in einem Feld) fügt eine Eigenschaft unterhalb der fokussierten Eigenschaft ein oder löscht die Eigenschaft samt allem darunter. In einer einzeiligen Liste fügt es Einträge ein oder löscht sie. **Front Matter als Text bearbeiten** zeigt das YAML an, bis der Cursor es verlässt.
- **Front Matter einfügen** (im Menü `…` der Editorleiste und in der Befehlspalette) erstellt den Block in einem Dokument ohne Front Matter mit einer ersten Eigenschaft, deren Name bereits zum Überschreiben markiert ist. Hat das Dokument bereits Front Matter, springt der Fokus ins erste Feld.
- Pfeil nach oben in der Zeile direkt unter dem Front Matter springt in das letzte Feld. `Rücktaste` in dieser Zeile markiert das Front Matter; erneutes Drücken löscht es.
- Im Lesemodus wird die Tabelle ohne Bearbeitungsmöglichkeit angezeigt.

Das YAML wird nicht umgeschrieben: Nur die Zeichen des geänderten Feldes werden angepasst. Kommentare, Anführungszeichen, Reihenfolge und Einrückung bleiben exakt so erhalten, wie sie in der Datei stehen.

Weitere wichtige Hinweise:

- Was Sie in einen Wert eingeben, wird ohne Anführungszeichen geschrieben, solange YAML es beim erneuten Lesen wieder als denselben Text interpretiert, und in Anführungszeichen, wenn diese nötig sind (`a: b` oder ein Wert, der mit `#` oder `[` beginnt). Ein Wert, der bereits in Anführungszeichen stand, bleibt in Anführungszeichen. Daher werden `true`, `12` oder `2024-01-01`, wenn sie ohne Anführungszeichen eingegeben werden, von YAML-Parsern als Wahrheitswert, Zahl bzw. Datum gelesen.
- Kommentare (`# …`) bleiben erhalten, erscheinen aber nicht in der Tabelle. Ein Front Matter, das nur Kommentare enthält, wird als Text angezeigt, damit nichts verborgen bleibt.
- Nur `true` und `false` (kleingeschrieben, mit großem Anfangsbuchstaben oder in Großbuchstaben) werden als Kontrollkästchen dargestellt. `yes`, `no`, `on` und `off` erscheinen als Text.
- Ein Front Matter mit ungültigem YAML oder ohne Schlüssel-Wert-Struktur (eine Liste oder ein einzelner Wert auf oberster Ebene, ein Schlüssel als Liste oder Referenz, mehr als ein YAML-Dokument) wird als Text angezeigt, damit es direkt dort korrigiert werden kann.
- Front Matter liegt nur vor, wenn die erste Zeile der Datei exakt `---` lautet und eine weitere Zeile `---` sie schließt. Solange die schließende Zeile fehlt, wird alles nach der ersten Zeile als YAML gelesen und als Text angezeigt.
- Solange die Tabelle gerendert ist, befindet sich der Textcursor darunter. Um direkt im YAML zu arbeiten, verwenden Sie **Front Matter als Text bearbeiten** oder den Text-Editor.

### Hervorhebungen

Ein Blockzitat, dessen erste Zeile ausschließlich aus einer dieser Markierungen besteht, ist eine Hervorhebung im GitHub-Stil:

```markdown
> [!NOTE]
> Eine Information, die man auch beim Überfliegen kennen sollte.

> [!WARNING]
> Etwas, das sofortige Aufmerksamkeit erfordert.
```

Der Editor zeigt anstelle der Markierung einen Titel an und färbt den Titel sowie den Zitatbalken in der Farbe des jeweiligen Typs:

| Markierung | Titel | Farbe |
|---|---|---|
| `[!NOTE]` | Hinweis | Blau |
| `[!TIP]` | Tipp | Grün |
| `[!IMPORTANT]` | Wichtig | Lila |
| `[!WARNING]` | Warnung | Gelb |
| `[!CAUTION]` | Vorsicht | Rot |

- Die Markierung kann groß- oder kleingeschrieben sein und muss allein in der ersten Zeile des Blockzitats stehen. Steht ein anderes Wort in den eckigen Klammern oder weiterer Text in derselben Zeile, handelt es sich um ein gewöhnliches Blockzitat.
- Der Titel erscheint in der Sprache von VS Code; in der Datei verbleibt die Markierung. Steht der Cursor in der ersten Zeile, wird die Markierung so angezeigt, wie sie geschrieben ist, sodass sie geändert oder gelöscht werden kann.
- Die Farben stammen aus den Diagrammfarben des VS-Code-Designs (`charts.blue`, `charts.green`, `charts.purple`, `charts.yellow` und `charts.red`) und passen sich somit hellen, dunklen und Kontrast-Designs an. Es gibt kein Symbol: Titel und Farbe unterscheiden die Typen.
- Eine Hervorhebung innerhalb einer Liste oder eines anderen Blockzitats wird auf dieselbe Weise dargestellt. Laut GitHub-Dokumentation dürfen Hervorhebungen dort nicht innerhalb anderer Elemente stehen.
- Um eine Hervorhebung einzufügen, tippen Sie `/` am Zeilenanfang und wählen den Typ aus (siehe [Vorschläge beim Tippen](#vorschläge-beim-tippen)), oder legen Sie ein Blockzitat an und tippen die Markierung in die erste Zeile. In der Befehlspalette gibt es dafür keinen eigenen Befehl.

### Fußnoten

```markdown
Die Frist beträgt dreißig Tage[^frist], gerechnet ab Lieferung[^1].

[^1]: Kalendertage.

[^frist]: Gemäß Klausel 4,
die die Fristen regelt.

    Ein zweiter Absatz derselben Fußnote, um vier Leerzeichen eingerückt.
```

- `[^bezeichnung]` im Text erscheint als hochgestellte Fußnotennummer. Die Fußnote beginnt mit `[^bezeichnung]:` an beliebiger Stelle im Dokument. Während der Bearbeitung erscheint sie dort, wo sie geschrieben wurde, mit der Nummer davor.
- **Im Lesemodus werden die Fußnoten am Dokumentende gesammelt**, unterhalb einer Trennlinie und in numerischer Reihenfolge — jeweils mit allem, was dazugehört (Absätze, Listen, Code) — und erscheinen nicht mehr an der Stelle im Text, an der sie stehen. Genau so zeigt sie eine Webseite, und so landen sie in der [exportierten HTML-Seite](#als-html-exportieren), im [PDF](#als-pdf-exportieren) und beim [Kopieren als formatierter Text](#als-formatierten-text-kopieren). Beim Zurückwechseln in den Bearbeitungsmodus steht jede Fußnote wieder dort, wo sie geschrieben wurde und bearbeitet wird.
- Die Fußnote umfasst auch nachfolgende Blöcke, die um vier Leerzeichen (oder einen Tabulator) eingerückt sind, wie bei GitHub: weitere Absätze, Listen, Codeblöcke. Nach einer Leerzeile gehört die erste Zeile ohne diese Einrückung nicht mehr zur Fußnote. Die Bezeichnung kann allein in einer Zeile stehen, mit dem Text eingerückt darunter. Innerhalb einer Fußnote lässt sich keine weitere beginnen: Dort ist `[^andere]:` normaler Text.
- Die Nummerierung folgt der Reihenfolge, in der der Text erstmals auf die Fußnoten verweist (wie bei GitHub), nicht der Reihenfolge ihrer Definitionen oder ihren Bezeichnungen: Im Beispiel ist `[^frist]` die Fußnote 1 und `[^1]` die Fußnote 2. Ein neuer Verweis vor bestehenden Verweisen nummeriert die übrigen neu.
- `Strg/Cmd+Klick` auf die Nummer springt zur Fußnote. Ein Klick auf die Nummer vor der Fußnote springt zurück zur ersten Textstelle, die auf sie verweist. Im Lesemodus genügt ein einfacher Klick, der zur Fußnote am Dokumentende führt. Die Zielzeile wird kurz hervorgehoben (oder die Zelle, falls sich der Verweis in einer Tabelle befindet, bzw. die Fußnote am Dokumentende), und der Cursor bleibt, wo er war.
- **Gehe zu Fußnote** (`F12` oder über die Befehlspalette) bewirkt dasselbe per Tastatur und nimmt den Cursor mit: Steht der Cursor auf einem Verweis, springt er zum Anfang des Fußnotentexts; steht er in einer beliebigen Zeile der Fußnote, kehrt er zum ursprünglichen Verweis zurück — oder, falls er von keinem kam, zum ersten Verweis im Text. Gibt es kein Ziel (ein Verweis ohne Fußnote, eine unreferenzierte Fußnote, Cursor außerhalb einer Fußnote), erläutert ein Hinweis oben im Editor den Grund.
- Fahren mit der Maus über die Nummer zeigt den Anfang der Fußnote.
- Steht der Cursor direkt an der Nummer, wird der Verweis (bzw. die Bezeichnung der Fußnote) so angezeigt, wie er geschrieben ist.
- Eine Fußnote, auf die im Text nicht verwiesen wird, behält ihre geschriebene Bezeichnung ohne Nummer und bleibt auch im Lesemodus an Ort und Stelle. Ein Verweis auf eine nicht vorhandene Fußnote bleibt normaler Text.
- Bezeichnungen enthalten weder Leerzeichen noch eckige Klammern, und Groß-/Kleinschreibung spielt keine Rolle: `[^Frist]` und `[^frist]` sind dieselbe Fußnote. Gibt es zwei Fußnoten mit derselben Bezeichnung, gilt die erste; die zweite bleibt auch im Lesemodus unverändert stehen.
- Ein Verweis in einer Tabellenzelle wird ebenfalls als Nummer dargestellt und springt zur Fußnote. Eine Fußnote darf in einem Blockzitat oder einem Listenelement stehen, auch in verschachtelten Listen mit vier oder mehr Leerzeichen Einrückung.
- `[^text](adresse)` und `[^text][ref]` bleiben weiterhin Links.
- Nach `[^` zeigt eine Liste die vorhandenen Fußnoten des Dokuments an und bietet an, eine neue zu beginnen; `/` am Zeilenanfang bietet ebenfalls **Fußnote** an (siehe [Vorschläge beim Tippen](#vorschläge-beim-tippen)).

### Diagramme

Ein als `mermaid` oder `plantuml` (bzw. `puml`) markierter Codeblock wird direkt an Ort und Stelle gezeichnet:

````markdown
```plantuml
@startuml
Alice -> Bob: hallo
@enduml
```
````

Der Befehl **Diagramm einfügen…** bietet fertige Vorlagen für beide Sprachen (Flussdiagramm, Sequenzdiagramm, Klassendiagramm, Zustandsdiagramm, Anwendungsfalldiagramm, Gantt-Diagramm, Mindmap und weitere). Enthält der Code einen Fehler, erscheint anstelle der Grafik die Fehlermeldung der jeweiligen Engine — bei PlantUML mit Zeilennummer.

Beide Engines sind in der Erweiterung enthalten. PlantUML ist die offizielle, nach JavaScript kompilierte Engine: Es werden weder Java noch Graphviz noch ein Server benötigt, und keine Diagrammdaten verlassen Ihren Computer.

Fahren Sie mit dem Mauszeiger über ein gezeichnetes Diagramm, erscheinen in dessen Ecke zwei Schaltflächen. Dieselben zwei Befehle finden sich im Kontextmenü auf dem Diagramm und in der Befehlspalette für das Diagramm, in dessen Code der Cursor steht. Sie funktionieren auch im Lesemodus und verändern das Dokument nicht.

- **Diagramm vergrößern** legt die Grafik über den gesamten Editor, zunächst so groß, dass sie ins Fenster passt. Die Schaltflächen oben oder die Tasten `+` und `-` vergrößern und verkleinern; `0` setzt auf Fenstergröße zurück; `Strg/Cmd` mit dem Mausrad oder eine Ziehgeste auf dem Trackpad zoomt um den Mauszeiger herum. Ziehen der Grafik, Mausrad oder Pfeiltasten verschieben die Ansicht. `Tab` wechselt zwischen den Schaltflächen, und `Esc` oder die Schaltfläche **Schließen** kehrt zum Editor zurück.
- **Diagramm als Bild speichern…** fragt nach dem Speicherort und schreibt ein PNG oder, falls der Dateiname auf `.svg` endet, ein SVG. Vorgeschlagen wird der Dokumentname mit der Nummer des Diagramms (`notizen-diagramm-2.png`). Das Bild zeigt das Diagramm in hellen Farben mit Standardsystemschriften: Das PNG hat einen weißen Hintergrund und die doppelte Größe der Darstellung, damit es in Folien oder Dokumenten scharf bleibt; das SVG lässt sich in jedem SVG-fähigen Programm verlustfrei öffnen und skalieren.

### Formeln

Formeln werden in LaTeX zwischen Dollarzeichen geschrieben und mit KaTeX dargestellt:

````markdown
Die Fläche des Kreises ist $\pi r^2$, und $$e^{i\pi} + 1 = 0$$ steht in einer eigenen Zeile.

$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$

```math
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
```
````

- `$…$` wird im Fließtext gezeichnet. `$$…$$` im Fließtext wird auf einer eigenen Zeile zentriert dargestellt.
- Auf eigenen Zeilen beginnt die Formel in der Zeile mit `$$` und endet in der Zeile, die mit `$$` schließt; sie kann auch in eine einzelne Zeile passen (`$$E = mc^2$$`). Ein als `math` markierter Codeblock wird genauso gezeichnet.
- Steht der Cursor in einer Fließtextformel, erscheint sie so, wie sie geschrieben ist, mit der gerenderten Vorschau direkt dahinter. Ein Klick auf eine eigenständige Blockformel öffnet deren Quelltext, mit der während des Tippens aktualisierten Darstellung direkt darunter. Im Lesemodus sind Formeln immer gerendert.
- Geldbeträge werden nicht zu Formeln: In `kostet $5, nicht $10` ändert sich nichts. Die Dollarzeichen-Regeln entsprechen der VS-Code-Markdown-Vorschau: Das öffnende `$` steht nicht unmittelbar nach einem Buchstaben, einer Zahl, `\` oder einem weiteren `$`; das schließende `$` steht nicht unmittelbar vor einem Buchstaben oder einer Zahl; und `\$` ist immer ein normales Dollarzeichen.
- Auch in Tabellenzellen sowie innerhalb von Listen, Blockzitaten und Hervorhebungen.
- Eine Formel, die KaTeX nicht verarbeiten kann, erscheint im Quelltext in der Fehlerfarbe des Designs, mit der Fehlermeldung beim Überfahren mit der Maus. Ein unbekannter Befehl erscheint in dieser Farbe, während der Rest der Formel gezeichnet wird.
- **Formel einfügen** (im Menü `…` der Editorleiste und in der Befehlspalette) fügt unterhalb der Cursorzeile die beiden `$$`-Zeilen ein und platziert den Cursor dazwischen. `/` am Zeilenanfang bietet ebenfalls **Formel** an, und ein bei markiertem Text getipptes `$` umschließt die Auswahl. Ist `markdown.math.enabled` deaktiviert, wird der Befehl nicht angeboten — weder im Menü `…` noch im Kontextmenü, in der Befehlspalette oder in der `/`-Liste.

Die Erweiterung übernimmt die beiden Formeleinstellungen von VS Code: `markdown.math.enabled` (deaktiviert bleiben Dollarzeichen normaler Text und ein `math`-Block ein gewöhnlicher Codeblock) sowie `markdown.math.macros` für Makros, die in allen Formeln gelten:

```json
"markdown.math.macros": { "\\RR": "\\mathbb{R}" }
```

KaTeX wird samt Stylesheet und Schriftarten mit der Erweiterung ausgeliefert und erst geladen, wenn das Dokument eine Formel enthält. Es wird nichts aus dem Internet nachgeladen.

### Links zwischen Dokumenten

Links sind Standard-Markdown mit relativem Pfad vom aktuellen Dokument aus:

```markdown
Siehe [Installation](anleitung/installation.md#voraussetzungen), den [Abschnitt unten](#details)
und [Zeile 12 des Skripts](scripts/build.sh#L12).
```

- Ein Link auf eine andere Markdown-Datei öffnet diese Datei im visuellen Editor. Mit `#abschnitt` springt der Editor direkt zu diesem Abschnitt; existiert er nicht, weist eine Meldung darauf hin.
- `#abschnitt` allein springt zu einem Abschnitt im aktuellen Dokument.
- Die Abschnitts-ID ist die Überschrift in Kleinbuchstaben, mit Bindestrichen statt Leerzeichen und ohne Satzzeichen, wie bei GitHub: `## Verwendung` wird zu `#verwendung`. Doppelte Überschriften erhalten `-1`, `-2`…
- Ein Link auf einen anderen Dateityp öffnet diesen im regulären VS-Code-Editor; `#L12` öffnet bei Zeile 12.
- Referenzlinks (`[text][ref]`, `[text][]` und `[ref]`, mit `[ref]: adresse` an anderer Stelle im Dokument) werden wie normale Links dargestellt und geöffnet. Dasselbe gilt für Referenzbilder. Die Definition wird gemäß Markdown-Spezifikation erkannt: Sie beginnt einen Absatz (nach einer Leerzeile, einer Überschrift oder einer anderen Definition) und enthält nur die Adresse sowie optional einen Titel in Anführungszeichen. Eine Zeile wie `[Hinweis]: Das ist wichtig` bleibt Text, und `[Hinweis]` wird kein Link.

**Link zu einem Dokument einfügen…** (im Menü `…` der Editorleiste und in der Befehlspalette) listet die Markdown-Dokumente des Projekts und anschließend die Abschnitte des ausgewählten Dokuments auf. Markierter Text wird zum Linktext; ohne Auswahl zeigt der Link den Titel des Dokuments oder Abschnitts. Das Dokument muss gespeichert sein, da der Pfad von ihm aus berechnet wird.

Im Bearbeitungsmodus öffnet ein Link per `Strg/Cmd+Klick`; im Lesemodus genügt ein Klick.

### Vorschläge beim Tippen

Während Sie tippen, bietet der Editor an der jeweiligen Stelle passende Einträge in einer Liste unter dem Cursor an, wie es der Text-Editor von VS Code tut. `↑` und `↓` navigieren durch die Liste, `Tab` oder `Enter` übernehmen die Auswahl, und `Esc` schließt sie. Weiteres Tippen filtert die Liste auf passende Einträge.

**In einer Link- oder Bildadresse**, nach `](`:

```markdown
Siehe [Installation](an
```

- Die Liste zeigt den Inhalt des Dokumentordners: zuerst Ordner, dann Markdown-Dokumente (bei Bildern: Bilddateien) und schließlich übrige Dateien.
- Das Auswählen eines Ordners schreibt dessen Namen mit `/` und zeigt dessen Inhalt an. `../` geht eine Ebene höher, und eine Adresse beginnend mit `/` startet im Projektordner.
- Nach `#` listet die Anzeige die Abschnitte der davor angegebenen Datei mit ihrem Titel auf. `#` allein zeigt die Abschnitte des aktuellen Dokuments.
- Dateinamen werden wie im Text-Editor URL-konform codiert: Leerzeichen werden zu `%20`, und auch Klammern, `#`, `?` und `%` werden maskiert; Umlaute und Akzente bleiben erhalten. In einer Adresse zwischen `<` und `>` (`[Anleitung](<meine anleitung.md>)`) bleiben Leerzeichen und Klammern unverändert.
- Dasselbe gilt für die Adresse einer Linkdefinition (`[ref]: `).
- Namen, die mit einem Punkt beginnen, sowie der Ordner `node_modules` werden ausgeblendet; pro Ordner werden bis zu 500 Einträge angezeigt. Bei einer Webadresse gibt es keine Vorschläge.

**Nach `[^`** zeigt die Liste die Fußnoten des Dokuments samt Textanfang an und als letzten Eintrag eine neue Fußnote: mit der getippten Bezeichnung, sofern sie noch nicht existiert, oder mit der ersten freien Nummer. Die Wahl einer bestehenden Fußnote fügt den Verweis ein. Die Wahl der neuen Fußnote fügt den Verweis ein und legt am Dokumentende die Fußnote (`[^2]: `) an, mit dem Cursor direkt darin zur Eingabe.

**Nach `][`** in einem Referenzlink oder Referenzbild (`[text][` und `![text][`) listet der Editor die im Dokument definierten Bezeichnungen (`[bezeichnung]: adresse`) samt Adresse auf. Groß-/Kleinschreibung wird ignoriert, und Bezeichnungen, die mit der Eingabe beginnen, stehen vor denen, die sie nur enthalten. Die Auswahl schreibt die Bezeichnung und schließt die eckige Klammer.

**Nach dem öffnenden Begrenzer eines Codeblocks** (` ``` ` oder `~~~`) zeigt die Liste die Sprachen, die mit Ihrer Eingabe beginnen: ganz vorn die vom Editor gerenderten (`mermaid`, `plantuml` und bei aktivierten Formeln `math`), gefolgt von den übrigen hervorgehobenen Sprachen in alphabetischer Reihenfolge.

- Die Liste erscheint ab dem ersten Buchstaben und verschwindet, sobald die Eingabe bereits ein bekannter Name ist (`js`, `py`, `python`), damit `Enter` eine neue Zeile beginnt. `Strg+Leertaste` öffnet die Liste jederzeit, auch direkt nach dem Begrenzer, um alle Sprachen zu sehen.
- Vorgeschlagen wird jeweils der gängigste Sprachname (`cpp` für C++, `csharp` für C#), sofern Sie nicht gezielt einen anderen tippen: `ba` schlägt `bash` vor, `she` schlägt `shell` vor.
- Neben den vollständigen Sprachnamen erkennt der Editor gängige Kurzformen (`py`, `rs`, `kt`, `md`, `golang`, `docker`, `ps1`, `patch` usw.) und hebt den Codeblock entsprechend farbig hervor. Ein mit `text` oder `plaintext` markierter Block bleibt ungefärbt.

**Nach `/` am Zeilenanfang** zeigt die Liste, was an dieser Stelle eingefügt werden kann, und schreibt das zugehörige Markdown:

| Eintrag | Wirkung |
|---|---|
| **Überschrift 1**, **Überschrift 2**, **Überschrift 3** | Macht die Zeile zu einer Überschrift |
| **Aufzählungsliste**, **Nummerierte Liste**, **Aufgabenliste** | Beginnt eine Liste |
| **Blockzitat** | Beginnt ein Blockzitat |
| **Codeblock** | Schreibt beide Begrenzerzeilen und lässt den Cursor nach dem ersten Begrenzer für die Sprache |
| **Tabelle** | Fügt eine Tabelle mit der ersten Zelle im Bearbeitungsmodus ein |
| **Diagramm…** | Zeigt die Diagrammvorlagen und fügt die gewählte ein |
| **Formel** | Schreibt die beiden `$$`-Zeilen und setzt den Cursor dazwischen (nur bei aktivem `markdown.math.enabled`) |
| **Hervorhebung: Hinweis**, **Tipp**, **Wichtig**, **Warnung**, **Vorsicht** | Schreibt die Markierung der Hervorhebung und setzt den Cursor in die Textzeile |
| **Fußnote** | Schreibt den Verweis mit der ersten freien Nummer und beginnt die Fußnote am Dokumentende |
| **Link zu einem Dokument…** | Zeigt Projektdokumente und Abschnitte des gewählten Dokuments und schreibt den Link |
| **Horizontale Linie** | Schreibt die Trennlinie und setzt den Cursor darunter |
| **Inhaltsverzeichnis** | Schreibt das [Inhaltsverzeichnis](#inhaltsverzeichnis) der Überschriften nach dem Cursor |
| **Front Matter** | Erstellt das Front Matter am Dokumentanfang oder springt zum vorhandenen |

- Tippen Sie nach dem Schrägstrich, um einen Eintrag zu finden: `/tab`, `/hinweis`, `/h2`. Es passt jeder Wortanfang im Namen, sowohl in der VS-Code-Sprache als auch auf Englisch, mit oder ohne Umlaute bzw. Akzente. Die Formel reagiert zusätzlich auf `/math` und `/latex`.
- Beim Übernehmen verschwinden der Schrägstrich und der dahinter getippte Text. `Esc` schließt die Liste und lässt den Schrägstrich stehen.
- Die Liste erscheint nur, wenn `/` das erste Zeichen der Zeile ist und der Cursor direkt dahinter steht. Davor dürfen nur Einrückung sowie Zitat- oder Listenmarkierungen der aktuellen Zeile stehen (`> /`, `- /`, `1. /`). An jeder anderen Stelle ist `/` ein gewöhnlicher Schrägstrich.
- Innerhalb eines Blockzitats oder Listenelements zeigt die Liste nur, was dort zulässig ist, und fügt das Gewählte nach den Markierungen ein:
  - In einem Blockzitat (`> /`): alles außer Inhaltsverzeichnis und Front Matter. Weitere Zeilen des eingefügten Blocks erhalten ebenfalls das `>`. Eine Hervorhebung wird nur in der ersten Zeile des Blockzitats angeboten, da ihre Markierung nur dort gilt.
  - Nach der Markierung eines Listeneintrags (`- /`, `1. /`): alles, was in derselben Zeile beginnen darf — Blockzitat, Codeblock, Hervorhebung, Fußnote und Link zu einem Dokument.
  - Nach dem Kontrollkästchen einer Aufgabe (`- [ ] /`): was in den Fließtext gehört — Fußnote und Link zu einem Dokument.
- Tabellen, Diagramme und Formeln ersetzen ihre jeweiligen Zeilen durch eine grafische Darstellung und benötigen daher eigene Zeilen. Um eines davon in einem Listenelement zu platzieren, rufen Sie die Liste in einer eingerückten Zeile des Listenelements auf: Nach `Enter` am Ende eines Eintrags ersetzt `Rücktaste` die neue Listenmarkierung durch die passende Einrückung. Der Block wird dort auf jeder Zeile gleich eingerückt geschrieben.
- `ayvumd.slashCommands` deaktiviert diese Liste.

`Strg+Leertaste` (unter macOS auch `Wahltaste+Esc`) öffnet die Vorschlagsliste manuell, wenn sie geschlossen ist. In einer leeren Zeile zeigt sie ohne Schrägstrich an, was dort eingefügt werden kann, und weiteres Tippen filtert die Liste. Dies funktioniert auch bei deaktiviertem `ayvumd.slashCommands`.

Keine Vorschläge erscheinen in Code, HTML und Front Matter, in Tabellenzellen, im Lesemodus und in schreibgeschützten Dokumenten. Die Liste folgt drei Einstellungen von VS Code: `editor.suggestOnTriggerCharacters` (deaktiviert erscheint die Liste nur mit `Strg+Leertaste`), `editor.acceptSuggestionOnEnter` (bei `off` wählt nur `Tab` aus, und `Enter` bricht die Zeile um) sowie `markdown.suggest.paths.enabled` (deaktiviert werden Dateien und Abschnitte nicht vorgeschlagen).

### Ziehen und Ablegen

Lassen Sie das gezogene Element an der Stelle im Text fallen, an der das Ergebnis erscheinen soll:

| Was gezogen wird | Was ins Dokument eingefügt wird |
|---|---|
| Bild aus dem Projekt | Das Bild in Dokumentbreite: `![name](pfad)` |
| Video aus dem Projekt | Ein Player in eigener Zeile: `<video src="pfad" controls title="name"></video>` |
| Anderes Markdown-Dokument | Ein Link mit dem Dokumenttitel: `[Titel](pfad)` |
| Andere Datei oder Ordner | Ein Link mit dem Namen: `[name.erw](pfad)` |
| Link von einer Webseite | Ein Link mit dem dort angezeigten Text: `[Titel](https://…)` |
| Webadresse ohne Titel | Die Adresse als Link: `<https://…>` |
| Adresse eines Bildes im Web | Das Bild: `![name](https://…)`, das nur angezeigt wird, wenn externe Bilder aktiviert sind |

- **Aus dem VS-Code-Explorer halten Sie beim Ablegen `Umschalt` gedrückt.** Ohne `Umschalt` öffnet VS Code die gezogene Datei wie gewohnt.
- Verweist die Webadresse auf einen Seitenabschnitt, erscheint dieser im Linktext: `[Titel (#abschnitt)](https://…#abschnitt)`.
- Der Titel eines Weblinks stammt aus den Daten, die der Browser beim Ziehen mitliefert. Die Erweiterung greift nicht auf die Webseite zu: Aus der Adresszeile gezogen kommt eine Adresse ohne Titel an und wird als reine Adresse eingefügt.
- Es wird nichts ins Projekt kopiert. Eine Datei außerhalb des Projekts (aus dem Finder oder Dateimanager) wird nicht angenommen; ein Hinweis erklärt das Vorgehen: Kopieren Sie die Datei zuerst ins Projekt und ziehen Sie sie dann aus dem Explorer.
- Im Lesemodus und in schreibgeschützten Dokumenten wird nichts abgelegt.

### Einfügen

Der Inhalt der Zwischenablage bestimmt das Verhalten beim Einfügen:

| Was kopiert wurde | Was ins Dokument eingefügt wird |
|---|---|
| Ein Bild: Screenshot, Bild aus einer Anwendung, Bilddatei aus dem Dateimanager | Die Datei wird gespeichert und das Bild eingefügt: `![image](image.png)` |
| Eine Videodatei | Die Datei wird gespeichert und ein Player in eigener Zeile eingefügt |
| Eine Audiodatei | Die Datei wird gespeichert und ein Link eingefügt: `[sprache.mp3](sprache.mp3)` |
| Eine Webadresse bei markiertem Text | Die Markierung wird zum Link: `[auswahl](https://…)` |
| Eine Webadresse ohne Markierung | Die Adresse als Text |
| Formatierter Text aus einer Webseite, einem Textverarbeitungsprogramm oder einer Tabelle | Markdown: Überschriften, Fett, Kursiv, Durchgestrichen, Code, Links, Listen, Blockzitate und Tabellen |
| Alles andere | Der Text wie gewohnt |

Speicherort und Dateiname der gespeicherten Datei richten sich nach den Markdown-Einstellungen von VS Code selbst, sodass das Einfügen hier die Datei genau dort ablegt, wo es auch der Text-Editor täte:

- Ohne besondere Einstellung landet die Datei neben dem Dokument mit ihrem ursprünglichen Namen (`image.png` bei einem Screenshot). Existiert bereits eine Datei mit diesem Namen, erhält die neue eine Nummer: `image-1.png`.
- `markdown.copyFiles.destination` legt den Zielordner nach dem Dateinamenmuster fest, zum Beispiel einen Bilderordner pro Dokument:

  ```json
  "markdown.copyFiles.destination": {
    "**/*.md": "bilder/${documentBaseName}/"
  }
  ```

- `markdown.copyFiles.overwriteBehavior` auf `overwrite` ersetzt eine gleichnamige Datei, statt die neue zu nummerieren.
- `markdown.editor.filePaste.enabled` auf `never` deaktiviert das Einfügen von Dateien, und `markdown.editor.filePaste.copyIntoWorkspace` auf `never` verhindert, dass sie ins Projekt kopiert werden.
- `markdown.editor.pasteUrlAsFormattedLink.enabled` bestimmt, wann eine Adresse zum Link wird: nur über einer Auswahl (Standard), wann immer möglich, immer oder nie.

Weitere wichtige Hinweise:

- Es werden ausschließlich Bilder, Videos und Audiodateien gespeichert — bis zu 20 Dateien und 64 MB pro Einfügevorgang — und immer mit einer Bild-, Video- oder Audio-Dateiendung: Eine Datei, die sich als Bild ausgibt und `build.sh` heißt, wird als `build.sh.png` gespeichert. Alles andere wird mit einem Hinweis abgelehnt.
- Das Dokument muss gespeichert sein: Ohne das gibt es keinen Ordner neben ihm.
- Innerhalb eines Codeblocks, von HTML, eines Links, eines Fußnotenverweises oder des Front Matters wird Eingefügtes als reiner Text übernommen. Dasselbe gilt für Text, der aus einem VS-Code-Editor kopiert wurde, da es sich um Code handelt.
- **Als unformatierten Text einfügen** (Befehlspalette und Menü `…` der Editorleiste) fügt nur den reinen Text ein. Um formatierten Text nie umzuwandeln, deaktivieren Sie `ayvumd.pasteAsMarkdown`.
- Rückgängigmachen entfernt den eingefügten Text aus dem Dokument, die gespeicherte Datei bleibt jedoch im Ordner erhalten.
- Im Lesemodus und in schreibgeschützten Dokumenten wird nichts eingefügt.

### Als formatierten Text kopieren

**Als formatierten Text kopieren** (in der Befehlspalette, im Menü `…` der Editorleiste und im Kontextmenü) legt die Auswahl — oder ohne Auswahl das gesamte Dokument ohne Front Matter — in die Zwischenablage. In eine E-Mail, ein Textdokument oder einen Chat eingefügt, erscheint der Text mit Überschriften, Listen, Tabellen, Fettschrift und Links statt der Markdown-Markierungen. Funktioniert auch im Lesemodus.

- **Was übernommen wird.** Überschriften, Absätze, Hervorhebungen, Code, Listen (Aufgabenlisten mit ☐ und ☑), Blockzitate, Hervorhebungen mit Titel, Tabellen mit Ausrichtung, horizontale Linien, Codeblöcke, nummerierte Fußnoten (gesammelt am Ende unterhalb einer Linie in numerischer Reihenfolge) sowie das HTML aus der [Liste](#html) einschließlich in HTML geschriebener Tabellen und Listen. Ein Referenzlink (`[text][bezeichnung]`) nimmt die im Dokument definierte Adresse mit, auch wenn die Definition außerhalb der Auswahl liegt.
- **Was nur im Projekt Sinn ergibt, wird Text.** Ein Link zu einer anderen Datei oder einem Dokumentabschnitt behält nur seinen Linktext, und ein Projektbild nur seine Beschreibung (oder den Dateinamen). Weblinks und Webbilder (`http`, `https` und `mailto`) bleiben Links und Bilder.
- **Nichts wird gerendert.** Eine Formel bleibt so, wie sie geschrieben ist (`$x^2$`), ein Diagramm als sein Code und ein Video als sein HTML-Element.
- **Als unformatierter Text** wird das Markdown selbst mitgegeben, das Programme ohne Formatierung übernehmen. Fügt man es wieder in diesen Editor ein, wird dieses Markdown verwendet und nicht der formatierte Text erneut konvertiert.
- **Mehrfachauswahlen** werden nacheinander in Dokumentreihenfolge kopiert.
- **Kein werkseitiges Tastenkürzel.** `Strg/Cmd+C` kopiert weiterhin das Markdown der Auswahl. Um diesem Befehl ein Kürzel zuzuweisen, nutzen Sie die **Tastenkombinationen** von VS Code (`ayvumd.copyAsFormattedText`).
- **Über das Menü `…` oder die Befehlspalette** erfolgt das Kopieren einen Augenblick später, sobald der Editor wieder den Fokus erhält; der Befehl setzt den Fokus dorthin zurück. Lehnt die Zwischenablage den Vorgang ab, erscheint oben im Editor eine Meldung.

### Als HTML exportieren

**Als HTML exportieren…** (in der Befehlspalette und im Menü `…` der Editorleiste) speichert das Dokument als eigenständige Einzelseite, die direkt im Browser geöffnet werden kann: Der formatierte Text, das Stylesheet, die Projektbilder, die Diagramme und die Formeln sind in der Datei enthalten. Der Befehl fragt nach dem Speicherort (standardmäßig neben dem Dokument mit demselben Namen und `.html`) und bietet nach dem Speichern an, die Seite im Browser zu öffnen. Das Dokument wird nicht verändert, und der Befehl funktioniert auch im Lesemodus.

- **Was die Seite enthält.** Alles, was beim [Kopieren als formatierter Text](#als-formatierten-text-kopieren) übernommen wird, plus Dinge, die nur eine Webseite bieten kann: Überschriften mit Anker, Links zu Dokumentabschnitten und benachbarten Dateien, Aufgaben als angehakte Kästchen, Hervorhebungen in der Farbe ihres Typs, am Seitenende gesammelte Fußnoten mit Hin- und Rücklink, auf- und zuklappbare Abschnitte (`<details>`) sowie Videos mit Player.
- **Bilder.** Projektbilder werden bis zu einer Größe von je 8 MB und insgesamt 48 MB in die Seite eingebettet. Größere Bilder behalten den im Dokument angegebenen Pfad, der gültig bleibt, solange die HTML-Datei neben dem Dokument liegt. Webbilder behalten ihre URL: Der Browser lädt sie beim Öffnen der Seite.
- **Diagramme und Formeln.** Jedes Diagramm wird in hellen Farben als SVG-Grafik eingebettet, wobei Beschriftungen echter Text innerhalb der Grafik bleiben. Jede Formel wird wie im Editor gerendert, und die Seite bindet Stylesheet und Schriftarten von KaTeX direkt ein (etwa 0,4 MB zusätzlich, nur wenn mindestens eine Formel gezeichnet wird). Was nicht gerendert werden konnte (ein fehlerhaftes Diagramm oder eine fehlerhafte Formel), erscheint als Code.
- **Code.** Ein Codeblock mit Sprachangabe (` ```js `, ` ```python `) erhält deren Syntaxfarben: Schlüsselwörter, Zeichenketten, Zahlen, Kommentare, Typen, Funktionen und Eigenschaften in denselben Kategorien wie im Editor und mit denselben akzeptierten Sprachnamen (`py`, `jsonc`, `sh`). Die Farben gehören zur Seite — eine Palette für hell und eine für dunkel — und stammen nicht aus dem VS-Code-Design. Ein Block ohne Sprache oder mit unbekannter Sprache bleibt ungefärbt. Ebenso ungefärbt bleiben ein Block mit mehr als 100.000 Zeichen sowie alles, was auf derselben Seite über 1 Million Zeichen Code hinausgeht.
- **Titel und Sprache.** Der Seitentitel stammt aus `title` im Front Matter; fehlt er, aus der ersten Überschrift der Ebene 1, dann aus der ersten Überschrift und schließlich aus dem Dateinamen. Mit `lang` (oder `language`) im Front Matter trägt die Seite diese Sprachangabe. Das Front Matter selbst erscheint nicht auf der Seite.
- **Hell, dunkel und Druck.** Die Seite folgt dem Systemdesign des Lesers. Beim Drucken über den Browser wird sie schwarz auf weiß gedruckt (Code behält die Farben des hellen Designs), lange Codezeilen werden umgebrochen, und Tabellen, Codeblöcke sowie Diagramme werden möglichst nicht mitten auf der Seite geteilt. Für ein PDF ohne Umweg über den Browser nutzen Sie [**Als PDF exportieren…**](#als-pdf-exportieren).
- **Auf der Seite wird nichts ausgeführt.** Sie enthält keinerlei Skripte und teilt dem Browser über eine Content Security Policy mit, dass keine erlaubt sind. HTML aus dem Dokument, das nicht auf der [Liste](#html) steht, erscheint als Text, und nur Webadressen, E-Mail-Adressen und Projektpfade werden zu Links.
- **Links zu anderen Dokumenten** bleiben so, wie sie geschrieben sind (`anleitung/installation.md`): Sie verweisen auf die Markdown-Datei, nicht auf eine exportierte HTML-Seite.

### Als PDF exportieren

**Als PDF exportieren…** (in der Befehlspalette und im Menü `…` der Editorleiste) erstellt die PDF-Datei des Dokuments. Der Befehl fragt nach dem Speicherort (standardmäßig neben dem Dokument mit demselben Namen und `.pdf`), zeigt einen abbrechbaren Fortschrittshinweis und bietet anschließend an, das PDF zu öffnen. Das Dokument wird nicht verändert, und der Befehl funktioniert auch im Lesemodus.

Erzeugt wird das PDF von einem bereits auf dem Computer vorhandenen Browser: VS Code druckt selbst nicht, und die Erweiterung installiert nichts nach. Sie sucht in dieser Reihenfolge nach **Google Chrome**, **Microsoft Edge**, **Chromium** und **Brave** an den üblichen Installationsorten und nutzt den ersten gefundenen Browser.

- **Wie der Browser genutzt wird.** Er läuft ohne sichtbares Fenster nur für die Dauer des Exports (bei einem normalen Dokument ein bis zwei Sekunden) und verwendet ein eigenes, leeres Profil: Er greift weder auf Ihr Profil noch auf Ihre Lesezeichen, Passwörter oder Erweiterungen zu und erscheint weder im Dock noch in der Taskleiste. HTML-Seite, Profil und PDF liegen in einem dafür angelegten temporären Ordner, der am Ende unabhängig vom Ergebnis gelöscht wird; das fertige PDF wird an Ihren gewählten Zielort kopiert.
- **Kein Browser gefunden.** Wird keiner der vier gefunden, informiert der Befehl und bietet **Als HTML exportieren** (die Seite lässt sich aus jedem Browser als PDF drucken) oder das Öffnen der Einstellungen an. `ayvumd.pdfBrowserPath` verweist auf einen anderen Chromium-basierten Browser oder einen der vier an einem anderen Ort; unter macOS kann dies der Pfad zur App sein (`…/Vivaldi.app`). Diese Einstellung wird ausschließlich aus Ihren Benutzereinstellungen gelesen, niemals aus Arbeitsbereichseinstellungen.
- **Was das PDF enthält.** Denselben Inhalt wie die exportierte HTML-Seite im hellen Design: farbige Links und Hervorhebungen, Code mit Syntaxfarben und Hintergrund, gezeichnete Diagramme und Formeln. Der PDF-Titel entspricht dem Seitentitel (`title` aus dem Front Matter, erste Überschrift oder Dateiname).
- **Papierformat.** Standardmäßig A4; `ayvumd.pdfPaperSize` wechselt zu `Letter`. Die Ränder sind fest vorgegeben, und die Fußzeile jeder Seite zeigt Seitenzahl und Gesamtseitenzahl (`2 / 5`). Lange Codezeilen werden umgebrochen, Tabellen werden maximal so breit wie das Blatt, und eine Tabelle, ein Codeblock oder ein Diagramm wird nur dann zwischen Seiten umgebrochen, wenn das Element nicht auf eine einzelne Seite passt.
- **Unterschiede zur HTML-Seite.** Ein PDF liegt nicht neben den Projektdateien. Daher wird ein Link auf eine andere Projektdatei nur als Linktext dargestellt (Weblinks, E-Mail-Links und Links auf Abschnitte desselben Dokuments funktionieren weiterhin), alle auf- und zuklappbaren Abschnitte sind geöffnet, und Videos werden als Weblink bzw. Projektpfad wiedergegeben.
- **Bilder.** Projektbilder werden mit denselben Grenzwerten wie bei HTML in das PDF eingebettet (je 8 MB, insgesamt 48 MB); Bilder darüber oder nicht gefundene Bilder erscheinen über ihren Alternativtext. Webbilder werden nur geladen, wenn `ayvumd.allowRemoteImages` in einem vertrauenswürdigen Arbeitsbereich aktiviert ist — und wie im Editor ausschließlich über `https`; andernfalls erscheint ihr Alternativtext und der Browser läuft ohne Netzwerkzugriff.
- **Bei Problemen.** Ein Browser, der das PDF nicht innerhalb von 90 Sekunden erzeugt, wird beendet. In diesem Fall — oder wenn er ohne PDF-Ergebnis beendet wird — erscheint eine Meldung mit der Option **Als HTML exportieren**; die Ursache steht im Bereich **Ausgabe** unter **AyvuMD**.

### Gehe zu Überschrift

**Gehe zu Überschrift…** (`Strg/Cmd+Umschalt+O`, das Kürzel, das im Text-Editor die Symbole der Datei auflistet) zeigt die Überschriften des Dokuments nach Ebene eingerückt und mit Zeilennummer an. Die gewählte Überschrift springt an den oberen Rand des Editors, mit dem Cursor an ihrem Ende. Funktioniert auch im Lesemodus.

### Dokumentstruktur in der Seitenleiste

Solange ein visueller Editor geöffnet ist, erhält der VS-Code-Explorer die Ansicht **Dokumentstruktur**, die eingeklappt am Ende der Seitenleiste beginnt. Sie leistet für den visuellen Editor das, was die **Gliederung** von VS Code für den Text-Editor tut, bei einem benutzerdefinierten Editor wie diesem aber nicht leisten kann.

- **Was sie zeigt.** Die Überschriften des im Vordergrund aktiven visuellen Editors als Baum: Jede Überschrift steht unterhalb der übergeordneten Überschrift davor. Fahren mit der Maus über einen Eintrag zeigt dessen Zeilennummer. Die Schaltfläche in der Ansichtsleiste klappt alle Ebenen ein.
- **Klick.** Ein Klick auf eine Überschrift scrollt den Editor dorthin: Die Überschrift steht am oberen Rand, der Cursor an ihrem Ende — wie bei **Gehe zu Überschrift…**. Der Fokus bleibt in der Ansicht, sodass Sie mit den Pfeiltasten weiter navigieren können.
- **Folgt dem Editor.** Beim Scrollen des Editors markiert die Ansicht die Überschrift des Abschnitts am oberen Rand. Beim Tippen wird der Baum einen Augenblick nach dem Innehalten aktualisiert.
- **Öffnen.** **Dokumentstruktur anzeigen** (in der Befehlspalette, im Menü `…` der Editorleiste und im Kontextmenü) öffnet die Ansicht und bringt sie in den Vordergrund. Wie jede VS-Code-Ansicht lässt sie sich verschieben, etwa in die sekundäre Seitenleiste oder in den unteren Bereich.
- **Kein visueller Editor im Vordergrund** (ein Text-Editor oder fokussiertes Terminal): Die Ansicht erklärt ihren Zweck und listet nichts auf. Wird der letzte visuelle Editor geschlossen, verschwindet sie aus dem Explorer.
- **Große Dokumente.** Die Ansicht zeigt bis zu 5.000 Überschriften und weist darauf hin, wenn es mehr gibt. Bei einem Dokument über 2 MB listet sie nichts auf und nennt den Grund.

### Abschnitte über Überschriften falten

Wenn der Mauszeiger über dem Editor steht, erhält jede Überschrift mit nachfolgendem Inhalt ein Dreieck am linken Rand. Ein Klick auf das Dreieck faltet den Abschnitt ein: Die Überschrift bleibt gefolgt von `…` stehen, und der darunterliegende Inhalt wird ausgeblendet. Ein erneuter Klick auf das Dreieck oder auf `…` zeigt alles wieder an. Das Dreieck einer gefalteten Überschrift bleibt auch dann sichtbar, wenn die Maus entfernt wird.

- **Was gefaltet wird.** Alles bis zur nächsten Überschrift derselben oder einer höheren Ebene, einschließlich kleinerer Überschriften dazwischen. Leerzeilen am Abschnittsende bleiben sichtbar. Eine Überschrift innerhalb eines Blockzitats, eines Listenelements oder eines klappbaren Abschnitts (`<details>`) faltet nur das, was sich darin befindet. Unterstrichene Überschriften (`===`, `---`) verhalten sich genauso.
- **Per Tastatur.** `Strg+Umschalt+[` faltet den Abschnitt an der Cursorposition und bei erneutem Drücken den umgebenden Abschnitt; `Strg+Umschalt+]` entfaltet die Überschrift an der Cursorposition (unter macOS `⌥⌘[` und `⌥⌘]`). Es sind dieselben Tasten wie bei klappbaren `<details>`-Abschnitten: Steht der Cursor in einem solchen, wird zuerst dieser geschlossen.
- **Alle auf einmal.** **Alle Überschriften falten** (`Strg/Cmd+K Strg/Cmd+0`) und **Alle Überschriften auffalten** (`Strg/Cmd+K Strg/Cmd+J`) mit den üblichen Tastenkürzeln des Text-Editors stehen auch in der Befehlspalette, im Menü `…` der Editorleiste und im Kontextmenü zur Verfügung. Sind alle gefaltet, bleiben alles vor der ersten Überschrift sowie die obersten Überschriften sichtbar. Innere Überschriften bleiben gefaltet, wenn eine äußere wieder aufgefaltet wird.
- **Die Datei bleibt unverändert.** Falten ist ein Zustand des jeweiligen Editor-Tabs, genau wie bei `<details>`: Es wird nichts ins Dokument geschrieben. Der Zustand bleibt beim Tab-Wechsel erhalten und geht beim Schließen des Tabs verloren. Zwei Editoren derselben Datei verwalten ihren Faltzustand unabhängig.
- **Nichts ändert sich im Verborgenen.** Der Cursor überspringt gefaltete Bereiche. `Rücktaste` direkt nach einem gefalteten Abschnitt oder `Entf` am Ende seiner Überschrift öffnet den Abschnitt, statt Unsichtbares zu löschen. Tippen am Ende einer gefalteten Überschrift schreibt in die Überschrift, und der Abschnitt bleibt gefaltet; `Enter` dort öffnet ihn und fügt einen Zeilenumbruch ein. Eine über einen gefalteten Abschnitt gezogene Auswahl schließt den verborgenen Text ein: Kopieren, Ausschneiden und Löschen gelten auch für ihn.
- **Was einen gefalteten Abschnitt öffnet.** Alles, was den Cursor hineinbewegt oder eine Stelle darin anzeigen soll: ein Link auf eine darin liegende Überschrift, **Gehe zu Überschrift…**, die Suche sowie eine dort vorgenommene Änderung durch ein anderes Programm oder einen Text-Editor daneben.
- Funktioniert auch im Lesemodus und in schreibgeschützten Dokumenten.

### Wortanzahl

Ist ein visueller Editor fokussiert, zeigt die Statusleiste von VS Code rechts **Wörter: 1.234 · 6 Min. Lesezeit** an. Bei markiertem Text zeigt sie die Anzahl der markierten Wörter: **Wörter: 12 von 1.234**. Die Zahl aktualisiert sich kurz nach dem Tippen, und der Eintrag verschwindet, sobald ein anderer Editor fokussiert ist. Funktioniert auch im Lesemodus.

- **Was gezählt wird.** Der lesbare Text. Nicht gezählt werden Front Matter, Codeblöcke, eigenständige Blockformeln, HTML-Kommentare und -Tags, Definitionszeilen von Referenzlinks, Bilder, Linkadressen, Fußnotenbezeichnungen, Hervorhebungsmarkierungen und Markdown-Steuerzeichen. Eine frei im Text stehende URL zählt als ein Wort, ebenso Wörter mit Bindestrich oder Apostroph (`E-Mail`, `geht's`). Im Chinesischen und Japanischen zählt jedes Zeichen als ein Wort.
- **Die Lesezeit** berechnet sich aus der Wortanzahl bei 200 Wörtern pro Minute, gerundet, mindestens 1 Minute.
- **Bei Mehrfachauswahlen** werden die Wörter aller Auswahlen summiert. Ein teilweise markiertes Wort wird mitgezählt.
- Zahlen werden nach dem Format der VS-Code-Sprache dargestellt (`1.234` auf Deutsch, `1,234` auf Englisch). Um den Eintrag auszublenden, klicken Sie mit der rechten Maustaste auf die Statusleiste und deaktivieren **AyvuMD: Wortanzahl**.

### Synchronisiertes Scrollen mit dem Text-Editor

Sind der visuelle Editor und der Text-Editor derselben Datei nebeneinander sichtbar, scrollt das Bewegen des einen den anderen zur selben Dokumentstelle — genau wie VS Code es zwischen Text-Editor und Markdown-Vorschau handhabt. Um beide nebeneinanderzulegen, teilen Sie den Editor (**Editor nach rechts teilen**) und wechseln in einer Hälfte über **Im Text-Editor öffnen**.

- **Vom Text- zum visuellen Editor.** Der visuelle Editor beginnt exakt an der Zeile, an der der Text-Editor beginnt. Bei einem langen Absatz, der in beiden mehrere Bildschirmzeilen einnimmt, beginnt der visuelle Editor an der Bildschirmzeile mit demselben Textabschnitt.
- **Vom visuellen zum Text-Editor.** Der Text-Editor beginnt an derselben Zeile wie der visuelle Editor: dieselbe Zeile oben in beiden Ansichten, in beiden Richtungen, und beim Wechseln der aktiven Seite springt nichts. Wenn VS Code gebeten wird, eine Zeile „ganz oben“ anzuzeigen, lässt es einige Zeilen Abstand nach oben (Platz für fixierte Überschriften, `editor.stickyScroll`, oder `editor.cursorSurroundingLines`) und akzeptiert den Befehl nicht direkt anders. Die Erweiterung fordert daher einen Punkt entsprechend weiter unten an, prüft die resultierende Position und korrigiert bis zu viermal innerhalb weniger Zehntelsekunden. In langen mehrzeiligen Absätzen stimmt die Startzeile bis auf höchstens eine Bildschirmzeile genau. Bei aktivierten fixierten Überschriften zeichnet VS Code sie über die ersten Zeilen, wie beim manuellen Scrollen.
- **Tabellen, Diagramme und gefaltete Abschnitte** beanspruchen im visuellen Editor eine andere Höhe als ihre Quelltextzeilen: Innerhalb dieser Blöcke wird die Position proportional berechnet.
- **Nur Scrollen bewegt den anderen Editor.** Tippen ohne Scrollen, Fenstergrößenänderungen oder das Nachladen einer Grafik lassen den anderen Editor stehen.
- **Beim Öffnen oder Zurückkehren zu einem Tab** startet der visuelle Editor an der Position eines sichtbaren Text-Editors derselben Datei, sonst an der eines anderen visuellen Editors derselben Datei; gibt es keinen von beiden, kehrt er an seine letzte Position zurück.
- **Jede Richtung hat ihre eigene Einstellung**, identisch mit denen der VS-Code-Markdown-Vorschau: `markdown.preview.scrollPreviewWithEditor` (visueller Editor folgt dem Text-Editor) und `markdown.preview.scrollEditorWithPreview` (Text-Editor folgt dem visuellen Editor). Beide sind standardmäßig aktiv.
- **Zwei visuelle Editoren derselben Datei** nebeneinander folgen einander ebenfalls über `markdown.preview.scrollPreviewWithEditor`.
- Cursor und Fokus bleiben dort, wo sie sind: Nur der Bildlauf wird synchronisiert.

### Inhaltsverzeichnis

**Inhaltsverzeichnis einfügen oder aktualisieren** (in der Befehlspalette und im Menü `…` der Editorleiste) schreibt die Liste der Dokumentüberschriften mit jeweils einem Link zum entsprechenden Abschnitt:

```markdown
<!-- toc -->

- [Installation](#installation)
  - [Unter Linux](#unter-linux)
- [Verwendung](#verwendung)

<!-- /toc -->
```

- **Wo es eingefügt wird.** In einem Dokument ohne Inhaltsverzeichnis wird es unterhalb der Cursorzeile geschrieben. Aufgenommen werden alle Überschriften danach: Der Dokumenttitel darüber bleibt außen vor.
- **Folgt den Überschriften.** Wenn Sie eine Überschrift ändern, hinzufügen oder löschen, wird das Inhaltsverzeichnis knapp eine Sekunde nach dem letzten Tastenanschlag automatisch neu geschrieben — ohne Meldung und als eigener Rückgängig-Schritt. Ein Inhaltsverzeichnis, in dem gerade der Cursor steht (oder das von der Auswahl berührt wird), wird währenddessen nicht überschrieben; es folgt bei der nächsten Änderung außerhalb. `ayvumd.updateTableOfContents` schaltet diese automatische Aktualisierung ab.
- **Per Befehl aktualisieren.** Führen Sie denselben Befehl an beliebiger Stelle erneut aus: Die Liste wird neu geschrieben, und eine Meldung oben im Editor teilt mit, ob sie geändert wurde oder bereits aktuell war. Rückgängig stellt die vorherige Liste auf einmal wieder her.
- **Die beiden Markierungen** sind HTML-Kommentare, die kein Markdown-Tool anzeigt; im Editor erscheinen sie so, wie sie geschrieben sind. An ihnen wird das Inhaltsverzeichnis erkannt. Alles dazwischen wird bei jeder Aktualisierung ersetzt: Schreiben Sie dort nichts hinein.
- **Die Ebenen.** Jede Überschrift wird unter der letzten übergeordneten Überschrift davor um jeweils eine Stufe eingerückt, auch wenn das Dokument Ebenen überspringt. Überschriften ohne Text werden ausgelassen.
- **Mehrere Inhaltsverzeichnisse.** Der Eintrag **Inhaltsverzeichnis** aus der `/`-Liste fügt ein Inhaltsverzeichnis an der Cursorposition ein, selbst wenn das Dokument bereits eines hat. Jedes listet die Überschriften danach auf, und der Befehl aktualisiert alle.
- **Markierungen anderer Werkzeuge.** Großgeschriebenes `<!-- TOC -->` und `<!-- /TOC -->` sowie `<!-- tocstop -->` als Endmarkierung werden ebenfalls erkannt und bleiben unverändert erhalten.

### Hinweise anderer Erweiterungen

Was andere Erweiterungen im Dokument melden (Rechtschreibprüfung, Stilprüfung, Linkvalidierung von VS Code), wird im Text in der von VS Code für Fehler, Warnungen und Hinweise vorgesehenen Farbe unterstrichen. Fahren mit der Maus über die Stelle zeigt die Meldung samt Quelle.

**Schnelle Problembehebung…** (`Strg/Cmd+.`) listet die von diesen Erweiterungen für die Cursorstelle angebotenen Korrekturen (etwa Schreibvorschläge einer Rechtschreibprüfung) auf und wendet die gewählte an.

Die Erweiterung bringt kein eigenes Wörterbuch und keine eigenen Prüfregeln mit: Ohne eine weitere Erweiterung zur Prüfung von Markdown-Dateien wird nichts unterstrichen. Im Lesemodus werden Unterstreichungen ausgeblendet.

### HTML

Das in Markdown-Dateien gängigste HTML wird gerendert. Die Liste ist abgeschlossen: Nur die Elemente und Attribute aus der Tabelle werden interpretiert, alles Übrige erscheint als Quelltext.

| Wo | Elemente | Gelesene Attribute |
|---|---|---|
| Im Fließtext und in Tabellenzellen | `<b>`, `<strong>`, `<i>`, `<em>`, `<s>`, `<del>`, `<strike>`, `<u>`, `<ins>`, `<mark>`, `<small>`, `<sub>`, `<sup>`, `<kbd>`, `<code>`, `<br>` | Keine |
| Im Fließtext und in Tabellenzellen | `<a>` | `href` |
| Im Fließtext und in Tabellenzellen | `<img>` | `src`, `alt`, `title`, `width`, `height` |
| In Tabellenzellen | `<ul>`, `<ol>` und `<li>` | `start` bei `<ol>` |
| Auf eigenen Zeilen | Dieselben, plus `<p>`, `<div>` und `<h1>` bis `<h6>` | `align` (`left`, `center` oder `right`) |
| Auf eigenen Zeilen | `<details>` und `<summary>` | `open` |
| Auf eigenen Zeilen | `<ul>`, `<ol>` und `<li>` | `start` bei `<ol>` |
| Auf eigenen Zeilen | `<table>`, `<caption>`, `<thead>`, `<tbody>`, `<tfoot>`, `<tr>`, `<th>` und `<td>` | `align`; in Zellen zusätzlich `colspan` und `rowspan` |
| Auf eigenen Zeilen | `<colgroup>` und `<col>` | Keine: werden geparst, erzeugen aber keine eigene Darstellung |
| Auf eigenen Zeilen | `<pre>` | Keine |

```markdown
Drücken Sie <kbd>Strg</kbd>+<kbd>S</kbd>. H<sub>2</sub>O, x<sup>2</sup> und <mark>Hervorhebung</mark>.

<p align="center"><img src="img/logo.png" alt="Logo" width="200"></p>

<details>
<summary>Installation</summary>

Hier drinnen gilt **Markdown**: Listen, Tabellen, Codeblöcke.

</details>

<table>
  <caption>Tarife</caption>
  <tr><th>Tarif</th><th colspan="2">Limits</th></tr>
  <tr><td rowspan="2">Basis</td><td>Projekte</td><td align="right">3</td></tr>
  <tr><td>Personen</td><td align="right">5</td></tr>
</table>

| Schritt | Aufgabe |
|---|---|
| 1 | <ul><li>Herunterladen</li><li>**Installieren**</li></ul> |
```

- **Im Fließtext.** Die Tags verschwinden und der Inhalt erscheint formatiert. Steht der Cursor im Element, erscheinen die Tags wieder — genau wie bei `**fett**`. `<br>` bricht die Zeile um. `<img>` erscheint in der gewünschten Größe: `width` und `height` akzeptieren eine Zahl (Pixel) oder eine Prozentangabe. `<a href>` verhält sich wie andere Links: `Strg/Cmd+Klick` öffnet ihn, im Lesemodus reicht ein Klick.
- **Auf eigenen Zeilen.** Ein HTML-Block wird anstelle seiner Zeilen gerendert, wenn alle enthaltenen Elemente auf der Liste stehen und korrekt geschlossen sind. Ein Klick auf das Ergebnis öffnet den Quelltext mit Echtzeit-Vorschau darunter, genau wie bei Diagrammen. Ein Block mit einem nicht unterstützten Element (`<span>`, `<center>`, `<font>`…) erscheint vollständig als Text.
- **HTML-Tabellen.** Sie ermöglichen Dinge, die Markdown-Tabellen nicht bieten: Zellen über mehrere Spalten (`colspan`) oder Zeilen (`rowspan`), eine Tabellenbeschriftung (`<caption>`), Kopf- und Fußzeilen (`<thead>`, `<tfoot>`) sowie Absätze, Listen, `<pre>` oder verschachtelte Tabellen in einer Zelle.
  - `align` wirkt auf Zellen, Zeilen (`<tr>`) und Tabellenbereiche (`<thead>`, `<tbody>`, `<tfoot>`). `<table align="center">` zentriert die Tabelle.
  - Optionale End-Tags in HTML dürfen fehlen: `</td>`, `</th>`, `</tr>`, `</thead>`, `</tbody>`, `</tfoot>` und `</li>`.
  - Die Tabelle wird als Ganzes gerendert und über den Code bearbeitet: Ein Klick zeigt den Code samt Tabelle darunter. Zellen lassen sich nicht einzeln wie bei Markdown-Tabellen bearbeiten, und die Tabellenbefehle gelten nicht für sie.
  - Markdown innerhalb einer HTML-Tabellenzelle wird nicht interpretiert (wie bei GitHub): `**fett**` erscheint wörtlich. Verwenden Sie `<b>`, `<i>`, `<code>` und `<a href>`.
  - Breite, Rahmen und Farben (`width`, `border`, `bgcolor`, `style`) werden ignoriert: Die Tabelle übernimmt das Aussehen der übrigen Editortabellen. Eine zu breite Tabelle scrollt seitwärts.
- **HTML-Listen.** `<ul>` und `<ol>` mit `<li>`. `<ol start="3">` beginnt die Nummerierung bei 3. Ein Eintrag kann Text, Absätze, eine weitere Liste oder eine Tabelle enthalten.
  - **In einer Markdown-Tabellenzelle** ist dies der Weg zu einer Liste: `<ul><li>eins</li><li>zwei</li></ul>` wird in der Zelle als Liste gezeichnet, und innerhalb der Einträge funktioniert Markdown (`**fett**`, Links). Die Liste muss geschlossen sein und darf keinen Text außerhalb der Listeneinträge enthalten; sonst bleibt sie Quelltext.
  - Mitten im Fließtext eines Absatzes bleiben Listen-Tags als Text stehen.
- **`<pre>`** bewahrt Text samt Leerzeichen und Zeilenumbrüchen (auch Leerzeilen) in dicktengleicher Schrift. Darin werden Fließtext-HTML-Elemente interpretiert; `<` und `&` schreibt man als `&lt;` und `&amp;`.
- **Eine Leerzeile beendet den Block**, gemäß Markdown-Regel; einzige Ausnahme ist `<pre>`. Eine HTML-Tabelle oder -Liste mit einer Leerzeile dazwischen wird nicht gerendert, die Tags erscheinen als Text: Entfernen Sie Leerzeilen darin.
- **Ein klappbarer Abschnitt (`<details>`) innerhalb einer Liste, Tabelle oder eines `<div>`** ohne Leerzeilen wird zusammen mit dem Block gerendert und per Klick auf die Zusammenfassung geöffnet oder geschlossen.
- **Attribute außerhalb der Liste werden ignoriert.** `style`, `class`, `id` und Event-Attribute (`onclick`…) gelangen nicht in die Seite; das Element wird ohne sie gerendert. Groß-/Kleinschreibung spielt keine Rolle (`<BR>`, `<br/>` und `<br />` sind gleichwertig).
- **Auf- und zuklappbare Abschnitte.** `<details>` in einer eigenen Zeile, mit `<summary>` in derselben oder der nächsten Zeile, beginnt einen Abschnitt; `</details>` allein in einer Zeile beendet ihn. Dazwischen gilt Markdown, sofern nach `<summary>` eine Leerzeile folgt (wie bei GitHub). Der Abschnitt startet geschlossen, außer er trägt `<details open>`, und zeigt nur die Zusammenfassung mit einem Dreieck davor. Fehlt `<summary>`, lautet der Titel **Details**.
  - Ein Klick auf das Dreieck öffnet oder schließt den Abschnitt. Im Lesemodus reicht ein Klick auf eine beliebige Stelle der Zusammenfassung.
  - Öffnen und Schließen verändert die Datei nicht: Es gilt nur für das jeweilige Editorfenster; beim erneuten Öffnen gilt wieder der Dateizustand.
  - Ein Klick auf den Text der Zusammenfassung setzt den Cursor hinein und zeigt beide Tags im Quelltext.
  - `Strg+Umschalt+[` schließt den Abschnitt, in dem sich der Cursor befindet, und `Strg+Umschalt+]` öffnet einen geschlossenen Abschnitt, auf dessen Zusammenfassung der Cursor steht (unter macOS `⌥⌘[` und `⌥⌘]`): Es sind die Falt-Tastenkürzel des Text-Editors. Ist der Abschnitt bereits geschlossen, springt `Strg+Umschalt+[` zur übergeordneten Überschrift (siehe [Abschnitte über Überschriften falten](#abschnitte-über-überschriften-falten)).
  - Der Cursor bleibt niemals im Verborgenen: Beim Schließen springt er hinter den Abschnitt; alles, was den Cursor in einen geschlossenen Abschnitt bewegt (Link auf eine Überschrift darin, **Gehe zu Überschrift…**, Suche, `Rücktaste` direkt danach), öffnet ihn.
  - Ein Abschnitt, der gerade getippt wird, bleibt geöffnet.
- **In Tabellenzellen** gelten dieselben Elemente wie im Fließtext sowie Listen (`<ul>`, `<ol>`).
- Häufige benannte und numerische Zeichenreferenzen (`&nbsp;`, `&copy;`, `&mdash;`, `&rarr;`, `&#8212;`…) werden im gerenderten HTML und in Tabellenzellen als Zeichen dargestellt.

Was nicht unterstützt wird, steht unter den [bekannten Einschränkungen](#bekannte-einschränkungen).

### Videos

Ein Video-Element in einer eigenen Zeile erscheint als Player:

```markdown
<video src="medien/demo.mp4" controls title="Demo"></video>
```

Es werden ausschließlich Dateien aus dem Projekt oder dem Dokumentordner abgespielt; Web-Videos werden nicht geladen. Das Format muss von VS Code unterstützt werden: H.264 in `.mp4` oder `.mov` funktioniert; WebM und andere Codecs nicht (siehe Einschränkungen).

### Innerhalb von Listen und Blockzitaten

Eine Tabelle, ein Diagramm, eine eigenständige Formel, ein Video, ein HTML-Block und ein klappbarer Abschnitt werden auch innerhalb eines Listenelements, eines Blockzitats oder einer Hervorhebung gerendert. In einem Listenelement werden die Zeilen des Blocks bündig zum Text des Eintrags eingerückt; in einem Blockzitat beginnt jede Zeile mit `>`:

````markdown
1. Werte prüfen:

   | Umgebung | Port |
   | --- | ---: |
   | test | 8080 |

2. Ablauf ansehen:

   ```mermaid
   graph LR
     A --> B
   ```

> [!NOTE]
> Limits je Tarif:
>
> | Tarif | Limit |
> | --- | ---: |
> | Basis | 10 |
````

- Die Darstellung richtet sich am Text des Listenelements aus. In einem Blockzitat oder einer Hervorhebung läuft der vertikale Balken in der entsprechenden Farbe daneben weiter.
- Alles funktioniert wie außerhalb der Liste: die Zellenbearbeitung und das Tabellenmenü, der Klick zum Öffnen des Codes von Diagramm, Formel, Video oder HTML-Block sowie das Dreieck eines klappbaren Abschnitts. Eine in einer Tabelle eingefügte Zeile oder Spalte behält die Einrückung bzw. das `>` der übrigen Zeilen bei, und ein Klick zum Öffnen des Codes setzt den Cursor hinter die Einrückung.
- Gilt in jeder Verschachtelungstiefe: Liste in Liste, Zitat in Listenelement, Listenelement in Hervorhebung.
- Der Block muss auf einer eigenen Zeile beginnen, und alle seine Zeilen müssen identisch mit derselben Einrückung und denselben `>` beginnen. Ausnahmen stehen in den [bekannten Einschränkungen](#bekannte-einschränkungen).

### Helles und dunkles Design

Die Schaltfläche **Zwischen hellem und dunklem Design wechseln** in der Editorleiste nutzt den VS-Code-eigenen Befehl: Sie wechselt zwischen den in `workbench.preferredLightColorTheme` und `workbench.preferredDarkColorTheme` festgelegten Designs (bzw. zwischen den beiden Kontrast-Designs). Editor und Diagramme folgen dem Fensterdesign. Ist `window.autoDetectColorScheme` aktiviert, entscheidet das Betriebssystem: VS Code weist dann darauf hin, statt umzuschalten.

### Kontextmenü

Ein Rechtsklick öffnet das Kontextmenü von VS Code mit **Ausschneiden**, **Kopieren** und **Einfügen**. Je nach Klickposition ergänzt die Erweiterung:

| Position | Zusätzliche Menüeinträge |
|---|---|
| Auf einem Link im Text, in einer Tabellenzelle oder in gerendertem HTML | **Link öffnen** und **Linkadresse kopieren** |
| Auf einem gerenderten Diagramm (beim Bearbeiten oder Lesen) | **Diagramm vergrößern** und **Diagramm als Bild speichern…** |
| Im Text (beim Bearbeiten) | **Formatieren** (Fett, Kursiv, Durchgestrichen, Code und Link; Überschrift, Listen und Blockzitat), **Einfügen** (Tabelle, Diagramm, Codeblock und Formel; Link zu Dokument; Inhaltsverzeichnis und Front Matter) sowie **Als unformatierten Text einfügen** |
| Im Text (beim Bearbeiten oder Lesen) | **Als formatierten Text kopieren**, direkt unter **Kopieren** |
| Überall im Editor | **Gehe zu Überschrift…**, **Dokumentstruktur anzeigen**, **Alle Überschriften falten**, **Alle Überschriften auffalten** und **Im Text-Editor öffnen** |

- **Link öffnen** folgt dem Link wie ein Klick: Ein anderes Projektdokument öffnet im visuellen Editor, ein Abschnitt wird angesprungen, eine Webadresse geht an den Browser. **Linkadresse kopieren** kopiert das Linkziel so, wie es im Dokument steht (`anleitung/installation.md#linux`), und nicht den vollständigen Dateipfad.
- **Formatieren** und **Einfügen** wirken dort, wo Cursor oder Auswahl stehen, genau wie über die Befehlspalette. Unter macOS markiert ein Rechtsklick auf ein Wort dieses automatisch (wie in anderen Apps): **Formatieren → Fett** gilt dann für dieses Wort.
- **Als formatierten Text kopieren** kopiert die Auswahl oder ohne Auswahl das gesamte Dokument (siehe [Als formatierten Text kopieren](#als-formatierten-text-kopieren)).
- Über einer Tabelle, einem Diagramm, dem Front Matter oder einem anderen gerenderten Block erscheinen **Formatieren**, **Einfügen**, **Als formatierten Text kopieren** und **Als unformatierten Text einfügen** nicht: Sie würden an der Textcursor-Position wirken und nicht auf dem angeklickten Block. Die Aktionen für Tabellen und Front Matter bleiben in deren eigenem Menü `⋯`.
- Im Lesemodus ergänzt die Erweiterung nur Einträge, die das Dokument nicht verändern.

### Tastatur

| Taste | Aktion |
|---|---|
| `Strg/Cmd+B`, `Strg/Cmd+I` | Fett und Kursiv |
| `Enter` in einer Liste | Führt die Liste fort |
| `Tab`, `Umschalt+Tab` in einer Liste | Rückt Listenelement ein bzw. aus |
| `Strg/Cmd+F` | Im Dokument suchen und ersetzen |
| `Strg/Cmd+Z`, `Strg/Cmd+Umschalt+Z` | Rückgängig und Wiederholen (nutzt den VS-Code-Dokumentverlauf) |
| `Strg/Cmd+Klick` auf einen Link | Öffnet den Link (im Lesemodus reicht ein Klick) |
| `Strg/Cmd+Klick` auf eine Fußnotennummer | Springt zur Fußnote bzw. von der Fußnote zurück in den Text (im Lesemodus reicht ein Klick) |
| `F12` mit Cursor auf einem Fußnotenverweis oder in der Fußnote | Bewegt den Cursor zur Fußnote bzw. zurück zum Ausgangsverweis |
| `Strg/Cmd+Umschalt+O` | Listet die Dokumentüberschriften auf und springt zur gewählten |
| `Strg/Cmd+.` | Listet angebotene Korrekturen für den Hinweis am Cursor auf |
| `Strg+Leertaste` (unter macOS auch `Wahltaste+Esc`) | Öffnet die Vorschlagsliste; in einer leeren Zeile die Einfügeliste |
| `↑`, `↓`, `Bild↑`, `Bild↓`, `Tab` oder `Enter`, `Esc` bei offener Vorschlagsliste | Navigiert, übernimmt den Eintrag und schließt die Liste |
| `(`, `[`, `{`, `<` | Schließen sich automatisch; Tippen des schließenden Zeichens überspringt das vorhandene |
| `*`, `_`, `~`, `"`, `'`, `$`, Backtick oder eines der obigen Zeichen bei markiertem Text | Umschließt die Auswahl: zweimal `*` ergibt Fett |
| `Alt+Klick` | Fügt einen weiteren Cursor hinzu |
| `Strg/Cmd+Alt+↑`, `Strg/Cmd+Alt+↓` | Fügt einen Cursor in der Zeile darüber oder darunter hinzu |
| `Strg/Cmd+D` | Markiert zusätzlich das nächste Vorkommen der aktuellen Auswahl |
| `Umschalt+Alt` + Ziehen | Rechteckauswahl mit einem Cursor pro Zeile |
| Pfeil nach unten oder oben neben einer Tabelle | Springt in die Tabelle |
| `Tab`, `Umschalt+Tab`, `Enter`, Pfeiltasten, `Esc` in einer Zelle | Navigiert durch die Tabelle; `Esc` bricht die Zellenbearbeitung ab |
| `Alt+↑`, `Alt+↓` in einer Zelle (unter macOS `⌥↑` und `⌥↓`) | Verschiebt die Tabellenzeile nach oben oder unten, wie eine Zeile im Text-Editor |
| `Umschalt+F10` oder Menütaste in einer Zelle | Öffnet das Tabellenmenü mit Fokus auf dem ersten Eintrag |
| Pfeiltasten, `Enter` oder `Leertaste`, `Esc` im Menü | Navigiert, führt den Eintrag aus und schließt das Menü mit Fokus zurück in der Zelle |
| `Rücktaste` direkt nach einer Tabelle | Markiert die Tabelle; erneutes Drücken löscht sie |
| `Strg+Umschalt+[` (unter macOS `⌥⌘[`) | Schließt den `<details>`-Abschnitt am Cursor; ohne solchen faltet es den Überschriftenabschnitt am Cursor und bei erneutem Drücken den äußeren |
| `Strg+Umschalt+]` (unter macOS `⌥⌘]`) | Öffnet den geschlossenen Abschnitt auf dessen Zusammenfassung oder entfaltet die gefaltete Überschrift am Cursor |
| `Strg/Cmd+K Strg/Cmd+0` | Faltet alle Überschriften |
| `Strg/Cmd+K Strg/Cmd+J` | Faltet alle Überschriften auf |
| `Rücktaste` direkt nach einem gefalteten Abschnitt, `Entf` am Ende seiner Überschrift | Öffnet den Abschnitt, statt Verborgenes zu löschen |
| `Enter` am Ende einer gefalteten Überschrift | Öffnet den Abschnitt und bricht die Zeile um |
| `Rücktaste` direkt nach einem geschlossenen Abschnitt | Öffnet den Abschnitt mit dem Cursor an seinem Ende, statt Verborgenes zu löschen |
| `Entf` direkt vor einem Abschnitt | Setzt den Cursor an dessen Anfang mit sichtbaren `<summary>`-Tags |
| `Rücktaste` direkt nach einem gerenderten HTML-Block, `Entf` direkt davor | Öffnet den Code des Blocks mit dem Cursor an diesem Ende |
| Pfeil nach oben direkt unter dem Front Matter | Springt in das letzte Feld des Front Matters |
| `Tab`, `Umschalt+Tab`, `Enter`, Pfeiltasten, `Esc` in einem Front-Matter-Feld | Navigiert durch die Felder; `Esc` verwirft die Eingabe |
| `Leertaste` auf einem Kontrollkästchen im Front Matter | Aktiviert oder deaktiviert es |
| `Umschalt+F10` oder Menütaste in einem Front-Matter-Feld | Öffnet das Front-Matter-Menü |
| `Rücktaste` direkt unter dem Front Matter | Markiert das Front Matter; erneutes Drücken löscht es |

Alle weiteren Befehle (Durchgestrichen, Code, Link, Link zu Dokument, Überschrift, Listen, Blockzitat, Codeblock, Tabelle einfügen, Diagramm einfügen, Formel einfügen, Front Matter einfügen, Inhaltsverzeichnis einfügen oder aktualisieren, als formatierten Text kopieren, als HTML exportieren, als PDF exportieren, Dokumentstruktur anzeigen, als unformatierten Text einfügen und die beiden Standardeditor-Befehle) befinden sich in der Befehlspalette unter **AyvuMD** und im Menü `…` der Editorleiste. **Diagramm vergrößern** und **Diagramm als Bild speichern…** stehen in der Befehlspalette und im Kontextmenü auf einem Diagramm. Die Befehle zum Formatieren und Einfügen finden sich ebenfalls im [Kontextmenü](#kontextmenü).

Paarungen und Mehrfachcursor folgen den VS-Code-Editoreinstellungen. Ist `editor.multiCursorModifier` auf `ctrlCmd` gesetzt, tauschen die Tasten ihre Rollen: `Strg/Cmd+Klick` fügt einen Cursor hinzu und `Alt+Klick` öffnet den Link.

### Einstellungen

| Einstellung | Standard | Wirkung |
|---|---|---|
| `ayvumd.defaultMode` | `edit` | Öffnet Dokumente zum Bearbeiten (`edit`) oder zum Lesen (`read`). |
| `ayvumd.contentWidth` | `900` | Maximale Breite der Textspalte in Pixeln; `0` nutzt die volle Breite. |
| `ayvumd.allowRemoteImages` | `false` | Lädt Bilder aus dem Internet (nur `https`). |
| `ayvumd.pasteAsMarkdown` | `true` | Fügt formatierten Text als Markdown ein; deaktiviert wird nur unformatierter Text eingefügt. |
| `ayvumd.slashCommands` | `true` | `/` am Zeilenanfang oder direkt nach einer Zitat- oder Listenmarkierung listet einfügbare Elemente auf; deaktiviert erscheint die Liste nur per `Strg+Leertaste` in einer leeren Zeile. |
| `ayvumd.updateTableOfContents` | `true` | Aktualisiert die Inhaltsverzeichnisse des Dokuments kurz nach Überschriftenänderungen automatisch; deaktiviert aktualisiert nur der Befehl **Inhaltsverzeichnis einfügen oder aktualisieren**. |
| `ayvumd.pdfPaperSize` | `A4` | Das Papierformat für **Als PDF exportieren…**: `A4` oder `Letter`. |
| `ayvumd.pdfBrowserPath` | leer | Vollständiger Pfad zu dem Browser, der das PDF erstellt. Leer wird der erste gefundene aus Chrome, Edge, Chromium und Brave verwendet. Gilt nur in Benutzereinstellungen: Ein Arbeitsbereich kann ihn nicht festlegen. |

Die Erweiterung übernimmt außerdem folgende VS-Code-Einstellungen direkt, statt sie zu duplizieren:

| VS-Code-Einstellung | Auswirkung hier |
|---|---|
| `markdown.preview.fontFamily`, `fontSize`, `lineHeight` | Schriftart, Schriftgröße und Zeilenhöhe des Texts |
| `markdown.copyFiles.destination`, `markdown.copyFiles.overwriteBehavior` | Wo eine eingefügte Datei gespeichert wird und was bei Namenskonflikten geschieht |
| `markdown.editor.filePaste.enabled`, `markdown.editor.filePaste.copyIntoWorkspace` | Ob eingefügte Dateien akzeptiert und ins Projekt kopiert werden |
| `markdown.editor.pasteUrlAsFormattedLink.enabled` | Wann eine eingefügte URL zum Link wird |
| `markdown.suggest.paths.enabled` | Ob Dateien und Abschnitte in Linkadressen vorgeschlagen werden |
| `markdown.math.enabled`, `markdown.math.macros` | Ob Formeln gezeichnet werden und welche Makros global gelten |
| `markdown.preview.scrollPreviewWithEditor`, `markdown.preview.scrollEditorWithPreview` | Ob der visuelle Editor dem Scrollen des Text-Editors folgt und umgekehrt |
| `editor.suggestOnTriggerCharacters`, `editor.acceptSuggestionOnEnter` | Ob die Vorschlagsliste automatisch erscheint und `Enter` einen Eintrag übernimmt |
| `editor.autoClosingBrackets`, `editor.autoSurround` | Ob Klammern und Anführungszeichen automatisch schließen und die Auswahl umschließen |
| `editor.multiCursorModifier` | Welche Taste einen Cursor hinzufügt und welche einen Link öffnet |

## Sprachen

Die Erweiterung spricht die Anzeigesprache von VS Code (**Configure Display Language**):

| VS-Code-Anzeigesprache | Texte der Erweiterung |
|---|---|
| Englisch (jede Region) | Amerikanisches Englisch |
| Brasilianisches Portugiesisch (`pt-br`) | Brasilianisches Portugiesisch |
| Spanisch (`es`) | Spanisch für Argentinien, Chile, Kolumbien, Spanien, Mexiko, Peru oder Uruguay; lateinamerikanisches Spanisch für übrige Länder |
| Französisch (`fr`) | Französisch |
| Deutsch (`de`) | Deutsch |
| Italienisch (`it`) | Italienisch |
| Andere oder nicht erkannte Sprache | Englisch |

Eine regionale Variante ohne eigene Übersetzung verwendet die Hauptsprache (`fr-ca` nutzt Französisch), wie bei VS Code üblich. Für europäisches Portugiesisch gibt es keine eigene Übersetzung: Es fällt auf Englisch zurück.

### Spanisch nach Land

VS Code kennt nur ein allgemeines Spanisch, daher ermittelt die Erweiterung das Land aus den Systeminformationen in dieser Reihenfolge:

1. die an VS Code übergebene Locale, wenn sie ein Land enthält (`"locale": "es-co"`, siehe unten);
2. das regionale Format des Systems und danach die Systemsprache, falls sie spanisch mit Landescode sind;
3. der Ländercode eines Systems in einer anderen Sprache (ein englisches System mit Region Argentinien: `en-AR`).

Ohne einen dieser Hinweise oder außerhalb der Liste wird lateinamerikanisches Spanisch verwendet.

Die Unterschiede zwischen den Ländern sind klein und liegen in kompakten Dateien mit ausschließlich den Abweichungen: die Anredeform (*seleccioná* in Argentinien und Uruguay; *selecciona* in Chile, Kolumbien, Spanien, Mexiko und Peru; *seleccione* im Rest), Begriffe wie *gráfico de torta*, *gráfica de pastel*, *vídeo* und *pulsar* sowie die in Spanien verwendete Zeitform (*no se ha podido*).

**Um das Land manuell zu wählen**, führen Sie **Preferences: Configure Runtime Arguments** aus, setzen `"locale": "es-co"` (oder `es-ar`, `es-cl`, `es-es`, `es-mx`, `es-pe`, `es-uy`) und starten VS Code neu. VS Code bleibt auf Spanisch und die Erweiterung nutzt das angegebene Land. Im Bereich **Ausgabe → AyvuMD** werden die gewählte Sprache und die erkannten Hinweise protokolliert.

### Was sich mit dem Land nicht ändert

- Befehlstitel und Einstellungsbeschreibungen werden von VS Code selbst übersetzt, das nur ein einziges Spanisch kennt. Sie sind so formuliert, dass sie für alle Länder passen.
- In einem Remote-Fenster (SSH, WSL, Container) läuft die Erweiterung auf dem entfernten Rechner und kennt nicht das Land Ihres lokalen Computers: Sie nutzt die Angaben des Remote-Rechners und fällt sonst auf lateinamerikanisches Spanisch zurück.
- Fehlermeldungen zu Diagrammen stammen von Mermaid oder PlantUML und Formel-Fehlermeldungen von KaTeX auf Englisch.

## Datenschutz und Sicherheit

- Die Erweiterung baut keinerlei Netzwerkverbindungen auf und sammelt keine Nutzungsdaten. Fehler und Protokolle werden ausschließlich lokal im Bereich **Ausgabe → AyvuMD** geschrieben.
- Die Erweiterung startet nur in einem einzigen Fall ein anderes Programm: den Browser zur PDF-Erstellung, wenn Sie **Als PDF exportieren…** ausführen (Details weiter unten). Ansonsten wird kein externes Programm gestartet.
- Bilder aus dem Internet werden nicht geladen, es sei denn, Sie aktivieren `ayvumd.allowRemoteImages`. In nicht vertrauenswürdigen Arbeitsbereichen werden sie niemals geladen. Videos aus dem Internet werden nie geladen.
- Dokumentinhalt wird niemals einem HTML-Parser zur Ausführung übergeben. Das vom Editor dargestellte HTML (siehe [HTML](#html) und [Videos](#videos)) wird vom Editor selbst als Text geparst, und die Seite erhält einzeln erzeugte DOM-Elemente ausschließlich aus einer festen Positivliste und nur mit den dort erlaubten Attributen. `style`, `class`, `id` und Event-Attribute werden verworfen, und nicht gelistete Elemente (`<script>`, `<iframe>`, `<style>`, `<span>`…) erscheinen als Text. Die Adresse eines `<a>` folgt den Regeln normaler Links, die eines `<img>` denen normaler Bilder. Ein HTML-Block mit mehr als 20.000 Zeichen, mehr als 2.000 Tags oder mehr als 32 Verschachtelungsebenen wird nicht gerendert. In Tabellenzellen und im Fließtext bleibt alles jenseits von 32 verschachtelten Ebenen als Quelltext stehen. Von einer HTML-Tabellenzelle werden ausschließlich Ausrichtung sowie Zeilen- und Spaltenspanne bis jeweils maximal 1.000 gelesen.
- Der Inhalt eines Dokuments verhindert weder das Öffnen noch blockiert er den Editor. Tausendfach verschachtelter Text (Blockzitate in Blockzitaten, Listen in Listen, Hervorhebungen in Hervorhebungen, Klammern in Klammern innerhalb eines Codeblocks, eckige Klammern im Front-Matter-YAML, ungeschlossene HTML-Tags) kann je nach Rechner den Aufrufstack des Parsers erschöpfen und Laufzeiten verursachen, die weit schneller wachsen als der Text. Drei Schutzgrenzen fangen dies ab: Block-in-Block-Verschachtelungen enden bei 100 (`nesting.ts`), wie in der VS-Code-Markdown-Vorschau. Verschachtelte Inline-Darstellungen enden bei 32 Ebenen. Und die Parser laufen durch eine Schutzschicht (`parseGuard.ts`): Ein Abschnitt, bei dem ein Parser fehlschlägt oder einen zu tiefen Baum liefert, wird als unformatierter Text angezeigt, während der Rest normal weiterarbeitet (siehe [bekannte Einschränkungen](#bekannte-einschränkungen)).
- Die Editorseite führt ausschließlich Skripte aus dem eigenen Erweiterungsordner aus: Die Content Security Policy verbietet `eval` und Skripte fremder Herkunft; das einzige eingebettete Skript ist der Loader der Erweiterung, autorisiert über eine pro Seite zufällig erzeugte Nonce.
- Mermaid-Diagramme werden im Modus `strict` gezeichnet: ohne Skripte und ohne Klickaktionen. PlantUML-Diagramme erscheinen als Bild, und die Engine liest weder Dateien noch URLs: Ein `!include` auf eine Datei, eine URL oder eine nicht im Paket enthaltene Bibliothek schlägt sofort fehl.
- Formeln werden von KaTeX ohne Befehle gerendert, die aus der Formel hinausgreifen: Links, Bilder, HTML-Klassen und -Stile (`\href`, `\url`, `\includegraphics`, `\htmlClass` und Verwandte) werden nicht ausgeführt; stattdessen erscheint der Befehlsname in der Fehlerfarbe. Die maximale Größe innerhalb einer Formel ist begrenzt, und eine Formel mit mehr als 10.000 Zeichen wird nicht gerendert. Die KaTeX-Schriftarten sind im Stylesheet eingebettet, und die Seite erlaubt ausschließlich auf diese Weise geladene Schriftarten (`font-src data:`): Es wird nichts aus Dateien gelesen oder aus dem Netz geladen.
- Beim Ziehen und Ablegen nutzt die Erweiterung ausschließlich die mitgeführten Drag-Daten. Sie lädt weder Seitentitel aus dem Internet noch kopiert oder speichert sie Dateien.
- Abgesehen vom Dokument selbst schreibt die Erweiterung nur in vier Fällen eine Datei: beim Einfügen eines Bildes, Videos oder Audios sowie beim HTML-Export, PDF-Export oder Speichern eines Diagramms als Bild an dem von Ihnen im Speicherdialog gewählten Ort. Für die PDF-Erstellung verwendet sie außerdem einen temporären Ordner, den sie danach löscht. Beim Einfügen speichert sie ausschließlich Medien mit passender Medien-Dateiendung am durch VS Code konfigurierten Zielort (standardmäßig neben dem Dokument) und überschreibt keine vorhandene Datei, außer `markdown.copyFiles.overwriteBehavior` verlangt dies. Ein Name aus der Zwischenablage kann niemals das Zielverzeichnis bestimmen. In einem nicht vertrauenswürdigen Arbeitsbereich wird ausschließlich innerhalb des Arbeitsbereichs und niemals über symbolische Links gespeichert; ist der konfigurierte Ordner unzulässig, landet die Datei neben dem Dokument. Der Pfad jeder geschriebenen Datei wird im Bereich **Ausgabe** protokolliert.
- Eingefügter formatierter Text wird rein als Daten gelesen und in Markdown konvertiert. Darin enthaltene Skripte, Styles und Bilder werden weder ausgeführt noch geladen, und von Links bleiben nur `http`, `https` und `mailto`.
- Für Dateivorschläge in Linkadressen liest die Erweiterung immer nur einen Ordner auf einmal — und ausschließlich Projektordner sowie den Dokumentordner: Ein Pfad außerhalb davon (`../` über den Projektordner hinaus, ein anderes Laufwerk, ein URL-Schema) zeigt nichts an. Vom Gelesenen erhält der Editor lediglich Datei- und Ordnernamen sowie bei anderen Markdown-Dokumenten deren Überschriften. Die `/`-Liste fordert von der Erweiterung nur drei Aktionen an: Tabelle einfügen, Diagramm einfügen und Link zu Dokument einfügen.
- Unterstrichene Hinweise stammen von anderen in Ihrem VS Code installierten Erweiterungen. Diese Erweiterung zeigt sie lediglich an und wendet auf Ihren Wunsch die von der anderen Erweiterung angebotene Korrektur an.
- Die Erweiterung beschreibt nur eine einzige VS-Code-Einstellung, nämlich `workbench.editorAssociations` des Benutzers, und das ausschließlich dann, wenn Sie einen der beiden Standardeditor-Befehle ausführen. Sie verändert nur Zuordnungen für Markdown-Dateiendungen und keine anderen. Arbeitsbereichseinstellungen werden niemals beschrieben.
- Die Erweiterung schreibt nur auf Ihre Anforderung in die Zwischenablage: **Linkadresse kopieren** im Kontextmenü schreibt nur diese Adresse, und **Als formatierten Text kopieren** schreibt den kopierten Abschnitt als formatierten Text sowie als sein ursprüngliches Markdown. Damit VS Code das Kontextmenü aufbauen kann, meldet die Seite den Editormodus, ob der Klick im Text oder auf einem gerenderten Block lag, und über einem Link dessen Zieladresse. All dies verbleibt auf Ihrem Rechner.
- Der von **Als formatierten Text kopieren** erzeugte formatierte Text wird von der Erweiterung ausschließlich aus Elementen einer festen Positivliste aufgebaut. Dokumenttext wird stets als reiner Text eingesetzt, niemals als eigenes HTML; bei Adressen sind nur `http`, `https` und `mailto` zugelassen. Es werden keine Bilder gelesen oder eingebettet, und es wird nichts über das Netzwerk geladen.
- Wortanzahl und synchronisiertes Scrollen laufen vollständig lokal auf dem bereits geöffneten Dokument: Darüber hinaus wird nichts gelesen.
- Ein als Bild gespeichertes Diagramm wird lokal gerendert und nur dort abgelegt, wo Sie es auswählen. Das SVG durchläuft dieselbe Bereinigung wie die Ansicht im Editor (keine Skripte, keine Klickaktionen, keine ausführbaren Adressen), weil ein allein im Browser geöffnetes SVG kein eingebettetes Bild in einer Webseite ist. Vor dem Schreiben prüft die Erweiterung, dass die Rückgabe tatsächlich gültiger SVG-Text oder PNG-Bytes innerhalb eines Größenlimits sind.
- **Als HTML exportieren** erstellt die Seite lokal und speichert sie ausschließlich am gewählten Ort. Um Bilder einzubetten, liest die Erweiterung ausschließlich die vom Dokument verwendeten Bilder (anhand der Dateiendung) aus Projekt- und Dokumentordner — bis zu 8 MB pro Bild und 48 MB insgesamt — und nur während eines von Ihnen gestarteten Exports. Es wird nichts aus dem Netz geladen: Ein Webbild behält nur seine URL und wird erst vom Browser des Betrachters geladen. Die HTML-Seite wird von der Erweiterung selbst aus Elementen einer festen Liste und reinem Dokumenttext generiert; sie enthält kein Skript und setzt eine Content Security Policy, die weder Skripte noch Formulare, Frames oder Netzwerkverbindungen zulässt, sowie bei Schriftarten ausschließlich eingebettete Daten. Diagramme werden als skriptfreie Bilder eingebettet und Formeln als durch KaTeX erzeugte, zuvor bereinigte Darstellungselemente ohne ausführbare Inhalte oder Links. Syntaxfarben im Code entstehen durch Markierungen aus einer festen Liste von neun Kategorien; der Code selbst bleibt immer reiner Text.
- **Als PDF exportieren** ist die einzige Stelle, an der die Erweiterung ein anderes Programm startet, und das nur auf Ihren ausdrücklichen Befehl hin:
  - Das Programm ist ein bereits installierter Browser. Er wird an einer festen Liste üblicher Orte gesucht (Chrome, Edge, Chromium und Brave) oder über `ayvumd.pdfBrowserPath` bezogen. Diese Einstellung ist maschinenspezifisch und wird ausschließlich aus Ihren Benutzereinstellungen gelesen: Ein in VS Code geöffnetes Repository kann das Programm nicht vorgeben. Es wird nichts heruntergeladen oder installiert.
  - Der Browser wird direkt über seinen Dateipfad ohne Shell gestartet und erhält ausschließlich die von der Erweiterung übergebenen Optionen sowie drei Pfade innerhalb eines frisch angelegten temporären Ordners, auf den nur Ihr Benutzerkonto zugreifen kann: die HTML-Seite, ein leeres Profil und die Zieldatei. Die Browser-Sandbox bleibt aktiv, es wird kein Steuerungsport geöffnet, und der Browser erhält weder Ihr Profil noch Ihre Cookies, Passwörter oder Erweiterungen.
  - Die übergebene Seite entspricht dem HTML-Export, erstellt durch die Erweiterung ohne Skripte und mit einer noch strengeren Content Security Policy: Sie erlaubt ausschließlich eingebettete Bilder und verweist auf keine lokale Datei Ihres Computers.
  - Der Browser läuft ohne Netzwerkzugriff: Updates, Telemetrie und Synchronisierung sind abgeschaltet, und es werden keine Hostnamen aufgelöst. Einzige Ausnahme ist, wenn `ayvumd.allowRemoteImages` in einem vertrauenswürdigen Arbeitsbereich aktiviert ist: Dann darf er die Webbilder des Dokuments ausschließlich über `https` laden, wie es auch der Editor tut.
  - Der temporäre Ordner wird am Ende gelöscht — bei Erfolg, Fehler, Abbruch oder Zeitüberschreitung (90 Sekunden). Das fertige PDF wird aus ihm an genau den Ort kopiert, den Sie im Speicherdialog gewählt haben.
  - Das PDF speichert nicht, woher es stammt: Es gibt keine Kopf- oder Fußzeile mit dem Dateipfad. Wie jedes von diesen Browsern erzeugte PDF trägt es in den Metadaten Name und Version des verwendeten Browsers.
- Die Ansicht **Dokumentstruktur** zeigt ausschließlich die Überschriften des aktuell im Vordergrund geöffneten visuellen Editors. Darüber hinaus wird nichts gelesen.
- Links öffnen ausschließlich Adressen mit `http`, `https` und `mailto` oder lokale Dateien innerhalb von VS Code.
- Zur Sprachauswahl liest die Erweiterung die VS-Code-Sprache und die Systemregion. Dies verbleibt vollständig auf Ihrem Rechner.

## Bekannte Einschränkungen

- Innerhalb von Listen und Blockzitaten: Ein Block direkt in der Zeile der Listenmarkierung (`- | a | b |`) erscheint als Text. Ebenso erscheint als Text ein mit Tabulator eingerückter Block sowie ein HTML-Block, dessen Zeilen nicht alle gleich beginnen. In einem Blockzitat wird nach einem HTML-Block bis zum Ende des Blockzitats kein Markdown mehr interpretiert: Der Inhalt innerhalb eines klappbaren Abschnitts erscheint dort unformatiert (in einem Listenelement wird er normal interpretiert).
- HTML-Tabellen und -Listen: Eine Leerzeile darin beendet den Block, und alles auf beiden Seiten erscheint als Text — etwa eine Tabelle mit Markdown in den Zellen, das durch Leerzeilen getrennt ist. Sie werden weder Zelle für Zelle noch über Tabellenbefehle bearbeitet. Breiten, Rahmen, Farben, `valign`, Angaben in `<col>` sowie `type` und `value` von Listen werden ignoriert. Eine Zelle direkt in der Tabelle ohne `<tr>` oder eine Liste direkt in einer anderen ohne `<li>` lassen den Block als Text stehen. Eine sehr große Tabelle überschreitet die Grenzen eines HTML-Blocks (20.000 Zeichen oder 2.000 Tags) und wird nicht gerendert.
- HTML: Alles außerhalb der [Liste](#html) wird nicht gerendert, darunter `<span>`, `<center>`, `<font>`, `<hr>`, `<blockquote>`, `<dl>`, `<picture>` sowie Kommentare (`<!-- -->`), die im Quelltext stehen bleiben. Markdown innerhalb eines HTML-Blocks wird nicht geparst, wie bei GitHub. Bei einem `<div align="center">` rund um Markdown-Absätze mit Leerzeilen dazwischen bleiben beide Tags als Text stehen und der Inhalt erscheint ohne Zentrierung. Eine in HTML geschriebene Überschrift (`<h2>`) wird gerendert, erscheint aber nicht in **Gehe zu Überschrift…** und dient nicht als Linkziel. `align` auf einem Bild wird ignoriert. Ein Tag mit `<` innerhalb eines Attributwerts wird nicht geparst. Von benannten Zeichenreferenzen werden nur die gängigsten durch das jeweilige Zeichen ersetzt.
- Auf- und zuklappbare Abschnitte: Steht Text nach `</summary>` in derselben Zeile oder weiterer Inhalt in der Zeile von `</details>`, entsteht kein klappbarer Abschnitt. Offen oder geschlossen ist ein Zustand des Editorfensters, nicht der Datei. Pfeil nach oben und unten springen über die Zusammenfassung eines Abschnitts hinweg (Pfeile nach links und rechts bewegen sich hinein). Das Dreieck erhält keinen Tastaturfokus: Nutzen Sie per Tastatur die Falt-Kürzel. Auf Tastaturen, auf denen die eckigen Klammern nicht an der US-Position liegen, wurden diese Tastenkürzel nur per Simulation geprüft (siehe [Tests](#tests)).
- Abschnitte falten: Nur Überschriften lassen sich falten (Listen, Blockzitate und Codeblöcke nicht), und eine in HTML geschriebene Überschrift (`<h2>`) lässt sich nicht falten. Die Dreiecke erscheinen nur bei Mauszeiger über dem Editor und erhalten keinen Tastaturfokus: Nutzen Sie per Tastatur die Tastenkürzel. Ein gefalteter Abschnitt wächst nicht mit dem Dokument mit: Wird die ihn abschließende Überschrift gelöscht, erscheint der nun zugehörige Teil hinter dem `…`. Beim Tab-Wechsel werden bis zu 2.000 gefaltete Abschnitte gemerkt. Bei einem großen Dokument, das der Editor noch einliest, geben Dreieck, Tasten und Befehle einen Hinweis aus und falten nichts: Wiederholen Sie den Vorgang einfach gleich danach. Die zweistufigen Kürzel (`Strg/Cmd+K Strg/Cmd+0` und `Strg/Cmd+K Strg/Cmd+J`) wurden nicht direkt in VS Code gedrückt: Die Tests rufen die Befehle direkt auf.
- Kontextmenü: **Ausschneiden**, **Kopieren** und **Einfügen** stammen von VS Code und erscheinen immer; im Lesemodus tun **Ausschneiden** und **Einfügen** nichts. Ist `markdown.math.enabled` deaktiviert, verschwindet **Formel einfügen** aus Menüs und Palette; ein selbst zugewiesenes Tastenkürzel führt den Befehl dennoch aus und schreibt die Markierungen, die dann als Text erscheinen. Eine Fußnotennummer wird nicht als Link behandelt. Welche Einträge wo erscheinen, entscheidet VS Code anhand der Manifestbedingungen und der Angaben der Seite zum Klick: Beide Enden sind geprüft, das Menü selbst wird von den Tests jedoch nicht geöffnet (siehe [Tests](#tests)).
- Als formatierten Text kopieren: Formeln, Diagramme und Videos werden als Quelltext übernommen, nicht als Grafik; Projektbilder werden nicht eingebettet; Code-Syntaxfarben und in Markdown angegebene Bildgrößen werden nicht mitgenommen. Wie das Ergebnis aussieht, hängt vom Zielprogramm ab. Das tatsächliche Schreiben in die Zwischenablage wird von den automatischen Tests nicht durchgeführt, und das Einfügen in andere Programme wurde damit nicht geprüft (siehe [Tests](#tests)). Ein über das Menü `…` oder die Palette kopierter und in einen anderen visuellen Editor eingefügter Abschnitt wird wie formatierter Text aus jeder anderen Quelle behandelt: Referenzlinks kehren mit der direkt im Link stehenden Adresse zurück.
- Vergrößerte und gespeicherte Diagramme: Die Schaltflächen auf der Grafik sind für die Maus; per Tastatur nutzen Sie die Befehle bei Cursor im Diagrammcode. Das vergrößerte Diagramm zeigt den Stand zum Zeitpunkt des Öffnens: spätere Eingaben aktualisieren es nicht live. Das gespeicherte Bild nutzt helle Farben und Standardschriftarten statt des Editordesigns; Beschriftungen von Mermaid-Diagrammen werden als Grafiktext statt HTML gezeichnet und können an anderen Stellen umbrechen als im Editor. Ein Diagramm mit mehr als 8.192 Pixeln Seitenlänge — oder zu groß für das Rendering des Browsers — wird als kleineres PNG unterhalb der doppelten Größe oder nur als SVG gespeichert. Der Speicherdialog wird von den automatischen Tests nicht geöffnet (siehe [Tests](#tests)).
- Tausendfach verschachtelter Text:
  - Blöcke in Blöcken (Blockzitat in Blockzitat, Liste in Liste) werden bis zu einer Tiefe von 100 geparst; eine Markierung darüber hinaus bleibt Text. Eine Liste zählt doppelt (Liste und Element): Das entspricht 50 verschachtelten Listen oder 100 Blockzitaten — identisch zum Limit der VS-Code-Markdown-Vorschau. Elemente ohne Unterblöcke (Überschriften, Codeblöcke, Tabellen) werden in beliebiger Tiefe geparst.
  - Im Fließtext werden verschachtelte Hervorhebungen innerhalb von Links oder verschachtelte HTML-Tags bis zu 32 Ebenen gezeichnet; tiefere Ebenen erscheinen so, wie sie geschrieben sind, samt Markierungen. Dasselbe gilt für Überschriftentexte in der Abschnittsliste und der Dokumentstruktur.
  - Ein Codeblock, der sich tiefer als 1.500 Ebenen verschachtelt (etwa Klammer in Klammer), erscheint im Editor und in der exportierten HTML-Seite ohne Syntaxfarben; ein solches Front Matter erscheint als Quelltext. Lange Operatoren- oder Aufrufketten in realem Code bleiben unter diesem Limit und behalten ihre Farben.
  - Ein Dokument, dessen Gesamtbaum 2.000 Ebenen überschreitet (ein Absatz mit tausendfach verschachtelter Hervorhebung oder im Front-Matter-YAML) oder bei dem der Parser fehlschlägt, wird vollständig als einfacher Text ohne gerenderte Elemente und ohne Warnung angezeigt und bleibt bearbeitbar; sobald dies behoben ist, wird wieder normal gerendert. Beim Export und beim Kopieren als formatierter Text wird nicht lesbarer Text unverändert ausgegeben, und die Überschriften einer solchen Datei erscheinen nicht in den Listen.
  - Die Verarbeitungszeit eines Absatzes mit tausenden verschachtelten Hervorhebungszeichen wächst nicht mehr quadratisch mit deren Anzahl: Anstelle der Paarung des Markdown-Parsers setzt die Erweiterung eine Implementierung in linearer Zeit ein (`src/shared/markPairing.ts`), die dieselben Bäume erzeugt. In Unit-Tests auf diesem Mac werden 20.000 Ebenen in einem einzigen Absatz in rund 20 ms geparst; mit der Paarung des Parsers dauerte dies 1,3 s. Innerhalb von VS Code benötigt jeder getippte Buchstabe in einem solchen Absatz rund 16 ms; mit der Paarung des Parsers reagierte der Editor im selben Test nicht mehr rechtzeitig. Was weiterhin quadratisch wächst, stammt vom Parser selbst und blieb unverändert: tausende aufeinanderfolgende Links im selben Absatz (etwa 0,15 s bei 10.000, 0,5 s bei 20.000 und 2 s bei 40.000) sowie tausende ungeöffnete/unterminierte Hervorhebungszeichen gefolgt von unpaarigen schließenden eckigen Klammern (0,3 s bei 20.000 Zeichen insgesamt, 1,1 s bei 40.000) bei jedem erneuten Parsen des Absatzes. Bei einem Link pro Absatz bleibt die Zeit linear zur Textlänge.
- Als HTML exportieren: Die Codefarben gehören zur Seite und nicht zum VS-Code-Design und folgen den vom Editor gefärbten Kategorien (hinzugefügte und entfernte Zeilen eines `diff` haben beispielsweise in beiden keine Farbe). Ein Codeblock über 1.500 Verschachtelungsebenen bleibt wie im Editor ungefärbt. Links auf andere Dokumente verweisen auf die Markdown-Datei, nicht auf eine exportierte HTML-Seite davon. Ein mit `/` beginnender Pfad bleibt wie geschrieben: Er funktioniert auf einer Website mit Projektwurzel, nicht bei einer lokal von der Festplatte geöffneten Datei. Ein Bild über dem Größenlimit oder außerhalb des Mengenlimits bleibt als Pfad stehen und verschwindet, wenn die HTML-Datei ohne das Bild verschoben wird; dasselbe gilt für Videos, die niemals eingebettet werden. Nach 200 Bildern, 200 Diagrammen oder 2.000 Formeln bleiben weitere als Pfad oder Quelltext stehen. Beschriftungen von Mermaid-Diagrammen werden als Grafiktext statt HTML gezeichnet und können anders umbrechen als im Editor. Eine Seite mit Formeln wird durch Stylesheet und Schriftarten rund 0,4 MB größer; in Programmen, die Stylesheets ignorieren (manchen E-Mail-Clients), erscheinen Formeln als Zeichenfolgen. Speicherdialog und Browseröffnung werden von den automatischen Tests nicht durchlaufen (siehe [Tests](#tests)).
- Als PDF exportieren: Erfordert einen Chromium-basierten Browser (Chrome, Edge, Chromium, Brave) auf dem Rechner, auf dem die Erweiterung läuft; Safari und Firefox werden nicht unterstützt. In einem Remote-Fenster (SSH, WSL, Container) ist dies der Remote-Rechner, der meist keinen Browser hat. Getestet wurde unter macOS mit Chrome; unter Windows und Linux sind Pfade und Aufruf durch Unit-Tests abgedeckt, der Befehl wurde dort aber nicht ausgeführt, und ein als Sandbox-Paket (Snap, Flatpak) installiertes Chromium kann den temporären Ordner unter Umständen nicht lesen. Links auf andere Projektdateien werden zu reinem Text, und ein Bild jenseits der Limits erscheint über seinen Alternativtext. Ränder und Fußzeile mit Seitenzahl sind fest; die Seitenzahl erscheint nur in neueren Browsern (in Chrome ab Version 131). Es gibt weder ein PDF-Lesezeichenverzeichnis noch eine Kopfzeile. Speicherdialog und Öffnen-Schaltfläche werden von automatischen Tests nicht ausgeführt.
- Dokumentstruktur: Ausgewählt wird der Abschnitt am oberen Rand des Editors, nicht die Cursorposition, und sie ändert sich nur beim Scrollen oder Springen zu einer Überschrift. Eine in HTML geschriebene Überschrift (`<h2>`) erscheint nicht im Baum, ebenso wenig wie in **Gehe zu Überschrift…**. Die Ansicht existiert nur, solange ein visueller Editor geöffnet ist, und ihre Darstellung (Symbole, Einrückung) entspricht der von VS Code.
- Synchronisiertes Scrollen: Führt der visuelle Editor, tastet sich der Text-Editor durch Korrektur seiner eigenen Position an die exakte Zeile heran, was direkt nach dem Scrollen als ein bis zwei kleine Sprünge erscheinen kann. In einem mehrzeiligen Absatz kann die Stelle bis auf eine Bildschirmzeile abweichen; innerhalb einer Tabelle oder eines Diagramms ist es eine anteilige Position, keine exakte Zeile. Näherungsweise sind auch das Dokumentende (der Text-Editor scrollt nicht darüber hinaus), ein Text-Editor mit weniger als etwa zehn sichtbaren Zeilen sowie ein Text-Editor mit sichtbaren gefalteten Abschnitten, bei dem die Korrektur ausbleibt und das Ziel innerhalb eines gefalteten Bereichs landen kann. Bei aktivierten fixierten Überschriften (`editor.stickyScroll`) ist die exakte Zeile die erste des Editorbereichs, und VS Code zeichnet die Überschriften darüber. Unmittelbar nach einer Größenänderung eines visuellen Editors (etwa beim Teilen des Fensters) wird sein Scrollen einen Augenblick lang nicht weitergegeben. Geprüft wurde mit zwei Spalten nebeneinander; Mausrad und Bildlaufleiste werden von den Tests nicht verwendet.
- Wortanzahl: Wird zeilenweise ohne den Markdown-Parser berechnet, damit sie bei großen Dokumenten kaum Rechenzeit kostet. Inline-Code (zwischen Backticks) und Inline-Formeln zählen nach den enthaltenen Wörtern; Text innerhalb von HTML-Tags zählt mit. Die Lesezeit ist eine Schätzung mit 200 Wörtern pro Minute ohne Einstellmöglichkeit für eine andere Geschwindigkeit.
- Formeln: Eine Leerzeile beendet eine noch ungeschlossene eigenständige Formel, deren Zeilen dann als Text stehen bleiben (in der VS-Code-Vorschau zieht ein unpaariges `$$` den Rest des Dokuments mit); innerhalb einer Formel gibt es daher keine Leerzeilen. Eine Fließtextformel mit mehr als 4.000 Zeichen oder jede Formel mit mehr als 10.000 Zeichen erscheint als Text. Ein in einer Formel definiertes Makro (`\newcommand`, `\def`) gilt nur dort: Für alle Formeln verwenden Sie `markdown.math.macros`. In der Zeile einer Listenmarkierung (`- $$`) bleibt eine Blockformel als Text stehen. KaTeX-Fehlermeldungen sind auf Englisch. Beim Kopieren eines Abschnitts mit Formel wird deren Quelltext kopiert, nicht die Grafik.
- PlantUML: Das Layout nutzt PlantUMLs eigene Anordnung und nicht Graphviz, sodass es vom Ergebnis eines lokal installierten PlantUML abweichen kann. Von der Standardbibliothek sind nur Themes, Emojis und OpenIconic-Symbole enthalten; weitere Pakete (etwa C4) stehen nicht zur Verfügung. Einige Diagrammtypen existieren in dieser Engine nicht, und die Fehlermeldung erscheint anstelle der Grafik. Text in einer PlantUML-Grafik ist nicht markierbar.
- Video: VS Code gibt kein WebM (VP8, VP9), AV1 oder MPEG-4 Part 2 wieder; H.264 in `.mp4` und `.mov` funktioniert. Getestet wurde mit Videos ohne Tonspur.
- Ziehen und Ablegen: Dateien von außerhalb des Projekts werden nicht angenommen. Einfügen akzeptiert sie und speichert die Datei.
- Einfügen: Rückgängigmachen löscht die gespeicherte Datei nicht. Audio wird als Link ohne Player eingefügt. Bei der Umwandlung von formatiertem Text gehen Farben, Schriftarten und Schriftgrößen verloren, verbundene Tabellenzellen werden zu leeren Zellen, und in Webseiten eingebettete Bilder werden nicht übernommen.
- Hinweise anderer Erweiterungen: Erscheinen nicht innerhalb gerenderter Tabellen, Diagramme und Videos. Die in VS Code eingebaute Rechtschreibprüfung für Textfelder wird im Editor nicht verwendet.
- Front Matter: Kommentare erscheinen nicht in der Tabelle; YAML abseits einfacher Felder (Referenzen, Typen, einzeilige Gruppen, Listen von Gruppen) wird unverändert als Text angezeigt und bearbeitet; `yes`, `no`, `on` und `off` werden nicht zu Kontrollkästchen; ein ohne Anführungszeichen getippter Wert wird von YAML als Wahrheitswert, Zahl oder Datum gelesen, sofern er diese Form hat.
- Fußnoten: Beim Bearbeiten steht die Fußnote dort, wo sie geschrieben wurde; gesammelt am Dokumentende wie bei GitHub erscheint sie im Lesemodus, in der exportierten HTML-Seite, im PDF und beim Kopieren als formatierter Text. Eine unreferenzierte Fußnote sowie die zweite Fußnote gleicher Bezeichnung verbleiben immer an ihrer ursprünglichen Stelle. Im Lesemodus am Ende gesammelt sind Fußnoten für den Cursor nicht erreichbar, und die Editorsuche findet ihren Text weiterhin in den ausgeblendeten Zeilen ohne sichtbare Markierung; ein Blockzitat in einer Fußnote erscheint ohne Balken und eine Überschrift in normaler Textgröße. In sehr langen Dokumenten landen Fußnoten jenseits des bereits geparsten Bereichs (der Editor parst rund 100.000 Zeichen über das Sichtbare hinaus) erst dann in der Endliste, wenn sie geparst werden — beim Scrollen dorthin oder beim Klick auf einen Verweis, der bis zum Dokumentende parst; dauert dies länger als eine Sekunde, springt der Klick an die Stelle, an der die Fußnote geschrieben steht. Innerhalb einer Fußnote erscheinen Tabellen, Diagramme, Blockformeln, Videos und HTML-Blöcke ungerendert als Text; in der exportierten HTML-Seite und beim Kopieren als formatierter Text erscheinen sie wie im restlichen Dokument. Ein nur durch Einrückung gebildeter Codeblock direkt unterhalb einer Fußnote wird wie bei GitHub zu einem Absatz der Fußnote: Trennen Sie beide durch einen weiteren Absatz oder nutzen Sie Backticks. Eine innerhalb eines HTML-Blocks oder einer Blockformel geschriebene Fußnote ist Text des Blocks, der Verweis darauf erscheint aber dennoch als Nummer. Per Tastatur gilt **Gehe zu Fußnote** für den Verweis oder die Fußnote am Textcursor: In einer gerenderten Tabellenzelle und im Lesemodus erfolgt das Springen mit der Maus. `F12` ist die VS-Code-Taste für „Gehe zu Definition“; für eine andere Taste nutzen Sie die **Tastenkombinationen** von VS Code (`ayvumd.goToFootnote`).
- Inhaltsverzeichnis: Folgt Eingaben in diesem Editor knapp eine Sekunde nach dem letzten Tastenanschlag. Änderungen durch Rückgängig/Wiederholen, einen anderen Editor derselben Datei oder ein externes Programm aktualisieren es nicht sofort: Dies geschieht erst beim nächsten Tastenanschlag oder durch den Befehl. Ebenso erfolgt keine automatische Aktualisierung im Lesemodus, in schreibgeschützten Dokumenten oder in Dokumenten, die nicht innerhalb von 30 ms vollständig geparst werden: Nutzen Sie dort den Befehl. Rückgängig direkt nach einer automatischen Aktualisierung macht zuerst die Aktualisierung rückgängig und erst danach die eigene Eingabe; nach dem Rückgängigmachen schreibt sich das Inhaltsverzeichnis nicht von selbst erneut. Es werden Überschriften aller Ebenen aufgenommen, ohne Option zur Tiefenbegrenzung. Markierungen innerhalb einer Liste oder eines Blockzitats werden nicht erkannt. In einem großen Dokument, das der Editor noch liest, gibt der Befehl einen Hinweis aus und schreibt nichts: Führen Sie ihn gleich danach erneut aus.
- Vorschläge beim Tippen: Direkt nach der Markierung eines Listeneintrags bietet `/` weder Tabelle noch Diagramm oder Formel an, und die entsprechenden Einfügebefehle schreiben sie unterhalb der Liste außerhalb davon: Innerhalb eines Listenelements gehören sie in eine eingerückte Zeile (siehe [Vorschläge beim Tippen](#vorschläge-beim-tippen)). Das Inhaltsverzeichnis wird immer am Zeilenanfang außerhalb von Listen und Blockzitaten geschrieben. Die Sprachliste erscheint nur mit dem Cursor am Ende des ersten Wortes nach dem Begrenzer und enthält die vom Editor hervorgehobenen Sprachen: Unbekannte Namen stehen nicht darin, können aber dennoch getippt werden. Für eine Datei mit Leerzeichen im Namen tippen Sie den Namensanfang und wählen aus der Liste: Außerhalb von `<` und `>` beendet ein Leerzeichen die Adresse, und getipptes `%20` wird nicht gegen Dateinamen abgeglichen. Beim Anlegen einer neuen Fußnote springt der Cursor in die Fußnote am Dokumentende; `Strg/Cmd+Klick` auf die Nummer davor zeigt die Textstelle wieder an, während der Cursor in der Fußnote bleibt, bis Sie dorthin klicken, wo Sie weiterschreiben möchten.
- Breite Tabellen: Ein Wort ohne Leerzeichen (eine URL, ein Name mit Punkten) verbreitert die gesamte Spalte, sodass die Tabelle seitlich scrollt; Daten und Wörter mit Bindestrich brechen am Bindestrich um. Bei geöffneter Zelle wird ein zu langes getipptes Wort zunächst umgebrochen, bis die Zelle geschlossen wird; erst dann verbreitert sich die Spalte. In einer Tabelle innerhalb der Textbreite verteilt das Öffnen einer Zelle mit langem Link die Spalten noch neu, solange sie offen ist.
- Tabellen sortieren: Alleinstehende `1,234` und `1.234` sind mehrdeutig und folgen der Konvention der VS-Code-Sprache (im Deutschen Komma für Dezimalstellen und Punkt für Tausender). Daten werden nur bei vorangestelltem Jahr korrekt sortiert (`2024-03-01`). Einheiten werden nicht umgerechnet: `900 MB` steht hinter `1,5 GB`. Das Verschieben einer Spalte in einer Tabelle ohne äußere Pipe-Zeichen schreibt die Leerzeichen der beiden getauschten Zellen neu.
- Front-Matter-Felder und Tabellenzellen: Bei geöffnetem Feld verbleibt `Strg/Cmd+Z` im Feld und macht nichts im Dokument rückgängig. Ob die Taste innerhalb des Feldes Eingaben rückgängig macht, wurde in VS Code nicht geprüft; `Esc` verwirft alle Eingaben darin. Der Dokumentverlauf gilt wieder, sobald das Feld geschlossen ist.
- Sehr große Dokumente: Das Tippen wird umso langsamer, je mehr Text vor dem Cursor liegt. In einem Dokument mit 20.000 Zeilen dauert jeder Buchstabe 3 bis 5 ms; bei 100.000 Zeilen (3,4 MB) sind es 5 ms in der Mitte und 23 ms am Dokumentende — mehr als ein Bildschirmframe. Fast diese gesamte Zeit stammt vom Markdown-Parser der Editorbibliothek, der bei jeder Änderung alle bereits gelesenen Blöcke durchläuft (knapp 3 ms bei 20.000 Zeilen) und am Ende eines 100.000-Zeilen-Dokuments die ihm zugestandenen 20 ms ausschöpft. Was der Editor selbst bei jeder Änderung berechnet (die Liste der Tabellen, Diagramme und Abschnitte sowie die Zählung der Baumebenen für das 2.000-Ebenen-Limit), kostet am Ende eines 20.000-Zeilen-Dokuments weniger als 1 ms (siehe [Effizienz](#effizienz)). Unmittelbar nach einem Sprung an eine entfernte Stelle eines so großen Dokuments dauern die ersten Buchstaben rund 22 ms je Anschlag, bis der Parser dort angelangt ist.
- Codeblöcke: Syntaxfarben erscheinen beim ersten Codeblock einer bekannten Sprache auf einer Seite einen Augenblick nach dem Text, weil die Sprachdatei erst dann nachgeladen wird (in Messungen nach 40 bis 100 ms).
- Standardeditor: Ist der visuelle Editor als Standard gesetzt, öffnet jede Anforderung mit Zeilennummer das Dokument am Anfang. Dies wurde mit dem VS-Code-Befehl zum Öffnen einer Datei bei einer Zeile geprüft; Klicks auf ein Suchergebnis oder im Bereich „Probleme“ nutzen denselben Weg, wurden aber nicht manuell getestet.
- Editorwechsel: Die Position bleibt über die Schaltflächen und Befehle der Erweiterung erhalten. **Editor erneut öffnen mit…** und **Öffnen mit…** von VS Code laufen nicht über sie. Es wird nur die Hauptauswahl übertragen: weitere Cursor gehen verloren. Liegt die oberste Zeile des Text-Editors innerhalb einer Tabelle, eines Diagramms oder eines Videos, zeigt der visuelle Editor die gesamte Grafik ab ihrem Anfang.
- Die Editorsuche ersetzt innerhalb dieses Editors die eingebaute Suche von VS Code.
- Sprachen: Die Texte auf Spanisch, Französisch, Deutsch und Italienisch folgen dem VS-Code-Vokabular in diesen Sprachen, wurden jedoch nicht von Muttersprachlern gegengelesen.
- Getestet unter VS Code 1.147 und 1.148 für macOS (Apple Silicon). Die Erweiterung enthält keinen nativen Code, sodass dasselbe Paket unter Windows, Linux und macOS (Intel oder ARM) läuft; diese anderen Kombinationen wurden jedoch noch nicht praktisch erprobt.

## Entwicklung

Voraussetzungen: Node.js 22.12 oder neuer sowie npm.

```sh
npm run deps            # installiert Abhängigkeiten (npm ci)
npm run typecheck       # Typprüfung
npm test                # Unit-Tests
npm run test:coverage   # dieselben Tests mit Codeabdeckung pro Datei in src/
npm run build           # erzeugt dist/ (Entwicklung, mit Source Maps)
npm run harness         # Teststand: der Editor in einem normalen Browser unter http://127.0.0.1:5179/
npm run e2e             # Tests innerhalb des lokal installierten VS Code
npm run package         # erzeugt Produktions-dist/ und ayvumd-<Version>.vsix in diesem Ordner
```

Um die Erweiterung direkt aus dem Quelltext zu testen, öffnen Sie diesen Ordner in VS Code und starten Sie **Ausführen und Debuggen → Run Extension** (`F5`).

`AYVUMD_DIST` lenkt Build, Teststand und VS-Code-Tests in einen anderen Ausgabeordner um, ohne `dist/` anzutasten. Das ist nützlich, um weiterzuarbeiten, während ein VS-Code-Fenster bereits aus `dist/` geladen ist:

```sh
AYVUMD_DIST=/pfad/zu/dist-dev npm run build
AYVUMD_DIST=/pfad/zu/dist-dev npm run harness
AYVUMD_DIST=/pfad/zu/dist-dev npm run e2e
```

Zur Installation des Pakets: **Erweiterungen → … → Aus VSIX installieren…** oder `code --install-extension ayvumd-<Version>.vsix`. Wird VS Code durch eine Organisation verwaltet, die zulässige Erweiterungen einschränkt (`extensions.allowed`), lehnt es das Paket ab, bis die Erweiterung freigegeben ist.

### Tests

`npm test` führt die Unit-Tests ausschließlich mit Node aus. `npm run e2e` öffnet ein VS-Code-Fenster mit eigenem Profil und Erweiterungsordner in einem temporären Verzeichnis und prüft den Editor im realen Einsatz: Tippen, Tabellen (inklusive Verschieben, Sortieren und Seitwärtsscrollen breiter Tabellen), Front Matter, Hervorhebungen, Fußnoten, HTML und klappbare Abschnitte, HTML-Tabellen und -Listen, Blöcke in Listen und Blockzitaten, tiefer als hervorgehobenen Code verschachtelten Code, tausendfach verschachtelte Zitate, Listen und Hervorhebungen, Inhaltsverzeichnis, das Falten von Abschnitten über Überschriften, die Einträge und Aktionen des Kontextmenüs, Wortanzahl, synchronisiertes Scrollen zwischen beiden Editoren und zwischen zwei visuellen Editoren, Kopieren als formatierter Text, HTML- und PDF-Export, Dokumentstruktur in der Seitenleiste, Diagramme, Formeln, Links, Vorschläge beim Tippen, Video, Ziehen und Ablegen, Einfügen, Überschriften, Hinweise anderer Erweiterungen, Klammerpaare und Mehrfachcursor, Befehle, Standardeditor, Wechsel zwischen beiden Editoren, Speichern, Änderungen durch externe Programme, ein 20.000-Zeilen-Dokument sowie die Texte in jeder Sprache. Ihre eigenen Einstellungen, Erweiterungen, offenen Fenster und Zwischenablage bleiben unangetastet: Alles, was die Tests in Einstellungen schreiben, landet im Wegwerfprofil und im temporären Ordner.

Die Unit-Tests sind so geschrieben, dass sie nicht von der Geschwindigkeit des Rechners abhängen. Tests zur Absicherung gegen langsam zu parsende Eingaben (Dateimuster, HTML, Drag-Daten) messen die vom Test verbrauchte CPU-Zeit statt der verstrichenen Wanduhrzeit, die auf einer ausgelasteten Maschine größtenteils Wartezeit ist. Und Tests, die ein Dokument ändern und die Reaktion des Editors prüfen, wenden die Änderung erneut an, falls der Markdown-Parser im Zeitbudget von 20 ms pro Änderung nicht fertig wurde: Bei verzögertem Parser wird ein Abschnitt, dessen letzte Zeile von einem anderen Editor geschrieben wurde, erst später erkannt und bleibt zunächst wie geschrieben stehen statt zu öffnen (hier getippt öffnet er immer, da der Cursor darin steht).

| Befehl | Wirkung |
|---|---|
| `npm run e2e` | Testet die Arbeitskopie (führen Sie zuvor `npm run build` aus). |
| `npm run e2e -- --coverage` | Dasselbe, gefolgt von der Codeabdeckung in VS Code und der Editorseite. |
| `npm run e2e -- --profile=ordner` | Dasselbe und speichert in `ordner` die CPU-Profile der Editorseiten: je eine `.cpuprofile`-Datei (mit Chromium DevTools zu öffnen) für den Seitenstart und für jeden vom Test markierten Abschnitt wie das Tippen im großen Dokument. Zeitlimits entfallen, da Profiling verlangsamt. Nicht mit `--coverage` kombinierbar. |
| `npm run e2e -- --vsix` | Testet das Paket: prüft den Inhalt der `.vsix`, entpackt in einen temporären Ordner und testet diese Kopie. |
| `npm run e2e -- --vsix --install` | Dasselbe gegen die von VS Code selbst in ein Wegwerfprofil installierte Kopie. |
| `npm run e2e -- --only=wörter` | Führt nur Tests aus, deren Name diese Wörter enthält; mehrere Suchbegriffe werden durch einen senkrechten Strich getrennt (`--only="ein teil\|anderer teil"`). |
| `npm run e2e -- --focus` | Wartet vor Testbeginn darauf, dass das geöffnete VS-Code-Fenster den Systemfokus erhält (hineinklicken). |
| `npm run e2e -- --display=pointer` | Belässt das Testfenster dort, wo VS Code es öffnet: auf dem Monitor des Mauszeigers. |
| `npm run e2e -- --keep` | Behält den temporären Ordner (Profil und Logs); mit `--coverage` wird auch ein Protokoll der Seitenaktivität gesichert. |
| `npm run e2e -- --trace` | Wie `--keep`, zusätzlich mit den ausführlichsten VS-Code-Logs. |

Die Tests für Rückgängig/Wiederholen sowie für Kürzel, die VS Code an den Editor weiterreicht (`Strg/Cmd+Umschalt+O` und `Strg/Cmd+.`), erfordern, dass das Testfenster den Systemfokus besitzt, da VS Code diese Befehle und Tasten anhand des Tastaturfokus weiterleitet. Ohne Fokus werden sie übersprungen und die Ausgabe nennt ihre Zahl; mit `--focus` und einem Klick ins Fenster laufen sie durch.

Der Test für das große Dokument protokolliert am Ende des Laufs Öffnungszeit sowie Tippdauer je Buchstabe am Anfang, in der Mitte und am Ende und schlägt fehl, wenn ein Buchstabe 16 ms überschreitet. Eine Messung über dem Limit wird vor dem Fehlschlagen einmal wiederholt: Unmittelbar nach dem Sprung in die Mitte oder ans Ende warten die ersten Anschläge auf den Markdown-Parser (die Bibliothek wendet pro Änderung bis zu 20 ms dafür auf, was rund 22 ms ergibt), und auch andere laufende Programme können bremsen. Das Protokoll nennt solche Fälle sowie ob das Testfenster im Hintergrund lag. Für andere Dokumentgrößen ohne diese Grenzwerte: `MVE_E2E_LONG_LINES=100000 npm run e2e -- --only="long document"`.

Der Seitenladetest öffnet und schließt sechs Mal zwei kleine Dokumente — eines nur mit Text, eines mit einem Codeblock — und misst ab Ladebeginn, wann das Seitenskript eintraf, wann es fertig lief und wann das Dokument erschien: den ersten Durchlauf separat und den Median der fünf übrigen. Eine Seite wird bei jedem Sichtbarwerden ihres Tabs neu aufgebaut; dies sind also die Kosten eines Tab-Wechsels.

Das Testfenster muss außerdem tatsächlich gezeichnet werden. Minimiert, verdeckt oder auf einem anderen Schreibtisch (etwa hinter einer Vollbild-App) weist VS Code dem Editor keine Größe zu, sodass Tests, die Positionen auf der Seite prüfen, nichts messen können. Ein Test, der auf diese Bedingung trifft, wird samt Begründung als übersprungen gezählt; für einen vollständigen Durchlauf lassen Sie das Fenster sichtbar.

Maus- und Tastatureingaben im Testfenster erreichen die getesteten Editoren: Scrollen, Klicken oder Tippen während eines Durchlaufs kann einen Test ohne echten Fehler zum Scheitern bringen (der Test zum synchronisierten Scrollen prüft etwa bei jedem Schritt die Position beider Editoren). VS Code öffnet Testfenster auf dem Monitor mit dem Mauszeiger und akzeptiert weder über Einstellungen noch über Kommandozeilenparameter einen anderen Ort. Auf einem Mac mit internem Bildschirm und externem Monitor (etwa einem Laptop mit Zweitmonitor) verschiebt das Skript das Fenster daher sofort nach dem Start auf den anderen Monitor — aus dem Weg und stets in gleicher Größe (1440 × 900 oder maximal passend) — und gibt in der Ausgabe an, wo es platziert wurde. Dafür wird die Testinstanz von VS Code mit `--remote-debugging-pipe` gestartet: dem Chromium-Debugging-Protokoll über zwei Pipes, die nur das Skript sieht, ohne einen Port zu öffnen. Bei `--coverage`, das bereits einen Debug-Port auf `127.0.0.1` öffnet, wird das Fenster über diesen Port verschoben, da VS Code bei Angabe beider Optionen nur die Pipes öffnet. Die Seite verschiebt ihr eigenes Fenster mit der Fensterverwaltungs-Berechtigung, die nur für den Moment des Aufrufs erteilt und direkt wieder entzogen wird. Bei nur einem Monitor, ohne internes Display sowie unter Windows und Linux bleibt das Fenster dort, wo VS Code es öffnet; `--display=pointer` erzwingt dies in jedem Fall.

Was die Tests innerhalb von VS Code nicht abdecken:

- **Echtes Ziehen und Ablegen.** Die Tests übergeben dem Editor exakt dieselben Daten, die Explorer und Browser beim Ziehen liefern, doch das Ablegen löst der Test aus, nicht die Maus.
- **Echtes Einfügen.** Ebenso übergeben die Tests das Einfüge-Ereignis samt reinem Text, formatiertem Text und Dateien wie aus der Zwischenablage. Ein echtes `Strg/Cmd+V` mit einem vom Betriebssystem kopierten Screenshot drücken sie nicht.
- **Echte Maus und Tastatur in Tabellen und im Front Matter.** Die Tests senden Klick- und Tastaturereignisse an die Seite und tippen über den Browserschnittstellen-Befehl zur Texteingabe. Alles, was vom echten Fokus abhängt (Klick außerhalb eines Feldes zum Speichern, `Enter` für Zeilenumbruch in mehrzeiligem Text, `Leertaste` auf einem Kontrollkästchen, `Enter` auf einem Menüeintrag), wurde manuell im Teststand in einem Browser geprüft und nicht innerhalb von VS Code. Dasselbe gilt für den Klick auf eine Fußnotennummer: mit echter Maus nur im Teststand. Und für die Vorschlagsliste: In VS Code tippen die Tests, senden die Navigationstasten samt `Strg+Leertaste` an die Seite und prüfen Anzeige sowie geschriebenen Text; mit echter Tastatur nur im Teststand. Ob Betriebssystem oder VS Code `Strg+Leertaste` abfangen, bevor es die Seite erreicht, wurde nicht geprüft. Dasselbe gilt für `Alt+↑` und `Alt+↓` in einer Tabellenzelle: In VS Code senden die Tests diese Tasten an die Seite; physisch gedrückt wurden sie nur im Teststand in einem Browser unter macOS.
- **Tastaturen anderer Betriebssysteme.** Die Tests senden die Tasten zum Falten und Auffalten so, wie sie das ausführende System erzeugt. Für andere Systeme gibt es den Teststand: Aufgerufen als `http://127.0.0.1:5179/?platform=Win32` (oder `?platform=Linux%20x86_64`) gibt sich die Seite als dieses System aus und verwendet dessen Tastenkürzel. So wurden US- und brasilianische (ABNT2) Tastaturen für Windows und Linux geprüft. Es handelt sich um eine Simulation: Auf einem realen Windows oder Linux wurden sie nicht gedrückt.
- **Speicherdialog und Browser.** Beim HTML-Export und beim Speichern eines Diagramms als Bild übergeben die Tests den Zielpfad direkt statt des VS-Code-Speicherdialogs und prüfen die geschriebene Datei: Der Dialog öffnet sich nicht, und die Schaltfläche zum Öffnen im Browser wird nicht geklickt. Im vergrößerten Diagramm klicken die Tests die Schaltflächen und senden Tastendrücke an die Seite; Mausrad, Ziehgeste und Verschieben wurden manuell im Teststand geprüft. Bilder und Grafiken der exportierten Seite lädt der Test in die Editorseite selbst, nicht in einen separaten Browser.
- **Der PDF-erzeugende Browser.** Ein Test setzt ein Dummy-Programm anstelle des Browsers ein, das den Aufruf protokolliert, das erhaltene HTML sichert und ein eigenes PDF schreibt: So werden Aufrufoptionen, HTML-Inhalt, temporärer Ordner (der am Ende verschwindet), konfiguriertes Papierformat, fehlerhafte Browser und fehlender Browser geprüft. Ein zweiter Test nutzt den echten Browser, sofern auf der Maschine vorhanden (hier Chrome), und prüft das erzeugte PDF auf Titel, Weblink und Abwesenheit lokaler Dateipfade; ohne Browser wird dieser Test übersprungen. Beide übergeben den Speicherort direkt: Speicherdialog und Öffnen-Schaltfläche werden nicht betätigt. Unter Windows wird der erste Test übersprungen, da das Dummy-Programm ein Shellskript ist. Das visuelle Erscheinungsbild der Seiten wurde stichprobenartig von Hand geprüft.
- **Die Dokumentstruktur-Ansicht.** Was die Ansicht anzeigt und welche Überschrift sie auswählt, wird außerhalb von VS Code berechnet (`structureModel.ts`) und per Unit-Tests inklusive Tipp-Verzögerung geprüft. In VS Code lesen die Tests die an die Ansicht gelieferten Daten (Überschriften, Einrückung, Meldung, aktive Überschrift) und führen den Klickbefehl einer Überschrift aus. Der von VS Code gezeichnete Baum in der Seitenleiste und der reale Mausklick darin werden nicht inspiziert.
- **Tausendfach verschachtelter Text.** Wann der Aufrufstack erschöpft ist, hängt vom Rechner ab. Bei einem Node-Stack von rund 1 MB reproduzieren die Unit-Tests die durch die Limits abgefangenen Abstürze: Die Syntaxhervorhebung durchläuft knapp 4.000 Ebenen, und das Dokumentlimit liegt bei der Hälfte davon. Der Sicherheitsabstand beträgt Faktor zwei: Mit halbiertem Stack kann ein Dokument am Limit bereits ungefärbt bleiben. Der Markdown-Parser der Bibliothek erschöpft sich vor der Syntaxhervorhebung: Bei dieser Stackgröße liest er einen Absatz mit 2.200 bis 2.400 verschachtelten Hervorhebungen nicht mehr, wenn dies das erste ist, was er parst (nach viel vorherigem Parsen reicht er weiter). Die Folge entspricht dem Limit: Das Dokument erscheint als reiner Text, und einmalig gelesener Text (Export, Kopie, Überschriften einer anderen Datei) wird unverändert übernommen. Daher sichern die Tests nur zu, dass Text bis 1.500 Hervorhebungsebenen geparst wird; darüber hinaus sichern sie ab, dass nichts abstürzt. Im VS-Code-Testfenster dieses Mac ist der Stack größer, sodass die Tests dort die Limits selbst prüfen (100 Blöcke, 32 gerenderte Ebenen, 1.500 im Code, 2.000 im Dokument), die unabhängig davon greifen. Jedes Limit wurde einmal entfernt, um den zugehörigen Test scheitern zu sehen: Ohne die beiden Dokumentlimits reagierte der Editor bei einem Absatz mit 2.400 verschachtelten Hervorhebungen nicht mehr.
- **Eine andere echte Erweiterung.** Hinweise und Korrekturen stammen von einer nachgebildeten Rechtschreibprüfung, die der Test über dieselbe VS-Code-Schnittstelle bereitstellt.
- **Nicht vertrauenswürdiger Arbeitsbereich.** Das Testfenster vertraut dem Ordner. Die Regel, die das Schreiben außerhalb des Arbeitsbereichs verhindert, wird in Unit-Tests geprüft.
- **Menüs.** Die Tests führen die beiden Standardeditor-Befehle aus und prüfen Einstellung sowie geöffneten Editor. Welcher von beiden im Menü und in der Palette erscheint, entscheidet VS Code anhand einer Manifestbedingung, was die Tests nicht visuell öffnen. Dasselbe gilt für das Kontextmenü, das von VS Code stammt und nicht geöffnet wird. Geprüft werden beide Seiten: was die Seite VS Code über die Klickposition meldet (im Text, in einer Tabelle, auf einem Link, im Lesemodus) und was die Menübefehle mit diesen Angaben tun; die Sichtbarkeitsbedingungen im Manifest prüfen Unit-Tests. Ein echter Rechtsklick erfolgte nur im Teststand in einem Browser unter macOS.
- **Die echte Zwischenablage.** Die Tests schreiben nicht in sie: Sie gehört dem Benutzer. Für **Als formatierten Text kopieren** stellen sie der Seite dieselbe Anfrage wie der Browser beim Kopieren und prüfen die Antwort (formatierten Text, Markdown und die Kennzeichnung beider), dass die Auswahl erhalten bleibt und dass VS Code die Zwischenablage-Berechtigung erteilt. Der eigentliche Kopiervorgang über Menü oder Palette sowie das Einfügen in andere Programme bleiben dem Nutzer überlassen.
- **Scrollen mit der Maus.** Die Tests scrollen den Text-Editor durch Anforderung einer Zeile an VS Code und den visuellen Editor durch dieselbe Anforderung an die Seite und prüfen die Zielposition des jeweils anderen: die exakte Zeile in beide Richtungen bei Standardeinstellungen von VS Code (fixierte Überschriften aktiv). Die Berechnung der Bildschirmzeilen (`screenRows.ts`), die den Text-Editor exakt positioniert, wird in Unit-Tests gegen einen nachgebildeten Editor mit VS-Code-Zeilenumbruch anhand tausender Dokumente und zufälliger Breiten geprüft. Mausrad, Tastatur und Bildlaufleiste werden nicht genutzt.
- **Zweistufige Tastenkürzel.** `Strg/Cmd+K Strg/Cmd+0` und `Strg/Cmd+K Strg/Cmd+J` werden je nach Tastaturfokus von VS Code ausgelöst. Die Tests führen beide Befehle aus und prüfen im Manifest Tasten und Bedingungen; gedrückt werden die Tasten nicht.
- **VS Code in einer anderen Sprache.** Das Testfenster hat keine Sprachpakete und bleibt daher auf Englisch. Die Tests veranlassen die Erweiterung, jede Sprache so zu wählen, als liefe VS Code darin, und prüfen die Texte auf der Seite und in den Listen. Die von VS Code aus `package.nls.<Sprache>.json` übersetzten Befehlstitel werden direkt an den Dateien geprüft: identische Schlüssel, keine leeren Werte. Dass VS Code `"locale": "es-co"` akzeptiert und auf Spanisch bleibt, wurde in seinem Quellcode geprüft, nicht in einem spanischen Fenster.

### Effizienz

Die Editorseite wird bei jedem Erscheinen ihres Tabs neu aufgebaut (VS Code hält sie im Hintergrund nicht vor), sodass die Ladezeit bei jedem Tab-Wechsel anfällt; und die Arbeit bei jeder Änderung fällt bei jedem getippten Buchstaben an. So hält der Editor beide Kosten niedrig:

- **Die Seite lädt zunächst nur den Editor.** Das Seitenskript (`webview.js`) ist 0,9 MB groß. Die Sprachen für Codeblöcke (über hundert, 1,05 MB) liegen in `languages.js`, das erst angefordert wird, wenn das Dokument einen Codeblock in einer bekannten Sprache enthält und das Dokument bereits sichtbar ist. Auch Mermaid, PlantUML und KaTeX sind separate Dateien und werden erst geladen, wenn tatsächlich ein Diagramm oder eine Formel im Dokument vorkommt. Da beide Skripte getrennt gebaut werden und geteilte Editorpakete identisch sein müssen, übergibt die Seite beim Laden von `languages.js` die gemeinsamen Pakete an dieses Skript. Der Build prüft auf Überschneidungen und bricht ab, falls ein Paket doppelt enthalten wäre.
- **Bei jeder Änderung werden nur betroffene Zeilen neu geparst.** Tabellen, Diagramme, Formeln, HTML und Abschnitte werden nicht im gesamten Dokument neu gesucht: Bisher gefundene Blöcke bleiben mit angepasster Position erhalten, und neu analysiert wird lediglich der geänderte Bereich (`scanBlocks` in `src/webview/livePreview/blocks.ts`). Dieser Bereich ergibt sich aus dem Vergleich von altem und neuem Dokument: Nicht neu erzeugte Parser-Blöcke bleiben dieselben Objekte. Ein Test verändert Dokumente auf dreitausend Arten und vergleicht jedes Ergebnis mit dem vollständigen Parsen des Dokuments.
- **Syntaxfarben werden gezielt auf sichtbare Blöcke angewandt.** Die Färbebibliothek durchläuft den Dokumentbaum sonst bei jeder Änderung und jedem Scrollen vom ersten Block bis zu den sichtbaren: nahe dem Ende eines 20.000-Zeilen-Dokuments zehntausend Schritte. Der Editor springt per Position direkt zu den sichtbaren Blöcken und übergibt jeden einzelnen derselben Bibliothek (`src/webview/colouring.ts`), sodass die Farben identisch bleiben; ein Test prüft dies für beliebige Dokumentabschnitte.
- **Die Zählung der Baumebenen** (der Schutz vor zu tiefen Dokumenten in `src/shared/parseGuard.ts`) erkennt Blöcke zunächst in der Reihenfolge der vorherigen Zählung wieder, bevor sie in einer Tabelle nachgeschlagen werden.

Messung auf demselben Rechner mit abwechselnden Läufen des vorherigen und des aktuellen Builds (`npm run e2e -- --only="the page of an editor|a long document"`), je zwei Läufe, Testfenster im Hintergrund:

| | Vorher | Nachher |
|---|---|---|
| Von jeder Seite geladenes Skript | 1.904 KB | 899 KB |
| Getipptes Zeichen am Ende eines 20.000-Zeilen-Dokuments (669 KB) | 7,1 und 7,2 ms | 4,6 und 4,3 ms |
| Getipptes Zeichen in der Mitte | 6,9 und 6,2 ms | 5,2 und 4,6 ms |
| Getipptes Zeichen am Anfang | 2,9 und 3,0 ms | 2,6 und 3,2 ms |
| Seite bereit, 20.000-Zeilen-Dokument | 84 und 98 ms | 71 und 81 ms |
| Seite bereit, kleines reines Textdokument (Median aus fünf Läufen) | 72 und 86 ms | 69 und 85 ms |
| Seite bereit, kleines Dokument mit einem Codeblock | 66 und 79 ms | 61 und 54 ms |

Was diese Zahlen nicht zeigen: Der Start einer kleinen Seite änderte sich kaum. Das Skript erreicht die Seite in 20 bis 50 ms — stärker bestimmt durch die Auslieferung über VS Code als durch die Dateigröße; weniger als die Hälfte zu laden erspart dem Browser jedoch das Parsen und Vorhalten eines Megabytes Programmtext je Seite (nicht gemessen), bei geringer Zeitersparnis. Das Gesamtpaket wurde nicht kleiner: Beide Skripte zusammen sind 47 KB größer als das frühere Einzelskript, weil die Seite die an die Sprachen übergebenen Pakete vollständig bereithalten muss. Und am Ende eines 100.000-Zeilen-Dokuments dauert ein Buchstabe weiterhin 23 ms, weil dort der Bibliotheksparser allein seine 20 ms je Änderung ausschöpft.

Am Ende eines 20.000-Zeilen-Dokuments entfallen von den rund 4,5 ms pro Buchstabe knapp 3 ms auf den Markdown-Parser der Bibliothek, der unveränderte Blöcke zwar wiederverwendet, sie aber alle durchwandert, und der Rest auf das Zeichnen der Zeile. `npm run e2e -- --profile=ordner` schlüsselt diese Werte Funktion für Funktion auf.

### Struktur

| Ordner | Inhalt |
|---|---|
| `src/extension.ts`, `src/host/` | Der in VS Code laufende Teil: registriert den Editor, synchronisiert das Dokument, öffnet Links, wählt die Sprache, bereitet Drag-Daten auf, speichert eingefügte Dateien, teilt dem Editor Ordnerinhalte und Dokumentabschnitte mit, leitet Hinweise anderer Erweiterungen weiter, übernimmt die Position beim Editorwechsel, synchronisiert das Scrollen, zählt Wörter für die Statusleiste, zeigt die Dokumentstruktur in der Seitenleiste (`structureView.ts`, ohne VS-Code-Abhängigkeit in `structureModel.ts`), startet den Browser für den PDF-Export (`pdf.ts`, die einzige Datei, die ein externes Programm startet) und schreibt auf Wunsch den Standardeditor für Markdown-Dateien. |
| `src/webview/` | Der eigentliche Editor (CodeMirror 6), der innerhalb der Editorseite läuft. |
| `src/shared/` | Gemeinsamer Code beider Seiten: Nachrichtenprotokoll, Texte, Überschriftenanker, das von beiden gelesene Markdown (`syntax.ts`) samt Fußnoten-, Formel- und Block-Verschachtelungssyntax (`nesting.ts`), Parser-Schutz (`parseGuard.ts`), Markdown-Schreiben, Byte-zu-Text-Konvertierung, Wortzählung, gemeinsame Scroll-Position beider Editoren, Bildschirmzeilen-Berechnung für den Text-Editor (`screenRows.ts`) sowie die lineare Paarung von Hervorhebungszeichen (`markPairing.ts`). |
| `test/` | Unit-Tests, Tests innerhalb von VS Code (`test/e2e`) und der Teststand (`test/harness`). |
| `scripts/` | Build, Tests, Paketierung und Icon-Erzeugung ausschließlich mit Node. |
| `l10n/`, `package.nls*.json` | Übersetzungen: Texte aus dem Code und Texte aus dem Manifest. |
| `dist/` | Vom Build erzeugt: `extension.js` (VS-Code-Teil), `webview.js` und `webview.css` (Editor), `languages.js` (Codeblock-Sprachen, nur geladen bei Codeblöcken bekannter Sprachen), `mermaid.js` und `plantuml/` (Diagramm-Engines, nur bei Bedarf geladen) sowie `katex.js` (Formelbibliothek inklusive Stylesheet und Schriftarten, nur bei Formeln geladen). |

Das Dokument in VS Code ist die einzige Quelle der Wahrheit. Der Editor hält eine Kopie, und beide Seiten tauschen nur Änderungen aus; überschneiden sich zwei Änderungen (Sie tippen, während ein anderes Programm die Datei ändert), wird Ihre Änderung über die andere hinweg erneut angewandt, ohne Eingaben zu verlieren.

Eine eingefügte Datei wandert als Bytes von der Seite an die Erweiterung. VS Code reicht diese nur an eine installierte Erweiterung direkt als Bytes weiter; beim Ausführen aus dem Quelltext mit verlinktem `dist` (siehe unten) wandelt VS Code sie unterwegs in Text um. Die Seite prüft dies mit einem Testbyte in der ersten Nachricht und sendet Dateien in Base64, sobald Bytes nicht binär ankommen.

Die Editorseite lädt bewusst wenige Dateien. VS Code liefert Webview-Dateien über eine Warteschlange mit begrenzten gleichzeitigen Anfragen aus, und Anfragen einer während des Ladens geschlossenen Seite blockieren die Warteschlange noch eine Weile. Als die Diagrammbibliothek noch in Dutzende Dateien aufgeteilt war, ließ ein Tab-Wechsel während des Ladens eines Diagramms den nächsten Editor mehrere Sekunden lang leer. Deshalb besteht jedes Skript aus genau einer Datei, und die Formelbibliothek enthält ihr Stylesheet sowie alle zwanzig Schriftarten direkt in sich. Startet die Seite dennoch nicht, erkennt die Erweiterung dies und lädt sie bis zu drei Mal neu.

### Übersetzungen

Die Ausgangstexte im Code sind Englisch. Jede Übersetzung ist eine JSON-Datei mit dem englischen Text als Schlüssel:

| Datei | Inhalt |
|---|---|
| `package.nls.json` | Manifesttexte auf Englisch: Befehlstitel und Einstellungsbeschreibungen. |
| `package.nls.<sprache>.json` | Dieselben Texte in `pt-br`, `es`, `fr`, `de` und `it`. VS Code wählt die Datei. |
| `l10n/bundle.l10n.<sprache>.json` | Alle im Code verwendeten Texte in `pt-br`, `es`, `fr`, `de` und `it`. |
| `l10n/bundle.l10n.es-<land>.json` | Nur die länderspezifischen Abweichungen des jeweiligen Spanisch; alles Übrige kommt aus `bundle.l10n.es.json`. |

Im Code wird ein Text über `l10n.t('Text auf Englisch')` aus `src/host/l10n.ts` angefordert; die Texte der Editorseite liegen in `src/shared/strings.ts` und erreichen sie bereits übersetzt. Das Dateiformat entspricht dem von VS Code, geladen werden sie jedoch von der Erweiterung selbst und nicht über `vscode.l10n`: VS Code würde nur eine einzige Datei anhand der Anzeigesprache laden und spanische Länder nicht unterscheiden. Die Auswahl von Sprache und Land liegt in `src/host/locale.ts`.

Um einen Text zu ändern oder hinzuzufügen, passen Sie den Code und alle vollständigen `bundle.l10n`-Dateien an; in den Länderdateien nur dann, wenn jenes Land abweicht. `npm test` prüft, dass jede Übersetzung alle Schlüssel und keine überzähligen enthält, dass Platzhalter (`{0}`, `$`) erhalten blieben, dass Länderdateien nur Abweichungen enthalten und dass keine unsichtbaren Zeichen vorkommen (ein geschütztes Leerzeichen wird als `\u00a0` geschrieben).

### Projekt in einem cloud-synchronisierten Ordner

Liegt das Projekt in einem synchronisierten Ordner (iCloud, Google Drive, OneDrive), halten Sie `node_modules` und `dist` außerhalb davon: Legen Sie beide Ordner an einem anderen Ort an und erstellen Sie im Projekt symbolische Links mit diesen Namen. `npm run deps` erkennt den Link und installiert an dessen Zielort. Führen Sie bei dieser Einrichtung `npm install` oder `npm ci` nicht direkt im Projektordner aus, da diese den Link durch einen echten Ordner ersetzen würden.

### Vor der Veröffentlichung

Der `publisher` in `package.json` ist `flaviomauro`, die Lizenz ist MIT (Datei `LICENSE`). Die Schritt-für-Schritt-Anleitung zur Veröffentlichung auf Open VSX steht in [OPENVSX.md](OPENVSX.md).

## Komponenten von Drittanbietern

Das Paket enthält Code aus Open-Source-Bibliotheken (CodeMirror, Lezer, Mermaid, PlantUML, KaTeX sowie deren Abhängigkeiten) und die Schriftarten von KaTeX unter eigener Lizenz (SIL Open Font License 1.1). Die vollständige Liste samt Lizenzen befindet sich in `dist/THIRD_PARTY_NOTICES.txt` im Paket.
