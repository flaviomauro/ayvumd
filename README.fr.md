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

**Ayvu** (prononcé *aï-VOU*) vient de la langue et de la cosmologie Guarani Mbyá (*Ayvú Rapyta*), un peuple autochtone originaire du Brésil. Le mot signifie à la fois **parole**, **langage** et **âme** — représentant le fondement de l'expression humaine. Créé au Brésil, **AyvuMD** transpose ce concept dans le Markdown, transformant le texte brut en une expérience d'écriture visuelle, claire et fluide.

---

Éditeur et lecteur visuel de Markdown pour VS Code. Le fichier reste du Markdown brut :
l'extension change uniquement la façon de le voir et de le modifier.

- **Aperçu en direct.** Les titres, le gras, l'italique, les listes, les citations, les liens, les
  images et les blocs de code s'affichent mis en forme pendant la saisie. Les caractères de balisage
  (`#`, `**`, `[ ]( )`…) disparaissent et réapparaissent uniquement à l'endroit où se trouve le curseur.
- **Tableaux modifiables cellule par cellule.** Cliquez dans une cellule pour la modifier ; `Tab` et
  `Enter` permettent de passer d'une cellule à l'autre ; le menu `⋯` insère, déplace et supprime
  des lignes et des colonnes, trie les lignes selon une colonne et modifie l'alignement.
- **Front matter champ par champ.** Le bloc YAML au début du fichier s'affiche sous forme de tableau
  de propriétés : cliquez sur un nom ou une valeur pour le modifier, cochez ce qui est vrai ou faux
  et utilisez le menu `⋯` pour insérer et supprimer des propriétés. Ce qui ne tient pas dans un champ
  reste modifiable sous forme de texte.
- **Alertes et notes de bas de page.** Une citation commençant par `[!NOTE]`, `[!TIP]`,
  `[!IMPORTANT]`, `[!WARNING]` ou `[!CAUTION]` s'affiche avec la barre et le titre dans la couleur
  du type. `[^1]` s'affiche comme le numéro de la note, et un clic mène à la note puis revient au
  texte. En mode lecture, dans la page exportée et lors de la copie en tant que texte mis en forme,
  les notes sont regroupées à la fin, dans l'ordre des numéros.
- **Le HTML le plus courant.** `<kbd>`, `<sub>`, `<sup>`, `<br>`, une image avec largeur
  (`<img width>`), un paragraphe centré, un tableau (`<table>`, avec des cellules couvrant plusieurs
  colonnes ou lignes), une liste (`<ul>`, `<ol>`) et une section dépliable (`<details>`) sont
  dessinés. Dans une cellule de tableau Markdown, `<ul><li>…</li></ul>` devient une liste. La liste
  de ce qui est dessiné est fermée : le reste continue d'apparaître tel qu'il est écrit.
- **Diagrammes Mermaid et PlantUML.** Les blocs ` ```mermaid ` et ` ```plantuml ` sont dessinés sur
  place. Cliquez sur le dessin pour modifier le code, avec le diagramme mis à jour juste en dessous
  pendant la saisie. Deux boutons au-dessus du dessin permettent de l'agrandir et de l'enregistrer en
  tant qu'image (PNG ou SVG).
- **Formules.** `$…$` au milieu du texte, et `$$…$$` ou un bloc ` ```math ` sur des lignes à part,
  sont dessinés comme des formules, selon les règles de l'aperçu Markdown de VS Code. Cliquez sur la
  formule pour modifier son texte, avec le rendu à côté pendant la saisie.
- **Également dans les listes et les citations.** Un tableau, un diagramme, une formule, une vidéo,
  un bloc HTML ou une section dépliable, écrits dans un élément de liste, une citation ou une alerte,
  sont dessinés sur place, alignés avec le texte environnant, et modifiés comme les autres.
- **Liens entre documents du projet.** Un lien vers un autre fichier Markdown ouvre ce fichier dans
  l'éditeur visuel, directement à la section indiquée. Une commande permet de choisir le document et
  la section et écrit le lien.
- **Suggestions lors de la saisie.** Dans la cible d'un lien, une liste affiche les fichiers et
  dossiers du projet et, après `#`, les sections ; après `][`, les étiquettes définies dans le
  document ; après `[^`, les notes de bas de page ; après les délimiteurs d'un bloc de code, les
  langages ; et `/` au début d'une ligne liste ce qui peut être inséré à cet endroit : titre, liste,
  tableau, diagramme, alerte, note.
- **Glisser-déposer.** Une image devient une image, une vidéo devient un lecteur, un autre document
  ou une adresse web devient un lien.
- **Coller.** Une image copiée ou une capture d'écran est enregistrée à côté du document et insérée
  dans le texte ; une adresse collée sur une sélection devient un lien ; du texte mis en forme copié
  depuis une page web ou une feuille de calcul devient du Markdown, avec tableaux, listes et emphase.
- **Table des matières.** Une commande écrit la liste des titres du document, avec un lien vers
  chacun, et elle suit les titres pendant que vous tapez.
- **Atteindre un titre, avertissements et corrections.** `Ctrl/Cmd+Shift+O` liste les titres du
  document. Ce qu'un correcteur orthographique ou une autre extension signale apparaît souligné, et
  `Ctrl/Cmd+.` liste les corrections proposées.
- **Sections pliables par les titres.** Un triangle dans la marge plie ce qui se trouve sous un titre
  et le réaffiche. Les touches de pliage et de dépliage de l'éditeur de texte font de même, et deux
  commandes plient et déplient tous les titres d'un coup. Le fichier ne change pas.
- **Menu contextuel.** Sur un lien, il ouvre le lien ou copie son adresse ; dans le texte, il
  rassemble les commandes de mise en forme et d'insertion et copie en tant que texte mis en forme ; à
  n'importe quel endroit, il atteint un titre, plie ou déplie tout et ouvre dans l'éditeur de texte.
- **Copier en tant que texte mis en forme.** Une commande copie la sélection, ou le document entier,
  pour être collée dans un e-mail, un document ou une conversation avec les titres, les listes, les
  tableaux et les liens, au lieu des balises Markdown.
- **Exporter au format HTML.** Une commande enregistre le document en une seule page qu'un navigateur
  ouvre de manière autonome, avec les images du projet, les diagrammes et les formules intégrés au
  fichier et le code coloré selon le langage.
- **Exporter au format PDF.** Une autre commande génère le PDF du document en utilisant un navigateur
  déjà présent sur l'ordinateur (Chrome, Edge, Chromium ou Brave), sans ouvrir de fenêtre et sans
  rien installer.
- **Structure du document dans la barre latérale.** Une vue dans l'Explorateur liste les titres du
  document sous forme d'arborescence, suit la section affichée en haut de l'éditeur et amène au titre
  cliqué.
- **Nombre de mots.** La barre d'état indique le nombre de mots du document et le temps de lecture et,
  avec une sélection, le nombre de mots sélectionnés.
- **Défilement synchronisé.** Avec l'éditeur visuel et l'éditeur de texte d'un même fichier côte à
  côte, faire défiler l'un amène l'autre à la même ligne du document. Deux éditeurs visuels du même
  fichier se suivent également.
- **Saisie comme dans l'éditeur de texte.** Les parenthèses et crochets se ferment automatiquement,
  un caractère de balisage tapé sur une sélection l'entoure, et plusieurs curseurs écrivent ensemble.
- **Éditeur par défaut, si vous le souhaitez.** Une commande fait en sorte que tout fichier Markdown
  s'ouvre directement dans l'éditeur visuel, et une autre annule ce réglage. En passant de l'éditeur
  de texte à l'éditeur visuel, ou inversement, vous restez au même endroit du document.
- **Mode lecture.** Un bouton dans la barre de l'éditeur permet d'alterner entre l'édition et la
  lecture seule.
- **Thème clair et thème sombre.** Un bouton bascule entre les deux thèmes choisis dans VS Code.
- **En six langues.** Anglais, portugais du Brésil, espagnol (avec le vocabulaire de sept pays),
  français, allemand et italien, selon la langue de VS Code.
- **Le texte n'est pas réécrit.** Seuls les caractères que vous avez modifiés changent. Le HTML qui
  n'est pas dans la liste et les liens entre doubles crochets apparaissent tels qu'ils sont dans le
  fichier.

La liste des fichiers, le contrôle de version, la recherche et la discussion avec des agents sont
ceux de VS Code lui-même : l'extension n'ajoute que l'éditeur.

## Utilisation

Ouvrez un fichier `.md` et utilisez l'une des méthodes suivantes :

- le bouton **Ouvrir dans l'éditeur visuel** dans la barre de titre de l'éditeur de texte : c'est
  celui qui porte l'icône Markdown, un `M` avec une flèche vers le bas. Le bouton de la page avec
  une loupe situé à côté est **Ouvrir l'aperçu sur le côté**, propre à VS Code : il affiche l'aperçu
  de VS Code, et non cet éditeur ;
- le menu contextuel du fichier dans l'Explorateur, **Ouvrir dans l'éditeur visuel** ;
- la Palette de commandes, **AyvuMD: Ouvrir dans l'éditeur visuel** ;
- **Ouvrir avec…** → **Éditeur visuel Markdown**.

Le bouton **Ouvrir dans l'éditeur de texte** ramène à l'éditeur standard. Les deux peuvent être
ouverts côte à côte sur le même fichier : ce qui change dans l'un apparaît dans l'autre.

En passant d'un éditeur à l'autre via ces boutons, vous restez au même endroit : la même sélection,
dans le même sens, et la même ligne en haut. Dans l'éditeur de texte, cette ligne est la première de
la zone de l'éditeur ; avec les en-têtes fixes (`editor.stickyScroll.enabled`) activés, VS Code les
affiche par-dessus les premières lignes, comme lorsque vous faites défiler vous-même. Faire un
aller-retour sans défiler ramène chaque éditeur exactement là où il était.

### Éditeur par défaut des fichiers Markdown

Une fois installée, l'extension se contente d'être disponible : les fichiers Markdown continuent de
s'ouvrir dans l'éditeur de texte. Pour qu'ils s'ouvrent directement dans l'éditeur visuel, exécutez
**AyvuMD: Ouvrir les fichiers Markdown dans l'éditeur visuel par défaut** dans la Palette de
commandes ou dans le menu `…` de la barre de l'éditeur visuel. **Ouvrir les fichiers Markdown dans
l'éditeur de texte par défaut** annule ce comportement.

Les deux commandes écrivent le paramètre utilisateur `workbench.editorAssociations`, et uniquement
lorsque vous les exécutez. La première associe à l'éditeur visuel les noms de fichiers reconnus par
l'extension (`*.md`, `*.markdown`, `*.mdown`, `*.mkd`, `*.mkdn` et `*.mdwn`) ; la seconde retire
uniquement ces associations. Ce que vous avez choisi pour d'autres fichiers reste inchangé. Le même
effet, manuellement :

```json
"workbench.editorAssociations": {
  "*.md": "ayvumd.editor"
}
```

Avec l'éditeur visuel par défaut :

- Un fichier ouvert depuis l'Explorateur, la recherche de fichiers ou un lien s'ouvre dans l'éditeur
  visuel.
- Une comparaison de deux versions, comme celles du contrôle de version, reste en mode texte.
- Une autre extension qui demande l'éditeur de texte d'un fichier continue de recevoir l'éditeur de
  texte.
- Une demande d'ouverture d'un fichier à une ligne précise ouvre l'éditeur visuel au début du
  document : VS Code ne transmet pas le numéro de ligne à des éditeurs de ce type.
- Si l'espace de travail possède son propre `workbench.editorAssociations` (dans
  `.vscode/settings.json`), celui-ci prévaut sur le vôtre. Les commandes vous avertissent lorsque
  c'est le cas et n'y touchent pas.
- Si l'extension est désinstallée, l'association reste dans vos paramètres et VS Code rouvre les
  fichiers dans l'éditeur de texte. Pour ne pas la laisser, exécutez la seconde commande avant de
  désinstaller.

### Tableaux

Un tableau est affiché sous forme de tableau. Cliquez dans une cellule pour la modifier : en la
quittant, seul le texte de cette cellule change dans le fichier. Le menu `⋯`, dans le coin du
tableau (`Shift+F10` ou la touche de menu, lorsqu'une cellule est ouverte), agit sur la ligne et la
colonne de la cellule où se trouve le curseur :

| Entrées | Ce qu'elles font |
|---|---|
| **Insérer une ligne au-dessus**, **en dessous** ; **Insérer une colonne à gauche**, **à droite** | Ajoutent une ligne ou une colonne vide, avec la nouvelle cellule prête à être remplie |
| **Déplacer la ligne vers le haut**, **vers le bas** | Échangent la ligne avec sa voisine, comme `Alt+↑` et `Alt+↓` dans une cellule |
| **Déplacer la colonne vers la gauche**, **vers la droite** | Échangent la colonne avec sa voisine sur toutes les lignes ; l'alignement la suit |
| **Trier les lignes selon cette colonne**, par ordre croissant ou décroissant | Réordonnent les lignes selon les valeurs de la colonne |
| **Supprimer la ligne**, **Supprimer la colonne** | Suppriment la ligne ou la colonne |
| **Aligner la colonne à gauche**, **Centrer la colonne**, **Aligner la colonne à droite** | Modifient l'alignement ; choisir celui déjà actif le supprime |
| **Modifier le tableau sous forme de texte** | Affiche le Markdown du tableau jusqu'à ce que le curseur en sorte |

- **Rien n'est reformaté.** Déplacer et trier conservent chaque ligne et chaque cellule telles
  qu'elles sont écrites, avec les espaces qui alignent les colonnes dans le fichier. Chaque opération
  constitue une étape d'annulation.
- **La cellule ouverte suit le mouvement** de la ligne ou de la colonne déplacée, afin que vous
  puissiez continuer à déplacer ou à taper. L'en-tête ne bouge pas et n'entre pas dans le tri.
- **Comment le tri compare les valeurs.** Les nombres passent avant les textes et sont comparés
  selon leur valeur : avec virgule ou point décimal, séparateur de milliers, signe, devise,
  pourcentage ou unité (`1,5`, `-3`, `1 200,00 €`, `40 %`, `1.5 GB`). Les textes suivent l'ordre
  alphabétique de la langue de VS Code, et les nombres qu'ils contiennent comptent comme des nombres
  (`item 2` avant `item 10`). Les cellules vides sont placées en dernier dans les deux sens, et les
  lignes de même valeur gardent leur ordre initial.
- **Ce qui compte est ce que la cellule affiche**, pas le balisage : `**10**` vaut le nombre 10, et
  un lien est trié selon son texte.
- **Un tableau large défile horizontalement.** Aucun mot n'est coupé au milieu pour faire tenir le
  tableau : les colonnes rétrécissent tant qu'il y a des espaces où passer à la ligne et, au-delà, le
  tableau défile latéralement dans son propre cadre, comme dans la page exportée. Cela vaut aussi
  pour les tableaux écrits en HTML. Lorsqu'une cellule est ouverte, ce qui y est écrit (l'adresse
  d'un lien, par exemple) se coupe à n'importe quel endroit et les colonnes restent à leur place.

### Front matter

Le front matter est le bloc YAML entre deux lignes `---`, au début du fichier :

```markdown
---
title: Guide d'installation
draft: false
tags: [guide, installation]
description: >
  Un long texte,
  sur plusieurs lignes.
author:
  name: Ana
aliases:
  - Installation
  - Comment installer
---
```

L'éditeur l'affiche comme un tableau de propriétés, avec le nom à gauche et la valeur à droite :

| Dans le fichier | Dans le tableau | Comment le modifier |
|---|---|---|
| `title: Guide d'installation` | La valeur | Cliquez sur la valeur et tapez |
| `draft: true` ou `false` | Une case à cocher | Cliquez sur la case, ou `Espace` lorsqu'elle a le focus |
| `tags: [guide, installation]` | Une étiquette par élément | Cliquez et tapez les éléments séparés par une virgule |
| `description: >` ou `\|`, avec le texte sur les lignes suivantes | Le texte | Cliquez et tapez ; `Enter` passe à la ligne |
| `author:` avec des propriétés sur les lignes suivantes | Les propriétés, en retrait sous le nom | Chacune comme ci-dessus |
| `aliases:` avec un élément par ligne (`- item`) | Les éléments, en retrait sous le nom | Chaque élément comme une valeur |
| Références (`&a`, `*a`), types (`!!str`), `{a: 1}`, listes de groupes, listes entre crochets sur plusieurs lignes | Le YAML tel qu'il est écrit | Un clic ouvre le front matter sous forme de texte, à cet endroit |

- Un clic sur un nom permet de le renommer. Un nom vide ou identique à celui d'une autre propriété
  du même groupe n'est pas accepté : le nom précédent revient.
- `Tab` et `Shift+Tab` passent d'un champ à l'autre ; `Enter` et les flèches haut et bas parcourent
  la colonne ; `Esc` annule ce qui a été saisi et revient au texte. Dans un texte sur plusieurs
  lignes, `Enter` et les flèches agissent sur le texte. Rien n'est écrit dans le document tant que le
  champ est ouvert : la valeur est écrite lorsqu'il perd le focus.
- Le menu `⋯`, à côté du tableau (`Shift+F10` ou la touche de menu, avec le focus sur un champ),
  insère une propriété sous celle qui a le focus et supprime la propriété avec tout ce qu'elle
  contient. Dans une liste avec un élément par ligne, il insère et supprime des éléments. **Modifier
  le front matter sous forme de texte** affiche le YAML jusqu'à ce que le curseur en sorte.
- **Insérer un front matter** (menu `…` de la barre de l'éditeur et Palette de commandes) crée le
  bloc dans un document qui n'en a pas, avec une première propriété dont le nom est déjà sélectionné
  pour être remplacé. Dans un document qui en a déjà un, il place le focus sur le premier champ.
- La flèche vers le haut, sur la ligne juste en dessous du front matter, entre dans le dernier champ.
  `Backspace` sur cette ligne sélectionne le front matter ; appuyer à nouveau le supprime.
- En mode lecture, le tableau s'affiche sans édition possible.

Le YAML n'est pas réécrit : seuls les caractères du champ modifié changent. Les commentaires, les
guillemets, l'ordre et l'indentation restent tels qu'ils sont dans le fichier.

Ce qu'il est utile de savoir en plus :

- Ce que vous tapez dans une valeur est écrit sans guillemets dès lors que le YAML le relit comme le
  même texte, et entre guillemets lorsqu'ils sont nécessaires (`a: b`, une valeur commençant par `#`
  ou `[`). Une valeur déjà entre guillemets reste entre guillemets. Ainsi `true`, `12` ou
  `2024-01-01` tapés dans une valeur sans guillemets deviennent, pour tout lecteur YAML, un booléen,
  un nombre et une date.
- Les commentaires (`# …`) sont conservés, mais n'apparaissent pas dans le tableau. Un front matter
  qui ne contient que des commentaires s'affiche sous forme de texte, afin que rien ne reste caché.
- Seuls `true` et `false`, en minuscules, avec une majuscule initiale ou tout en majuscules,
  deviennent une case à cocher. `yes`, `no`, `on` et `off` s'affichent comme du texte.
- Un front matter avec un YAML invalide, ou qui n'est pas une liste de noms et de valeurs (une liste
  ou une valeur isolée au sommet, un nom qui est une liste ou une référence, plusieurs documents YAML),
  s'affiche sous forme de texte afin d'être corrigé sur place.
- Le front matter n'existe que lorsque la première ligne du fichier est exactement `---` et qu'une
  autre ligne `---` le ferme. Tant que la ligne de fermeture n'existe pas, tout ce qui suit la
  première est lu comme du YAML et s'affiche comme du texte.
- Tant que le tableau est affiché, le curseur du texte reste en dessous. Pour modifier le YAML
  directement, utilisez **Modifier le front matter sous forme de texte** ou l'éditeur de texte.

### Alertes

Une citation dont la première ligne est uniquement l'une de ces balises est une alerte, écrite comme
sur GitHub :

```markdown
> [!NOTE]
> Information utile à connaître, même lors d'une lecture rapide.

> [!WARNING]
> Quelque chose qui demande une attention immédiate.
```

L'éditeur affiche un titre à la place de la balise et colore le titre et la barre de la citation
dans la couleur du type :

| Balise | Titre | Couleur |
|---|---|---|
| `[!NOTE]` | Remarque | Bleu |
| `[!TIP]` | Conseil | Vert |
| `[!IMPORTANT]` | Important | Violet |
| `[!WARNING]` | Avertissement | Jaune |
| `[!CAUTION]` | Attention | Rouge |

