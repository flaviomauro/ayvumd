# Sugestões ao digitar

Se este documento abriu como texto, use o botão **Open in Visual Editor** (**Abrir no Editor
Visual**), na barra de título. Os nomes das entradas aparecem em inglês e, entre parênteses, como
ficam com o VS Code em português.

Para acompanhar o que está escrito no arquivo, deixe o editor de texto ao lado: **Open in Text
Editor** (**Abrir no Editor de Texto**) e arraste a aba para o lado.

Em qualquer passo, `Esc` fecha a lista sem escrever nada e `Cmd+Z` desfaz o que foi escrito.

## Arquivos e pastas num link

Veja também o

1. Clique no fim da linha `Veja também o`, digite um espaço e depois `[guia](`.

O que deve acontecer: o parêntese se fecha sozinho e aparece uma lista com as pastas `guia/` e
`midia/`, depois os documentos desta pasta (`alertas-e-notas.md`, `colar-e-digitar.md`…) e por último
`notas.txt`. A pasta `.vscode`, que existe aqui, não aparece.

2. Digite `gu`: a lista fica só com `guia/`. Pressione `Enter`.

O que deve acontecer: `guia/` é escrito, e a lista passa a mostrar o que há nessa pasta:
`instalacao.md` e `perguntas frequentes.md`.

3. Com `↓`, vá até `perguntas frequentes.md` e pressione `Tab`.

O que deve acontecer: o endereço fica `guia/perguntas%20frequentes.md`, com o espaço codificado.

4. Digite `#`: a lista mostra as seções desse documento (`perguntas-frequentes`, `como-instalo` e
   `onde-ficam-os-arquivos`), cada uma com o título ao lado. Escolha `como-instalo` com `Enter`.
5. Clique em outro parágrafo: o link aparece como `guia`. Com `Cmd+clique` nele (`Ctrl+clique` fora do
   macOS), o outro documento abre, já na seção escolhida.

### As seções deste documento

1. Numa linha vazia, digite `[notas](#`.

O que deve acontecer: a lista mostra as seções deste documento, na ordem em que estão, cada uma com o
título ao lado.

2. Digite `not`: a lista se reduz às seções que combinam. Escolha `notas-de-rodapé` com `Enter`.

### Numa imagem

1. Numa linha vazia, digite `![ícone](mi` e pressione `Enter` para escolher `midia/`.

O que deve acontecer: dentro de `midia/`, as figuras (`faixa.png` e `icone.png`) vêm antes de
`clipe.mp4`.

2. Escolha `icone.png` e clique em outro parágrafo: a imagem aparece.

## Notas de rodapé

Este parágrafo já tem uma nota[^prazo].

1. Clique no fim do parágrafo acima, digite um espaço e depois `[^`.

O que deve acontecer: a lista mostra `prazo`, com o começo do texto da nota ao lado, e `1`, com
**New footnote** (**Nova nota de rodapé**) ao lado.

2. Pressione `Enter` com `prazo` escolhida: `[^prazo]` é escrito, sem colchete sobrando.
3. Digite outro espaço e `[^` de novo. Com `↓`, vá até `1` e pressione `Enter`.

O que deve acontecer: `[^1]` é escrito no parágrafo, o editor vai para o fim do documento e o cursor
fica depois de `[^1]: `, pronto para o texto da nota. Digite `Uma nota nova.`

4. A nota nova começa com o número `2.` (a nota `prazo` é a 1). Com `Cmd+clique` nesse número, o
   editor mostra de novo o parágrafo, onde a referência aparece como o número 2.
5. No fim do parágrafo, digite um espaço e `[^fonte`: como nenhuma nota tem esse rótulo, a lista
   oferece `fonte` como nota nova. Pressione `Esc` e apague o que digitou.

## A lista de `/`

Clique no fim desta linha e pressione `Enter` duas vezes, para ficar numa linha vazia.

