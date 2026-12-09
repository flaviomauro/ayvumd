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

## Perché "AyvuMD"?

**Ayvu** (pronunciato *ai-VÙ*) proviene dalla lingua e dalla cosmologia Guarani Mbyá (*Ayvú Rapyta*), parlata da un popolo indigeno del Brasile. Significa **parola**, **linguaggio** e **anima** — rappresentando l'essenza fondante dell'espressione umana. Creato in Brasile, **AyvuMD** porta questa attenzione al Markdown: trasformare il testo normale in un'esperienza di scrittura chiara, visiva e fluida.

---

**AyvuMD** è un editor e lettore visuale di Markdown per VS Code e per gli editor compatibili con Open VSX. I tuoi file restano Markdown puro: l'estensione cambia solo il modo in cui li visualizzi e li modifichi, senza mai riscrivere il testo non toccato.

## Funzionalità

### Modifica visuale e anteprima dal vivo
- **Anteprima dal vivo mentre scrivi:** Titoli, grassetto, corsivo, elenchi, citazioni, collegamenti, immagini e blocchi di codice vengono renderizzati inline. I caratteri di markup (`#`, `**`, `[ ]( )`) restano nascosti e riappaiono solo dove si trova il cursore.
- **Tabelle modificabili:** Fai clic su qualsiasi cella per modificarla; usa `Tab` e `Invio` per spostarti; usa il menu `⋯` per inserire, spostare o eliminare righe/colonne, ordinare e cambiare l'allineamento.
- **Front matter YAML campo per campo:** Modifica le proprietà in una tabella pulita con caselle di controllo per i valori booleani e un menu `⋯` per aggiungere o rimuovere campi.
- **Avvisi e note a piè di pagina:** Supporta i riquadri `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` e `[!CAUTION]`, oltre alle note a piè di pagina cliccabili `[^1]` raccolte alla fine nella modalità lettura e nelle esportazioni.
- **HTML comune e contenuti multimediali:** Renderizza `<kbd>`, `<sub>`, `<sup>`, `<br>`, `<img width>`, paragrafi centrati, `<table>` (inclusi `colspan`/`rowspan`), `<ul>`, `<ol>`, `<details>` e riproduttori `<video>` — anche all'interno di elenchi e citazioni.
- **Sensazione da editor di testo:** Chiusura automatica delle parentesi, racchiudimento della selezione, cursori multipli, attivazione/disattivazione della modalità lettura e alternanza tra tema chiaro e scuro.