- La balise peut être en majuscules ou en minuscules et doit être seule sur la première ligne de la
  citation. Avec un autre mot entre crochets, ou avec davantage de texte sur cette ligne, la citation
  est une citation ordinaire.
- Le titre s'affiche dans la langue de VS Code ; dans le fichier reste la balise. Avec le curseur sur
  la première ligne, la balise s'affiche telle qu'elle est écrite, pour être modifiée ou effacée.
- Les couleurs sont celles que le thème de VS Code attribue aux graphiques (`charts.blue`,
  `charts.green`, `charts.purple`, `charts.yellow` et `charts.red`), elles suivent donc le thème
  clair, le thème sombre et les thèmes à contraste élevé. Il n'y a pas d'icône : le titre et la
  couleur distinguent les types.
- Une alerte à l'intérieur d'une liste ou d'une autre citation est dessinée de la même façon. La
  documentation de GitHub indique que, sur GitHub, les alertes ne peuvent pas figurer à l'intérieur
  d'autres éléments.
- Pour écrire une alerte, tapez `/` au début d'une ligne et choisissez le type (voir
  [Suggestions lors de la saisie](#suggestions-lors-de-la-saisie)), ou créez une citation et tapez la
  balise sur la première ligne. Il n'y a pas de commande dans la Palette de commandes.

### Notes de bas de page

```markdown
Le délai est de trente jours[^delai], à compter de la livraison[^1].

[^1]: Jours calendaires.

[^delai]: Conformément à la clause 4,
qui traite des délais.

    Un deuxième paragraphe de la même note, indenté de quatre espaces.
```

- `[^étiquette]` dans le texte s'affiche comme le numéro de la note, en exposant. La note commence
  par `[^étiquette]:`, n'importe où dans le document. Pendant l'édition, elle s'affiche là où elle
  est écrite, avec le numéro devant.
- **En mode lecture, les notes sont regroupées à la fin du document**, sous une ligne horizontale,
  dans l'ordre des numéros, chacune avec tout ce qu'elle contient (les paragraphes, les listes, le
  code), et n'apparaissent plus là où elles sont écrites. C'est ainsi qu'une page web les affiche,
  et c'est ainsi qu'elles apparaissent dans la [page exportée](#exporter-au-format-html), dans le
  [PDF](#exporter-au-format-pdf) et dans la
  [copie en tant que texte mis en forme](#copier-en-tant-que-texte-mis-en-forme). En revenant en mode
  édition, chaque note retrouve l'endroit où elle a été écrite, qui est l'endroit où elle se modifie.
- La note continue dans ce qui suit avec une indentation de quatre espaces (ou une tabulation), comme
  sur GitHub : d'autres paragraphes, des listes, des blocs de code. Après une ligne vide, la première
  ligne sans cette indentation ne fait plus partie de la note. L'étiquette peut rester seule sur la
  ligne, avec le texte indenté à la ligne suivante. À l'intérieur d'une note, on ne peut pas en
  commencer une autre : à cet endroit, `[^autre]:` est du texte.
- Les numéros suivent l'ordre dans lequel le texte fait référence aux notes pour la première fois,
  comme sur GitHub, et non l'ordre dans lequel elles sont écrites ni leur étiquette : dans l'exemple,
  `[^delai]` est la note 1 et `[^1]` est la note 2. Une référence tapée avant les autres renumérote
  les suivantes.
- `Ctrl/Cmd+clic` sur le numéro amène à la note. Sur le numéro devant la note, il ramène au premier
  endroit du texte qui y fait référence. En mode lecture, un simple clic suffit, et le clic amène à
  la note à la fin du document. La ligne d'arrivée est mise en évidence un instant (ou la cellule,
  lorsque ce point est dans un tableau ; ou la note, à la fin du document), et le curseur reste là où
  il était.
- **Atteindre la note de bas de page** (`F12`, ou via la Palette de commandes) fait la même chose au
  clavier, et déplace le curseur avec lui : avec le curseur sur une référence, il va au début du texte
  de la note ; avec le curseur sur n'importe quelle ligne de la note, il revient à la référence d'où
  il venait ou, s'il n'en venait d'aucune, au premier endroit du texte qui y fait référence. Lorsqu'il
  n'y a nulle part où aller (une référence sans note, une note à laquelle rien ne renvoie, le curseur
  hors d'une note), un avertissement en haut de l'éditeur en explique la raison.
- Survoler le numéro avec la souris affiche le début de la note.
- Lorsque le curseur touche le numéro, la référence (ou l'étiquette de la note) s'affiche telle
  qu'elle est écrite.
- Une note à laquelle le texte ne fait pas référence garde son étiquette telle qu'elle est écrite,
  sans numéro, et reste là où elle est écrite même en mode lecture. Une référence vers une note
  inexistante reste du texte.
- L'étiquette ne contient ni espaces ni crochets, et la casse n'a pas d'importance : `[^Delai]` et
  `[^delai]` désignent la même note. Lorsque deux notes portent la même étiquette, la première
  l'emporte ; la seconde reste là où elle est écrite, même en mode lecture.
- Une référence dans une cellule de tableau s'affiche également comme un numéro et mène à la note. La
  note peut se trouver dans une citation ou dans un élément de liste, y compris un élément imbriqué,
  où elle a quatre espaces ou plus d'indentation.
- `[^texte](adresse)` et `[^texte][ref]` restent des liens, comme auparavant.
- Après `[^`, une liste affiche les notes du document et propose d'en commencer une nouvelle ; `/` au
  début d'une ligne propose également **Note de bas de page** (voir
  [Suggestions lors de la saisie](#suggestions-lors-de-la-saisie)).

### Diagrammes

Un bloc de code marqué `mermaid`, ou `plantuml` (ou `puml`), est dessiné sur place :

````markdown
```plantuml
@startuml
Alice -> Bob: bonjour
@enduml
```
````

La commande **Insérer un diagramme…** propose des modèles prêts à l'emploi pour les deux langages
(diagramme de flux, de séquence, de classes, d'états, de cas d'utilisation, Gantt, carte mentale, etc.).
Lorsque le code contient une erreur, l'emplacement du dessin affiche le message du moteur de
diagrammes ; pour PlantUML, avec le numéro de ligne.

Les deux moteurs sont inclus dans l'extension. PlantUML est le moteur officiel compilé en
JavaScript : il ne nécessite ni Java, ni Graphviz, ni serveur, et rien du diagramme ne quitte votre
machine.

Lorsque le pointeur survole un diagramme dessiné, deux boutons apparaissent dans son coin. Les deux
mêmes commandes figurent dans le menu contextuel sur le diagramme et, dans la Palette de commandes,
s'appliquent au diagramme dans le code duquel se trouve le curseur. Elles fonctionnent aussi en mode
lecture et ne modifient pas le document.

- **Agrandir le diagramme** affiche le dessin par-dessus tout l'éditeur, d'abord à la taille qui
  tient dans la fenêtre. Les boutons en haut, ou les touches `+` et `-`, zooment et dézooment ; `0`
  revient à la taille ajustée ; `Ctrl/Cmd` avec la molette de la souris, ou le geste de pincement,
  zoome et dézoome autour du pointeur. Faire glisser le dessin, la molette ou les flèches le
  déplacent. `Tab` parcourt les boutons, et `Esc` ou le bouton **Fermer** ramène à l'éditeur.
- **Enregistrer le diagramme en tant qu'image…** demande où enregistrer et écrit un PNG ou, si le
  nom se termine par `.svg`, un SVG. Le nom suggéré est celui du document suivi du numéro du
  diagramme (`notes-diagramme-2.png`). L'image est le diagramme dessiné en couleurs claires, avec
  les polices présentes sur tout système : le PNG a un fond blanc et le double de la taille du dessin
  pour rester net dans une présentation ou un document ; le SVG peut être ouvert et agrandi sans
  perte dans tout logiciel lisant le SVG.

### Formules

Les formules sont écrites en LaTeX, entre signes dollar, et dessinées par KaTeX :

````markdown
L'aire du cercle est $\pi r^2$, et $$e^{i\pi} + 1 = 0$$ reste sur sa propre ligne.

$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$

```math
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
```
````

- `$…$` est dessiné au milieu du texte. `$$…$$` écrit au milieu du texte est dessiné sur sa propre
  ligne, centré.
- Sur des lignes à part, la formule commence sur la ligne qui s'ouvre par `$$` et va jusqu'à la ligne
  qui se termine par `$$` ; elle peut tenir sur une seule ligne (`$$E = mc^2$$`). Un bloc de code
  marqué `math` est dessiné de la même façon.
- Avec le curseur dans une formule au milieu du texte, elle s'affiche telle qu'elle est écrite, avec
  le rendu juste après. Un clic sur une formule sur des lignes à part ouvre son texte, avec le rendu
  juste en dessous, recalculé pendant la saisie. En mode lecture, les formules restent toujours
  dessinées.
- Les sommes d'argent ne deviennent pas des formules : dans `custa $5, e não $10` (ou `costs $5, not $10`),
  rien ne change. Les règles des signes dollar sont celles de l'aperçu Markdown de VS Code : celui qui
  ouvre ne vient pas juste après une lettre, un chiffre, `\` ou un autre signe dollar ; celui qui
  ferme ne vient pas juste avant une lettre ou un chiffre ; et `\$` est toujours un signe dollar
  ordinaire.
- Fonctionne également dans les cellules de tableau et à l'intérieur des listes, citations et
  alertes.
- Une formule que KaTeX ne parvient pas à lire s'affiche telle qu'elle est écrite, dans la couleur
  d'erreur du thème, avec son message au survol. Une commande qu'il ne connaît pas s'affiche dans
  cette couleur, et le reste de la formule est dessiné.
- **Insérer une formule** (dans le menu `…` de la barre de l'éditeur et dans la Palette de
  commandes) écrit les deux lignes de `$$` sous la ligne du curseur et place le curseur entre elles.
  `/` au début d'une ligne propose également **Formule**, et `$` tapé sur une sélection entoure la
  sélection. Lorsque `markdown.math.enabled` est désactivé, la commande n'est proposée nulle part :
  ni dans le menu `…`, ni dans le menu contextuel, ni dans la Palette, ni dans la liste de `/`.

L'extension suit les deux paramètres de VS Code pour les formules : `markdown.math.enabled` (s'il
est désactivé, les signes dollar sont du texte et un bloc `math` est un bloc de code comme les
autres) et `markdown.math.macros`, les macros valables dans toutes les formules :

```json
"markdown.math.macros": { "\\RR": "\\mathbb{R}" }
```

KaTeX est inclus dans l'extension, avec sa feuille de style et ses polices, et n'est chargé que
lorsque le document contient une formule. Rien n'est téléchargé depuis Internet.

### Liens entre documents

Les liens suivent le Markdown standard, avec le chemin relatif au document dans lequel ils se trouvent :

```markdown
Voir l'[installation](guide/installation.md#prerequis), la [section ci-dessous](#details)
et la [ligne 12 du script](scripts/build.sh#L12).
```

- Un lien vers un autre fichier Markdown ouvre ce fichier dans l'éditeur visuel. Avec `#section`,
  l'éditeur affiche directement la section ; si elle n'existe pas, un avertissement indique laquelle
  est introuvable.
- `#section` seul mène à la section du document actuel.
- La section correspond au titre en minuscules, avec des traits d'union à la place des espaces et sans
  ponctuation, comme sur GitHub : `## Utilisation` devient `#utilisation`. Les titres répétés
  reçoivent `-1`, `-2`…
- Un lien vers un autre type de fichier s'ouvre dans l'éditeur de VS Code ; `#L12` ouvre à la
  ligne 12.
- Les liens par référence (`[texte][ref]`, `[texte][]` et `[ref]`, avec `[ref]: adresse` ailleurs
  dans le document) s'affichent et s'ouvrent comme les autres. Il en va de même pour les images par
  référence. La définition est lue conformément au Markdown : elle commence un paragraphe (elle suit
  une ligne vide, un titre ou une autre définition) et ne contient que la cible et, le cas échéant,
  un titre entre guillemets. Une ligne comme `[Remarque]: ceci est important` reste du texte, et
  `[Remarque]` ne devient pas un lien.

**Insérer un lien vers un document…** (dans le menu `…` de la barre de l'éditeur et dans la Palette
de commandes) liste les documents Markdown du projet puis les sections du document choisi. Le texte
sélectionné devient le texte du lien ; sans sélection, le lien affiche le titre du document ou de la
section. Le document doit être enregistré, car le chemin est écrit à partir de celui-ci.

En mode édition, un lien s'ouvre avec `Ctrl/Cmd+clic` ; en mode lecture, un simple clic suffit.

### Suggestions lors de la saisie

Pendant que vous tapez, l'éditeur propose ce qui convient à cet endroit, dans une liste sous le
curseur, comme le fait l'éditeur de texte de VS Code. `↑` et `↓` parcourent la liste, `Tab` ou
`Enter` valident et `Esc` ferme. Continuer à taper filtre la liste selon ce qui a été saisi.

**Dans l'adresse d'un lien ou d'une image**, après `](` :

```markdown
Voir l'[installation](gu
```

- La liste affiche ce qui se trouve dans le dossier du document : d'abord les dossiers, ensuite les
  documents Markdown (pour une image, les images) et enfin les autres fichiers.
- Choisir un dossier écrit son nom suivi de `/` et affiche son contenu. `../` remonte d'un dossier,
  et un chemin commençant par `/` part de la racine du projet.
- Après `#`, la liste affiche les sections du fichier écrit avant lui, chacune avec son titre à côté.
  `#` seul affiche les sections du document actuel.
- Le nom est écrit tel que la cible l'exige, de la même façon que dans les suggestions de l'éditeur de
  texte : l'espace devient `%20`, et les parenthèses, `#`, `?` et `%` sont également encodés ; les
  accents restent tels quels. Dans une cible entre `<` et `>` (`[guide](<mon guide.md>)`), les
  espaces et les parenthèses restent tels quels.
- Il en va de même pour la cible d'une définition de lien (`[ref]: `).
- Les noms commençant par un point et le dossier `node_modules` n'apparaissent pas, et jusqu'à 500
  entrées sont affichées par dossier. Dans une adresse web, rien n'est suggéré.

**Après `[^`**, la liste affiche les notes de bas de page du document, chacune avec le début de son
texte, puis une nouvelle note : avec l'étiquette que vous avez tapée si aucune note ne la porte, ou
avec le premier numéro libre. Choisir une note écrit la référence. Choisir la nouvelle note écrit la
référence et crée la note à la fin du document (`[^2]: `), avec le curseur dedans pour saisir le
texte.

**Après `][`**, dans un lien ou une image par référence (`[texte][` et `![texte][`), la liste affiche
les étiquettes auxquelles le document associe une adresse (`[étiquette]: adresse`), chacune avec
l'adresse à côté. La casse est ignorée, et les étiquettes commençant par ce qui a été tapé passent
avant celles qui le contiennent seulement. Choisir écrit l'étiquette et ferme le crochet.

**Après les délimiteurs ouvrants d'un bloc de code** (` ``` ` ou `~~~`), la liste affiche les
langages commençant par ce que vous avez tapé : en tête, ceux que l'éditeur dessine (`mermaid`,
`plantuml` et, avec les formules activées, `math`) ; ensuite, les langages qu'il colore, par ordre
alphabétique.

- La liste apparaît après la première lettre et disparaît lorsque ce qui est écrit est déjà un nom
  connu (`js`, `py`, `python`), afin que `Enter` passe à la ligne. `Ctrl+Espace` l'affiche dans tous
  les cas, y compris juste après les délimiteurs pour tout afficher.
- Le nom suggéré est le plus courant pour le langage (`cpp` pour C++, `csharp` pour C#), sauf si
  vous êtes en train d'en taper un autre : `ba` suggère `bash`, et `she`, `shell`.
- En plus des noms de langages, l'éditeur reconnaît les noms courts les plus courants (`py`, `rs`,
  `kt`, `md`, `golang`, `docker`, `ps1`, `patch`, etc.) et applique au bloc les couleurs du langage.
  Un bloc marqué `text` ou `plaintext` reste sans coloration.

**Après `/` au début d'une ligne**, la liste affiche ce qui peut être inséré à cet endroit, avec le
Markdown écrit par chaque entrée :

| Entrée | Ce qu'elle fait |
|---|---|
| **Titre 1**, **Titre 2**, **Titre 3** | Transforme la ligne en titre |
| **Liste à puces**, **Liste numérotée**, **Liste de tâches** | Commence la liste |
| **Citation** | Commence la citation |
| **Bloc de code** | Écrit les deux délimiteurs et laisse le curseur après le premier, pour le langage |
| **Tableau** | Insère un tableau, avec la première cellule ouverte |
| **Diagramme…** | Affiche les modèles de diagramme et insère celui choisi |
| **Formule** | Écrit les deux lignes de `$$` et laisse le curseur entre elles (uniquement si `markdown.math.enabled` est activé) |
| **Alerte : Remarque**, **Conseil**, **Important**, **Avertissement**, **Attention** | Écrit la balise de l'alerte et laisse le curseur sur la ligne du texte |
| **Note de bas de page** | Écrit la référence avec le premier numéro libre et crée la note à la fin du document |
| **Lien vers un document…** | Affiche les documents du projet et les sections de celui choisi, puis écrit le lien |
| **Ligne horizontale** | Écrit la ligne et place le curseur en dessous |
| **Table des matières** | Écrit la [table des matières](#table-des-matières) des titres qui suivent le curseur |
| **Front matter** | Crée le front matter au début du document, ou va à celui qui existe déjà |

- Tapez après la barre oblique pour trouver une entrée : `/tab`, `/alerte`, `/h2`. Le début de
  n'importe quel mot du nom convient, dans la langue de VS Code ou en anglais, avec ou sans accent. La
  formule répond aussi à `/math` et `/latex`.
- Lors de la validation, la barre oblique et ce qui a été tapé après sont retirés du texte. `Esc`
  ferme la liste et laisse la barre oblique en place.
- La liste apparaît lorsque la barre oblique est le premier caractère de la ligne et que le curseur
  se trouve à la fin. Avant la barre oblique, il ne peut y avoir que l'indentation et les marques de
  la citation ou de l'élément de liste contenant la ligne (`> /`, `- /`, `1. /`). Partout ailleurs,
  `/` reste une simple barre oblique.
- Dans une citation ou un élément de liste, la liste n'affiche que ce qui convient à cet endroit, et
  ce que vous choisissez est écrit après les marques, à l'intérieur de la citation ou de l'élément :
  - Dans une citation (`> /`), tout sauf la table des matières et le front matter. Les autres lignes
    de ce qui est inséré portent la marque de citation. Une alerte n'est proposée que sur la première
    ligne de la citation, seul endroit où sa balise est valide.
  - Après la marque d'un élément de liste (`- /`, `1. /`), ce qui peut commencer sur cette ligne :
    citation, bloc de code, alerte, note de bas de page et lien vers un document.
  - Après la case d'une tâche (`- [ ] /`), ce qui va dans le texte : note de bas de page et lien vers
    un document.
- Les tableaux, diagrammes et formules sont dessinés à la place de leurs lignes et nécessitent donc
  des lignes propres. Pour en placer un dans un élément de liste, demandez la liste sur une ligne
  de l'élément indentée comme son texte : après `Enter` à la fin de l'élément, `Backspace` remplace
  la nouvelle marque par cette indentation. Le bloc est écrit à cet endroit, avec la même indentation
  sur toutes ses lignes.
- `ayvumd.slashCommands` désactive cette liste.

`Ctrl+Espace` affiche la liste lorsqu'elle n'est pas ouverte (sur macOS, `Alt+Esc` fonctionne aussi).
Sur une ligne vide, elle montre ce qui peut y être inséré, sans barre oblique, et ce que vous tapez
ensuite filtre la liste. Cela reste valable même avec `ayvumd.slashCommands` désactivé.

Rien n'est suggéré dans le code, le HTML et le front matter, dans les cellules d'un tableau, en mode
lecture ni dans un document en lecture seule. La liste suit trois paramètres de VS Code :
`editor.suggestOnTriggerCharacters` (désactivé, la liste n'apparaît qu'avec `Ctrl+Espace`),
`editor.acceptSuggestionOnEnter` (sur `off`, seul `Tab` valide et `Enter` passe à la ligne) et
`markdown.suggest.paths.enabled` (désactivé, les fichiers et sections ne sont pas suggérés).

### Glisser-déposer

Déposez sur le texte, à l'endroit où le résultat doit être inséré :

| Élément déposé | Ce qui est inséré dans le document |
|---|---|
| Image du projet | L'image, sur la largeur du document : `![nom](chemin)` |
| Vidéo du projet | Un lecteur vidéo, sur sa propre ligne : `<video src="chemin" controls title="nom"></video>` |
| Autre document Markdown | Un lien avec le titre du document : `[Titre](chemin)` |
| Autre fichier ou dossier | Un lien avec le nom : `[nom.ext](chemin)` |
| Lien depuis une page web | Un lien avec le texte affiché par la page : `[Titre](https://…)` |
| Adresse web sans titre | L'adresse en tant que lien : `<https://…>` |
| Adresse d'une image sur le web | L'image : `![nom](https://…)`, qui ne s'affiche que si les images distantes sont activées |

- **Depuis l'Explorateur de VS Code, maintenez `Shift` en déposant.** Sans `Shift`, VS Code ouvre
  le fichier glissé, comme d'habitude.
- Lorsque l'adresse web pointe vers une section de la page, celle-ci apparaît dans le texte du lien :
  `[Titre (#section)](https://…#section)`.
- Le titre d'un lien web est celui que le navigateur fournit lors du glisser. L'extension n'accède
  pas à la page : glissée depuis la barre d'adresse, une URL arrive sans titre et est insérée comme
  adresse brute.
- Rien n'est copié dans le projet. Un fichier extérieur au projet (depuis le Finder ou l'Explorateur
  de fichiers) n'est pas accepté, et un avertissement explique comment procéder : copiez le fichier
  dans le projet puis faites-le glisser depuis l'Explorateur.
- En mode lecture et dans les documents en lecture seule, rien n'est déposé.

### Coller

Le contenu du presse-papiers détermine l'action effectuée lors du collage :

| Contenu copié | Ce qui est inséré dans le document |
|---|---|
| Une image : capture d'écran, image copiée depuis un logiciel, fichier image copié dans le gestionnaire de fichiers | Le fichier est enregistré et l'image est insérée : `![image](image.png)` |
| Un fichier vidéo | Le fichier est enregistré et un lecteur vidéo est inséré sur sa propre ligne |
| Un fichier audio | Le fichier est enregistré et un lien est inséré : `[voix.mp3](voix.mp3)` |
| Une adresse web, avec un passage sélectionné | La sélection devient un lien : `[passage](https://…)` |
| Une adresse web, sans sélection | L'adresse, en tant que texte |
| Texte mis en forme, depuis une page web, un traitement de texte ou un tableur | Du Markdown : titres, gras, italique, barré, code, liens, listes, citations et tableaux |
| Tout autre contenu | Le texte, comme d'habitude |

L'emplacement et le nom du fichier enregistré suivent les paramètres de l'éditeur Markdown de VS Code
lui-même, afin que coller ici place le fichier là où le collage dans l'éditeur de texte l'aurait
placé :

- Sans configuration, le fichier est placé à côté du document, avec le nom qu'il portait (`image.png`
  pour une capture d'écran). Si un fichier porte déjà ce nom, le nouveau reçoit un numéro :
  `image-1.png`.
- `markdown.copyFiles.destination` définit le dossier de destination selon le motif de nom du
  document. Par exemple, un dossier d'images par document :

  ```json
  "markdown.copyFiles.destination": {
    "**/*.md": "images/${documentBaseName}/"
  }
  ```

- `markdown.copyFiles.overwriteBehavior` défini sur `overwrite` remplace le fichier du même nom au
  lieu de numéroter le nouveau.
- `markdown.editor.filePaste.enabled` défini sur `never` désactive le collage de fichiers, et
  `markdown.editor.filePaste.copyIntoWorkspace` défini sur `never` empêche leur copie dans le
  projet.
- `markdown.editor.pasteUrlAsFormattedLink.enabled` décide quand une adresse devient un lien :
  uniquement sur une sélection (par défaut), chaque fois que possible, toujours ou jamais.

Ce qu'il est utile de savoir en plus :

- Seuls les images, vidéos et sons sont enregistrés, jusqu'à 20 fichiers et 64 Mo par collage, et
  toujours avec une extension d'image, de vidéo ou de son : un fichier qui se présente comme une
  image et s'appelle `build.sh` est enregistré sous le nom `build.sh.png`. Le reste du collage est
  refusé, avec un avertissement.
- Le document doit être enregistré : sans cela, il n'y a pas de dossier à côté de lui.
- À l'intérieur d'un bloc de code, de HTML, d'un lien, d'une référence de note de bas de page ou du
  front matter, ce qui est collé est inséré en tant que texte. Il en va de même pour le texte copié
  depuis un éditeur de VS Code, qui est du code.
- **Coller en tant que texte brut** (Palette de commandes et menu `…` de la barre de l'éditeur) ne
  colle que le texte. Pour ne jamais convertir de texte mis en forme, désactivez
  `ayvumd.pasteAsMarkdown`.
- Annuler le collage retire du document ce qui a été écrit, mais le fichier enregistré reste dans le
  dossier.
- En mode lecture et dans les documents en lecture seule, rien n'est collé.

### Copier en tant que texte mis en forme

**Copier en tant que texte mis en forme**, dans la Palette de commandes, dans le menu `…` de la
barre de l'éditeur et dans le menu contextuel, place dans le presse-papiers ce qui est sélectionné
ou, si rien n'est sélectionné, le document entier sans le front matter. Collé dans un e-mail, un
éditeur de texte ou une conversation, le texte arrive avec les titres, les listes, les tableaux, le
gras et les liens, au lieu des balises Markdown. Fonctionne aussi en mode lecture.

- **Ce qui est copié.** Titres, paragraphes, emphase, code, listes (y compris les listes de tâches
  avec ☐ et ☑), citations, alertes avec leur titre, tableaux avec leur alignement, lignes
  horizontales, blocs de code, notes de bas de page numérotées et regroupées à la fin sous une ligne
  dans l'ordre des numéros, et le HTML de la [liste](#html), avec les tableaux et listes écrits en
  HTML. Un lien par référence (`[texte][étiquette]`) emporte l'adresse définie dans le document, même
  si la définition est hors de la sélection.
- **Ce qui n'a de sens que dans le projet devient du texte.** Un lien vers un autre fichier ou vers
  une section du document ne garde que son texte, et une image du projet est remplacée par sa
  description (ou le nom du fichier). Les liens et images du web (`http`, `https` et `mailto`)
  restent des liens et des images.
- **Rien n'est dessiné.** Une formule part telle qu'elle est écrite (`$x^2$`), un diagramme sous la
  forme de son code et une vidéo sous la forme du HTML qui l'écrit.
- **En tant que texte brut**, c'est le Markdown lui-même qui est copié, et c'est ce que reçoit un
  logiciel sans mise en forme. Recollée dans cet éditeur, la copie est ce Markdown brut, et non le
  texte mis en forme relu.
- **Les sélections multiples** sont copiées les unes après les autres, dans l'ordre du document.
- **Pas de raccourci par défaut.** `Ctrl/Cmd+C` continue de copier le Markdown de la sélection. Pour
  attribuer une touche à cette commande, utilisez les **Raccourcis clavier** de VS Code
  (`ayvumd.copyAsFormattedText`).
- **Via le menu `…` ou la Palette**, la copie est effectuée dès que l'éditeur reprend le focus, un
  instant après ; la commande lui redonne le focus. Si le presse-papiers refuse la copie, un
  avertissement apparaît en haut de l'éditeur.

### Exporter au format HTML

**Exporter au format HTML…**, dans la Palette de commandes et dans le menu `…` de la barre de
l'éditeur, enregistre le document en une seule page qu'un navigateur ouvre de manière autonome : le
texte mis en forme, la feuille de style, les images du projet, les diagrammes et les formules sont
inclus dans le fichier. La commande demande où enregistrer (par défaut, à côté du document, avec le
même nom et l'extension `.html`) et, après l'enregistrement, propose d'ouvrir la page dans le
navigateur. Le document ne change pas, et la commande fonctionne aussi en mode lecture.

- **Ce que contient la page.** Ce que la
  [copie en tant que texte mis en forme](#copier-en-tant-que-texte-mis-en-forme) inclut, plus ce que
  seule une page web peut offrir : titres avec ancres, liens vers les sections du document et vers
  les fichiers voisins, tâches sous forme de cases cochées, alertes avec la couleur du type, notes de
  bas de page regroupées en fin de page avec liens aller et retour, sections dépliables
  (`<details>`) et vidéos avec lecteur.
- **Images.** Chaque image du projet est intégrée à la page, jusqu'à 8 Mo par image et 48 Mo au
  total. Au-delà, le chemin écrit dans le document est conservé, ce qui fonctionne tant que la page
  reste à côté de lui. Les images du web conservent leur adresse : le navigateur les charge lors de
  l'ouverture de la page.
- **Diagrammes et formules.** Chaque diagramme est dessiné en couleurs claires et intégré en tant
  qu'image (SVG), avec les libellés sous forme de texte dans le dessin. Chaque formule est dessinée
  comme dans l'éditeur, et la page embarque la feuille de style et les polices KaTeX (environ 0,4 Mo
  de plus, uniquement s'il y a des formules dessinées). Ce qui n'a pas pu être dessiné (un diagramme
  ou une formule contenant une erreur) apparaît sous forme de code.
- **Code.** Un bloc de code précisant le langage (` ```js `, ` ```python `) reçoit ses couleurs :
  mots-clés, chaînes, nombres, commentaires, types, fonctions et propriétés, dans les mêmes
  catégories que celles colorées par l'éditeur et avec les mêmes noms de langages qu'il accepte
  (`py`, `jsonc`, `sh`). Les couleurs sont propres à la page, avec une palette claire et une
  palette sombre, et non celles du thème de VS Code. Un bloc sans langage ou d'un langage inconnu
  reste sans coloration. Restent également sans coloration un bloc de plus de 100 000 caractères et
  ce qui dépasse 1 million de caractères de code sur la même page.
- **Titre et langue.** Le titre de la page est le `title` du front matter ; à défaut, le premier
  titre de niveau 1, puis le premier titre, puis le nom du fichier. Avec `lang` (ou `language`)
  dans le front matter, la page déclare sa langue. Le front matter n'apparaît pas dans la page.
- **Clair, sombre et papier.** La page suit le thème système de la personne qui la lit. Imprimée
  depuis le navigateur, elle sort en noir sur blanc (le code garde ses couleurs du thème clair),
  passe à la ligne les lignes de code qui dépassent la feuille et évite de couper au milieu un
  tableau, un bloc de code ou un diagramme. Pour obtenir un PDF sans passer par le navigateur,
  utilisez [**Exporter au format PDF…**](#exporter-au-format-pdf).
- **Rien ne s'exécute dans la page.** Elle ne contient aucun script et indique au navigateur, via une
  politique de sécurité de contenu, qu'elle n'en accepte aucun. Le HTML du document qui ne figure pas
  dans la [liste](#html) apparaît en tant que texte, et seules les adresses web, les adresses e-mail
  et les chemins du projet deviennent des liens.
- **Les liens vers d'autres documents** restent tels qu'ils sont écrits (`guide/installer.md`) : ils
  mènent au fichier Markdown, et non à une page HTML exportée de ce fichier.

### Exporter au format PDF

**Exporter au format PDF…**, dans la Palette de commandes et dans le menu `…` de la barre de
l'éditeur, génère le PDF du document. La commande demande où enregistrer (par défaut, à côté du
document, avec le même nom et l'extension `.pdf`), affiche une notification de progression pouvant
être annulée et, à la fin, propose d'ouvrir le PDF. Le document ne change pas, et la commande
fonctionne aussi en mode lecture.

Le PDF est généré par un navigateur déjà présent sur l'ordinateur : VS Code n'imprime pas, et
l'extension n'installe rien. Elle cherche, dans cet ordre, **Google Chrome**, **Microsoft Edge**,
**Chromium** et **Brave** là où ils sont habituellement installés, et utilise le premier trouvé.

- **Comment le navigateur est utilisé.** Il s'exécute sans fenêtre, uniquement pendant l'exportation
  (une ou deux secondes sur un document ordinaire), avec un profil qui lui est propre et vide : il
  n'utilise ni votre profil, ni vos favoris, ni vos mots de passe, ni vos extensions, et n'apparaît
  ni dans le Dock ni dans la barre des tâches. La page, le profil et le PDF se trouvent dans un
  dossier temporaire créé pour l'occasion, supprimé à la fin, que l'opération ait réussi ou non ; le
  PDF final est copié de là vers l'emplacement que vous avez choisi.
- **Aucun navigateur trouvé.** Si aucun des quatre n'est trouvé, la commande vous avertit et propose
  **Exporter au format HTML** (la page peut être imprimée en PDF depuis n'importe quel navigateur) ou
  d'ouvrir les paramètres. `ayvumd.pdfBrowserPath` indique un autre navigateur basé sur Chromium, ou
  l'un des quatre installé ailleurs ; sur macOS, ce peut être le chemin de l'application
  (`…/Vivaldi.app`). Ce paramètre n'est lu que dans vos paramètres utilisateur, jamais dans ceux d'un
  espace de travail.
- **Ce que contient le PDF.** La même chose que la page exportée, avec l'apparence du thème clair :
  liens et alertes en couleur, code avec coloration syntaxique et fond, diagrammes et formules
  dessinés. Le titre du PDF est celui de la page (le `title` du front matter, le premier titre ou le
  nom du fichier).
- **Papier.** A4 par défaut ; `ayvumd.pdfPaperSize` passe au format Lettre (`Letter`). Les marges sont
  fixes, et le pied de chaque page indique son numéro et le total (`2 / 5`). Une ligne de code longue
  est coupée à la ligne, un tableau occupe au plus la largeur de la page, et un tableau, un bloc de
  code ou un diagramme n'est coupé entre deux pages que s'il ne tient pas sur une seule.
- **Ce qui change par rapport à la page HTML.** Un PDF ne se trouve pas à côté des fichiers du
  document. C'est pourquoi un lien vers un autre fichier du projet ne garde que son texte (les liens
  web, e-mail et vers les sections du document lui-même continuent de fonctionner), les sections
  dépliables sont toutes ouvertes, et une vidéo devient un lien vers elle (sur le web) ou son chemin
  (dans le projet).
- **Images.** Celles du projet sont incluses dans le PDF, avec les mêmes limites que la page HTML
  (8 Mo chacune, 48 Mo au total) ; celle qui dépasse la limite ou reste introuvable apparaît par son
  texte alternatif. Celles du web ne sont chargées que si `ayvumd.allowRemoteImages` est activé dans
  un espace de travail approuvé, et uniquement en `https`, comme dans l'éditeur ; sinon, elles
  apparaissent par leur texte alternatif et le navigateur s'exécute sans accès réseau.
- **En cas d'échec.** Un navigateur qui ne génère pas le PDF en 90 secondes est arrêté. Dans ce cas,
  ou s'il se termine sans produire de PDF, un message vous avertit et propose **Exporter au format
  HTML** ; la cause est consignée dans le panneau **Sortie**, sous **AyvuMD**.

### Atteindre un titre

**Atteindre un titre…** (`Ctrl/Cmd+Shift+O`, le raccourci qui liste les symboles du fichier dans
l'éditeur de texte) affiche les titres du document, indentés selon leur niveau et avec leur numéro
de ligne. Le titre choisi est placé en haut de l'éditeur, avec le curseur à la fin. Fonctionne aussi
en mode lecture.

### Structure du document dans la barre latérale

Tant qu'un éditeur visuel est ouvert, l'Explorateur de VS Code affiche la vue **Structure du
document**, initialement réduite au bas de la barre latérale. Elle joue pour l'éditeur visuel le
rôle que la vue **Structure** de VS Code joue pour l'éditeur de texte, et que celle-ci ne peut pas
assurer pour un éditeur de ce type.

- **Ce qu'elle affiche.** Les titres du document affiché dans l'éditeur visuel actif, sous forme
  d'arborescence : chaque titre est imbriqué sous le titre supérieur qui le précède. Survoler un
  titre affiche sa ligne. Le bouton dans l'en-tête de la vue réduit tous les niveaux.
- **Clic.** Un clic sur un titre y amène l'éditeur : le titre est placé en haut, avec le curseur à la
  fin, comme avec **Atteindre un titre…**. Le focus reste dans la vue pour continuer la navigation
  avec les flèches.
- **Suit l'éditeur.** Lorsque vous faites défiler l'éditeur, la vue sélectionne le titre de la
  section affichée en haut. Pendant la saisie, l'arborescence se met à jour un instant après que vous
  arrêtez.
- **Comment l'ouvrir.** **Afficher la structure du document**, dans la Palette de commandes, dans le
  menu `…` de la barre de l'éditeur et dans le menu contextuel, ouvre la vue et la rend visible.
  Comme toute vue de VS Code, elle peut être déplacée ailleurs : dans la barre latérale secondaire ou
  le panneau inférieur.
- **Sans éditeur visuel actif** (un éditeur de texte, un terminal ayant le focus à la place de
  l'éditeur), la vue explique son rôle et ne liste rien. Une fois le dernier éditeur visuel fermé,
  elle disparaît de l'Explorateur.
- **Grands documents.** La vue liste jusqu'à 5 000 titres et avertit s'il y en a davantage. Dans un
  document de plus de 2 Mo, elle ne liste rien et indique pourquoi.

### Plier les sections par les titres

Lorsque la souris survole l'éditeur, chaque titre ayant du contenu en dessous reçoit un triangle
dans la marge de gauche. Un clic sur le triangle plie la section : le titre reste affiché, suivi de
`…`, et ce qui se trouve dessous disparaît de l'écran. Un autre clic sur le triangle, ou un clic sur
`…`, réaffiche tout. Le triangle d'un titre plié reste visible même lorsque la souris s'éloigne.

- **Ce qui est plié.** Tout jusqu'au prochain titre de même niveau ou de niveau supérieur, y compris
  les titres plus petits rencontrés en chemin. Les lignes vides à la fin de la section restent
  visibles. Un titre à l'intérieur d'une citation, d'un élément de liste ou d'une section dépliable
  (`<details>`) ne plie que ce qui se trouve à l'intérieur. Un titre souligné (`===`, `---`) fonctionne
  comme les autres.
- **Au clavier.** `Ctrl+Shift+[` plie la section où se trouve le curseur et, pressé une nouvelle
  fois, la section englobante ; `Ctrl+Shift+]` déplie le titre où se trouve le curseur (sur macOS,
  `⌥⌘[` et `⌥⌘]`). Ce sont les mêmes raccourcis que pour les sections dépliables : avec le curseur
  dans l'une d'elles, c'est elle qui se ferme en premier.
- **Tous d'un coup.** **Plier tous les titres** (`Ctrl/Cmd+K Ctrl/Cmd+0`) et **Déplier tous les
  titres** (`Ctrl/Cmd+K Ctrl/Cmd+J`), avec les raccourcis correspondants de l'éditeur de texte, sont
  aussi dans la Palette de commandes, le menu `…` de la barre de l'éditeur et le menu contextuel.
  Lorsque tout est plié, ce qui précède le premier titre et les titres de premier niveau restent
  visibles. Les titres imbriqués restent pliés lorsque le titre englobant est déplié.
- **Le fichier ne change pas.** Le pliage est un état propre à cet onglet de l'éditeur, comme ouvrir
  et fermer une section : rien n'est écrit dans le document. L'état est conservé en changeant
  d'onglet et en revenant, et perdu lorsque l'onglet est fermé. Deux éditeurs du même fichier gèrent
  chacun leur propre pliage.
- **Rien ne change en cachette.** Le curseur passe par-dessus ce qui est plié. `Backspace` juste
  après une section pliée, ou `Delete` à la fin de son titre, déplie la section au lieu d'effacer ce
  qui est masqué. Ce qui est tapé à la fin d'un titre plié s'ajoute au titre et la section reste
  pliée ; `Enter` à cet endroit déplie la section et passe à la ligne. Une sélection englobant une
  section pliée inclut le texte masqué : copier, couper et supprimer s'appliquent également à lui.
- **Ce qui déplie une section pliée.** Tout ce qui place le curseur à l'intérieur ou demande à en
  afficher un endroit : un lien vers un titre qui s'y trouve, **Atteindre un titre…**, la
  recherche. Ainsi qu'une modification effectuée à cet endroit par un autre programme ou par
  l'éditeur de texte à côté.
- Fonctionne aussi en mode lecture et dans les documents en lecture seule.

### Nombre de mots

Lorsqu'un éditeur visuel a le focus, la barre d'état de VS Code affiche, à droite, **Mots : 1 234 ·
6 min de lecture**. Avec du texte sélectionné, elle indique combien de mots la sélection couvre :
**Mots : 12 sur 1 234**. Le nombre suit votre saisie avec un léger délai, et l'élément disparaît
lorsqu'un autre éditeur prend le focus. Fonctionne aussi en mode lecture.

- **Ce qui est compté.** Le texte qui se lit. Ne sont pas comptés : le front matter, les blocs de
  code, les formules sur des lignes à part, les commentaires et balises HTML, les lignes définissant
  des liens par référence, les images, les adresses des liens, les étiquettes des notes de bas de
  page, les balises d'alertes et le balisage Markdown. Une adresse écrite en clair dans le texte
  compte pour un mot, ainsi qu'un mot avec trait d'union ou apostrophe (`arc-en-ciel`, `l'arbre`).
  En chinois et en japonais, chaque caractère compte pour un mot.
- **Le temps de lecture** correspond au nombre de mots à 200 par minute, arrondi, avec un minimum
  d'une minute.
- **Avec plusieurs sélections**, les mots de toutes les sélections sont additionnés. Un mot touché à
  moitié compte.
- Les nombres sont formatés selon la langue de VS Code (`1 234` en français, `1,234` en anglais).
  Pour retirer cet élément de la barre, faites un clic droit dessus et décochez **AyvuMD : Nombre de
  mots**.

### Défilement synchronisé avec l'éditeur de texte

Avec l'éditeur visuel et l'éditeur de texte du même fichier visibles côte à côte, faire défiler l'un
amène l'autre au même endroit du document, comme le fait VS Code entre l'éditeur de texte et
l'aperçu Markdown. Pour les placer côte à côte, fractionnez l'éditeur (**Fractionner l'éditeur à
droite**) et, dans l'une des moitiés, changez d'éditeur avec **Ouvrir dans l'éditeur de texte**.

- **De l'éditeur de texte vers l'éditeur visuel.** L'éditeur visuel commence désormais à la ligne où
  commence l'éditeur de texte. Dans un long paragraphe occupant plusieurs lignes à l'écran dans les
  deux vues, l'éditeur visuel commence à la ligne d'écran contenant le même passage.
- **De l'éditeur visuel vers l'éditeur de texte.** L'éditeur de texte commence désormais à la ligne où
  commence l'éditeur visuel : la même ligne en haut des deux, dans les deux sens, et rien ne bouge
  lorsque vous passez à faire défiler l'autre côté. Quand on demande à VS Code de placer une ligne
  « tout en haut », il la laisse quelques lignes sous le bord supérieur (l'espace du défilement
  persistant, `editor.stickyScroll`, ou celui de `editor.cursorSurroundingLines`), et n'accepte pas
  la demande autrement. L'extension demande donc un point quelques lignes plus bas, vérifie où
  l'éditeur s'est arrêté et corrige la demande jusqu'à quatre fois, en quelques dixièmes de seconde.
  Dans un long paragraphe sur plusieurs lignes à l'écran, l'éditeur de texte commence à la ligne
  d'écran contenant le même passage, à une ligne près. Avec le défilement persistant activé, VS Code
  affiche les titres par-dessus les premières lignes de l'éditeur, comme lorsque vous faites défiler
  vous-même.
- **Les tableaux, diagrammes et sections pliées** occupent dans l'éditeur visuel une hauteur
  différente de leurs lignes dans le texte : à l'intérieur, la position est calculée
  proportionnellement.
- **Seul le défilement déplace l'autre éditeur.** Taper sans faire défiler l'écran, redimensionner la
  fenêtre ou un dessin qui finit de se charger laissent l'autre éditeur là où il est.
- **À l'ouverture, ou en revenant sur un onglet**, l'éditeur visuel démarre là où se trouve
  l'éditeur de texte du même fichier s'il est visible, ou à défaut là où se trouve un autre éditeur
  visuel du même fichier ; sans aucun des deux, il revient à sa position précédente.
- **Chaque sens a son paramètre**, les mêmes que ceux de l'aperçu Markdown de VS Code :
  `markdown.preview.scrollPreviewWithEditor` (l'éditeur visuel suit l'éditeur de texte) et
  `markdown.preview.scrollEditorWithPreview` (l'éditeur de texte suit l'éditeur visuel). Les deux
  sont activés par défaut.
- **Deux éditeurs visuels du même fichier**, côte à côte, se suivent également, selon le paramètre
  `markdown.preview.scrollPreviewWithEditor`.
- Le curseur et le focus restent là où ils sont : seul le défilement est synchronisé.

### Table des matières

**Insérer ou mettre à jour la table des matières**, dans la Palette de commandes et dans le menu `…`
de la barre de l'éditeur, écrit la liste des titres du document, chacun avec un lien vers sa
section :

```markdown
<!-- toc -->

- [Installation](#installation)
  - [Sous Linux](#sous-linux)
- [Utilisation](#utilisation)

<!-- /toc -->
```

- **Où elle s'insère.** Dans un document sans table des matières, elle est écrite sous la ligne du
  curseur. Y figurent les titres qui la suivent : le titre du document, situé au-dessus, n'y figure
  pas.
- **Suit les titres.** Lorsque vous modifiez, ajoutez ou supprimez un titre, la table des matières
  est réécrite automatiquement, un peu moins d'une seconde après la dernière frappe, sans notification
  et comme une étape d'annulation distincte. Une table des matières dans laquelle se trouve le curseur
  (ou touchée par la sélection) n'est pas réécrite entre-temps : elle attend la prochaine modification
  faite à l'extérieur. `ayvumd.updateTableOfContents` désactive cette mise à jour automatique.
- **Mettre à jour par la commande.** Exécutez de nouveau la même commande, le curseur n'importe où :
  la liste est réécrite, et un avis en haut de l'éditeur indique si elle a changé ou si elle était
  déjà à jour. Annuler ramène la liste précédente d'un coup.
- **Les deux balises** sont des commentaires, qu'aucun outil Markdown n'affiche ; dans l'éditeur,
  elles apparaissent telles qu'elles sont écrites. C'est grâce à elles que la table des matières est
  reconnue. Tout ce qui se trouve entre les deux est remplacé à chaque mise à jour : n'y écrivez
  pas.
- **Les niveaux.** Un titre est indenté sous le dernier titre de niveau supérieur qui le précède, un
  cran à la fois, même si le document saute des niveaux. Un titre sans texte n'y entre pas.
- **Plusieurs tables des matières.** L'entrée **Table des matières** de la liste de `/` écrit une
  table des matières à l'emplacement du curseur, même si le document en possède déjà une autre.
  Chacune liste les titres qui la suivent, et la commande les met toutes à jour.
- **Balises d'autres outils.** `<!-- TOC -->` et `<!-- /TOC -->`, en majuscules, ainsi que
  `<!-- tocstop -->` comme balise de fin sont également reconnus, et restent écrits tels quels.

### Avertissements d'autres extensions

Ce que d'autres extensions signalent dans le document (un correcteur orthographique, un vérificateur
de style, la validation des liens de VS Code) apparaît souligné dans le texte, avec la couleur que
VS Code attribue aux erreurs, avertissements et informations. Survoler le passage avec la souris
affiche le message et son auteur.

**Correction rapide…** (`Ctrl/Cmd+.`) liste ce que ces extensions proposent pour le passage sous le
curseur, comme les corrections suggérées par un correcteur orthographique, et applique celle choisie.

L'extension ne possède ni dictionnaire ni règles propres : sans autre extension analysant les
fichiers Markdown, rien n'est souligné. En mode lecture, les soulignements sont masqués.

### HTML

Le HTML le plus courant dans les fichiers Markdown est dessiné. La liste est fermée : seuls les
éléments et attributs du tableau sont pris en compte, et tout le reste apparaît tel qu'il est écrit.

| Où | Éléments | Attributs lus |
|---|---|---|
| Dans le texte et dans les cellules de tableau | `<b>`, `<strong>`, `<i>`, `<em>`, `<s>`, `<del>`, `<strike>`, `<u>`, `<ins>`, `<mark>`, `<small>`, `<sub>`, `<sup>`, `<kbd>`, `<code>`, `<br>` | Aucun |
| Dans le texte et dans les cellules de tableau | `<a>` | `href` |
| Dans le texte et dans les cellules de tableau | `<img>` | `src`, `alt`, `title`, `width`, `height` |
| Dans les cellules de tableau | `<ul>`, `<ol>` et `<li>` | `start`, sur `<ol>` |
| Sur des lignes à part | Les mêmes, plus `<p>`, `<div>` et `<h1>` à `<h6>` | `align` (`left`, `center` ou `right`) |
| Sur des lignes à part | `<details>` et `<summary>` | `open` |
| Sur des lignes à part | `<ul>`, `<ol>` et `<li>` | `start`, sur `<ol>` |
| Sur des lignes à part | `<table>`, `<caption>`, `<thead>`, `<tbody>`, `<tfoot>`, `<tr>`, `<th>` et `<td>` | `align` ; sur les cellules, également `colspan` et `rowspan` |
| Sur des lignes à part | `<colgroup>` et `<col>` | Aucun : ils sont lus, et rien n'est dessiné pour eux |
| Sur des lignes à part | `<pre>` | Aucun |

```markdown
Appuyez sur <kbd>Ctrl</kbd>+<kbd>S</kbd>. H<sub>2</sub>O, x<sup>2</sup> et <mark>surligné</mark>.

<p align="center"><img src="img/logo.png" alt="Logo" width="200"></p>

<details>
<summary>Comment installer</summary>

Ici le **Markdown** s'applique : listes, tableaux, blocs de code.

</details>

<table>
  <caption>Offres</caption>
  <tr><th>Offre</th><th colspan="2">Limites</th></tr>
  <tr><td rowspan="2">Basique</td><td>Projets</td><td align="right">3</td></tr>
  <tr><td>Personnes</td><td align="right">5</td></tr>
</table>

| Étape | À faire |
|-------|---------|
| 1 | <ul><li>Télécharger</li><li>**Installer**</li></ul> |
```

- **Dans le texte.** Les balises disparaissent et le contenu s'affiche mis en forme. Avec le curseur
  dans l'élément, les balises réapparaissent, comme pour `**gras**`. `<br>` passe à la ligne.
  `<img>` s'affiche à la taille demandée : `width` et `height` acceptent un nombre (pixels) ou un
  pourcentage. `<a href>` est un lien comme les autres : `Ctrl/Cmd+clic` l'ouvre et, en mode
  lecture, un simple clic suffit.
- **Sur des lignes à part.** Un bloc HTML est dessiné à la place de ses lignes lorsque tout ce qu'il
  contient figure dans la liste et est fermé correctement. Cliquez sur le dessin pour modifier le
  code, avec le résultat juste en dessous pendant la saisie, comme pour un diagramme. Un bloc
  contenant un élément hors liste (`<span>`, `<center>`, `<font>`…) s'affiche entièrement comme du
  texte.
- **Tableaux en HTML.** Ils servent à ce que les tableaux Markdown ne gèrent pas : une cellule
  couvrant plusieurs colonnes (`colspan`) ou plusieurs lignes (`rowspan`), une légende
  (`<caption>`), un en-tête et un pied de tableau (`<thead>`, `<tfoot>`), et des paragraphes,
  listes, `<pre>` ou un autre tableau dans une cellule.
  - `align` s'applique sur la cellule, sur la ligne (`<tr>`) et sur la section du tableau
    (`<thead>`, `<tbody>`, `<tfoot>`). `<table align="center">` centre le tableau.
  - Les balises fermantes que le HTML rend facultatives peuvent manquer : `</td>`, `</th>`, `</tr>`,
    `</thead>`, `</tbody>`, `</tfoot>` et `</li>`.
  - Le tableau est dessiné en entier et modifié via son code : un clic affiche le code, avec le
    tableau juste en dessous. Les cellules ne se modifient pas une à une comme celles d'un tableau
    Markdown, et les commandes de tableau (insérer une ligne, déplacer, trier) ne s'y appliquent
    pas.
  - Le Markdown écrit dans une cellule n'est pas interprété, comme sur GitHub : `**gras**` apparaît
    tel quel. Utilisez `<b>`, `<i>`, `<code>` et `<a href>`.
  - La largeur, les bordures et les couleurs demandées sur le tableau (`width`, `border`, `bgcolor`,
    `style`) sont ignorées : il adopte l'apparence des autres tableaux de l'éditeur. Un tableau plus
    large que le texte défile horizontalement.
- **Listes en HTML.** `<ul>` et `<ol>`, avec `<li>`. `<ol start="3">` commence la numérotation à 3.
  Un élément peut contenir du texte, des paragraphes, une autre liste ou un tableau.
  - **Dans une cellule de tableau Markdown**, c'est le moyen d'avoir une liste :
    `<ul><li>un</li><li>deux</li></ul>` dans la cellule est dessiné comme une liste, et à
    l'intérieur des éléments le Markdown fonctionne (`**gras**`, liens). La liste doit être fermée
    et ne pas contenir de texte en dehors des éléments ; sinon, elle reste telle qu'elle est écrite.
  - Au milieu du texte d'un paragraphe, les balises de liste restent du texte.
- **`<pre>`** conserve le texte tel qu'il est écrit, avec les espaces et les retours à la ligne (y
  compris les lignes vides), en police à chasse fixe. À l'intérieur, les éléments en ligne sont
  acceptés ; `<` et `&` s'écrivent `&lt;` et `&amp;`.
- **Une ligne vide termine le bloc**, selon la règle du Markdown ; `<pre>` fait exception. Un tableau
  ou une liste HTML contenant une ligne vide au milieu n'est pas dessiné, et ses balises
  apparaissent comme du texte : retirez les lignes vides de l'intérieur.
- **Une section (`<details>`) dans une liste, un tableau ou un `<div>`**, sans lignes vides, est
  dessinée avec le bloc et s'ouvre et se ferme d'un clic sur le résumé.
- **Les attributs hors liste sont ignorés.** `style`, `class`, `id` et les attributs d'événement
  (`onclick`…) n'arrivent pas jusqu'à la page ; l'élément est dessiné sans eux. La casse est
  ignorée (`<BR>`, `<br/>` et `<br />` sont équivalents).
- **Sections dépliables.** `<details>` sur sa propre ligne, avec `<summary>` sur la même ligne ou
  la suivante, ouvre une section ; `</details>` seul sur une ligne la ferme. Entre les deux, le
  Markdown s'applique, à condition qu'il y ait une ligne vide après `<summary>`, comme sur GitHub.
  La section apparaît fermée, sauf si elle est écrite avec `<details open>`, et
  n'affiche que le résumé, précédé d'un triangle. Sans `<summary>`, le résumé est **Détails**.
  - Un clic sur le triangle ouvre ou ferme. En mode lecture, un clic n'importe où sur le résumé.
  - Ouvrir et fermer ne modifie pas le fichier : cet état est propre à la fenêtre de l'éditeur, et
    le document rouvert revient à ce qui est écrit.
  - Un clic sur le texte du résumé y place le curseur et affiche les deux balises telles qu'elles
    sont écrites.
  - `Ctrl+Shift+[` ferme la section où se trouve le curseur et `Ctrl+Shift+]` ouvre la section sur
    le résumé de laquelle se trouve le curseur (sur macOS, `⌥⌘[` et `⌥⌘]`) : ce sont les touches de
    pliage et de dépliage de l'éditeur de texte. Si la section est déjà fermée, `Ctrl+Shift+[` passe
    au titre sous lequel elle se trouve (voir
    [Plier les sections par les titres](#plier-les-sections-par-les-titres)).
  - Le curseur ne reste jamais dans ce qui est masqué : à la fermeture, il passe après la section ; et
    tout ce qui place le curseur dans une section fermée (un lien vers un titre qui s'y trouve,
    **Atteindre un titre…**, la recherche, `Backspace` juste après) ouvre la section.
  - Une section en cours de saisie reste ouverte.
- **Dans les cellules de tableau**, les mêmes éléments en ligne s'appliquent, plus les listes
  (`<ul>`, `<ol>`).
- Les entités de caractères les plus courantes (`&nbsp;`, `&copy;`, `&mdash;`, `&rarr;`,
  `&#8212;`…) s'affichent sous forme du caractère correspondant dans le HTML dessiné et dans les
  cellules de tableau.

Pour ce qui reste en dehors, voir les [limitations connues](#limitations-connues).

### Vidéos

Un élément vidéo sur sa propre ligne s'affiche comme un lecteur :

```markdown
<video src="media/demo.mp4" controls title="Démonstration"></video>
```

Seuls les fichiers du projet ou du dossier du document sont lus ; une vidéo provenant d'Internet
n'est pas chargée. Le format doit faire partie de ceux que VS Code lit : H.264 en `.mp4` ou `.mov`
fonctionne ; WebM et d'autres codecs non (voir les limitations).

### Dans les listes et les citations

Un tableau, un diagramme, une formule sur des lignes à part, une vidéo, un bloc HTML et une section
dépliable sont également dessinés lorsqu'ils se trouvent dans un élément de liste, une citation ou
une alerte. Dans un élément de liste, les lignes du bloc sont indentées au niveau du texte de
l'élément ; dans une citation, chacune commence par `>` :

````markdown
1. Vérifiez les valeurs :

   | Environnement | Port |
   | --- | ---: |
   | test | 8080 |

2. Voir le flux :

   ```mermaid
   graph LR
     A --> B
   ```

> [!NOTE]
> Les limites de chaque offre :
>
> | Offre | Limite |
> | --- | ---: |
> | Basique | 10 |
````

- Le dessin est aligné avec le texte de l'élément. Dans une citation ou une alerte, la barre
  continue à côté de lui, dans la couleur de l'alerte.
- Tout fonctionne comme en dehors d'une liste : l'édition cellule par cellule et le menu du tableau,
  le clic qui ouvre le code d'un diagramme, d'une formule, d'une vidéo ou d'un bloc HTML, le
  triangle d'une section. Une ligne ou une colonne insérée dans un tableau conserve l'indentation, ou
  le `>`, des autres lignes, et le clic qui ouvre le code place le curseur après l'indentation.
- Fonctionne à n'importe quelle profondeur : une liste dans une autre, une citation dans un élément,
  un élément dans une alerte.
- Le bloc doit commencer sur sa propre ligne, et toutes ses lignes doivent commencer de la même
  manière, avec la même indentation et les mêmes `>`. Ce qui est exclu figure dans les
  [limitations connues](#limitations-connues).

### Thème clair et thème sombre

Le bouton **Basculer entre le thème clair et le thème sombre**, dans la barre de l'éditeur, utilise
la commande native de VS Code : il alterne entre les thèmes définis dans
`workbench.preferredLightColorTheme` et `workbench.preferredDarkColorTheme` (et entre les deux
thèmes à contraste élevé, le cas échéant). L'éditeur et les diagrammes suivent le thème de la
fenêtre. Lorsque `window.autoDetectColorScheme` est activé, le système d'exploitation décide : VS
Code affiche un avis à la place.

### Menu contextuel

Un clic droit ouvre le menu contextuel de VS Code, avec **Couper**, **Copier** et **Coller**.
L'extension y ajoute, selon l'endroit cliqué :

| Où | Ce qui est ajouté au menu |
|---|---|
| Sur un lien, dans le texte, dans une cellule de tableau ou dans un bloc HTML dessiné | **Ouvrir le lien** et **Copier l'adresse du lien** |
| Sur un diagramme dessiné, en édition ou en lecture | **Agrandir le diagramme** et **Enregistrer le diagramme en tant qu'image…** |
| Dans le texte, en édition | **Mise en forme** (gras, italique, barré, code et lien ; titre, listes et citation), **Insérer** (tableau, diagramme, bloc de code et formule ; lien vers un document ; table des matières et front matter) et **Coller en tant que texte brut** |
| Dans le texte, en édition ou en lecture | **Copier en tant que texte mis en forme**, juste sous **Copier** |
| N'importe où dans l'éditeur | **Atteindre un titre…**, **Afficher la structure du document**, **Plier tous les titres**, **Déplier tous les titres** et **Ouvrir dans l'éditeur de texte** |

- **Ouvrir le lien** suit le lien comme un clic dessus : un autre document du projet s'ouvre dans
  l'éditeur visuel, une section est affichée, une adresse web s'ouvre dans le navigateur. **Copier
  l'adresse du lien** copie la cible du lien telle que le document l'écrit (`guide/installer.md#linux`),
  et non le chemin complet du fichier.
- **Mise en forme** et **Insérer** agissent à l'emplacement du curseur ou de la sélection, comme via
  la Palette de commandes. Sur macOS, le clic droit sur un mot le sélectionne, comme dans les autres
  applications : **Mise en forme → Gras** s'applique alors à ce mot.
- **Copier en tant que texte mis en forme** copie la sélection ou, sans sélection, le document entier
  (voir [Copier en tant que texte mis en forme](#copier-en-tant-que-texte-mis-en-forme)).
- Sur un tableau, un diagramme, le front matter ou un autre bloc dessiné, **Mise en forme**,
  **Insérer**, **Copier en tant que texte mis en forme** et **Coller en tant que texte brut**
  n'apparaissent pas : ils agiraient à l'emplacement du curseur de texte, et non sur le bloc cliqué.
  Les actions du tableau et du front matter restent dans le menu `⋯` de chacun.
- En mode lecture, l'extension n'ajoute que les entrées qui ne modifient pas le document.

### Clavier

| Touche | Ce qu'elle fait |
|---|---|
| `Ctrl/Cmd+B`, `Ctrl/Cmd+I` | Gras et italique |
| `Enter` dans une liste | Continue la liste |
| `Tab`, `Shift+Tab` dans une liste | Indente et désindente l'élément |
| `Ctrl/Cmd+F` | Rechercher et remplacer dans le document |
| `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z` | Annuler et rétablir (l'historique est celui du document dans VS Code) |
| `Ctrl/Cmd+clic` sur un lien | Ouvre le lien (en mode lecture, un simple clic suffit) |
| `Ctrl/Cmd+clic` sur le numéro d'une note de bas de page | Va à la note ou, sur le numéro devant la note, revient au texte (en mode lecture, un simple clic suffit) |
| `F12` avec le curseur sur une référence de note de bas de page, ou dans la note | Place le curseur dans la note et, depuis la note, revient à la référence d'origine |
| `Ctrl/Cmd+Shift+O` | Liste les titres du document et va à celui choisi |
| `Ctrl/Cmd+.` | Liste les corrections proposées pour l'avertissement sous le curseur |
| `Ctrl+Espace` (sur macOS, `Alt+Esc` aussi) | Ouvre la liste de suggestions ; sur une ligne vide, celle de ce qui peut être inséré |
| `↑`, `↓`, `PageUp`, `PageDown`, `Tab` ou `Enter`, `Esc` quand la liste de suggestions est ouverte | Parcourent la liste, valident l'entrée et ferment la liste |
| `(`, `[`, `{`, `<` | Se ferment automatiquement ; taper le caractère fermant passe par-dessus celui déjà présent |
| `*`, `_`, `~`, `"`, `'`, `$`, accent grave ou l'un des précédents, avec texte sélectionné | Entoure la sélection : `*` deux fois met en gras |
| `Alt+clic` | Ajoute un curseur |
| `Ctrl/Cmd+Alt+↑`, `Ctrl/Cmd+Alt+↓` | Ajoute un curseur sur la ligne du dessus ou du dessous |
| `Ctrl/Cmd+D` | Sélectionne aussi l'occurrence suivante de ce qui est sélectionné |
| `Shift+Alt` et glisser | Sélectionne un rectangle, avec un curseur par ligne |
| Flèche bas ou haut à côté d'un tableau | Entre dans le tableau |
| `Tab`, `Shift+Tab`, `Enter`, flèches, `Esc` dans une cellule | Circulent dans le tableau ; `Esc` annule la modification |
| `Alt+↑`, `Alt+↓` dans une cellule (sur macOS, `⌥↑` et `⌥↓`) | Déplacent la ligne du tableau vers le haut ou le bas, comme une ligne dans l'éditeur de texte |
| `Shift+F10` ou touche de menu dans une cellule | Ouvre le menu du tableau, avec le focus sur la première entrée |
| Flèches, `Enter` ou `Espace`, `Esc` dans le menu | Parcourent les entrées, valident l'entrée et ferment le menu, en rendant le focus à la cellule |
| `Backspace` juste après un tableau | Sélectionne le tableau ; appuyer à nouveau le supprime |
| `Ctrl+Shift+[` (sur macOS, `⌥⌘[`) | Ferme la section (`<details>`) où se trouve le curseur ; s'il n'y en a pas à fermer, plie la section du titre où se trouve le curseur et, pressé de nouveau, celle qui l'englobe |
| `Ctrl+Shift+]` (sur macOS, `⌥⌘]`) | Ouvre la section fermée sur le résumé de laquelle se trouve le curseur, ou déplie le titre plié où se trouve le curseur |
| `Ctrl/Cmd+K Ctrl/Cmd+0` | Plie tous les titres |
| `Ctrl/Cmd+K Ctrl/Cmd+J` | Déplie tous les titres |
| `Backspace` juste après une section pliée, `Delete` à la fin de son titre | Déplie la section au lieu de supprimer ce qui est masqué |
| `Enter` à la fin d'un titre plié | Déplie la section et passe à la ligne |
| `Backspace` juste après une section fermée | Ouvre la section, avec le curseur à la fin, au lieu de supprimer ce qui est masqué |
| `Delete` juste avant une section | Place le curseur au début, avec les balises du résumé visibles |
| `Backspace` juste après un bloc HTML dessiné, `Delete` juste avant | Ouvre le code du bloc, avec le curseur à cette extrémité |
| Flèche haut juste en dessous du front matter | Entre dans le dernier champ du front matter |
| `Tab`, `Shift+Tab`, `Enter`, flèches, `Esc` dans un champ du front matter | Parcourent les champs ; `Esc` annule la modification |
| `Espace` sur une case à cocher du front matter | Coche ou décoche |
| `Shift+F10` ou touche de menu dans un champ du front matter | Ouvre le menu du front matter |
| `Backspace` juste en dessous du front matter | Sélectionne le front matter ; appuyer à nouveau le supprime |

Les autres commandes (barré, code, lien, lien vers un document, titre, listes, citation, bloc de
code, insérer un tableau, insérer un diagramme, insérer une formule, insérer un front matter,
insérer ou mettre à jour la table des matières, copier en tant que texte mis en forme, exporter au
format HTML, exporter au format PDF, afficher la structure du document, coller en tant que texte
brut et les deux commandes d'éditeur par défaut) se trouvent dans la Palette de commandes, sous
**AyvuMD**, et dans le menu `…` de la barre de l'éditeur. **Agrandir le diagramme** et **Enregistrer
le diagramme en tant qu'image…** se trouvent dans la Palette et dans le menu contextuel sur un
diagramme. Celles de mise en forme et d'insertion figurent aussi dans le
[menu contextuel](#menu-contextuel).

Les paires automatiques et les curseurs suivent les paramètres de l'éditeur VS Code. Avec
`editor.multiCursorModifier` sur `ctrlCmd`, les touches échangent leurs rôles : `Ctrl/Cmd+clic`
ajoute un curseur et `Alt+clic` ouvre le lien.

### Paramètres

| Paramètre | Défaut | Ce qu'il fait |
|---|---|---|
| `ayvumd.defaultMode` | `edit` | Ouvre les documents prêts pour la modification (`edit`) ou pour la lecture uniquement (`read`). |
| `ayvumd.contentWidth` | `900` | Largeur maximale de la colonne de texte, en pixels ; `0` occupe toute la largeur. |
| `ayvumd.allowRemoteImages` | `false` | Charge les images provenant d'Internet (`https` uniquement). |
| `ayvumd.pasteAsMarkdown` | `true` | Colle le texte mis en forme en Markdown ; désactivé, colle seul le texte brut. |
| `ayvumd.slashCommands` | `true` | `/` au début d'une ligne, ou juste après la marque d'une citation ou d'un élément de liste, affiche ce qui peut y être inséré ; désactivé, la liste n'apparaît qu'avec `Ctrl+Espace` sur une ligne vide. |
| `ayvumd.updateTableOfContents` | `true` | Réécrit les tables des matières du document lorsque les titres changent, un instant après la dernière frappe ; désactivé, seule la commande **Insérer ou mettre à jour la table des matières** les met à jour. |
| `ayvumd.pdfPaperSize` | `A4` | Format de papier de **Exporter au format PDF…** : `A4` ou `Letter` (Lettre). |
| `ayvumd.pdfBrowserPath` | vide | Chemin complet du navigateur qui produit le PDF. Vide, le premier trouvé parmi Chrome, Edge, Chromium et Brave est utilisé. N'est lu que dans vos paramètres utilisateur : un espace de travail ne peut pas le définir. |

L'extension suit également ces paramètres de VS Code lui-même, au lieu de les dupliquer :

| Paramètre de VS Code | Ce qu'il règle ici |
|---|---|
| `markdown.preview.fontFamily`, `fontSize`, `lineHeight` | La police, la taille et la hauteur de ligne du texte |
| `markdown.copyFiles.destination`, `markdown.copyFiles.overwriteBehavior` | Où un fichier collé est enregistré et ce qui se passe si le nom existe déjà |
| `markdown.editor.filePaste.enabled`, `markdown.editor.filePaste.copyIntoWorkspace` | Si les fichiers collés sont acceptés et copiés dans le projet |
| `markdown.editor.pasteUrlAsFormattedLink.enabled` | Quand une adresse collée devient un lien |
| `markdown.suggest.paths.enabled` | Si les fichiers et sections sont suggérés dans l'adresse d'un lien |
| `markdown.math.enabled`, `markdown.math.macros` | Si les formules sont dessinées, et les macros connues de toutes les formules |
| `markdown.preview.scrollPreviewWithEditor`, `markdown.preview.scrollEditorWithPreview` | Si l'éditeur visuel suit le défilement de l'éditeur de texte à côté, et si l'éditeur de texte suit celui de l'éditeur visuel |
| `editor.suggestOnTriggerCharacters`, `editor.acceptSuggestionOnEnter` | Si la liste de suggestions apparaît automatiquement et si `Enter` valide une entrée |
| `editor.autoClosingBrackets`, `editor.autoSurround` | Si les paires se ferment automatiquement et entourent la sélection |
| `editor.multiCursorModifier` | La touche qui ajoute un curseur et celle qui ouvre un lien |

## Langues

L'extension parle la langue d'affichage de VS Code (**Configure Display Language**) :

| VS Code affiché en | Textes de l'extension |
|---|---|
| Anglais, toute variante | Anglais américain |
| Portugais du Brésil (`pt-br`) | Portugais du Brésil |
| Espagnol (`es`) | Espagnol d'Argentine, du Chili, de Colombie, d'Espagne, du Mexique, du Pérou ou d'Uruguay ; espagnol d'Amérique latine pour les autres pays |
| Français (`fr`) | Français |
| Allemand (`de`) | Allemand |
| Italien (`it`) | Italien |
| Autre langue, ou langue non identifiée | Anglais |

Une variante régionale sans traduction propre utilise celle de sa langue (`fr-ca` utilise le français),
comme le fait VS Code. Le portugais du Portugal n'est pas traduit : il reste en anglais.

### Espagnol par pays

VS Code n'a qu'un seul espagnol, le pays provient donc de ce qu'il rapporte sur la machine, dans
cet ordre :

1. la langue demandée à VS Code, lorsqu'elle inclut le pays (`"locale": "es-co"`, voir ci-dessous) ;
2. le format régional du système puis la langue du système, lorsqu'il s'agit d'un espagnol avec pays ;
3. le pays d'un système dans une autre langue (un système en anglais avec région Argentine : `en-AR`).

Sans aucun de ces indices, ou dans un pays hors de la liste, c'est l'espagnol d'Amérique latine qui
s'applique.

Ce qui change d'un pays à l'autre est minime et réside dans de petits fichiers ne contenant que les
différences : le pronom d'adresse (*seleccioná* en Argentine et en Uruguay ; *selecciona* au Chili,
en Colombie, en Espagne, au Mexique et au Pérou ; *seleccione* ailleurs), des termes comme *gráfico
de torta*, *gráfica de pastel*, *vídeo* et *pulsar*, ainsi que le temps verbal utilisé en Espagne
(*no se ha podido*).

**Pour choisir le pays manuellement**, exécutez **Preferences: Configure Runtime Arguments**,
définissez `"locale": "es-co"` (ou `es-ar`, `es-cl`, `es-es`, `es-mx`, `es-pe`, `es-uy`) et
redémarrez VS Code. Celui-ci reste en espagnol et l'extension utilise le pays indiqué. Le panneau
**Sortie → AyvuMD** consigne la langue choisie et les indices qui y ont mené.

### Ce qui ne change pas avec le pays

- Les titres des commandes et descriptions des paramètres sont traduits par VS Code lui-même, qui ne
  connaît qu'un seul espagnol. Ils ont été rédigés de manière à convenir à tous les pays.
- Dans une fenêtre distante (SSH, WSL, conteneur), l'extension s'exécute sur l'autre machine et ne
  reçoit pas le pays de votre ordinateur : elle utilise ce que la machine distante indique et, à
  défaut, l'espagnol d'Amérique latine.
- Les détails d'une erreur de diagramme viennent de Mermaid ou de PlantUML, et ceux d'une erreur de
  formule, de KaTeX, en anglais.

## Confidentialité et sécurité

- L'extension n'établit aucune connexion réseau et ne collecte aucune donnée d'utilisation. Les
  problèmes sont consignés uniquement dans le panneau **Sortie → AyvuMD**, sur votre machine.
- L'extension ne lance un autre programme que dans un seul cas : le navigateur qui génère le PDF,
  lorsque vous exécutez **Exporter au format PDF…** (les détails figurent plus bas). En dehors de
  cela, aucun programme n'est lancé.
- Les images provenant d'Internet ne sont pas chargées, sauf si vous activez
  `ayvumd.allowRemoteImages`. Dans les espaces de travail non approuvés, elles ne sont jamais
  chargées. Les vidéos provenant d'Internet ne sont jamais chargées.
- Le contenu du document n'est jamais confié à un parseur HTML ni exécuté. Le HTML dessiné par
  l'éditeur (voir [HTML](#html) et [Vidéos](#vidéos)) est lu par l'éditeur lui-même, en tant que
  texte, et la page reçoit des éléments créés un par un, avec des noms issus d'une liste fixe et
  uniquement les attributs de cette liste. `style`, `class`, `id` et les attributs d'événement sont
  exclus, et tout élément absent de la liste (`<script>`, `<iframe>`, `<style>`, `<span>`…) apparaît
  comme du texte. L'adresse d'un `<a>` suit la règle des autres liens et celle d'un `<img>` celle des
  autres images. Un bloc HTML de plus de 20 000 caractères, plus de 2 000 balises ou plus de 32
  niveaux n'est pas dessiné. Dans une cellule de tableau et dans le texte, ce qui dépasse 32 niveaux
  d'imbrication reste tel qu'il est écrit. D'une cellule de tableau HTML ne sont lus que
  l'alignement et deux nombres, celui des colonnes et celui des lignes qu'elle occupe, chacun jusqu'à
  mille.
- Ce qui est écrit dans un document n'empêche pas l'éditeur de l'ouvrir et ne le bloque pas. Un
  texte imbriqué sur des milliers de niveaux (citations dans des citations, listes dans des listes,
  emphase dans de l'emphase, parenthèses dans des parenthèses dans un bloc de code, crochets dans le
  YAML du front matter, balises HTML jamais fermées) peut épuiser la pile du programme qui lit le
  document, plus ou moins tôt selon l'ordinateur, et prendre un temps qui croît bien plus vite que
  le texte. Trois limites y veillent. Les blocs imbriqués dans des blocs s'arrêtent à 100
  (`nesting.ts`), comme dans l'aperçu Markdown de VS Code. Ce qui est dessiné l'un dans l'autre
  dans le texte s'arrête à 32 niveaux. Et les parseurs passent par une protection (`parseGuard.ts`) :
  le passage sur lequel l'un d'eux échoue, ou qu'il renvoie trop profond, est lu comme du texte
  brut, et le reste continue normalement (voir les [limitations connues](#limitations-connues)).
- La page de l'éditeur n'exécute que des scripts provenant du dossier de l'extension elle-même : la
  politique de sécurité de contenu interdit `eval` ainsi que tout script d'une autre origine, et le
  seul script intégré est le chargeur de l'extension, autorisé par une valeur aléatoire qui change
  à chaque page.
- Les diagrammes Mermaid sont dessinés en mode `strict` : sans scripts et sans actions de clic. Ceux
  de PlantUML s'affichent comme une image, et le moteur ne lit ni fichiers ni adresses : `!include`
  d'un fichier, d'une URL ou d'une bibliothèque absente du paquet échoue immédiatement.
- Les formules sont dessinées par KaTeX sans les commandes sortant de la formule : liens, images,
  classes et styles HTML (`\href`, `\url`, `\includegraphics`, `\htmlClass` et autres de la même
  famille) sont ignorés, et à la place apparaît uniquement le nom de la commande, dans la couleur
  d'erreur. La taille qu'une formule peut demander est limitée, et une formule de plus de 10 000
  caractères n'est pas dessinée. Les polices de KaTeX sont intégrées dans sa feuille de style, et la
  page n'accepte que les polices fournies ainsi (`font-src data:`) : aucune n'est lue depuis un
  fichier ni chargée sur le réseau.
- Lors d'un glisser-déposer dans l'éditeur, l'extension n'utilise que ce qui est fourni dans le
  dépôt. Elle ne récupère pas le titre d'une page sur Internet et n'écrit ni ne copie aucun fichier.
- En dehors du document lui-même, l'extension n'écrit un fichier que dans quatre situations : lors
  du collage d'une image, d'une vidéo ou d'un son, et lors de l'exportation au format HTML, de
  l'exportation au format PDF ou de l'enregistrement d'un diagramme en tant qu'image, à
  l'emplacement choisi dans la boîte de dialogue d'enregistrement. Pour générer un PDF, elle utilise
  également un dossier temporaire, qu'elle supprime ensuite. Lors du collage, elle n'enregistre que
  des médias, avec une extension de média, à l'emplacement indiqué par les paramètres de VS Code (par
  défaut, à côté du document), et ne remplace un fichier existant que si
  `markdown.copyFiles.overwriteBehavior` le demande. Le nom provenant du presse-papiers ne choisit
  jamais le dossier. Dans un espace de travail non approuvé, le fichier n'est enregistré qu'à
  l'intérieur de celui-ci et jamais à travers un lien symbolique ; si le dossier configuré ne
  convient pas, il est placé à côté du document. Le chemin de chaque fichier enregistré est consigné
  dans le panneau **Sortie**.
- Le texte mis en forme collé est lu comme des données et converti en Markdown. Les scripts, styles
  et images qu'il pourrait contenir ne sont ni exécutés ni chargés, et parmi les liens seuls sont
  conservés `http`, `https` et `mailto`.
- Pour suggérer des fichiers dans la cible d'un lien, l'extension lit un dossier à la fois, et
  uniquement les dossiers du projet et le dossier du document : un chemin qui en sort (`../` au-delà
  du dossier du projet, un chemin sur un autre disque, une adresse avec schéma) n'affiche rien. De
  ce qu'elle lit, l'éditeur ne reçoit que les noms des fichiers et des dossiers et, d'un autre
  document Markdown, les titres. La liste de `/` ne demande à l'extension que trois commandes :
  celles pour insérer un tableau, un diagramme et un lien vers un document.
- Les avertissements soulignés proviennent d'autres extensions installées dans votre VS Code.
  L'extension se contente de les afficher et, lorsque vous choisissez une correction, d'appliquer ce
  que l'autre extension a proposé.
- L'extension n'écrit qu'un seul paramètre VS Code, le paramètre utilisateur
  `workbench.editorAssociations`, et uniquement lorsque vous exécutez l'une des deux commandes
  d'éditeur par défaut. Elle modifie les associations des noms de fichiers Markdown et aucune autre.
  Les paramètres d'un espace de travail ne sont jamais modifiés.
- L'extension n'écrit dans le presse-papiers que lorsque vous le demandez : **Copier l'adresse du
  lien**, dans le menu contextuel, n'écrit que cette adresse, et **Copier en tant que texte mis en
  forme** écrit le passage copié, à la fois en texte mis en forme et en Markdown. Pour que VS Code
  construise le menu contextuel, la page lui indique le mode de l'éditeur, si le clic a eu lieu
  dans le texte ou sur un bloc dessiné et, sur un lien, son adresse. Cela reste sur votre machine.
- Le texte mis en forme écrit par **Copier en tant que texte mis en forme** est assemblé par
  l'extension, uniquement avec des éléments d'une liste fixe. Le texte du document entre toujours en
  tant que texte, jamais comme du HTML brut ; en fait d'adresses, seuls `http`, `https` et `mailto`
  sont conservés. Aucune image n'est lue ni intégrée, et rien n'est récupéré sur le réseau.
- Le comptage des mots et le défilement synchronisé s'effectuent sur votre machine, à partir du
  document déjà ouvert : rien d'autre n'est lu.
- Un diagramme enregistré en tant qu'image est dessiné sur votre machine et enregistré uniquement là
  où vous le choisissez. Le SVG subit le même nettoyage que le dessin affiché dans l'éditeur (sans
  scripts, sans actions de clic, sans adresses exécutables), car un fichier SVG ouvert seul dans un
  navigateur n'est pas une image intégrée dans une page. Avant d'enregistrer, l'extension vérifie
  que ce qu'elle a reçu de la page est bien le texte d'un SVG ou les octets d'un PNG, dans une
  limite de taille.
- **Exporter au format HTML** assemble la page sur votre machine et l'enregistre uniquement là où
  vous le choisissez. Pour y inclure les images, l'extension lit les images utilisées par le
  document, et uniquement celles-ci : des fichiers image (d'après l'extension du nom), issus des
  dossiers du projet et du dossier du document, jusqu'à 8 Mo chacun et 48 Mo au total, et
  uniquement pendant qu'une exportation demandée par vous est en cours. Rien n'est récupéré sur le
  réseau : une image du web figure dans la page uniquement avec son adresse, et c'est le navigateur
  de la personne ouvrant la page qui la charge. La page est écrite par l'extension, avec des
  éléments d'une liste fixe et le texte du document toujours comme du texte ; elle ne contient aucun
  script et porte une politique de sécurité de contenu qui n'autorise aucun script, formulaire,
  cadre ou connexion ; en fait de polices, seules celles écrites dans la page elle-même sont
  admises. Les diagrammes y figurent en tant qu'images, où rien ne s'exécute, et les formules sous
  la forme du rendu produit par KaTeX, vérifié avant d'entrer dans la page : uniquement les éléments
  d'un rendu de formule, sans rien qui s'exécute ou pointe vers une adresse. Les couleurs du code
  sont des fragments marqués par des noms issus d'une liste fixe de neuf catégories ; le code
  lui-même entre toujours comme du texte.
- **Exporter au format PDF** est le seul point où l'extension lance un autre programme, et
  uniquement lorsque vous exécutez la commande :
  - Le programme est un navigateur déjà présent sur l'ordinateur. Il est recherché dans une liste
    fixe d'emplacements (Chrome, Edge, Chromium et Brave, là où chaque système les installe) ou est
    celui que vous indiquez dans `ayvumd.pdfBrowserPath`. Ce paramètre a une portée machine et
    l'extension ne lit que la valeur de vos paramètres utilisateur : un dépôt ouvert dans VS Code ne
    peut pas choisir le programme. Rien n'est téléchargé ni installé.
  - Le navigateur est lancé par le chemin du fichier, sans passer par un interpréteur de commandes,
    et ne reçoit que les options écrites par l'extension et trois chemins dans un dossier temporaire
    créé pour l'occasion, lisible uniquement par votre utilisateur : la page, un profil vide et le
    PDF à produire. La protection interne du navigateur (le *sandbox*) n'est pas désactivée, aucun
    port n'est ouvert pour le contrôler, et il ne reçoit ni votre profil, ni vos cookies, ni vos mots
    de passe, ni vos extensions.
  - La page qu'il reçoit est la même que pour l'exportation HTML, écrite par l'extension, sans
    script, et avec une politique de sécurité de contenu plus stricte : elle n'accepte que les
    images qui s'y trouvent déjà. Elle ne pointe vers aucun fichier de l'ordinateur.
  - Le navigateur s'exécute sans accès au réseau : ses mises à jour, rapports et synchronisation sont
    désactivés, et aucun nom de serveur n'est résolu. L'exception est lorsque
    `ayvumd.allowRemoteImages` est activé dans un espace de travail approuvé : il peut alors
    récupérer les images web du document, uniquement en `https`, comme le fait déjà l'éditeur.
  - Le dossier temporaire est supprimé à la fin, en cas de succès, d'erreur, d'annulation ou de
    délai dépassé (90 secondes). Le PDF est copié de ce dossier vers l'emplacement que vous avez
    choisi dans la boîte de dialogue d'enregistrement, et uniquement là.
  - Le PDF ne conserve aucune trace de sa provenance : il n'a ni en-tête ni pied de page avec le
    chemin du fichier. Comme tout PDF généré par ces navigateurs, il enregistre dans ses métadonnées
    le nom et la version du navigateur qui l'a produit.
- La vue **Structure du document** n'affiche que les titres du document déjà ouvert dans l'éditeur
  visuel actif. Rien d'autre n'est lu.
- Les liens n'ouvrent que des adresses `http`, `https` et `mailto`, ou des fichiers locaux dans VS
  Code lui-même.
- Pour choisir la langue, l'extension lit la langue de VS Code et la région du système. Cela reste
  sur votre machine.

## Limitations connues

- Dans les listes et les citations : un bloc écrit sur la ligne même du marqueur de la liste
  (`- | a | b |`) apparaît comme du texte. Apparaissent également comme du texte un bloc indenté
  avec une tabulation, et un bloc HTML dont les lignes ne commencent pas toutes de la même manière.
  Dans une citation, après un bloc HTML, le Markdown n'est plus lu jusqu'à la fin de la citation :
  ce qui se trouve à l'intérieur d'une section dépliable s'y affiche sans mise en forme (dans un
  élément de liste, c'est lu normalement).
- Tableaux et listes en HTML : une ligne vide à l'intérieur termine le bloc, et ce qui se trouve de
  chaque côté apparaît comme du texte ; c'est le cas d'un tableau avec du Markdown dans les
  cellules, séparé par des lignes vides. Ils ne sont édités ni cellule par cellule ni par les
  commandes de tableau. Les largeurs, bordures, couleurs, `valign`, ce que `<col>` demande ainsi
  que `type` et `value` sur les listes sont ignorés. Une cellule écrite directement dans le tableau
  sans `<tr>`, et une liste écrite directement dans une autre sans `<li>`, laissent le bloc sous
  forme de texte. Un tableau très grand dépasse les limites d'un bloc HTML (20 000 caractères ou
  2 000 balises) et n'est pas dessiné.
- HTML : en dehors de la [liste](#html), rien n'est dessiné, ce qui inclut `<span>`, `<center>`,
  `<font>`, `<hr>`, `<blockquote>`, `<dl>`, `<picture>` et les commentaires (`<!-- -->`), qui
  apparaissent tels qu'ils sont écrits. Le Markdown écrit dans un bloc HTML n'est pas interprété,
  comme sur GitHub. Dans un `<div align="center">` entourant des paragraphes Markdown séparés par des
  lignes vides, les deux balises restent en texte et ce qui est entre elles s'affiche sans centrage.
  Un titre écrit en HTML (`<h2>`) est dessiné, mais n'entre pas dans **Atteindre un titre…** et ne
  sert pas de cible à un lien. `align` sur une image est ignoré. Une balise contenant `<` dans la
  valeur d'un attribut n'est pas lue. Parmi les entités de caractères nommées, seules les plus
  courantes sont remplacées par le caractère.
- Sections dépliables : du texte après `</summary>` sur la même ligne, ou `</details>` avec autre
  chose sur la ligne, empêche la section. L'état ouvert ou fermé appartient à la fenêtre de
  l'éditeur, et non au fichier. Les flèches haut et bas passent directement par-dessus le résumé
  d'une section (les flèches latérales y entrent). Le triangle ne reçoit pas le focus du clavier :
  au clavier, utilisez les touches de pliage et de dépliage. Sur un clavier où les crochets ne se
  trouvent pas au même endroit que sur un clavier américain, ces touches n'ont été vérifiées que par
  simulation (voir [Tests](#tests)).
- Plier les sections : seuls les titres se plient (pas les listes, citations ou blocs de code), et
  un titre écrit en HTML (`<h2>`) ne se plie pas. Les triangles n'apparaissent qu'au survol de la
  souris sur l'éditeur et ne reçoivent pas le focus du clavier : au clavier, utilisez les touches.
  Une section pliée ne s'agrandit pas avec le document : si le titre qui la fermait est effacé, ce
  qui en fait désormais partie apparaît après `…`. Lors d'un changement d'onglet aller-retour,
  jusqu'à 2 000 sections pliées sont mémorisées. Dans un grand document que l'éditeur est encore en
  train de lire, le triangle, les touches et les commandes avertissent et ne plient rien : il suffit
  de réessayer aussitôt. Les raccourcis à deux touches (`Ctrl/Cmd+K Ctrl/Cmd+0` et
  `Ctrl/Cmd+K Ctrl/Cmd+J`) n'ont pas été pressés dans VS Code : les tests exécutent les commandes.
- Menu contextuel : **Couper**, **Copier** et **Coller** appartiennent à VS Code et apparaissent
  toujours ; en mode lecture, **Couper** et **Coller** ne font rien. Lorsque `markdown.math.enabled`
  est désactivé, **Insérer une formule** disparaît des menus et de la Palette ; un raccourci
  clavier que vous auriez attribué à la commande l'exécute encore, et elle écrit les balises, qui
  apparaissent alors comme du texte. Le numéro d'une note de bas de page n'est pas traité comme un
  lien. Les entrées affichées à chaque endroit sont décidées par VS Code, à partir des conditions du
  manifeste et de ce que la page indique sur le clic : les deux extrémités ont été vérifiées, mais
  le menu lui-même n'est pas ouvert par les tests (voir [Tests](#tests)).
- Copier en tant que texte mis en forme : les formules, diagrammes et vidéos partent tels qu'ils
  sont écrits, et non sous forme de dessin ; les images du projet ne sont pas intégrées ; la
  coloration du code et les tailles d'images indiquées en Markdown ne sont pas reprises. Le rendu
  obtenu dépend du logiciel dans lequel on colle. L'écriture dans le véritable presse-papiers n'est
  pas effectuée par les tests automatisés, et le collage dans un autre programme n'a pas été vérifié
  par ceux-ci (voir [Tests](#tests)). Un passage copié via le menu `…` ou la Palette et collé dans
  un autre éditeur visuel que celui qui a fait la copie est lu comme du texte mis en forme provenant
  de n'importe où ailleurs : les liens par référence reviennent avec l'adresse écrite directement
  dans le lien.
- Diagrammes agrandis et enregistrés : les boutons au-dessus du dessin sont pour la souris ; au
  clavier, utilisez les commandes, avec le curseur dans le code du diagramme. Le diagramme agrandi
  est celui du moment où il a été ouvert : il ne suit pas ce qui est tapé ensuite. L'image
  enregistrée utilise les couleurs claires et les polices courantes, et non celles du thème de
  l'éditeur ; les libellés des diagrammes Mermaid passent en texte dans le dessin et peuvent passer
  à la ligne à d'autres endroits que dans l'éditeur. Un diagramme de plus de 8 192 pixels de côté,
  ou trop grand pour que le navigateur le dessine, sort dans un PNG plus petit que le double du
  dessin ou uniquement en SVG. La boîte de dialogue d'enregistrement n'est pas ouverte par les tests
  automatisés (voir [Tests](#tests)).
- Texte imbriqué sur des milliers de niveaux :
  - Les blocs imbriqués dans des blocs (citation dans citation, liste dans liste) sont lus jusqu'à
    100 ; la marque qui en ouvrirait un de plus devient du texte. Une liste compte pour deux, elle et
    son élément : cela fait 50 listes, ou 100 citations. C'est la limite de l'aperçu Markdown de VS
    Code. Ce qui ne contient pas de blocs (titre, bloc de code, tableau) est lu à toute profondeur.
  - Dans le texte, l'emphase dans l'emphase, dans un lien, ou les balises HTML les unes dans les
    autres sont dessinées jusqu'à 32 niveaux ; ce qui est plus profond apparaît tel qu'il est écrit,
    avec les balises. Il en va de même pour le texte d'un titre dans la liste des sections et dans
    la structure du document.
  - Un bloc de code imbriqué au-delà de 1 500 niveaux (parenthèses dans des parenthèses, par
    exemple) apparaît sans coloration, dans l'éditeur et dans la page exportée, et un front matter
    dans ce cas apparaît tel qu'il est écrit. De longues chaînes d'opérateurs ou d'appels, qui sont
    du vrai code, restent sous cette limite et conservent leurs couleurs.
  - Un document dont l'arbre dépasse 2 000 niveaux au total (un paragraphe avec de l'emphase
    imbriquée des milliers de fois, ou le YAML du front matter), ou sur lequel le parseur échoue,
    est affiché entièrement comme du texte brut, sans dessins ni avertissement, et reste modifiable ;
    il redevient dessiné dès qu'il cesse d'être ainsi. À l'exportation et lors de la copie en tant
    que texte mis en forme, un texte qui n'a pas pu être lu part tel qu'il est écrit, et les titres
    d'un tel fichier n'apparaissent pas dans les listes.
  - Le temps de lecture d'un paragraphe comportant des milliers de marques d'emphase imbriquées ne
    croît plus avec le carré de leur nombre : à la place de l'appariement des marques du parseur
    Markdown, l'extension en utilise un qui donne les mêmes arbres en un temps proportionnel à la
    taille du texte (`src/shared/markPairing.ts`). Dans les tests unitaires, sur ce Mac, 20 000
    niveaux dans un seul paragraphe sont lus en environ 20 ms ; avec l'appariement du parseur, en
    1,3 s. Dans VS Code, avec un tel paragraphe dans le document, chaque lettre tapée prend environ
    16 ms ; avec l'appariement du parseur, l'éditeur ne répondait plus à temps lors du même test. Ce
    qui continue de croître quadratiquement provient du parseur lui-même, et est resté tel quel :
    des milliers de liens consécutifs dans un même paragraphe (environ 0,15 s avec 10 000, 0,5 s
    avec 20 000 et 2 s avec 40 000) et des milliers de marques d'emphase que rien ne ferme suivies de
    crochets fermants sans paire (0,3 s avec 20 000 marques au total, 1,1 s avec 40 000), à chaque
    relecture du paragraphe. Avec un lien par paragraphe, le temps reste proportionnel à la taille
    du texte.
- Exporter au format HTML : les couleurs du code sont celles de la page, pas celles du thème de VS
  Code, et suivent les catégories colorées par l'éditeur (les lignes ajoutées et supprimées d'un
  `diff`, par exemple, ne sont colorées dans aucun des deux). Un bloc où le code s'imbrique au-delà
  de 1 500 niveaux sort sans coloration, comme dans l'éditeur. Les liens vers d'autres documents
  mènent au fichier Markdown, pas à une page issue de celui-ci. Un chemin commençant par `/` reste
  tel qu'il est écrit : il est valide sur un site dont la racine est celle du projet, pas dans une
  page ouverte depuis le disque. Une image dépassant la limite, ou au-delà du plafond global, reste
  sous forme de chemin, et disparaît si la page est déplacée ailleurs sans elle ; il en va de même
  pour les vidéos, qui ne sont jamais intégrées à la page. Au-delà de 200 images, 200 diagrammes ou
  2 000 formules, l'excédent reste sous forme de chemin ou de code. Les libellés des diagrammes
  Mermaid sont dessinés comme du texte du dessin, et non comme du HTML, et peuvent passer à la ligne
  à d'autres endroits que dans l'éditeur. Une page contenant des formules pèse environ 0,4 Mo de
  plus, en raison de la feuille de style et des polices qui les dessinent ; dans un logiciel qui
  ignore les feuilles de style (certains clients de messagerie), les formules apparaissent comme des
  symboles à la suite. La boîte de dialogue d'enregistrement et l'ouverture dans le navigateur ne
  sont pas exercées par les tests automatisés (voir [Tests](#tests)).
- Exporter au format PDF : nécessite un navigateur basé sur Chromium (Chrome, Edge, Chromium, Brave)
  sur l'ordinateur où s'exécute l'extension ; Safari et Firefox ne conviennent pas. Dans une fenêtre
  distante (SSH, WSL, conteneur), cet ordinateur est la machine distante, qui n'en possède
  généralement pas. La fonctionnalité a été vérifiée sur macOS avec Chrome ; sous Windows et Linux,
  les chemins et l'appel sont couverts par des tests unitaires, mais la commande n'y a pas été
  exécutée, et un Chromium installé sous forme de paquet isolé (Snap, Flatpak) peut ne pas réussir
  à lire le dossier temporaire. Les liens vers d'autres fichiers du projet deviennent du texte, et
  une image qui ne tient pas dans les limites apparaît par son texte alternatif. Les marges et le
  pied de page avec le numéro de feuille sont fixes ; le numéro n'apparaît que dans les navigateurs
  récents (à partir de Chrome 131). Il n'y a ni signets de table des matières dans le PDF ni
  en-tête. La boîte de dialogue d'enregistrement et le bouton d'ouverture du PDF ne sont pas exercés
  par les tests automatisés.
- Structure du document : la section sélectionnée est celle qui se trouve en haut de l'éditeur, et
  non celle du curseur, et elle ne change que lorsque l'éditeur défile ou atteint un titre. Un titre
  écrit en HTML (`<h2>`) n'entre pas dans l'arborescence, pas plus qu'il n'entre dans **Atteindre un
  titre…**. La vue n'existe que tant qu'un éditeur visuel est ouvert, et son apparence (icônes,
  indentation) est celle de VS Code.
- Défilement synchronisé : lorsque c'est l'éditeur visuel qui pilote, l'éditeur de texte atteint la
  ligne exacte en corrigeant sa propre requête, ce qui peut apparaître comme un ou deux petits sauts
  juste après le défilement. Dans un paragraphe occupant plusieurs lignes à l'écran, la position peut
  être décalée d'une ligne d'écran ; dans un tableau ou un diagramme, il s'agit d'une proportion,
  pas de la ligne exacte. Sont également approximatifs la fin du document (l'éditeur de texte ne
  défile pas au-delà), un éditeur de texte affichant moins d'une dizaine de lignes et un éditeur avec
  des passages pliés visibles, dans lequel la correction n'est pas effectuée et où la position peut
  tomber à l'intérieur d'un passage plié. Avec le défilement persistant (`editor.stickyScroll`)
  activé, la ligne exacte est la première de la zone de l'éditeur, et VS Code affiche les titres
  par-dessus les premières lignes. Juste après le redimensionnement d'un éditeur visuel (lors du
  fractionnement de la fenêtre, par exemple), son défilement n'est pas transmis pendant un instant.
  La synchronisation a été vérifiée avec les éditeurs sur deux colonnes ; la molette de la souris et
  la barre de défilement ne sont pas utilisées par les tests.
- Nombre de mots : le calcul se fait ligne par ligne, sans le parseur Markdown, afin de coûter peu
  sur un grand document. Le code dans le texte (entre accents graves) et les formules dans le texte
  comptent pour les mots qu'ils contiennent ; le texte à l'intérieur des balises HTML compte. Le
  temps de lecture est une estimation à 200 mots par minute, sans option pour une autre vitesse.
- Formules : une ligne vide termine une formule sur des lignes à part qui n'a pas encore été fermée,
  et ses lignes restent sous forme de texte (dans l'aperçu de VS Code, un `$$` sans paire emporte le
  reste du document) ; il n'y a donc pas de ligne vide à l'intérieur d'une formule. Une formule en
  ligne de plus de 4 000 caractères, ou toute formule de plus de 10 000 caractères, apparaît comme du
  texte. Une macro définie dans une formule (`\newcommand`, `\def`) ne vaut que dans celle-ci : pour
  toutes les formules, utilisez `markdown.math.macros`. Sur la ligne du marqueur d'une liste
  (`- $$`), une formule sur des lignes à part apparaît comme du texte. Les messages d'erreur de
  KaTeX sont en anglais. Copier un passage contenant une formule copie son texte, pas son dessin.
- PlantUML : le dessin utilise la mise en page propre à PlantUML, pas celle de Graphviz, et peut
  donc différer de ce que produit le PlantUML installé sur la machine. Parmi les compléments de la
  bibliothèque standard, seuls les thèmes, les emojis et les icônes OpenIconic sont inclus ; les
  autres (C4, par exemple) ne sont pas disponibles. Certains types de diagrammes n'existent pas dans
  ce moteur, et l'erreur s'affiche à la place du dessin. Le texte d'un dessin PlantUML ne peut pas
  être sélectionné.
- Vidéo : VS Code ne lit ni WebM (VP8, VP9), ni AV1, ni MPEG-4 Part 2 ; H.264 en `.mp4` et `.mov`
  fonctionne. Le test a été effectué avec des vidéos sans piste audio.
- Glisser-déposer : les fichiers extérieurs au projet ne sont pas acceptés. Le collage les accepte
  et enregistre le fichier.
- Coller : annuler ne supprime pas le fichier enregistré. Le son est inséré comme un lien, sans
  lecteur. Lors de la conversion de texte mis en forme, les couleurs, polices et tailles sont
  perdues, les cellules fusionnées d'un tableau deviennent des cellules vides et les images intégrées
  dans la page ne sont pas récupérées.
- Avertissements d'autres extensions : n'apparaissent pas dans les tableaux, diagrammes et vidéos
  dessinés. Le correcteur orthographique intégré à VS Code pour les champs de texte n'est pas utilisé
  dans l'éditeur.
- Front matter : les commentaires n'apparaissent pas dans le tableau ; le YAML qui n'est pas un champ
  (références, types, objets écrits sur une seule ligne, listes d'objets) s'affiche tel qu'il est
  écrit et se modifie en texte ; `yes`, `no`, `on` et `off` ne deviennent pas des cases à cocher ;
  une valeur tapée sans guillemets est relue par YAML comme booléen, nombre ou date lorsqu'elle en a
  la forme.
- Notes de bas de page : pendant l'édition, la note apparaît là où elle est écrite ; regroupées à
  la fin du document comme sur GitHub, elles le sont en mode lecture, dans la page exportée, dans le
  PDF et lors de la copie en tant que texte mis en forme. Une note à laquelle rien ne renvoie et la
  seconde note d'une même étiquette restent toujours là où elles sont écrites. Regroupées en mode
  lecture, les notes ne sont pas atteintes par le curseur, et la recherche de l'éditeur trouve encore
  leur texte sur les lignes masquées sans pouvoir l'afficher ; une citation dans une note apparaît
  sans la barre, et un titre, à la taille du texte. Dans un très long document, les notes écrites
  au-delà de ce que l'éditeur a déjà lu (il lit environ 100 000 caractères en avance sur la zone
  visible) entrent dans la liste finale une fois lues : en défilant jusque-là, ou en cliquant sur une
  référence, ce qui déclenche la lecture jusqu'à la fin ; si cette lecture dépasse une seconde, le
  clic mène à l'endroit où la note est écrite. Dans une note, les tableaux, diagrammes, formules sur
  des lignes à part, vidéos et blocs HTML apparaissent tels qu'ils sont écrits, sans dessin ; dans la
  page exportée et la copie en tant que texte mis en forme, ils sortent comme dans le reste du
  document. Un bloc de code formé uniquement par indentation, écrit juste sous une note, devient un
  paragraphe de celle-ci, comme sur GitHub : séparez-les par un autre paragraphe ou utilisez un bloc
  entre accents graves. Une note écrite dans un bloc HTML ou une formule sur des lignes à part fait
  partie du texte du bloc, mais sa référence apparaît quand même sous forme de numéro. Au clavier,
  **Atteindre la note de bas de page** s'applique à la référence ou à la note où se trouve le
  curseur de texte : dans une cellule de tableau dessinée et en mode lecture, aller à la note et
  revenir se fait à la souris. `F12` est la touche utilisée par VS Code pour atteindre la définition ;
  pour en choisir une autre, passez par les **Raccourcis clavier** de VS Code (`ayvumd.goToFootnote`).
- Table des matières : elle suit ce qui est tapé dans cet éditeur, un peu moins d'une seconde après
  la dernière frappe. Ce qui change par annulation/rétablissement, par un autre éditeur du même
  fichier ou par un autre programme ne la met pas à jour : cela attend la frappe suivante ou la
  commande. Elle ne suit pas non plus en mode lecture, dans un document en lecture seule, ni dans un
  document qui n'est pas lu jusqu'à la fin en 30 ms : dans ce cas, utilisez la commande. Annuler
  juste après une mise à jour automatique annule d'abord la mise à jour, puis ce qui a été tapé ;
  après une annulation, la table des matières n'est pas réécrite automatiquement. Les titres de tous
  niveaux y figurent, sans option pour limiter la profondeur. Les balises écrites dans une liste ou
  une citation ne sont pas reconnues. Dans un grand document que l'éditeur est encore en train de
  lire, la commande avertit et n'écrit rien : il suffit de l'exécuter à nouveau aussitôt.
- Suggestions lors de la saisie : juste après le marqueur d'un élément de liste, `/` ne propose ni
  tableau, ni diagramme, ni formule, et les commandes qui insèrent ces blocs les écrivent sous la
  liste, en dehors de celle-ci : à l'intérieur de l'élément, ils vont sur une ligne indentée (voir
  [Suggestions lors de la saisie](#suggestions-lors-de-la-saisie)). La table des matières est
  toujours écrite en début de ligne, hors des listes et citations. La liste des langages n'apparaît
  qu'avec le curseur à la fin du premier mot suivant les délimiteurs, et contient les langages
  colorés par l'éditeur : un nom qu'il ne connaît pas n'y figure pas, mais peut être saisi. Pour un
  fichier dont le nom comporte un espace, tapez le début du nom et choisissez dans la liste : hors
  de `<` et `>`, l'espace termine la cible, et `%20` tapé n'est pas rapproché des noms. Lors de la
  création d'une nouvelle note de bas de page, le curseur va à la note à la fin du document ;
  `Ctrl/Cmd+clic` sur le numéro devant elle réaffiche l'endroit du texte, et le curseur reste dans
  la note jusqu'à ce que vous cliquiez là où vous souhaitez continuer.
- Tableaux larges : un mot sans espace (une adresse, un nom avec des points) élargit toute la
  colonne, et le tableau se met à défiler horizontalement ; les dates et les mots avec trait d'union
  coupent sur le trait d'union. Lorsqu'une cellule est ouverte, un mot tapé qui ne tient pas dans la
  colonne apparaît coupé jusqu'à ce que la cellule soit refermée, moment où la colonne s'élargit.
  Dans un tableau tenant dans la largeur du texte, ouvrir une cellule contenant un lien à l'adresse
  longue redistribue encore les colonnes tant qu'elle est ouverte.
- Trier un tableau : `1,234` et `1.234` isolés peuvent être lus de deux façons, et c'est l'usage de
  la langue de VS Code qui prime (en français, virgule pour les décimales et point pour les
  milliers). Les dates ne sont triées dans l'ordre que lorsqu'elles commencent par l'année
  (`2024-03-01`). Les unités ne sont pas converties : `900 MB` vient après `1,5 GB`. Déplacer une
  colonne dans un tableau écrit sans les barres aux extrémités réécrit les espaces des deux cellules
  échangées.
- Champs du front matter et cellules de tableau : lorsqu'un champ est ouvert, `Ctrl/Cmd+Z` reste
  dans le champ et n'annule pas dans le document. Que cette touche annule ce qui a été saisi dans le
  champ n'a pas été vérifié dans VS Code ; `Esc` annule tout ce qui y a été tapé. L'historique du
  document reprend ses droits lorsque le champ se ferme.
- Très grands documents : la frappe ralentit d'autant plus qu'il y a de texte avant le curseur. Dans
  un document de 20 000 lignes, chaque lettre prend de 3 à 5 ms ; avec 100 000 lignes (3,4 Mo), 5 ms
  au milieu et 23 ms à la fin du document, soit plus qu'une image à l'écran. La quasi-totalité de ce
  temps vient du parseur Markdown de la bibliothèque de l'éditeur, qui à chaque modification parcourt
  tous les blocs déjà lus (près de 3 ms sur 20 000 lignes) et, à la fin d'un document de 100 000
  lignes, consomme les 20 ms dont il dispose pour cela. Ce que l'éditeur fait par lui-même à chaque
  modification (la liste des tableaux, diagrammes et sections du document, ainsi que le comptage des
  niveaux de l'arbre, soit la limite de 2 000 niveaux ci-dessus) coûte moins de 1 ms à la fin d'un
  document de 20 000 lignes (voir [Légèreté](#légèreté)). Juste après un saut vers un point éloigné
  d'un document de cette taille, les premières lettres prennent environ 22 ms chacune, le temps que
  le parseur atteigne cet endroit.
- Blocs de code : les couleurs arrivent un instant après le texte la première fois qu'une page
  contient un bloc d'un langage connu, car le fichier des langages n'est demandé qu'à ce moment-là
  (il est arrivé entre 40 et 100 ms après la requête lors des mesures).
- Éditeur par défaut : avec l'éditeur visuel par défaut, ce qui demande le fichier à une ligne
  précise ouvre le document au début. Cela a été vérifié avec la commande de VS Code qui ouvre un
  fichier à une ligne ; les clics sur un résultat de recherche et dans le panneau **Problèmes**
  empruntent le même chemin, mais n'ont pas été testés manuellement.
- Changement d'éditeur : la position est conservée par les boutons et commandes de l'extension.
  **Rouvrir l'éditeur avec…** et **Ouvrir avec…**, propres à VS Code, ne passent pas par elle.
  Seule la sélection principale est transférée : les autres curseurs restent en arrière. Lorsque la
  ligne affichée en haut de l'éditeur de texte se trouve dans un tableau, un diagramme ou une vidéo,
  l'éditeur visuel affiche le dessin entier, depuis le début.
- La recherche de l'éditeur remplace la recherche intégrée de VS Code à l'intérieur de cet éditeur.
- Langues : les textes en espagnol, français, allemand et italien suivent le vocabulaire de VS Code
  dans ces langues, mais n'ont pas été relus par des locuteurs natifs.
- Testé sous VS Code 1.147 et 1.148 pour macOS (Apple Silicon). L'extension ne contient pas de code
  natif, le même paquet convient donc pour Windows, Linux et macOS, Intel ou ARM ; ces autres
  combinaisons n'ont pas encore été testées.

## Développement

Prérequis : Node.js 22.12 ou plus récent et npm.

```sh
npm run deps            # installe les dépendances (npm ci)
npm run typecheck       # vérification des types
npm test                # tests unitaires
npm run test:coverage   # les mêmes tests, avec la couverture de chaque fichier de src/
npm run build           # génère dist/ (développement, avec cartes de code)
npm run harness         # banc d'essai : l'éditeur dans un navigateur ordinaire, sur http://127.0.0.1:5179/
npm run e2e             # tests dans le VS Code installé sur la machine
npm run package         # génère dist/ de production et ayvumd-<version>.vsix dans ce dossier
```

Pour essayer l'extension à partir du code source, ouvrez ce dossier dans VS Code et utilisez
**Exécuter et déboguer → Run Extension** (`F5`).

`AYVUMD_DIST` redirige le build, le banc d'essai et les tests dans VS Code vers un autre dossier de
sortie, sans toucher à `dist/`. Cela sert à travailler pendant qu'une fenêtre VS Code est chargée
depuis `dist/` :

```sh
AYVUMD_DIST=/chemin/vers/dist-dev npm run build
AYVUMD_DIST=/chemin/vers/dist-dev npm run harness
AYVUMD_DIST=/chemin/vers/dist-dev npm run e2e
```

Pour installer le paquet : **Extensions → … → Installer depuis VSIX…**, ou
`code --install-extension ayvumd-<version>.vsix`. Lorsque VS Code est géré par une organisation qui
restreint les extensions autorisées (`extensions.allowed`), il refuse le paquet tant que l'extension
ne figure pas dans la liste.

### Tests

`npm test` exécute les tests unitaires, uniquement avec Node. `npm run e2e` ouvre une fenêtre VS
Code avec son propre profil et son propre dossier d'extensions, dans un dossier temporaire, et
exerce l'éditeur pour de vrai : frappe, tableaux (avec déplacement, tri et défilement des grands
tableaux), front matter, alertes, notes de bas de page, HTML et sections dépliables, tableaux et
listes écrits en HTML, blocs dans des listes et citations, code imbriqué au-delà de ce que
l'éditeur colore, citations, listes et emphase imbriquées sur des milliers de niveaux, table des
matières, sections pliées par les titres, ce que le menu contextuel reçoit et exécute, nombre de
mots, défilement synchronisé entre les deux éditeurs et entre deux éditeurs visuels, copie en tant
que texte mis en forme, exportation HTML et PDF, structure du document dans la barre latérale,
diagrammes, formules, liens, suggestions lors de la saisie, vidéo, glisser-déposer, collage, titres,
avertissements d'une autre extension, paires automatiques et curseurs, commandes, éditeur par
défaut, bascule entre les deux éditeurs, enregistrement, modifications effectuées par un autre
programme, un document de 20 000 lignes et les textes dans chaque langue. Vos paramètres,
extensions, fenêtres ouvertes et presse-papiers ne sont pas touchés : ce que les tests écrivent
dans les paramètres va dans le profil jetable et le dossier temporaire.

Les tests unitaires sont écrits pour ne pas dépendre de la vitesse de la machine. Ceux qui
protègent contre un texte conçu pour ralentir (un motif de fichiers, du HTML, le texte d'un
glisser-déposer) mesurent le temps processeur consommé par le test, et non le temps d'horloge, qui
sur une machine chargée est presque entièrement de l'attente. Et ceux qui modifient un document et
observent ce que l'éditeur en a fait réappliquent la modification lorsque le parseur Markdown n'a
pas terminé dans le délai que la bibliothèque de l'éditeur lui accorde à chaque changement (20 ms) :
avec le parseur en retard, une section dont la dernière ligne a été écrite par un autre éditeur du
document n'est reconnue qu'après coup, et reste telle que son texte l'indique au lieu de s'ouvrir
(tapée ici, elle s'ouvre dans tous les cas, car le curseur s'y trouve).

| Commande | Ce qu'elle fait |
|---|---|
| `npm run e2e` | Teste la copie de travail (exécutez `npm run build` avant). |
| `npm run e2e -- --coverage` | La même chose, suivie de la couverture du code exécuté dans VS Code et dans la page de l'éditeur. |
| `npm run e2e -- --profile=dossier` | La même chose, en enregistrant dans `dossier` où passe le temps processeur des pages de l'éditeur : un fichier `.cpuprofile` (ouvrable dans les outils de développement de Chromium) pour le démarrage de chaque page et un pour chaque segment marqué par un test, comme la frappe du test sur le grand document. Les limites de temps sont désactivées, car la mesure ralentit l'exécution. Ne se combine pas avec `--coverage`. |
| `npm run e2e -- --vsix` | Teste le paquet : vérifie le contenu du `.vsix`, le décompresse dans un dossier temporaire et exécute les tests sur cette copie. |
| `npm run e2e -- --vsix --install` | La même chose, sur la copie que VS Code installe lui-même dans un profil jetable. |
| `npm run e2e -- --only=mots` | N'exécute que les tests dont le nom contient ces mots ; plusieurs fragments de noms sont séparés par une barre verticale (`--only="un fragment\|autre fragment"`). |
| `npm run e2e -- --focus` | Attend, avant les tests, que la fenêtre VS Code qui s'ouvre ait le focus du système (cliquez dedans). |
| `npm run e2e -- --display=pointer` | Laisse la fenêtre de test là où VS Code l'ouvre : sur l'écran où se trouve le pointeur de la souris. |
| `npm run e2e -- --keep` | Conserve le dossier temporaire (profil et journaux) ; avec `--coverage`, garde aussi un journal de ce qu'ont fait les pages de l'éditeur. |
| `npm run e2e -- --trace` | Comme `--keep`, avec les journaux les plus détaillés de VS Code. |

Les tests d'annulation/rétablissement et celui des raccourcis que VS Code transmet à l'éditeur
(`Ctrl/Cmd+Shift+O` et `Ctrl/Cmd+.`) nécessitent que la fenêtre de test ait le focus du système,
car VS Code achemine ces commandes et ces touches selon le focus clavier. Sans le focus, ils sont
ignorés et le bilan indique combien ont été ignorés ; avec `--focus` et un clic dans la fenêtre,
ils s'exécutent.

Le test du grand document note, à la fin de l'exécution, en combien de temps il s'est ouvert et
combien prend chaque lettre tapée au début, au milieu et à la fin, et échoue si une lettre dépasse
16 ms. Une mesure au-dessus de la limite est refaite une fois avant d'échouer : juste après le saut
vers le milieu ou la fin, les premières lettres attendent que le parseur Markdown atteigne cet
endroit (la bibliothèque de l'éditeur consacre jusqu'à 20 ms à cela à chaque modification, et la
mesure donne environ 22 ms), et un autre programme sollicitant la machine la ralentit aussi. La note
indique quand cela s'est produit et si la fenêtre de test se trouvait derrière une autre. Pour
mesurer une autre taille, sans ces limites : `MVE_E2E_LONG_LINES=100000 npm run e2e -- --only="long document"`.

Le test de chargement de page ouvre et ferme six fois deux petits documents, l'un composé uniquement
de texte et l'autre avec un bloc de code, et note, depuis le début du chargement, quand le script de
la page est arrivé, quand il a fini de s'exécuter et quand le document est apparu : la première fois
à part et la médiane des cinq suivantes. Une page est recréée à chaque fois que son onglet apparaît,
c'est donc ce que coûte un changement d'onglet.

La fenêtre de test doit également être en train d'être affichée. Si elle est réduite, masquée ou sur
un autre bureau (derrière une application en plein écran, par exemple), VS Code ne donne pas de
dimensions à l'éditeur, et les tests qui inspectent la position des éléments dans la page n'ont
rien à vérifier. Un test arrêté dans cette condition est compté comme ignoré, avec le motif ; pour
une exécution complète, laissez la fenêtre visible.

Ce qui est fait dans la fenêtre de test avec la souris ou le clavier parvient aux éditeurs en cours
de test : défiler, cliquer ou taper dedans pendant une exécution peut faire échouer un test sans
qu'il y ait de bug (celui du défilement synchronisé, par exemple, vérifie où se trouve chaque éditeur
à chaque étape). VS Code ouvre une fenêtre de test sur l'écran où se trouve le pointeur de la
souris, et n'accepte aucun autre emplacement, ni par paramètre ni en ligne de commande. C'est
pourquoi, sur un Mac équipé d'un écran intégré et d'un second moniteur (un ordinateur portable avec
écran externe), le script déplace la fenêtre vers cet autre moniteur dès qu'elle apparaît, hors du
chemin de la personne devant l'ordinateur et toujours à la même taille (1440 × 900, ou ce qui
tient), et la sortie indique sur quel écran elle a été placée. Pour cela, le VS Code de test est
lancé avec `--remote-debugging-pipe` : le protocole de débogage de Chromium via deux tubes que seul
le script voit, sans ouvrir de port. Avec `--coverage`, qui ouvre déjà un port de débogage sur
`127.0.0.1`, la fenêtre est déplacée via ce port, car VS Code, recevant les deux options, n'ouvre
que les tubes. La page ne déplace sa propre fenêtre sur un autre moniteur qu'avec la permission de
gestion des fenêtres, accordée le temps de la requête puis retirée aussitôt. Avec un seul écran, sur
un ordinateur sans écran intégré, sous Windows et sous Linux, la fenêtre reste là où VS Code l'a
ouverte ; `--display=pointer` force ce comportement dans tous les cas.

Ce que les tests dans VS Code n'atteignent pas :

- **Véritable glisser-déposer.** Les tests transmettent à l'éditeur le même contenu que l'Explorateur
  de VS Code et un navigateur placent dans un glissement, mais c'est le test qui dépose, pas la
  souris.
- **Véritable collage.** De la même façon, les tests transmettent à l'éditeur l'événement de collage
  avec le texte, le texte mis en forme et les fichiers que contiendrait un presse-papiers.
  `Ctrl/Cmd+V` avec une capture d'écran copiée par le système n'est pas pressé par eux.
- **Véritables souris et clavier dans les tableaux et le front matter.** Les tests transmettent à la
  page les événements de clic et de touche, et tapent avec la commande d'insertion de texte du
  navigateur. Ce qui dépend du focus réel (cliquer hors d'un champ pour l'enregistrer, `Enter`
  passant à la ligne dans un texte sur plusieurs lignes, `Espace` sur une case à cocher, `Enter`
  sur une entrée du menu) a été vérifié manuellement sur le banc d'essai, dans un navigateur, et non
  dans VS Code. Il en va de même pour le clic sur le numéro d'une note de bas de page : avec la
  vraie souris, uniquement sur le banc d'essai. Et pour la liste de suggestions : dans VS Code, les
  tests tapent, transmettent à la page les touches qui parcourent la liste et la demandent
  (`Ctrl+Espace` incluse) et vérifient ce qu'elle affiche et écrit ; avec le vrai clavier, uniquement
  sur le banc d'essai. Il n'a pas été vérifié si le système d'exploitation ou VS Code intercepte
  `Ctrl+Espace` avant que la touche n'atteigne la page. Il en va de même pour `Alt+↑` et `Alt+↓`
  dans une cellule de tableau : dans VS Code, les tests transmettent ces touches à la page ;
  pressées pour de vrai, uniquement sur le banc d'essai, dans un navigateur sous macOS.
- **Le clavier d'autres systèmes.** Les tests transmettent à la page les touches de pliage et de
  dépliage d'une section telles que le clavier du système sur lequel ils tournent les envoie. Pour
  les autres systèmes, il existe le banc d'essai : ouvert avec
  `http://127.0.0.1:5179/?platform=Win32` (ou `?platform=Linux%20x86_64`), la page se croit sur ce
  système et l'éditeur utilise ses touches. C'est ainsi qu'elles ont été vérifiées, avec les touches
  envoyées par un clavier américain et un clavier brésilien (ABNT2) sous Windows et Linux. C'est une
  simulation : elles n'ont pas été pressées sur un véritable Windows ou Linux.
- **La boîte de dialogue d'enregistrement et le navigateur.** Lors de l'exportation au format HTML et
  de l'enregistrement d'un diagramme en tant qu'image, le test indique à l'extension où enregistrer,
  à la place de la personne répondant à la boîte de dialogue de VS Code, et vérifie le fichier
  enregistré : la boîte de dialogue n'est pas ouverte et le bouton ouvrant la page dans le
  navigateur n'est pas cliqué. Dans le diagramme agrandi, les tests appuient sur les boutons et
  transmettent les touches à la page ; la molette de la souris, le geste de pincement et le
  glissement ont été vérifiés manuellement sur le banc d'essai. Les images et dessins de la page sont
  chargés par le test dans la page même de l'éditeur, et non dans un navigateur.
- **Le navigateur qui génère le PDF.** Un test met à la place du navigateur un programme factice qui
  note comment il a été appelé, sauvegarde la page reçue et écrit un PDF à lui : ainsi sont
  vérifiés les options de l'appel, la page, le dossier temporaire (qui disparaît à la fin), le
  format de papier du paramètre, le navigateur qui échoue et l'ordinateur sans navigateur. Un autre
  test utilise le vrai navigateur, lorsque la machine en possède un (ici, Chrome), et vérifie le PDF
  produit : le titre, le lien web et l'absence de tout chemin de l'ordinateur dedans ; sans
  navigateur, ce test est ignoré. Les deux indiquent à l'extension où enregistrer : la boîte de
  dialogue d'enregistrement n'est pas ouverte et le bouton d'ouverture du PDF n'est pas cliqué. Sous
  Windows, le premier test est ignoré car le programme factice est un script shell. L'apparence des
  pages a été vérifiée à la main sur un échantillon.
- **La vue Structure du document.** Ce que la vue affiche et quel titre elle sélectionne sont
  calculés hors de VS Code (`structureModel.ts`) et vérifiés par les tests unitaires, avec l'attente
  de la pause dans la frappe. Dans VS Code, les tests lisent ce que la vue lui fournit (les titres,
  l'indentation, le message, le titre sélectionné) et exécutent la commande d'un titre comme le
  ferait un clic. L'arborescence dessinée par VS Code dans la barre latérale, ainsi que le clic
  dedans, ne sont pas inspectés visuellement.
- **Texte imbriqué sur des milliers de niveaux.** Le point où la pile s'épuise dépend de
  l'ordinateur. Avec la pile de Node, d'environ 1 Mo, les tests unitaires reproduisent les défaillances
  contenues par les limites : ce qui colore le code traverse un peu moins de 4 000 niveaux, et la
  limite du document en est la moitié. La marge est donc d'un facteur deux : avec une pile deux
  fois plus petite, un document à la limite peut déjà ne plus être coloré. Le parseur Markdown de la
  bibliothèque de l'éditeur s'épuise avant ce qui colore : avec cette pile, il ne lit plus un
  paragraphe avec de l'emphase imbriquée entre 2 200 et 2 400 fois lorsque c'est la première chose
  que le programme lit (après avoir beaucoup lu, il va plus loin). L'effet est identique à la
  limite : le document apparaît en texte brut, et le texte lu en une seule passe (lors de
  l'exportation, de la copie, des titres d'un autre fichier) part tel qu'il est écrit. C'est pourquoi
  les tests n'affirment qu'un texte est lu que jusqu'à 1 500 niveaux d'emphase ; au-delà, ils
  affirment que rien ne plante. Dans la fenêtre de test de VS Code de ce Mac, la pile est plus
  grande, et là les tests vérifient les limites elles-mêmes (100 blocs, 32 niveaux dessinés, 1 500
  dans le code, 2 000 dans le document), qui n'en dépendent pas. Chaque limite a été retirée une
  fois pour voir ses tests échouer : sans les deux limites du document, un paragraphe avec de
  l'emphase imbriquée 2 400 fois laissait l'éditeur sans réponse.
- **Une autre véritable extension.** Les avertissements et corrections proviennent d'un correcteur
  orthographique factice, créé par le test avec la même interface que celle utilisée par les
  extensions.
- **Espace de travail non approuvé.** La fenêtre de test fait confiance au dossier. La règle qui
  empêche d'écrire hors de l'espace de travail est vérifiée dans les tests unitaires.
- **Menus.** Les tests exécutent les deux commandes d'éditeur par défaut et vérifient le paramètre
  ainsi que l'éditeur dans lequel s'ouvre un fichier. Le choix de celle des deux qui apparaît dans
  le menu et la Palette est décidé par VS Code à partir d'une condition du manifeste, et cela ils ne
  l'ouvrent pas pour le voir. Il en va de même pour le menu contextuel, qui appartient à VS Code et
  que les tests n'ouvrent pas. Ils vérifient les deux extrémités : ce que la page indique à VS Code
  à propos de l'endroit du clic (dans le texte, dans un tableau, sur un lien, en mode lecture) et ce
  que les commandes du menu font de ce que VS Code leur transmet ; les conditions de chaque entrée
  sont vérifiées dans le manifeste, dans les tests unitaires. Le véritable clic droit n'a été
  effectué que sur le banc d'essai, dans un navigateur sous macOS.
- **Le véritable presse-papiers.** Les tests n'y écrivent pas : il appartient à la personne utilisant
  l'ordinateur. Pour **Copier en tant que texte mis en forme**, ils posent à la page la question que
  le navigateur pose lors de la copie et vérifient ce qu'elle répond (le texte mis en forme, le
  Markdown et l'indicateur que les deux vont ensemble), que la sélection de la page redevient ce
  qu'elle était et que VS Code accorde à la page la permission d'écrire dans le presse-papiers. La
  copie elle-même, via le menu ou la Palette, et le collage dans un autre programme restent à la
  charge de l'utilisateur.
- **Défilement à la souris.** Les tests font défiler l'éditeur de texte en demandant à VS Code
  d'afficher une ligne et l'éditeur visuel en demandant la même chose à la page, puis vérifient où
  l'autre s'arrête : la ligne exacte, dans les deux sens, avec les paramètres par défaut de VS Code
  (défilement persistant activé). Le calcul qui amène l'éditeur de texte à la ligne exacte
  (`screenRows.ts`) est vérifié dans les tests unitaires face à un éditeur factice qui coupe les
  lignes comme VS Code, sur des milliers de documents et de largeurs tirées au sort. La molette de
  la souris, le clavier et la barre de défilement ne sont pas utilisés.
- **Raccourcis à deux touches.** `Ctrl/Cmd+K Ctrl/Cmd+0` et `Ctrl/Cmd+K Ctrl/Cmd+J` sont transmis
  par VS Code selon le focus clavier. Les tests exécutent les deux commandes et vérifient, dans le
  manifeste, les touches et la condition de chacune ; les touches ne sont pas pressées.
- **VS Code dans une autre langue.** La fenêtre de test ne dispose pas de packs linguistiques, elle
  reste donc en anglais. Les tests font choisir chaque langue à l'extension comme si VS Code y était
  réglé et vérifient les textes dans la page et dans les listes. Les titres des commandes, que VS
  Code traduit à partir de `package.nls.<langue>.json`, ne sont vérifiés que dans les fichiers :
  mêmes clés, rien de vide. Le fait que VS Code accepte `"locale": "es-co"` et reste en espagnol a
  été vérifié dans son code source, et non dans une fenêtre en espagnol.

### Légèreté

La page de l'éditeur est recréée à chaque fois que son onglet apparaît (VS Code ne la conserve pas
pendant que l'onglet est masqué) ; ce que charge la page est donc payé à chaque changement
d'onglet, et ce que l'éditeur fait à chaque modification est payé à chaque lettre tapée. Ce que
fait l'éditeur pour rester léger sur les deux tableaux :

- **La page ne charge que l'éditeur.** Le script de la page (`webview.js`) pèse 0,9 Mo. Les langages
  des blocs de code (plus d'une centaine, 1,05 Mo) résident dans `languages.js`, que la page ne
  demande que lorsque le document contient un bloc de code d'un langage connu, une fois le document
  déjà à l'écran. Mermaid, PlantUML et KaTeX sont également des fichiers séparés, demandés
  uniquement lorsque le document contient un diagramme ou une formule. Les deux scripts sont
  compilés séparément, et ce qu'un langage utilise de l'éditeur doit être la même copie que celle
  utilisée par l'éditeur ; c'est pourquoi la page transmet à `languages.js`, lorsqu'elle le charge,
  les paquets que les deux utiliseraient. Le build détecte lesquels et s'arrête si l'un d'eux se
  retrouve dans les deux.
- **À chaque modification, seules les lignes touchées sont relues.** Les tableaux, diagrammes,
  formules, HTML et sections du document ne sont pas recherchés de nouveau dans tout le document :
  ceux déjà trouvés restent valables, décalés à leur nouvelle position, et seul le passage modifié
  est relu (`scanBlocks`, dans `src/webview/livePreview/blocks.ts`). Le passage est déterminé en
  comparant ce que le document contenait avant avec ce qu'il contient maintenant : les blocs que le
  parseur n'a pas refaits sont les mêmes objets. Un test modifie des documents de trois mille
  façons et compare, à chaque fois, avec la lecture du document entier.
- **Les couleurs vont directement aux blocs à l'écran.** La bibliothèque qui applique les couleurs
  parcourt l'arbre du document depuis le premier bloc jusqu'à ceux à l'écran, à chaque modification
  et à chaque défilement : près de la fin d'un document de 20 000 lignes, cela fait dix mille pas.
  L'éditeur atteint les blocs à l'écran par leur position et confie chacun à cette même
  bibliothèque (`src/webview/colouring.ts`), de sorte que les couleurs sont identiques à celles
  qu'elle donne ; un test le vérifie sur des passages quelconques d'un document.
- **Le comptage des niveaux de l'arbre** (la protection contre les documents trop profonds, dans
  `src/shared/parseGuard.ts`) reconnaît les blocs selon l'ordre dans lequel il les a vus lors du
  comptage précédent, avant d'en chercher chacun dans une table.

Mesuré sur le même ordinateur, avec le build d'avant et celui d'après testés en séries alternées
(`npm run e2e -- --only="the page of an editor|a long document"`), deux séries chacun, la fenêtre
de test derrière une autre :

| | Avant | Après |
|---|---|---|
| Script chargé par toute page | 1 904 Ko | 899 Ko |
| Lettre tapée à la fin d'un document de 20 000 lignes (669 Ko) | 7,1 et 7,2 ms | 4,6 et 4,3 ms |
| Lettre tapée au milieu du document | 6,9 et 6,2 ms | 5,2 et 4,6 ms |
| Lettre tapée au début du document | 2,9 et 3,0 ms | 2,6 et 3,2 ms |
| Page prête, document de 20 000 lignes | 84 et 98 ms | 71 et 81 ms |
| Page prête, petit document uniquement texte (médiane de cinq chargements) | 72 et 86 ms | 69 et 85 ms |
| Page prête, petit document avec un bloc de code | 66 et 79 ms | 61 et 54 ms |

Ce que ces mesures ne montrent pas : le chargement d'une petite page n'a presque pas changé. Le
script arrive à la page en 20 à 50 ms, davantage en raison du chemin suivi par VS Code pour livrer
un fichier que de sa taille ; charger moins de la moitié évite au navigateur de lire et de conserver
en mémoire un mégaoctet de texte de programme sur chaque page (cela n'a pas été mesuré), et gagne un
peu de temps. Le paquet n'a pas diminué : les deux scripts réunis pèsent 47 Ko de plus que le script
unique d'avant, car la page conserve entiers les paquets qu'elle transmet aux langages. Et à la fin
d'un document de 100 000 lignes, une lettre continue de prendre 23 ms, car à cet endroit le parseur
de la bibliothèque consomme à lui seul les 20 ms dont il dispose à chaque modification.

À la fin d'un document de 20 000 lignes, sur les quelque 4,5 ms d'une lettre, près de 3 ms viennent
du parseur Markdown de la bibliothèque, qui réutilise les blocs inchangés mais les parcourt tous, et
le reste sert à dessiner la ligne. `npm run e2e -- --profile=dossier` montre ce décompte fonction
par fonction.

### Structure

| Dossier | Contenu |
|---|---|
| `src/extension.ts`, `src/host/` | Partie exécutée dans VS Code : enregistre l'éditeur, synchronise le document, ouvre les liens, choisit la langue, prépare ce qui entre lors d'un glisser-déposer, enregistre les fichiers collés, indique à l'éditeur ce qui se trouve dans un dossier du projet et quelles sections contient un document, relaie les avertissements d'autres extensions, transfère la position d'un éditeur à l'autre, maintient leur défilement synchronisé, compte les mots pour la barre d'état, affiche la structure du document dans la barre latérale (`structureView.ts`, avec la logique indépendante de VS Code dans `structureModel.ts`), lance le navigateur qui génère le PDF (`pdf.ts`, le seul fichier qui lance un autre programme) et écrit, sur demande, l'éditeur par défaut des fichiers Markdown. |
| `src/webview/` | L'éditeur lui-même (CodeMirror 6), qui s'exécute dans la page de l'éditeur. |
| `src/shared/` | Ce que les deux parties partagent : le protocole de messages, les textes, les ancres des titres, le Markdown lu par les deux (`syntax.ts`), avec la syntaxe des notes de bas de page, celle des formules et la limite de blocs dans des blocs (`nesting.ts`), la protection des parseurs (`parseGuard.ts`), l'écriture de Markdown, l'écriture d'octets en texte, le comptage des mots, le point du document affiché ensemble par les deux éditeurs, le calcul des lignes d'écran amenant l'éditeur de texte à la ligne exacte (`screenRows.ts`) et l'appariement des marques d'emphase en un temps proportionnel à la taille du texte (`markPairing.ts`). |
| `test/` | Tests unitaires, tests dans VS Code (`test/e2e`) et le banc d'essai (`test/harness`). |
| `scripts/` | Build, tests, empaquetage et génération de l'icône, uniquement avec Node. |
| `l10n/`, `package.nls*.json` | Les traductions : textes utilisés par le code et textes du manifeste. |
| `dist/` | Généré par le build : `extension.js` (la partie VS Code), `webview.js` et `webview.css` (l'éditeur), `languages.js` (les langages des blocs de code, chargés uniquement lorsque le document contient un bloc d'un langage connu), `mermaid.js` et `plantuml/` (les moteurs de diagrammes, chargés uniquement lorsque le document contient un diagramme de ce langage) et `katex.js` (la bibliothèque des formules, avec la feuille de style et les polices incluses, chargée uniquement lorsque le document contient une formule). |

Le document de VS Code est la seule source de vérité. L'éditeur en conserve une copie et les deux
parties n'échangent que les modifications ; lorsque deux modifications se croisent (vous tapez
pendant qu'un autre programme modifie le fichier), la vôtre est réappliquée par-dessus l'autre, sans
perdre ce qui a été tapé.

Un fichier collé passe de la page à l'extension sous forme d'octets. VS Code ne les transmet ainsi
qu'à une extension installée ; en exécutant depuis les sources, avec `dist` sur un lien symbolique
(voir ci-dessous), il les convertit en texte en chemin. La page détecte la situation grâce à un
octet de test dans le premier message et, lorsque les octets n'arrivent pas en tant qu'octets,
envoie les fichiers en base64.

La page de l'éditeur charge délibérément peu de fichiers. VS Code fournit les fichiers des pages
d'extensions via une file avec un nombre limité de requêtes simultanées, et les requêtes d'une
page fermée en cours de chargement continuent d'occuper la file un moment. Avec la bibliothèque de
diagrammes découpée en dizaines de fichiers, changer d'onglet pendant le chargement d'un diagramme
laissait l'éditeur suivant blanc pendant plusieurs secondes. C'est pourquoi chaque script est un
fichier unique, et la bibliothèque des formules embarque en son sein sa feuille de style et ses
vingt polices. Si malgré cela la page ne démarre pas, l'extension le détecte et la recharge, jusqu'à
trois fois.

### Traductions

Les textes sont en anglais dans le code. Chaque traduction est un fichier JSON ayant le texte en
anglais comme clé :

| Fichier | Contenu |
|---|---|
| `package.nls.json` | Textes du manifeste en anglais : titres des commandes et descriptions des paramètres. |
| `package.nls.<langue>.json` | Les mêmes textes en `pt-br`, `es`, `fr`, `de` et `it`. VS Code choisit le fichier. |
| `l10n/bundle.l10n.<langue>.json` | Tous les textes utilisés par le code, en `pt-br`, `es`, `fr`, `de` et `it`. |
| `l10n/bundle.l10n.es-<pays>.json` | Uniquement ce que l'espagnol de ce pays formule différemment ; le reste provient de `bundle.l10n.es.json`. |

Dans le code, un texte est demandé avec `l10n.t('Texte en anglais')`, depuis `src/host/l10n.ts` ;
les textes de la page de l'éditeur se trouvent dans `src/shared/strings.ts` et lui parviennent déjà
traduits. Le format des fichiers est celui des traductions de VS Code, mais c'est l'extension qui
les lit, et non `vscode.l10n` : VS Code ne chargerait qu'un seul fichier, celui de la langue
d'affichage, sans distinguer les pays de l'espagnol. Le choix de la langue et du pays se trouve
dans `src/host/locale.ts`.

Pour modifier ou ajouter un texte, modifiez le code et tous les fichiers `bundle.l10n` complets ;
dans les fichiers par pays, uniquement si ce pays l'exprime différemment. `npm test` vérifie que
chaque traduction contient tous les textes et aucun en trop, que les marqueurs (`{0}`, `$`) ont
été conservés, qu'un fichier par pays ne contient que des différences et qu'il n'y a pas de
caractères invisibles (une espace insécable s'écrit `\u00a0`).

### Projet dans un dossier synchronisé avec le cloud

Si le projet se trouve dans un dossier synchronisé (iCloud, Google Drive, OneDrive), laissez
`node_modules` et `dist` en dehors : créez les deux dossiers ailleurs et, dans le projet, des liens
symboliques portant ces noms. `npm run deps` détecte le lien et installe vers sa cible. Dans cette
configuration, n'exécutez ni `npm install` ni `npm ci` directement dans le dossier du projet, car
ils remplaceraient le lien par un vrai dossier.

### Avant de publier

Le `publisher` dans `package.json` est `flaviomauro` et la licence est MIT (fichier `LICENSE`). Le
guide pas à pas pour publier sur Open VSX se trouve dans [OPENVSX.md](OPENVSX.md).

## Composants tiers

Le paquet inclut du code provenant de bibliothèques open source (CodeMirror, Lezer, Mermaid,
PlantUML, KaTeX et leurs dépendances) ainsi que les polices KaTeX, qui ont leur propre licence (SIL
Open Font License 1.1). La liste complète, avec les licences, se trouve dans
`dist/THIRD_PARTY_NOTICES.txt` à l'intérieur du paquet.
