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

## Por que "AyvuMD"?

**Ayvu** (pronuncia-se *ai-VÚ*) vem da língua e cosmologia Guarani Mbyá (*Ayvú Rapyta*), falada por um povo indígena no Brasil. Significa **palavra**, **linguagem** e **alma** — representando a essência fundamental da expressão humana. Criado no Brasil, o **AyvuMD** traz esse foco para o Markdown: transformando texto puro em uma experiência de escrita clara, visual e fluida.

---

O **AyvuMD** é um editor e leitor visual de Markdown para o VS Code e editores compatíveis com o Open VSX. Seus arquivos continuam sendo Markdown puro — a extensão apenas muda a forma como você os visualiza e edita, sem nunca reescrever o texto que não foi tocado.

## Recursos

### Edição Visual e Pré-visualização em Tempo Real
- **Pré-visualização enquanto você digita:** Títulos, negrito, itálico, listas, citações, links, imagens e blocos de código são renderizados na própria linha. Os caracteres de marcação (`#`, `**`, `[ ]( )`) ficam ocultos e reaparecem apenas onde está o seu cursor.
- **Tabelas editáveis:** Clique em qualquer célula para editar; use `Tab` e `Enter` para navegar; use o menu `⋯` para inserir, mover ou excluir linhas/colunas, ordenar e alterar o alinhamento.
- **YAML front matter campo a campo:** Edite propriedades em uma tabela limpa com caixas de seleção para valores booleanos e um menu `⋯` para adicionar ou remover campos.
- **Alertas e notas de rodapé:** Suporta blocos de destaque `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` e `[!CAUTION]`, além de notas de rodapé clicáveis `[^1]` reunidas no final no modo de leitura e nas exportações.
- **HTML comum e mídia:** Renderiza `<kbd>`, `<sub>`, `<sup>`, `<br>`, `<img width>`, parágrafos centralizados, `<table>` (incluindo `colspan`/`rowspan`), `<ul>`, `<ol>`, `<details>` e players `<video>` — inclusive dentro de listas e citações.
- **Experiência de editor de texto:** Fechamento automático de colchetes e aspas, envolvimento de seleção, múltiplos cursores, alternância para modo leitura e alternância entre tema claro e escuro.

