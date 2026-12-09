# HTML e seções que abrem e fecham

Se este documento abriu como texto, use o botão **Open in Visual Editor**
(**Abrir no Editor Visual**), na barra de título. Os textos do editor aparecem em inglês e, entre
parênteses, como ficam com o VS Code em português.

Para acompanhar o que está escrito no arquivo, deixe o editor de texto ao lado: **Open in Text
Editor** (**Abrir no Editor de Texto**) e arraste a aba para o lado.

O editor desenha o HTML mais comum nos arquivos Markdown. A lista é fechada: o que não está nela
continua aparecendo como está escrito.

## No meio do texto

Pressione <kbd>Cmd</kbd>+<kbd>S</kbd> para salvar. A água é H<sub>2</sub>O e a área é x<sup>2</sup>.

Um trecho <u>sublinhado</u>, um <mark>destacado</mark>, um <small>pequeno</small>, um <b>negrito</b>
e um <i>itálico</i>, todos escritos em HTML.

Primeira linha<br>segunda linha, depois de um `<br>`.

Um ícone com largura definida: <img src="midia/icone.png" alt="Ícone" width="32"> e um
link escrito em HTML: <a href="guia/instalacao.md">guia de instalação</a>.

Um <span style="color: red">span colorido</span> não está na lista.

### O que conferir

1. As marcas (`<kbd>`, `<sub>`, `<mark>`…) não aparecem. As duas teclas têm moldura, o 2 de H2O fica
   abaixo da linha e o de x2, acima.
2. Clique na palavra `Cmd`, na primeira linha.

O que deve acontecer: `<kbd>` e `</kbd>` aparecem em volta dela, e a moldura continua. Clique em
outro parágrafo e as marcas somem.

3. A linha do `<br>` aparece quebrada em duas.
4. O ícone aparece com 32 pixels de largura. Clique nele: a marca `<img …>` aparece ao lado, para
   ser editada. Troque `32` por `64` e clique fora: o ícone dobra de tamanho. `Cmd+Z` desfaz.
5. `Cmd+clique` no link (`Ctrl+clique` fora do macOS) abre o guia de instalação.
6. O `<span>` aparece como está escrito, com as marcas, e o texto não fica vermelho: nem `span` nem
   `style` estão na lista.

## Em linhas próprias

<p align="center"><img src="midia/faixa.png" alt="Faixa" width="60%"></p>

<p align="center">Um parágrafo <b>centralizado</b>, escrito em HTML.</p>

<h3 align="right">Um título à direita</h3>

<center>Este bloco usa um elemento de fora da lista.</center>

### O que conferir

1. A faixa aparece centralizada, com 60% da largura do texto. O parágrafo aparece centralizado e o
   título, encostado à direita.
2. Clique no parágrafo centralizado.

O que deve acontecer: a linha de HTML aparece e, logo abaixo, o desenho, numa moldura tracejada.
Troque `centralizado` por outra palavra: o desenho acompanha o que você digita.

3. Clique em outro parágrafo: o código some e fica só o desenho.
4. Abra de novo o parágrafo centralizado e apague o `>` final de `</p>`.

O que deve acontecer: o desenho some e a linha fica como texto, porque o parágrafo não está mais
fechado. `Cmd+Z` desfaz.

5. O bloco com `<center>` aparece inteiro como texto: um elemento de fora da lista basta para o
   bloco não ser desenhado.

## Seções que abrem e fecham

<details>
<summary>Como instalar (clique no triângulo)</summary>

Dentro de uma seção vale **Markdown**:

1. Baixe o arquivo.
2. Abra o [guia de instalação](guia/instalacao.md).

| Sistema | Pronto? |
|---|:---:|
| macOS | sim |
| Windows | sim |

### Um título dentro da seção

Este título é o destino do link do passo 6.

</details>

Um parágrafo logo depois da primeira seção.

<details open>
<summary>Uma seção que já vem aberta</summary>

Está escrita com `<details open>`.

</details>

<details>

Esta seção não tem `<summary>`: o resumo é **Details** (**Detalhes**).

</details>

### O que conferir

1. A primeira seção aparece fechada: só o resumo, com um triângulo na frente. A segunda aparece
   aberta. A terceira aparece fechada, com o resumo **Details** (**Detalhes**).
2. Clique no triângulo da primeira.

O que deve acontecer: a lista, a tabela e o título aparecem. No editor de texto ao lado nada muda, e
a aba não fica marcada como modificada: abrir e fechar não altera o arquivo.

3. Clique no triângulo de novo: a seção fecha.
4. Clique no texto do resumo, e não no triângulo.

O que deve acontecer: `<details>` e `<summary>…</summary>` aparecem como estão escritos, para serem
editados. Clique em outro parágrafo e o resumo volta a ser desenhado.

5. Clique de novo no texto do resumo e pressione `⌥⌘]` (`Ctrl+Shift+]` fora do macOS): a seção abre.
   Clique num item da lista, dentro dela, e pressione `⌥⌘[` (`Ctrl+Shift+[`): a seção fecha e o
   cursor fica no fim do resumo. São as teclas que recolhem e expandem no editor de texto.
6. Com a primeira seção fechada, use `Cmd+clique` neste link:
   [o título dentro da seção](#um-título-dentro-da-seção).

O que deve acontecer: a seção abre e o título aparece.

7. Feche a primeira seção, clique na linha em branco logo abaixo dela e pressione `Backspace`.

O que deve acontecer: nada é apagado. A seção abre, com o cursor no fim de `</details>`.

8. No fim do documento, numa linha vazia, digite as linhas abaixo, uma de cada vez. Entre o resumo e
   o texto, e entre o texto e `</details>`, deixe uma linha em branco.

```html
<details>
<summary>Digitada agora</summary>

Texto da seção.

</details>
```

O que deve acontecer: quando `</details>` fica completo, as duas primeiras linhas viram o resumo, com
o triângulo, e a seção continua aberta, com `Texto da seção.` à mostra. O editor recua sozinho a
linha do `<summary>`, por estar dentro de `<details>`; a seção vale do mesmo jeito.

## Nas células de tabela

| Tecla ou fórmula | O que mostra |
|---|---|
| <kbd>Cmd</kbd>+<kbd>B</kbd> | Teclas com moldura |
| H<sub>2</sub>O e x<sup>2</sup> | Primeira linha<br>segunda linha |
| <span>fora da lista</span> | <a href="guia/instalacao.md">Um link</a> |

### O que conferir

1. As teclas, o 2 abaixo e acima da linha e a quebra de linha aparecem dentro das células.
2. `<span>fora da lista</span>` aparece como está escrito.
3. `Cmd+clique` em **Um link** abre o guia de instalação.

## No modo leitura

1. Clique no botão do livro, na barra de título, para entrar no modo leitura.
2. Clique em qualquer ponto do resumo da primeira seção, e não só no triângulo: ela abre e fecha.
3. Clique no parágrafo centralizado: nada acontece, porque nada é editado no modo leitura.
4. Um clique simples nos links, sem `Cmd`, abre o destino.
5. Clique no botão do lápis para voltar a editar.
