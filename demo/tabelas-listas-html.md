# Tabelas e listas em HTML

Se este documento abriu como texto, use o botão **Open in Visual Editor**
(**Abrir no Editor Visual**), na barra de título. Os textos do editor aparecem em inglês e, entre
parênteses, como ficam com o VS Code em português.

Para acompanhar o que está escrito no arquivo, deixe o editor de texto ao lado: **Open in Text
Editor** (**Abrir no Editor de Texto**) e arraste a aba para o lado.

O editor desenha as tabelas e as listas escritas em HTML. Elas servem para o que o Markdown não tem:
uma célula que ocupa várias colunas ou linhas, uma legenda, uma lista dentro de uma célula.

## Uma tabela em HTML

<table align="center">
  <caption>Planos em <b>2026</b></caption>
  <thead>
    <tr><th>Plano</th><th colspan="2">Limites</th><th>Observações</th></tr>
  </thead>
  <tbody>
    <tr><td rowspan="2">Básico</td><td>Projetos</td><td align="right">3</td><td><ul><li>sem suporte<li>uma tecla: <kbd>Tab</kbd></ul></td></tr>
    <tr><td>Pessoas</td><td align="right">5</td><td><a href="guia/instalacao.md">guia de instalação</a></td></tr>
    <tr><td>Completo</td><td colspan="2" align="center">sem limites</td><td><pre>
linha 1
    linha 2, recuada
</pre></td></tr>
  </tbody>
  <tfoot>
    <tr><td colspan="4" align="right">Valores por mês</td></tr>
  </tfoot>
</table>

### O que conferir

1. A tabela aparece no meio, com a legenda **Planos em 2026** em cima e o cabeçalho em negrito. A
   última linha, o rodapé, ocupa a largura toda, com o texto à direita.
2. **Básico** ocupa duas linhas. **Limites** e **sem limites** ocupam duas colunas. Os números ficam
   à direita.
3. Na coluna de observações há uma lista de dois itens (o segundo com uma tecla com moldura), um
   link e um texto em letra de largura fixa, com a segunda linha recuada.
4. Clique numa célula da tabela.

O que deve acontecer: o código da tabela aparece e, logo abaixo, a tabela, numa moldura tracejada.
Troque `sem limites` por outro texto: a tabela de baixo acompanha o que você digita. Esta tabela não
tem edição célula a célula nem o menu `⋯`: isso é das tabelas de Markdown.

5. Ainda no código, apague `rowspan="2"` de **Básico**.

O que deve acontecer: **Básico** passa a ocupar uma linha só, e a linha de baixo fica uma coluna
para a esquerda, porque agora tem uma célula a menos. `Cmd+Z` desfaz (`Ctrl+Z` fora do macOS).

6. Troque `<b>2026</b>` por `<span>2026</span>`.

O que deve acontecer: o desenho some e a tabela fica toda como texto, porque `span` não está na
lista. `Cmd+Z` desfaz.

7. Clique em outro parágrafo: o código some e fica só a tabela.
8. `Cmd+clique` em **guia de instalação** (`Ctrl+clique` fora do macOS) abre o guia.

## Sem as marcas de fechamento

O HTML deixa `</td>`, `</th>`, `</tr>` e `</li>` de fora, e o editor lê do mesmo jeito:

<table>
<tr><th>Tecla<th>O que faz
<tr><td><kbd>Tab</kbd><td>Próxima célula
<tr><td><kbd>Enter</kbd><td>Linha de baixo
</table>

### O que conferir

1. A tabela aparece com três linhas e duas colunas, como se as marcas estivessem todas lá.

## Uma linha em branco encerra o bloco

Pela regra do Markdown, uma linha em branco termina um bloco de HTML. A tabela abaixo tem uma no
meio:

<table>
<tr><td>Antes da linha em branco</td></tr>

<tr><td>Depois dela</td></tr>
</table>

### O que conferir

1. As marcas aparecem como texto: nenhuma das duas metades é uma tabela inteira.
2. Clique na linha em branco que está entre as duas metades e pressione `Backspace`.