### Diagramas e Fórmulas Matemáticas
- **Mermaid e PlantUML:** Blocos ` ```mermaid ` e ` ```plantuml ` são renderizados no lugar. Clique para editar com pré-visualização em tempo real, ampliar ou exportar como PNG/SVG.
- **Fórmulas matemáticas:** Expressões na linha `$…$` e blocos `$$…$$` / ` ```math ` são renderizados com KaTeX seguindo as regras de pré-visualização do VS Code.

### Produtividade e Navegação
- **Sugestões inteligentes:** Digite `/` no início de uma linha para comandos de bloco, `[` ou `(` para arquivos do projeto e `#títulos`, `[^` para notas de rodapé e ```` ``` ```` para linguagens de código.
- **Arrastar, soltar e colar:** Solte ou cole imagens e capturas de tela (salvas ao lado do documento), vídeos, URLs sobre texto selecionado ou HTML rico de páginas da web e planilhas convertido de forma limpa para Markdown.
- **Navegação e estrutura:** Visualização **Estrutura do Documento** no Explorador, `Ctrl/Cmd+Shift+O` para ir para títulos, recolhimento de títulos na margem, rolagem sincronizada com o editor de texto, contagem de palavras e tempo de leitura na barra de status e atualização automática do Sumário.
- **Diagnósticos e correções rápidas:** Diagnósticos de corretor ortográfico e linter aparecem sublinhados com correções rápidas via `Ctrl/Cmd+.`.

### Exportação e Compartilhamento
- **Copiar como texto formatado:** Copie seleções ou o documento inteiro prontos para colar em e-mails, documentos ou chats.
- **Exportar para HTML:** HTML autônomo em página única com imagens incorporadas, diagramas, fórmulas e destaque de sintaxe.
- **Exportar para PDF:** Geração de PDF em modo headless usando seu navegador instalado localmente (Chrome, Edge, Chromium ou Brave), sem dependências extras.

## Primeiros Passos

1. Abra qualquer arquivo `.md`.
2. Clique no botão **Abrir no Editor Visual** na barra de título do editor ou execute **AyvuMD: Abrir no Editor Visual** na Paleta de Comandos.
3. Clique em **Abrir no Editor de Texto** a qualquer momento para voltar (ambos podem ficar abertos lado a lado com rolagem sincronizada).

### Definir como Editor Padrão (Opcional)

Execute **AyvuMD: Abrir Arquivos Markdown no Editor Visual por Padrão** na Paleta de Comandos (ou **Abrir Arquivos Markdown no Editor de Texto por Padrão** para reverter). Ou adicione ao seu `settings.json` de usuário:

```json
"workbench.editorAssociations": {
  "*.md": "ayvumd.editor"
}
```

## Principais Configurações

| Configuração | Padrão | Descrição |
|---|---|---|
| `ayvumd.defaultMode` | `"edit"` | Modo inicial (`"edit"` ou `"read"`) ao abrir um arquivo. |
| `ayvumd.contentWidth` | `900` | Largura máxima do conteúdo em pixels (`0` para largura total). |
| `ayvumd.allowRemoteImages` | `false` | Permitir o carregamento de imagens remotas `https://` no editor e nas exportações. |
| `ayvumd.pasteAsMarkdown` | `true` | Converter HTML/texto formatado colado para Markdown. |
| `ayvumd.slashCommands` | `true` | Exibir o menu de inserção `/` no início de uma linha. |
| `ayvumd.updateTableOfContents` | `true` | Manter os blocos de Sumário atualizados automaticamente. |
| `ayvumd.pdfPaperSize` | `"A4"` | Tamanho do papel para exportação em PDF (`"A4"` ou `"Letter"`). |
| `ayvumd.pdfBrowserPath` | `""` | Caminho personalizado do navegador para exportação em PDF (apenas configuração de nível de usuário). |

## Idiomas

Disponível em **English**, **Português (Brasil)**, **Español** (com 7 variantes regionais), **Français**, **Deutsch** e **Italiano**, acompanhando automaticamente o idioma de exibição do seu VS Code.

## Privacidade e Segurança

- Executa sob uma Content Security Policy rigorosa de webview (`default-src 'none'`, scripts restritos por nonce, sem `eval`, sem rede).
- Imagens remotas são **desativadas por padrão** (`ayvumd.allowRemoteImages: false`) e `http:` sem criptografia nunca é carregado nas exportações.
- Links para `command:`, `vscode:`, `file:` e `javascript:` são bloqueados.
- A exportação para PDF é executada em modo headless com a rede desativada (a menos que imagens remotas estejam habilitadas) em um diretório temporário privado.

Consulte [SECURITY.md](SECURITY.md) para ver o modelo completo de segurança e como reportar vulnerabilidades.

## Documentação e Contribuição

- [Limitações Conhecidas](docs/LIMITATIONS.md) — casos extremos e detalhes específicos de plataforma.
- [Guia de Contribuição](CONTRIBUTING.md) — compilação, execução de testes unitários/E2E, harness e traduções.
- [Publicação no Open VSX](OPENVSX.md) — instruções de empacotamento e publicação.
- [Histórico de Alterações](CHANGELOG.md) — histórico de versões.
- [Licença](LICENSE) — Licença MIT.

## Apoie o AyvuMD

O AyvuMD é gratuito e de código aberto. Se ele economiza o seu tempo, considere apoiar o desenvolvimento pelo [GitHub Sponsors](https://github.com/sponsors/flaviomauro) ou visitar a [página do projeto](https://flaviomauro.github.io/ayvumd/).

Inclui componentes de código aberto de terceiros (CodeMirror, Lezer, Mermaid, PlantUML, KaTeX); os avisos completos estão incluídos em `dist/THIRD_PARTY_NOTICES.txt`.