### Diagrammi e formule matematiche
- **Mermaid e PlantUML:** I blocchi ` ```mermaid ` e ` ```plantuml ` vengono renderizzati sul posto. Fai clic per modificare con anteprima dal vivo, ingrandire o esportare come PNG/SVG.
- **Formule matematiche:** Le formule inline `$…$` e in blocco `$$…$$` / ` ```math ` vengono renderizzate con KaTeX seguendo le regole di anteprima di VS Code.

### Produttività e navigazione
- **Suggerimenti intelligenti:** Digita `/` all'inizio di una riga per i comandi di blocco, `[` o `(` per i file del progetto e i `#titoli`, `[^` per le note a piè di pagina e ```` ``` ```` per i linguaggi di codice.
- **Trascina, rilascia e incolla:** Trascina o incolla immagini/schermate (salvate accanto al documento), video, URL sopra il testo selezionato oppure HTML formattato proveniente da pagine web e fogli di calcolo convertito in modo pulito in Markdown.
- **Navigazione e struttura:** Vista Struttura del documento in Esplora risorse, `Ctrl/Cmd+Shift+O` per saltare ai titoli, riduzione dei titoli nel margine, scorrimento sincronizzato con l'editor di testo, conteggio delle parole e tempo di lettura nella barra di stato e aggiornamento automatico del Sommario.
- **Diagnostica e correzioni rapide:** Le segnalazioni del correttore ortografico e del linter appaiono sottolineate con correzioni rapide tramite `Ctrl/Cmd+.`.

### Esportazione e condivisione
- **Copia come testo formattato:** Copia selezioni o l'intero documento pronti da incollare in email, documenti o chat.
- **Esporta in HTML:** Pagina HTML singola autonoma con immagini, diagrammi, formule ed evidenziazione della sintassi incorporati.
- **Esporta in PDF:** Generazione PDF senza finestra (headless) utilizzando il browser installato localmente (Chrome, Edge, Chromium o Brave) senza dipendenze aggiuntive.

## Per iniziare

1. Apri qualsiasi file `.md`.
2. Fai clic sul pulsante **Apri nell'editor visuale** nella barra del titolo dell'editor oppure esegui **AyvuMD: Apri nell'editor visuale** dal Riquadro comandi.
3. Fai clic su **Apri nell'editor di testo** in qualsiasi momento per tornare indietro (entrambi possono restare aperti affiancati con scorrimento sincronizzato).

### Impostazione come editor predefinito (facoltativo)

Esegui **AyvuMD: Apri i file Markdown nell'editor visuale per impostazione predefinita** dal Riquadro comandi (oppure **Apri i file Markdown nell'editor di testo per impostazione predefinita** per ripristinare). In alternativa, aggiungi al tuo file `settings.json` utente:

```json
"workbench.editorAssociations": {
  "*.md": "ayvumd.editor"
}
```

## Impostazioni principali

| Impostazione | Predefinito | Descrizione |
|---|---|---|
| `ayvumd.defaultMode` | `"edit"` | Modalità iniziale (`"edit"` o `"read"`) all'apertura di un file. |
| `ayvumd.contentWidth` | `900` | Larghezza massima del contenuto in pixel (`0` per larghezza completa). |
| `ayvumd.allowRemoteImages` | `false` | Consente il caricamento di immagini remote `https://` nell'editor e nelle esportazioni. |
| `ayvumd.pasteAsMarkdown` | `true` | Converte il testo HTML/formattato incollato in Markdown. |
| `ayvumd.slashCommands` | `true` | Mostra il menu di inserimento `/` all'inizio di una riga. |
| `ayvumd.updateTableOfContents` | `true` | Mantiene aggiornati automaticamente i blocchi Sommario. |
| `ayvumd.pdfPaperSize` | `"A4"` | Formato carta per l'esportazione in PDF (`"A4"` o `"Letter"`). |
| `ayvumd.pdfBrowserPath` | `""` | Percorso personalizzato del browser per l'esportazione in PDF (solo impostazione a livello utente). |

## Lingue

Disponibile in **English**, **Português (Brasil)**, **Español** (con 7 varianti regionali), **Français**, **Deutsch** e **Italiano**, adattandosi automaticamente alla lingua di visualizzazione di VS Code.

## Privacy e sicurezza

- Viene eseguito con una rigida Content Security Policy della webview (`default-src 'none'`, script limitati tramite nonce, nessun `eval`, nessuna rete).
- Le immagini remote sono **disattivate per impostazione predefinita** (`ayvumd.allowRemoteImages: false`) e gli indirizzi `http:` non cifrati non vengono mai caricati nelle esportazioni.
- I collegamenti verso `command:`, `vscode:`, `file:` e `javascript:` sono bloccati.
- L'esportazione in PDF viene eseguita in modalità headless con rete disattivata (a meno che le immagini remote non siano abilitate) in una directory temporanea privata.

Consulta [SECURITY.md](SECURITY.md) per il modello di sicurezza completo e per segnalare vulnerabilità.

## Documentazione e contributi

- [Limitazioni note](docs/LIMITATIONS.md) — casi limite e dettagli specifici della piattaforma.
- [Guida ai contributi](CONTRIBUTING.md) — compilazione, esecuzione dei test unitari/E2E, harness di test e traduzioni.
- [Pubblicazione su Open VSX](OPENVSX.md) — istruzioni per il packaging e la pubblicazione.
- [Cronologia delle modifiche](CHANGELOG.md) — storico delle versioni.
- [Licenza](LICENSE) — Licenza MIT.

## Sostieni AyvuMD

AyvuMD è gratuito e open source. Se ti fa risparmiare tempo, considera di sostenerne lo sviluppo tramite [GitHub Sponsors](https://github.com/sponsors/flaviomauro) o visita la [pagina del progetto](https://flaviomauro.github.io/ayvumd/).

Include componenti open source di terze parti (CodeMirror, Lezer, Mermaid, PlantUML, KaTeX); le note complete sulle licenze sono incluse in `dist/THIRD_PARTY_NOTICES.txt`.
