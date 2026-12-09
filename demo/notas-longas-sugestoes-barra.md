---
title: Notas longas, mais sugestões e a barra em listas e citações
status: roteiro de teste
---

# Notas com vários parágrafos, mais sugestões e `/` em listas e citações

O que entrou por último, em três partes. Se este documento abriu como texto, use o botão **Open in
Visual Editor** (**Abrir no Editor Visual**), na barra de título. Os textos do editor aparecem em
inglês e, entre parênteses, como ficam com o VS Code em português.

Para acompanhar o que é escrito no arquivo, deixe o editor de texto ao lado: **Open in Text Editor**
(**Abrir no Editor de Texto**) e arraste a aba para o lado. Em qualquer passo, `Esc` fecha a lista
sem escrever nada e `Cmd+Z` desfaz o que foi escrito.

## 1. Notas que continuam

O contrato vale por um ano[^vigencia] e pode ser renovado[^renovacao].

[^vigencia]: Contado da assinatura,
com as duas partes presentes.

    Um segundo parágrafo da mesma nota, recuado quatro espaços.

    - Um item de lista dentro da nota.
    - Outro item.

[^renovacao]:
    O rótulo desta nota está sozinho na linha, e o texto vem na linha de baixo, recuado.

Este parágrafo não tem recuo: já não é da nota.

1. Olhe as duas notas acima.

O que deve acontecer: a nota 1 vai de "Contado da assinatura" até "Outro item", tudo na letra
menor e mais clara das notas. O segundo parágrafo e a lista mantêm os quatro espaços de recuo, e a
lista aparece com os marcadores. A nota 2 tem o número numa linha e o texto na linha de baixo. O
parágrafo "Este parágrafo não tem recuo" está na letra normal.

2. Clique em "Um segundo parágrafo da mesma nota" e pressione `F12` (`fn+F12` num teclado em que as
   teclas de função controlam o brilho e o volume).

O que deve acontecer: o cursor vai para a referência 1, depois de "um ano". Qualquer linha da nota
leva de volta ao texto.

3. Clique no começo da linha "Este parágrafo não tem recuo" e digite quatro espaços.

O que deve acontecer: o parágrafo passa a ser da nota 2 e fica na letra das notas. `Cmd+Z` desfaz,
e ele volta à letra normal.

4. Pare o ponteiro sobre o número 1, no texto.

O que deve acontecer: aparece o começo da nota.

5. Selecione do parágrafo "O contrato vale…" até o fim da nota 1, clique com o botão direito e
   escolha **Copy as Formatted Text** (**Copiar como Texto Formatado**). Cole num programa que
   aceite texto formatado.

O que deve acontecer: a nota chega com o número, os dois parágrafos e a lista. O mesmo vale para a
página de **Export to HTML…** (**Exportar para HTML…**), em que o número leva à nota e a seta no fim
do primeiro parágrafo dela leva de volta.

### Uma nota dentro de um item de lista

- Um item.
  - Um item aninhado, com uma nota[^aninhada] escrita dentro dele.

    [^aninhada]: Esta nota tem quatro espaços de recuo porque está dentro do item aninhado.

O que deve acontecer: `[^aninhada]`, no item, aparece como o número 3, e a linha recuada aparece
como a nota 3, e não como um bloco de código.

## 2. Mais sugestões ao digitar

### O rótulo de um link por referência

Veja o [guia de instalação]

[guia]: guia/instalacao.md
[perguntas]: <guia/perguntas frequentes.md> "Perguntas frequentes"
[exemplo]: https://example.org/referencia
[faixa]: midia/faixa.png

1. Clique no fim da linha `Veja o [guia de instalação]` e digite `[`.

O que deve acontecer: o colchete se fecha sozinho e aparece uma lista com `guia`, `perguntas`,
`exemplo` e `faixa`, os rótulos a que este documento dá um endereço, cada um com o endereço ao lado.

2. Digite `g`.

O que deve acontecer: a lista fica com `guia`, que começa com o que foi digitado, e depois
`perguntas`, que só o contém.

3. Pressione `Enter`.

O que deve acontecer: a linha fica `Veja o [guia de instalação][guia]`, sem um colchete a mais. Ao
sair da linha, "guia de instalação" é um link, e `Cmd+clique` nele abre o guia.

4. Numa linha vazia, digite `![Faixa de exemplo][`, depois `f`, e pressione `Enter`.

O que deve acontecer: a lista aparece do mesmo jeito para uma imagem, e ao sair da linha a imagem é
desenhada.

### A linguagem de um bloco de código

