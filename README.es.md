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

**Ayvu** (pronunciado *ai-VÚ*) proviene de la lengua y cosmología guaraní mbyá (*Ayvú Rapyta*), hablada por un pueblo indígena de Brasil. Significa **palabra**, **lenguaje** y **alma**, y representa la esencia fundamental de la expresión humana. Creado en Brasil, **AyvuMD** lleva ese enfoque a Markdown: transformar el texto plano en una experiencia de escritura clara, visual y fluida.

---

**AyvuMD** es un editor y lector visual de Markdown para VS Code y editores compatibles con Open VSX. Tus archivos siguen siendo Markdown puro: la extensión solo cambia la forma en que los ves y los editas, sin reescribir nunca el texto que no tocas.

## Características

### Edición visual y vista previa en vivo
- **Vista previa en vivo mientras escribes:** Los encabezados, negritas, cursivas, listas, citas, enlaces, imágenes y bloques de código se renderizan en línea. Los caracteres de marcado (`#`, `**`, `[ ]( )`) permanecen ocultos y reaparecen solo donde está tu cursor.
- **Tablas editables:** Haz clic en cualquier celda para editar; usa `Tab` y `Enter` para navegar; usa el menú `⋯` para insertar, mover o eliminar filas o columnas, ordenar y cambiar la alineación.
- **Front matter YAML campo por campo:** Edita las propiedades en una tabla limpia con casillas de verificación para valores booleanos y un menú `⋯` para agregar o quitar campos.
- **Alertas y notas al pie:** Admite llamadas `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` y `[!CAUTION]`, además de notas al pie clicables `[^1]` reunidas al final en el modo de lectura y en las exportaciones.
- **HTML común y contenido multimedia:** Renderiza `<kbd>`, `<sub>`, `<sup>`, `<br>`, `<img width>`, párrafos centrados, `<table>` (incluidos `colspan`/`rowspan`), `<ul>`, `<ol>`, `<details>` y reproductores de `<video>`, incluso dentro de listas y citas.
- **Sensación de editor de texto:** Cierre automático de corchetes y paréntesis, ajuste sobre texto seleccionado, múltiples cursores, cambio a modo de lectura y alternancia de tema claro/oscuro.

