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

## ¿Por qué "AyvuMD"?

**Ayvu** (se pronuncia *ai-VÚ*) proviene de la lengua y cosmología guaraní mbyá (*Ayvú Rapyta*), pueblo indígena originario de Brasil. La palabra significa simultáneamente **palabra**, **lenguaje** y **alma**, representando el fundamento de la expresión humana. Creado en Brasil, **AyvuMD** traslada este concepto a Markdown, transformando el texto plano en una experiencia de escritura visual, clara y fluida.

---

Editor y lector visual de Markdown para VS Code. El archivo sigue siendo Markdown puro: la extensión solo cambia la forma de verlo y editarlo.

- **Vista previa en vivo.** Encabezados, negrita, cursiva, listas, citas, enlaces, imágenes y bloques de código aparecen con formato mientras escribe. Los caracteres de marcado (`#`, `**`, `[ ]( )`…) desaparecen y reaparecen únicamente en el fragmento donde está el cursor.
- **Tablas editables celda por celda.** Haga clic en una celda para editarla; `Tab` y `Enter` recorren las celdas; el menú `⋯` inserta, mueve y elimina filas y columnas, ordena las filas según una columna y cambia la alineación.
- **Front matter campo por campo.** El bloque YAML del principio del archivo se muestra como una tabla de propiedades: haga clic en un nombre o un valor para cambiarlo, marque lo que es verdadero o falso y use el menú `⋯` para insertar o eliminar propiedades. Lo que no cabe en un campo sigue siendo editable como texto.
- **Alertas y notas al pie.** Una cita que comienza con `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` o `[!CAUTION]` se muestra con la barra y el título en el color correspondiente al tipo. `[^1]` aparece como el número de la nota, y un clic lleva a la nota y de vuelta al texto. En el modo de lectura, en la página exportada y al copiar como texto con formato, las notas se reúnen al final, en el orden de su numeración.
- **El HTML más habitual.** `<kbd>`, `<sub>`, `<sup>`, `<br>`, una imagen con ancho (`<img width>`), un párrafo centrado, una tabla (`<table>`, con celdas que abarcan varias columnas o filas), una lista (`<ul>`, `<ol>`) y una sección plegable (`<details>`) se muestran renderizados. En una celda de tabla de Markdown, `<ul><li>…</li></ul>` se convierte en una lista. La lista de elementos renderizados es cerrada: el resto sigue mostrándose tal como está escrito.
- **Diagramas Mermaid y PlantUML.** Los bloques ` ```mermaid ` y ` ```plantuml ` se dibujan en su lugar. Haga clic en el dibujo para editar el código, con el diagrama actualizado justo debajo mientras escribe. Dos botones sobre el dibujo permiten ampliarlo y guardarlo como imagen (PNG o SVG).
- **Fórmulas.** `$…$` dentro del texto, y `$$…$$` o un bloque ` ```math ` en líneas propias, se dibujan como fórmulas, siguiendo las reglas de la vista previa de Markdown de VS Code. Haga clic en la fórmula para editar su texto, con el dibujo al lado mientras escribe.
- **También dentro de listas y citas.** Una tabla, un diagrama, una fórmula, un video, un bloque HTML o una sección plegable, escritos en un elemento de lista, en una cita o en una alerta, se dibujan allí mismo, alineados con el texto alrededor, y se editan igual que los demás.
- **Enlaces entre documentos del proyecto.** Un enlace a otro archivo Markdown abre ese archivo en el editor visual, directamente en la sección indicada. Un comando permite elegir el documento y la sección y escribe el enlace.
- **Sugerencias al escribir.** En la dirección de un enlace, una lista muestra los archivos y las carpetas del proyecto y, después de `#`, las secciones; después de `][`, las etiquetas que define el documento; después de `[^`, las notas al pie; después de la marca de cierre o apertura de un bloque de código, los lenguajes; y `/` al principio de una línea lista lo que puede insertarse allí: encabezado, lista, tabla, diagrama, alerta, nota al pie.
- **Arrastrar y soltar.** Una imagen se convierte en imagen, un video en un reproductor, y otro documento o una dirección web en un enlace.
- **Pegar.** Una imagen copiada, o una captura de pantalla, se guarda junto al documento y se inserta en el texto; una dirección pegada sobre un fragmento seleccionado se convierte en enlace; el texto con formato copiado de una página web o una hoja de cálculo se convierte en Markdown, con tablas, listas y énfasis.
- **Tabla de contenido.** Un comando escribe la lista de los encabezados del documento, con un enlace para cada uno, y se actualiza siguiendo los encabezados mientras escribe.
- **Ir a un encabezado, avisos y correcciones.** `Ctrl/Cmd+Shift+O` lista los encabezados del documento. Lo que señale un corrector ortográfico u otra extensión aparece subrayado, y `Ctrl/Cmd+.` lista las correcciones ofrecidas.
- **Secciones plegadas por encabezados.** Un triángulo en el margen pliega lo que está bajo un encabezado y vuelve a mostrarlo. Las teclas de plegar y desplegar del editor de texto hacen lo mismo, y dos comandos pliegan y despliegan todos los encabezados a la vez. El archivo no cambia.
- **Menú del botón derecho.** Sobre un enlace, abre el enlace o copia su dirección; en el texto, reúne los comandos de formato y de inserción y copia como texto con formato; en cualquier punto, va a un encabezado, pliega o despliega todos y abre el editor de texto.
- **Copiar como texto con formato.** Un comando copia la selección, o el documento completo, para pegarlo en un correo electrónico, un documento o una conversación conservando los encabezados, listas, tablas y enlaces en lugar de las marcas de Markdown.
- **Exportar a HTML.** Un comando guarda el documento como una sola página que cualquier navegador abre de forma autónoma, con las imágenes del proyecto, los diagramas y las fórmulas dentro del archivo y el código con los colores del lenguaje.
- **Exportar a PDF.** Otro comando genera el PDF del documento usando un navegador ya instalado en el equipo (Chrome, Edge, Chromium o Brave), sin abrir ventanas ni instalar nada.
- **Estructura del documento en la barra lateral.** Una vista en el Explorador lista los encabezados del documento como un árbol, sigue la sección que está en la parte superior del editor y lleva al encabezado al hacer clic.
- **Recuento de palabras.** La barra de estado muestra cuántas palabras tiene el documento y el tiempo de lectura y, con una selección, cuántas están seleccionadas.
- **Desplazamiento sincronizado.** Con el editor visual y el editor de texto del mismo archivo lado a lado, desplazar uno lleva al otro a la misma línea del documento. Dos editores visuales del mismo archivo también se siguen mutuamente.
- **Escritura como en el editor de texto.** Paréntesis y corchetes se cierran solos, un carácter de marcado escrito sobre una selección la envuelve, y varios cursores escriben a la vez.
- **Editor predeterminado, si lo desea.** Un comando hace que todo archivo Markdown se abra directamente en el editor visual, y otro lo deshace. Al pasar del editor de texto al visual, o viceversa, continúa en el mismo lugar del documento.
- **Modo de lectura.** Un botón en la barra del editor alterna entre editar y solo leer.
- **Tema claro y oscuro.** Un botón alterna entre los dos temas que ha elegido en VS Code.
- **En seis idiomas.** Inglés, portugués de Brasil, español (con el vocabulario de siete países), francés, alemán e italiano, según el idioma de VS Code.
- **El texto no se reescribe.** Solo cambian los caracteres que ha modificado. El HTML que no está en la lista y los enlaces entre corchetes dobles aparecen tal como están en el archivo.

La lista de archivos, el control de versiones, la búsqueda y la conversación con agentes son los propios de VS Code: la extensión añade únicamente el editor.

## Cómo usar

Abra un archivo `.md` y utilice una de estas opciones:

- el botón **Abrir en el editor visual** en la barra de título del editor de texto: es el que tiene el icono de Markdown, una `M` con una flecha hacia abajo. El botón de la página con la lupa, situado cerca de él, es **Abrir vista previa al lado**, propio de VS Code: muestra la vista previa de VS Code, no este editor;
- el menú contextual del archivo en el Explorador, **Abrir en el editor visual**;
- la Paleta de comandos, **AyvuMD: Abrir en el editor visual**;
- **Abrir con…** → **Editor visual de Markdown**.

El botón **Abrir en el editor de texto** devuelve al editor habitual. Ambos pueden estar abiertos lado a lado sobre el mismo archivo: lo que cambia en uno aparece en el otro.

Al pasar de un editor al otro mediante estos botones, permanece en el mismo punto: la misma selección, hecha en el mismo sentido, y la misma línea arriba. En el editor de texto, esa línea es la primera del área del editor; con los encabezados fijos (`editor.stickyScroll.enabled`) activados, VS Code los dibuja encima de las primeras líneas, como hace cuando usted mismo desplaza el documento. Ir y volver sin desplazarse devuelve a cada editor al punto en el que estaba.

### Editor predeterminado de los archivos Markdown

Una vez instalada, la extensión solo se ofrece como opción: los archivos Markdown siguen abriéndose en el editor de texto. Para que se abran directamente en el editor visual, ejecute **AyvuMD: Abrir los archivos Markdown en el editor visual de forma predeterminada** en la Paleta de comandos o en el menú `…` de la barra del editor visual. **Abrir los archivos Markdown en el editor de texto de forma predeterminada** lo deshace.

Ambos comandos escriben la configuración `workbench.editorAssociations` del usuario, y solo cuando usted los ejecuta. El primero asocia al editor visual las extensiones de archivo que la extensión reconoce (`*.md`, `*.markdown`, `*.mdown`, `*.mkd`, `*.mkdn` y `*.mdwn`); el segundo quita únicamente esas asociaciones. Lo que haya elegido para otros archivos queda intacto. El mismo efecto, manualmente:

```json
"workbench.editorAssociations": {
  "*.md": "ayvumd.editor"
}
```

Con el editor visual como predeterminado:

- Un archivo abierto desde el Explorador, desde la búsqueda de archivos o mediante un enlace se abre en el editor visual.
- Una comparación de dos versiones, como las del control de versiones, sigue siendo de texto.
- Otra extensión que solicite el editor de texto de un archivo sigue recibiendo el editor de texto.
- Una petición para abrir el archivo en una línea concreta abre el editor visual al principio del documento: VS Code no pasa el número de línea a editores de este tipo.
- Si el área de trabajo tiene su propia `workbench.editorAssociations` (en `.vscode/settings.json`), esta tiene prioridad sobre la suya. Los comandos avisan cuando es el caso y no la modifican.
- Si se desinstala la extensión, la asociación permanece en su configuración y VS Code vuelve a abrir los archivos en el editor de texto. Para no dejarla, ejecute el segundo comando antes de desinstalar.

### Tablas

Una tabla se dibuja como una tabla. Haga clic en una celda para editarla: al salir de ella, solo cambia el texto de esa celda en el archivo. El menú `⋯`, en la esquina de la tabla (`Shift+F10` o la tecla de menú con una celda abierta), actúa sobre la fila y la columna de la celda donde está el cursor:

| Opciones | Qué hacen |
|---|---|
| **Insertar fila arriba**, **abajo**; **Insertar columna a la izquierda**, **a la derecha** | Abren una fila o una columna vacía, con la nueva celda lista para rellenar |
| **Mover fila hacia arriba**, **hacia abajo** | Intercambian la fila de lugar con la vecina, igual que `Alt+↑` y `Alt+↓` dentro de una celda |
| **Mover columna a la izquierda**, **a la derecha** | Intercambian la columna de lugar con la vecina en todas las filas; la alineación va con ella |
| **Ordenar filas por esta columna**, en orden ascendente o descendente | Escriben las filas en el orden de los valores de la columna |
| **Eliminar fila**, **Eliminar columna** | Eliminan la fila o la columna |
| **Alinear columna a la izquierda**, **Centrar columna**, **Alinear columna a la derecha** | Cambian la alineación; elegir la que ya tiene la columna la quita |
| **Editar la tabla como texto** | Muestra el Markdown de la tabla hasta que el cursor sale de ella |

- **Nada se reformatea.** Mover y ordenar llevan cada fila y cada celda tal como están escritas, con los espacios que alinean las columnas en el archivo. Cada operación es un paso de deshacer.
- **La celda abierta va junto** con la fila o la columna movida, para que pueda seguir moviendo o escribiendo. El encabezado no cambia de lugar ni entra en la ordenación.
- **Cómo compara la ordenación.** Los números van antes que los textos y cuentan por su valor: con coma o punto en los decimales, separador de miles, signo, moneda, porcentaje o unidad (`1,5`, `-3`, `R$ 1.200,00`, `40 %`, `1.5 GB`). Los textos siguen el orden alfabético del idioma de VS Code, y los números dentro de ellos cuentan como números (`item 2` antes que `item 10`). Las celdas vacías quedan al final en ambos sentidos, y las filas con el mismo valor conservan el orden en que estaban.
- **Lo que cuenta es lo que muestra la celda**, no las marcas: `**10**` es el número 10, y un enlace se ordena por su texto.
- **Una tabla ancha se desplaza hacia los lados.** Ninguna palabra se parte por la mitad para que la tabla quepa: las columnas se estrechan mientras haya espacios donde dividir la línea y, a partir de ahí, la tabla se desplaza lateralmente dentro de su propio marco, igual que en la página exportada. Aplica también a las tablas escritas en HTML. Con una celda abierta, lo que está escrito en ella (la dirección de un enlace, por ejemplo) se divide en cualquier punto y las columnas se quedan donde estaban.

### Front matter

El front matter es el bloque YAML entre dos líneas `---`, al principio del archivo:

```markdown
---
title: Guía de instalación
draft: false
tags: [guía, instalación]
description: >
  Un texto largo,
  en más de una línea.
author:
  name: Ana
aliases:
  - Instalación
  - Cómo instalar
---
```

El editor lo muestra como una tabla de propiedades, con el nombre a la izquierda y el valor a la derecha:

| En el archivo | En la tabla | Cómo se edita |
|---|---|---|
| `title: Guía de instalación` | El valor | Haga clic en el valor y escriba |
| `draft: true` o `false` | Una casilla de verificación | Haga clic en la casilla, o `Espacio` con el foco en ella |
| `tags: [guía, instalación]` | Una etiqueta por elemento | Haga clic y escriba los elementos separados por coma |
| `description: >` o `\|`, con el texto en las líneas siguientes | El texto | Haga clic y escriba; `Enter` inserta un salto de línea |
| `author:` con propiedades en las líneas siguientes | Las propiedades, con sangría bajo el nombre | Cada una como arriba |
| `aliases:` con un elemento por línea (`- elemento`) | Los elementos, con sangría bajo el nombre | Cada elemento como un valor |
| Referencias (`&a`, `*a`), tipos (`!!str`), `{a: 1}`, listas de grupos, listas entre corchetes en varias líneas | El YAML tal como está escrito | Un clic abre el front matter como texto en ese punto |

- Un clic en un nombre lo renombra. No se acepta un nombre vacío ni igual al de otra propiedad del mismo grupo: se restablece el nombre anterior.
- `Tab` y `Shift+Tab` pasan de un campo a otro; `Enter` y las flechas arriba y abajo recorren la columna; `Esc` descarta lo escrito y vuelve al texto. En un texto de varias líneas, `Enter` y las flechas pertenecen al texto. No se escribe nada en el documento mientras el campo está abierto: se guarda cuando el foco sale de él.
- El menú `⋯`, junto a la tabla (`Shift+F10` o la tecla de menú con el foco en un campo), inserta una propiedad debajo de la que tiene el foco y elimina la propiedad con todo lo que hay debajo de ella. En una lista con un elemento por línea, inserta y elimina elementos. **Editar el front matter como texto** muestra el YAML hasta que el cursor sale de él.
- **Insertar front matter** (menú `…` de la barra del editor y Paleta de comandos) crea el bloque en un documento que no lo tiene, con una primera propiedad cuyo nombre ya aparece seleccionado para cambiarlo. En un documento que ya tiene front matter, lleva el foco al primer campo.
- Flecha arriba en la línea inmediatamente debajo del front matter entra en el último campo. `Backspace` en esa línea selecciona el front matter; pulsarlo de nuevo lo borra.
- En el modo de lectura se muestra la tabla, sin edición.

El YAML no se reescribe: solo cambian los caracteres del campo modificado. Comentarios, comillas, orden y sangría permanecen tal como están en el archivo.

Qué más conviene saber:

- Lo que escriba en un valor se guarda sin comillas siempre que YAML lo lea de vuelta como el mismo texto, y entre comillas cuando son necesarias (`a: b`, un valor que empieza con `#` o `[`). Un valor que ya estaba entre comillas sigue entre comillas. Por ello `true`, `12` o `2024-01-01` escritos en un valor sin comillas pasan a ser, para quien lee el YAML, un booleano, un número y una fecha.
- Los comentarios (`# …`) se conservan, pero no aparecen en la tabla. Un front matter que solo contiene comentarios se muestra como texto para que nada quede oculto.
- Solo `true` y `false`, en minúsculas, con inicial mayúscula o en mayúsculas, se convierten en casilla de verificación. `yes`, `no`, `on` y `off` aparecen como texto.
- Un front matter con YAML no válido, o que no es una lista de nombres y valores (una lista o un valor suelto en la raíz, un nombre que es una lista o una referencia, más de un documento YAML), aparece como texto para poder corregirlo allí mismo.
- El front matter solo existe cuando la primera línea del archivo es exactamente `---` y otra línea `---` lo cierra. Mientras no exista la línea de cierre, todo lo que viene después de la primera se lee como YAML y se muestra como texto.
- Mientras se muestra la tabla, el cursor del texto queda debajo de ella. Para tocar el YAML directamente, use **Editar el front matter como texto** o el editor de texto.

### Alertas

Una cita cuya primera línea es únicamente una de estas marcas es una alerta, escrita como en GitHub:

```markdown
> [!NOTE]
> Información que conviene saber, incluso en una lectura rápida.

> [!WARNING]
> Algo que requiere atención inmediata.
```

El editor muestra un título en lugar de la marca y colorea el título y la barra de la cita con el color del tipo:

| Marca | Título | Color |
|---|---|---|
| `[!NOTE]` | Nota | Azul |
| `[!TIP]` | Sugerencia | Verde |
| `[!IMPORTANT]` | Importante | Morado |
| `[!WARNING]` | Advertencia | Amarillo |
| `[!CAUTION]` | Precaución | Rojo |

