# Fórmulas, menu do botão direito e seções recolhidas

O que entrou nesta versão, em três partes. Se este documento abriu como texto, use o botão **Open in
Visual Editor** (**Abrir no Editor Visual**), na barra de título. Os textos do editor aparecem em
inglês e, entre parênteses, como ficam com o VS Code em português.

Para acompanhar o que está escrito no arquivo, deixe o editor de texto ao lado: **Open in Text
Editor** (**Abrir no Editor de Texto**) e arraste a aba para o lado.

## Fórmulas

### O que está escrito

A área do círculo é $\pi r^2$, e a soma dos primeiros números é $\sum_{k=1}^{n} k = \frac{n(n+1)}{2}$.

$$E = mc^2$$

$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

```math
\int_0^1 x^2 \, dx = \frac{1}{3}
```

Custa $5, não $10.

| Nome | Fórmula |
| --- | --- |
| Pitágoras | $a^2 + b^2 = c^2$ |
| Euler | $e^{i\pi} + 1 = 0$ |

- Num item de lista:

  $$
  \alpha + \beta = \gamma
  $$

> Numa citação:
>
> $$
> f(x) = \frac{1}{x}
> $$

Um conjunto: $x \in \RR$. Um erro de escrita: $\frac{1}{$.

### O que conferir nas fórmulas

1. As fórmulas aparecem desenhadas: as duas do primeiro parágrafo no meio do texto, as três
   seguintes centralizadas em linhas próprias, as da tabela dentro das células e as duas últimas
   dentro do item de lista e da citação, com a barra da citação ao lado.
2. «Custa $5, não $10.» continua como texto: um cifrão seguido de número não começa uma fórmula.
3. Clique na fórmula $\pi r^2$.

O que deve acontecer: o texto dela aparece, entre os dois `$`, com o desenho ao lado. Troque `r^2`
por `r^3`: o desenho acompanha cada tecla. Clique em outro parágrafo e fica só o desenho.

4. Clique na fórmula de Bhaskara, a que tem a raiz.

O que deve acontecer: as linhas dela aparecem, com o cursor na primeira, e o desenho continua logo
abaixo. Apague o `2` de `2a`: o desenho muda na hora. `Cmd+Z` desfaz.

5. Clique numa célula da coluna «Fórmula»: o texto da célula aparece para edição, com os `$`. Saia
   com `Tab`: a fórmula é desenhada de novo.
6. Na última linha, `\RR` aparece na cor de erro, e o resto da fórmula é desenhado: é um comando
   que a biblioteca não conhece. A fórmula ao lado, com uma chave aberta, aparece como foi escrita,
   na cor de erro; pare o mouse sobre ela para ver a mensagem.
7. Numa linha vazia, digite `/` e depois `form` (`math` e `latex` também servem) e pressione `Enter`.

O que deve acontecer: são escritas duas linhas com `$$` e uma vazia no meio, com o cursor nela.
Digite `x^2 + y^2 = z^2`: o desenho aparece abaixo enquanto você digita. O comando **Insert
Formula** (**Inserir Fórmula**), na Paleta de Comandos e no menu `…` da barra do editor, faz o mesmo.

8. Opcional, porque muda uma configuração sua do VS Code: nas Configurações, procure
   `markdown.math.macros` e acrescente a macro `"\\RR": "\\mathbb{R}"`.

O que deve acontecer: `\RR` passa a ser desenhado como o símbolo dos reais, sem recarregar nada.
Com `markdown.math.enabled` desligado, todas as fórmulas voltam a aparecer como texto, e a lista de
`/` deixa de oferecer **Formula** (**Fórmula**). Volte as duas configurações ao que eram.

## Menu do botão direito

### O que está escrito

Um parágrafo qualquer, com algumas palavras para formatar e um link para o
[guia de instalação](guia/instalacao.md#requisitos).

| Documento | Link |
| --- | --- |
| Perguntas | [perguntas frequentes](<guia/perguntas frequentes.md>) |

### O que conferir no menu

1. Clique com o botão direito numa palavra do parágrafo acima.

O que deve acontecer: o menu do VS Code abre com **Cut**, **Copy** e **Paste** (**Recortar**,
**Copiar** e **Colar**) e, da extensão, **Format** (**Formatar**), **Insert** (**Inserir**), **Paste
as Plain Text** (**Colar como Texto Simples**), **Go to Heading…** (**Ir para Título…**), **Fold All
Headings** (**Recolher Todos os Títulos**), **Unfold All Headings** (**Expandir Todos os Títulos**) e
**Open in Text Editor** (**Abrir no Editor de Texto**). No macOS, a palavra clicada fica selecionada.

2. Escolha **Format → Toggle Bold** (**Formatar → Alternar Negrito**).

O que deve acontecer: a palavra fica em negrito. No arquivo, ela ganha `**` dos dois lados.

3. Clique com o botão direito no link «guia de instalação».

O que deve acontecer: no alto do menu aparecem **Open Link** (**Abrir Link**) e **Copy Link
Address** (**Copiar Endereço do Link**). O primeiro abre o guia no editor visual, na seção
«Requisitos». Volte, escolha o segundo e cole numa linha vazia: `guia/instalacao.md#requisitos`.

4. Clique com o botão direito numa célula da tabela, fora do link.

O que deve acontecer: **Format**, **Insert** e **Paste as Plain Text** não aparecem, porque agiriam
no cursor do texto e não na tabela. As ações da tabela continuam no menu `⋯` dela.

5. Clique com o botão direito no link da tabela: **Open Link** e **Copy Link Address** aparecem ali
   também.
6. Passe para o modo leitura (botão do livro, na barra do editor) e clique com o botão direito no
   parágrafo.

O que deve acontecer: da extensão ficam só **Go to Heading…**, **Fold All Headings**, **Unfold All
Headings** e **Open in Text Editor**, e as duas entradas de link sobre um link. **Cut** e **Paste**
são do VS Code, continuam no menu e não fazem nada no modo leitura: é uma limitação conhecida. Volte
ao modo de edição.

7. Com o cursor numa linha vazia, botão direito e **Insert → Insert Table** (**Inserir → Inserir
   Tabela**): a tabela entra onde o cursor está.

## Seções recolhidas pelos títulos

Este documento serve de exemplo: tem três partes, cada uma com duas seções menores.

### Com o mouse

1. Passe o mouse sobre o editor: à esquerda de cada título aparece um triângulo.
2. Clique no triângulo de «Fórmulas».

O que deve acontecer: tudo o que está sob esse título sai da tela, até o título «Menu do botão
direito», e o título fica seguido de `…`. O triângulo dele continua à vista, apontando para o lado,
mesmo com o mouse longe. No editor de texto ao lado, nada muda: o arquivo não é alterado.

3. Clique no `…`, ou de novo no triângulo: a seção volta, com as duas seções menores dentro dela.

### Com o teclado e os comandos

Os passos usam as partes de cima do documento, para que estas instruções continuem à vista.

1. Clique num parágrafo de «O que conferir nas fórmulas», lá em cima, e pressione `⌥⌘[`
   (`Ctrl+Shift+[` fora do macOS).

O que deve acontecer: a seção «O que conferir nas fórmulas» é recolhida, e o cursor vai para o fim
do título dela. Pressione de novo: a parte «Fórmulas» inteira é recolhida. Uma terceira vez
recolheria o documento todo, sob o título principal.

2. Com o cursor no fim do título «Fórmulas», pressione `⌥⌘]` (`Ctrl+Shift+]`).

O que deve acontecer: «Fórmulas» é expandida, e a seção «O que conferir nas fórmulas», que estava
recolhida dentro dela, continua recolhida, com o seu `…`. Expanda essa também.

3. Leia este passo até o fim antes de fazê-lo, porque ele some junto. Execute **Fold All Headings**
   (**Recolher Todos os Títulos**), `Cmd+K Cmd+0`: sobra na tela só o título principal, seguido de
   `…`. Para voltar, execute **Unfold All Headings** (**Expandir Todos os Títulos**), `Cmd+K Cmd+J`.
   Os dois comandos estão na Paleta de Comandos, no menu `…` da barra do editor e no menu do botão
   direito.

4. Recolha «Com o mouse» pelo triângulo. Ponha o cursor no fim do título recolhido e pressione a
   seta para a direita.

O que deve acontecer: o cursor pula a seção escondida e vai para o começo da linha seguinte a ela.
Pressione `Backspace` ali: a seção abre, com o cursor no fim dela, e nada é apagado.

5. Recolha «Com o mouse» de novo, ponha o cursor no fim do título e digite uma palavra.

O que deve acontecer: a palavra entra no título, e a seção continua recolhida. Pressione `Enter`: a
seção abre e a linha é quebrada. `Cmd+Z` desfaz.

6. Recolha «Fórmulas» e procure `Bhaskara` com `Cmd+F`.

O que deve acontecer: a busca abre a seção para mostrar o que achou. O mesmo vale para **Go to
Heading…** (`Cmd+Shift+O`) quando o título escolhido está dentro de uma seção recolhida.

7. Recolha uma seção, passe para outra aba e volte: ela continua recolhida. Feche a aba e abra o
   documento de novo: tudo aparece expandido, porque recolher é um estado da aba, e não do arquivo.
8. No modo leitura, os triângulos e os dois comandos funcionam do mesmo jeito.
