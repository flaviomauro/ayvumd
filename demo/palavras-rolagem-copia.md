---
title: Contagem de palavras, rolagem acompanhada e cópia formatada
status: roteiro de teste
---

# Contagem de palavras, rolagem acompanhada e cópia formatada

O que entrou nesta versão, em três partes. Se este documento abriu como texto, use o botão **Open in
Visual Editor** (**Abrir no Editor Visual**), na barra de título. Os textos do editor aparecem em
inglês e, entre parênteses, como ficam com o VS Code em português.

## 1. Contagem de palavras

1. Com este editor em foco, olhe a barra de status do VS Code, embaixo, à direita.

O que deve acontecer: aparece **Words: 1,451 · 7 min read** (**Palavras: 1.451 · 7 min de
leitura**). O front matter do começo do arquivo, o bloco de código, o diagrama, a imagem e os
endereços dos links não entram na conta.

2. Selecione a frase abaixo, inteira.

Esta frase serve para contar as palavras de uma seleção.

O que deve acontecer: um instante depois a barra mostra **Words: 10 of 1,451** (**Palavras:
10 de 1.451**). Selecione só metade de uma palavra a mais: ela conta.

3. Selecione a linha de dentro do bloco de código abaixo.

```js
const total = 0;
```

O que deve acontecer: a barra continua mostrando o total e o tempo de leitura. Código não é
palavra do documento, nem selecionado.

4. Clique no fim deste parágrafo e digite uma palavra a mais.

O que deve acontecer: um instante depois o total sobe em um. `Cmd+Z` desfaz, e o total volta.

5. Clique numa aba de outro arquivo aberto no editor de texto e volte para esta.

O que deve acontecer: com o outro editor em foco, o item some da barra; de volta aqui, ele
reaparece. No modo leitura (botão do livro) ele continua lá.

## 2. Rolagem acompanhada