O que deve acontecer: as duas metades se juntam e a tabela é desenhada, com duas linhas, logo abaixo
do código, porque o cursor está nele. Clique em outro parágrafo e fica só a tabela. `Cmd+Z` desfaz.

## Listas em HTML

<ol start="3">
  <li>A numeração começa em 3.</li>
  <li>Um item com outra lista dentro:
    <ul>
      <li>um subitem</li>
      <li>outro, com <b>negrito</b></li>
    </ul>
  </li>
</ol>

### O que conferir

1. A lista começa em 3, e o segundo item, o 4, tem dois subitens com marcador.
2. Clique na lista: o código aparece, com o desenho logo abaixo. Troque `start="3"` por
   `start="10"`: a numeração passa a 10 e 11. `Cmd+Z` desfaz.

## Numa célula de tabela de Markdown

Numa tabela de Markdown, uma célula é uma linha só. Para ter uma lista nela, escreva a lista em
HTML:

| Passo | O que fazer |
|-------|-------------|
| 1 | <ul><li>Baixar o arquivo</li><li>**Conferir** o tamanho</li></ul> |
| 2 | Antes da lista <ol start="2"><li>abrir</li><li>ler o [guia](guia/instalacao.md)</li></ol> depois dela |
| 3 | <ul><li>uma lista que não fecha |

### O que conferir

1. Na primeira linha, a célula mostra dois itens com marcador, e **Conferir** aparece em negrito:
   dentro dos itens vale Markdown.
2. Na segunda, aparecem o texto de antes, a lista numerada a partir de 2 e o texto de depois.
   `Cmd+clique` em **guia** abre o guia de instalação.
3. Na terceira, a lista não está fechada e aparece como está escrita.
4. Clique na célula da primeira linha.

O que deve acontecer: a célula abre para edição, com as marcas (`<ul><li>…`). Escreva
`<li>Instalar</li>` antes de `</ul>` e pressione `Enter`: o terceiro item aparece na lista.

## Texto mantido como está escrito

<pre>
Nome          Tamanho
arquivo.md       2 KB

guia.md         14 KB, em <b>negrito</b>
</pre>

### O que conferir

1. O texto aparece em letra de largura fixa, com as colunas alinhadas pelos espaços e a linha em
   branco no meio: `<pre>` é a exceção à regra da linha em branco. **negrito** aparece em negrito.

## Uma seção dentro de uma lista

<ul>
<li>Um item com uma seção:
<details>
<summary>Ver mais</summary>
Texto dentro da seção.
</details>
</li>
<li>Outro item.</li>
</ul>

### O que conferir

1. A lista tem dois itens. No primeiro há um triângulo com **Ver mais**.
2. Clique em **Ver mais**: a seção abre e mostra o texto, sem abrir o código. Outro clique em
   **Ver mais** fecha. Um clique em qualquer outro ponto da lista abre o código dela.

## Copiar e exportar

1. Clique no parágrafo que vem antes da primeira tabela e, segurando `Shift`, clique no parágrafo
   que vem depois dela, para selecionar a tabela inteira.
2. Clique com o botão direito e escolha **Copy as Formatted Text** (**Copiar como Texto
   Formatado**). Cole num e-mail ou num editor de documentos.

O que deve acontecer: a tabela chega com a legenda, as bordas, as células que ocupam duas colunas ou
duas linhas e a lista dentro da célula.

3. No menu `…` da barra de título, escolha **Export to HTML…** (**Exportar para HTML…**), salve e
   abra a página no navegador.

O que deve acontecer: as tabelas, as listas e o texto de `<pre>` aparecem na página como no editor;
a tabela que tem a linha em branco no meio aparece como texto, como aqui.

## No modo leitura

1. Clique no botão do livro, na barra de título, para entrar no modo leitura.
2. Clique na primeira tabela: nada abre, porque nada é editado no modo leitura.
3. Um clique simples em **guia de instalação**, sem `Cmd`, abre o guia.
4. O resumo **Ver mais**, dentro da lista, continua abrindo e fechando.
5. Clique no botão do lápis para voltar a editar.
