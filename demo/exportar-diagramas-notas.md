---
title: Exportar, diagramas e notas pelo teclado
lang: pt-BR
status: roteiro de teste
---

# Exportar para HTML, diagramas ampliados e salvos, e notas pelo teclado

Três coisas que entraram nesta versão. Se este documento abriu como texto, use o botão **Open in
Visual Editor** (**Abrir no Editor Visual**), na barra de título. Os textos do editor aparecem em
inglês e, entre parênteses, como ficam com o VS Code em português.

## 1. Exportar para HTML

1. Abra a Paleta de Comandos (`Cmd+Shift+P`) e execute **Markdown Visual: Export to HTML…**
   (**Exportar para HTML…**). O mesmo comando está no menu `…` da barra do editor.

O que deve acontecer: o VS Code pergunta onde salvar, já com o nome `exportar-diagramas-notas.html`,
ao lado deste arquivo. Depois de salvar, um aviso diz **Exported to
exportar-diagramas-notas.html.** (**Exportado para …**) e oferece **Open in Browser** (**Abrir no
Navegador**). Este documento não muda.

2. Clique em **Open in Browser**.

O que deve acontecer: o navegador abre a página. O nome dela, na aba, é **Exportar, diagramas e
notas pelo teclado**, o `title` do front matter deste arquivo; o front matter não aparece. Confira
na página o que está em [O que a página leva](#o-que-a-página-leva), mais abaixo:

| O quê | Como deve estar na página |
|---|---|
| Títulos e links para seções | Clicar em **O que a página leva**, acima, leva à seção |
| Tarefas | Duas caixas, uma marcada; clicar nelas não muda nada |
| Alerta | Com a barra e o título na cor do tipo |
| Tabela | Com bordas, a segunda coluna alinhada à direita |
| Seção que abre e fecha | Fechada; o clique no resumo abre e fecha |
| Imagem do projeto | Aparece, e está dentro do arquivo `.html` |
| Fórmulas | Desenhadas, como no editor |
| Bloco de código | Em letra de máquina, sem cores |
| Diagramas da parte 2 | Desenhados em cores claras, como imagens |
| Notas da parte 3 | O número leva à nota, e a seta no fim da nota leva de volta |

3. Copie o arquivo `.html` para outra pasta (a Mesa, por exemplo) e abra a cópia no navegador.

O que deve acontecer: a imagem, os diagramas e as fórmulas continuam aparecendo, porque estão dentro
do arquivo. Só o link para outro documento deixa de valer: ele fica como está escrito aqui
(`comece-aqui.md`), e vale enquanto a página estiver ao lado deste arquivo.

4. No navegador, peça para imprimir a página (`Cmd+P`) e olhe a prévia.

O que deve acontecer: a página sai em preto sobre branco, sem cortar no meio a tabela, o bloco de
código nem os diagramas. Salvar como PDF por ali é o caminho para ter um PDF.

5. Se quiser, troque o sistema entre a aparência clara e a escura com a página aberta.

O que deve acontecer: a página acompanha.

6. De volta ao VS Code, entre no modo leitura (botão do livro) e exporte de novo.

O que deve acontecer: o mesmo. Exportar não muda o documento.

### O que a página leva

Texto com **negrito**, *itálico*, `código`, um [link da web](https://example.com/), um link para
[outra seção](#3-notas-de-rodapé-pelo-teclado) e um para [outro documento](comece-aqui.md).

- [ ] Uma tarefa por fazer.
- [x] Uma tarefa feita.

> [!TIP]
> Um alerta: na página, ele tem a cor do tipo.

| Item | Quantidade |
| :--- | ---: |
| Parafusos | 12 |
| Porcas | 8 |

<details>
<summary>Uma seção que abre e fecha</summary>

O texto de dentro da seção, com uma lista:

- um item;
- outro item.

</details>

![Faixa de exemplo](midia/faixa.png)

A fórmula $a^2 + b^2 = c^2$ no meio do texto, e uma em linhas próprias:

$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$

```js
const total = itens.reduce((soma, item) => soma + item.preco, 0);
```

## 2. Diagramas: ampliar e salvar como imagem

```mermaid
flowchart LR
  A[Documento] --> B[Exportar]
  B --> C[Página HTML]
  A --> D[Diagrama]
  D --> E[Ampliar]
  D --> F[Salvar como PNG ou SVG]
```

```plantuml
@startuml
actor Leitor
participant Editor
Leitor -> Editor: amplia o diagrama
Editor --> Leitor: mostra o desenho sobre o editor
Leitor -> Editor: salva como imagem
Editor --> Leitor: pergunta onde salvar
@enduml
```

1. Pare o ponteiro sobre o primeiro diagrama.

O que deve acontecer: dois botões aparecem no canto dele, **Enlarge** (**Ampliar**) e **Save as
picture** (**Salvar como imagem**).

2. Clique em **Enlarge**.

O que deve acontecer: o desenho aparece sobre o editor inteiro, do tamanho que cabe na janela, com
os botões **Zoom out** (**Diminuir**), **Zoom in** (**Aumentar**), **Fit to window** (**Ajustar à
janela**), **Save as picture** (**Salvar como imagem**) e **Close** (**Fechar**) no alto.

3. Com o desenho ampliado, experimente:

   - `+` e `-` aumentam e diminuem, e `0` volta ao tamanho que cabe;
   - `Cmd` com a roda do mouse, ou o gesto de pinça, aumenta e diminui em torno do ponteiro;
   - arrastar o desenho, a roda do mouse e as setas o movem;
   - `Tab` anda pelos botões;
   - `Esc`, ou **Close**, volta ao editor.

O que deve acontecer: cada um faz o que está dito, e ao fechar o editor está como estava.

4. Clique com o botão direito sobre o segundo diagrama e escolha **Save Diagram as Picture…**
   (**Salvar Diagrama como Imagem…**).

O que deve acontecer: o VS Code pergunta onde salvar, já com o nome
`exportar-diagramas-notas-diagram-2.png` (`…-diagrama-2.png` com o VS Code em português). Depois de
salvar, um aviso diz **Saved to …** (**Salvo em …**). Aberta em outro programa, a imagem tem fundo
branco, cores claras e o dobro do tamanho do desenho.

5. Repita o passo 4 e, na janela de salvar, troque o fim do nome para `.svg` (ou escolha **SVG
   image** na lista de formatos).

O que deve acontecer: é gravado um SVG, que um navegador abre e amplia sem perder a nitidez.

6. Clique no primeiro diagrama, para abrir o código dele, e execute pela Paleta de Comandos
   **Markdown Visual: Enlarge Diagram** (**Ampliar Diagrama**).

O que deve acontecer: é ampliado o diagrama em cujo código o cursor está. Com o cursor num
parágrafo, o mesmo comando avisa, no alto do editor, **There is no diagram at the cursor.** (**Não
há diagrama na posição do cursor.**).

7. No modo leitura (botão do livro), repita os passos 1, 2 e 4.

O que deve acontecer: o mesmo. Ampliar e salvar não mudam o documento.

## 3. Notas de rodapé pelo teclado

O prazo é de trinta dias[^prazo], contados da entrega[^entrega]. O mesmo prazo[^prazo] vale para a
devolução. Esta referência não tem nota[^faltando].

[^prazo]: Dias corridos, conforme a cláusula 4.

[^entrega]: A data que consta no recibo.

[^sobra]: Uma nota a que o texto não se refere.

`F12` é a tecla de **Go to Footnote** (**Ir para a Nota de Rodapé**), que também está na Paleta de
Comandos. Num teclado em que as teclas de função controlam o brilho e o volume, é `fn+F12`.

1. Clique no primeiro número 1 do parágrafo acima, depois de "trinta dias", sem `Cmd`. A referência
   aparece como está escrita, `[^prazo]`. Pressione `F12`.

O que deve acontecer: o cursor vai para o começo do texto da nota 1 ("Dias corridos…"), e a linha
fica destacada por um instante.

2. Pressione `F12` de novo.

O que deve acontecer: o cursor volta à referência de onde veio.

3. Clique no segundo número 1, depois de "O mesmo prazo", e pressione `F12` duas vezes.

O que deve acontecer: o cursor vai à nota e volta a esta segunda referência, e não à primeira.

4. Clique no texto da nota 2 ("A data que consta no recibo") e pressione `F12`.

O que deve acontecer: como o cursor não veio de uma referência, ele vai ao primeiro ponto do texto
que se refere à nota, depois de "contados da entrega".

5. Clique em `[^faltando]`, no fim do parágrafo, e pressione `F12`.

O que deve acontecer: um aviso no alto do editor diz **No note is written for this reference.**
(**Não há nota escrita para esta referência.**).

6. Clique na nota `[^sobra]` e pressione `F12`.

O que deve acontecer: o aviso diz **Nothing in the text refers to this note.** (**Nada no texto se
refere a esta nota.**).

7. Clique neste parágrafo e pressione `F12`.

O que deve acontecer: o aviso diz **The cursor is not on a footnote.** (**O cursor não está numa
nota de rodapé.**).

8. No modo leitura (botão do livro), clique no número 2 do parágrafo das notas e, depois, no número
   que fica à frente da nota.

O que deve acontecer: o primeiro clique mostra a nota e o segundo volta ao texto, com a linha de
chegada destacada. Lendo, não há cursor: `F12` não faz nada, e basta clicar.