1. Clique na linha vazia abaixo deste passo, digite `/cod` e pressione `Enter`. O bloco é escrito
   com as duas cercas, e o cursor fica depois da primeira, onde vai a linguagem.



2. Digite `p`.

O que deve acontecer: aparece uma lista que começa com `plantuml`, que o editor desenha, e segue
com as linguagens que ele realça e que começam com `p`, em ordem alfabética (`pascal`, `patch`,
`perl`…), cada uma com o nome da linguagem ao lado.

3. Digite `y`.

O que deve acontecer: a lista some, porque `py` já é um nome que o editor conhece: `Enter`, aqui,
quebraria a linha.

4. Digite `t`: a lista volta, só com `python`. Pressione `Enter`.

O que deve acontecer: fica escrito `python` depois da cerca.

5. Pressione `↓` e digite `def soma(a, b): return a + b`.

O que deve acontecer: o código aparece com as cores do Python.

6. Na primeira cerca, troque `python` por `py` e, depois, por `text`.

O que deve acontecer: com `py`, as cores continuam; com `text`, o bloco fica sem cores.

7. Apague a linguagem, deixe o cursor logo depois da cerca e pressione `Ctrl+Espaço`.

O que deve acontecer: a lista mostra tudo: `mermaid`, `plantuml` e `math` na frente, que são o que
o editor desenha, e depois as linguagens em ordem alfabética. `Esc` fecha a lista.

## 3. `/` depois da marca de uma citação ou do marcador de uma lista

### Numa citação

> Uma citação com uma linha de texto.

1. Clique no fim da linha da citação e pressione `Enter`: a linha nova já começa com a marca da
   citação. Digite `/`.

O que deve acontecer: a lista mostra o que cabe numa citação: tudo, menos **Table of contents**
(**Sumário**) e **Front matter**. Os alertas não aparecem, porque esta não é a primeira linha da
citação.

2. Digite `tab` e pressione `Enter`.

O que deve acontecer: uma tabela é escrita dentro da citação, com a primeira célula aberta para
digitar. No editor de texto, todas as linhas dela começam com `>`, e há uma linha só com `>` entre o
texto e a tabela. A barra da citação continua ao lado da tabela.

3. Numa linha vazia fora da citação, digite `> /al`.

O que deve acontecer: como esta é a primeira linha de uma citação, a lista mostra os cinco alertas
(**Alert: Note**, **Alert: Tip**…; em português, **Alerta: Nota**, **Alerta: Dica**…).

4. Escolha **Alert: Tip** (**Alerta: Dica**) e digite um texto.

O que deve acontecer: fica escrito `> [!TIP]` e, na linha de baixo, `> ` com o que você digitou. O
alerta é desenhado com o título e a cor da dica.

### Num item de lista

- Um item de lista.
- Um item com uma tabela dentro.

- [ ] Uma tarefa por fazer.

1. Clique no fim de "Um item de lista." e pressione `Enter`: um marcador novo aparece. Digite `/`.

O que deve acontecer: a lista mostra só o que pode começar na linha de um marcador: **Block quote**
(**Citação**), **Code block** (**Bloco de código**), os cinco alertas, **Footnote** (**Nota de
rodapé**) e **Link to document…** (**Link para documento…**).

2. Digite `cod` e pressione `Enter`.

O que deve acontecer: a primeira cerca fica na linha do marcador, com o cursor depois dela, e as
outras linhas do bloco ficam recuadas como o texto do item. Digite `js`, pressione `↓` e escreva
uma linha de código: ela aparece dentro do item.

3. Clique no fim de "Um item com uma tabela dentro." e pressione `Enter` e, em seguida, `Backspace`:
   o marcador novo dá lugar ao recuo do texto do item. Digite `/tab` e pressione `Enter`.

O que deve acontecer: numa linha recuada assim a lista é a completa, e a tabela é escrita dentro do
item, todas as linhas com o mesmo recuo, com a primeira célula aberta. Tabela, diagrama e fórmula
precisam de linhas só deles, e por isso não são oferecidos logo depois do marcador.

4. Clique no fim de "Uma tarefa por fazer." e pressione `Enter`: uma tarefa nova aparece. Digite
   `/`.

O que deve acontecer: depois da caixa de uma tarefa, a lista mostra só o que vai no texto:
**Footnote** e **Link to document…**.

5. Escolha **Footnote**.

O que deve acontecer: a tarefa ganha uma referência nova, `[^1]`, que é o primeiro rótulo numérico
livre, e a nota começa no fim do documento, com o cursor nela. Digite o texto da nota e pressione
`F12`: o cursor volta à tarefa. Fora da linha, a referência aparece como o número 4, porque é a
quarta nota a que o texto se refere.
