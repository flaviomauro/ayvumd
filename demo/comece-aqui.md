# Roteiro de teste

Abra este documento no **editor visual**: botão **Open in Visual Editor** (**Abrir no Editor
Visual**), na barra de título do editor de texto. É o botão com o ícone do Markdown, um `M` com uma
seta para baixo; o da página com a lupa, perto dele, abre a prévia do próprio VS Code, que não é
este editor. Outro caminho: clique com o botão direito no arquivo, no Explorador, e escolha **Open
in Visual Editor**.

O arquivo continua sendo Markdown puro: clique em qualquer linha e a marcação daquele trecho
aparece; saia dela e a marcação some. Se um alerta aparece como `[!NOTE]` junto do texto, na mesma
linha, ou um diagrama PlantUML aparece só como código, você está na prévia do VS Code, e não no
editor visual.

Os outros documentos desta pasta:

- [Diagramas](diagramas.md): Mermaid e PlantUML.
- [Links e arrastar e soltar](links-e-arrasto.md): links entre documentos, imagens e vídeo.
- [Colar, títulos, avisos e digitação](colar-e-digitar.md): colar, ir para um título, avisos e pares.
- [Editor padrão e troca de editor](editor-padrao.md): tornar o editor visual o padrão e trocar de
  editor sem perder o lugar.
- [Front matter](front-matter.md): a tabela de propriedades editada campo a campo.
- [Alertas e notas de rodapé](alertas-e-notas.md): os alertas com título e cor e as notas numeradas,
  com o clique que leva à nota e de volta.
- [Sugestões ao digitar](sugestoes.md): a lista de arquivos e seções num link, a de notas depois de
  `[^` e a do que `/` insere no começo de uma linha.
- [HTML e seções que abrem e fecham](html.md): o HTML mais comum desenhado (`<kbd>`, `<sub>`,
  `<br>`, imagem com largura, parágrafo centralizado) e as seções de `<details>`.
- [Tabelas e listas em HTML](tabelas-listas-html.md): as tabelas com células que ocupam várias
  colunas ou linhas, legenda, cabeçalho e rodapé, as listas escritas em HTML (também dentro das
  células de uma tabela de Markdown) e o texto de `<pre>`.
- [Sumário, blocos em listas e tabelas](sumario-listas-tabelas.md): o sumário escrito a partir dos
  títulos, tabelas e diagramas dentro de listas e citações, e as tabelas com linhas e colunas
  movidas e ordenadas.
- [Fórmulas, menu do botão direito e seções recolhidas](formulas-menu-dobras.md): as fórmulas
  desenhadas (`$…$` e `$$…$$`), o menu do botão direito e os títulos que recolhem e expandem a sua
  seção.
- [Contagem de palavras, rolagem acompanhada e cópia formatada](palavras-rolagem-copia.md): as
  palavras e o tempo de leitura na barra de status, o editor visual e o de texto rolando juntos,
  lado a lado, e a cópia como texto formatado para colar em outros programas.
- [Exportar para HTML, diagramas ampliados e notas pelo teclado](exportar-diagramas-notas.md): o
  documento gravado como uma página que o navegador abre sozinha, o diagrama ampliado sobre o editor
  e salvo como imagem, e `F12` para ir de uma referência à nota e voltar.
- [Notas longas, mais sugestões e `/` em listas e citações](notas-longas-sugestoes-barra.md): o que
  entrou por último, as notas com vários parágrafos, a lista de rótulos depois de `][`, a de
  linguagens depois de uma cerca, e `/` depois da marca de uma citação ou do marcador de uma lista.
- [Estrutura, cores do código e PDF](estrutura-cores-pdf.md): a visão do Explorador com os títulos
  do documento em árvore, as cores do código na página exportada e o PDF gerado direto, sem passar
  pelo navegador à mão.
- [Tabelas largas](tabelas-largas.md): as tabelas que não cabem na largura do texto rolam para o
  lado, sem cortar palavras no meio.
- [Código aninhado em milhares de níveis](codigo-aninhado.md): um bloco aninhado além do que o
  editor colore aparece sem cores, e o resto do documento continua como sempre.
- [Markdown aninhado em milhares de níveis](markdown-aninhado.md): citações e listas uma dentro da
  outra milhares de vezes são lidas até 100 blocos, a ênfase é desenhada até 32 níveis, e o código
  continua com as suas cores.
- [Texto fundo demais para ser desenhado](texto-fundo-demais.md): um documento com ênfase aninhada
  2.400 vezes aparece inteiro como texto simples, e volta a ser desenhado quando deixa de ser assim.
- [Mais leve](mais-leve.md): o que entrou por último. O editor carrega menos e faz menos a cada
  tecla, sem mudar o que faz: um roteiro pelas cores do código e pelo que é desenhado enquanto se
  digita ao redor.
- [Cinco ajustes](cinco-ajustes.md): cinco limitações tratadas. As notas de rodapé reunidas no fim
  do documento no modo leitura, o sumário que acompanha os títulos enquanto você digita, **Inserir
  Fórmula** fora dos menus com as fórmulas desligadas e a rolagem acompanhada na linha exata, também
  entre dois editores visuais.
- [Vinte mil marcas de ênfase](vinte-mil-marcas.md): um parágrafo com ênfase aninhada 20 mil vezes
  não atrasa mais a digitação.
- [Guia de instalação](guia/instalacao.md): um documento comprido, usado como destino dos links.

Com `Cmd+clique` num link (`Ctrl+clique` fora do macOS) o destino abre. No modo leitura basta clicar.

## Texto

Um parágrafo com **negrito**, *itálico*, ~~tachado~~ e `código`. `Cmd+B` e `Cmd+I` aplicam negrito e
itálico à seleção.

- Um item de lista. `Enter` continua a lista.
- Outro item.
  - `Tab` aninha o item; `Shift+Tab` desfaz.

1. Primeiro passo
2. Segundo passo

- [ ] Clique na caixa para marcar esta tarefa
- [x] Esta já está marcada

> Uma citação: o texto fica recuado, com uma barra à esquerda.

## Tabela

Clique numa célula para editar. `Tab` e `Enter` andam pelas células; o menu `⋯`, no canto da tabela,
insere, move e remove linhas e colunas, ordena as linhas e muda o alinhamento.

| Recurso | Como testar | Feito? |
|:---|:---|:---:|
| Editar uma célula | Clique nela e digite | |
| Inserir uma linha | Menu da tabela | |
| Alinhar uma coluna | Menu da tabela | |

## Código

```js
function saudacao(nome) {
  return `Olá, ${nome}!`;
}
```

## Imagem

Uma imagem mais larga que o texto é ajustada à largura do documento:

![Faixa de exemplo](midia/faixa.png)

## O que mais testar

| O quê | Onde |
|---|---|
| Inserir tabela e diagrama | Botões da barra de título do editor |
| Modo leitura | Botão do livro, na mesma barra |
| Tema claro e escuro | Botão do círculo meio preenchido, na mesma barra |
| Formatação, título, listas, link para documento | Menu `…` da barra de título, ou Paleta de Comandos em **Markdown Visual** |
| Localizar e substituir | `Cmd+F` |
| Editor de texto comum | Botão de abrir no editor de texto; os dois podem ficar lado a lado, e a troca mantém o lugar |