### Diagramas y matemáticas
- **Mermaid y PlantUML:** Los bloques ` ```mermaid ` y ` ```plantuml ` se renderizan en línea. Haz clic para editar con vista previa en vivo, ampliar o exportar como PNG/SVG.
- **Fórmulas matemáticas:** Las fórmulas en línea `$…$` y en bloque `$$…$$` / ` ```math ` se renderizan con KaTeX siguiendo las reglas de vista previa de VS Code.

### Productividad y navegación
- **Sugerencias inteligentes:** Escribe `/` al principio de una línea para acceder a los comandos de bloque, `[` o `(` para archivos del proyecto y `#encabezados`, `[^` para notas al pie y ```` ``` ```` para lenguajes de código.
- **Arrastrar, soltar y pegar:** Suelta o pega imágenes y capturas de pantalla (guardadas junto al documento), videos, URL sobre texto seleccionado o HTML enriquecido de páginas web y hojas de cálculo convertido limpiamente a Markdown.
- **Navegación y esquema:** Vista de Estructura del documento en el Explorador, `Ctrl/Cmd+Shift+O` para ir a un encabezado, plegado de encabezados en el margen, desplazamiento sincronizado con el editor de texto, conteo de palabras y tiempo de lectura en la barra de estado, y actualización automática de la tabla de contenido.
- **Diagnósticos y correcciones rápidas:** El corrector ortográfico y los diagnósticos del analizador aparecen subrayados con correcciones rápidas mediante `Ctrl/Cmd+.`.

### Exportación y uso compartido
- **Copiar como texto con formato:** Copia selecciones o el documento completo listo para pegar en correos electrónicos, documentos o chats.
- **Exportar a HTML:** HTML autónomo de una sola página con imágenes, diagramas, fórmulas y resaltado de sintaxis integrados.
- **Exportar a PDF:** Generación de PDF sin ventana usando el navegador instalado localmente (Chrome, Edge, Chromium o Brave) sin dependencias adicionales.

## Primeros pasos

1. Abre cualquier archivo `.md`.
2. Haz clic en el botón **Abrir en el editor visual** en la barra de título del editor o ejecuta **AyvuMD: Abrir en el editor visual** desde la paleta de comandos.
3. Haz clic en **Abrir en el editor de texto** en cualquier momento para volver atrás (ambos pueden estar abiertos lado a lado con desplazamiento sincronizado).

### Establecer como editor predeterminado (opcional)

Ejecuta **AyvuMD: Abrir los archivos Markdown en el editor visual de forma predeterminada** desde la paleta de comandos (o **Abrir los archivos Markdown en el editor de texto de forma predeterminada** para revertirlo). O agrega lo siguiente a tu `settings.json` de usuario:

```json
"workbench.editorAssociations": {
  "*.md": "ayvumd.editor"
}
```

## Configuraciones clave

| Configuración | Valor predeterminado | Descripción |
|---|---|---|
| `ayvumd.defaultMode` | `"edit"` | Modo inicial (`"edit"` o `"read"`) al abrir un archivo. |
| `ayvumd.contentWidth` | `900` | Ancho máximo del contenido en píxeles (`0` para ancho completo). |
| `ayvumd.allowRemoteImages` | `false` | Permitir la carga de imágenes remotas `https://` en el editor y en las exportaciones. |
| `ayvumd.pasteAsMarkdown` | `true` | Convertir el HTML o texto enriquecido pegado a Markdown. |
| `ayvumd.slashCommands` | `true` | Mostrar el menú de inserción `/` al principio de una línea. |
| `ayvumd.updateTableOfContents` | `true` | Mantener actualizados automáticamente los bloques de tabla de contenido. |
| `ayvumd.pdfPaperSize` | `"A4"` | Tamaño de papel para la exportación a PDF (`"A4"` o `"Letter"`). |
| `ayvumd.pdfBrowserPath` | `""` | Ruta personalizada del navegador para exportar a PDF (solo configuración a nivel de usuario). |

## Idiomas

Disponible en **English**, **Português (Brasil)**, **Español** (con 7 variantes regionales), **Français**, **Deutsch** e **Italiano**, adaptándose automáticamente al idioma de visualización de VS Code.

## Privacidad y seguridad

- Se ejecuta con una Política de Seguridad de Contenido (CSP) estricta en la vista web (`default-src 'none'`, scripts restringidos por nonce, sin `eval`, sin red).
- Las imágenes remotas están **desactivadas de forma predeterminada** (`ayvumd.allowRemoteImages: false`) y nunca se carga `http:` sin cifrar en las exportaciones.
- Se bloquean los enlaces a `command:`, `vscode:`, `file:` y `javascript:`.
- La exportación a PDF se ejecuta sin ventana, con la red desactivada (salvo que se habiliten las imágenes remotas) y en un directorio temporal privado.

Consulta [SECURITY.md](SECURITY.md) para conocer el modelo de seguridad completo y cómo informar vulnerabilidades.

## Documentación y contribución

- [Limitaciones conocidas](docs/LIMITATIONS.md) — casos extremos y detalles específicos de cada plataforma.
- [Guía de contribución](CONTRIBUTING.md) — compilación, ejecución de pruebas unitarias y E2E, banco de pruebas y traducciones.
- [Publicación en Open VSX](OPENVSX.md) — instrucciones de empaquetado y publicación.
- [Registro de cambios](CHANGELOG.md) — historial de versiones.
- [Licencia](LICENSE) — Licencia MIT.

## Apoya a AyvuMD

AyvuMD es gratuito y de código abierto. Si te ahorra tiempo, considera apoyar su desarrollo a través de [GitHub Sponsors](https://github.com/sponsors/flaviomauro) o visitar la [página del proyecto](https://flaviomauro.github.io/ayvumd/).

Incluye componentes de terceros de código abierto (CodeMirror, Lezer, Mermaid, PlantUML, KaTeX); los avisos completos están incluidos en `dist/THIRD_PARTY_NOTICES.txt`.
