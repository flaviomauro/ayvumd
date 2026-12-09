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

## Pourquoi « AyvuMD » ?

**Ayvu** (prononcé *aï-VOU*) vient de la langue et de la cosmologie guarani mbyá (*Ayvú Rapyta*), parlée par un peuple autochtone du Brésil. Il signifie **parole**, **langage** et **âme** — représentant l'essence fondamentale de l'expression humaine. Créé au Brésil, **AyvuMD** applique cette vision au Markdown : transformer le texte brut en une expérience d'écriture claire, visuelle et fluide.

---

**AyvuMD** est un éditeur et lecteur Markdown visuel pour VS Code et les éditeurs compatibles avec Open VSX. Vos fichiers restent du Markdown brut : l'extension modifie uniquement la façon dont vous les visualisez et les modifiez, sans jamais réécrire le texte auquel vous ne touchez pas.

## Fonctionnalités

### Édition visuelle et aperçu en direct
- **Aperçu en direct pendant la saisie :** Les titres, le gras, l'italique, les listes, les citations, les liens, les images et les blocs de code s'affichent directement dans l'éditeur. Les caractères de balisage (`#`, `**`, `[ ]( )`) restent masqués et ne réapparaissent que là où se trouve votre curseur.
- **Tableaux modifiables :** Cliquez dans n'importe quelle cellule pour l'éditer ; utilisez `Tab` et `Entrée` pour naviguer ; utilisez le menu `⋯` pour insérer, déplacer ou supprimer des lignes/colonnes, trier et modifier l'alignement.
- **Front matter YAML champ par champ :** Modifiez les propriétés dans un tableau clair avec des cases à cocher pour les booléens et un menu `⋯` pour ajouter ou supprimer des champs.
- **Alertes et notes de bas de page :** Prend en charge les blocs `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` et `[!CAUTION]`, ainsi que les notes de bas de page cliquables `[^1]` regroupées à la fin en mode lecture et lors des exports.
- **HTML courant et médias :** Restitue `<kbd>`, `<sub>`, `<sup>`, `<br>`, `<img width>`, les paragraphes centrés, `<table>` (y compris `colspan`/`rowspan`), `<ul>`, `<ol>`, `<details>` et les lecteurs `<video>` — même à l'intérieur des listes et des citations.
- **Confort d'un éditeur de texte :** Fermeture automatique des crochets et parenthèses, habillage de la sélection, curseurs multiples, bascule vers le mode lecture et bascule entre thème clair et thème sombre.