- La marca puede estar en mayúsculas o en minúsculas y debe estar sola en la primera línea de la cita. Con otra palabra entre los corchetes, o con más texto en esa línea, la cita es una cita normal.
- El título aparece en el idioma de VS Code; en el archivo queda la marca. Con el cursor en la primera línea, la marca se muestra tal como está escrita para poder cambiarla o borrarla.
- Los colores son los que el tema de VS Code asigna a los gráficos (`charts.blue`, `charts.green`, `charts.purple`, `charts.yellow` y `charts.red`), por lo que acompañan al tema claro, al oscuro y a los de alto contraste. No hay icono: el título y el color distinguen los tipos.
- Una alerta dentro de una lista o de otra cita se dibuja del mismo modo. La documentación de GitHub indica que allí las alertas no pueden estar dentro de otros elementos.
- Para escribir una alerta, escriba `/` al principio de una línea y elija el tipo (véase [Sugerencias al escribir](#sugerencias-al-escribir)), o cree una cita y escriba la marca en la primera línea. No hay comando en la Paleta de comandos.

### Notas al pie

```markdown
El plazo es de treinta días[^plazo], contados desde la entrega[^1].

[^1]: Días corridos.

[^plazo]: Conforme a la cláusula 4,
que trata de los plazos.

    Un segundo párrafo de la misma nota, con sangría de cuatro espacios.
```

- `[^etiqueta]` en el texto aparece como el número de la nota, en superíndice. La nota comienza con `[^etiqueta]:`, en cualquier lugar del documento. Mientras edita, aparece donde está escrita, con el número delante.
- **En el modo de lectura, las notas se reúnen al final del documento**, debajo de una línea, en el orden de sus números, cada una con todo su contenido (párrafos, listas, código), y no aparecen donde están escritas. Así es como las muestra una página web, y como salen en la [página exportada](#exportar-a-html), en el [PDF](#exportar-a-pdf) y al [copiar como texto con formato](#copiar-como-texto-con-formato). Al volver a editar, cada nota vuelve a estar donde fue escrita, que es donde se edita.
- La nota continúa en lo que sigue después de ella con sangría de cuatro espacios (o una tabulación), como en GitHub: otros párrafos, listas, bloques de código. Después de una línea en blanco, la primera línea sin esa sangría ya no pertenece a la nota. La etiqueta puede ir sola en la línea, con el texto en la línea siguiente con sangría. Dentro de una nota no se puede iniciar otra: allí, `[^otra]:` es texto.
- Los números siguen el orden en que el texto hace referencia a las notas por primera vez, como en GitHub, y no el orden en que están escritas ni la etiqueta: en el ejemplo, `[^plazo]` es la nota 1 y `[^1]` es la nota 2. Una referencia escrita antes que las demás renumera las siguientes.
- `Ctrl/Cmd+clic` en el número lleva a la nota. En el número delante de la nota, devuelve al primer punto del texto que hace referencia a ella. En el modo de lectura basta con hacer clic, y el clic lleva a la nota al final del documento. La línea de destino queda resaltada por un instante (o la celda, cuando ese punto está en una tabla; o la nota, al final del documento), y el cursor permanece donde estaba.
- **Ir a la nota al pie** (`F12`, o desde la Paleta de comandos) hace lo mismo con el teclado, y lleva consigo el cursor: con el cursor en una referencia, va al principio del texto de la nota; con el cursor en cualquier línea de la nota, vuelve a la referencia de la que vino o, si no vino de ninguna, al primer punto del texto que hace referencia a ella. Cuando no hay adónde ir (una referencia sin nota, una nota a la que nada hace referencia, el cursor fuera de una nota), un aviso en la parte superior del editor indica el motivo.
- Pasar el ratón sobre el número muestra el comienzo de la nota.
- Con el cursor junto al número, la referencia (o la etiqueta de la nota) se muestra tal como está escrita.
- Una nota a la que el texto no hace referencia mantiene la etiqueta tal como está escrita, sin número, y sigue donde está escrita también en el modo de lectura. Una referencia a una nota que no existe queda como texto.
- La etiqueta no lleva espacios ni corchetes, y mayúsculas y minúsculas son indistintas: `[^Plazo]` y `[^plazo]` son la misma nota. Cuando dos notas tienen la misma etiqueta, vale la primera; la segunda queda donde está escrita, también en el modo de lectura.
- La referencia en una celda de tabla también aparece como número y lleva a la nota. La nota puede estar dentro de una cita o de un elemento de lista, incluso de un elemento anidado, donde lleva cuatro espacios o más de sangría.
- `[^texto](dirección)` y `[^texto][ref]` siguen siendo enlaces, como siempre.
- Después de `[^`, una lista muestra las notas que tiene el documento y ofrece empezar una nueva; `/` al principio de una línea también ofrece **Nota al pie** (véase [Sugerencias al escribir](#sugerencias-al-escribir)).

### Diagramas

Un bloque de código marcado como `mermaid`, o como `plantuml` (o `puml`), se dibuja en su lugar:

````markdown
```plantuml
@startuml
Alice -> Bob: hola
@enduml
```
````

El comando **Insertar diagrama…** ofrece plantillas listas de ambos lenguajes (diagrama de flujo, secuencia, clases, estados, casos de uso, Gantt, mapa mental y otros). Cuando el código tiene un error, el lugar del dibujo muestra el mensaje del motor de diagramas; en PlantUML, con el número de línea.

Ambos motores van incluidos dentro de la extensión. PlantUML es el motor oficial compilado a JavaScript: no necesita Java, Graphviz ni servidor, y nada del diagrama sale de su equipo.

Con el puntero sobre un diagrama dibujado, aparecen dos botones en una esquina. Los mismos dos comandos están en el menú del botón derecho sobre el diagrama y, en la Paleta de comandos, aplican al diagrama en cuyo código está el cursor. Funcionan también en el modo de lectura, y no modifican el documento.

- **Ampliar diagrama** muestra el dibujo sobre todo el editor, primero al tamaño que cabe en la ventana. Los botones superiores, o las teclas `+` y `-`, acercan y alejan; `0` vuelve al tamaño que cabe; `Ctrl/Cmd` con la rueda del ratón, o el gesto de pinza, acerca y aleja en torno al puntero. Arrastrar el dibujo, la rueda del ratón o las flechas lo desplazan. `Tab` recorre los botones, y `Esc` o el botón **Cerrar** vuelve al editor.
- **Guardar diagrama como imagen…** pregunta dónde guardar y graba un PNG o, si el nombre termina en `.svg`, un SVG. El nombre sugerido es el del documento con el número del diagrama (`notas-diagrama-2.png`). La imagen es el diagrama dibujado en colores claros, con las fuentes presentes en todo sistema: el PNG tiene fondo blanco y el doble del tamaño del dibujo, para verse nítido en una presentación o un documento; el SVG puede abrirse y ampliarse sin pérdida en cualquier programa que lea SVG.

### Fórmulas

Las fórmulas se escriben en LaTeX, entre signos de dólar, y las dibuja KaTeX:

````markdown
El área del círculo es $\pi r^2$, y $$e^{i\pi} + 1 = 0$$ queda en una línea propia.

$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$

```math
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
```
````

- `$…$` se dibuja dentro del texto. `$$…$$` escrito dentro del texto se dibuja en una línea propia, centrada.
- En líneas propias, la fórmula comienza en la línea que abre con `$$` y llega hasta la línea que cierra con `$$`; puede caber en una sola línea (`$$E = mc^2$$`). Un bloque de código marcado como `math` se dibuja de la misma manera.
- Con el cursor en una fórmula del texto, se muestra tal como está escrita, con el dibujo justo después. Un clic en una fórmula de líneas propias abre su texto, con el dibujo justo debajo, actualizado mientras escribe. En el modo de lectura las fórmulas permanecen siempre dibujadas.
- Los importes de dinero no se convierten en fórmulas: en `cuesta $5, y no $10` no cambia nada. Las reglas de los signos de dólar son las de la vista previa de Markdown de VS Code: el de apertura no va justo después de una letra, un número, `\` ni otro signo de dólar; el de cierre no va justo antes de una letra ni de un número; y `\$` es siempre un signo de dólar común.
- También en las celdas de tabla y dentro de listas, citas y alertas.
- Una fórmula que KaTeX no consigue leer aparece tal como fue escrita, en el color de error del tema, con su mensaje al pasar el ratón por encima. Un comando que no conoce aparece en ese color, y el resto de la fórmula se dibuja.
- **Insertar fórmula** (en el menú `…` de la barra del editor y en la Paleta de comandos) escribe las dos líneas de `$$` debajo de la línea del cursor y deja el cursor entre ellas. `/` al principio de una línea también ofrece **Fórmula**, y `$` escrito con un fragmento seleccionado envuelve la selección. Con `markdown.math.enabled` desactivada, el comando no se ofrece: ni en el menú `…`, ni en el menú del botón derecho, ni en la Paleta, ni en la lista de `/`.

La extensión sigue las dos opciones de configuración que tiene VS Code para fórmulas: `markdown.math.enabled` (desactivada, los signos de dólar son texto y un bloque `math` es un bloque de código como los demás) y `markdown.math.macros`, las macros válidas en todas las fórmulas:

```json
"markdown.math.macros": { "\\RR": "\\mathbb{R}" }
```

KaTeX va incluido dentro de la extensión, con su hoja de estilos y sus fuentes, y solo se carga cuando el documento contiene una fórmula. No se descarga nada de internet.

### Enlaces entre documentos

Los enlaces son Markdown estándar, con la ruta a partir del documento en el que se encuentran:

```markdown
Vea la [instalación](guia/instalacion.md#requisitos), la [sección de abajo](#detalles)
y la [línea 12 del script](scripts/build.sh#L12).
```

- Un enlace a otro archivo Markdown abre ese archivo en el editor visual. Con `#seccion`, el editor ya muestra la sección; si no existe, un aviso indica cuál no se encontró.
- `#seccion` por sí solo lleva a la sección del propio documento.
- La sección es el encabezado en minúsculas, con guiones en lugar de espacios y sin puntuación, como en GitHub: `## Cómo usar` es `#cómo-usar`. Los encabezados repetidos reciben `-1`, `-2`…
- Un enlace a otro tipo de archivo se abre en el editor de VS Code; `#L12` abre en la línea 12.
- Los enlaces por referencia (`[texto][ref]`, `[texto][]` y `[ref]`, con `[ref]: dirección` en otro punto del documento) se muestran y se abren como los demás. Lo mismo aplica a las imágenes por referencia. La definición se lee como indica Markdown: comienza un párrafo (viene después de una línea en blanco, un encabezado u otra definición) y tiene solo la dirección y, si existe, un título entre comillas. Una línea como `[Nota]: esto es importante` es texto, y `[Nota]` no se convierte en enlace.

**Insertar enlace a un documento…** (en el menú `…` de la barra del editor y en la Paleta de comandos) lista los documentos Markdown del proyecto y, después, las secciones del documento elegido. El texto seleccionado pasa a ser el texto del enlace; sin selección, el enlace muestra el título del documento o de la sección. El documento debe estar guardado, porque la ruta se escribe a partir de él.

En el modo de edición un enlace se abre con `Ctrl/Cmd+clic`; en el modo de lectura basta hacer clic.

### Sugerencias al escribir

Mientras escribe, el editor ofrece lo que corresponde en ese punto en una lista debajo del cursor, igual que hace el editor de texto de VS Code. `↑` y `↓` recorren la lista, `Tab` o `Enter` eligen y `Esc` cierra. Seguir escribiendo filtra la lista a lo que coincide con lo escrito.

**En la dirección de un enlace o de una imagen**, después de `](`:

```markdown
Vea la [instalación](gu
```

- La lista muestra lo que hay en la carpeta del documento: primero las carpetas, después los documentos Markdown (en una imagen, las imágenes) y por último los demás archivos.
- Elegir una carpeta escribe su nombre con `/` y muestra lo que hay dentro. `../` sube una carpeta, y una dirección que empieza con `/` parte de la carpeta del proyecto.
- Después de `#`, la lista muestra las secciones del archivo escrito antes de él, cada una con su título al lado. `#` por sí solo muestra las secciones del propio documento.
- El nombre se escribe como lo requiere la dirección, del mismo modo que en las sugerencias del editor de texto: el espacio pasa a `%20`, y paréntesis, `#`, `?` y `%` también se codifican; los acentos quedan tal cual. En una dirección entre `<` y `>` (`[guía](<mi guía.md>)`), los espacios y paréntesis quedan tal como están.
- Lo mismo aplica a la dirección de una definición de enlace (`[ref]: `).
- Los nombres que empiezan por punto y la carpeta `node_modules` no aparecen, y de cada carpeta se muestran hasta 500 entradas. En una dirección web no se sugiere nada.

**Después de `[^`**, la lista muestra las notas al pie del documento, cada una con el comienzo de su texto, y al final una nueva nota al pie: con la etiqueta que escribió, si ninguna nota la tiene, o con el primer número libre. Elegir una nota escribe la referencia. Elegir la nueva nota al pie escribe la referencia y empieza la nota al final del documento (`[^2]: `), con el cursor en ella para que escriba el texto.

**Después de `][`**, en un enlace o una imagen por referencia (`[texto][` y `![texto][`), la lista muestra las etiquetas a las que el documento asigna una dirección (`[etiqueta]: dirección`), cada una con la dirección al lado. Mayúsculas y minúsculas no importan, y las etiquetas que empiezan con lo escrito aparecen antes que las que solo lo contienen. Elegir escribe la etiqueta y cierra el corchete.

**Después de la marca que abre un bloque de código** (` ``` ` o `~~~`), la lista muestra los lenguajes que empiezan con lo que escribió: delante, los que el editor dibuja (`mermaid`, `plantuml` y, con las fórmulas activadas, `math`); después, los lenguajes que resalta, en orden alfabético.

- La lista aparece tras la primera letra, y desaparece cuando lo escrito ya es un nombre conocido (`js`, `py`, `python`), para que `Enter` salte de línea. `Ctrl+Espacio` la solicita en cualquier caso, también justo después de la marca de apertura, donde muestra todo.
- El nombre sugerido es el más habitual para el lenguaje (`cpp` para C++, `csharp` para C#), salvo que esté escribiendo otro: `ba` sugiere `bash`, y `she`, `shell`.
- Además de los nombres de los lenguajes, el editor entiende los nombres cortos más comunes (`py`, `rs`, `kt`, `md`, `golang`, `docker`, `ps1`, `patch` y otros) y aplica al bloque los colores del lenguaje. Un bloque marcado como `text` o `plaintext` queda sin colores.

**Después de `/` al principio de una línea**, la lista muestra lo que puede insertarse allí, con el Markdown que escribe cada entrada:

| Entrada | Qué hace |
|---|---|
| **Encabezado 1**, **Encabezado 2**, **Encabezado 3** | Convierte la línea en un encabezado |
| **Lista con viñetas**, **Lista numerada**, **Lista de tareas** | Comienza la lista |
| **Cita** | Comienza la cita |
| **Bloque de código** | Escribe las dos marcas de bloque y deja el cursor después de la primera, donde va el lenguaje |
| **Tabla** | Inserta una tabla, con la primera celda abierta |
| **Diagrama…** | Muestra las plantillas de diagrama e inserta la elegida |
| **Fórmula** | Escribe las dos líneas de `$$` y deja el cursor entre ellas (solo con `markdown.math.enabled` activada) |
| **Alerta: Nota**, **Sugerencia**, **Importante**, **Advertencia**, **Precaución** | Escribe la marca de la alerta y deja el cursor en la línea del texto |
| **Nota al pie** | Escribe la referencia, con el primer número libre, y comienza la nota al final del documento |
| **Enlace a un documento…** | Muestra los documentos del proyecto y las secciones del elegido, y escribe el enlace |
| **Línea horizontal** | Escribe la línea y deja el cursor debajo de ella |
| **Tabla de contenido** | Escribe la [tabla de contenido](#tabla-de-contenido) de los encabezados que vienen después del cursor |
| **Front matter** | Crea el front matter al principio del documento, o va al que ya existe |

- Escriba después de la barra para buscar una entrada: `/tab`, `/alerta`, `/h2`. Sirve el comienzo de cualquier palabra del nombre, en el idioma de VS Code o en inglés, con o sin tilde. La fórmula también responde a `/math` y `/latex`.
- Al elegir, la barra y lo escrito después de ella se borran del texto. `Esc` cierra la lista y deja la barra donde está.
- La lista aparece cuando la barra es lo primero de la línea y el cursor está al final de ella. Antes de la barra solo puede haber sangría y las marcas de la cita o del elemento de lista en que se encuentra la línea (`> /`, `- /`, `1. /`). En cualquier otro punto, `/` es solo una barra.
- En una cita y en un elemento de lista, la lista muestra lo que cabe allí, y lo que elija se escribe después de las marcas, dentro de la cita o del elemento:
  - En una cita (`> /`), todo excepto la tabla de contenido y el front matter. Las demás líneas de lo insertado llevan la marca de cita. Una alerta solo se ofrece en la primera línea de la cita, que es donde su marca es válida.
  - Después del marcador de un elemento (`- /`, `1. /`), lo que puede empezar en esa línea: cita, bloque de código, alerta, nota al pie y enlace a un documento.
  - Después de la casilla de una tarea (`- [ ] /`), lo que va en el texto: nota al pie y enlace a un documento.
- Tabla, diagrama y fórmula se dibujan en el lugar de sus líneas, y por eso necesitan líneas propias. Para tener uno de ellos dentro de un elemento de lista, pida la lista en una línea del elemento con la sangría de su texto: después de `Enter` al final del elemento, `Backspace` reemplaza el nuevo marcador por esa sangría. El bloque se escribe allí, con la misma sangría en todas las líneas.
- `ayvumd.slashCommands` desactiva esta lista.

`Ctrl+Espacio` solicita la lista cuando no está abierta (en macOS, también `Alt+Esc`). En una línea vacía, muestra lo que puede insertarse, sin la barra, y lo que escriba a continuación filtra la lista. Esto funciona incluso con `ayvumd.slashCommands` desactivada.

No se sugiere nada dentro de código, HTML y front matter, en las celdas de una tabla, en el modo de lectura ni en un documento de solo lectura. La lista sigue tres opciones de configuración de VS Code: `editor.suggestOnTriggerCharacters` (desactivada, la lista solo aparece con `Ctrl+Espacio`), `editor.acceptSuggestionOnEnter` (en `off`, solo `Tab` elige, y `Enter` salta de línea) y `markdown.suggest.paths.enabled` (desactivada, no se sugieren archivos ni secciones).

### Arrastrar y soltar

Suelte sobre el texto, en el punto donde debe entrar el resultado:

| Qué se arrastra | Qué entra en el documento |
|---|---|
| Imagen del proyecto | La imagen, al ancho del documento: `![nombre](ruta)` |
| Video del proyecto | Un reproductor, en una línea propia: `<video src="ruta" controls title="nombre"></video>` |
| Otro documento Markdown | Un enlace con el título del documento: `[Título](ruta)` |
| Otro archivo o una carpeta | Un enlace con el nombre: `[nombre.ext](ruta)` |
| Enlace de una página web | Un enlace con el texto que mostraba la página: `[Título](https://…)` |
| Dirección web sin título | La dirección como enlace: `<https://…>` |
| Dirección de una imagen en la web | La imagen: `![nombre](https://…)`, que solo se muestra con las imágenes de internet activadas |

- **Desde el Explorador de VS Code, mantenga pulsada `Shift` al soltar.** Sin `Shift`, VS Code abre el archivo arrastrado, como hace siempre.
- Cuando la dirección web apunta a una sección de la página, esta aparece en el texto del enlace: `[Título (#seccion)](https://…#seccion)`.
- El título de un enlace web es el que el navegador incluye al arrastrar. La extensión no accede a la página: arrastrada desde la barra de direcciones, una URL llega sin título y entra como dirección.
- No se copia nada al proyecto. Un archivo externo a él (del Finder, del Explorador de archivos) no se acepta, y un aviso explica cómo proceder: copie el archivo al proyecto y arrástrelo desde el Explorador.
- En el modo de lectura y en documentos de solo lectura, no se suelta nada.

### Pegar

Lo que hay en el portapapeles decide qué hace el pegado:

| Qué se copió | Qué entra en el documento |
|---|---|
| Una imagen: captura de pantalla, imagen copiada de un programa, archivo de imagen copiado en el gestor de archivos | El archivo se guarda y la imagen entra: `![image](image.png)` |
| Un archivo de video | El archivo se guarda y entra un reproductor, en una línea propia |
| Un archivo de audio | El archivo se guarda y entra un enlace: `[voz.mp3](voz.mp3)` |
| Una dirección web, con un fragmento seleccionado | El fragmento se convierte en enlace: `[fragmento](https://…)` |
| Una dirección web, sin selección | La dirección, como texto |
| Texto con formato, de una página web, de un procesador de textos o de una hoja de cálculo | Markdown: encabezados, negrita, cursiva, tachado, código, enlaces, listas, citas y tablas |
| Cualquier otra cosa | El texto, como siempre |

La ubicación y el nombre del archivo guardado siguen la configuración del editor de Markdown propio de VS Code, para que pegar aquí deje el archivo donde lo dejaría pegar en el editor de texto:

- Sin configuración, el archivo queda junto al documento, con el nombre que tenía (`image.png` para una captura de pantalla). Si ya existe un archivo con ese nombre, el nuevo recibe un número: `image-1.png`.
- `markdown.copyFiles.destination` elige la carpeta según un patrón de nombre del documento. Por ejemplo, una carpeta de imágenes por documento:

  ```json
  "markdown.copyFiles.destination": {
    "**/*.md": "imagenes/${documentBaseName}/"
  }
  ```

- `markdown.copyFiles.overwriteBehavior` en `overwrite` sustituye el archivo con el mismo nombre en lugar de numerar el nuevo.
- `markdown.editor.filePaste.enabled` en `never` desactiva el pegado de archivos, y `markdown.editor.filePaste.copyIntoWorkspace` en `never` impide que se copien al proyecto.
- `markdown.editor.pasteUrlAsFormattedLink.enabled` decide cuándo una dirección se convierte en enlace: solo sobre una selección (el valor predeterminado), siempre que sea posible, siempre o nunca.

Qué más conviene saber:

- Solo se guardan imágenes, videos y audio, hasta 20 archivos y 64 MB por pegado, y siempre con extensión de imagen, video o audio: un archivo que dice ser imagen y se llama `build.sh` se guarda como `build.sh.png`. El resto del pegado se rechaza con un aviso.
- El documento debe estar guardado: sin eso no hay carpeta junto a él.
- Dentro de un bloque de código, de HTML, de un enlace, de una referencia a una nota al pie o del front matter, lo que se pega entra como texto. Lo mismo aplica al texto copiado desde un editor de VS Code, que es código.
- **Pegar como texto sin formato** (Paleta de comandos y menú `…` de la barra del editor) pega solo el texto. Para no convertir nunca texto con formato, desactive `ayvumd.pasteAsMarkdown`.
- Deshacer el pegado retira del documento lo escrito, pero el archivo guardado sigue en la carpeta.
- En el modo de lectura y en documentos de solo lectura, no se pega nada.

### Copiar como texto con formato

**Copiar como texto con formato**, en la Paleta de comandos, en el menú `…` de la barra del editor y en el menú del botón derecho, pone en el portapapeles lo que está seleccionado o, sin nada seleccionado, el documento completo, sin el front matter. Al pegarlo en un correo electrónico, un editor de documentos o una conversación, el texto llega con los encabezados, las listas, las tablas, la negrita y los enlaces, en lugar de las marcas de Markdown. Funciona también en el modo de lectura.

- **Qué incluye.** Encabezados, párrafos, énfasis, código, listas (las de tareas con ☐ y ☑), citas, alertas con su título, tablas con la alineación, líneas horizontales, bloques de código, notas al pie con su número reunidas al final bajo una línea y en el orden de su numeración, y el HTML de la [lista](#html), con las tablas y listas escritas en HTML. Un enlace por referencia (`[texto][etiqueta]`) lleva la dirección definida en el documento, incluso si la definición queda fuera de la selección.
- **Lo que solo tiene sentido en el proyecto pasa a texto.** Un enlace a otro archivo o a una sección del documento queda solo con su texto, y una imagen del proyecto, con su descripción (o el nombre del archivo). Enlaces e imágenes de la web (`http`, `https` y `mailto`) siguen siendo enlaces e imágenes.
- **Nada se dibuja.** Una fórmula va tal como está escrita (`$x^2$`), un diagrama como su código y un video como el HTML que lo escribe.
- **Como texto sin formato** va el propio Markdown, que es lo que recibe un programa sin formato. Al pegarlo de vuelta en este editor, la copia es ese Markdown, y no el texto con formato leído de nuevo.
- **Varias selecciones** se copian una tras otra, en el orden del documento.
- **Sin atajo de fábrica.** `Ctrl/Cmd+C` sigue copiando el Markdown de la selección. Para asignar una tecla a este comando, use los **Métodos abreviados de teclado** de VS Code (`ayvumd.copyAsFormattedText`).
- **Desde el menú `…` o la Paleta**, la copia se realiza cuando el editor recupera el foco, un instante después; el comando le devuelve el foco. Si el portapapeles no acepta la copia, aparece un aviso en la parte superior del editor.

### Exportar a HTML

**Exportar a HTML…**, en la Paleta de comandos y en el menú `…` de la barra del editor, guarda el documento como una sola página que cualquier navegador abre de forma autónoma: el texto con formato, la hoja de estilos, las imágenes del proyecto, los diagramas y las fórmulas van dentro del archivo. El comando pregunta dónde guardar (de forma predeterminada, junto al documento, con el mismo nombre y extensión `.html`) y, tras guardar, ofrece abrir la página en el navegador. El documento no cambia, y el comando funciona también en el modo de lectura.

- **Qué contiene la página.** Lo que incluye [copiar como texto con formato](#copiar-como-texto-con-formato) más lo que solo una página web puede tener: encabezados con ancla, enlaces a las secciones del documento y a archivos junto a él, tareas como casillas marcadas, alertas con el color del tipo, notas al pie reunidas al final de la página con enlace de ida y vuelta, secciones plegables (`<details>`) y videos con reproductor.
- **Imágenes.** Cada imagen del proyecto se incrusta en la página, hasta 8 MB cada una y 48 MB en total. Por encima de eso queda la ruta escrita en el documento, válida mientras la página esté junto a él. Las imágenes de la web conservan su dirección: el navegador las obtiene al abrir la página.
- **Diagramas y fórmulas.** Cada diagrama se dibuja en colores claros y se incluye como imagen (SVG), con las etiquetas como texto del propio dibujo. Cada fórmula se incluye dibujada igual que en el editor, y la página lleva consigo la hoja de estilos y las fuentes de KaTeX incrustadas (alrededor de 0,4 MB adicionales, solo cuando hay alguna fórmula dibujada). Lo que no se pudo dibujar (un diagrama o una fórmula con error) va como código.
- **Código.** Un bloque de código que indica el lenguaje (` ```js `, ` ```python `) va con sus colores: palabras clave, cadenas, números, comentarios, tipos, funciones y propiedades, en las mismas categorías que colorea el editor y con los mismos nombres de lenguaje que acepta (`py`, `jsonc`, `sh`). Los colores pertenecen a la página, una paleta para el modo claro y otra para el oscuro, no a los del tema de VS Code. Un bloque sin lenguaje, o de un lenguaje desconocido, va sin colores. También quedan sin colores un bloque con más de 100 mil caracteres y lo que supere 1 millón de caracteres de código en la misma página.
- **Título e idioma.** El nombre de la página es el `title` del front matter; sin él, el primer encabezado de nivel 1, luego el primer encabezado y luego el nombre del archivo. Con `lang` (o `language`) en el front matter, la página declara su idioma. El front matter no aparece en la página.
- **Claro, oscuro y papel.** La página sigue el tema del sistema de quien la lee. Al imprimirla desde el navegador, sale en negro sobre blanco (el código mantiene los colores del modo claro), divide las líneas de código que no caben en la hoja y evita partir por la mitad una tabla, un bloque de código o un diagrama. Para obtener un PDF sin pasar por el navegador, use [**Exportar a PDF…**](#exportar-a-pdf).
- **Nada se ejecuta en la página.** No tiene ningún script e indica al navegador, mediante una política de seguridad de contenido, que no admite ninguno. El HTML del documento que no figura en la [lista](#html) va como texto, y solo se convierten en enlace las direcciones web, de correo electrónico y las rutas del proyecto.
- **Los enlaces a otros documentos** quedan tal como están escritos (`guia/instalar.md`): llevan al archivo Markdown, no a una página exportada de él.

### Exportar a PDF

**Exportar a PDF…**, en la Paleta de comandos y en el menú `…` de la barra del editor, genera el PDF del documento. El comando pregunta dónde guardar (de forma predeterminada, junto al documento, con el mismo nombre y extensión `.pdf`), muestra un aviso de progreso que puede cancelarse y, al terminar, ofrece abrir el PDF. El documento no cambia, y el comando funciona también en el modo de lectura.

Quien genera el PDF es un navegador ya instalado en el equipo: VS Code no imprime, y la extensión no instala nada. Busca, en este orden, **Google Chrome**, **Microsoft Edge**, **Chromium** y **Brave** en las ubicaciones donde suelen instalarse, y usa el primero que encuentra.

- **Cómo se usa el navegador.** Se ejecuta sin ventana, solo durante la exportación (uno o dos segundos en un documento habitual), con un perfil propio y vacío: no usa su perfil, sus marcadores, sus contraseñas ni sus extensiones, y no aparece en el Dock ni en la barra de tareas. La página, el perfil y el PDF quedan en una carpeta temporal creada para ello, que se elimina al terminar, haya tenido éxito o no; el PDF generado se copia desde allí al lugar que usted eligió.
- **Sin navegador.** Si no se encuentra ninguno de los cuatro, el comando avisa y ofrece **Exportar a HTML** (la página puede imprimirse a PDF desde cualquier navegador) o abrir la configuración. `ayvumd.pdfBrowserPath` señala otro navegador basado en Chromium, o uno de los cuatro instalado en otra ruta; en macOS puede ser la ruta de la aplicación (`…/Vivaldi.app`). Esta configuración solo se lee de su configuración de usuario, nunca de la de un área de trabajo.
- **Qué contiene el PDF.** Lo mismo que la página exportada, con la apariencia del tema claro: enlaces y alertas en color, código con los colores del lenguaje y fondo, diagramas y fórmulas dibujados. El título del PDF es el de la página (el `title` del front matter, el primer encabezado o el nombre del archivo).
- **Papel.** A4 de forma predeterminada; `ayvumd.pdfPaperSize` cambia a Carta (`Letter`). Los márgenes son fijos, y el pie de cada página muestra su número y el total (`2 / 5`). Una línea de código larga se divide, una tabla ocupa como máximo el ancho de la hoja, y una tabla, un bloque de código o un diagrama solo se parte entre páginas si no cabe en una sola.
- **Qué cambia respecto a la página.** Un PDF no queda junto a los archivos del documento. Por eso un enlace a otro archivo del proyecto queda solo con su texto (los enlaces web, de correo y a secciones del propio documento siguen funcionando), las secciones plegables van todas abiertas y un video se convierte en un enlace a él (si es de la web) o en su ruta (si es del proyecto).
- **Imágenes.** Las del proyecto se incrustan en el PDF, con los mismos límites que la página (8 MB cada una, 48 MB en total); la que supere el límite o no se encuentre aparece mediante su texto alternativo. Las de la web solo se obtienen si `ayvumd.allowRemoteImages` está activada, en un área de trabajo de confianza, y solo por `https`, igual que en el editor; sin eso, aparecen mediante su texto alternativo y el navegador se ejecuta sin acceso a la red.
- **Si algo falla.** Un navegador que no genera el PDF en 90 segundos se detiene. En ese caso, o si termina sin generar el PDF, un mensaje avisa y ofrece **Exportar a HTML**; el motivo queda registrado en el panel **Salida**, en **AyvuMD**.

### Ir al encabezado

**Ir al encabezado…** (`Ctrl/Cmd+Shift+O`, el atajo que en el editor de texto lista los símbolos del archivo) muestra los encabezados del documento, con sangría según el nivel y con el número de línea. El elegido pasa a la parte superior del editor, con el cursor al final de él. Funciona también en el modo de lectura.

### Estructura del documento en la barra lateral

Mientras hay un editor visual abierto, el Explorador de VS Code añade la vista **Estructura del documento**, que empieza contraída al final de la barra lateral. Hace por el editor visual lo que el **Esquema** de VS Code hace por el editor de texto, y que este último no puede hacer por un editor de este tipo.

- **Qué muestra.** Los encabezados del documento que está en el editor visual activo, en forma de árbol: cada encabezado queda bajo el encabezado superior inmediatamente anterior. Pasar el ratón sobre un encabezado muestra su línea. El botón de la cabecera de la vista contrae todos los niveles.
- **Clic.** Un clic en un encabezado lleva el editor hasta él: el encabezado pasa arriba del todo, con el cursor al final de él, como en **Ir al encabezado…**. El foco permanece en la vista, para seguir navegando con las flechas.
- **Sigue al editor.** Al desplazar el editor, la vista selecciona el encabezado de la sección que está arriba. Al escribir, el árbol se actualiza un instante después de que deje de escribir.
- **Cómo abrirla.** **Mostrar la estructura del documento**, en la Paleta de comandos, en el menú `…` de la barra del editor y en el menú del botón derecho, abre la vista y la deja visible. Como cualquier vista de VS Code, puede arrastrarse a otro lugar: la barra lateral secundaria o el panel inferior.
- **Sin editor visual al frente** (un editor de texto o un terminal con foco en lugar del editor), la vista explica para qué sirve y no lista nada. Al cerrarse el último editor visual, desaparece del Explorador.
- **Documentos grandes.** La vista lista hasta 5.000 encabezados y avisa cuando hay más. En un documento de más de 2 MB no lista nada e indica por qué.

### Plegar secciones por los encabezados

Con el ratón sobre el editor, cada encabezado que tiene contenido debajo muestra un triángulo en el margen izquierdo. Un clic en el triángulo pliega la sección: el encabezado queda seguido de `…`, y lo que hay debajo desaparece de la pantalla. Otro clic en el triángulo, o un clic en `…`, vuelve a mostrarlo todo. El triángulo de un encabezado plegado permanece visible incluso con el ratón lejos.

- **Qué se pliega.** Todo hasta el siguiente encabezado del mismo nivel o superior, incluidos los encabezados menores que haya por medio. Las líneas en blanco del final de la sección quedan visibles. Un encabezado dentro de una cita, de un elemento de lista o de una sección plegable (`<details>`) pliega solo lo que está allí dentro. Un encabezado subrayado (`===`, `---`) funciona igual que los demás.
- **Con el teclado.** `Ctrl+Shift+[` pliega la sección en la que está el cursor y, si se pulsa de nuevo, la sección que la envuelve; `Ctrl+Shift+]` despliega el encabezado en el que está el cursor (en macOS, `⌥⌘[` y `⌥⌘]`). Son las mismas teclas que las de las secciones plegables: con el cursor dentro de una de ellas, esa se cierra primero.
- **Todos a la vez.** **Plegar todos los encabezados** (`Ctrl/Cmd+K Ctrl/Cmd+0`) y **Desplegar todos los encabezados** (`Ctrl/Cmd+K Ctrl/Cmd+J`), con los atajos que tiene el editor de texto para ello, están también en la Paleta de comandos, en el menú `…` de la barra del editor y en el menú del botón derecho. Con todo plegado quedan visibles lo que precede al primer encabezado y los encabezados que no están dentro de otro. Los de dentro siguen plegados cuando se despliega el de fuera.
- **El archivo no cambia.** Plegar es un estado de esa pestaña del editor, como abrir y cerrar una sección: no se escribe nada en el documento. El estado se mantiene al cambiar de pestaña y volver, y se pierde al cerrar la pestaña. Dos editores del mismo archivo pliegan cada uno por su cuenta.
- **Nada cambia a escondidas.** El cursor salta por encima de lo que está plegado. `Backspace` justo después de una sección plegada, o `Delete` al final de su encabezado, abre la sección en lugar de borrar lo que no se ve. Lo que se escribe al final de un encabezado plegado entra en el encabezado, y la sección sigue plegada; `Enter` allí abre la sección y salta de línea. Una selección que atraviesa una sección plegada incluye el texto oculto: copiar, cortar y borrar también aplican a él.
- **Qué abre una sección plegada.** Todo lo que lleva el cursor a su interior o pide mostrar un punto de ella: un enlace a un encabezado situado allí, **Ir al encabezado…**, la búsqueda. Y cualquier cambio realizado allí por otro programa o por el editor de texto contiguo.
- Funciona también en el modo de lectura y en documentos de solo lectura.

### Recuento de palabras

Con un editor visual enfocado, la barra de estado de VS Code muestra, a la derecha, **Palabras: 1.234 · 6 min de lectura**. Con texto seleccionado, muestra cuántas palabras abarca la selección: **Palabras: 12 de 1.234**. El número sigue lo que escribe, con un breve retardo, y el elemento desaparece cuando otro editor pasa a tener el foco. Funciona también en el modo de lectura.

- **Qué cuenta.** El texto que se lee. No se cuentan el front matter, los bloques de código, las fórmulas en líneas propias, los comentarios ni las etiquetas HTML, las líneas que definen enlaces por referencia, las imágenes, las direcciones de los enlaces, las etiquetas de las notas al pie, las marcas de las alertas ni las marcas de Markdown. Una dirección escrita suelta en el texto cuenta como una palabra, y una palabra con guion o apóstrofo (`guarda-chuva`) también. En chino y japonés, cada carácter cuenta como una palabra.
- **El tiempo de lectura** es el número de palabras a razón de 200 por minuto, redondeado, con un minuto como mínimo.
- **Con varias selecciones**, se suman las palabras de todas. Una palabra alcanzada por la mitad cuenta.
- Los números se escriben según el idioma de VS Code (`1.234` en español o portugués, `1,234` en inglés). Para quitar el elemento de la barra, haga clic derecho en ella y desmarque **AyvuMD: Recuento de palabras**.

### Desplazamiento sincronizado con el editor de texto

Con el editor visual y el editor de texto del mismo archivo visibles lado a lado, desplazar uno lleva al otro al mismo punto del documento, igual que hace VS Code entre el editor de texto y la vista previa de Markdown. Para poner ambos lado a lado, divida el editor (**Dividir editor a la derecha**) y, en una de las mitades, cambie de editor con **Abrir en el editor de texto**.

- **Del editor de texto al visual.** El editor visual pasa a empezar en la línea en la que empieza el editor de texto. En un párrafo largo, que en ambos ocupa varias líneas de pantalla, el visual empieza en la línea de pantalla que contiene el mismo fragmento del párrafo.
- **Del editor visual al de texto.** El editor de texto pasa a empezar en la línea en la que empieza el visual: la misma línea arriba en ambos, en ambos sentidos, y nada se reajusta cuando pasa a desplazar el otro lado. VS Code, cuando se le pide una línea «arriba», la deja unas líneas por debajo del borde superior (el espacio de los encabezados fijos, `editor.stickyScroll`, o el de `editor.cursorSurroundingLines`), y no acepta la petición de otro modo. La extensión pide entonces un punto esas líneas más abajo, comprueba dónde quedó el editor y corrige la petición, hasta cuatro veces, en unas décimas de segundo. En un párrafo largo que ocupa varias líneas de pantalla, el editor de texto empieza en la línea de pantalla que tiene el mismo fragmento, con un error de hasta una línea de pantalla. Con los encabezados fijos activados, VS Code los dibuja encima de las primeras líneas del editor, igual que hace cuando usted desplaza.
- **Tablas, diagramas y secciones plegadas** ocupan en el editor visual otra altura que sus líneas en el texto: dentro de ellos, el punto se calcula de forma proporcional.
- **Solo el desplazamiento mueve al otro editor.** Escribir sin que la pantalla se desplace, cambiar el tamaño de la ventana o un dibujo que termina de cargar dejan al otro donde está.
- **Al abrir, o al volver a una pestaña**, el editor visual empieza donde está el editor de texto del mismo archivo que esté visible o, sin él, donde está otro editor visual del mismo archivo; sin ninguno de los dos, vuelve al punto donde estaba.
- **Cada sentido tiene su configuración**, las mismas de la vista previa de Markdown de VS Code: `markdown.preview.scrollPreviewWithEditor` (el visual sigue al de texto) y `markdown.preview.scrollEditorWithPreview` (el de texto sigue al visual). Ambas vienen activadas.
- **Dos editores visuales del mismo archivo**, lado a lado, también se siguen entre sí mediante la configuración `markdown.preview.scrollPreviewWithEditor`.
- El cursor y el foco permanecen donde están: solo se sincroniza el desplazamiento.

### Tabla de contenido

**Insertar o actualizar la tabla de contenido**, en la Paleta de comandos y en el menú `…` de la barra del editor, escribe la lista de los encabezados del documento, cada uno con un enlace a su sección:

```markdown
<!-- toc -->

- [Instalación](#instalación)
  - [En Linux](#en-linux)
- [Uso](#uso)

<!-- /toc -->
```

- **Dónde se inserta.** En un documento sin tabla de contenido, se escribe debajo de la línea del cursor. Entran los encabezados que vienen después de ella: el título del documento, que queda arriba, no entra.
- **Sigue a los encabezados.** Cuando cambia, añade o borra un encabezado, la tabla de contenido se vuelve a escribir sola, poco menos de un segundo después de la última tecla, sin avisos y como un paso propio del historial de deshacer. Una tabla de contenido en la que está el cursor (o a la que toca la selección) no se reescribe mientras tanto: queda para el próximo cambio hecho fuera de ella. `ayvumd.updateTableOfContents` desactiva este seguimiento.
- **Actualizar mediante el comando.** Ejecute el mismo comando de nuevo con el cursor en cualquier punto: la lista se reescribe y un aviso en la parte superior del editor indica si cambió o si ya estaba actualizada. Deshacer recupera la lista anterior de una sola vez.
- **Las dos marcas** son comentarios que ninguna herramienta de Markdown muestra; en el editor aparecen tal como están escritas. Por ellas se reconoce la tabla de contenido. Todo lo que hay entre ambas se sustituye en cada actualización: no escriba ahí dentro.
- **Los niveles.** Cada encabezado queda con sangría bajo el último encabezado de nivel superior anterior a él, de un paso en un paso, aunque el documento salte niveles. Un encabezado sin texto no entra.
- **Más de una tabla de contenido.** La entrada **Tabla de contenido** de la lista de `/` escribe una tabla de contenido donde está el cursor, incluso si el documento ya tiene otra. Cada una lista los encabezados que vienen después de ella, y el comando las actualiza todas.
- **Marcas de otras herramientas.** `<!-- TOC -->` y `<!-- /TOC -->`, en mayúsculas, y `<!-- tocstop -->` como marca de cierre también se reconocen y se mantienen tal como están escritas.

### Avisos de otras extensiones

Lo que señalan otras extensiones en el documento (un corrector ortográfico, un verificador de estilo, la validación de enlaces de VS Code) aparece subrayado en el texto, con el color que VS Code asigna a errores, advertencias e información. Pasar el ratón sobre el fragmento muestra el mensaje y quién lo generó.

**Corrección rápida…** (`Ctrl/Cmd+.`) lista lo que esas extensiones ofrecen para el fragmento donde está el cursor, como las grafías sugeridas por un corrector, y aplica la elegida.

La extensión no tiene diccionario ni reglas propias: sin otra extensión que analice archivos Markdown, no se subraya nada. En el modo de lectura los subrayados permanecen ocultos.

### HTML

El HTML más habitual en los archivos Markdown se dibuja. La lista es cerrada: solo entran los elementos y los atributos de la tabla, y todo lo demás aparece tal como está escrito.

| Dónde | Elementos | Atributos leídos |
|---|---|---|
| Dentro del texto y en las celdas de tabla | `<b>`, `<strong>`, `<i>`, `<em>`, `<s>`, `<del>`, `<strike>`, `<u>`, `<ins>`, `<mark>`, `<small>`, `<sub>`, `<sup>`, `<kbd>`, `<code>`, `<br>` | Ninguno |
| Dentro del texto y en las celdas de tabla | `<a>` | `href` |
| Dentro del texto y en las celdas de tabla | `<img>` | `src`, `alt`, `title`, `width`, `height` |
| En las celdas de tabla | `<ul>`, `<ol>` y `<li>` | `start`, en `<ol>` |
| En líneas propias | Los mismos, más `<p>`, `<div>` y `<h1>` a `<h6>` | `align` (`left`, `center` o `right`) |
| En líneas propias | `<details>` y `<summary>` | `open` |
| En líneas propias | `<ul>`, `<ol>` y `<li>` | `start`, en `<ol>` |
| En líneas propias | `<table>`, `<caption>`, `<thead>`, `<tbody>`, `<tfoot>`, `<tr>`, `<th>` y `<td>` | `align`; en las celdas, también `colspan` y `rowspan` |
| En líneas propias | `<colgroup>` y `<col>` | Ninguno: se leen, y no se dibuja nada para ellos |
| En líneas propias | `<pre>` | Ninguno |

```markdown
Pulse <kbd>Ctrl</kbd>+<kbd>S</kbd>. H<sub>2</sub>O, x<sup>2</sup> y <mark>destacado</mark>.

<p align="center"><img src="img/logo.png" alt="Logo" width="200"></p>

<details>
<summary>Cómo instalar</summary>

Aquí dentro vale **Markdown**: listas, tablas, bloques de código.

</details>

<table>
  <caption>Planes</caption>
  <tr><th>Plan</th><th colspan="2">Límites</th></tr>
  <tr><td rowspan="2">Básico</td><td>Proyectos</td><td align="right">3</td></tr>
  <tr><td>Personas</td><td align="right">5</td></tr>
</table>

| Paso | Qué hacer |
|-------|-------------|
| 1 | <ul><li>Descargar</li><li>**Instalar**</li></ul> |
```

- **Dentro del texto.** Las etiquetas desaparecen y el contenido se muestra con formato. Con el cursor dentro del elemento, las etiquetas vuelven a mostrarse, igual que ocurre con `**negrita**`. `<br>` inserta un salto de línea. `<img>` aparece al tamaño indicado: `width` y `height` aceptan un número (píxeles) o un porcentaje. `<a href>` es un enlace como los demás: `Ctrl/Cmd+clic` lo abre y, en el modo de lectura, basta hacer clic.
- **En líneas propias.** Un bloque HTML se dibuja en lugar de sus líneas cuando todo su contenido está en la lista y está bien cerrado. Haga clic en el dibujo para editar el código, con el resultado justo debajo mientras escribe, como en un diagrama. Un bloque con algún elemento fuera de la lista (`<span>`, `<center>`, `<font>`…) aparece entero como texto.
- **Tablas en HTML.** Sirven para lo que no tiene la tabla de Markdown: una celda que abarca varias columnas (`colspan`) o varias filas (`rowspan`), una leyenda (`<caption>`), cabecera y pie (`<thead>`, `<tfoot>`), y párrafos, listas, `<pre>` u otra tabla dentro de una celda.
  - `align` funciona en la celda, en la fila (`<tr>`) y en cada parte de la tabla (`<thead>`, `<tbody>`, `<tfoot>`). `<table align="center">` centra la tabla.
  - Las etiquetas que HTML permite dejar sin cierre pueden omitirse: `</td>`, `</th>`, `</tr>`, `</thead>`, `</tbody>`, `</tfoot>` y `</li>`.
  - La tabla se dibuja entera y se edita por código: un clic muestra el código, con la tabla justo debajo. Las celdas no se editan una por una como en una tabla de Markdown, y los comandos de tabla (insertar fila, mover, ordenar) no aplican a ella.
  - El Markdown escrito dentro de una celda no se interpreta, como en GitHub: `**negrita**` aparece tal cual. Use `<b>`, `<i>`, `<code>` y `<a href>`.
  - El ancho, bordes y colores indicados en la tabla (`width`, `border`, `bgcolor`, `style`) se ignoran: adopta el aspecto de las demás tablas del editor. Una tabla más ancha que el texto se desplaza lateralmente.
- **Listas en HTML.** `<ul>` y `<ol>`, con `<li>`. `<ol start="3">` empieza la numeración en 3. Un elemento puede contener texto, párrafos, otra lista o una tabla.
  - **En una celda de tabla de Markdown** es la forma de incluir una lista: `<ul><li>uno</li><li>dos</li></ul>` en la celda se dibuja como lista, y dentro de los elementos vale Markdown (`**negrita**`, enlaces). La lista debe estar cerrada y no tener texto fuera de los elementos; de lo contrario, queda tal como está escrita.
  - En medio del texto de un párrafo, las etiquetas de lista quedan como texto.
- **`<pre>`** mantiene el texto tal como está escrito, con sus espacios y saltos de línea (también las líneas en blanco), en fuente de ancho fijo. Dentro de él valen los elementos de dentro del texto; `<` y `&` se escriben `&lt;` y `&amp;`.
- **Una línea en blanco cierra el bloque**, según la regla de Markdown; la excepción es `<pre>`. Una tabla o lista en HTML con una línea en blanco en medio no se dibuja, y las etiquetas aparecen como texto: elimine las líneas en blanco de su interior.
- **Una sección (`<details>`) dentro de una lista, una tabla o un `<div>`**, sin líneas en blanco, se dibuja junto con el bloque y se abre y cierra con un clic en el resumen.
- **Los atributos fuera de la lista se ignoran.** `style`, `class`, `id` y los de eventos (`onclick`…) no llegan a la página; el elemento se dibuja sin ellos. Mayúsculas y minúsculas son indistintas (`<BR>`, `<br/>` y `<br />` equivalen).
- **Secciones plegables.** `<details>` en una línea propia, con `<summary>` en la misma línea o en la siguiente, inicia una sección; `</details>` solo en una línea la cierra. Entre ambos vale Markdown, siempre que haya una línea en blanco después de `<summary>`, como en GitHub. La sección aparece cerrada, salvo que esté escrita con `<details open>`, y muestra solo el resumen, con un triángulo delante. Sin `<summary>`, el resumen es **Detalles**.
  - Un clic en el triángulo abre o cierra. En el modo de lectura, un clic en cualquier punto del resumen.
  - Abrir y cerrar no modifica el archivo: aplica a esa ventana del editor, y al volver a abrir el documento regresa a lo escrito.
  - Un clic en el texto del resumen coloca el cursor en él y muestra ambas etiquetas tal como están escritas.
  - `Ctrl+Shift+[` cierra la sección en la que está el cursor y `Ctrl+Shift+]` abre la sección en cuyo resumen está el cursor (en macOS, `⌥⌘[` y `⌥⌘]`): son las teclas que pliegan y despliegan en el editor de texto. Con la sección ya cerrada, `Ctrl+Shift+[` pasa al encabezado bajo el cual se encuentra (véase [Plegar secciones por los encabezados](#plegar-secciones-por-los-encabezados)).
  - El cursor nunca queda en lo oculto: al cerrarla, salta detrás de la sección; y cualquier acción que lleve el cursor dentro de una sección cerrada (un enlace a un encabezado dentro de ella, **Ir al encabezado…**, la búsqueda, `Backspace` justo después de ella) abre la sección.
  - Una sección que se está escribiendo permanece abierta.
- **En las celdas de tabla**, los mismos elementos de dentro del texto, además de las listas (`<ul>`, `<ol>`).
- Las entidades de carácter más usadas (`&nbsp;`, `&copy;`, `&mdash;`, `&rarr;`, `&#8212;`…) se muestran como el carácter correspondiente dentro del HTML dibujado y en las celdas de tabla.

Para lo que queda fuera, véanse las [limitaciones](#limitaciones-conocidas).

### Videos

Un elemento de video en una línea propia aparece como reproductor:

```markdown
<video src="media/demo.mp4" controls title="Demostración"></video>
```

Solo se reproducen archivos del proyecto o de la carpeta del documento; un video de internet no se carga. El formato debe ser uno de los que reproduce VS Code: H.264 en `.mp4` o `.mov` funciona; WebM y otros códecs no (véanse las limitaciones).

### Dentro de listas y citas

Una tabla, un diagrama, una fórmula en líneas propias, un video, un bloque HTML y una sección plegable también se dibujan cuando están dentro de un elemento de lista, una cita o una alerta. En un elemento de lista, las líneas del bloque llevan la sangría del texto del elemento; en una cita, cada una empieza con `>`:

````markdown
1. Compruebe los valores:

   | Entorno | Puerto |
   | --- | ---: |
   | prueba | 8080 |

2. Vea el flujo:

   ```mermaid
   graph LR
     A --> B
   ```

> [!NOTE]
> Los límites de cada plan:
>
> | Plan | Límite |
> | --- | ---: |
> | Básico | 10 |
````

- El dibujo queda alineado con el texto del elemento. En una cita o una alerta, la barra continúa a su lado, en el color de la alerta.
- Todo funciona igual que fuera de la lista: la edición celda por celda y el menú de la tabla, el clic que abre el código de un diagrama, una fórmula, un video o un bloque HTML, el triángulo de una sección. Una fila o columna insertada en una tabla conserva la sangría, o el `>`, de las demás líneas, y el clic que abre el código sitúa el cursor después de la sangría.
- Funciona a cualquier profundidad: una lista dentro de otra, una cita dentro de un elemento, un elemento dentro de una alerta.
- El bloque debe empezar en una línea propia, y todas sus líneas deben empezar igual, con la misma sangría y los mismos `>`. Lo que queda fuera está en las [limitaciones](#limitaciones-conocidas).

### Tema claro y oscuro

El botón **Alternar tema claro/oscuro**, en la barra del editor, usa el comando propio de VS Code: cambia entre los temas definidos en `workbench.preferredLightColorTheme` y `workbench.preferredDarkColorTheme` (y entre los dos de alto contraste, si corresponde). El editor y los diagramas siguen el tema de la ventana. Con `window.autoDetectColorScheme` activada, quien decide es el sistema operativo: VS Code avisa de ello en lugar de cambiar.

### Menú del botón derecho

El clic con el botón derecho abre el menú contextual de VS Code, con **Cortar**, **Copiar** y **Pegar**. La extensión añade a él, según el lugar del clic:

| Dónde | Qué se añade al menú |
|---|---|
| Sobre un enlace, en el texto, en una celda de tabla o en un bloque HTML dibujado | **Abrir enlace** y **Copiar dirección del enlace** |
| Sobre un diagrama dibujado, editando o leyendo | **Ampliar diagrama** y **Guardar diagrama como imagen…** |
| En el texto, editando | **Formato** (negrita, cursiva, tachado, código y enlace; encabezado, listas y cita), **Insertar** (tabla, diagrama, bloque de código y fórmula; enlace a un documento; tabla de contenido y front matter) y **Pegar como texto sin formato** |
| En el texto, editando o leyendo | **Copiar como texto con formato**, justo debajo de **Copiar** |
| En cualquier punto del editor | **Ir al encabezado…**, **Mostrar la estructura del documento**, **Plegar todos los encabezados**, **Desplegar todos los encabezados** y **Abrir en el editor de texto** |

- **Abrir enlace** sigue el enlace como un clic en él: otro documento del proyecto se abre en el editor visual, se muestra una sección o una dirección web va al navegador. **Copiar dirección del enlace** copia el destino del enlace tal como figura en el documento (`guia/instalar.md#linux`), no la ruta completa del archivo.
- **Formato** e **Insertar** actúan donde están el cursor o la selección, igual que desde la Paleta de comandos. En macOS, el clic derecho sobre una palabra la selecciona, como en otras aplicaciones: **Formato → Negrita** aplica entonces a esa palabra.
- **Copiar como texto con formato** copia la selección o, si no hay ninguna, el documento completo (véase [Copiar como texto con formato](#copiar-como-texto-con-formato)).
- Sobre una tabla, un diagrama, el front matter u otro bloque dibujado, **Formato**, **Insertar**, **Copiar como texto con formato** y **Pegar como texto sin formato** no aparecen: actuarían donde está el cursor del texto y no sobre el bloque pulsado. Las acciones de la tabla y del front matter siguen en el menú `⋯` de cada uno.
- En el modo de lectura la extensión solo añade las entradas que no modifican el documento.

### Teclado

| Tecla | Qué hace |
|---|---|
| `Ctrl/Cmd+B`, `Ctrl/Cmd+I` | Negrita y cursiva |
| `Enter` en una lista | Continúa la lista |
| `Tab`, `Shift+Tab` en una lista | Aumenta y reduce la sangría del elemento |
| `Ctrl/Cmd+F` | Buscar y reemplazar en el documento |
| `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z` | Deshacer y rehacer (el historial es el del documento en VS Code) |
| `Ctrl/Cmd+clic` en un enlace | Abre el enlace (en el modo de lectura, basta hacer clic) |
| `Ctrl/Cmd+clic` en el número de una nota al pie | Va a la nota o, en el número delante de la nota, vuelve al texto (en el modo de lectura, basta hacer clic) |
| `F12` con el cursor en una referencia a una nota al pie, o en la nota | Lleva el cursor a la nota y, desde la nota, de vuelta a la referencia de origen |
| `Ctrl/Cmd+Shift+O` | Lista los encabezados del documento y va al elegido |
| `Ctrl/Cmd+.` | Lista las correcciones ofrecidas para el aviso bajo el cursor |
| `Ctrl+Espacio` (en macOS, también `Alt+Esc`) | Solicita la lista de sugerencias; en una línea vacía, la de lo que puede insertarse |
| `↑`, `↓`, `PageUp`, `PageDown`, `Tab` o `Enter`, `Esc` con la lista de sugerencias abierta | Recorren la lista, eligen la entrada y cierran la lista |
| `(`, `[`, `{`, `<` | Se cierran solos; escribir el cierre pasa por encima del que ya está ahí |
| `*`, `_`, `~`, `"`, `'`, `$`, acento grave o uno de los anteriores, con texto seleccionado | Envuelve la selección: `*` dos veces aplica negrita |
| `Alt+clic` | Añade un cursor |
| `Ctrl/Cmd+Alt+↑`, `Ctrl/Cmd+Alt+↓` | Añade un cursor en la línea superior o inferior |
| `Ctrl/Cmd+D` | Selecciona también la siguiente coincidencia de lo seleccionado |
| `Shift+Alt` y arrastrar | Selecciona un rectángulo, con un cursor por línea |
| Flecha abajo o arriba junto a una tabla | Entra en la tabla |
| `Tab`, `Shift+Tab`, `Enter`, flechas, `Esc` en una celda | Recorren la tabla; `Esc` cancela la edición |
| `Alt+↑`, `Alt+↓` en una celda (en macOS, `⌥↑` y `⌥↓`) | Mueven la fila de la tabla hacia arriba o hacia abajo, igual que mueven una línea en el editor de texto |
| `Shift+F10` o tecla de menú en una celda | Abre el menú de la tabla, con el foco en la primera entrada |
| Flechas, `Enter` o `Espacio`, `Esc` en el menú | Recorren las entradas, eligen la entrada y cierran el menú, devolviendo el foco a la celda |
| `Backspace` justo después de una tabla | Selecciona la tabla; pulsar de nuevo la borra |
| `Ctrl+Shift+[` (en macOS, `⌥⌘[`) | Cierra la sección (`<details>`) en la que está el cursor; si no hay una que cerrar, pliega la sección del encabezado en el que está el cursor y, al pulsar de nuevo, la que la envuelve |
| `Ctrl+Shift+]` (en macOS, `⌥⌘]`) | Abre la sección cerrada en cuyo resumen está el cursor, o despliega el encabezado plegado en el que está el cursor |
| `Ctrl/Cmd+K Ctrl/Cmd+0` | Pliega todos los encabezados |
| `Ctrl/Cmd+K Ctrl/Cmd+J` | Despliega todos los encabezados |
| `Backspace` justo después de una sección plegada, `Delete` al final de su encabezado | Abre la sección en lugar de borrar lo que está oculto |
| `Enter` al final de un encabezado plegado | Abre la sección y salta de línea |
| `Backspace` justo después de una sección cerrada | Abre la sección, con el cursor al final de ella, en lugar de borrar lo que está oculto |
| `Delete` justo antes de una sección | Sitúa el cursor al principio de ella, con las etiquetas del resumen visibles |
| `Backspace` justo después de un bloque HTML dibujado, `Delete` justo antes | Abre el código del bloque, con el cursor en ese extremo |
| Flecha arriba justo debajo del front matter | Entra en el último campo del front matter |
| `Tab`, `Shift+Tab`, `Enter`, flechas, `Esc` en un campo del front matter | Recorren los campos; `Esc` cancela la edición |
| `Espacio` en una casilla de verificación del front matter | Marca o desmarca |
| `Shift+F10` o tecla de menú en un campo del front matter | Abre el menú del front matter |
| `Backspace` justo debajo del front matter | Selecciona el front matter; pulsar de nuevo lo borra |

Los demás comandos (tachado, código, enlace, enlace a un documento, encabezado, listas, cita, bloque de código, insertar tabla, insertar diagrama, insertar fórmula, insertar front matter, insertar o actualizar la tabla de contenido, copiar como texto con formato, exportar a HTML, exportar a PDF, mostrar la estructura del documento, pegar como texto sin formato y los dos de editor predeterminado) están en la Paleta de comandos, en **AyvuMD**, y en el menú `…` de la barra del editor. **Ampliar diagrama** y **Guardar diagrama como imagen…** están en la Paleta y en el menú del botón derecho sobre un diagrama. Los de formato e inserción están también en el [menú del botón derecho](#menú-del-botón-derecho).

Los pares y los cursores siguen la configuración del editor de VS Code. Con `editor.multiCursorModifier` en `ctrlCmd`, las teclas intercambian funciones: `Ctrl/Cmd+clic` añade un cursor y `Alt+clic` abre el enlace.

### Configuración

| Configuración | Predeterminado | Qué hace |
|---|---|---|
| `ayvumd.defaultMode` | `edit` | Abre los documentos para edición (`edit`) o solo para lectura (`read`). |
| `ayvumd.contentWidth` | `900` | Ancho máximo de la columna de texto, en píxeles; `0` usa todo el ancho. |
| `ayvumd.allowRemoteImages` | `false` | Carga imágenes de internet (solo `https`). |
| `ayvumd.pasteAsMarkdown` | `true` | Pega texto con formato como Markdown; si se desactiva, solo pega el texto sin formato. |
| `ayvumd.slashCommands` | `true` | `/` al principio de una línea, o justo después de la marca de una cita o del marcador de un elemento de lista, lista lo que puede insertarse allí; si se desactiva, la lista solo aparece con `Ctrl+Espacio` en una línea vacía. |
| `ayvumd.updateTableOfContents` | `true` | Reescribe las tablas de contenido del documento cuando cambian los encabezados, un instante después de la última tecla; si se desactiva, solo las actualiza el comando **Insertar o actualizar la tabla de contenido**. |
| `ayvumd.pdfPaperSize` | `A4` | El tamaño de papel de **Exportar a PDF…**: `A4` o `Letter` (Carta). |
| `ayvumd.pdfBrowserPath` | vacío | La ruta completa del navegador que genera el PDF. Si se deja vacía, se usa el primero que se encuentre entre Chrome, Edge, Chromium y Brave. Solo se lee de su propia configuración de usuario: un área de trabajo no puede definirla. |

La extensión también sigue estas opciones de configuración propias de VS Code, en lugar de duplicarlas:

| Configuración de VS Code | Qué decide aquí |
|---|---|
| `markdown.preview.fontFamily`, `fontSize`, `lineHeight` | La fuente, el tamaño y la altura de línea del texto |
| `markdown.copyFiles.destination`, `markdown.copyFiles.overwriteBehavior` | Dónde se guarda un archivo pegado y qué ocurre si el nombre ya existe |
| `markdown.editor.filePaste.enabled`, `markdown.editor.filePaste.copyIntoWorkspace` | Si se aceptan archivos pegados y si se copian al proyecto |
| `markdown.editor.pasteUrlAsFormattedLink.enabled` | Cuándo una dirección pegada se convierte en enlace |
| `markdown.suggest.paths.enabled` | Si se sugieren archivos y secciones en la dirección de un enlace |
| `markdown.math.enabled`, `markdown.math.macros` | Si se dibujan las fórmulas y las macros disponibles en todas ellas |
| `markdown.preview.scrollPreviewWithEditor`, `markdown.preview.scrollEditorWithPreview` | Si el editor visual sigue el desplazamiento del editor de texto contiguo, y si el de texto sigue al visual |
| `editor.suggestOnTriggerCharacters`, `editor.acceptSuggestionOnEnter` | Si la lista de sugerencias aparece sola y si `Enter` elige una entrada |
| `editor.autoClosingBrackets`, `editor.autoSurround` | Si los pares se cierran solos y envuelven la selección |
| `editor.multiCursorModifier` | La tecla que añade un cursor y la que abre un enlace |

## Idiomas

La extensión habla el idioma en el que se muestra VS Code (**Configure Display Language**):

| VS Code mostrado en | Textos de la extensión |
|---|---|
| Inglés, de cualquier región | Inglés estadounidense |
| Portugués de Brasil (`pt-br`) | Portugués de Brasil |
| Español (`es`) | Español de Argentina, Chile, Colombia, España, México, Perú o Uruguay; español de América Latina para los demás países |
| Francés (`fr`) | Francés |
| Alemán (`de`) | Alemán |
| Italiano (`it`) | Italiano |
| Otro idioma, o idioma que no pudo identificarse | Inglés |

Una variante regional sin traducción propia usa la del idioma (`fr-ca` usa el francés), igual que hace VS Code. Portugués de Portugal no tiene traducción: queda en inglés.

### Español por país

VS Code tiene un único español, por lo que el país se obtiene de lo que informa sobre la máquina, en este orden:

1. el idioma pedido a VS Code, cuando incluye el país (`"locale": "es-co"`, véase abajo);
2. el formato regional del sistema y, después, el idioma del sistema, cuando son un español con país;
3. el país de un sistema en otro idioma (un sistema en inglés con región Argentina: `en-AR`).

Sin ninguna de esas pistas, o en un país fuera de la lista, se aplica el español de América Latina.

Lo que cambia de un país a otro es poco y está en archivos pequeños, solo con las diferencias: la forma de tratamiento (*seleccioná* en Argentina y Uruguay; *selecciona* en Chile, Colombia, España, México y Perú; *seleccione* en el resto), palabras como *gráfico de torta*, *gráfica de pastel*, *vídeo* y *pulsar*, y el tiempo verbal usado en España (*no se ha podido*).

**Para elegir el país manualmente**, ejecute **Preferences: Configure Runtime Arguments**, defina `"locale": "es-co"` (o `es-ar`, `es-cl`, `es-es`, `es-mx`, `es-pe`, `es-uy`) y reinicie VS Code. Este sigue en español y la extensión pasa a usar el país indicado. El panel **Salida → AyvuMD** registra el idioma elegido y las pistas que llevaron a él.

### Qué no cambia con el país

- Los títulos de los comandos y las descripciones de las opciones de configuración los traduce el propio VS Code, que solo distingue un español. Están redactados de forma válida para todos los países.
- En una ventana remota (SSH, WSL, contenedor), la extensión se ejecuta en la otra máquina y no recibe el país de su equipo: usa lo que informe la máquina remota y, sin ello, el español de América Latina.
- Los detalles de un error de diagrama proceden de Mermaid o de PlantUML, y los de un error de fórmula, de KaTeX, en inglés.

## Privacidad y seguridad

- La extensión no realiza ninguna conexión de red ni recopila datos de uso. Los problemas se escriben únicamente en el panel **Salida → AyvuMD**, en su equipo.
- La extensión solo inicia otro programa en un caso: el navegador que genera el PDF cuando ejecuta **Exportar a PDF…** (los detalles figuran más abajo). Fuera de eso, no se inicia ningún programa.
- Las imágenes de internet no se cargan, a menos que active `ayvumd.allowRemoteImages`. En áreas de trabajo que no son de confianza nunca se cargan. Los videos de internet nunca se cargan.
- El contenido del documento nunca se entrega a un analizador de HTML ni se ejecuta. El HTML que dibuja el editor (véanse [HTML](#html) y [Videos](#videos)) lo lee el propio editor como texto, y la página recibe elementos creados uno por uno, con nombres de una lista fija y únicamente con los atributos de esa lista. `style`, `class`, `id` y los atributos de eventos quedan fuera, y cualquier elemento que no esté en la lista (`<script>`, `<iframe>`, `<style>`, `<span>`…) aparece como texto. La dirección de un `<a>` sigue la regla de los demás enlaces y la de un `<img>` la de las demás imágenes. Un bloque HTML con más de 20 mil caracteres, más de 2 mil etiquetas o más de 32 niveles no se dibuja. En una celda de tabla y dentro del texto, lo que pasa de 32 niveles anidados queda tal como está escrito. De una celda de tabla en HTML solo se leen la alineación y dos números, el de columnas y el de filas que abarca, cada uno hasta mil.
- Lo escrito en un documento no impide que el editor lo abra ni lo deja bloqueado. Texto anidado en miles de niveles (citas dentro de citas, listas dentro de listas, énfasis dentro de énfasis, paréntesis dentro de paréntesis en un bloque de código, corchetes en el YAML del front matter, etiquetas HTML sin cerrar) puede agotar la pila del programa que lee el documento, antes o después según el equipo, y consumir un tiempo que crece mucho más deprisa que el texto. Tres límites lo evitan. Bloques dentro de bloques se detienen en 100 (`nesting.ts`), como en la vista previa de Markdown de VS Code. Lo que se dibuja uno dentro de otro en el texto se detiene en 32 niveles. Y los analizadores pasan por una protección (`parseGuard.ts`): el fragmento en el que uno falla, o que devuelve una profundidad excesiva, se lee como texto sin formato, y el resto sigue como siempre (véanse las [limitaciones](#limitaciones-conocidas)).
- La página del editor solo ejecuta scripts de la carpeta de la propia extensión: la política de seguridad de contenido no permite `eval` ni scripts de otro origen, y el único script incrustado es el cargador de la extensión, autorizado mediante un valor aleatorio que cambia en cada página.
- Los diagramas Mermaid se dibujan en modo `strict`: sin scripts y sin acciones de clic. Los de PlantUML se muestran como imagen, y el motor no lee archivos ni direcciones: `!include` de un archivo, una URL o una biblioteca no incluida en el paquete falla al instante.
- Las fórmulas se dibujan mediante KaTeX sin los comandos que alcanzan fuera de la fórmula: enlaces, imágenes, clases y estilos HTML (`\href`, `\url`, `\includegraphics`, `\htmlClass` y el resto de la familia) no se atienden, y en su lugar aparece solo el nombre del comando, en el color de error. El tamaño que puede solicitar una fórmula está limitado, y una fórmula de más de 10 mil caracteres no se dibuja. Las fuentes de KaTeX van incluidas dentro de su hoja de estilos, y la página solo admite fuentes procedentes de esa vía (`font-src data:`): ninguna se lee de un archivo ni se busca en la red.
- Al soltar algo en el editor, la extensión usa solo lo que llegó en el arrastre. No consulta el título de una página en internet y no graba ni copia archivos.
- Aparte del propio documento, la extensión solo guarda un archivo en cuatro casos: al pegar una imagen, un video o un audio, y al exportar a HTML, exportar a PDF o guardar un diagrama como imagen, en el lugar que elija en el cuadro de guardado. Para generar un PDF usa también una carpeta temporal, que elimina acto seguido. Al pegar, solo guarda medios, con extensión de medio, en el lugar indicado por la configuración de VS Code (de forma predeterminada, junto al documento), y no sobrescribe un archivo existente salvo que `markdown.copyFiles.overwriteBehavior` lo indique. El nombre procedente del portapapeles nunca elige la carpeta. En un área de trabajo que no es de confianza, el archivo solo se guarda dentro de ella y nunca a través de un enlace simbólico; si la carpeta configurada no sirve, va junto al documento. La ruta de cada archivo guardado queda registrada en el panel **Salida**.
- El texto con formato pegado se lee como datos y se convierte a Markdown. Scripts, estilos e imágenes que vengan en él no se ejecutan ni se descargan, y de los enlaces solo permanecen los `http`, `https` y `mailto`.
- Para sugerir archivos en la dirección de un enlace, la extensión lee una carpeta cada vez, y únicamente las carpetas del proyecto y la carpeta del documento: una ruta que sale de ellas (`../` más allá de la carpeta del proyecto, una ruta de otro disco, una dirección con esquema) no muestra nada. De lo leído, el editor recibe solo los nombres de archivos y carpetas y, de otro documento Markdown, los encabezados. La lista de `/` solo pide a la extensión tres comandos, los de insertar tabla, diagrama y enlace a un documento.
- Los avisos subrayados proceden de otras extensiones instaladas en su VS Code. La extensión solo los muestra y, cuando elige una corrección, aplica lo que ofreció la otra extensión.
- La extensión solo escribe una opción de configuración de VS Code, la `workbench.editorAssociations` del usuario, y solo cuando ejecuta uno de los dos comandos de editor predeterminado. Cambia las asociaciones de los nombres de archivo Markdown y ninguna otra. La configuración de un área de trabajo nunca se modifica.
- La extensión solo escribe en el portapapeles cuando usted lo pide: **Copiar dirección del enlace**, en el menú del botón derecho, escribe solo esa dirección, y **Copiar como texto con formato** escribe el fragmento copiado como texto con formato y como el Markdown que es. Para que VS Code construya el menú del botón derecho, la página le comunica el modo del editor, si el clic fue en el texto o en un bloque dibujado y, sobre un enlace, su dirección. Esto permanece en su equipo.
- El texto con formato que escribe **Copiar como texto con formato** lo compone la extensión, solo con elementos de una lista fija. El texto del documento entra siempre como texto, nunca como su propio HTML; de direcciones, solo las `http`, `https` y `mailto`. No se lee ni se incrusta ninguna imagen, y no se busca nada en la red.
- El recuento de palabras y el desplazamiento sincronizado se calculan en su equipo, con el documento ya abierto: no se lee nada fuera de él.
- Un diagrama guardado como imagen se dibuja en su equipo y se guarda solo donde usted elija. El SVG pasa por la misma limpieza que el dibujo mostrado en el editor (sin scripts, sin acciones de clic, sin direcciones que ejecuten código), porque un archivo SVG abierto por separado en un navegador no es una imagen dentro de una página. Antes de guardar, la extensión comprueba que lo recibido de la página sea el texto de un SVG o los bytes de un PNG, dentro de un límite de tamaño.
- **Exportar a HTML** construye la página en su equipo y la guarda solo donde usted elija. Para incluir las imágenes dentro, la extensión lee las imágenes que usa el documento, y solo ellas: archivos de imagen (según la extensión del nombre), de las carpetas del proyecto y de la carpeta del documento, hasta 8 MB cada uno y 48 MB en total, y solo mientras está en curso una exportación solicitada por usted. No se busca nada en la red: una imagen web va en la página solo con su dirección, y es el navegador de quien abra la página quien la obtiene. La página la escribe la extensión, con elementos de una lista fija y el texto del documento siempre como texto; no lleva scripts, e incluye una política de seguridad de contenido que no admite ninguno, ni formularios, marcos o conexiones; en cuanto a fuentes, solo las escritas en la propia página. Los diagramas van como imágenes, donde no se ejecuta nada, y las fórmulas como el dibujo que KaTeX genera de ellas, verificado antes de incorporarse a la página: solo los elementos de un dibujo de fórmula, sin nada que ejecute código ni enlace a una dirección. Los colores del código son fragmentos etiquetados con nombres de una lista fija de nueve categorías; el código en sí entra siempre como texto.
- **Exportar a PDF** es el único punto en que la extensión inicia otro programa, y solo cuando ejecuta el comando:
  - El programa es un navegador ya instalado en el equipo. Se busca en una lista fija de ubicaciones (Chrome, Edge, Chromium y Brave, donde los instala cada sistema) o es el que usted indique en `ayvumd.pdfBrowserPath`. Esta configuración tiene ámbito de máquina y la extensión solo lee el valor de su configuración de usuario: un repositorio abierto en VS Code no puede elegir el programa. No se descarga ni se instala nada.
  - El navegador se inicia por la ruta del archivo, sin pasar por un intérprete de comandos, y recibe solo las opciones que escribe la extensión y tres rutas dentro de una carpeta temporal creada al momento, legible únicamente por su usuario: la página, un perfil vacío y el PDF por generar. La protección interna del navegador (el *sandbox*) no se desactiva, no se abre ningún puerto para controlarlo, y no recibe su perfil, sus cookies, sus contraseñas ni sus extensiones.
  - La página que recibe es la misma de la exportación a HTML, escrita por la extensión, sin scripts y con una política de seguridad de contenido más restrictiva: solo admite las imágenes incrustadas en ella. No apunta a ningún archivo del equipo.
  - El navegador se ejecuta sin acceso a la red: sus actualizaciones, informes y sincronización se desactivan, y no se resuelve ningún nombre de servidor. La excepción es cuando `ayvumd.allowRemoteImages` está activada en un área de trabajo de confianza: entonces puede obtener las imágenes web del documento, solo por `https`, como ya hace el editor.
  - La carpeta temporal se elimina al final, tanto si termina con éxito, error, cancelación o tiempo agotado (90 segundos). El PDF se copia desde ella al lugar que usted eligió en el cuadro de guardado, y únicamente allí.
  - El PDF no registra su origen: no lleva cabecera ni pie con la ruta del archivo. Como todo PDF generado por estos navegadores, registra en los metadatos el nombre y la versión del navegador que lo generó.
- La vista **Estructura del documento** muestra solo los encabezados del documento que ya está abierto en el editor visual activo. No se lee nada más aparte de él.
- Los enlaces solo abren direcciones `http`, `https` y `mailto`, o archivos locales dentro del propio VS Code.
- Para elegir el idioma, la extensión lee el idioma de VS Code y la región del sistema. Esto permanece en su equipo.

## Limitaciones conocidas

- Dentro de listas y citas: un bloque escrito en la propia línea del marcador de la lista (`- | a | b |`) aparece como texto. También aparece como texto un bloque con sangría mediante tabulación, y un bloque HTML cuyas líneas no empiezan todas del mismo modo. En una cita, después de un bloque HTML el Markdown no se interpreta hasta el final de la cita: lo que está dentro de una sección plegable aparece allí sin formato (en un elemento de lista, se interpreta normalmente).
- Tablas y listas en HTML: una línea en blanco dentro de ellas cierra el bloque, y lo que queda a cada lado aparece como texto; es el caso de una tabla con Markdown dentro de las celdas separado por líneas en blanco. No se editan celda por celda ni mediante los comandos de tabla. Anchos, bordes, colores, `valign`, lo que indica `<col>` y el `type` y `value` de las listas se ignoran. Una celda escrita directamente en la tabla, sin `<tr>`, y una lista escrita directamente dentro de otra, sin `<li>`, dejan el bloque como texto. Una tabla muy grande supera los límites de un bloque HTML (20 mil caracteres o 2 mil etiquetas) y no se dibuja.
- HTML: fuera de la [lista](#html) no se dibuja nada, lo que incluye `<span>`, `<center>`, `<font>`, `<hr>`, `<blockquote>`, `<dl>`, `<picture>` y los comentarios (`<!-- -->`), que aparecen tal como están escritos. El Markdown escrito dentro de un bloque HTML no se interpreta, como en GitHub. En un `<div align="center">` rodeando párrafos de Markdown con líneas en blanco por medio, ambas etiquetas quedan como texto y lo que hay entre ellas aparece sin centrar. Un encabezado escrito en HTML (`<h2>`) se dibuja, pero no entra en **Ir al encabezado…** ni sirve de destino para un enlace. `align` en una imagen se ignora. Una etiqueta con `<` dentro del valor de un atributo no se interpreta. De las entidades de carácter con nombre, solo las más usadas se sustituyen por el carácter.
- Secciones plegables: texto después de `</summary>` en la misma línea, o `</details>` con algo más en la línea, y no hay sección. Abierta o cerrada es un estado de la ventana del editor, no del archivo. Las flechas arriba y abajo pasan de largo por el resumen de una sección (las flechas laterales entran en él). El triángulo no recibe foco del teclado: desde el teclado, use las teclas de plegar y desplegar. En un teclado en el que los corchetes no están donde los tiene el teclado estadounidense, estas teclas solo se han comprobado mediante simulación (véase [Pruebas](#pruebas)).
- Plegar secciones: solo los encabezados pliegan (listas, citas y bloques de código, no), y un encabezado escrito en HTML (`<h2>`) no pliega. Los triángulos solo aparecen con el ratón sobre el editor y no reciben el foco del teclado: desde el teclado, use las teclas. Una sección plegada no crece con el documento: si el encabezado que la cerraba se borra, lo que ha pasado a formar parte de ella aparece después de `…`. Al cambiar de pestaña y volver se recuerdan hasta 2 mil secciones plegadas. En un documento grande que el editor todavía está leyendo, el triángulo, las teclas y los comandos avisan y no pliegan nada: basta repetirlo acto seguido. Los atajos de dos teclas (`Ctrl/Cmd+K Ctrl/Cmd+0` y `Ctrl/Cmd+K Ctrl/Cmd+J`) no se han pulsado dentro de VS Code: las pruebas ejecutan los comandos.
- Menú del botón derecho: **Cortar**, **Copiar** y **Pegar** son de VS Code y aparecen siempre; en el modo de lectura, **Cortar** y **Pegar** no hacen nada. Con `markdown.math.enabled` desactivada, **Insertar fórmula** desaparece de los menús y de la Paleta; un atajo de teclado que haya asignado al comando sigue ejecutándolo, y escribe las marcas, que entonces aparecen como texto. El número de una nota al pie no se trata como enlace. Qué entradas aparecen en cada lugar lo decide VS Code a partir de las condiciones del manifiesto y de lo que comunica la página sobre el clic: se han comprobado ambos extremos, pero las pruebas no abren el menú en sí (véase [Pruebas](#pruebas)).
- Copiar como texto con formato: fórmulas, diagramas y videos van tal como están escritos, no como dibujo; las imágenes del proyecto no se incrustan; los colores del código y los tamaños de imagen indicados en Markdown no se incluyen. Cómo se ve el resultado depende del programa en el que se pegue. Las pruebas automáticas no realizan la escritura en el portapapeles real ni comprueban el pegado en otro programa (véase [Pruebas](#pruebas)). Un fragmento copiado mediante el menú `…` o la Paleta y pegado en otro editor visual distinto del que hizo la copia se lee como texto con formato procedente de cualquier otro sitio: los enlaces por referencia vuelven con la dirección escrita en el propio enlace.
- Diagramas ampliados y guardados: los botones sobre el dibujo son para el puntero; desde el teclado, use los comandos con el cursor en el código del diagrama. El diagrama ampliado corresponde al momento en que se abrió: no sigue lo que se escriba después. La imagen guardada usa colores claros y fuentes comunes, no los del tema del editor; las etiquetas de los diagramas Mermaid van como texto del dibujo y pueden partirse de línea en puntos distintos a los del editor. Un diagrama de más de 8192 píxeles de lado, o demasiado grande para que lo dibuje el navegador, sale en un PNG menor del doble del dibujo o solo como SVG. Las pruebas automáticas no abren el cuadro de guardado (véase [Pruebas](#pruebas)).
- Texto anidado en miles de niveles:
  - Bloques dentro de bloques (cita en cita, lista en lista) se leen hasta 100; la marca que abriría uno más es texto. Una lista cuenta dos, ella y su elemento: son 50 listas o 100 citas. Es el límite de la vista previa de Markdown de VS Code. Lo que no contiene bloques (encabezado, bloque de código, tabla) se lee a cualquier profundidad.
  - En el texto, énfasis dentro de énfasis, dentro de un enlace o etiquetas HTML unas dentro de otras se dibujan hasta 32 niveles; lo que está más profundo aparece tal como está escrito, con las marcas. Lo mismo aplica al texto de un encabezado en la lista de secciones y en la estructura del documento.
  - Un bloque de código que se anida más allá de 1.500 niveles (paréntesis dentro de paréntesis, por ejemplo) aparece sin colores en el editor y en la página exportada, y un front matter así aparece tal como está escrito. Cadenas largas de operadores o de llamadas, que son código real, quedan por debajo de ese límite y mantienen los colores.
  - Un documento cuyo árbol supera los 2.000 niveles en total (un párrafo con énfasis anidado miles de veces, o el YAML del front matter), o en el que el analizador falla, se muestra entero como texto plano, sin los dibujos ni avisos, y sigue siendo editable; vuelve a dibujarse cuando deja de ser así. En la exportación y en la copia como texto con formato, un texto que no pudo leerse va tal como está escrito, y los encabezados de un archivo así no aparecen en las listas.
  - El tiempo de lectura de un párrafo con miles de marcas de énfasis anidadas dejó de crecer con el cuadrado de su número: en lugar del emparejamiento de marcas del analizador de Markdown, la extensión usa uno que produce los mismos árboles en tiempo lineal respecto al tamaño del texto (`src/shared/markPairing.ts`). En las pruebas unitarias, en este Mac, 20 mil niveles en un solo párrafo se leen en cerca de 20 ms; con el emparejamiento del analizador, en 1,3 s. Dentro de VS Code, con un párrafo así en el documento, cada letra escrita tarda cerca de 16 ms; con el emparejamiento del analizador, el editor no respondía a tiempo en la misma prueba. Lo que sigue creciendo de forma cuadrática pertenece al propio analizador y se mantuvo tal cual: miles de enlaces seguidos en un mismo párrafo (cerca de 0,15 s con 10 mil, 0,5 s con 20 mil y 2 s con 40 mil) y miles de marcas de énfasis que no cierran nada seguidas de corchetes de cierre sin pareja (0,3 s con 20 mil marcas en total, 1,1 s con 40 mil), cada vez que se lee el párrafo. Con un enlace por párrafo, el tiempo es proporcional al tamaño del texto.
- Exportar a HTML: los colores del código son los de la página, no los del tema de VS Code, y siguen las categorías que colorea el editor (las líneas añadidas y eliminadas de un `diff`, por ejemplo, no tienen color en ninguno de los dos). Un bloque en el que el código se anida más allá de 1.500 niveles va sin colores, igual que en el editor. Los enlaces a otros documentos llevan al archivo Markdown, no a una página generada de él. Una ruta que empieza por `/` queda tal como está escrita: funciona en un sitio cuya raíz sea la del proyecto, no en una página abierta desde el disco. Una imagen mayor que el límite, o más allá de él, queda como ruta, y desaparece si se traslada la página a otro sitio sin ella; lo mismo aplica a los videos, que nunca se incrustan en la página. Más allá de 200 imágenes, 200 diagramas o 2 mil fórmulas, lo que excede va como ruta o como código. Las etiquetas de los diagramas Mermaid se dibujan como texto del dibujo y no como HTML, y pueden partirse de línea en puntos distintos a los del editor. Una página con fórmulas ocupa alrededor de 0,4 MB más por la hoja de estilos y las fuentes que las dibujan; en un programa que ignore las hojas de estilos (algunos clientes de correo), las fórmulas aparecen como símbolos seguidos. Las pruebas automáticas no ejercitan el cuadro de guardado ni la apertura en el navegador (véase [Pruebas](#pruebas)).
- Exportar a PDF: requiere un navegador basado en Chromium (Chrome, Edge, Chromium, Brave) en el equipo donde se ejecuta la extensión; Safari y Firefox no sirven. En una ventana remota (SSH, WSL, contenedor) ese equipo es la máquina remota, que normalmente no tiene ninguno. Se comprobó en macOS con Chrome; en Windows y Linux las rutas y la invocación están cubiertas por pruebas unitarias, pero el comando no se ha ejecutado en ellos, y un Chromium instalado como paquete aislado (Snap, Flatpak) puede no poder leer la carpeta temporal. Los enlaces a otros archivos del proyecto pasan a texto, y una imagen que no cupo en los límites aparece mediante su texto alternativo. Los márgenes y el pie con el número de página son fijos; el número solo aparece en navegadores recientes (en Chrome, a partir de la versión 131). No hay tabla de marcadores en el PDF ni cabecera. El cuadro de guardado y el botón de abrir el PDF no son ejercitados por las pruebas automáticas.
- Estructura del documento: la sección seleccionada es la que está en la parte superior del editor, no la del cursor, y solo cambia cuando se desplaza el editor o se va a un encabezado. Un encabezado escrito en HTML (`<h2>`) no entra en el árbol, como tampoco entra en **Ir al encabezado…**. La vista solo existe mientras hay un editor visual abierto, y su apariencia (iconos, sangría) es la de VS Code.
- Desplazamiento sincronizado: cuando quien dirige es el editor visual, el editor de texto llega a la línea exacta corrigiendo su propia petición, lo que puede verse como uno o dos pequeños saltos justo después de desplazar. Dentro de un párrafo que ocupa varias líneas de pantalla el punto puede quedar una línea de pantalla desplazado; dentro de una tabla o un diagrama es una proporción, no la línea exacta. También quedan aproximados el final del documento (el editor de texto no se desplaza más allá de él), un editor de texto con menos de unas diez líneas visibles y uno con fragmentos plegados visibles, donde no se realiza la corrección y el punto puede caer dentro de uno de ellos. Con los encabezados fijos (`editor.stickyScroll`) activados, la línea exacta es la primera del área del editor, y VS Code dibuja los encabezados encima de las primeras líneas. Justo después de cambiar el tamaño de un editor visual (al dividir la ventana, por ejemplo), su desplazamiento no se transmite durante un instante. Se comprobó con los editores en dos columnas; la rueda del ratón y la barra de desplazamiento no las usan las pruebas.
- Recuento de palabras: se realiza línea por línea, sin el analizador de Markdown, para tener un coste bajo en documentos grandes. El código en línea (entre acentos graves) y las fórmulas en línea cuentan como las palabras que contienen; el texto dentro de etiquetas HTML cuenta. El tiempo de lectura es una estimación a 200 palabras por minuto, sin opción de otra velocidad.
- Fórmulas: una línea en blanco cierra una fórmula en líneas propias que aún no se había cerrado, y sus líneas quedan como texto (en la vista previa de VS Code, un `$$` sin pareja arrastra el resto del documento); por ello no hay líneas en blanco dentro de una fórmula. Una fórmula en línea con más de 4 mil caracteres, o cualquiera con más de 10 mil, aparece como texto. Una macro definida dentro de una fórmula (`\newcommand`, `\def`) solo aplica a ella: para todas, use `markdown.math.macros`. En la línea del marcador de una lista (`- $$`), una fórmula en líneas propias aparece como texto. Los mensajes de error de KaTeX están en inglés. Copiar un fragmento que contiene una fórmula copia su texto, no el dibujo.
- PlantUML: el dibujo utiliza la disposición propia de PlantUML, no la de Graphviz, por lo que puede diferir de lo que produce el PlantUML instalado en el equipo. De los accesorios de la biblioteca estándar solo se incluyen los temas, los emojis y los iconos OpenIconic; los demás (C4, por ejemplo) no están disponibles. Algunos tipos de diagrama no existen en este motor, y el error aparece en el lugar del dibujo. El texto de un dibujo de PlantUML no puede seleccionarse.
- Video: VS Code no reproduce WebM (VP8, VP9), AV1 ni MPEG-4 Part 2; H.264 en `.mp4` y `.mov` funciona. La prueba se hizo con videos sin audio.
- Arrastrar y soltar: no se aceptan archivos externos al proyecto. Pegar sí los acepta, y guarda el archivo.
- Pegar: deshacer no borra el archivo guardado. El audio entra como enlace, sin reproductor. En la conversión de texto con formato se pierden colores, fuentes y tamaños, las celdas combinadas de una tabla pasan a ser celdas vacías y las imágenes incrustadas en la página no se traen.
- Avisos de otras extensiones: no aparecen dentro de tablas, diagramas ni videos dibujados. El corrector ortográfico integrado en VS Code para campos de texto no se usa en el editor.
- Front matter: los comentarios no aparecen en la tabla; el YAML que no es un campo (referencias, tipos, grupos escritos en una sola línea, listas de grupos) se muestra tal como está escrito y se edita como texto; `yes`, `no`, `on` y `off` no se convierten en casillas de verificación; un valor escrito sin comillas pasa a ser leído por YAML como booleano, número o fecha cuando tiene esa forma.
- Notas al pie: mientras se edita, la nota aparece donde está escrita; reunidas al final del documento, tal como las muestra GitHub, quedan en el modo de lectura, en la página exportada, en el PDF y en la copia como texto con formato. Una nota a la que el texto no hace referencia y la segunda nota de una misma etiqueta quedan siempre donde están escritas. Reunidas en el modo de lectura, el cursor no alcanza las notas, y la búsqueda del editor sigue encontrando su texto en las líneas que no se muestran, sin tener qué enseñar; una cita dentro de una nota aparece sin la barra, y un encabezado, del tamaño del texto. En un documento muy largo, las notas escritas más allá de lo que ya ha leído el editor (lee cerca de 100 mil caracteres por delante de lo visible) entran en la lista final cuando se leen: al desplazar hasta allí o al hacer clic en una referencia, que ordena leer el documento hasta el final; si esa lectura tarda más de un segundo, el clic lleva al lugar donde está escrita la nota. Dentro de una nota, tablas, diagramas, fórmulas en líneas propias, videos y bloques HTML aparecen tal como están escritos, sin dibujo; en la página exportada y en la copia como texto con formato salen como en el resto del documento. Un bloque de código hecho solo con sangría, escrito justo debajo de una nota, pasa a ser un párrafo suyo, como en GitHub: separe ambos con otro párrafo o use un bloque entre acentos graves. Una nota escrita dentro de un bloque HTML o de una fórmula en líneas propias es texto del bloque, pero la referencia a ella sigue apareciendo como número. Con el teclado, **Ir a la nota al pie** aplica a la referencia o a la nota en la que está el cursor del texto: en una celda de tabla dibujada y en el modo de lectura, ir a la nota y volver se hace con el ratón. `F12` es la tecla que VS Code usa para ir a la definición; para otra, use los **Métodos abreviados de teclado** de VS Code (`ayvumd.goToFootnote`).
- Tabla de contenido: sigue lo que se escribe en este editor, poco menos de un segundo después de la última tecla. Lo que cambia por deshacer y rehacer, por otro editor del mismo archivo o por otro programa no la actualiza: queda para la siguiente tecla o para el comando. Tampoco se actualiza en el modo de lectura, en un documento de solo lectura ni en un documento que no se lee hasta el final en 30 ms: allí, use el comando. Deshacer justo después de una actualización automática deshace primero la actualización y solo después lo escrito; tras deshacer, la tabla de contenido no se vuelve a escribir sola. Entran los encabezados de todos los niveles, sin opción de limitar la profundidad. Marcas escritas dentro de una lista o de una cita no se reconocen. En un documento grande que el editor todavía está leyendo, el comando avisa y no escribe nada: basta ejecutarlo de nuevo acto seguido.
- Sugerencias al escribir: justo después del marcador de un elemento de lista, `/` no ofrece tabla, diagrama ni fórmula, y los comandos que insertan estos bloques los escriben debajo de la lista, fuera de ella: dentro del elemento van en una línea con sangría (véase [Sugerencias al escribir](#sugerencias-al-escribir)). La tabla de contenido se escribe siempre al principio de la línea, fuera de listas y citas. La lista de lenguajes solo aparece con el cursor al final de la primera palabra después de la marca del bloque, y contiene los lenguajes que resalta el editor: un nombre que no conoce no está en ella, pero puede escribirse. Para un archivo con espacios en el nombre, escriba el principio del nombre y elija de la lista: fuera de `<` y `>` el espacio cierra la dirección, y `%20` escrito manualmente no se compara con los nombres. Al empezar una nueva nota al pie, el cursor va a la nota, al final del documento; `Ctrl/Cmd+clic` en el número delante de ella vuelve a mostrar el punto del texto, y el cursor sigue en la nota hasta que haga clic donde quiera continuar.
- Tablas anchas: una palabra sin espacios (una dirección, un nombre con puntos) ensancha toda la columna y la tabla pasa a desplazarse lateralmente; las fechas y palabras con guion se parten en el guion. Con una celda abierta, una palabra escrita que no cabe en la columna se muestra partida hasta que se cierre la celda, y solo entonces se ensancha la columna. En una tabla que cabe en el ancho del texto, abrir una celda con un enlace de dirección larga sigue redistribuyendo las columnas mientras está abierta.
- Ordenar una tabla: `1,234` y `1.234` por sí solos pueden leerse de dos formas, y rige la convención del idioma de VS Code (en español o portugués, coma para decimales y punto para miles). Las fechas solo quedan ordenadas si se escriben con el año delante (`2024-03-01`). Las unidades no se convierten: `900 MB` va después de `1,5 GB`. Mover una columna en una tabla escrita sin las barras de los extremos reescribe los espacios de las dos celdas intercambiadas.
- Campos del front matter y celdas de tabla: con un campo abierto, `Ctrl/Cmd+Z` se queda en el campo y no deshace el documento. No se ha comprobado dentro de VS Code si la tecla deshace lo escrito en el campo; `Esc` descarta todo lo escrito en él. El historial del documento vuelve a aplicarse cuando se cierra el campo.
- Documentos muy grandes: la escritura se vuelve más lenta cuanto más texto hay antes del cursor. En un documento de 20 mil líneas cada letra tarda de 3 a 5 ms; con 100 mil líneas (3,4 MB), 5 ms en el medio y 23 ms al final del documento, más que un fotograma de pantalla. Casi todo ese tiempo corresponde al analizador de Markdown de la biblioteca del editor, que en cada cambio recorre todos los bloques que ya leyó (cerca de 3 ms en 20 mil líneas) y, al final de un documento de 100 mil líneas, agota los 20 ms de que dispone para ello. Lo que hace el editor por su cuenta en cada cambio (la lista de tablas, diagramas y secciones del documento, y el recuento de niveles del árbol, el límite de 2.000 niveles mencionado arriba) cuesta menos de 1 ms al final de un documento de 20 mil líneas (véase [Ligereza](#ligereza)). Justo después de saltar a un punto lejano de un documento de ese tamaño, las primeras letras tardan cerca de 22 ms cada una, hasta que el analizador llega a ese punto.
- Bloques de código: los colores llegan un instante después que el texto la primera vez que una página contiene un bloque en un lenguaje conocido, porque el archivo de los lenguajes se solicita solo entonces (en las mediciones llegó entre 40 y 100 ms después de la petición).
- Editor predeterminado: con el editor visual como predeterminado, cualquier acción que pida el archivo en una línea abre el documento al principio. Esto se comprobó con el comando de VS Code que abre un archivo en una línea; los clics en un resultado de búsqueda y en el panel Problemas usan la misma vía, pero no se probaron a mano.
- Cambio de editor: la posición se conserva mediante los botones y comandos de la extensión. **Volver a abrir el editor con…** y **Abrir con…**, de VS Code, no pasan por ella. Solo se traslada la selección principal: los demás cursores quedan atrás. Cuando la línea superior del editor de texto cae dentro de una tabla, un diagrama o un video, el editor visual muestra el dibujo entero, desde el principio.
- La búsqueda del editor sustituye a la búsqueda integrada de VS Code dentro de este editor.
- Idiomas: los textos en español, francés, alemán e italiano siguen el vocabulario de VS Code en esos idiomas, pero no han sido revisados por hablantes nativos.
- Probado en VS Code 1.147 y 1.148 para macOS (Apple Silicon). La extensión no tiene código nativo, por lo que el mismo paquete sirve para Windows, Linux y macOS, Intel o ARM; esas otras combinaciones aún no se han probado.

## Desarrollo

Requisitos: Node.js 22.12 o superior y npm.

```sh
npm run deps            # instala las dependencias (npm ci)
npm run typecheck       # comprobación de tipos
npm test                # pruebas unitarias
npm run test:coverage   # las mismas pruebas, con cobertura por cada archivo de src/
npm run build           # genera dist/ (desarrollo, con mapas de código)
npm run harness         # banco de pruebas: el editor en un navegador común, en http://127.0.0.1:5179/
npm run e2e             # pruebas dentro del VS Code instalado en el equipo
npm run package         # genera dist/ de producción y ayvumd-<versión>.vsix en esta carpeta
```

Para probar la extensión desde el código fuente, abra esta carpeta en VS Code y use **Ejecutar y depurar → Run Extension** (`F5`).

`AYVUMD_DIST` apunta la compilación, el banco de pruebas y las pruebas dentro de VS Code a otra carpeta de salida, sin tocar `dist/`. Sirve para trabajar mientras una ventana de VS Code está cargada desde `dist/`:

```sh
AYVUMD_DIST=/ruta/a/dist-dev npm run build
AYVUMD_DIST=/ruta/a/dist-dev npm run harness
AYVUMD_DIST=/ruta/a/dist-dev npm run e2e
```

Para instalar el paquete: **Extensiones → … → Instalar desde VSIX…**, o `code --install-extension ayvumd-<versión>.vsix`. Donde VS Code está gestionado por una organización que restringe las extensiones permitidas (`extensions.allowed`), rechaza el paquete hasta que la extensión entre en la lista.

### Pruebas

`npm test` ejecuta las pruebas unitarias, solo con Node. `npm run e2e` abre una ventana de VS Code con perfil y carpeta de extensiones propios, en una carpeta temporal, y ejercita el editor real: escritura, tablas (con mover, ordenar y el desplazamiento de las anchas), front matter, alertas, notas al pie, HTML y secciones plegables, tablas y listas escritas en HTML, bloques dentro de listas y citas, código anidado más allá de lo que colorea el editor, citas, listas y énfasis anidados en miles de niveles, tabla de contenido, secciones plegadas por los encabezados, lo que el menú del botón derecho recibe y ejecuta, recuento de palabras, desplazamiento sincronizado entre ambos editores y entre dos editores visuales, copia como texto con formato, exportación a HTML y a PDF, estructura del documento en la barra lateral, diagramas, fórmulas, enlaces, sugerencias al escribir, video, arrastrar, pegar, encabezados, avisos de otra extensión, pares y cursores, comandos, el editor predeterminado, el cambio entre ambos editores, guardado, cambios hechos por otro programa, un documento de 20 mil líneas y los textos en cada idioma. Sus ajustes, extensiones, ventanas abiertas y portapapeles no se tocan: lo que escriben las pruebas en configuración va al perfil desechable y a la carpeta temporal.

Las pruebas unitarias están escritas para no depender de la velocidad del equipo. Las que protegen frente a un texto diseñado para demorar (un patrón de archivos, un HTML, el texto de un arrastre) miden el tiempo de procesador que consumió la prueba, y no el de reloj, que en una máquina ocupada es casi todo espera. Y las que modifican un documento y comprueban qué hizo el editor con el cambio lo reaplican cuando el analizador de Markdown no terminó en el plazo que la biblioteca del editor le concede en cada cambio (20 ms): con el analizador retrasado, una sección cuya última línea fue escrita por otro editor del documento solo se reconoce después, y queda tal como dice su texto en lugar de abrirse (escrita aquí se abre de todos modos, porque el cursor está en ella).

| Comando | Qué hace |
|---|---|
| `npm run e2e` | Prueba la copia de trabajo (ejecute `npm run build` antes). |
| `npm run e2e -- --coverage` | Lo mismo, seguido de la cobertura del código que se ejecutó en VS Code y en la página del editor. |
| `npm run e2e -- --profile=carpeta` | Lo mismo, guardando en `carpeta` adónde va el tiempo de procesador de las páginas del editor: un archivo `.cpuprofile` (que abren las herramientas de desarrollo de Chromium) para el inicio de cada página y uno para cada tramo que marca una prueba, como la escritura en la prueba del documento grande. Los límites de tiempo quedan fuera, porque medir ralentiza. No se combina con `--coverage`. |
| `npm run e2e -- --vsix` | Prueba el paquete: comprueba qué hay en el `.vsix`, lo desempaqueta en una carpeta temporal y ejecuta las pruebas sobre esa copia. |
| `npm run e2e -- --vsix --install` | Lo mismo, sobre la copia que el propio VS Code instala en un perfil desechable. |
| `npm run e2e -- --only=palabras` | Ejecuta solo las pruebas cuyo nombre contiene esas palabras; varios fragmentos de nombres van separados por una barra vertical (`--only="un fragmento\|otro fragmento"`). |
| `npm run e2e -- --focus` | Espera, antes de las pruebas, a que la ventana de VS Code que se abre tenga el foco del sistema (haga clic en ella). |
| `npm run e2e -- --display=pointer` | Deja la ventana de pruebas donde la abre VS Code: en el monitor donde está el puntero del ratón. |
| `npm run e2e -- --keep` | Conserva la carpeta temporal (perfil y registros); con `--coverage`, guarda también un registro de lo que hicieron las páginas del editor. |
| `npm run e2e -- --trace` | Igual que `--keep`, con los registros más detallados de VS Code. |

Las pruebas de deshacer y rehacer y la de los atajos que VS Code reenvía al editor (`Ctrl/Cmd+Shift+O` y `Ctrl/Cmd+.`) necesitan que la ventana de pruebas tenga el foco del sistema, porque VS Code dirige esos comandos y esas teclas según el foco del teclado. Sin el foco se omiten, y el resultado indica cuántas se omitieron; con `--focus` y un clic en la ventana, se ejecutan.

La prueba del documento grande anota, al final de la ejecución, cuánto tardó en abrirse y cuánto tarda cada letra escrita al principio, en el medio y al final, y falla si una letra supera los 16 ms. Una medición por encima del límite se repite una vez antes de dar fallo: justo después de saltar al medio o al final, las primeras letras esperan a que el analizador de Markdown llegue a ese punto (la biblioteca del editor dedica hasta 20 ms a ello en cada cambio, y la medición ronda los 22 ms), y otro programa ocupando el equipo también la retrasa. La anotación indica cuándo ocurrió esto y si la ventana de pruebas estaba detrás de otra. Para medir otro tamaño, sin esos límites: `MVE_E2E_LONG_LINES=100000 npm run e2e -- --only="long document"`.

La prueba de carga de la página abre y cierra seis veces dos documentos pequeños, uno solo de texto y otro con un bloque de código, y anota, contados desde el inicio de la carga, cuándo llegó el script de la página, cuándo terminó de ejecutarse y cuándo apareció el documento: la primera vez por separado y la mediana de las otras cinco. Una página se reconstruye cada vez que aparece su pestaña, así que eso es lo que cuesta un cambio de pestaña.

La ventana de pruebas también necesita estarse dibujando. Si está minimizada, oculta o en otro escritorio (detrás de una aplicación a pantalla completa, por ejemplo), VS Code no asigna tamaño al editor, y las pruebas que comprueban la posición de los elementos en la página no tienen qué comprobar. Una prueba que se detiene en esa condición se cuenta como omitida, con el motivo; para una ejecución completa, deje la ventana visible.

Lo que se hace en la ventana de pruebas con el ratón o el teclado llega a los editores que se están probando: desplazar, hacer clic o escribir en ella durante una ejecución puede hacer fallar una prueba sin que haya ningún defecto (la de desplazamiento sincronizado, por ejemplo, comprueba dónde está cada editor en cada paso). VS Code abre una ventana que ejecuta pruebas en el monitor donde está el puntero del ratón, y no acepta otro lugar para ella, ni por configuración ni por línea de comandos. Por ello, en un Mac que tiene pantalla propia y otro monitor (un portátil con monitor externo), el script traslada la ventana a ese otro monitor en cuanto nace, fuera del camino de quien usa el equipo y siempre al mismo tamaño (1440 × 900, o lo que quepa), y la salida indica en qué monitor quedó. Para ello, el VS Code de pruebas se inicia con `--remote-debugging-pipe`: el protocolo de depuración de Chromium mediante dos tuberías que solo ve el script, sin abrir puerto. Con `--coverage`, que ya abre un puerto de depuración en `127.0.0.1`, la ventana se mueve por ese puerto, porque VS Code, al recibir ambos, solo abre las tuberías. La página solo traslada su propia ventana a otro monitor con el permiso de gestión de ventanas, que se concede por el tiempo de la petición y se retira acto seguido. Con un solo monitor, en un equipo sin pantalla propia, en Windows y en Linux, la ventana queda donde la abrió VS Code; `--display=pointer` pide eso en cualquier caso.

Lo que las pruebas dentro de VS Code no alcanzan:

- **Arrastre real.** Las pruebas entregan al editor el mismo contenido que el Explorador de VS Code y un navegador ponen en un arrastre, pero quien suelta es la prueba, no el ratón.
- **Pegado real.** Del mismo modo, las pruebas entregan al editor el evento de pegado con el texto, el texto con formato y los archivos que tendría un portapapeles. No pulsan `Ctrl/Cmd+V` con una captura de pantalla copiada por el sistema.
- **Ratón y teclado reales en las tablas y en el front matter.** Las pruebas entregan a la página los eventos de clic y de tecla, y escriben con el comando de insertar texto del navegador. Lo que depende del foco real (hacer clic fuera de un campo para guardarlo, `Enter` saltando de línea en un texto multilínea, `Espacio` en una casilla de verificación, `Enter` en una entrada del menú) se comprobó manualmente en el banco de pruebas, en un navegador, y no dentro de VS Code. Lo mismo aplica al clic en el número de una nota al pie: con el ratón real, solo en el banco de pruebas. Y a la lista de sugerencias: dentro de VS Code las pruebas escriben, entregan a la página las teclas que recorren la lista y la solicitan (`Ctrl+Espacio` incluida) y comprueban qué muestra y escribe; con el teclado real, solo en el banco de pruebas. No se ha comprobado si el sistema operativo o VS Code interceptan `Ctrl+Espacio` antes de que la tecla llegue a la página. Lo mismo aplica a `Alt+↑` y `Alt+↓` en una celda de tabla: dentro de VS Code las pruebas entregan esas teclas a la página; pulsadas de verdad, solo en el banco de pruebas, en un navegador en macOS.
- **El teclado de otros sistemas.** Las pruebas entregan a la página las teclas de plegar y desplegar una sección tal como las envía el teclado del sistema en el que se ejecutan. Para los demás sistemas está el banco de pruebas: abierto como `http://127.0.0.1:5179/?platform=Win32` (o `?platform=Linux%20x86_64`), la página se declara de ese sistema y el editor pasa a usar sus teclas. Así se comprobaron con las teclas que envían un teclado estadounidense y un teclado brasileño (ABNT2) en Windows y en Linux. Es una simulación: en un Windows y un Linux reales no se han pulsado.
- **El cuadro de guardado y el navegador.** Al exportar a HTML y al guardar un diagrama como imagen, la prueba indica a la extensión dónde guardar, en lugar de quien respondería al cuadro de guardado de VS Code, y comprueba el archivo grabado: no se abre el cuadro ni se pulsa el botón que abre la página en el navegador. En el diagrama ampliado, las pruebas pulsan los botones y entregan las teclas a la página; la rueda del ratón, el gesto de pinza y el arrastre se comprobaron manualmente en el banco de pruebas. Las imágenes y los dibujos de la página los carga la prueba en la propia página del editor, no en un navegador.
- **El navegador que genera el PDF.** Una prueba coloca en lugar del navegador un programa ficticio que registra cómo fue llamado, guarda la página que recibió y graba un PDF suyo: así se comprueban las opciones de la llamada, la página, la carpeta temporal (que desaparece al final), el tamaño de papel de la configuración, el navegador que falla y el equipo sin navegador. Otra prueba usa el navegador real, cuando el equipo tiene uno (aquí, Chrome), y comprueba el PDF generado: el título, el enlace web y que no quedara en él ninguna ruta del equipo; sin navegador, esa prueba se omite. Ambas indican a la extensión dónde guardar: no se abre el cuadro de guardado ni se pulsa el botón de abrir el PDF. En Windows se omite la primera, porque el programa ficticio es un script de shell. La apariencia de las páginas se comprobó manualmente sobre una muestra.
- **La vista de la estructura.** Lo que muestra la vista y qué encabezado selecciona se calcula fuera de VS Code (`structureModel.ts`) y se comprueba mediante pruebas unitarias, incluida la espera por la pausa al escribir. Dentro de VS Code, las pruebas leen lo que la vista le entrega (los encabezados, la sangría, el mensaje, el encabezado seleccionado) y ejecutan el comando de un encabezado como lo haría un clic. El árbol dibujado por VS Code en la barra lateral, y el clic en él, no se abren para verlos.
- **Texto anidado en miles de niveles.** El punto en que se agota la pila depende del equipo. Con la pila de Node, de cerca de 1 MB, las pruebas unitarias reproducen los fallos que contienen los límites: lo que colorea el código atraviesa poco menos de 4.000 niveles, y el límite del documento es la mitad de eso. El margen es ese, del doble: con la mitad de pila, un documento en el límite podría quedar ya sin colorear. El analizador de Markdown de la biblioteca del editor se agota antes que el coloreado: con esa pila, no lee un párrafo con énfasis anidado entre 2.200 y 2.400 veces cuando es lo primero que lee el programa (tras haber leído bastante, llega más lejos). El efecto es el mismo que el del límite: el documento aparece como texto plano, y el texto leído de una sola vez (en la exportación, en la copia, en los encabezados de otro archivo) va tal como está escrito. Por eso las pruebas solo afirman que un texto se lee hasta 1.500 niveles de énfasis; por encima de eso, afirman que nada falla. En la ventana de pruebas de VS Code de este Mac la pila es mayor, y allí las pruebas comprueban los límites en sí (100 bloques, 32 niveles dibujados, 1.500 en el código, 2.000 en el documento), que no dependen de ella. Cada límite se retiró una vez para ver fallar sus pruebas: sin los dos del documento, un párrafo con énfasis anidado 2.400 veces dejaba el editor sin respuesta.
- **Otra extensión real.** Los avisos y las correcciones proceden de un corrector ortográfico ficticio creado por la prueba con la misma interfaz que usan las extensiones.
- **Área de trabajo que no es de confianza.** La ventana de pruebas confía en la carpeta. La regla que impide guardar fuera del área de trabajo se comprueba en las pruebas unitarias.
- **Menús.** Las pruebas ejecutan ambos comandos de editor predeterminado y comprueban la configuración y el editor en el que se abre un archivo. Cuál de los dos aparece en el menú y en la paleta lo decide VS Code a partir de una condición del manifiesto, y las pruebas no lo abren para verlo. Lo mismo aplica al menú del botón derecho, que es de VS Code y las pruebas no abren. Comprueban ambos extremos: lo que la página comunica a VS Code sobre el punto del clic (en el texto, en una tabla, sobre un enlace, en modo de lectura) y lo que hacen los comandos del menú con lo que VS Code les entrega; las condiciones de cada entrada se comprueban en el manifiesto, en las pruebas unitarias. El clic con el botón derecho real se hizo solo en el banco de pruebas, en un navegador en macOS.
- **El portapapeles real.** Las pruebas no escriben en él: pertenece a quien usa el equipo. Para **Copiar como texto con formato**, hacen a la página la pregunta que hace el navegador al copiar y comprueban qué responde (el texto con formato, el Markdown y la marca de que ambos van juntos), que la selección de la página vuelve a ser la anterior y que VS Code concede a la página el permiso de escribir en el portapapeles. La copia en sí, desde el menú o la Paleta, y el pegado en otro programa quedan para quien lo usa.
- **Desplazamiento con el ratón.** Las pruebas desplazan el editor de texto pidiendo a VS Code que muestre una línea y el editor visual pidiendo lo mismo a la página, y comprueban dónde se detiene el otro: la línea exacta, en ambos sentidos, con la configuración de fábrica de VS Code (encabezados fijos activados). El cálculo que lleva al editor de texto a la línea exacta (`screenRows.ts`) se comprueba en las pruebas unitarias frente a un editor ficticio que divide las líneas como VS Code, con miles de documentos y anchos aleatorios. La rueda del ratón, el teclado y la barra de desplazamiento no se utilizan.
- **Atajos de dos teclas.** `Ctrl/Cmd+K Ctrl/Cmd+0` y `Ctrl/Cmd+K Ctrl/Cmd+J` los entrega VS Code según el foco del teclado. Las pruebas ejecutan ambos comandos y comprueban, en el manifiesto, las teclas y la condición de cada uno; las teclas no se pulsan.
- **VS Code en otro idioma.** La ventana de pruebas no tiene paquetes de idioma, por lo que queda en inglés. Las pruebas hacen que la extensión elija cada idioma como si VS Code estuviera en él y comprueban los textos en la página y en las listas. Los títulos de los comandos, que VS Code traduce a partir de `package.nls.<idioma>.json`, se comprueban solo en los archivos: mismas claves, nada vacío. Que VS Code acepta `"locale": "es-co"` y sigue en español se comprobó en su código, no en una ventana en español.

### Ligereza

La página del editor se reconstruye cada vez que aparece su pestaña (VS Code no la conserva mientras la pestaña está oculta), así que lo que carga la página se paga en cada cambio de pestaña; y lo que hace el editor en cada cambio se paga en cada letra escrita. Qué hace el editor para pesar poco en ambas cuentas:

- **La página carga solo el editor.** El script de la página (`webview.js`) ocupa 0,9 MB. Los lenguajes de los bloques de código (más de cien, 1,05 MB) están en `languages.js`, que la página solicita solo cuando el documento tiene un bloque de código en un lenguaje conocido, con el documento ya en pantalla. Mermaid, PlantUML y KaTeX también son archivos aparte, solicitados solo cuando el documento tiene un diagrama o una fórmula. Los dos scripts se compilan por separado, y lo que un lenguaje utiliza del editor debe ser la misma copia que usa el editor; por ello la página entrega a `languages.js`, al cargarlo, los paquetes que compartirían ambos. La compilación detecta cuáles son, y se detiene si alguno queda en los dos.
- **En cada cambio, solo las líneas alcanzadas se leen de nuevo.** Las tablas, diagramas, fórmulas, HTML y secciones del documento no se vuelven a buscar en todo el documento: siguen valiendo los que ya se habían encontrado, desplazados adonde están ahora, y se vuelve a leer solo el fragmento que cambió (`scanBlocks`, en `src/webview/livePreview/blocks.ts`). El fragmento se localiza comparando lo que tenía antes el documento con lo que tiene ahora: los bloques que el analizador no rehízo son los mismos objetos. Una prueba modifica documentos de tres mil maneras y compara, en cada una, con la lectura del documento completo.
- **Los colores van directos a los bloques que están en pantalla.** La biblioteca que aplica los colores recorre el árbol del documento desde el primer bloque hasta los de la pantalla, en cada cambio y en cada desplazamiento: cerca del final de un documento de 20 mil líneas son diez mil pasos. El editor llega a los bloques de la pantalla por su posición y entrega cada uno a esa misma biblioteca (`src/webview/colouring.ts`), de modo que los colores son los que ella da; una prueba comprueba esto para fragmentos cualesquiera de un documento.
- **El recuento de niveles del árbol** (la protección frente a documentos demasiado profundos, en `src/shared/parseGuard.ts`) reconoce los bloques por el orden en que los vio en el recuento anterior, antes de buscar cada uno en una tabla.

Medido en el mismo equipo, con la compilación anterior y la posterior probadas en ejecuciones alternas (`npm run e2e -- --only="the page of an editor|a long document"`), dos ejecuciones de cada una, con la ventana de pruebas detrás de otra:

| | Antes | Después |
|---|---|---|
| Script que carga toda página | 1.904 KB | 899 KB |
| Letra escrita al final de un documento de 20 mil líneas (669 KB) | 7,1 y 7,2 ms | 4,6 y 4,3 ms |
| Letra escrita en el medio | 6,9 y 6,2 ms | 5,2 y 4,6 ms |
| Letra escrita al principio | 2,9 y 3,0 ms | 2,6 y 3,2 ms |
| Página lista, documento de 20 mil líneas | 84 y 98 ms | 71 y 81 ms |
| Página lista, documento pequeño solo de texto (mediana de cinco cargas) | 72 y 86 ms | 69 y 85 ms |
| Página lista, documento pequeño con un bloque de código | 66 y 79 ms | 61 y 54 ms |

Lo que no muestran estas mediciones: la carga de una página pequeña casi no cambió. El script llega a la página en 20 a 50 ms, más por la vía que sigue VS Code para entregar un archivo que por su tamaño; cargar menos de la mitad ahorra al navegador leer y mantener en memoria un megabyte de código fuente en cada página (esto no se midió), y poco tiempo. El paquete no quedó más pequeño: ambos scripts juntos suman 47 KB más de lo que tenía el script único, porque la página guarda enteros los paquetes que entrega a los lenguajes. Y al final de un documento de 100 mil líneas una letra sigue tardando 23 ms, porque allí el analizador de la biblioteca consume por sí solo los 20 ms que tiene en cada cambio.

Al final de un documento de 20 mil líneas, de los cerca de 4,5 ms de una letra casi 3 ms pertenecen al analizador de Markdown de la biblioteca, que reutiliza los bloques que no cambiaron pero pasa por todos ellos, y el resto corresponde a dibujar la línea. `npm run e2e -- --profile=carpeta` muestra esta cuenta función por función.

### Estructura

| Carpeta | Contenido |
|---|---|
| `src/extension.ts`, `src/host/` | Parte que se ejecuta en VS Code: registra el editor, sincroniza el documento, abre enlaces, elige el idioma, construye lo que entra al soltar un arrastre, guarda los archivos pegados, indica al editor qué hay en una carpeta del proyecto y qué secciones tiene un documento, retransmite los avisos de otras extensiones, lleva la posición de un editor a otro, mantiene sincronizado el desplazamiento de ambos, cuenta las palabras para la barra de estado, muestra la estructura del documento en la barra lateral (`structureView.ts`, con lo que no depende de VS Code en `structureModel.ts`), ejecuta el navegador que genera el PDF (`pdf.ts`, el único archivo que inicia otro programa) y escribe, previa petición, el editor predeterminado de los archivos Markdown. |
| `src/webview/` | El editor en sí (CodeMirror 6), que se ejecuta dentro de la página del editor. |
| `src/shared/` | Lo que comparten ambas partes: el protocolo de mensajes, los textos, las anclas de los encabezados, el Markdown que ambas leen (`syntax.ts`), con la sintaxis de las notas al pie, la de las fórmulas y el límite de bloques dentro de bloques (`nesting.ts`), la protección de los analizadores (`parseGuard.ts`), la escritura de Markdown, la escritura de bytes como texto, el recuento de palabras, el punto del documento que muestran juntos ambos editores, el cálculo de las líneas de pantalla que lleva el editor de texto a la línea exacta (`screenRows.ts`) y el emparejamiento de marcas de énfasis en tiempo proporcional al tamaño del texto (`markPairing.ts`). |
| `test/` | Pruebas unitarias, pruebas dentro de VS Code (`test/e2e`) y el banco de pruebas (`test/harness`). |
| `scripts/` | Compilación, pruebas, empaquetado y generación del icono, solo con Node. |
| `l10n/`, `package.nls*.json` | Las traducciones: textos usados por el código y textos del manifiesto. |
| `dist/` | Generado por la compilación: `extension.js` (la parte de VS Code), `webview.js` y `webview.css` (el editor), `languages.js` (los lenguajes de los bloques de código, cargados solo cuando el documento tiene un bloque en un lenguaje conocido), `mermaid.js` y `plantuml/` (los motores de diagramas, cargados solo cuando el documento tiene un diagrama de ese lenguaje) y `katex.js` (la biblioteca de las fórmulas, con la hoja de estilos y las fuentes dentro, cargada solo cuando el documento tiene una fórmula). |

El documento de VS Code es la única fuente de la verdad. El editor mantiene una copia y ambas partes intercambian solo los cambios; cuando se cruzan dos cambios (usted escribiendo mientras otro programa modifica el archivo), el suyo se reaplica sobre el otro, sin perder lo escrito.

Un archivo pegado pasa de la página a la extensión en bytes. VS Code solo los entrega así a una extensión instalada; ejecutándose desde el código fuente, con `dist` en un enlace simbólico (véase abajo), los convierte en texto por el camino. La página detecta cuál es el caso con un byte de prueba en el primer mensaje y, cuando los bytes no llegan como bytes, envía los archivos en base64.

La página del editor carga pocos archivos deliberadamente. VS Code entrega los archivos de las páginas de extensiones mediante una cola con un número limitado de peticiones simultáneas, y las peticiones de una página cerrada a mitad de carga siguen ocupando la cola durante un tiempo. Con la biblioteca de diagramas dividida en decenas de archivos, cambiar de pestaña mientras cargaba un diagrama dejaba el siguiente editor en blanco durante varios segundos. Por ello cada script es un único archivo, y la biblioteca de las fórmulas lleva dentro su hoja de estilos y sus veinte fuentes. Si aun así la página no arranca, la extensión lo detecta y la vuelve a cargar, hasta tres veces.

### Traducciones

Los textos están en inglés en el código. Cada traducción es un archivo JSON con el texto en inglés como clave:

| Archivo | Contenido |
|---|---|
| `package.nls.json` | Textos del manifiesto en inglés: títulos de los comandos y descripciones de las opciones de configuración. |
| `package.nls.<idioma>.json` | Los mismos textos en `pt-br`, `es`, `fr`, `de` e `it`. VS Code elige el archivo. |
| `l10n/bundle.l10n.<idioma>.json` | Todos los textos usados por el código, en `pt-br`, `es`, `fr`, `de` e `it`. |
| `l10n/bundle.l10n.es-<país>.json` | Solo lo que el español de ese país dice de otro modo; el resto procede de `bundle.l10n.es.json`. |

En el código, un texto se solicita con `l10n.t('Texto en inglés')`, desde `src/host/l10n.ts`; los textos de la página del editor están en `src/shared/strings.ts` y llegan a ella ya traducidos. El formato de los archivos es el de las traducciones de VS Code, pero quien los lee es la extensión y no `vscode.l10n`: VS Code cargaría un único archivo, el del idioma de visualización, sin distinguir los países del español. La selección del idioma y del país está en `src/host/locale.ts`.

Para cambiar o añadir un texto, modifique el código y todos los archivos `bundle.l10n` completos; en los archivos por país, solo si ese país lo dice diferente. `npm test` comprueba que cada traducción tenga todos los textos y ninguno de más, que los marcadores (`{0}`, `$`) se hayan conservado, que un archivo por país solo contenga diferencias y que no haya caracteres invisibles (un espacio duro se escribe como `\u00a0`).

### Proyecto en carpeta sincronizada con la nube

Si el proyecto está en una carpeta sincronizada (iCloud, Google Drive, OneDrive), deje `node_modules` y `dist` fuera de ella: cree ambas carpetas en otro lugar y, en el proyecto, enlaces simbólicos con esos nombres. `npm run deps` detecta el enlace e instala en su destino. En esa disposición no ejecute `npm install` ni `npm ci` directamente en la carpeta del proyecto, porque sustituirían el enlace por una carpeta real.

### Antes de publicar

El `publisher` en `package.json` es `flaviomauro` y la licencia es MIT (archivo `LICENSE`). El paso a paso para publicar en Open VSX está en [OPENVSX.md](OPENVSX.md).

## Componentes de terceros

El paquete incluye código de bibliotecas de código abierto (CodeMirror, Lezer, Mermaid, PlantUML, KaTeX y sus dependencias) y las fuentes de KaTeX, que tienen su propia licencia (SIL Open Font License 1.1). La lista completa, con las licencias, se incluye en `dist/THIRD_PARTY_NOTICES.txt` dentro del paquete.
