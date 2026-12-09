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

**Ayvu** (si pronuncia *ai-VÚ*) proviene dalla lingua e cosmologia Guaraní Mbyá (*Ayvú Rapyta*), popolo indigeno originario del Brasile. La parola significa contemporaneamente **parola**, **linguaggio** e **anima** — rappresentando il fondamento dell'espressione umana. Creato in Brasile, **AyvuMD** porta questo concetto nel Markdown, trasformando il testo puro in un'esperienza di scrittura visuale, chiara e fluida.

---

Editor e lettore visuale di Markdown per VS Code. Il file continua a essere Markdown puro: l'estensione cambia solo il modo di vederlo e modificarlo.

- **Anteprima dal vivo.** Titoli, grassetto, corsivo, elenchi, citazioni, collegamenti, immagini e blocchi di codice appaiono formattati mentre scrivi. I caratteri di marcatura (`#`, `**`, `[ ]( )`…) scompaiono e riappaiono solo nel punto in cui si trova il cursore.
- **Tabelle modificabili cella per cella.** Fai clic su una cella per modificarla; `Tab` e `Invio` spostano tra le celle; il menu `⋯` inserisce, sposta ed elimina righe e colonne, ordina le righe in base a una colonna e cambia l'allineamento.
- **Front matter campo per campo.** Il blocco YAML all'inizio del file viene mostrato come una tabella delle proprietà: fai clic su un nome o un valore per cambiarlo, spunta ciò che è vero o falso e usa il menu `⋯` per inserire ed eliminare proprietà. Ciò che non rientra in un campo rimane modificabile come testo.
- **Riquadri e note a piè di pagina.** Una citazione che inizia con `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` o `[!CAUTION]` viene mostrata con la barra e il titolo nel colore del rispettivo tipo. `[^1]` appare come il numero della nota e un clic porta alla nota e poi di nuovo al testo. In modalità lettura, nella pagina esportata e nella copia come testo formattato, le note vengono riunite alla fine, in ordine numerico.
- **L'HTML più comune.** `<kbd>`, `<sub>`, `<sup>`, `<br>`, un'immagine con larghezza (`<img width>`), un paragrafo centrato, una tabella (`<table>`, con celle che occupano più colonne o righe), un elenco (`<ul>`, `<ol>`) e una sezione comprimibile (`<details>`) vengono disegnati direttamente. In una cella di tabella Markdown, `<ul><li>…</li></ul>` diventa un elenco. L'elenco di ciò che viene disegnato è chiuso: tutto il resto continua ad apparire così com'è scritto.
- **Diagrammi Mermaid e PlantUML.** I blocchi ` ```mermaid ` e ` ```plantuml ` vengono disegnati sul posto. Fai clic sul disegno per modificarne il codice, con il diagramma aggiornato subito sotto mentre scrivi. Due pulsanti sopra il disegno consentono di ingrandirlo e salvarlo come immagine (PNG o SVG).
- **Formule.** `$…$` all'interno del testo, e `$$…$$` o un blocco ` ```math ` su righe proprie, vengono disegnati come formule, secondo le regole dell'anteprima Markdown di VS Code. Fai clic sulla formula per modificarne il testo, con il risultato subito accanto mentre scrivi.
- **Anche dentro elenchi e citazioni.** Una tabella, un diagramma, una formula, un video, un blocco HTML o una sezione comprimibile, scritti in una voce di elenco, in una citazione o in un riquadro, vengono disegnati proprio lì, allineati al testo circostante, e modificati come gli altri.
- **Collegamenti tra documenti del progetto.** Un collegamento a un altro file Markdown apre quel file nell'editor visuale, direttamente alla sezione indicata. Un comando consente di scegliere il documento e la sezione e scrive il collegamento.
- **Suggerimenti durante la digitazione.** Nell'indirizzo di un collegamento, un elenco mostra i file e le cartelle del progetto e, dopo `#`, le sezioni; dopo `][`, le etichette definite dal documento; dopo `[^`, le note a piè di pagina; dopo il delimitatore di apertura di un blocco di codice, i linguaggi; e `/` all'inizio di una riga elenca ciò che può essere inserito lì: titolo, elenco, tabella, diagramma, riquadro, nota.
- **Trascinamento.** Un'immagine diventa un'immagine, un video diventa un lettore video, un altro documento o un indirizzo web diventa un collegamento.
- **Incolla.** Un'immagine copiata, o una schermata, viene salvata accanto al documento ed entra nel testo; un indirizzo incollato sopra un testo selezionato diventa un collegamento; il testo formattato copiato da una pagina web o da un foglio di calcolo diventa Markdown, con tabelle, elenchi ed enfasi.
- **Sommario.** Un comando scrive l'elenco dei titoli del documento, con un collegamento a ciascuno, e questo segue i titoli mentre scrivi.
- **Vai a un titolo, avvisi e correzioni.** `Ctrl/Cmd+Shift+O` elenca i titoli del documento. Ciò che un correttore ortografico o un'altra estensione segnala appare sottolineato e `Ctrl/Cmd+.` elenca le correzioni proposte.
- **Sezioni compresse tramite i titoli.** Un triangolo nel margine comprime ciò che si trova sotto un titolo e lo mostra di nuovo. Le scorciatoie da tastiera per comprimere ed espandere dell'editor di testo fanno lo stesso, e due comandi comprimono ed espandono tutti i titoli in una volta sola. Il file non cambia.
- **Menu contestuale.** Su un collegamento, apre il collegamento o ne copia l'indirizzo; nel testo, riunisce i comandi di formattazione e inserimento e copia come testo formattato; in qualsiasi punto, va a un titolo, comprime o espande tutti i titoli e apre l'editor di testo.
- **Copia come testo formattato.** Un comando copia la selezione, o l'intero documento, per incollarlo in un'e-mail, in un documento o in una chat con titoli, elenchi, tabelle e collegamenti al posto dei marcatori Markdown.
- **Esporta in HTML.** Un comando salva il documento come pagina singola, che un browser apre autonomamente, con le immagini del progetto, i diagrammi e le formule incorporati nel file e il codice con i colori del linguaggio.
- **Esporta in PDF.** Un altro comando genera il PDF del documento usando un browser già presente sul computer (Chrome, Edge, Chromium o Brave), senza aprire finestre e senza installare nulla.
- **Struttura del documento nella barra laterale.** Una vista in Esplora risorse elenca i titoli del documento ad albero, segue la sezione in cima all'editor e porta al titolo su cui si fa clic.
- **Conteggio parole.** La barra di stato mostra quante parole contiene il documento e il tempo di lettura e, con una selezione, quante parole sono selezionate.
- **Scorrimento sincronizzato.** Con l'editor visuale e l'editor di testo dello stesso file affiancati, scorrere l'uno porta l'altro alla stessa riga del documento. Anche due editor visuali dello stesso file si seguono a vicenda.
- **Digitazione come nell'editor di testo.** Parentesi tonde e quadre si chiudono da sole, un carattere di marcatura digitato su una selezione la racchiude e più cursori scrivono insieme.
- **Editor predefinito, se lo desideri.** Un comando fa aprire ogni file Markdown direttamente nell'editor visuale e un altro annulla l'impostazione. Passando dall'editor di testo a quello visuale, o viceversa, resti nello stesso punto del documento.
- **Modalità lettura.** Un pulsante nella barra dell'editor alterna tra modifica e sola lettura.
- **Tema chiaro e scuro.** Un pulsante alterna tra i due temi scelti in VS Code.
- **In sei lingue.** Inglese, portoghese brasiliano, spagnolo (con il vocabolario di sette paesi), francese, tedesco e italiano, in base alla lingua di VS Code.
- **Il testo non viene riscritto.** Cambiano solo i caratteri che hai modificato. L'HTML fuori dall'elenco e i collegamenti tra doppie parentesi quadre appaiono così come sono nel file.

L'elenco dei file, il controllo di versione, la ricerca e la chat con gli agenti restano quelli propri di VS Code: l'estensione aggiunge soltanto l'editor.

## Come usare

Apri un file `.md` e usa uno di questi modi:

- il pulsante **Apri nell'editor visuale** nella barra del titolo dell'editor di testo: è quello con l'icona Markdown, una `M` con una freccia verso il basso. Il pulsante con la pagina e la lente d'ingrandimento accanto è **Apri anteprima lateralmente**, proprio di VS Code: mostra l'anteprima di VS Code e non questo editor;
- il menu contestuale del file in Esplora risorse, **Apri nell'editor visuale**;
- il riquadro comandi, **AyvuMD: Apri nell'editor visuale**;
- **Apri con…** → **Editor visuale Markdown**.

Il pulsante **Apri nell'editor di testo** riporta all'editor normale. Entrambi possono stare affiancati sullo stesso file: ciò che cambia nell'uno appare nell'altro.

Passando da un editor all'altro con questi pulsanti, resti nello stesso punto: la stessa selezione, fatta nella stessa direzione, e la stessa riga in alto. Nell'editor di testo, questa riga è la prima dell'area dell'editor; con le intestazioni fisse (`editor.stickyScroll.enabled`) attive, VS Code le disegna sopra le prime righe, come fa quando sei tu a scorrere. Andare e tornare senza scorrere riporta ciascun editor esattamente al punto in cui si trovava.

### Editor predefinito per i file Markdown

Una volta installata, l'estensione si propone soltanto: i file Markdown continuano ad aprirsi nell'editor di testo. Per farli aprire direttamente nell'editor visuale, esegui **AyvuMD: Apri i file Markdown nell'editor visuale per impostazione predefinita** dal riquadro comandi o dal menu `…` nella barra dell'editor visuale. **Apri i file Markdown nell'editor di testo per impostazione predefinita** annulla la scelta.

I due comandi scrivono l'impostazione utente `workbench.editorAssociations`, e solo quando li esegui. Il primo associa all'editor visuale i nomi di file riconosciuti dall'estensione (`*.md`, `*.markdown`, `*.mdown`, `*.mkd`, `*.mkdn` e `*.mdwn`); il secondo rimuove solo tali associazioni. Ciò che hai scelto per altri file resta invariato. Lo stesso effetto, manualmente:

```json
"workbench.editorAssociations": {
  "*.md": "ayvumd.editor"
}
```

Con l'editor visuale come predefinito:

- Un file aperto da Esplora risorse, dalla ricerca di file o da un collegamento si apre nell'editor visuale.
- Un confronto tra due versioni, come quelli del controllo di versione, continua a essere in modalità testo.
- Un'altra estensione che richiede l'editor di testo di un file continua a ricevere l'editor di testo.
- Una richiesta di apertura del file a una riga specifica apre l'editor visuale all'inizio del documento: VS Code non passa il numero di riga a editor di questo tipo.
- Se l'area di lavoro ha una propria `workbench.editorAssociations` (in `.vscode/settings.json`), questa ha la precedenza sulla tua. I comandi avvisano quando ciò accade e non la modificano.
- Se l'estensione viene disinstallata, l'associazione rimane nelle tue impostazioni e VS Code torna ad aprire i file nell'editor di testo. Per non lasciarla, esegui il secondo comando prima di disinstallare.

### Tabelle

Una tabella viene disegnata come tabella. Fai clic su una cella per modificarla: quando esci da essa, nel file cambia solo il testo di quella cella. Il menu `⋯`, nell'angolo della tabella (`Maiusc+F10` o il tasto Menu, con una cella aperta), agisce sulla riga e sulla colonna della cella in cui si trova il cursore:

| Voci | Cosa fanno |
|---|---|
| **Inserisci riga sopra**, **sotto**; **Inserisci colonna a sinistra**, **a destra** | Aprono una riga o una colonna vuota, con la nuova cella pronta per essere compilata |
| **Sposta riga in alto**, **in basso** | Scambiano la riga con quella adiacente, come `Alt+↑` e `Alt+↓` in una cella |
| **Sposta colonna a sinistra**, **a destra** | Scambiano la colonna con quella adiacente in tutte le righe; l'allineamento si sposta con essa |
| **Ordina righe per questa colonna**, in ordine crescente o decrescente | Scrivono le righe nell'ordine dei valori della colonna |
| **Elimina riga**, **Elimina colonna** | Rimuovono la riga o la colonna |
| **Allinea colonna a sinistra**, **Centra colonna**, **Allinea colonna a destra** | Cambiano l'allineamento; scegliere quello già attivo sulla colonna lo rimuove |
| **Modifica la tabella come testo** | Mostra il Markdown della tabella finché il cursore non ne esce |