### Diagrammes et formules mathématiques
- **Mermaid et PlantUML :** Les blocs ` ```mermaid ` et ` ```plantuml ` sont rendus directement sur place. Cliquez pour les modifier avec aperçu en direct, zoomer ou exporter en PNG/SVG.
- **Formules mathématiques :** Les formules en ligne `$…$` et en bloc `$$…$$` / ` ```math ` sont rendues avec KaTeX selon les règles d'aperçu de VS Code.

### Productivité et navigation
- **Suggestions intelligentes :** Tapez `/` en début de ligne pour les commandes de bloc, `[` ou `(` pour les fichiers du projet et les `#titres`, `[^` pour les notes de bas de page et ```` ``` ```` pour les langages de code.
- **Glisser-déposer et collage :** Déposez ou collez des images/captures d'écran (enregistrées à côté du document), des vidéos, des URL sur du texte sélectionné, ou du HTML enrichi issu de pages web et de feuilles de calcul converti proprement en Markdown.
- **Navigation et plan :** Vue **Structure du document** dans l'Explorateur, `Ctrl/Cmd+Maj+O` pour atteindre les titres, pliage des titres dans la marge, défilement synchronisé avec l'éditeur de texte, compteur de mots et temps de lecture dans la barre d'état, ainsi que mise à jour automatique de la table des matières.
- **Diagnostics et corrections rapides :** Les diagnostics du correcteur orthographique et du linter sont soulignés avec des corrections rapides via `Ctrl/Cmd+.`.

### Exportation et partage
- **Copier en tant que texte mis en forme :** Copiez une sélection ou l'intégralité du document prêt à être collé dans des e-mails, documents ou messageries.
- **Exporter au format HTML :** Fichier HTML autonome sur une seule page intégrant les images, diagrammes, formules et coloration syntaxique.
- **Exporter au format PDF :** Génération de PDF sans interface graphique à l'aide de votre navigateur installé localement (Chrome, Edge, Chromium ou Brave), sans aucune dépendance supplémentaire.

## Premiers pas

1. Ouvrez n'importe quel fichier `.md`.
2. Cliquez sur le bouton **Ouvrir dans l'éditeur visuel** dans la barre de titre de l'éditeur, ou exécutez **AyvuMD : Ouvrir dans l'éditeur visuel** depuis la palette de commandes.
3. Cliquez sur **Ouvrir dans l'éditeur de texte** à tout moment pour revenir en arrière (les deux peuvent être ouverts côte à côte avec défilement synchronisé).

### Définir comme éditeur par défaut (facultatif)

Exécutez **AyvuMD : Ouvrir les fichiers Markdown dans l'éditeur visuel par défaut** depuis la palette de commandes (ou **Ouvrir les fichiers Markdown dans l'éditeur de texte par défaut** pour revenir à l'état initial). Vous pouvez aussi ajouter ceci à votre fichier utilisateur `settings.json` :

```json
"workbench.editorAssociations": {
  "*.md": "ayvumd.editor"
}
```

## Paramètres principaux

| Paramètre | Valeur par défaut | Description |
|---|---|---|
| `ayvumd.defaultMode` | `"edit"` | Mode initial (`"edit"` ou `"read"`) à l'ouverture d'un fichier. |
| `ayvumd.contentWidth` | `900` | Largeur maximale du contenu en pixels (`0` pour toute la largeur). |
| `ayvumd.allowRemoteImages` | `false` | Autoriser le chargement d'images distantes `https://` dans l'éditeur et les exports. |
| `ayvumd.pasteAsMarkdown` | `true` | Convertir en Markdown le HTML ou le texte mis en forme collé. |
| `ayvumd.slashCommands` | `true` | Afficher le menu d'insertion `/` au début d'une ligne. |
| `ayvumd.updateTableOfContents` | `true` | Mettre à jour automatiquement les blocs de table des matières. |
| `ayvumd.pdfPaperSize` | `"A4"` | Format de papier pour l'export PDF (`"A4"` ou `"Letter"`). |
| `ayvumd.pdfBrowserPath` | `""` | Chemin personnalisé du navigateur pour l'export PDF (paramètre utilisateur uniquement). |

## Langues

Disponible en **English**, **Português (Brasil)**, **Español** (avec 7 variantes régionales), **Français**, **Deutsch** et **Italiano**, s'adaptant automatiquement à la langue d'affichage de VS Code.

## Confidentialité et sécurité

- Fonctionne avec une politique de sécurité du contenu (CSP) stricte dans la webview (`default-src 'none'`, scripts restreints par nonce, pas d'`eval`, aucun accès réseau).
- Les images distantes sont **désactivées par défaut** (`ayvumd.allowRemoteImages: false`) et le protocole `http:` non chiffré n'est jamais chargé dans les exports.
- Les liens vers `command:`, `vscode:`, `file:` et `javascript:` sont bloqués.
- L'export PDF s'exécute sans interface graphique avec le réseau désactivé (sauf si les images distantes sont activées) dans un répertoire temporaire privé.

Consultez [SECURITY.md](SECURITY.md) pour le modèle de sécurité complet et le signalement des vulnérabilités.

## Documentation et contribution

- [Limites connues](docs/LIMITATIONS.md) — cas limites et détails propres à chaque plateforme.
- [Guide de contribution](CONTRIBUTING.md) — compilation, exécution des tests unitaires/E2E, harnais de test et traductions.
- [Publication sur Open VSX](OPENVSX.md) — instructions d'empaquetage et de publication.
- [Journal des modifications](CHANGELOG.md) — historique des versions.
- [Licence](LICENSE) — licence MIT.

## Soutenir AyvuMD

AyvuMD est gratuit et open source. S'il vous fait gagner du temps, vous pouvez soutenir son développement via [GitHub Sponsors](https://github.com/sponsors/flaviomauro) ou visiter la [page du projet](https://flaviomauro.github.io/ayvumd/).

Inclut des composants tiers open source (CodeMirror, Lezer, Mermaid, PlantUML, KaTeX) ; les mentions complètes sont incluses dans `dist/THIRD_PARTY_NOTICES.txt`.
