---
title: Roteiro do front matter
draft: true
tags: [roteiro, teste]
resumo: >
  Um texto mais longo,
  escrito em duas linhas.
# Este comentário fica no arquivo, mas não aparece na tabela.
autor:
  nome: Ana
  site: https://example.com
apelidos:
  - Primeiro
  - Segundo
revisado: &data 2026-11-23
---

# Front matter campo a campo

Este documento começa com um front matter: o bloco YAML entre duas linhas `---`. No editor de texto
ele aparece como YAML; no editor visual, como a tabela de propriedades que está acima deste título.

Se este documento abriu como texto, use o botão **Open in Visual Editor** (**Abrir no Editor
Visual**), na barra de título. Os nomes dos comandos e das entradas de menu aparecem em inglês e,
entre parênteses, como ficam com o VS Code em português.

Para acompanhar o que muda no arquivo, deixe o editor de texto ao lado: **Open in Text Editor**
(**Abrir no Editor de Texto**) e arraste a aba para o lado.

## O que a tabela mostra

| Linha | No arquivo | O que conferir |
|---|---|---|
| `title` | Um valor | Aparece como texto |
| `draft` | `true` | Uma caixa de seleção, marcada |
| `tags` | `[roteiro, teste]` | Uma etiqueta por item |
| `resumo` | Um texto em duas linhas, com `>` | As duas linhas aparecem juntas |
| `autor` | Um grupo | `nome` e `site` recuados sob ele |
| `apelidos` | Uma lista com um item por linha | Cada item numa linha, com um ponto no lugar do nome |
| `revisado` | `&data 2026-11-23` | O YAML como está escrito, em letra de código |

O comentário do arquivo (`# Este comentário…`) não aparece na tabela, e continua no arquivo.

## Editar um valor

1. Clique no valor de `title` e acrescente uma palavra.
2. Pressione `Tab`.

O que deve acontecer: o foco vai para o nome `draft` e o valor novo aparece na tabela. No arquivo, só
a linha `title` mudou.

3. Clique no valor de `title` de novo, digite qualquer coisa e pressione `Esc`. O que foi digitado é
   descartado e o cursor volta para o texto, na linha abaixo da tabela.

## Verdadeiro ou falso

1. Clique na caixa de `draft`. No arquivo, `true` vira `false`.
2. Com o foco na caixa, pressione `Espaço`: ela volta a ficar marcada.

## Lista numa linha

1. Clique nas etiquetas de `tags`. Elas viram um texto: `roteiro, teste`.
2. Acrescente `, novo` e pressione `Enter`.

O que deve acontecer: aparecem três etiquetas e, no arquivo, a linha fica
`tags: [roteiro, teste, novo]`. O foco desce para o valor de `resumo`.

## Texto de várias linhas

1. Com o foco no valor de `resumo`, o texto aparece nas duas linhas em que foi escrito.
2. Vá para o fim, pressione `Enter` e digite uma terceira linha.
3. Pressione `Tab`.

No arquivo, a terceira linha entra com o mesmo recuo das outras duas.

## Nome de uma propriedade

1. Clique no nome `nome`, dentro de `autor`, e troque-o por `apelido`. `Tab` grava.
2. Clique no nome `apelido` e troque-o por `site`, que já existe no mesmo grupo. `Tab`.

No segundo passo o nome não é aceito: volta a ser `apelido`.

## Menu

1. Clique no valor de `title` e, depois, no botão `⋯`, à direita da tabela.
2. Escolha **Insert property below** (**Inserir propriedade abaixo**).

Uma linha nova aparece abaixo de `title`, com o nome `property` (`propriedade`) selecionado. Digite
o nome, `Tab`, digite o valor, `Enter`.

3. Clique na linha nova, abra o menu e escolha **Delete property** (**Excluir propriedade**).
4. Clique em `Segundo`, na lista `apelidos`, abra o menu e escolha **Insert item below** (**Inserir
   item abaixo**). Digite o item e pressione `Tab`.
5. Agora pelo teclado: com o foco num campo, `Shift+F10` abre o menu, as setas andam pelas entradas,
   `Enter` escolhe e `Esc` fecha, com o foco de volta no campo.

## YAML que não é um campo

1. Clique em `&data 2026-11-23`, o valor de `revisado`.

O front matter passa a aparecer como YAML, com o cursor naquele ponto, para ser editado como texto.

2. Clique em qualquer parágrafo do documento. A tabela volta.

A entrada **Edit front matter as text** (**Editar front matter como texto**), do menu `⋯`, faz o
mesmo.

## Teclado

1. Clique neste parágrafo e pressione `Cmd+↑` (`Ctrl+Home` fora do macOS). O cursor vai para a linha
   logo abaixo da tabela, e não para dentro dela.
2. Pressione a seta para cima: o foco entra no último campo.
3. `Esc` volta ao texto. Pressione `Backspace` nessa linha: a tabela inteira fica selecionada.
   Pressionar de novo apagaria o front matter, e `Cmd+Z` o traria de volta.

## Modo leitura

Clique no botão do livro, na barra de título. A tabela continua aparecendo, sem o menu: os campos não
abrem e a caixa de `draft` fica travada. Clique no botão de novo para voltar a editar.

## Criar um front matter

1. Abra `diagramas.md`, que não tem front matter, no editor visual.
2. No menu `…` da barra de título, escolha **Insert Front Matter** (**Inserir Front Matter**). O
   mesmo comando está na Paleta de Comandos, em **Markdown Visual**.

O bloco é criado no começo do arquivo, com uma propriedade cujo nome já está selecionado. Digite o
nome, `Tab`, o valor, `Enter`.

3. Execute o comando de novo: como o documento já tem front matter, o foco vai para o primeiro campo.

Para deixar `diagramas.md` como estava, desfaça com `Cmd+Z` ou feche-o sem salvar.