1. Digite `/`.

O que deve acontecer: aparece a lista do que pode ser inserido, com o Markdown de cada entrada ao
lado: **Heading 1** (**Título 1**) com `#`, **Bullet list** (**Lista com marcadores**) com `-`,
**Table** (**Tabela**) e as demais.

2. Digite `tab`: a lista fica com **Table** (**Tabela**) na frente e **Table of contents**
   (**Sumário**) depois. Pressione `Enter`.

O que deve acontecer: `/tab` some e uma tabela é inserida, com a primeira célula aberta. `Esc` sai da
célula.

3. Em outra linha vazia, digite `/` e, com as setas, escolha **Alert: Warning** (**Alerta: Aviso**).

O que deve acontecer: aparece um alerta amarelo, com o cursor na linha do texto. Digite o texto.

4. Experimente as outras entradas, cada uma numa linha vazia:

| Digite | Entrada | O que deve acontecer |
|---|---|---|
| `/h2` | **Heading 2** (**Título 2**) | A linha vira um título |
| `/task` | **Task list** (**Lista de tarefas**) | Aparece uma caixa de seleção |
| `/quote` | **Block quote** (**Citação**) | Começa uma citação |
| `/code` | **Code block** (**Bloco de código**) | Aparecem as cercas, com o cursor onde vai a linguagem |
| `/dia` | **Diagram…** (**Diagrama…**) | Abre a lista de modelos, e o escolhido é desenhado |
| `/foot` | **Footnote** (**Nota de rodapé**) | A referência é escrita e a nota começa no fim do documento |
| `/link` | **Link to document…** (**Link para documento…**) | Abre a lista de documentos e, depois, a de seções |
| `/rule` | **Horizontal rule** (**Linha horizontal**) | Aparece a linha, com o cursor abaixo dela |
| `/front` | **Front matter** | O front matter é criado no começo do documento |

As palavras em inglês valem sempre. Com o VS Code em português valem também as do nome em português:
`/tabela`, `/citação` (ou `/citacao`), `/nota`.

### Onde a lista não aparece

1. No meio de uma frase, digite `e/ou`: a barra é só uma barra.
2. Dentro do bloco de código abaixo, digite `/` numa linha vazia e, em outra, `[x](`: nada é sugerido.

```text
código
```

3. No modo leitura (botão do livro, na barra de título) nada é sugerido, porque nada é digitado.

### Pedir a lista

1. Numa linha vazia, pressione `Ctrl+Espaço` (no macOS, `Alt+Esc` também serve).

O que deve acontecer: a mesma lista de `/` aparece, sem a barra. Se `Ctrl+Espaço` não fizer nada, o
macOS pode estar usando essa tecla para trocar de teclado: use `Alt+Esc`.

2. Com a lista aberta, digite `ta`: ficam **Task list** (**Lista de tarefas**), **Table**
   (**Tabela**) e **Table of contents** (**Sumário**). Escolha uma, ou pressione `Esc` e apague o
   que digitou.
3. Digite `[x](`, feche a lista com `Esc` e pressione a mesma tecla: a lista de arquivos volta.

### Configurações

Em **Settings** (**Configurações**), procure por uma destas, mude e volte a este documento. A mudança
vale na hora, sem reabrir o editor.

| Configuração | O que muda aqui |
|---|---|
| `markdownVisual.slashCommands` | Desligada, `/` deixa de abrir a lista; pedida numa linha vazia, ela ainda aparece |
| `markdown.suggest.paths.enabled` | Desligada, arquivos e seções deixam de ser sugeridos; as notas continuam |
| `editor.acceptSuggestionOnEnter` | Em `off`, `Enter` quebra a linha e só `Tab` escolhe |
| `editor.suggestOnTriggerCharacters` | Desligada, a lista só aparece quando pedida |

## As notas

[^prazo]: Trinta dias corridos, contados da entrega.