- **Nulla viene riformattato.** Spostare e ordinare mantengono ogni riga e ogni cella così come sono scritte, inclusi gli spazi che allineano le colonne nel file. Ogni operazione è un singolo passo di annullamento.
- **La cella aperta si sposta insieme** alla riga o alla colonna spostata, per continuare a spostare o digitare. L'intestazione non cambia posto né partecipa all'ordinamento.
- **Come confronta l'ordinamento.** I numeri precedono i testi e valgono per il loro valore numerico: con virgola o punto nei decimali, separatore delle migliaia, segno, valuta, percentuale o unità (`1,5`, `-3`, `R$ 1.200,00`, `40 %`, `1.5 GB`). I testi seguono l'ordine alfabetico della lingua di VS Code, e i numeri al loro interno valgono come numeri (`item 2` prima di `item 10`). Le celle vuote restano per ultime in entrambi i sensi, e le righe con lo stesso valore mantengono l'ordine originale.
- **Conta ciò che la cella mostra**, non i marcatori: `**10**` è il numero 10, e un collegamento viene ordinato in base al suo testo.
- **Una tabella larga scorre orizzontalmente.** Nessuna parola viene spezzata a metà per far entrare la tabella: le colonne si restringono finché ci sono spazi dove andare a capo e, oltre quel punto, la tabella scorre lateralmente dentro la propria cornice, come nella pagina esportata. Vale anche per le tabelle scritte in HTML. Con una cella aperta, ciò che vi è scritto dentro (l'indirizzo di un collegamento, ad esempio) può spezzarsi in qualsiasi punto e le colonne restano dov'erano.

### Front matter

Il front matter è il blocco YAML tra due righe `---`, all'inizio del file:

```markdown
---
title: Guida all'installazione
draft: false
tags: [guida, installazione]
description: >
  Un testo lungo,
  su più righe.
author:
  name: Ana
aliases:
  - Installazione
  - Come installare
---
```

L'editor lo mostra come una tabella delle proprietà, con il nome a sinistra e il valore a destra:

| Nel file | Nella tabella | Come si modifica |
|---|---|---|
| `title: Guida all'installazione` | Il valore | Fai clic sul valore e digita |
| `draft: true` o `false` | Una casella di spunta | Fai clic sulla casella, o premi `Spazio` con il focus su di essa |
| `tags: [guida, installazione]` | Un'etichetta per elemento | Fai clic e digita gli elementi separati da virgola |
| `description: >` o `\|`, con il testo nelle righe seguenti | Il testo | Fai clic e digita; `Invio` va a capo |
| `author:` con proprietà nelle righe seguenti | Le proprietà, rientrate sotto il nome | Ciascuna come sopra |
| `aliases:` con un elemento per riga (`- elemento`) | Gli elementi, rientrati sotto il nome | Ogni elemento come un valore |
| Riferimenti (`&a`, `*a`), tipi (`!!str`), `{a: 1}`, elenchi di gruppi, elenchi tra parentesi quadre su più righe | Lo YAML così com'è scritto | Un clic apre il front matter come testo, in quel punto |

- Un clic su un nome lo rinomina. Un nome vuoto o uguale a quello di un'altra proprietà dello stesso gruppo non è accettato: viene ripristinato il nome precedente.
- `Tab` e `Maiusc+Tab` passano da un campo all'altro; `Invio` e le frecce su e giù si muovono lungo la colonna; `Esc` annulla ciò che è stato digitato e torna al testo. In un testo su più righe, `Invio` e le frecce agiscono sul testo. Nulla viene scritto nel documento finché il campo è aperto: viene scritto quando il focus esce da esso.
- Il menu `⋯`, accanto alla tabella (`Maiusc+F10` o il tasto Menu, con il focus in un campo), inserisce una proprietà sotto quella attiva ed elimina la proprietà con tutto ciò che contiene. In un elenco con un elemento per riga, inserisce ed elimina elementi. **Modifica il front matter come testo** mostra lo YAML finché il cursore non ne esce.
- **Inserisci front matter** (menu `…` della barra dell'editor e riquadro comandi) crea il blocco in un documento che non lo ha, con una prima proprietà il cui nome è già selezionato per essere sostituito. In un documento che ha già il front matter, porta il focus al primo campo.
- Freccia su, sulla riga subito sotto il front matter, entra nell'ultimo campo. `Backspace` su quella riga seleziona il front matter; premerlo di nuovo lo elimina.
- In modalità lettura la tabella appare senza possibilità di modifica.

Lo YAML non viene riscritto: cambiano solo i caratteri del campo modificato. Commenti, virgolette, ordine e rientri restano come sono nel file.

Cos'altro conviene sapere:

- Ciò che digiti in un valore viene scritto senza virgolette ogni volta che YAML lo rilegge come lo stesso testo, e tra virgolette quando sono necessarie (`a: b`, un valore che inizia con `#` o `[`). Un valore che era già tra virgolette resta tra virgolette. Per questo `true`, `12` o `2024-01-01` digitati in un valore senza virgolette diventano, per chi legge lo YAML, un booleano, un numero e una data.
- I commenti (`# …`) vengono mantenuti, ma non appaiono nella tabella. Un front matter che contiene solo commenti appare come testo, affinché nulla resti nascosto.
- Solo `true` e `false`, in minuscolo, con iniziale maiuscola o in maiuscolo, diventano caselle di spunta. `yes`, `no`, `on` e `off` appaiono come testo.
- Un front matter con YAML non valido, o che non è un elenco di nomi e valori (un elenco o un valore isolato in cima, un nome che è un elenco o un riferimento, più di un documento YAML), appare come testo per essere corretto direttamente lì.
- Il front matter esiste solo quando la prima riga del file è esattamente `---` e un'altra riga `---` lo chiude. Finché manca la riga di chiusura, tutto ciò che segue la prima riga viene letto come YAML e appare come testo.
- Mentre la tabella è disegnata, il cursore del testo rimane sotto di essa. Per intervenire direttamente sullo YAML, usa **Modifica il front matter come testo** oppure l'editor di testo.

### Riquadri

Una citazione la cui prima riga contiene solo uno di questi marcatori è un riquadro, scritto come su GitHub:

```markdown
> [!NOTE]
> Informazione utile da sapere, anche in una lettura veloce.

> [!WARNING]
> Qualcosa che richiede attenzione immediata.
```

L'editor mostra un titolo al posto del marcatore e colora titolo e barra della citazione in base al tipo:

| Marcatore | Titolo | Colore |
|---|---|---|
| `[!NOTE]` | Nota | Blu |
| `[!TIP]` | Suggerimento | Verde |
| `[!IMPORTANT]` | Importante | Viola |
| `[!WARNING]` | Avviso | Giallo |
| `[!CAUTION]` | Attenzione | Rosso |

- Il marcatore può essere maiuscolo o minuscolo e deve trovarsi da solo sulla prima riga della citazione. Con un'altra parola tra le parentesi quadre, o con altro testo su quella riga, la citazione è una citazione normale.
- Il titolo appare nella lingua di VS Code; nel file resta il marcatore. Con il cursore sulla prima riga, il marcatore appare così com'è scritto, per poter essere cambiato o cancellato.
- I colori sono quelli che il tema di VS Code assegna ai grafici (`charts.blue`, `charts.green`, `charts.purple`, `charts.yellow` e `charts.red`), quindi seguono il tema chiaro, quello scuro e quelli ad alto contrasto. Non c'è icona: titolo e colore distinguono i tipi.
- Un riquadro dentro un elenco o un'altra citazione viene disegnato allo stesso modo. La documentazione di GitHub indica che lì i riquadri non possono stare dentro altri elementi.
- Per scrivere un riquadro, digita `/` all'inizio di una riga e scegli il tipo (vedi [Suggerimenti durante la digitazione](#suggerimenti-durante-la-digitazione)), oppure crea una citazione e digita il marcatore sulla prima riga. Non c'è un comando nel riquadro comandi.

### Note a piè di pagina

```markdown
Il termine è di trenta giorni[^termine], dalla consegna[^1].

[^1]: Giorni di calendario.

[^termine]: Come previsto dalla clausola 4,
che tratta dei termini.

    Un secondo paragrafo della stessa nota, rientrato di quattro spazi.
```

- `[^etichetta]` nel testo appare come il numero della nota, in apice. La nota inizia con `[^etichetta]:`, in qualsiasi punto del documento. Mentre modifichi, appare dove è scritta, con il numero davanti.
- **In modalità lettura, le note vengono riunite alla fine del documento**, sotto una linea, in ordine numerico, ciascuna con tutto ciò che contiene (paragrafi, elenchi, codice), e non appaiono dove sono scritte. È come le mostra una pagina web, e come escono nella [pagina esportata](#esportare-in-html), nel [PDF](#esportare-in-pdf) e nella [copia come testo formattato](#copia-come-testo-formattato). Tornando a modificare, ogni nota torna dove è stata scritta, che è il punto in cui si modifica.
- La nota prosegue in ciò che segue rientrato di quattro spazi (o una tabulazione), come su GitHub: altri paragrafi, elenchi, blocchi di codice. Dopo una riga vuota, la prima riga senza tale rientro non appartiene più alla nota. L'etichetta può stare da sola sulla riga, con il testo nella riga sotto, rientrato. Dentro una nota non se ne inizia un'altra: lì `[^altra]:` è semplice testo.
- I numeri seguono l'ordine in cui il testo fa riferimento alle note per la prima volta, come su GitHub, e non l'ordine in cui sono scritte né l'etichetta: nell'esempio, `[^termine]` è la nota 1 e `[^1]` è la nota 2. Un riferimento digitato prima degli altri rinumera le successive.
- `Ctrl/Cmd+clic` sul numero porta alla nota. Sul numero davanti alla nota, riporta al primo punto del testo che la richiama. In modalità lettura basta un clic, che porta alla nota in fondo al documento. La riga di arrivo viene evidenziata per un istante (o la cella, quando il punto è in una tabella; o la nota, in fondo al documento), e il cursore resta dov'era.
- **Vai alla nota a piè di pagina** (`F12`, o dal riquadro comandi) fa lo stesso da tastiera e porta con sé il cursore: con il cursore su un riferimento, va all'inizio del testo della nota; con il cursore su qualsiasi riga della nota, torna al riferimento da cui proveniva o, se non proveniva da nessuno, al primo punto del testo che la richiama. Quando non c'è nessun posto dove andare (un riferimento senza nota, una nota a cui nulla rimanda, il cursore fuori da una nota), un avviso in cima all'editor ne spiega il motivo.
- Passando il mouse sul numero viene mostrato l'inizio della nota.
- Con il cursore adiacente al numero, il riferimento (o l'etichetta della nota) appare così com'è scritto.
- Una nota a cui il testo non rimanda resta con l'etichetta così com'è scritta, senza numero, e rimane dov'è scritta anche in modalità lettura. Un riferimento a una nota inesistente resta come testo.
- L'etichetta non contiene spazi né parentesi quadre, e maiuscole e minuscole non fanno differenza: `[^Termine]` e `[^termine]` sono la stessa nota. Quando due note hanno la stessa etichetta, vale la prima; la seconda resta dov'è scritta, anche in modalità lettura.
- Il riferimento in una cella di tabella appare anch'esso come numero e porta alla nota. La nota può trovarsi dentro una citazione o una voce di elenco, anche annidata, dove mantiene quattro o più spazi di rientro.
- `[^testo](indirizzo)` e `[^testo][rif]` continuano a essere collegamenti, come prima.
- Dopo `[^`, un elenco mostra le note presenti nel documento e propone di iniziarne una nuova; anche `/` all'inizio di una riga propone **Nota a piè di pagina** (vedi [Suggerimenti durante la digitazione](#suggerimenti-durante-la-digitazione)).

### Diagrammi

Un blocco di codice contrassegnato come `mermaid`, oppure come `plantuml` (o `puml`), viene disegnato sul posto:

````markdown
```plantuml
@startuml
Alice -> Bob: ciao
@enduml
```
````

Il comando **Inserisci diagramma…** offre modelli pronti di entrambi i linguaggi (diagramma di flusso, sequenza, classi, stati, casi d'uso, Gantt, mappa mentale e altri). Quando il codice contiene un errore, al posto del disegno compare il messaggio del motore di diagrammi; in PlantUML, con il numero di riga.

Entrambi i motori sono inclusi nell'estensione. PlantUML è il motore ufficiale compilato in JavaScript: non richiede Java, Graphviz né alcun server, e nulla del diagramma esce dal tuo computer.

Passando il puntatore sopra un diagramma disegnato, due pulsanti appaiono nel suo angolo. Gli stessi due comandi si trovano nel menu contestuale sul diagramma e, nel riquadro comandi, agiscono sul diagramma nel cui codice si trova il cursore. Funzionano anche in modalità lettura e non modificano il documento.

- **Ingrandisci diagramma** mostra il disegno su tutto l'editor, inizialmente nella dimensione che entra nella finestra. I pulsanti in alto, o i tasti `+` e `-`, ingrandiscono e riducono; `0` ripristina la dimensione adatta alla finestra; `Ctrl/Cmd` con la rotellina del mouse, o il gesto di pizzico, ingrandisce e riduce attorno al puntatore. Trascinare il disegno, la rotellina o le frecce lo spostano. `Tab` scorre i pulsanti, ed `Esc` o il pulsante **Chiudi** riportano all'editor.
- **Salva diagramma come immagine…** chiede dove salvare e registra un PNG o, se il nome termina con `.svg`, un SVG. Il nome suggerito è quello del documento con il numero del diagramma (`note-diagramma-2.png`). L'immagine è il diagramma disegnato con colori chiari e i font presenti su ogni sistema: il PNG ha sfondo bianco e dimensione doppia rispetto al disegno, per risultare nitido in una presentazione o in un documento; l'SVG può essere aperto e ingrandito senza perdita di qualità in qualsiasi programma che legga SVG.

### Formule

Le formule si scrivono in LaTeX, tra simboli di dollaro, e vengono disegnate da KaTeX:

````markdown
L'area del cerchio è $\pi r^2$, e $$e^{i\pi} + 1 = 0$$ sta su una riga propria.

$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$

```math
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
```
````

- `$…$` viene disegnata in linea nel testo. `$$…$$` scritta in linea nel testo viene disegnata su una riga propria, centrata.
- Su righe proprie, la formula inizia nella riga che apre con `$$` e termina nella riga che chiude con `$$`; può stare anche su una sola riga (`$$E = mc^2$$`). Un blocco di codice contrassegnato come `math` viene disegnato allo stesso modo.
- Con il cursore in una formula nel testo, essa appare così com'è scritta, con il disegno subito dopo. Un clic su una formula su righe proprie ne apre il testo, con il disegno subito sotto, aggiornato mentre digiti. In modalità lettura le formule restano sempre disegnate.
- Importi in denaro non diventano formule: in `costa $5, non $10` nulla cambia. Le regole dei simboli di dollaro sono quelle dell'anteprima Markdown di VS Code: il dollaro di apertura non segue immediatamente una lettera, un numero, `\` o un altro dollaro; quello di chiusura non precede immediatamente una lettera o un numero; e `\$` è sempre un normale simbolo di dollaro.
- Funziona anche nelle celle di tabella e dentro elenchi, citazioni e riquadri.
- Una formula che KaTeX non riesce a leggere appare così com'è scritta, nel colore di errore del tema, con il messaggio al passaggio del mouse. Un comando non riconosciuto appare in quel colore e il resto della formula viene disegnato.
- **Inserisci formula** (nel menu `…` della barra dell'editor e nel riquadro comandi) scrive le due righe `$$` sotto la riga del cursore e lascia il cursore tra di esse. Anche `/` all'inizio di una riga propone **Formula**, e `$` digitato su una selezione la racchiude. Con `markdown.math.enabled` disattivata, il comando non viene offerto: né nel menu `…`, né nel menu contestuale, né nel riquadro comandi, né nell'elenco di `/`.

L'estensione segue le due impostazioni di VS Code per le formule: `markdown.math.enabled` (disattivata, i simboli di dollaro sono testo e un blocco `math` è un blocco di codice come gli altri) e `markdown.math.macros`, le macro valide in tutte le formule:

```json
"markdown.math.macros": { "\\RR": "\\mathbb{R}" }
```

KaTeX è incluso nell'estensione insieme al proprio foglio di stile e ai font, e viene caricato solo quando il documento contiene una formula. Nulla viene scaricato da Internet.

### Collegamenti tra documenti

I collegamenti seguono il Markdown standard, con il percorso a partire dal documento in cui si trovano:

```markdown
Vedi l'[installazione](guida/installazione.md#requisiti), la [sezione sotto](#dettagli)
e la [riga 12 dello script](scripts/build.sh#L12).
```

- Un collegamento a un altro file Markdown apre quel file nell'editor visuale. Con `#sezione`, l'editor mostra già la sezione; se non esiste, un avviso indica quale non è stata trovata.
- `#sezione` da solo porta alla sezione dello stesso documento.
- La sezione è il titolo in minuscolo, con trattini al posto degli spazi e senza punteggiatura, come su GitHub: `## Come usare` diventa `#come-usare`. Titoli ripetuti ricevono `-1`, `-2`…
- Un collegamento a un altro tipo di file si apre nell'editor di VS Code; `#L12` apre alla riga 12.
- I collegamenti per riferimento (`[testo][rif]`, `[testo][]` e `[rif]`, con `[rif]: indirizzo` in un altro punto del documento) vengono mostrati e aperti come gli altri. Lo stesso vale per le immagini per riferimento. La definizione viene letta secondo le regole del Markdown: inizia un paragrafo (segue una riga vuota, un titolo o un'altra definizione) e contiene solo l'indirizzo ed eventualmente un titolo tra virgolette. Una riga come `[Nota]: questo è importante` è testo, e `[Nota]` non diventa un collegamento.

**Inserisci collegamento a un documento…** (nel menu `…` della barra dell'editor e nel riquadro comandi) elenca i documenti Markdown del progetto e poi le sezioni del documento scelto. Il testo selezionato diventa il testo del collegamento; senza selezione, il collegamento mostra il titolo del documento o della sezione. Il documento deve essere salvato, perché il percorso viene scritto a partire da esso.

In modalità modifica un collegamento si apre con `Ctrl/Cmd+clic`; in modalità lettura basta un clic.

### Suggerimenti durante la digitazione

Mentre digiti, l'editor propone ciò che si adatta a quel punto in un elenco sotto il cursore, come fa l'editor di testo di VS Code. `↑` e `↓` scorrono l'elenco, `Tab` o `Invio` confermano ed `Esc` chiude. Continuare a digitare filtra l'elenco in base a ciò che è stato digitato.

**Nell'indirizzo di un collegamento o di un'immagine**, dopo `](`:

```markdown
Vedi l'[installazione](gu
```

- L'elenco mostra il contenuto della cartella del documento: prima le cartelle, poi i documenti Markdown (per un'immagine, le immagini) e infine gli altri file.
- Scegliere una cartella ne scrive il nome con `/` e ne mostra il contenuto. `../` sale di una cartella, e un indirizzo che inizia con `/` parte dalla cartella del progetto.
- Dopo `#`, l'elenco mostra le sezioni del file indicato prima di esso, ciascuna con il titolo accanto. `#` da solo mostra le sezioni del documento corrente.
- Il nome viene scritto come richiesto dall'indirizzo, allo stesso modo dei suggerimenti dell'editor di testo: lo spazio diventa `%20`, e anche parentesi, `#`, `?` e `%` vengono codificati; le lettere accentate restano invariate. In un indirizzo tra `<` e `>` (`[guida](<la mia guida.md>)`), spazi e parentesi restano così come sono.
- Lo stesso vale per l'indirizzo di una definizione di collegamento (`[rif]: `).
- I nomi che iniziano con un punto e la cartella `node_modules` non appaiono, e di ogni cartella vengono mostrate fino a 500 voci. Su un indirizzo web non viene suggerito nulla.

**Dopo `[^`**, l'elenco mostra le note a piè di pagina del documento, ciascuna con l'inizio del proprio testo, e per ultima una nuova nota: con l'etichetta che hai digitato, se nessuna nota la usa, oppure con il primo numero libero. Scegliere una nota scrive il riferimento. Scegliere la nuova nota scrive il riferimento e inizia la nota in fondo al documento (`[^2]: `), con il cursore al suo interno per digitare il testo.

**Dopo `][`**, in un collegamento o in un'immagine per riferimento (`[testo][` e `![testo][`), l'elenco mostra le etichette a cui il documento associa un indirizzo (`[etichetta]: indirizzo`), ciascuna con l'indirizzo accanto. Maiuscole e minuscole non fanno differenza, e le etichette che iniziano con ciò che è stato digitato precedono quelle che lo contengono soltanto. La scelta scrive l'etichetta e chiude la parentesi quadra.

**Dopo il delimitatore che apre un blocco di codice** (` ``` ` o `~~~`), l'elenco mostra i linguaggi che iniziano con ciò che hai digitato: davanti, quelli che l'editor disegna (`mermaid`, `plantuml` e, con le formule attive, `math`); poi i linguaggi che evidenzia, in ordine alfabetico.

- L'elenco appare dopo la prima lettera e scompare quando ciò che è scritto è già un nome noto (`js`, `py`, `python`), così che `Invio` vada a capo. `Ctrl+Spazio` lo richiama in qualsiasi momento, anche subito dopo il delimitatore, mostrando tutto.
- Il nome suggerito è quello più usato per il linguaggio (`cpp` per C++, `csharp` per C#), a meno che tu non stia digitando un altro nome: `ba` suggerisce `bash` e `she` suggerisce `shell`.
- Oltre ai nomi dei linguaggi, l'editor riconosce gli alias più comuni (`py`, `rs`, `kt`, `md`, `golang`, `docker`, `ps1`, `patch` e altri) e applica al blocco i colori del linguaggio. Un blocco contrassegnato come `text` o `plaintext` resta senza colori.

**Dopo `/` all'inizio di una riga**, l'elenco mostra ciò che può essere inserito lì, con il Markdown scritto da ciascuna voce:

| Voce | Cosa fa |
|---|---|
| **Titolo 1**, **Titolo 2**, **Titolo 3** | Trasforma la riga in un titolo |
| **Elenco puntato**, **Elenco numerato**, **Elenco attività** | Inizia l'elenco |
| **Citazione** | Inizia la citazione |
| **Blocco di codice** | Scrive i due delimitatori e lascia il cursore dopo il primo, dove va il linguaggio |
| **Tabella** | Inserisce una tabella, con la prima cella aperta |
| **Diagramma…** | Mostra i modelli di diagramma e inserisce quello scelto |
| **Formula** | Scrive le due righe `$$` e lascia il cursore tra di esse (solo con `markdown.math.enabled` attiva) |
| **Riquadro: Nota**, **Suggerimento**, **Importante**, **Avviso**, **Attenzione** | Scrive il marcatore del riquadro e lascia il cursore sulla riga del testo |
| **Nota a piè di pagina** | Scrive il riferimento, con il primo numero libero, e inizia la nota in fondo al documento |
| **Collegamento a un documento…** | Mostra i documenti del progetto e le sezioni di quello scelto, e scrive il collegamento |
| **Linea orizzontale** | Scrive la linea e lascia il cursore sotto di essa |
| **Sommario** | Scrive il [sommario](#sommario) dei titoli successivi al cursore |
| **Front matter** | Crea il front matter all'inizio del documento, oppure va a quello già esistente |

- Digita dopo la barra per trovare una voce: `/tab`, `/riq`, `/h2`. Vale l'inizio di qualsiasi parola del nome, nella lingua di VS Code o in inglese, con o senza accenti. La formula risponde anche a `/math` e `/latex`.
- Scegliendo una voce, la barra e quanto digitato dopo di essa vengono rimossi. `Esc` chiude l'elenco e lascia la barra dov'è.
- L'elenco appare quando la barra è il primo carattere della riga e il cursore si trova alla sua fine. Prima della barra possono esserci solo il rientro e i marcatori della citazione o della voce di elenco in cui si trova la riga (`> /`, `- /`, `1. /`). In qualsiasi altro punto, `/` è solo una barra.
- In una citazione o in una voce di elenco, l'elenco mostra ciò che è ammesso lì, e ciò che scegli viene scritto dopo i marcatori, dentro la citazione o la voce:
  - In una citazione (`> /`), tutto tranne il sommario e il front matter. Le altre righe di ciò che viene inserito ricevono il marcatore della citazione. Un riquadro viene offerto solo sulla prima riga della citazione, che è l'unico punto in cui il suo marcatore è valido.
  - Dopo il marcatore di una voce (`- /`, `1. /`), ciò che può iniziare su quella riga: citazione, blocco di codice, riquadro, nota a piè di pagina e collegamento a un documento.
  - Dopo la casella di un'attività (`- [ ] /`), ciò che va nel testo: nota a piè di pagina e collegamento a un documento.
- Tabella, diagramma e formula vengono disegnati al posto delle rispettive righe e perciò richiedono righe proprie. Per inserirne uno dentro una voce di elenco, richiama l'elenco su una riga della voce rientrata come il relativo testo: dopo `Invio` alla fine della voce, `Backspace` sostituisce il nuovo marcatore con tale rientro. Il blocco viene scritto lì, con lo stesso rientro su tutte le righe.
- `ayvumd.slashCommands` disattiva questo elenco.

`Ctrl+Spazio` richiama l'elenco quando non è aperto (su macOS, anche `Alt+Esc`). Su una riga vuota, mostra ciò che può essere inserito, senza la barra, e ciò che digiti subito dopo filtra l'elenco. Questo vale anche con `ayvumd.slashCommands` disattivata.

Nulla viene suggerito dentro codice, HTML e front matter, nelle celle di una tabella, in modalità lettura né in un documento di sola lettura. L'elenco segue tre impostazioni di VS Code: `editor.suggestOnTriggerCharacters` (disattivata, l'elenco appare solo con `Ctrl+Spazio`), `editor.acceptSuggestionOnEnter` (su `off`, solo `Tab` conferma e `Invio` va a capo) e `markdown.suggest.paths.enabled` (disattivata, file e sezioni non vengono suggeriti).

### Trascinamento

Rilascia sopra il testo, nel punto in cui deve entrare il risultato:

| Ciò che viene trascinato | Ciò che entra nel documento |
|---|---|
| Immagine del progetto | L'immagine, alla larghezza del documento: `![nome](percorso)` |
| Video del progetto | Un lettore video, su una riga propria: `<video src="percorso" controls title="nome"></video>` |
| Altro documento Markdown | Un collegamento con il titolo del documento: `[Titolo](percorso)` |
| Altro file o cartella | Un collegamento con il nome: `[nome.ext](percorso)` |
| Collegamento da una pagina web | Un collegamento con il testo mostrato dalla pagina: `[Titolo](https://…)` |
| Indirizzo web senza titolo | L'indirizzo come collegamento: `<https://…>` |
| Indirizzo di un'immagine sul web | L'immagine: `![nome](https://…)`, visibile solo con le immagini remote attive |

- **Da Esplora risorse di VS Code, tieni premuto `Maiusc` al rilascio.** Senza `Maiusc`, VS Code apre il file trascinato, come fa sempre.
- Quando l'indirizzo web punta a una sezione della pagina, questa appare nel testo del collegamento: `[Titolo (#sezione)](https://…#sezione)`.
- Il titolo di un collegamento web è quello che il browser inserisce nel trascinamento. L'estensione non accede alla pagina: trascinato dalla barra degli indirizzi, un indirizzo arriva senza titolo ed entra come indirizzo.
- Nulla viene copiato nel progetto. Un file esterno al progetto (dal Finder, da Esplora file) non viene accettato, e un avviso spiega come procedere: copia il file nel progetto e trascinalo da Esplora risorse.
- In modalità lettura e nei documenti di sola lettura, nulla viene rilasciato.

### Incolla

Ciò che si trova negli appunti determina il comportamento dell'operazione Incolla:

| Ciò che è stato copiato | Ciò che entra nel documento |
|---|---|
| Un'immagine: schermata, immagine copiata da un programma, file immagine copiato dal gestore file | Il file viene salvato e l'immagine entra: `![image](image.png)` |
| Un file video | Il file viene salvato ed entra un lettore video, su una riga propria |
| Un file audio | Il file viene salvato ed entra un collegamento: `[voce.mp3](voce.mp3)` |
| Un indirizzo web, con un testo selezionato | La selezione diventa un collegamento: `[selezione](https://…)` |
| Un indirizzo web, senza selezione | L'indirizzo, come testo |
| Testo formattato, da una pagina web, un elaboratore di testi o un foglio di calcolo | Markdown: titoli, grassetto, corsivo, barrato, codice, collegamenti, elenchi, citazioni e tabelle |
| Qualsiasi altra cosa | Il testo, come sempre |

La posizione e il nome del file salvato seguono le impostazioni dell'editor Markdown proprio di VS Code, così che incollare qui lasci il file dove lo lascerebbe l'editor di testo:

- Senza configurazione, il file viene salvato accanto al documento, con il nome che aveva (`image.png` per una schermata). Se esiste già un file con quel nome, il nuovo riceve un numero: `image-1.png`.
- `markdown.copyFiles.destination` sceglie la cartella, in base al percorso del documento. Ad esempio, una cartella di immagini per documento:

  ```json
  "markdown.copyFiles.destination": {
    "**/*.md": "immagini/${documentBaseName}/"
  }
  ```

- `markdown.copyFiles.overwriteBehavior` su `overwrite` sostituisce il file con lo stesso nome anziché numerare il nuovo.
- `markdown.editor.filePaste.enabled` su `never` disattiva l'incolla di file, e `markdown.editor.filePaste.copyIntoWorkspace` su `never` impedisce che vengano copiati nel progetto.
- `markdown.editor.pasteUrlAsFormattedLink.enabled` decide quando un indirizzo diventa collegamento: solo su una selezione (impostazione predefinita), quando possibile, sempre o mai.

Cos'altro conviene sapere:

- Vengono salvati solo immagini, video e audio, fino a 20 file e 64 MB per operazione Incolla, e sempre con estensione di immagine, video o audio: un file che si dichiara immagine e si chiama `build.sh` viene salvato come `build.sh.png`. Il resto dell'operazione viene rifiutato con un avviso.
- Il documento deve essere salvato: altrimenti non esiste una cartella accanto ad esso.
- Dentro un blocco di codice, HTML, un collegamento, un riferimento a nota a piè di pagina o il front matter, ciò che viene incollato entra come testo. Lo stesso vale per il testo copiato da un editor di VS Code, che è codice.
- **Incolla come testo normale** (riquadro comandi e menu `…` della barra dell'editor) incolla solo il testo. Per non convertire mai il testo formattato, disattiva `ayvumd.pasteAsMarkdown`.
- Annullare l'operazione Incolla rimuove dal documento ciò che è stato scritto, ma il file salvato resta nella cartella.
- In modalità lettura e nei documenti di sola lettura, nulla viene incollato.

### Copia come testo formattato

**Copia come testo formattato**, nel riquadro comandi, nel menu `…` della barra dell'editor e nel menu contestuale, mette negli appunti ciò che è selezionato o, senza selezione, l'intero documento, senza il front matter. Incollato in un'e-mail, in un editor di documenti o in una chat, il testo arriva con titoli, elenchi, tabelle, grassetto e collegamenti, invece dei marcatori Markdown. Funziona anche in modalità lettura.

- **Cosa viene copiato.** Titoli, paragrafi, enfasi, codice, elenchi (quelli di attività con ☐ e ☑), citazioni, riquadri con il titolo, tabelle con l'allineamento, linee orizzontali, blocchi di codice, note a piè di pagina con il numero, riunite alla fine sotto una linea e in ordine numerico, e l'HTML dell'[elenco](#html), incluse le tabelle e gli elenchi scritti in HTML. Un collegamento per riferimento (`[testo][etichetta]`) porta con sé l'indirizzo definito nel documento, anche se la definizione è fuori dalla selezione.
- **Ciò che ha senso solo nel progetto diventa testo.** Un collegamento a un altro file o a una sezione del documento conserva solo il proprio testo, e un'immagine del progetto conserva la descrizione (o il nome del file). Collegamenti e immagini web (`http`, `https` e `mailto`) restano collegamenti e immagini.
- **Nulla viene disegnato.** Una formula va così com'è scritta (`$x^2$`), un diagramma come il proprio codice e un video come l'HTML che lo scrive.
- **Come testo normale** va il Markdown stesso, che è ciò che riceve un programma senza formattazione. Incollata di nuovo in questo editor, la copia resta quel Markdown, non il testo formattato reinterpretato.
- **Più selezioni** vengono copiate una dopo l'altra, nell'ordine del documento.
- **Senza scorciatoia predefinita.** `Ctrl/Cmd+C` continua a copiare il Markdown della selezione. Per assegnare una scorciatoia a questo comando, usa le **Scelte rapide da tastiera** di VS Code (`ayvumd.copyAsFormattedText`).
- **Dal menu `…` o dal riquadro comandi**, la copia avviene quando l'editor riprende il focus, un istante dopo; il comando gli restituisce il focus. Se gli appunti non accettano la copia, un avviso appare in cima all'editor.

### Esportare in HTML

**Esporta in HTML…**, nel riquadro comandi e nel menu `…` della barra dell'editor, salva il documento come pagina singola, che un browser apre autonomamente: il testo formattato, il foglio di stile, le immagini del progetto, i diagrammi e le formule vengono inclusi nel file. Il comando chiede dove salvare (per impostazione predefinita, accanto al documento, con lo stesso nome ed estensione `.html`) e, dopo il salvataggio, propone di aprire la pagina nel browser. Il documento non cambia e il comando funziona anche in modalità lettura.

- **Cosa contiene la pagina.** Tutto ciò che porta la [copia come testo formattato](#copia-come-testo-formattato), più ciò che solo una pagina web può offrire: titoli con ancora, collegamenti alle sezioni del documento e ai file adiacenti, attività come caselle spuntate, riquadri con il colore del tipo, note a piè di pagina riunite alla fine della pagina con collegamento di andata e ritorno, sezioni comprimibili (`<details>`) e video con lettore.
- **Immagini.** Un'immagine del progetto viene incorporata nella pagina, fino a 8 MB ciascuna e 48 MB in totale. Oltre tale limite resta il percorso scritto nel documento, valido finché la pagina resta accanto ad esso. Le immagini web mantengono il loro indirizzo: il browser le scarica all'apertura della pagina.
- **Diagrammi e formule.** Ogni diagramma è disegnato con colori chiari e viene inserito come immagine (SVG), con le etichette come testo del disegno stesso. Ogni formula è disegnata come nell'editor, e la pagina include il foglio di stile e i font di KaTeX al proprio interno (circa 0,4 MB in più, solo quando è presente almeno una formula disegnata). Ciò che non è stato possibile disegnare (un diagramma o una formula con errore) viene inserito come codice.
- **Codice.** Un blocco di codice che dichiara il linguaggio (` ```js `, ` ```python `) viene colorato di conseguenza: parole chiave, stringhe, numeri, commenti, tipi, funzioni e proprietà, nelle stesse categorie colorate dall'editor e con gli stessi nomi di linguaggio accettati (`py`, `jsonc`, `sh`). I colori appartengono alla pagina, con una tavolozza per il tema chiaro e una per quello scuro, non a quelli del tema di VS Code. Un blocco senza linguaggio, o di un linguaggio sconosciuto, resta senza colori. Restano senza colori anche un blocco con più di 100 mila caratteri e ciò che supera 1 milione di caratteri di codice nella stessa pagina.
- **Titolo e lingua.** Il nome della pagina è il `title` del front matter; senza di esso, il primo titolo di livello 1, poi il primo titolo, quindi il nome del file. Con `lang` (o `language`) nel front matter, la pagina dichiara la propria lingua. Il front matter non appare nella pagina.
- **Chiaro, scuro e stampa.** La pagina segue il tema di sistema di chi la legge. Stampata dal browser, esce in nero su bianco (il codice mantiene i colori del tema chiaro), manda a capo le righe di codice che non entrano nel foglio ed evita di spezzare a metà una tabella, un blocco di codice o un diagramma. Per ottenere un PDF senza passare dal browser, usa [**Esporta in PDF…**](#esportare-in-pdf).
- **Nulla nella pagina viene eseguito.** Non contiene alcuno script e indica al browser, tramite una Content Security Policy, di non accettarne nessuno. L'HTML del documento fuori dall'[elenco](#html) viene mostrato come testo, e diventano collegamenti solo gli indirizzi web, e-mail e i percorsi del progetto.
- **I collegamenti ad altri documenti** restano così come sono scritti (`guida/installare.md`): puntano al file Markdown, non a una pagina esportata da esso.

### Esportare in PDF

**Esporta in PDF…**, nel riquadro comandi e nel menu `…` della barra dell'editor, genera il PDF del documento. Il comando chiede dove salvare (per impostazione predefinita, accanto al documento, con lo stesso nome ed estensione `.pdf`), mostra un avviso di avanzamento annullabile e, al termine, propone di aprire il PDF. Il documento non cambia e il comando funziona anche in modalità lettura.

A generare il PDF è un browser già presente sul computer: VS Code non stampa e l'estensione non installa nulla. Cerca, nell'ordine, **Google Chrome**, **Microsoft Edge**, **Chromium** e **Brave** nei percorsi in cui vengono installati di solito e usa il primo trovato.

- **Come viene usato il browser.** Viene eseguito senza finestra, solo durante l'esportazione (uno o due secondi per un documento normale), con un profilo proprio e vuoto: non usa il tuo profilo, i tuoi preferiti, le tue password né le tue estensioni, e non appare nel Dock né sulla barra delle applicazioni. La pagina, il profilo e il PDF vengono collocati in una cartella temporanea creata allo scopo, che viene eliminata al termine, che l'operazione riesca o meno; il PDF pronto viene copiato da lì nella posizione scelta.
- **Nessun browser trovato.** Se nessuno dei quattro viene trovato, il comando avvisa e propone **Esporta in HTML** (la pagina può essere stampata in PDF da qualsiasi browser) oppure di aprire le impostazioni. `ayvumd.pdfBrowserPath` indica un altro browser basato su Chromium, o uno dei quattro installato altrove; su macOS può essere il percorso dell'applicazione (`…/Vivaldi.app`). Questa impostazione viene letta solo dalle tue impostazioni utente, mai da quelle di un'area di lavoro.
- **Cosa contiene il PDF.** Lo stesso contenuto della pagina esportata, nell'aspetto del tema chiaro: collegamenti e riquadri a colori, codice con i colori del linguaggio e sfondo, diagrammi e formule disegnati. Il titolo del PDF è quello della pagina (il `title` del front matter, il primo titolo o il nome del file).
- **Carta.** A4 per impostazione predefinita; `ayvumd.pdfPaperSize` permette di passare a Letter. I margini sono fissi e il piè di pagina di ogni foglio mostra il numero di pagina e il totale (`2 / 5`). Una riga di codice lunga viene mandata a capo, una tabella occupa al massimo la larghezza del foglio e una tabella, un blocco di codice o un diagramma viene spezzato tra le pagine solo se non entra in una singola pagina.
- **Cosa cambia rispetto alla pagina HTML.** Un PDF non resta accanto ai file del documento. Perciò un collegamento a un altro file del progetto diventa solo il proprio testo (i collegamenti web, e-mail e alle sezioni dello stesso documento continuano a funzionare), le sezioni comprimibili vengono tutte espanse e un video diventa un collegamento a esso (se web) o il suo percorso (se del progetto).
- **Immagini.** Quelle del progetto vengono incorporate nel PDF, con gli stessi limiti della pagina (8 MB ciascuna, 48 MB in totale); ciò che supera il limite o non viene trovato appare con il suo testo alternativo. Le immagini web vengono scaricate solo se `ayvumd.allowRemoteImages` è attiva, in un'area di lavoro attendibile, e solo via `https`, come nell'editor; altrimenti appaiono tramite il testo alternativo e il browser viene eseguito senza accesso alla rete.
- **In caso di errore.** Un browser che non genera il PDF entro 90 secondi viene terminato. In quel caso, o se termina senza produrre il PDF, un messaggio avvisa e propone **Esporta in HTML**; il motivo viene registrato nel pannello **Output**, alla voce **AyvuMD**.

### Vai a un titolo

**Vai al titolo…** (`Ctrl/Cmd+Shift+O`, la scorciatoia che nell'editor di testo elenca i simboli del file) mostra i titoli del documento, rientrati in base al livello e con il numero di riga. Il titolo scelto viene portato in cima all'editor, con il cursore alla sua fine. Funziona anche in modalità lettura.

### Struttura del documento nella barra laterale

Finché c'è un editor visuale aperto, Esplora risorse di VS Code mostra la vista **Struttura del documento**, inizialmente compressa in fondo alla barra laterale. Fa per l'editor visuale ciò che la vista **Struttura** di VS Code fa per l'editor di testo, che non riesce a gestire un editor di questo tipo.

- **Cosa mostra.** I titoli del documento presente nell'editor visuale in primo piano, ad albero: ogni titolo è annidato sotto il titolo di livello superiore che lo precede. Passando il mouse su un titolo se ne vede la riga. Il pulsante nell'intestazione della vista comprime tutti i livelli.
- **Clic.** Un clic su un titolo porta l'editor in quel punto: il titolo va in cima, con il cursore alla fine, come in **Vai al titolo…**. Il focus resta nella vista, per continuare a navigare con le frecce.
- **Segue l'editor.** Scorrendo l'editor, la vista seleziona il titolo della sezione in cima ad esso. Digitando, l'albero si aggiorna un istante dopo che ti fermi.
- **Come aprirla.** **Mostra struttura del documento**, nel riquadro comandi, nel menu `…` della barra dell'editor e nel menu contestuale, apre la vista e la porta in primo piano. Come qualsiasi vista di VS Code, può essere trascinata altrove: nella barra laterale secondaria o nel pannello inferiore.
- **Senza editor visuale in primo piano** (un editor di testo o un terminale con il focus al posto dell'editor), la vista spiega a cosa serve e non elenca nulla. Chiuso l'ultimo editor visuale, scompare da Esplora risorse.
- **Documenti grandi.** La vista elenca fino a 5.000 titoli e avvisa quando ce ne sono di più. In un documento oltre i 2 MB non elenca nulla e ne spiega il motivo.

### Comprimere le sezioni tramite i titoli

Con il mouse sopra l'editor, ogni titolo che ha qualcosa sotto di sé mostra un triangolo nel margine sinistro. Un clic sul triangolo comprime la sezione: il titolo resta visibile, seguito da `…`, e ciò che si trova sotto scompare dallo schermo. Un altro clic sul triangolo, oppure un clic su `…`, mostra tutto di nuovo. Il triangolo di un titolo compresso rimane visibile anche lontano dal mouse.

- **Cosa viene compresso.** Tutto fino al titolo successivo dello stesso livello o di livello superiore, compresi gli eventuali titoli inferiori nel mezzo. Le righe vuote alla fine della sezione restano visibili. Un titolo dentro una citazione, una voce di elenco o una sezione comprimibile (`<details>`) comprime solo ciò che si trova lì dentro. Un titolo sottolineato (`===`, `---`) funziona come gli altri.
- **Da tastiera.** `Ctrl+Shift+[` comprime la sezione in cui si trova il cursore e, premuto di nuovo, quella che la contiene; `Ctrl+Shift+]` espande il titolo in cui si trova il cursore (su macOS, `⌥⌘[` e `⌥⌘]`). Sono le stesse scorciatoie delle sezioni comprimibili: con il cursore dentro una di esse, si chiude prima quella.
- **Tutti in una volta.** **Riduci tutti i titoli** (`Ctrl/Cmd+K Ctrl/Cmd+0`) ed **Espandi tutti i titoli** (`Ctrl/Cmd+K Ctrl/Cmd+J`), con le stesse scorciatoie dell'editor di testo, sono anche nel riquadro comandi, nel menu `…` della barra dell'editor e nel menu contestuale. Con tutto compresso restano visibili ciò che precede il primo titolo e i titoli non contenuti in altri titoli. I titoli interni restano compressi quando quello esterno viene espanso.
- **Il file non cambia.** Comprimere è uno stato di quella scheda dell'editor, come aprire e chiudere una sezione: nulla viene scritto nel documento. Lo stato si mantiene cambiando scheda e tornando, e si perde quando la scheda viene chiusa. Due editor dello stesso file comprimono ciascuno per conto proprio.
- **Nulla cambia di nascosto.** Il cursore salta oltre ciò che è compresso. `Backspace` subito dopo una sezione compressa, o `Canc` alla fine del suo titolo, apre la sezione invece di cancellare ciò che non si vede. Ciò che viene digitato alla fine di un titolo compresso entra nel titolo e la sezione resta compressa; `Invio` lì apre la sezione e va a capo. Una selezione tracciata sopra una sezione compressa include il testo nascosto: copia, taglia ed elimina agiscono anche su di esso.
- **Cosa apre una sezione compressa.** Tutto ciò che porta il cursore al suo interno o chiede di mostrarne un punto: un collegamento a un titolo contenuto in essa, **Vai al titolo…**, la ricerca. E una modifica effettuata lì da un altro programma o dall'editor di testo accanto.
- Funziona anche in modalità lettura e nei documenti di sola lettura.

### Conteggio parole

Con un editor visuale attivo, la barra di stato di VS Code mostra a destra **Parole: 1.234 · 6 min di lettura**. Con testo selezionato, mostra quante parole copre la selezione: **Parole: 12 di 1.234**. Il numero segue ciò che scrivi, con un breve ritardo, e l'indicatore scompare quando un altro editor prende il focus. Funziona anche in modalità lettura.

- **Cosa conta.** Il testo che si legge. Non vengono contati il front matter, i blocchi di codice, le formule su righe proprie, i commenti e i tag HTML, le righe che definiscono collegamenti per riferimento, le immagini, gli indirizzi dei collegamenti, le etichette delle note a piè di pagina, i marcatori dei riquadri e i marcatori Markdown. Un indirizzo scritto libero nel testo conta come una parola, così come una parola con trattino o apostrofo (`porta-ombrelli`). In cinese e giapponese ogni carattere conta come una parola.
- **Il tempo di lettura** è il numero di parole a 200 al minuto, arrotondato, con un minimo di un minuto.
- **Con più selezioni**, si sommano le parole di tutte. Una parola selezionata parzialmente viene contata.
- I numeri sono formattati secondo la lingua di VS Code (`1.234` in italiano, `1,234` in inglese). Per rimuovere la voce dalla barra, facci clic destro sopra e deseleziona **AyvuMD: Conteggio parole**.

### Scorrimento sincronizzato con l'editor di testo

Con l'editor visuale e l'editor di testo dello stesso file visibili affiancati, scorrere uno porta l'altro allo stesso punto del documento, come fa VS Code tra l'editor di testo e l'anteprima Markdown. Per affiancarli, dividi l'editor (**Dividi editor a destra**) e in una delle due metà cambia editor con **Apri nell'editor di testo**.

- **Dall'editor di testo a quello visuale.** L'editor visuale inizia dalla riga in cui inizia l'editor di testo. In un paragrafo lungo, che in entrambi occupa più righe sullo schermo, quello visuale inizia dalla riga a schermo che contiene lo stesso tratto del paragrafo.
- **Dall'editor visuale a quello di testo.** L'editor di testo inizia dalla riga in cui inizia quello visuale: la stessa riga in cima a entrambi, in entrambe le direzioni, e nulla si sposta quando passi a scorrere l'altro lato. Quando si chiede a VS Code di portare una riga "in cima", la lascia alcune righe sotto il bordo superiore (lo spazio dei titoli fissi, `editor.stickyScroll`, o quello di `editor.cursorSurroundingLines`), e non accetta la richiesta in altro modo. L'estensione allora chiede un punto di altrettante righe più in basso, verifica dove è arrivato l'editor e corregge la richiesta, fino a quattro volte, in pochi decimi di secondo. In un paragrafo lungo che occupa più righe sullo schermo, l'editor di testo inizia sulla riga a schermo con lo stesso tratto, con uno scarto massimo di una riga. Con i titoli fissi attivi, VS Code li disegna sopra le prime righe dell'editor, come quando sei tu a scorrere.
- **Tabelle, diagrammi e sezioni compresse** occupano nell'editor visuale un'altezza diversa dalle rispettive righe nel testo: al loro interno, il punto viene calcolato in proporzione.
- **Solo lo scorrimento muove l'altro editor.** Digitare senza che la vista scorra, ridimensionare la finestra o un disegno che finisce di caricarsi lasciano l'altro editor dov'è.
- **All'apertura o al ritorno su una scheda**, l'editor visuale parte da dove si trova l'editor di testo dello stesso file eventualmente visibile oppure, in assenza di questo, da dove si trova un altro editor visuale dello stesso file; senza nessuno dei due, torna dov'era.
- **Ogni direzione ha la sua impostazione**, le stesse dell'anteprima Markdown di VS Code: `markdown.preview.scrollPreviewWithEditor` (il visuale segue quello di testo) e `markdown.preview.scrollEditorWithPreview` (quello di testo segue il visuale). Entrambe sono attive per impostazione predefinita.
- **Due editor visuali dello stesso file**, affiancati, si seguono anch'essi tramite l'impostazione `markdown.preview.scrollPreviewWithEditor`.
- Il cursore e il focus restano dov'erano: viene sincronizzato solo lo scorrimento.

### Sommario

**Inserisci o aggiorna il sommario**, nel riquadro comandi e nel menu `…` della barra dell'editor, scrive l'elenco dei titoli del documento, ciascuno con un collegamento alla propria sezione:

```markdown
<!-- toc -->

- [Installazione](#installazione)
  - [Su Linux](#su-linux)
- [Uso](#uso)

<!-- /toc -->
```

- **Dove entra.** In un documento senza sommario, viene scritto sotto la riga del cursore. Entrano i titoli che seguono quel punto: il titolo del documento, che sta sopra, non viene incluso.
- **Segue i titoli.** Quando modifichi, aggiungi o elimini un titolo, il sommario viene riscritto automaticamente poco meno di un secondo dopo l'ultimo tasto, senza avvisi e come singolo passo di annullamento. Un sommario in cui si trova il cursore (o toccato dalla selezione) non viene riscritto nel frattempo: viene aggiornato alla modifica successiva effettuata fuori di esso. `ayvumd.updateTableOfContents` disattiva questo aggiornamento automatico.
- **Aggiornare da comando.** Esegui di nuovo lo stesso comando con il cursore ovunque: l'elenco viene riscritto e un avviso in cima all'editor indica se è cambiato o se era già aggiornato. Annullare ripristina l'elenco precedente in un solo passo.
- **I due marcatori** sono commenti che nessuno strumento Markdown mostra; nell'editor appaiono così come sono scritti. È tramite essi che il sommario viene riconosciuto. Tutto ciò che si trova tra i due viene sostituito a ogni aggiornamento: non scrivere lì dentro.
- **I livelli.** Un titolo viene rientrato sotto l'ultimo titolo di livello superiore che lo precede, un livello alla volta, anche se il documento salta dei livelli. Un titolo senza testo non viene incluso.
- **Più di un sommario.** La voce **Sommario** dell'elenco di `/` scrive un sommario dove si trova il cursore, anche se il documento ne ha già un altro. Ciascuno elenca i titoli che lo seguono, e il comando li aggiorna tutti.
- **Marcatori di altri strumenti.** Anche `<!-- TOC -->` e `<!-- /TOC -->` in maiuscolo, e `<!-- tocstop -->` come marcatore di chiusura, vengono riconosciuti e mantenuti così come sono scritti.

### Avvisi di altre estensioni

Ciò che altre estensioni segnalano nel documento (un correttore ortografico, un verificatore di stile, la convalida dei collegamenti di VS Code) appare sottolineato nel testo con il colore che VS Code assegna a errori, avvisi e informazioni. Passando il mouse sul tratto vengono mostrati il messaggio e chi lo ha generato.

**Correzione rapida…** (`Ctrl/Cmd+.`) elenca ciò che queste estensioni propongono per il punto in cui si trova il cursore, ad esempio le grafie suggerite da un correttore, e applica quella scelta.

L'estensione non ha un dizionario né regole proprie: senza un'altra estensione che analizzi i file Markdown, nulla viene sottolineato. In modalità lettura le sottolineature restano nascoste.

### HTML

L'HTML più comune nei file Markdown viene disegnato. L'elenco è chiuso: rientrano solo gli elementi e gli attributi della tabella seguente, e tutto il resto appare così com'è scritto.

| Dove | Elementi | Attributi letti |
|---|---|---|
| Nel testo e nelle celle di tabella | `<b>`, `<strong>`, `<i>`, `<em>`, `<s>`, `<del>`, `<strike>`, `<u>`, `<ins>`, `<mark>`, `<small>`, `<sub>`, `<sup>`, `<kbd>`, `<code>`, `<br>` | Nessuno |
| Nel testo e nelle celle di tabella | `<a>` | `href` |
| Nel testo e nelle celle di tabella | `<img>` | `src`, `alt`, `title`, `width`, `height` |
| Nelle celle di tabella | `<ul>`, `<ol>` e `<li>` | `start`, in `<ol>` |
| Su righe proprie | Gli stessi, più `<p>`, `<div>` e da `<h1>` a `<h6>` | `align` (`left`, `center` o `right`) |
| Su righe proprie | `<details>` e `<summary>` | `open` |
| Su righe proprie | `<ul>`, `<ol>` e `<li>` | `start`, in `<ol>` |
| Su righe proprie | `<table>`, `<caption>`, `<thead>`, `<tbody>`, `<tfoot>`, `<tr>`, `<th>` e `<td>` | `align`; nelle celle anche `colspan` e `rowspan` |
| Su righe proprie | `<colgroup>` e `<col>` | Nessuno: vengono letti e non viene disegnato nulla per essi |
| Su righe proprie | `<pre>` | Nessuno |

```markdown
Premi <kbd>Ctrl</kbd>+<kbd>S</kbd>. H<sub>2</sub>O, x<sup>2</sup> e <mark>evidenziazione</mark>.

<p align="center"><img src="img/logo.png" alt="Logo" width="200"></p>

<details>
<summary>Come installare</summary>

Qui dentro vale **Markdown**: elenchi, tabelle, blocchi di codice.

</details>

<table>
  <caption>Piani</caption>
  <tr><th>Piano</th><th colspan="2">Limiti</th></tr>
  <tr><td rowspan="2">Base</td><td>Progetti</td><td align="right">3</td></tr>
  <tr><td>Persone</td><td align="right">5</td></tr>
</table>

| Passo | Cosa fare |
|-------|-----------|
| 1 | <ul><li>Scaricare</li><li>**Installare**</li></ul> |
```

- **Nel testo.** I tag scompaiono e il contenuto appare formattato. Con il cursore dentro l'elemento, i tag riappaiono, come avviene con `**grassetto**`. `<br>` va a capo. `<img>` appare nelle dimensioni richieste: `width` e `height` accettano un numero (pixel) o una percentuale. `<a href>` è un collegamento come gli altri: `Ctrl/Cmd+clic` lo apre e, in modalità lettura, basta un clic.
- **Su righe proprie.** Un blocco HTML viene disegnato al posto delle proprie righe quando tutto ciò che contiene è nell'elenco ed è chiuso correttamente. Fai clic sul disegno per modificarne il codice, con il risultato subito sotto mentre scrivi, come in un diagramma. Un blocco con un elemento fuori dall'elenco (`<span>`, `<center>`, `<font>`…) appare interamente come testo.
- **Tabelle in HTML.** Servono per ciò che la tabella Markdown non ha: una cella che occupa più colonne (`colspan`) o più righe (`rowspan`), una didascalia (`<caption>`), intestazione e piè di tabella (`<thead>`, `<tfoot>`), e paragrafi, elenchi, `<pre>` o un'altra tabella dentro una cella.
  - `align` vale sulla cella, sulla riga (`<tr>`) e sulla sezione della tabella (`<thead>`, `<tbody>`, `<tfoot>`). `<table align="center">` centra la tabella.
  - I tag di chiusura che l'HTML consente di omettere possono mancare: `</td>`, `</th>`, `</tr>`, `</thead>`, `</tbody>`, `</tfoot>` e `</li>`.
  - La tabella viene disegnata per intero e modificata tramite codice: un clic mostra il codice, con la tabella subito sotto. Le celle non si modificano una a una come in una tabella Markdown, e i comandi di tabella (inserire riga, spostare, ordinare) non si applicano ad essa.
  - Il Markdown scritto dentro una cella non viene interpretato, come su GitHub: `**grassetto**` appare così com'è. Usa `<b>`, `<i>`, `<code>` e `<a href>`.
  - Larghezza, bordi e colori richiesti sulla tabella (`width`, `border`, `bgcolor`, `style`) vengono ignorati: assume l'aspetto delle altre tabelle dell'editor. Una tabella più larga del testo scorre lateralmente.
- **Elenchi in HTML.** `<ul>` e `<ol>`, con `<li>`. `<ol start="3">` inizia la numerazione da 3. Una voce può contenere testo, paragrafi, un altro elenco o una tabella.
  - **In una cella di tabella Markdown** è il modo per avere un elenco: `<ul><li>uno</li><li>due</li></ul>` nella cella viene disegnato come elenco, e dentro le voci vale il Markdown (`**grassetto**`, collegamenti). L'elenco deve essere chiuso e senza testo fuori dalle voci; altrimenti resta così com'è scritto.
  - Nel testo di un paragrafo, i tag di elenco restano come testo.
- **`<pre>`** mantiene il testo così com'è scritto, con gli spazi e le interruzioni di riga (anche le righe vuote), in carattere a larghezza fissa. Al suo interno valgono gli elementi del testo inline; `<` e `&` si scrivono `&lt;` e `&amp;`.
- **Una riga vuota chiude il blocco**, per regola del Markdown; fa eccezione `<pre>`. Una tabella o un elenco HTML con una riga vuota al centro non viene disegnato, e i tag appaiono come testo: rimuovi le righe vuote al suo interno.
- **Una sezione (`<details>`) dentro un elenco, una tabella o un `<div>`**, senza righe vuote, viene disegnata insieme al blocco e si apre e chiude con un clic sul riepilogo.
- **Attributi fuori dall'elenco vengono ignorati.** `style`, `class`, `id` e gli attributi di evento (`onclick`…) non arrivano alla pagina; l'elemento viene disegnato senza di essi. Maiuscole e minuscole non fanno differenza (`<BR>`, `<br/>` e `<br />` equivalgono).
- **Sezioni comprimibili.** `<details>` su una riga propria, con `<summary>` sulla stessa riga o sulla successiva, apre una sezione; `</details>` da solo su una riga la chiude. Tra i due vale il Markdown, purché ci sia una riga vuota dopo `<summary>`, come su GitHub. La sezione appare chiusa, a meno che non sia scritta con `<details open>`, e mostra solo il riepilogo con un triangolo davanti. Senza `<summary>`, il riepilogo è **Dettagli**.
  - Un clic sul triangolo apre o chiude. In modalità lettura, un clic su qualsiasi punto del riepilogo.
  - Aprire e chiudere non modifica il file: vale per quella scheda dell'editor, e il documento riaperto torna a quanto scritto nel file.
  - Un clic sul testo del riepilogo vi posiziona il cursore e mostra entrambi i tag così come sono scritti.
  - `Ctrl+Shift+[` chiude la sezione in cui si trova il cursore e `Ctrl+Shift+]` apre la sezione sul cui riepilogo si trova il cursore (su macOS, `⌥⌘[` e `⌥⌘]`): sono i tasti che comprimono ed espandono nell'editor di testo. Con la sezione già chiusa, `Ctrl+Shift+[` passa al titolo sotto cui essa si trova (vedi [Comprimere le sezioni tramite i titoli](#comprimere-le-sezioni-tramite-i-titoli)).
  - Il cursore non resta mai in ciò che è nascosto: alla chiusura si sposta dopo la sezione; e ciò che porta il cursore dentro una sezione chiusa (un collegamento a un titolo in essa contenuto, **Vai al titolo…**, la ricerca, `Backspace` subito dopo) apre la sezione.
  - Una sezione in fase di digitazione rimane aperta.
- **Nelle celle di tabella**, gli stessi elementi del testo inline, più gli elenchi (`<ul>`, `<ol>`).
- I riferimenti a caratteri più usati (`&nbsp;`, `&copy;`, `&mdash;`, `&rarr;`, `&#8212;`…) appaiono come il relativo carattere dentro l'HTML disegnato e nelle celle di tabella.

Per ciò che rimane escluso, vedi le [limitazioni note](#limitazioni-note).

### Video

Un elemento video su una riga propria appare come lettore video:

```markdown
<video src="media/demo.mp4" controls title="Dimostrazione"></video>
```

Vengono riprodotti solo file del progetto o della cartella del documento; un video da Internet non viene caricato. Il formato deve essere uno di quelli riprodotti da VS Code: H.264 in `.mp4` o `.mov` funziona; WebM e altri codec no (vedi le limitazioni).

### Dentro elenchi e citazioni

Una tabella, un diagramma, una formula su righe proprie, un video, un blocco HTML e una sezione comprimibile vengono disegnati anche quando si trovano in una voce di elenco, in una citazione o in un riquadro. In una voce di elenco, le righe del blocco sono rientrate fino al testo della voce; in una citazione, ognuna inizia con `>`:

````markdown
1. Controlla i valori:

   | Ambiente | Porta |
   | --- | ---: |
   | test | 8080 |

2. Vedi il flusso:

   ```mermaid
   graph LR
     A --> B
   ```

> [!NOTE]
> I limiti di ogni piano:
>
> | Piano | Limite |
> | --- | ---: |
> | Base | 10 |
````

- Il disegno resta allineato al testo della voce. In una citazione o in un riquadro, la barra prosegue accanto ad esso, nel colore del riquadro.
- Tutto funziona come fuori dall'elenco: modifica cella per cella e menu della tabella, clic per aprire il codice di diagramma, formula, video o blocco HTML, triangolo di una sezione. Una riga o colonna inserita in una tabella mantiene il rientro, o il `>`, delle altre righe, e il clic che apre il codice posiziona il cursore dopo il rientro.
- Vale a qualsiasi profondità: un elenco dentro un altro, una citazione dentro una voce, una voce dentro un riquadro.
- Il blocco deve iniziare su una riga propria e tutte le sue righe devono iniziare nello stesso modo, con lo stesso rientro e gli stessi `>`. Ciò che rimane escluso è nelle [limitazioni note](#limitazioni-note).

### Tema chiaro e scuro

Il pulsante **Alterna tema chiaro/scuro**, nella barra dell'editor, usa il comando proprio di VS Code: alterna tra i temi definiti in `workbench.preferredLightColorTheme` e `workbench.preferredDarkColorTheme` (e tra i due ad alto contrasto, se impostati). L'editor e i diagrammi seguono il tema della finestra. Con `window.autoDetectColorScheme` attivo, decide il sistema operativo: VS Code avvisa di questo anziché cambiare tema.

### Menu contestuale

Il clic con il tasto destro apre il menu contestuale di VS Code, con **Taglia**, **Copia** e **Incolla**. L'estensione vi aggiunge, in base al punto del clic:

| Dove | Cosa entra nel menu |
|---|---|
| Su un collegamento, nel testo, in una cella di tabella o in un blocco HTML disegnato | **Apri collegamento** e **Copia indirizzo del collegamento** |
| Su un diagramma disegnato, in modifica o lettura | **Ingrandisci diagramma** e **Salva diagramma come immagine…** |
| Nel testo, in modifica | **Formato** (grassetto, corsivo, barrato, codice e collegamento; titolo, elenchi e citazione), **Inserisci** (tabella, diagramma, blocco di codice e formula; collegamento a un documento; sommario e front matter) e **Incolla come testo normale** |
| Nel testo, in modifica o lettura | **Copia come testo formattato**, subito sotto **Copia** |
| In qualsiasi punto dell'editor | **Vai al titolo…**, **Mostra struttura del documento**, **Riduci tutti i titoli**, **Espandi tutti i titoli** e **Apri nell'editor di testo** |

- **Apri collegamento** segue il collegamento come un clic su di esso: un altro documento del progetto si apre nell'editor visuale, una sezione viene mostrata, un indirizzo web va nel browser. **Copia indirizzo del collegamento** copia la destinazione del collegamento così come è scritta nel documento (`guida/installare.md#linux`), non il percorso completo del file.
- **Formato** e **Inserisci** agiscono dove si trovano il cursore o la selezione, come dal riquadro comandi. Su macOS, il clic destro su una parola la seleziona, come nelle altre applicazioni: **Formato → Grassetto** si applica quindi a quella parola.
- **Copia come testo formattato** copia la selezione o, senza selezione, l'intero documento (vedi [Copia come testo formattato](#copia-come-testo-formattato)).
- Su una tabella, un diagramma, il front matter o un altro blocco disegnato, **Formato**, **Inserisci**, **Copia come testo formattato** e **Incolla come testo normale** non appaiono: agirebbero dove si trova il cursore del testo, non sul blocco cliccato. Le azioni di tabella e front matter restano nel rispettivo menu `⋯`.
- In modalità lettura l'estensione aggiunge solo le voci che non modificano il documento.

### Tastiera

| Tasto | Cosa fa |
|---|---|
| `Ctrl/Cmd+B`, `Ctrl/Cmd+I` | Grassetto e corsivo |
| `Invio` in un elenco | Continua l'elenco |
| `Tab`, `Maiusc+Tab` in un elenco | Aumenta e riduce il rientro della voce |
| `Ctrl/Cmd+F` | Trova e sostituisci nel documento |
| `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z` | Annulla e ripeti (la cronologia è quella del documento in VS Code) |
| `Ctrl/Cmd+clic` su un collegamento | Apre il collegamento (in modalità lettura basta un clic) |
| `Ctrl/Cmd+clic` sul numero di una nota a piè di pagina | Va alla nota o, sul numero davanti alla nota, torna al testo (in modalità lettura basta un clic) |
| `F12` con il cursore su un riferimento a una nota a piè di pagina, o sulla nota | Porta il cursore alla nota e, dalla nota, torna al riferimento da cui proveniva |
| `Ctrl/Cmd+Shift+O` | Elenca i titoli del documento e va a quello scelto |
| `Ctrl/Cmd+.` | Elenca le correzioni proposte per l'avviso sotto il cursore |
| `Ctrl+Spazio` (su macOS anche `Alt+Esc`) | Richiama l'elenco dei suggerimenti; su una riga vuota, quello di ciò che può essere inserito |
| `↑`, `↓`, `PagSu`, `PagGiù`, `Tab` o `Invio`, `Esc` con l'elenco suggerimenti aperto | Scorrono l'elenco, confermano la voce e chiudono l'elenco |
| `(`, `[`, `{`, `<` | Si chiudono automaticamente; digitare la chiusura supera quella già presente |
| `*`, `_`, `~`, `"`, `'`, `$`, apice inverso o uno dei precedenti, con testo selezionato | Racchiude la selezione: `*` due volte applica il grassetto |
| `Alt+clic` | Aggiunge un cursore |
| `Ctrl/Cmd+Alt+↑`, `Ctrl/Cmd+Alt+↓` | Aggiunge un cursore nella riga sopra o sotto |
| `Ctrl/Cmd+D` | Seleziona anche l'occorrenza successiva di ciò che è selezionato |
| `Maiusc+Alt` e trascinamento | Seleziona un rettangolo, con un cursore per riga |
| Freccia giù o su accanto a una tabella | Entra nella tabella |
| `Tab`, `Maiusc+Tab`, `Invio`, frecce, `Esc` in una cella | Si muovono nella tabella; `Esc` annulla la modifica |
| `Alt+↑`, `Alt+↓` in una cella (su macOS `⌥↑` e `⌥↓`) | Spostano la riga della tabella in alto o in basso, come spostano una riga nell'editor di testo |
| `Maiusc+F10` o tasto Menu in una cella | Apre il menu della tabella, con il focus sulla prima voce |
| Frecce, `Invio` o `Spazio`, `Esc` nel menu | Scorrono le voci, confermano la voce e chiudono il menu, riportando il focus sulla cella |
| `Backspace` subito dopo una tabella | Seleziona la tabella; premerlo di nuovo la elimina |
| `Ctrl+Shift+[` (su macOS `⌥⌘[`) | Chiude la sezione (`<details>`) in cui si trova il cursore; senza una da chiudere, comprime la sezione del titolo in cui si trova il cursore e, premuto di nuovo, quella esterna |
| `Ctrl+Shift+]` (su macOS `⌥⌘]`) | Apre la sezione chiusa sul cui riepilogo si trova il cursore, oppure espande il titolo compresso in cui si trova il cursore |
| `Ctrl/Cmd+K Ctrl/Cmd+0` | Riduce tutti i titoli |
| `Ctrl/Cmd+K Ctrl/Cmd+J` | Espande tutti i titoli |
| `Backspace` subito dopo una sezione compressa, `Canc` alla fine del suo titolo | Apre la sezione invece di eliminare ciò che è nascosto |
| `Invio` alla fine di un titolo compresso | Apre la sezione e va a capo |
| `Backspace` subito dopo una sezione chiusa | Apre la sezione, con il cursore alla fine, invece di eliminare ciò che è nascosto |
| `Canc` subito prima di una sezione | Posiziona il cursore all'inizio di essa, mostrando i marcatori del riepilogo |
| `Backspace` subito dopo un blocco HTML disegnato, `Canc` subito prima | Apre il codice del blocco, con il cursore a quell'estremità |
| Freccia su subito sotto il front matter | Entra nell'ultimo campo del front matter |
| `Tab`, `Maiusc+Tab`, `Invio`, frecce, `Esc` in un campo del front matter | Si muovono tra i campi; `Esc` annulla la modifica |
| `Spazio` su una casella di spunta del front matter | Spunta o deseleziona |
| `Maiusc+F10` o tasto Menu in un campo del front matter | Apre il menu del front matter |
| `Backspace` subito sotto il front matter | Seleziona il front matter; premerlo di nuovo lo elimina |

Gli altri comandi (barrato, codice, collegamento, collegamento a un documento, titolo, elenchi, citazione, blocco di codice, inserisci tabella, inserisci diagramma, inserisci formula, inserisci front matter, inserisci o aggiorna il sommario, copia come testo formattato, esporta in HTML, esporta in PDF, mostra struttura del documento, incolla come testo normale e i due di editor predefinito) si trovano nel riquadro comandi, sotto **AyvuMD**, e nel menu `…` della barra dell'editor. **Ingrandisci diagramma** e **Salva diagramma come immagine…** sono nel riquadro comandi e nel menu contestuale su un diagramma. Quelli di formattazione e inserimento sono anche nel [menu contestuale](#menu-contestuale).

La chiusura automatica delle coppie e i cursori seguono le impostazioni dell'editor di VS Code. Con `editor.multiCursorModifier` su `ctrlCmd`, i tasti si scambiano ruolo: `Ctrl/Cmd+clic` aggiunge un cursore e `Alt+clic` apre il collegamento.

### Impostazioni

| Impostazione | Predefinito | Cosa fa |
|---|---|---|
| `ayvumd.defaultMode` | `edit` | Apre i documenti in modalità modifica (`edit`) o lettura (`read`). |
| `ayvumd.contentWidth` | `900` | Larghezza massima della colonna di testo, in pixel; `0` occupa tutta la larghezza. |
| `ayvumd.allowRemoteImages` | `false` | Carica immagini da Internet (solo `https`). |
| `ayvumd.pasteAsMarkdown` | `true` | Incolla il testo formattato come Markdown; disattivata, incolla solo il testo normale. |
| `ayvumd.slashCommands` | `true` | `/` all'inizio di una riga, o subito dopo il segno di una citazione o il marcatore di una voce di elenco, mostra ciò che può essere inserito lì; disattivata, l'elenco appare solo con `Ctrl+Spazio` su una riga vuota. |
| `ayvumd.updateTableOfContents` | `true` | Riscrive i sommari del documento al variare dei titoli, un istante dopo l'ultimo tasto; disattivata, li aggiorna solo il comando **Inserisci o aggiorna il sommario**. |
| `ayvumd.pdfPaperSize` | `A4` | Il formato della carta per **Esporta in PDF…**: `A4` o `Letter`. |
| `ayvumd.pdfBrowserPath` | vuoto | Il percorso completo del browser che genera il PDF. Se vuoto, viene usato il primo trovato tra Chrome, Edge, Chromium e Brave. Vale solo nelle impostazioni utente: un'area di lavoro non può definirla. |

L'estensione segue anche queste impostazioni proprie di VS Code, invece di duplicarle:

| Impostazione di VS Code | Cosa decide qui |
|---|---|
| `markdown.preview.fontFamily`, `fontSize`, `lineHeight` | Il tipo di carattere, la dimensione e l'interlinea del testo |
| `markdown.copyFiles.destination`, `markdown.copyFiles.overwriteBehavior` | Dove viene salvato un file incollato e cosa succede se il nome esiste già |
| `markdown.editor.filePaste.enabled`, `markdown.editor.filePaste.copyIntoWorkspace` | Se i file incollati sono accettati e copiati nel progetto |
| `markdown.editor.pasteUrlAsFormattedLink.enabled` | Quando un indirizzo incollato diventa un collegamento |
| `markdown.suggest.paths.enabled` | Se file e sezioni vengono suggeriti nell'indirizzo di un collegamento |
| `markdown.math.enabled`, `markdown.math.macros` | Se le formule vengono disegnate e le macro riconosciute in tutte |
| `markdown.preview.scrollPreviewWithEditor`, `markdown.preview.scrollEditorWithPreview` | Se l'editor visuale segue lo scorrimento dell'editor di testo accanto e se quello di testo segue quello visuale |
| `editor.suggestOnTriggerCharacters`, `editor.acceptSuggestionOnEnter` | Se l'elenco dei suggerimenti appare automaticamente e se `Invio` conferma una voce |
| `editor.autoClosingBrackets`, `editor.autoSurround` | Se le coppie si chiudono da sole e racchiudono la selezione |
| `editor.multiCursorModifier` | Il tasto che aggiunge un cursore e quello che apre un collegamento |

## Lingue

L'estensione usa la lingua di visualizzazione di VS Code (**Configure Display Language**):

| VS Code visualizzato in | Testi dell'estensione |
|---|---|
| Inglese, di qualsiasi regione | Inglese americano |
| Portoghese brasiliano (`pt-br`) | Portoghese brasiliano |
| Spagnolo (`es`) | Spagnolo di Argentina, Cile, Colombia, Spagna, Messico, Perù o Uruguay; spagnolo dell'America Latina per gli altri paesi |
| Francese (`fr`) | Francese |
| Tedesco (`de`) | Tedesco |
| Italiano (`it`) | Italiano |
| Altra lingua, o lingua non identificabile | Inglese |

Una variante regionale priva di traduzione dedicata usa quella della lingua base (`fr-ca` usa il francese), come fa VS Code. Il portoghese europeo non ha traduzione: usa l'inglese.

### Spagnolo per paese

VS Code ha un solo spagnolo, quindi il paese viene ricavato da ciò che comunica sulla macchina, in quest'ordine:

1. la lingua richiesta a VS Code, quando include il paese (`"locale": "es-co"`, vedi sotto);
2. il formato regionale di sistema e, poi, la lingua di sistema, quando sono uno spagnolo con paese;
3. il paese di un sistema in un'altra lingua (un sistema in inglese con regione Argentina: `en-AR`).

Senza nessuno di questi indizi, o in un paese fuori dall'elenco, vale lo spagnolo dell'America Latina.

Ciò che cambia da un paese all'altro è minimo e sta in file piccoli con le sole differenze: la forma di trattamento (*seleccioná* in Argentina e Uruguay; *selecciona* in Cile, Colombia, Spagna, Messico e Perù; *seleccione* altrove), termini come *gráfico de torta*, *gráfica de pastel*, *vídeo* e *pulsar*, e il tempo verbale usato in Spagna (*no se ha podido*).

**Per scegliere il paese manualmente**, esegui **Preferences: Configure Runtime Arguments**, imposta `"locale": "es-co"` (o `es-ar`, `es-cl`, `es-es`, `es-mx`, `es-pe`, `es-uy`) e riavvia VS Code. Resta in spagnolo e l'estensione passa a usare il paese indicato. Il pannello **Output → AyvuMD** registra la lingua scelta e gli indizi che l'hanno determinata.

### Ciò che non cambia con il paese

- I titoli dei comandi e le descrizioni delle impostazioni sono tradotti da VS Code stesso, che conosce un solo spagnolo. Sono stati scritti in modo da adattarsi a tutti i paesi.
- In una finestra remota (SSH, WSL, container), l'estensione gira sull'altra macchina e non riceve il paese del tuo computer: usa ciò che comunica la macchina remota e, in mancanza, lo spagnolo dell'America Latina.
- I dettagli di un errore di diagramma provengono da Mermaid o PlantUML, e quelli di un errore di formula da KaTeX, in inglese.

## Privacy e sicurezza

- L'estensione non effettua alcuna connessione di rete e non raccoglie dati d'uso. I problemi vengono registrati solo nel pannello **Output → AyvuMD**, sulla tua macchina.
- L'estensione avvia un altro programma in un unico caso: il browser che genera il PDF, quando esegui **Esporta in PDF…** (i dettagli sono più in basso). Al di fuori di ciò, nessun programma viene avviato.
- Le immagini da Internet non vengono caricate, a meno che non attivi `ayvumd.allowRemoteImages`. Nelle aree di lavoro non attendibili non vengono mai caricate. I video da Internet non vengono mai caricati.
- Il contenuto del documento non viene mai passato a un parser HTML né eseguito. L'HTML disegnato dall'editor (vedi [HTML](#html) e [Video](#video)) viene letto dall'editor stesso come testo, e la pagina riceve elementi creati uno a uno, con nomi da un elenco fisso e solo con gli attributi di tale elenco. `style`, `class`, `id` e gli attributi di evento restano fuori, e un elemento assente dall'elenco (`<script>`, `<iframe>`, `<style>`, `<span>`…) appare come testo. L'indirizzo di un `<a>` segue la regola degli altri collegamenti e quello di un `<img>` la regola delle altre immagini. Un blocco HTML con oltre 20 mila caratteri, oltre 2 mila tag o oltre 32 livelli non viene disegnato. In una cella di tabella e nel testo inline, ciò che supera 32 livelli annidati resta così com'è scritto. Di una cella di tabella HTML vengono letti solo l'allineamento e due numeri, quello delle colonne e quello delle righe occupate, ciascuno fino a mille.
- Ciò che è scritto in un documento non impedisce all'editor di aprirlo né lo blocca. Testo annidato per migliaia di livelli (citazioni dentro citazioni, elenchi dentro elenchi, enfasi dentro enfasi, parentesi dentro parentesi in un blocco di codice, parentesi quadre nello YAML del front matter, tag HTML mai chiusi) può esaurire lo stack del programma che legge il documento, prima o poi a seconda del computer, e richiedere un tempo che cresce molto più rapidamente del testo. Tre limiti prevengono questo problema. Blocchi dentro blocchi si fermano a 100 (`nesting.ts`), come nell'anteprima Markdown di VS Code. Ciò che viene disegnato annidato nel testo si ferma a 32 livelli. E i parser passano attraverso una protezione (`parseGuard.ts`): la parte in cui uno di essi fallisce, o restituisce una struttura troppo profonda, viene letta come testo normale, e il resto prosegue come sempre (vedi le [limitazioni note](#limitazioni-note)).
- La pagina dell'editor esegue solo script provenienti dalla cartella dell'estensione stessa: la Content Security Policy non consente `eval` né script di altra origine, e l'unico script incorporato è il caricatore dell'estensione, autorizzato da un valore casuale che cambia a ogni pagina.
- I diagrammi Mermaid sono disegnati in modalità `strict`: senza script e senza azioni al clic. Quelli PlantUML sono mostrati come immagine e il motore non legge file né indirizzi: `!include` di un file, di un URL o di una libreria non inclusa nel pacchetto fallisce immediatamente.
- Le formule sono disegnate da KaTeX senza i comandi che escono dalla formula: collegamenti, immagini, classi e stili HTML (`\href`, `\url`, `\includegraphics`, `\htmlClass` e gli altri della stessa famiglia) non vengono eseguiti e al loro posto appare solo il nome del comando, nel colore di errore. La dimensione richiedibile da una formula è limitata e una formula oltre i 10 mila caratteri non viene disegnata. I font di KaTeX sono incorporati nel suo foglio di stile, e la pagina accetta solo font caricati così (`font-src data:`): nessuno viene letto da file né scaricato dalla rete.
- Trascinando qualcosa nell'editor, l'estensione usa solo ciò che arriva nel trascinamento. Non cerca il titolo di una pagina su Internet e non scrive né copia file.
- Oltre al documento stesso, l'estensione salva file solo in quattro casi: incollando un'immagine, un video o un audio, ed esportando in HTML, esportando in PDF o salvando un diagramma come immagine, nella posizione scelta nella finestra di salvataggio. Per generare un PDF usa inoltre una cartella temporanea, che elimina subito dopo. Incollando, salva solo file multimediali, con estensione multimediale, nella posizione indicata dalle impostazioni di VS Code (per impostazione predefinita, accanto al documento), e non sovrascrive un file esistente a meno che `markdown.copyFiles.overwriteBehavior` non lo richieda. Il nome proveniente dagli appunti non sceglie mai la cartella. In un'area di lavoro non attendibile, il file viene salvato solo al suo interno e mai tramite collegamento simbolico; se la cartella configurata non è utilizzabile, va accanto al documento. Il percorso di ogni file salvato viene registrato nel pannello **Output**.
- Il testo formattato incollato viene letto come dato e convertito in Markdown. Eventuali script, stili e immagini contenuti in esso non vengono eseguiti né scaricati, e dei collegamenti restano solo `http`, `https` e `mailto`.
- Per suggerire file nell'indirizzo di un collegamento, l'estensione legge una cartella alla volta, e solo le cartelle del progetto e quella del documento: un percorso che ne esce (`../` oltre la cartella del progetto, un percorso su un altro disco, un indirizzo con schema) non mostra nulla. Da ciò che legge, l'editor riceve solo i nomi dei file e delle cartelle e, da un altro documento Markdown, i titoli. L'elenco di `/` richiede all'estensione soltanto tre comandi: inserire tabella, diagramma e collegamento a un documento.
- Gli avvisi sottolineati provengono da altre estensioni installate nel tuo VS Code. L'estensione si limita a mostrarli e, quando scegli una correzione, applica ciò che l'altra estensione ha proposto.
- L'estensione scrive una sola impostazione di VS Code, `workbench.editorAssociations` dell'utente, e solo quando esegui uno dei due comandi di editor predefinito. Modifica le associazioni per i nomi di file Markdown e nessun'altra. Le impostazioni di un'area di lavoro non vengono mai scritte.
- L'estensione scrive negli appunti solo su tua richiesta: **Copia indirizzo del collegamento**, nel menu contestuale, scrive solo quell'indirizzo, e **Copia come testo formattato** scrive il tratto copiato sia come testo formattato sia come Markdown. Perché VS Code possa costruire il menu contestuale, la pagina gli comunica la modalità dell'editor, se il clic è avvenuto sul testo o su un blocco disegnato e, su un collegamento, il suo indirizzo. Tutto ciò resta sulla tua macchina.
- Il testo formattato scritto da **Copia come testo formattato** è costruito dall'estensione, solo con elementi di un elenco fisso. Il testo del documento entra sempre come testo, mai come HTML proprio; tra gli indirizzi, solo `http`, `https` e `mailto`. Nessuna immagine viene letta né incorporata e nulla viene scaricato dalla rete.
- Il conteggio delle parole e lo scorrimento sincronizzato avvengono sulla tua macchina, sul documento già aperto: non viene letto nulla al di fuori di esso.
- Un diagramma salvato come immagine viene disegnato sulla tua macchina e salvato solo dove scegli tu. L'SVG subisce la stessa pulizia del disegno mostrato nell'editor (niente script, niente azioni al clic, niente indirizzi eseguibili), perché un file SVG aperto da solo in un browser non è un'immagine dentro una pagina. Prima di salvare, l'estensione verifica che quanto ricevuto dalla pagina sia il testo di un SVG o i byte di un PNG, entro un limite di dimensione.
- **Esporta in HTML** assembla la pagina sulla tua macchina e la salva solo dove scegli tu. Per includervi le immagini, l'estensione legge le immagini usate dal documento, e solo quelle: file immagine (in base all'estensione del nome), dalle cartelle del progetto e dalla cartella del documento, fino a 8 MB ciascuno e 48 MB in totale, e solo mentre è in corso un'esportazione richiesta da te. Nulla viene scaricato dalla rete: un'immagine web entra nella pagina solo con il suo indirizzo, ed è il browser di chi apre la pagina a scaricarla. La pagina è scritta dall'estensione, con elementi di un elenco fisso e il testo del documento sempre come testo; non ha script e reca una Content Security Policy che non ne ammette alcuno, né moduli, frame o connessioni; per i font, solo quelli incorporati nella pagina stessa. I diagrammi vanno come immagini, in cui nulla viene eseguito, e le formule come il disegno prodotto da KaTeX, verificato prima di entrare nella pagina: solo gli elementi di una formula disegnata, senza nulla che si esegua o rimandi a un indirizzo. I colori del codice sono porzioni contrassegnate con nomi di un elenco fisso di nove categorie; il codice stesso entra sempre come testo.
- **Esporta in PDF** è l'unico punto in cui l'estensione avvia un altro programma, e solo quando esegui il comando:
  - Il programma è un browser già presente sul computer. Viene cercato in un elenco fisso di percorsi (Chrome, Edge, Chromium e Brave, dove ogni sistema li installa) oppure è quello indicato in `ayvumd.pdfBrowserPath`. Tale impostazione ha ambito macchina e l'estensione legge solo il valore delle tue impostazioni utente: un repository aperto in VS Code non può scegliere il programma. Nulla viene scaricato né installato.
  - Il browser viene avviato tramite il percorso dell'eseguibile, senza passare da una shell di comandi, e riceve solo le opzioni scritte dall'estensione e tre percorsi dentro una cartella temporanea creata al momento, leggibile solo dal tuo utente: la pagina, un profilo vuoto e il PDF da generare. La protezione interna del browser (la *sandbox*) non viene disattivata, non viene aperta alcuna porta per controllarlo e non riceve il tuo profilo, i tuoi cookie, le tue password né le tue estensioni.
  - La pagina che riceve è la stessa dell'esportazione HTML, scritta dall'estensione, senza script e con una Content Security Policy ancora più restrittiva: ammette solo le immagini incorporate al suo interno. Non punta ad alcun file del computer.
  - Il browser gira senza accesso alla rete: gli aggiornamenti, i report e la sincronizzazione sono disattivati e nessun nome di server viene risolto. Fa eccezione il caso in cui `ayvumd.allowRemoteImages` sia attiva in un'area di lavoro attendibile: allora può scaricare le immagini web del documento, solo via `https`, come già fa l'editor.
  - La cartella temporanea viene eliminata alla fine, in caso di successo, errore, annullamento o timeout (90 secondi). Il PDF viene copiato da essa nella posizione scelta nella finestra di salvataggio, e solo lì.
  - Il PDF non registra la propria provenienza: non ha intestazione né piè di pagina con il percorso del file. Come ogni PDF generato da questi browser, registra nei metadati il nome e la versione del browser che lo ha prodotto.
- La vista **Struttura del documento** mostra solo i titoli del documento già aperto nell'editor visuale in primo piano. Nulla viene letto al di fuori di esso.
- I collegamenti aprono solo indirizzi `http`, `https` e `mailto`, oppure file locali dentro VS Code stesso.
- Per scegliere la lingua, l'estensione legge la lingua di VS Code e la regione del sistema. Tutto resta sulla tua macchina.

## Limitazioni note

- Dentro elenchi e citazioni: un blocco scritto sulla stessa riga del marcatore dell'elenco (`- | a | b |`) appare come testo. Appare come testo anche un blocco rientrato con tabulazione, e un blocco HTML le cui righe non iniziano tutte allo stesso modo. In una citazione, dopo un blocco HTML il Markdown non viene interpretato fino alla fine della citazione: ciò che sta dentro una sezione comprimibile vi appare senza formattazione (in una voce di elenco viene interpretato normalmente).
- Tabelle ed elenchi in HTML: una riga vuota al loro interno chiude il blocco, e ciò che resta da ciascun lato appare come testo; è il caso di una tabella con Markdown dentro le celle separato da righe vuote. Non si modificano cella per cella né tramite i comandi di tabella. Larghezze, bordi, colori, `valign`, ciò che chiede `<col>` e `type` e `value` degli elenchi vengono ignorati. Una cella scritta direttamente nella tabella, senza `<tr>`, e un elenco scritto direttamente dentro un altro, senza `<li>`, lasciano il blocco come testo. Una tabella molto grande supera i limiti di un blocco HTML (20 mila caratteri o 2 mila tag) e non viene disegnata.
- HTML: fuori dall'[elenco](#html) nulla viene disegnato, inclusi `<span>`, `<center>`, `<font>`, `<hr>`, `<blockquote>`, `<dl>`, `<picture>` e i commenti (`<!-- -->`), che appaiono così come sono scritti. Il Markdown scritto dentro un blocco HTML non viene interpretato, come su GitHub. In un `<div align="center">` attorno a paragrafi Markdown con righe vuote nel mezzo, i due tag restano come testo e ciò che sta tra di essi appare senza centratura. Un titolo scritto in HTML (`<h2>`) viene disegnato, ma non entra in **Vai al titolo…** né funge da destinazione per un collegamento. `align` su un'immagine viene ignorato. Un tag con `<` dentro il valore di un attributo non viene letto. Dei riferimenti a caratteri con nome, solo i più usati vengono sostituiti con il relativo carattere.
- Sezioni comprimibili: testo dopo `</summary>` sulla stessa riga, o `</details>` con qualcos'altro sulla riga, e non c'è nessuna sezione. Aperta o chiusa è uno stato della finestra dell'editor, non del file. Le frecce su e giù saltano direttamente oltre il riepilogo di una sezione (le frecce laterali vi entrano). Il triangolo non riceve il focus da tastiera: da tastiera, usa i tasti per comprimere ed espandere. Su una tastiera in cui le parentesi quadre non si trovano nella posizione del layout americano, tali tasti sono stati verificati solo tramite simulazione (vedi [Test](#test)).
- Comprimere sezioni: comprimono solo i titoli (elenchi, citazioni e blocchi di codice no), e un titolo scritto in HTML (`<h2>`) non comprime. I triangoli appaiono solo con il mouse sopra l'editor e non ricevono il focus da tastiera: da tastiera, usa i tasti. Una sezione compressa non si espande insieme al documento: se il titolo che la chiudeva viene eliminato, ciò che è entrato a farne parte appare dopo `…`. Cambiando scheda e tornando vengono ricordate fino a 2 mila sezioni compresse. In un documento grande che l'editor sta ancora leggendo, il triangolo, i tasti e i comandi avvisano e non comprimono nulla: basta ripetere subito dopo. Le scorciatoie a due tasti (`Ctrl/Cmd+K Ctrl/Cmd+0` e `Ctrl/Cmd+K Ctrl/Cmd+J`) non sono state premute dentro VS Code: i test eseguono i comandi.
- Menu contestuale: **Taglia**, **Copia** e **Incolla** sono di VS Code e appaiono sempre; in modalità lettura, **Taglia** e **Incolla** non fanno nulla. Con `markdown.math.enabled` disattivata, **Inserisci formula** esce dai menu e dal riquadro comandi; una scorciatoia da tastiera assegnata al comando lo esegue comunque, scrivendo i marcatori che appaiono quindi come testo. Il numero di una nota a piè di pagina non viene trattato come collegamento. Quali voci appaiono in ciascun punto è deciso da VS Code, in base alle condizioni del manifesto e a ciò che la pagina comunica del clic: entrambe le parti sono state verificate, ma il menu in sé non viene aperto dai test (vedi [Test](#test)).
- Copia come testo formattato: formule, diagrammi e video vanno così come sono scritti, non come disegno; le immagini del progetto non vengono incorporate; i colori del codice e le dimensioni delle immagini indicate in Markdown non vengono inclusi. Come appare il risultato dipende dal programma in cui si incolla. La scrittura reale negli appunti non viene effettuata dai test automatici, e l'operazione Incolla in un altro programma non è stata verificata da essi (vedi [Test](#test)). Un tratto copiato dal menu `…` o dal riquadro comandi e incollato in un altro editor visuale, diverso da quello che ha effettuato la copia, viene letto come testo formattato da qualsiasi altra origine: i collegamenti per riferimento tornano con l'indirizzo scritto nel collegamento stesso.
- Diagrammi ingranditi e salvati: i pulsanti sopra il disegno sono per il puntatore; da tastiera, usa i comandi con il cursore nel codice del diagramma. Il diagramma ingrandito è quello del momento in cui è stato aperto: non segue quanto digitato successivamente. L'immagine salvata usa i colori chiari e i font comuni, non quelli del tema dell'editor; le etichette dei diagrammi Mermaid vanno come testo del disegno e possono andare a capo in punti diversi da quelli dell'editor. Un diagramma con oltre 8192 pixel di lato, o troppo grande per essere disegnato dal browser, viene salvato in un PNG più piccolo del doppio del disegno oppure solo come SVG. La finestra di salvataggio non viene aperta dai test automatici (vedi [Test](#test)).
- Testo annidato per migliaia di livelli:
  - Blocchi dentro blocchi (citazione in citazione, elenco in elenco) vengono letti fino a 100; il marcatore che ne aprirebbe un altro resta testo. Un elenco conta due, sé stesso e la propria voce: sono 50 elenchi, o 100 citazioni. È il limite dell'anteprima Markdown di VS Code. Ciò che non contiene blocchi (titolo, blocco di codice, tabella) viene letto a qualsiasi profondità.
  - Nel testo, enfasi dentro enfasi, dentro un collegamento, o tag HTML uno dentro l'altro vengono disegnati fino a 32 livelli; ciò che è più profondo appare così com'è scritto, con i marcatori. Lo stesso vale per il testo di un titolo nell'elenco delle sezioni e nella struttura del documento.
  - Un blocco di codice annidato oltre 1.500 livelli (parentesi dentro parentesi, ad esempio) appare senza colori, nell'editor e nella pagina esportata, e un front matter così appare come è scritto. Lunghe catene di operatori o di chiamate, che sono codice reale, restano sotto questo limite e mantengono i colori.
  - Un documento il cui albero supera i 2.000 livelli totali (un paragrafo con enfasi annidata migliaia di volte, o lo YAML del front matter), o in cui il parser fallisce, viene mostrato interamente come testo semplice, senza disegni né avvisi, e resta modificabile; torna a essere disegnato quando smette di esserlo. Nell'esportazione e nella copia come testo formattato, un testo che non ha potuto essere letto viene inserito come scritto, e i titoli di un file simile non appaiono negli elenchi.
  - Il tempo di lettura di un paragrafo con migliaia di marcatori di enfasi annidati ha smesso di crescere con il quadrato del loro numero: al posto dell'abbinamento dei marcatori del parser Markdown, l'estensione ne usa uno che produce gli stessi alberi in tempo proporzionale alla lunghezza del testo (`src/shared/markPairing.ts`). Nei test di unità, su questo Mac, 20 mila livelli in un solo paragrafo vengono letti in circa 20 ms; con l'abbinamento del parser, in 1,3 s. Dentro VS Code, con un paragrafo del genere nel documento, ogni lettera digitata richiede circa 16 ms; con l'abbinamento del parser, l'editor non rispondeva in tempo allo stesso test. Ciò che continua a crescere in modo quadratico appartiene al parser stesso ed è rimasto invariato: migliaia di collegamenti consecutivi in uno stesso paragrafo (circa 0,15 s con 10 mila, 0,5 s con 20 mila e 2 s con 40 mila) e migliaia di marcatori di enfasi non chiusi seguiti da parentesi quadre di chiusura spaiate (0,3 s con 20 mila marcatori totali, 1,1 s con 40 mila), ogni volta che il paragrafo viene letto. Con un collegamento per paragrafo, il tempo è proporzionale alla lunghezza del testo.
- Esportare in HTML: i colori del codice sono quelli della pagina, non quelli del tema di VS Code, e seguono le categorie colorate dall'editor (le righe aggiunte e rimosse di un `diff`, ad esempio, non hanno colore in nessuno dei due). Un blocco in cui il codice è annidato oltre 1.500 livelli va senza colori, come nell'editor. I collegamenti ad altri documenti puntano al file Markdown, non a una sua pagina esportata. Un percorso che inizia con `/` resta così com'è scritto: è valido su un sito la cui radice è quella del progetto, non su una pagina aperta dal disco. Un'immagine oltre il limite, o in eccesso rispetto al limite totale, resta come percorso, e scompare se la pagina viene spostata altrove senza di essa; lo stesso vale per i video, che non vengono mai incorporati nella pagina. Oltre 200 immagini, 200 diagrammi o 2 mila formule, ciò che eccede va come percorso o come codice. Le etichette dei diagrammi Mermaid vengono disegnate come testo del disegno, non come HTML, e possono andare a capo in punti diversi dall'editor. Una pagina con formule risulta circa 0,4 MB più grande, per via del foglio di stile e dei font che le disegnano; in un programma che ignora i fogli di stile (alcuni client di posta), le formule appaiono come simboli in sequenza. La finestra di salvataggio e l'apertura nel browser non vengono esercitate dai test automatici (vedi [Test](#test)).
- Esportare in PDF: richiede un browser basato su Chromium (Chrome, Edge, Chromium, Brave) sul computer in cui gira l'estensione; Safari e Firefox non sono utilizzabili. In una finestra remota (SSH, WSL, container) quel computer è la macchina remota, che normalmente non ne ha uno. È stato verificato su macOS con Chrome; su Windows e Linux i percorsi e la chiamata sono coperti da test di unità, ma il comando non è stato eseguito su di essi, e un Chromium installato come pacchetto isolato (Snap, Flatpak) potrebbe non riuscire a leggere la cartella temporanea. I collegamenti ad altri file del progetto diventano testo, e un'immagine che non rientra nei limiti appare con il proprio testo alternativo. I margini e il piè di pagina con il numero di pagina sono fissi; il numero appare solo nei browser recenti (in Chrome dalla versione 131). Non ci sono segnalibri/sommario nel PDF né intestazione. La finestra di salvataggio e il pulsante per aprire il PDF non sono esercitati dai test automatici.
- Struttura del documento: la sezione selezionata è quella in cima all'editor, non quella del cursore, e cambia solo quando l'editor viene fatto scorrere o portato a un titolo. Un titolo scritto in HTML (`<h2>`) non entra nell'albero, così come non entra in **Vai al titolo…**. La vista esiste solo finché c'è un editor visuale aperto, e il suo aspetto (icone, rientri) è quello di VS Code.
- Scorrimento sincronizzato: quando a guidare è l'editor visuale, l'editor di testo raggiunge la riga esatta correggendo la propria richiesta, il che può apparire come uno o due piccoli scatti subito dopo lo scorrimento. Dentro un paragrafo che occupa più righe a schermo il punto può risultare spostato di una riga a schermo; dentro una tabella o un diagramma è proporzionale, non la riga esatta. Restano approssimativi anche la fine del documento (l'editor di testo non scorre oltre), un editor di testo con meno di una decina di righe visibili e uno con sezioni compresse visibili, in cui la correzione non viene fatta e il punto può cadere dentro una di esse. Con i titoli fissi (`editor.stickyScroll`) attivi, la riga esatta è la prima dell'area dell'editor, e VS Code disegna i titoli sopra le prime righe. Subito dopo il ridimensionamento di un editor visuale (dividendo la finestra, ad esempio), il suo scorrimento non viene trasmesso per un istante. È stato verificato con gli editor su due colonne; la rotellina del mouse e la barra di scorrimento non sono usate dai test.
- Conteggio parole: viene eseguito riga per riga, senza il parser Markdown, per costare poco su un documento grande. Il codice inline (tra apici inversi) e le formule inline contano per le parole che contengono; il testo dentro i tag HTML conta. Il tempo di lettura è una stima a 200 parole al minuto, senza opzione per altra velocità.
- Formule: una riga vuota chiude una formula su righe proprie che non è ancora stata chiusa, e le sue righe restano come testo (nell'anteprima di VS Code, un `$$` spaiato trascina con sé il resto del documento); perciò non ci sono righe vuote dentro una formula. Una formula nel testo con oltre 4 mila caratteri, o qualsiasi formula con oltre 10 mila, appare come testo. Una macro definita in una formula (`\newcommand`, `\def`) vale solo in essa: per tutte, usa `markdown.math.macros`. Sulla riga del marcatore di un elenco (`- $$`), una formula su righe proprie appare come testo. I messaggi di errore di KaTeX sono in inglese. Copiare un tratto contenente una formula ne copia il testo, non il disegno.
- PlantUML: il disegno usa il motore di layout proprio di PlantUML, non Graphviz, quindi può differire da ciò che produce PlantUML installato sulla macchina. Degli accessori della libreria standard sono inclusi solo temi, emoji e icone OpenIconic; gli altri (C4, ad esempio) non sono disponibili. Alcuni tipi di diagramma non esistono in questo motore, e l'errore appare al posto del disegno. Il testo di un disegno PlantUML non può essere selezionato.
- Video: VS Code non riproduce WebM (VP8, VP9), AV1 né MPEG-4 Part 2; H.264 in `.mp4` e `.mov` funziona. Il test è stato eseguito con video senza audio.
- Trascinamento: i file esterni al progetto non sono accettati. Incolla invece li accetta e salva il file.
- Incolla: annullare non elimina il file salvato. L'audio entra come collegamento, senza lettore. Nella conversione di testo formattato, colori, font e dimensioni vanno persi, le celle unite di una tabella diventano celle vuote e le immagini incorporate nella pagina non vengono importate.
- Avvisi di altre estensioni: non appaiono dentro tabelle, diagrammi e video disegnati. Il correttore ortografico integrato in VS Code per i campi di testo non viene usato nell'editor.
- Front matter: i commenti non appaiono nella tabella; lo YAML che non è un campo (riferimenti, tipi, gruppi scritti su una sola riga, elenchi di gruppi) viene mostrato così com'è scritto e modificato come testo; `yes`, `no`, `on` e `off` non diventano caselle di spunta; un valore digitato senza virgolette viene letto dallo YAML come booleano, numero o data quando ne ha la forma.
- Note a piè di pagina: mentre si modifica, la nota appare dov'è scritta; riunite alla fine del documento, come le mostra GitHub, appaiono in modalità lettura, nella pagina esportata, nel PDF e nella copia come testo formattato. Una nota a cui il testo non rimanda e la seconda nota con la stessa etichetta restano sempre dov'erano scritte. Riunite in modalità lettura, le note non sono raggiungibili dal cursore, e la ricerca dell'editor trova comunque il loro testo nelle righe nascoste senza poterlo mostrare; una citazione dentro una nota appare senza barra e un titolo ha la dimensione del testo. In un documento molto lungo, le note scritte oltre ciò che l'editor ha già letto (legge circa 100 mila caratteri oltre la parte visibile) entrano nell'elenco finale quando vengono lette: scorrendo fin lì, oppure facendo clic su un riferimento, che ordina di leggere il documento fino alla fine; se tale lettura supera un secondo, il clic porta al punto in cui la nota è scritta. Dentro una nota, tabelle, diagrammi, formule su righe proprie, video e blocchi HTML appaiono così come sono scritti, senza disegno; nella pagina esportata e nella copia come testo formattato escono come nel resto del documento. Un blocco di codice creato solo con il rientro, scritto subito sotto una nota, diventa un paragrafo della nota stessa, come su GitHub: separa i due con un altro paragrafo o usa un blocco delimitato da apici inversi. Una nota scritta dentro un blocco HTML o una formula su righe proprie è testo del blocco, ma il riferimento ad essa appare comunque come numero. Da tastiera, **Vai alla nota a piè di pagina** vale per il riferimento o la nota su cui si trova il cursore del testo: in una cella di tabella disegnata e in modalità lettura, andare alla nota e tornare si fa con il mouse. `F12` è il tasto usato da VS Code per andare alla definizione; per cambiarlo, usa le **Scelte rapide da tastiera** di VS Code (`ayvumd.goToFootnote`).
- Sommario: segue ciò che viene digitato in questo editor, poco meno di un secondo dopo l'ultimo tasto. Ciò che cambia tramite annulla e ripeti, tramite un altro editor dello stesso file o tramite un altro programma non lo aggiorna: resta per il tasto successivo o per il comando. Non si aggiorna automaticamente neppure in modalità lettura, in un documento di sola lettura o in un documento che non viene letto fino alla fine entro 30 ms: lì, usa il comando. Annullare subito dopo un aggiornamento automatico annulla prima l'aggiornamento e solo dopo ciò che era stato digitato; dopo aver annullato, il sommario non viene riscritto da solo. Vengono inclusi i titoli di tutti i livelli, senza opzione per limitare la profondità. I marcatori scritti dentro un elenco o una citazione non vengono riconosciuti. In un documento grande che l'editor sta ancora leggendo, il comando avvisa e non scrive nulla: basta eseguirlo di nuovo subito dopo.
- Suggerimenti durante la digitazione: subito dopo il marcatore di una voce di elenco, `/` non propone tabella, diagramma né formula, e i comandi che inseriscono tali blocchi li scrivono sotto l'elenco, fuori da esso: dentro la voce, vanno su una riga rientrata (vedi [Suggerimenti durante la digitazione](#suggerimenti-durante-la-digitazione)). Il sommario viene sempre scritto a inizio riga, fuori da elenchi e citazioni. L'elenco dei linguaggi appare solo con il cursore alla fine della prima parola dopo il delimitatore, e contiene i linguaggi evidenziati dall'editor: un nome sconosciuto non è nell'elenco, ma può essere digitato. Per un file con spazi nel nome, digita l'inizio del nome e sceglilo dall'elenco: fuori da `<` e `>` lo spazio termina l'indirizzo, e `%20` digitato non viene confrontato con i nomi. Iniziando una nuova nota a piè di pagina, il cursore va alla nota in fondo al documento; `Ctrl/Cmd+clic` sul numero davanti ad essa mostra nuovamente il punto nel testo, e il cursore resta sulla nota finché non fai clic dove vuoi proseguire.
- Tabelle larghe: una parola senza spazi (un indirizzo, un nome con punti) allarga l'intera colonna e la tabella passa a scorrere lateralmente; date e parole con trattino si spezzano sul trattino. Con una cella aperta, una parola digitata che non entra nella colonna appare spezzata finché la cella non si chiude, e solo allora la colonna si allarga. In una tabella che entra nella larghezza del testo, aprire una cella con un collegamento dall'indirizzo lungo ridistribuisce comunque le colonne mentre è aperta.
- Ordinare una tabella: `1,234` e `1.234` da soli possono essere letti in due modi, e vale la convenzione della lingua di VS Code (in italiano, virgola per i decimali e punto per le migliaia). Le date risultano ordinate solo se scritte con l'anno davanti (`2024-03-01`). Le unità non vengono convertite: `900 MB` viene dopo `1,5 GB`. Spostare una colonna in una tabella scritta senza le barre esterne riscrive gli spazi delle due celle scambiate.
- Campi del front matter e celle di tabella: con un campo aperto, `Ctrl/Cmd+Z` resta nel campo e non annulla nel documento. Se il tasto annulla ciò che è stato digitato nel campo non è stato verificato dentro VS Code; `Esc` annulla tutto ciò che vi è stato digitato. La cronologia del documento torna attiva quando il campo si chiude.
- Documenti molto grandi: la digitazione diventa più lenta quanto più testo precede il cursore. In un documento di 20 mila righe ogni lettera richiede da 3 a 5 ms; con 100 mila righe (3,4 MB), 5 ms a metà e 23 ms alla fine del documento, più di un fotogramma dello schermo. Quasi tutto questo tempo è del parser Markdown della libreria dell'editor, che a ogni modifica attraversa tutti i blocchi già letti (circa 3 ms su 20 mila righe) e, alla fine di un documento di 100 mila righe, consuma tutti i 20 ms che ha a disposizione. Ciò che l'editor fa per conto proprio a ogni modifica (l'elenco delle tabelle, dei diagrammi e delle sezioni del documento, e il conteggio dei livelli dell'albero, il limite di 2.000 livelli sopra citato) costa meno di 1 ms alla fine di un documento di 20 mila righe (vedi [Leggerezza](#leggerezza)). Subito dopo un salto verso un punto lontano di un documento di tali dimensioni, le prime lettere richiedono circa 22 ms ciascuna, finché il parser non raggiunge quel punto.
- Blocchi di codice: i colori arrivano un istante dopo il testo la prima volta che una pagina ha un blocco in un linguaggio noto, perché il file dei linguaggi viene richiesto solo allora (nelle misurazioni è arrivato tra 40 e 100 ms dopo la richiesta).
- Editor predefinito: con l'editor visuale come predefinito, ciò che richiede il file a una riga specifica apre il documento all'inizio. Ciò è stato verificato con il comando di VS Code che apre un file a una riga; i clic su un risultato di ricerca e nel pannello Problemi seguono lo stesso percorso, ma non sono stati provati manualmente.
- Cambio di editor: la posizione è mantenuta dai pulsanti e dai comandi dell'estensione. **Riapri editor con…** e **Apri con…**, di VS Code, non passano da essa. Viene portata solo la selezione principale: gli altri cursori restano indietro. Quando la riga in cima all'editor di testo cade dentro una tabella, un diagramma o un video, l'editor visuale mostra l'intero disegno dall'inizio.
- La ricerca dell'editor sostituisce la ricerca integrata di VS Code all'interno di questo editor.
- Lingue: i testi in spagnolo, francese, tedesco e italiano seguono il vocabolario di VS Code in tali lingue, ma non sono stati revisionati da madrelingua.
- Testato su VS Code 1.147 e 1.148 per macOS (Apple Silicon). L'estensione non ha codice nativo, quindi lo stesso pacchetto vale per Windows, Linux e macOS, Intel o ARM; tali altre combinazioni non sono ancora state provate.

## Sviluppo

Requisiti: Node.js 22.12 o più recente e npm.

```sh
npm run deps            # installa le dipendenze (npm ci)
npm run typecheck       # controllo dei tipi
npm test                # test di unità
npm run test:coverage   # gli stessi test, con la copertura di ogni file di src/
npm run build           # genera dist/ (sviluppo, con source map)
npm run harness         # banco di prova: l'editor in un browser normale, su http://127.0.0.1:5179/
npm run e2e             # test dentro il VS Code installato sulla macchina
npm run package         # genera dist/ di produzione e ayvumd-<versione>.vsix in questa cartella
```

Per provare l'estensione dai sorgenti, apri questa cartella in VS Code e usa **Esegui ed esegui debug → Run Extension** (`F5`).

`AYVUMD_DIST` indirizza la build, il banco di prova e i test dentro VS Code verso un'altra cartella di output, senza toccare `dist/`. Serve per lavorare mentre una finestra di VS Code è caricata da `dist/`:

```sh
AYVUMD_DIST=/percorso/per/dist-dev npm run build
AYVUMD_DIST=/percorso/per/dist-dev npm run harness
AYVUMD_DIST=/percorso/per/dist-dev npm run e2e
```

Per installare il pacchetto: **Estensioni → … → Installa da VSIX…**, oppure `code --install-extension ayvumd-<versione>.vsix`. Dove VS Code è gestito da un'organizzazione che limita le estensioni consentite (`extensions.allowed`), il pacchetto viene rifiutato finché l'estensione non viene aggiunta all'elenco.

### Test

`npm test` esegue i test di unità, solo con Node. `npm run e2e` apre una finestra di VS Code con profilo e cartella delle estensioni dedicati, in una cartella temporanea, ed esercita l'editor reale: digitazione, tabelle (con spostamento, ordinamento e scorrimento di quelle larghe), front matter, riquadri, note a piè di pagina, HTML e sezioni comprimibili, tabelle ed elenchi scritti in HTML, blocchi dentro elenchi e citazioni, codice annidato oltre quanto colorato dall'editor, citazioni, elenchi ed enfasi annidati per migliaia di livelli, sommario, sezioni compresse tramite i titoli, ciò che il menu contestuale riceve ed esegue, conteggio parole, scorrimento sincronizzato tra i due editor e tra due editor visuali, copia come testo formattato, esportazione in HTML e PDF, struttura del documento nella barra laterale, diagrammi, formule, collegamenti, suggerimenti durante la digitazione, video, trascinamento, incolla, titoli, avvisi di un'altra estensione, coppie e cursori, comandi, editor predefinito, passaggio tra i due editor, salvataggio, modifiche effettuate da un altro programma, un documento di 20 mila righe e i testi in ciascuna lingua. Le tue impostazioni, estensioni, finestre aperte e gli appunti non vengono toccati: ciò che i test scrivono nelle impostazioni va nel profilo usa e getta e nella cartella temporanea.

I test di unità sono scritti per non dipendere dalla velocità della macchina. Quelli che proteggono da un testo costruito per rallentare (un pattern di file, un HTML, il testo di un trascinamento) misurano il tempo di CPU consumato dal test, non il tempo di orologio, che su una macchina occupata è quasi tutto attesa. E quelli che modificano un documento e controllano cosa ne ha fatto l'editor riapplicano la modifica quando il parser Markdown non ha finito nel tempo che la libreria dell'editor gli concede a ogni modifica (20 ms): con il parser in ritardo, una sezione la cui ultima riga è stata scritta da un altro editor del documento viene riconosciuta solo dopo, e resta così com'è scritta anziché aprirsi (digitata qui si apre comunque, perché il cursore è su di essa).

| Comando | Cosa fa |
|---|---|
| `npm run e2e` | Testa la copia di lavoro (esegui prima `npm run build`). |
| `npm run e2e -- --coverage` | Lo stesso, seguito dalla copertura del codice eseguito in VS Code e nella pagina dell'editor. |
| `npm run e2e -- --profile=cartella` | Lo stesso, registrando in `cartella` dove va il tempo di CPU delle pagine dell'editor: un file `.cpuprofile` (apribile dagli Strumenti per sviluppatori di Chromium) per l'avvio di ogni pagina e uno per ogni tratto contrassegnato da un test, come la digitazione del test sul documento grande. I limiti di tempo sono esclusi, perché la profilazione rallenta. Non si combina con `--coverage`. |
| `npm run e2e -- --vsix` | Testa il pacchetto: verifica il contenuto del `.vsix`, lo scompatta in una cartella temporanea ed esegue i test su quella copia. |
| `npm run e2e -- --vsix --install` | Lo stesso, sulla copia installata da VS Code stesso in un profilo usa e getta. |
| `npm run e2e -- --only=parole` | Esegue solo i test il cui nome contiene queste parole; più frammenti di nome vanno separati da una barra verticale (`--only="un tratto\|altro tratto"`). |
| `npm run e2e -- --focus` | Attende, prima dei test, che la finestra di VS Code appena aperta ottenga il focus di sistema (fai clic su di essa). |
| `npm run e2e -- --display=pointer` | Lascia la finestra di test dove la apre VS Code: sullo schermo in cui si trova il puntatore del mouse. |
| `npm run e2e -- --keep` | Conserva la cartella temporanea (profilo e log); con `--coverage`, salva anche un registro di ciò che hanno fatto le pagine dell'editor. |
| `npm run e2e -- --trace` | Come `--keep`, con i log più dettagliati di VS Code. |

I test di annulla e ripeti e quello delle scorciatoie che VS Code inoltra all'editor (`Ctrl/Cmd+Shift+O` e `Ctrl/Cmd+.`) richiedono che la finestra di test abbia il focus di sistema, perché VS Code instrada tali comandi e tasti in base al focus da tastiera. Senza focus vengono saltati, e il risultato indica quanti ne sono stati saltati; con `--focus` e un clic sulla finestra vengono eseguiti.

Il test del documento grande annota, a fine esecuzione, in quanto tempo si è aperto e quanto richiede ogni lettera digitata all'inizio, a metà e alla fine, e fallisce se una lettera supera i 16 ms. Una misurazione oltre il limite viene ripetuta una volta prima di fallire: subito dopo il salto verso metà o fine, le prime lettere attendono che il parser Markdown raggiunga quel punto (la libreria dell'editor impiega fino a 20 ms per modifica, e la misurazione risulta circa 22 ms), e anche un altro programma che occupa la macchina la rallenta. L'annotazione indica quando ciò è accaduto e se la finestra di test si trovava dietro un'altra. Per misurare un'altra dimensione, senza questi limiti: `MVE_E2E_LONG_LINES=100000 npm run e2e -- --only="long document"`.

Il test di caricamento della pagina apre e chiude sei volte due documenti piccoli, uno di solo testo e l'altro con un blocco di codice, e annota, contati dall'inizio del caricamento, quando lo script della pagina è arrivato, quando ha finito di girare e quando è apparso il documento: la prima volta a parte e la mediana delle altre cinque. Una pagina viene ricreata ogni volta che la sua scheda diventa visibile, quindi questo è il costo di un cambio di scheda.

La finestra di test deve inoltre essere effettivamente disegnata. Con la finestra ridotta a icona, nascosta o su un'altra scrivania (dietro un'app a schermo intero, ad esempio), VS Code non assegna dimensioni all'editor, e i test che controllano la posizione degli elementi nella pagina non hanno nulla da verificare. Un test che si ferma in questa condizione viene contato come saltato, con il motivo; per un'esecuzione completa, lascia la finestra visibile.

Ciò che si fa nella finestra di test con il mouse o la tastiera arriva agli editor sotto test: scorrere, fare clic o digitare durante un'esecuzione può far fallire un test senza che ci sia alcun difetto (quello dello scorrimento sincronizzato, ad esempio, verifica dove si trova ciascun editor a ogni passo). VS Code apre una finestra di test sullo schermo in cui si trova il puntatore del mouse e non accetta altra collocazione, né via impostazioni né da riga di comando. Perciò, su un Mac dotato di schermo integrato e un monitor aggiuntivo (un portatile con monitor esterno), lo script sposta la finestra su quell'altro monitor appena nasce, fuori dai piedi di chi usa il computer e sempre della stessa dimensione (1440 × 900, o quanto entra), e l'output indica su quale monitor è stata collocata. A tal fine il VS Code di test viene avviato con `--remote-debugging-pipe`: il protocollo di debug di Chromium tramite due pipe visibili solo allo script, senza aprire alcuna porta. Con `--coverage`, che apre già una porta di debug su `127.0.0.1`, la finestra viene spostata tramite quella porta, perché VS Code, ricevendo entrambi, apre solo le pipe. La pagina sposta la propria finestra su un altro monitor solo con il permesso di gestione delle finestre, concesso per il tempo della richiesta e subito revocato. Con un solo monitor, su un computer senza schermo integrato, su Windows e su Linux, la finestra resta dove l'ha aperta VS Code; `--display=pointer` richiede questo comportamento in ogni caso.

Ciò che i test dentro VS Code non raggiungono:

- **Trascinamento reale.** I test consegnano all'editor lo stesso contenuto che Esplora risorse di VS Code e un browser inseriscono in un trascinamento, ma a rilasciare è il test, non il mouse.
- **Incolla reale.** Allo stesso modo, i test consegnano all'editor l'evento di incolla con testo, testo formattato e file che conterrebbero gli appunti. `Ctrl/Cmd+V` con una schermata copiata dal sistema non viene premuto da essi.
- **Mouse e tastiera reali nelle tabelle e nel front matter.** I test consegnano alla pagina gli eventi di clic e di tasto, e digitano tramite il comando di inserimento testo del browser. Ciò che dipende dal focus reale (fare clic fuori da un campo per salvarlo, `Invio` che va a capo in un testo su più righe, `Spazio` su una casella di spunta, `Invio` su una voce del menu) è stato verificato manualmente sul banco di prova, in un browser, e non dentro VS Code. Lo stesso vale per il clic sul numero di una nota a piè di pagina: con il mouse reale, solo sul banco di prova. E per l'elenco dei suggerimenti: dentro VS Code i test digitano, consegnano alla pagina i tasti che scorrono l'elenco e lo richiamano (`Ctrl+Spazio` inclusa) e verificano ciò che mostra e scrive; con la tastiera reale, solo sul banco di prova. Non è stato verificato se il sistema operativo o VS Code trattengano `Ctrl+Spazio` prima che raggiunga la pagina. Lo stesso vale per `Alt+↑` e `Alt+↓` in una cella di tabella: dentro VS Code i test consegnano questi tasti alla pagina; premuti realmente, solo sul banco di prova, in un browser su macOS.
- **La tastiera di altri sistemi.** I test consegnano alla pagina i tasti per comprimere ed espandere una sezione come li invia la tastiera del sistema su cui girano. Per gli altri sistemi c'è il banco di prova: aperto come `http://127.0.0.1:5179/?platform=Win32` (o `?platform=Linux%20x86_64`), la pagina si dichiara di quel sistema e l'editor passa a usarne i tasti. Così sono stati verificati, con i tasti inviati da una tastiera americana e da una brasiliana (ABNT2) su Windows e Linux. È una simulazione: su Windows e Linux reali non sono stati premuti.
- **La finestra di salvataggio e il browser.** Esportando in HTML e salvando un diagramma come immagine, il test indica all'estensione dove salvare, al posto di chi risponderebbe alla finestra di salvataggio di VS Code, e verifica il file salvato: la finestra non viene aperta e il pulsante che apre la pagina nel browser non viene cliccato. Nel diagramma ingrandito, i test premono i pulsanti e consegnano i tasti alla pagina; rotellina del mouse, gesto di pizzico e trascinamento sono stati verificati manualmente sul banco di prova. Immagini e disegni della pagina vengono caricati dal test nella pagina stessa dell'editor, non in un browser.
- **Il browser che genera il PDF.** Un test sostituisce il browser con un programma fittizio, che registra come è stato invocato, conserva la pagina ricevuta e scrive un proprio PDF: così vengono verificati i parametri della chiamata, la pagina, la cartella temporanea (che scompare alla fine), la carta dell'impostazione, il browser che fallisce e il computer senza browser. Un altro test usa il browser reale, quando la macchina ne ha uno (qui Chrome), e verifica il PDF generato: il titolo, il collegamento web e l'assenza di qualsiasi percorso del computer al suo interno; senza browser, questo test viene saltato. Entrambi indicano all'estensione dove salvare: la finestra di salvataggio non viene aperta e il pulsante per aprire il PDF non viene cliccato. Su Windows il primo viene saltato, perché il programma fittizio è uno script shell. L'aspetto delle pagine è stato verificato manualmente su un campione.
- **La vista della struttura.** Ciò che la vista mostra e quale titolo seleziona viene calcolato fuori da VS Code (`structureModel.ts`) e verificato dai test di unità, attendendo la pausa nella digitazione. Dentro VS Code, i test leggono ciò che la vista gli consegna (titoli, rientro, messaggio, titolo selezionato) ed eseguono il comando di un titolo come farebbe un clic. L'albero disegnato da VS Code nella barra laterale e il clic su di esso non vengono aperti visivamente.
- **Testo annidato per migliaia di livelli.** Il punto in cui lo stack si esaurisce dipende dal computer. Con lo stack di Node, di circa 1 MB, i test di unità riproducono gli errori contenuti dai limiti: ciò che colora il codice attraversa poco meno di 4.000 livelli, e il limite del documento è la metà. Il margine di sicurezza è doppio: con metà dello stack, un documento al limite potrebbe già non essere colorato. Il parser Markdown della libreria dell'editor si esaurisce prima di chi colora: con questo stack, non riesce a leggere un paragrafo con enfasi annidata tra 2.200 e 2.400 volte quando è la prima cosa letta dal programma (dopo aver letto abbastanza, arriva più lontano). L'effetto è lo stesso del limite: il documento appare come testo semplice e il testo letto una sola volta (nell'esportazione, nella copia, nei titoli di un altro file) va così com'è scritto. Per questo i test affermano soltanto che un testo viene letto fino a 1.500 livelli di enfasi; oltre tale soglia, affermano che nulla si blocca o va in errore. Nella finestra di test di VS Code su questo Mac lo stack è più grande, e lì i test verificano i limiti stessi (100 blocchi, 32 livelli disegnati, 1.500 nel codice, 2.000 nel documento), che non ne dipendono. Ogni limite è stato rimosso una volta per vedere fallire i relativi test: senza i due del documento, un paragrafo con enfasi annidata 2.400 volte lasciava l'editor bloccato senza risposta.
- **Un'altra estensione reale.** Gli avvisi e le correzioni provengono da un correttore ortografico fittizio, creato dal test con la stessa interfaccia usata dalle estensioni.
- **Area di lavoro non attendibile.** La finestra di test si fida della cartella. La regola che impedisce di salvare fuori dall'area di lavoro è verificata nei test di unità.
- **Menu.** I test eseguono i due comandi di editor predefinito e verificano l'impostazione e l'editor in cui si apre un file. Quale dei due appaia nel menu e nel riquadro comandi viene deciso da VS Code, in base a una condizione del manifesto, e ciò non viene aperto visivamente per verifica. Lo stesso vale per il menu contestuale, che è di VS Code e i test non aprono. Verificano entrambe le estremità: ciò che la pagina comunica a VS Code sul punto del clic (nel testo, in una tabella, su un collegamento, in modalità lettura) e ciò che i comandi del menu fanno con quanto ricevono da VS Code; le condizioni di ogni voce sono verificate nel manifesto, nei test di unità. Il clic destro reale è stato eseguito solo sul banco di prova, in un browser su macOS.
- **Gli appunti reali.** I test non scrivono su di essi: appartengono a chi usa il computer. Per **Copia come testo formattato**, pongono alla pagina la domanda che fa il browser alla copia e verificano la risposta (il testo formattato, il Markdown e l'indicazione che entrambi vanno insieme), che la selezione della pagina torni come prima e che VS Code conceda alla pagina il permesso di scrivere negli appunti. La copia in sé, dal menu o dal riquadro comandi, e l'incolla in un altro programma restano all'utente.
- **Scorrimento con il mouse.** I test fanno scorrere l'editor di testo chiedendo a VS Code di mostrare una riga e l'editor visuale chiedendo lo stesso alla pagina, e verificano dove arriva l'altro: la riga esatta, in entrambe le direzioni, con le impostazioni predefinite di VS Code (titoli fissi attivi). Il calcolo che porta l'editor di testo alla riga esatta (`screenRows.ts`) è verificato nei test di unità contro un editor fittizio che manda a capo le righe come VS Code, su migliaia di documenti e larghezze casuali. Rotellina del mouse, tastiera e barra di scorrimento non vengono usati.
- **Scorciatoie a due tasti.** `Ctrl/Cmd+K Ctrl/Cmd+0` e `Ctrl/Cmd+K Ctrl/Cmd+J` vengono consegnati da VS Code, in base al focus da tastiera. I test eseguono i due comandi e verificano nel manifesto i tasti e la condizione di ciascuno; i tasti non vengono premuti.
- **VS Code in un'altra lingua.** La finestra di test non dispone di language pack, quindi resta in inglese. I test fanno scegliere all'estensione ciascuna lingua come se VS Code fosse impostato su di essa e verificano i testi nella pagina e negli elenchi. I titoli dei comandi, tradotti da VS Code a partire da `package.nls.<lingua>.json`, vengono verificati solo nei file: stesse chiavi, nulla di vuoto. Il fatto che VS Code accetti `"locale": "es-co"` restando in spagnolo è stato verificato nel suo codice, non in una finestra in spagnolo.

### Leggerezza

La pagina dell'editor viene ricreata ogni volta che la sua scheda diventa visibile (VS Code non la conserva mentre la scheda è nascosta), quindi ciò che la pagina carica si paga a ogni cambio di scheda; e ciò che l'editor fa a ogni modifica si paga a ogni tasto digitato. Cosa fa l'editor per pesare poco su entrambi i fronti:

- **La pagina carica solo l'editor.** Lo script della pagina (`webview.js`) pesa 0,9 MB. I linguaggi dei blocchi di codice (oltre cento, 1,05 MB) stanno in `languages.js`, che la pagina richiede solo quando il documento ha un blocco di codice in un linguaggio noto, con il documento già sullo schermo. Anche Mermaid, PlantUML e KaTeX sono file separati, richiesti solo quando il documento ha un diagramma o una formula. I due script vengono compilati separatamente, e ciò che un linguaggio usa dell'editor deve essere la stessa copia usata dall'editor; perciò la pagina passa a `languages.js`, al caricamento, i pacchetti condivisi tra i due. La build individua quali sono e si ferma se uno resta duplicato in entrambi.
- **A ogni modifica, vengono rilette solo le righe interessate.** Tabelle, diagrammi, formule, HTML e sezioni del documento non vengono cercati di nuovo sull'intero documento: restano validi quelli già trovati, spostati dove si trovano ora, e viene riletta solo la parte modificata (`scanBlocks`, in `src/webview/livePreview/blocks.ts`). La parte si trova confrontando ciò che il documento aveva prima con ciò che ha ora: i blocchi che il parser non ha ricreato sono gli stessi oggetti. Un test modifica documenti in tremila modi diversi e confronta, a ogni passo, con la lettura dell'intero documento.
- **I colori vanno direttamente ai blocchi visibili sullo schermo.** La libreria che assegna i colori percorre l'albero del documento dal primo blocco fino a quelli sullo schermo, a ogni modifica e a ogni scorrimento: vicino alla fine di un documento di 20 mila righe sono diecimila passi. L'editor raggiunge i blocchi sullo schermo per posizione e consegna ciascuno alla stessa libreria (`src/webview/colouring.ts`), cosicché i colori restano quelli forniti da essa; un test verifica ciò su tratti arbitrari di un documento.
- **Il conteggio dei livelli dell'albero** (la protezione contro documenti troppo profondi, in `src/shared/parseGuard.ts`) riconosce i blocchi dall'ordine in cui li ha visti nel conteggio precedente, prima di cercare ciascuno in una tabella.

Misurato sullo stesso computer, con la build precedente e quella successiva testate in esecuzioni alternate (`npm run e2e -- --only="the page of an editor|a long document"`), due esecuzioni ciascuna, con la finestra di test dietro un'altra:

| | Prima | Dopo |
|---|---|---|
| Script caricato da ogni pagina | 1.904 KB | 899 KB |
| Lettera digitata alla fine di un documento di 20 mila righe (669 KB) | 7,1 e 7,2 ms | 4,6 e 4,3 ms |
| Lettera digitata a metà documento | 6,9 e 6,2 ms | 5,2 e 4,6 ms |
| Lettera digitata all'inizio | 2,9 e 3,0 ms | 2,6 e 3,2 ms |
| Pagina pronta, documento di 20 mila righe | 84 e 98 ms | 71 e 81 ms |
| Pagina pronta, piccolo documento di solo testo (mediana di cinque caricamenti) | 72 e 86 ms | 69 e 85 ms |
| Pagina pronta, piccolo documento con un blocco di codice | 66 e 79 ms | 61 e 54 ms |

Ciò che queste misurazioni non mostrano: il caricamento di una pagina piccola non è quasi cambiato. Lo script arriva alla pagina in 20-50 ms, più per il percorso compiuto da VS Code per consegnare un file che per la sua dimensione; caricarne meno della metà risparmia al browser di leggere e trattenere un megabyte di codice sorgente in ogni pagina (questo non è stato misurato), oltre a un po' di tempo. Il pacchetto non è diventato più piccolo: i due script insieme pesano 47 KB in più dello script unico precedente, perché la pagina conserva per intero i pacchetti che passa ai linguaggi. E alla fine di un documento di 100 mila righe una lettera continua a richiedere 23 ms, perché lì il parser della libreria consuma da solo tutti i 20 ms disponibili a ogni modifica.

Alla fine di un documento di 20 mila righe, dei circa 4,5 ms di una lettera quasi 3 ms spettano al parser Markdown della libreria, che riutilizza i blocchi invariati ma li attraversa tutti, e il resto è il disegno della riga. `npm run e2e -- --profile=cartella` mostra questo conteggio funzione per funzione.

### Struttura

| Cartella | Contenuto |
|---|---|
| `src/extension.ts`, `src/host/` | Parte eseguita in VS Code: registra l'editor, sincronizza il documento, apre collegamenti, sceglie la lingua, prepara ciò che entra in un trascinamento, salva i file incollati, informa l'editor su ciò che c'è in una cartella del progetto e quali sezioni ha un documento, inoltra gli avvisi di altre estensioni, trasferisce la posizione da un editor all'altro, mantiene sincronizzato lo scorrimento dei due, conta le parole per la barra di stato, mostra la struttura del documento nella barra laterale (`structureView.ts`, con ciò che non dipende da VS Code in `structureModel.ts`), avvia il browser che genera il PDF (`pdf.ts`, l'unico file che avvia un altro programma) e scrive, su richiesta, l'editor predefinito per i file Markdown. |
| `src/webview/` | L'editor vero e proprio (CodeMirror 6), eseguito dentro la pagina dell'editor. |
| `src/shared/` | Ciò che le due parti condividono: il protocollo dei messaggi, i testi, le ancore dei titoli, il Markdown letto da entrambe (`syntax.ts`), con la sintassi delle note a piè di pagina, quella delle formule e il limite di blocchi dentro blocchi (`nesting.ts`), la protezione dei parser (`parseGuard.ts`), la scrittura del Markdown, la scrittura di byte come testo, il conteggio parole, il punto del documento mostrato insieme dai due editor, il calcolo delle righe a schermo che porta l'editor di testo alla riga esatta (`screenRows.ts`) e l'abbinamento dei marcatori di enfasi in tempo proporzionale alla lunghezza del testo (`markPairing.ts`). |
| `test/` | Test di unità, test dentro VS Code (`test/e2e`) e il banco di prova (`test/harness`). |
| `scripts/` | Build, test, creazione pacchetto e generazione dell'icona, solo con Node. |
| `l10n/`, `package.nls*.json` | Le traduzioni: testi usati dal codice e testi del manifesto. |
| `dist/` | Generato dalla build: `extension.js` (la parte VS Code), `webview.js` e `webview.css` (l'editor), `languages.js` (i linguaggi dei blocchi di codice, caricati solo quando il documento ha un blocco in un linguaggio noto), `mermaid.js` e `plantuml/` (i motori dei diagrammi, caricati solo quando il documento ha un diagramma di quel linguaggio) e `katex.js` (la libreria delle formule, con foglio di stile e font incorporati, caricata solo quando il documento ha una formula). |

Il documento di VS Code è l'unica fonte di verità. L'editor mantiene una copia e le due parti si scambiano solo le modifiche; quando due modifiche si incrociano (tu che digiti mentre un altro programma modifica il file), la tua viene riapplicata sopra l'altra, senza perdere ciò che è stato digitato.

Un file incollato passa dalla pagina all'estensione in byte. VS Code li consegna così solo a un'estensione installata; eseguendo dai sorgenti, con `dist` su collegamento simbolico (vedi sotto), li trasforma in testo lungo il percorso. La pagina scopre qual è il caso con un byte di prova nel primo messaggio e, quando i byte non arrivano come byte, invia i file in base64.

La pagina dell'editor carica intenzionalmente pochi file. VS Code serve i file delle pagine delle estensioni tramite una coda con un numero limitato di richieste contemporanee, e le richieste di una pagina chiusa durante il caricamento continuano a occupare la coda per qualche tempo. Con la libreria dei diagrammi divisa in decine di file, cambiare scheda mentre un diagramma caricava lasciava l'editor successivo bianco per diversi secondi. Per questo ogni script è un solo file, e la libreria delle formule porta dentro di sé il foglio di stile e i venti font. Se nonostante ciò la pagina non si avvia, l'estensione se ne accorge e la ricarica, fino a tre volte.

### Traduzioni

I testi sono in inglese nel codice. Ogni traduzione è un file JSON con il testo in inglese come chiave:

| File | Contenuto |
|---|---|
| `package.nls.json` | Testi del manifesto in inglese: titoli dei comandi e descrizioni delle impostazioni. |
| `package.nls.<lingua>.json` | Gli stessi testi in `pt-br`, `es`, `fr`, `de` e `it`. VS Code sceglie il file. |
| `l10n/bundle.l10n.<lingua>.json` | Tutti i testi usati dal codice, in `pt-br`, `es`, `fr`, `de` e `it`. |
| `l10n/bundle.l10n.es-<paese>.json` | Solo ciò che lo spagnolo di quel paese dice in modo diverso; il resto proviene da `bundle.l10n.es.json`. |

Nel codice, un testo viene richiesto con `l10n.t('Testo in inglese')`, da `src/host/l10n.ts`; i testi della pagina dell'editor stanno in `src/shared/strings.ts` e le arrivano già tradotti. Il formato dei file è quello delle traduzioni di VS Code, ma a leggerli è l'estensione e non `vscode.l10n`: VS Code caricherebbe un solo file, quello della lingua di visualizzazione, senza distinguere i paesi dello spagnolo. La scelta della lingua e del paese si trova in `src/host/locale.ts`.

Per modificare o aggiungere un testo, aggiorna il codice e tutti i file `bundle.l10n` completi; nei file per paese, solo se quel paese lo esprime diversamente. `npm test` verifica che ogni traduzione abbia tutti i testi e nessuno in più, che i segnaposto (`{0}`, `$`) siano mantenuti, che un file per paese contenga solo differenze e che non vi siano caratteri invisibili (uno spazio unificatore si scrive `\u00a0`).

### Progetto in una cartella sincronizzata con il cloud

Se il progetto si trova in una cartella sincronizzata (iCloud, Google Drive, OneDrive), lascia `node_modules` e `dist` fuori da essa: crea le due cartelle altrove e, nel progetto, due collegamenti simbolici con quei nomi. `npm run deps` rileva il collegamento e installa nella relativa destinazione. In questa configurazione non eseguire `npm install` né `npm ci` direttamente nella cartella del progetto, perché sostituirebbero il collegamento con una cartella reale.

### Prima di pubblicare

Il `publisher` in `package.json` è `flaviomauro` e la licenza è MIT (file `LICENSE`). I passaggi per pubblicare su Open VSX si trovano in [OPENVSX.md](OPENVSX.md).

## Componenti di terze parti

Il pacchetto include codice di librerie open source (CodeMirror, Lezer, Mermaid, PlantUML, KaTeX e le relative dipendenze) e i font di KaTeX, che hanno una propria licenza (SIL Open Font License 1.1). L'elenco completo, con le licenze, si trova in `dist/THIRD_PARTY_NOTICES.txt` all'interno del pacchetto.