Ponha os dois editores deste arquivo lado a lado: **Split Editor Right** (**Dividir Editor à
Direita**, `Cmd+\`) e, na metade da direita, o botão **Open in Text Editor** (**Abrir no Editor de
Texto**). Fica o editor visual à esquerda e o de texto à direita.

1. Role o editor de texto, à direita, com a roda do mouse ou a barra de rolagem.

O que deve acontecer: o editor visual acompanha. A linha em que o editor de texto começa é a
linha em que o visual começa.

2. Role o editor visual, à esquerda.

O que deve acontecer: o editor de texto acompanha. A linha em que o visual começa aparece no
editor de texto algumas linhas abaixo do topo: é o espaço que o VS Code reserva para os títulos
fixos, como faz com a prévia de Markdown. Ao trocar o lado em que você rola, o outro editor se
ajusta nessas linhas.

3. No editor de texto, role devagar pelo [parágrafo longo](#um-parágrafo-longo), linha a linha.

O que deve acontecer: o editor visual anda por dentro do parágrafo, no mesmo trecho, em vez de
ficar parado e depois pular o parágrafo inteiro. O mesmo vale ao rolar o visual.

4. No editor de texto, role pelas linhas da [tabela](#uma-tabela) e do [diagrama](#um-diagrama).

O que deve acontecer: o editor visual atravessa a tabela e o desenho em proporção, sem parar no
começo deles.

5. No editor de texto, sem rolar, digite uma palavra numa linha que esteja à vista e apague.

O que deve acontecer: o texto muda nos dois editores e nenhum dos dois sai do lugar.

6. Na metade da esquerda, abra outro arquivo desta pasta por cima do editor visual e volte para a
   aba deste documento.

O que deve acontecer: o editor visual volta começando onde o editor de texto está, e não onde ele
mesmo estava.

Opcional: nas configurações do VS Code, `markdown.preview.scrollPreviewWithEditor` desligada faz o
visual parar de acompanhar o de texto, e `markdown.preview.scrollEditorWithPreview` desligada faz o
de texto parar de acompanhar o visual. São as mesmas da prévia de Markdown.

## 3. Copiar como texto formatado

Tenha aberto um programa que aceite texto formatado (um e-mail em rascunho, um editor de
documentos) e outro só de texto (o editor de texto do VS Code serve).

1. Selecione o parágrafo abaixo, clique nele com o botão direito e escolha **Copy as Formatted
   Text** (**Copiar como Texto Formatado**), logo abaixo de **Copy** (**Copiar**).

Um parágrafo com **negrito**, *itálico*, `código`, um [link da web](https://example.com/pagina), um
[link por referência][exemplo] e um [link para outro documento](comece-aqui.md).

O que deve acontecer: colado no programa de texto formatado, o parágrafo chega com o negrito, o
itálico e o código; os dois primeiros links são links, o segundo com o endereço definido no fim
deste arquivo; o link para outro documento chega só como texto. Colado no programa só de texto,
chega o Markdown, como está escrito aqui.

2. Clique no texto, sem selecionar nada, abra a Paleta de Comandos (`Cmd+Shift+P`) e execute
   **Markdown Visual: Copy as Formatted Text**.

O que deve acontecer: colado no programa de texto formatado, chega o documento inteiro, sem o
front matter: os títulos como títulos, as listas como listas, as tarefas abaixo com ☐ e ☑, a
tabela com bordas e alinhamento, o alerta com o título em negrito, o bloco de código em letra de
máquina, a fórmula como está escrita e o diagrama como o código dele.

3. Repita pelo menu `…` da barra do editor: **Copy as Formatted Text**.

O que deve acontecer: o mesmo. Se a área de transferência não aceitar a cópia, um aviso aparece no
alto do editor.

4. Com o trecho do passo 1 copiado de novo, cole no fim deste documento.

O que deve acontecer: entra o Markdown como foi copiado, com as marcas e o link por referência,
e não o texto formatado lido de novo. `Cmd+Z` desfaz.

5. No modo leitura (botão do livro), repita o passo 1.

O que deve acontecer: a cópia é feita do mesmo jeito. Lendo, nada no documento muda.

### O que a cópia leva

- Um item de lista.
- [ ] Uma tarefa por fazer.
- [x] Uma tarefa feita.

> [!NOTE]
> Um alerta: na cópia, o título dele vem em negrito.

A fórmula $a^2 + b^2 = c^2$ vai como está escrita, e esta imagem do projeto vai como a descrição
dela: ![Faixa de exemplo](midia/faixa.png)

## Texto para rolar

### Um parágrafo longo

Trecho 1 do parágrafo longo, escrito numa linha só. Trecho 2 do parágrafo longo, escrito numa linha só. Trecho 3 do parágrafo longo, escrito numa linha só. Trecho 4 do parágrafo longo, escrito numa linha só. Trecho 5 do parágrafo longo, escrito numa linha só. Trecho 6 do parágrafo longo, escrito numa linha só. Trecho 7 do parágrafo longo, escrito numa linha só. Trecho 8 do parágrafo longo, escrito numa linha só. Trecho 9 do parágrafo longo, escrito numa linha só. Trecho 10 do parágrafo longo, escrito numa linha só. Trecho 11 do parágrafo longo, escrito numa linha só. Trecho 12 do parágrafo longo, escrito numa linha só. Trecho 13 do parágrafo longo, escrito numa linha só. Trecho 14 do parágrafo longo, escrito numa linha só. Trecho 15 do parágrafo longo, escrito numa linha só. Trecho 16 do parágrafo longo, escrito numa linha só. Trecho 17 do parágrafo longo, escrito numa linha só. Trecho 18 do parágrafo longo, escrito numa linha só. Trecho 19 do parágrafo longo, escrito numa linha só. Trecho 20 do parágrafo longo, escrito numa linha só. Trecho 21 do parágrafo longo, escrito numa linha só. Trecho 22 do parágrafo longo, escrito numa linha só. Trecho 23 do parágrafo longo, escrito numa linha só. Trecho 24 do parágrafo longo, escrito numa linha só. Trecho 25 do parágrafo longo, escrito numa linha só. Trecho 26 do parágrafo longo, escrito numa linha só. Trecho 27 do parágrafo longo, escrito numa linha só. Trecho 28 do parágrafo longo, escrito numa linha só. Trecho 29 do parágrafo longo, escrito numa linha só. Trecho 30 do parágrafo longo, escrito numa linha só.

### Uma tabela

| Item | Quantidade | Observação |
| :--- | ---: | :---: |
| Item 1 | 3 | linha 1 |
| Item 2 | 6 | linha 2 |
| Item 3 | 9 | linha 3 |
| Item 4 | 12 | linha 4 |
| Item 5 | 15 | linha 5 |
| Item 6 | 18 | linha 6 |
| Item 7 | 21 | linha 7 |
| Item 8 | 24 | linha 8 |
| Item 9 | 27 | linha 9 |
| Item 10 | 30 | linha 10 |
| Item 11 | 33 | linha 11 |
| Item 12 | 36 | linha 12 |

### Um diagrama

```mermaid
flowchart TD
  A[Editor de texto] -->|rola| B[Editor visual]
  B -->|rola| A
  B --> C[Barra de status]
  B --> D[Área de transferência]
```

### Linhas curtas

Linha 1.

Linha 2.

Linha 3.

Linha 4.

Linha 5.

Linha 6.

Linha 7.

Linha 8.

Linha 9.

Linha 10.

Linha 11.

Linha 12.

Linha 13.

Linha 14.

Linha 15.

Linha 16.

Linha 17.

Linha 18.

Linha 19.

Linha 20.

Linha 21.

Linha 22.

Linha 23.

Linha 24.

Linha 25.

Linha 26.

Linha 27.

Linha 28.

Linha 29.

Linha 30.

Linha 31.

Linha 32.

Linha 33.

Linha 34.

Linha 35.

Linha 36.

Linha 37.

Linha 38.

Linha 39.

Linha 40.

Linha 41.

Linha 42.

Linha 43.

Linha 44.

Linha 45.

Linha 46.

Linha 47.

Linha 48.

Linha 49.

Linha 50.

Linha 51.

Linha 52.

Linha 53.

Linha 54.

Linha 55.

Linha 56.

Linha 57.

Linha 58.

Linha 59.

Linha 60.

[exemplo]: https://example.org/referencia
