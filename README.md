<p align="center">
  <img src="https://raw.githubusercontent.com/flaviomauro/ayvumd/main/docs/logo.png" alt="AyvuMD — Visual Markdown" width="220" />
</p>

# AyvuMD — Visual Markdown

## Why "AyvuMD"?

**Ayvu** (pronounced *ai-VOO*) comes from the Guarani Mbyá language and cosmology (*Ayvú Rapyta*), spoken by an Indigenous people in Brazil. It means **word**, **language**, and **soul** — representing the foundational essence of human expression. Created in Brazil, **AyvuMD** brings that focus to Markdown: turning plain text into a clear, visual, and fluid writing experience.

---

## Por que "AyvuMD"?

**Ayvu** (pronuncia-se *ai-VÚ*) vem da língua e cosmologia Guarani Mbyá (*Ayvú Rapyta*), povo indígena originário do Brasil. A palavra significa simultaneamente **palavra**, **linguagem** e **alma** — representando o fundamento da expressão humana. Criado no Brasil, o **AyvuMD** traz esse conceito para o Markdown, transformando texto puro em uma experiência de escrita visual, clara e fluida.

---

Editor e leitor visual de Markdown para o VS Code. O arquivo continua sendo Markdown puro: a
extensão só muda a forma de vê-lo e de editá-lo.

- **Prévia ao vivo.** Títulos, negrito, itálico, listas, citações, links, imagens e blocos de código
  aparecem formatados enquanto você digita. Os caracteres de marcação (`#`, `**`, `[ ]( )`…) somem e
  reaparecem só no trecho em que o cursor está.
- **Tabelas editáveis célula a célula.** Clique numa célula para editar; `Tab` e `Enter` andam pelas
  células; o menu `⋯` insere, move e remove linhas e colunas, ordena as linhas por uma coluna e
  muda o alinhamento.
- **Front matter campo a campo.** O bloco YAML do começo do arquivo aparece como uma tabela de
  propriedades: clique num nome ou num valor para mudá-lo, marque o que é verdadeiro ou falso e use
  o menu `⋯` para inserir e excluir propriedades. O que não cabe num campo continua editável como
  texto.
- **Alertas e notas de rodapé.** Uma citação que começa com `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`,
  `[!WARNING]` ou `[!CAUTION]` aparece com a barra e o título na cor do tipo. `[^1]` aparece como o
  número da nota, e um clique leva à nota e de volta ao texto. No modo leitura, na página exportada
  e na cópia como texto formatado, as notas ficam reunidas no fim, na ordem dos números.
- **O HTML mais comum.** `<kbd>`, `<sub>`, `<sup>`, `<br>`, uma imagem com largura (`<img width>`),
  um parágrafo centralizado, uma tabela (`<table>`, com células que ocupam várias colunas ou
  linhas), uma lista (`<ul>`, `<ol>`) e uma seção que abre e fecha (`<details>`) aparecem
  desenhados. Numa célula de tabela de Markdown, `<ul><li>…</li></ul>` vira uma lista. A lista do
  que é desenhado é fechada: o resto continua aparecendo como está escrito.
- **Diagramas Mermaid e PlantUML.** Blocos ` ```mermaid ` e ` ```plantuml ` são desenhados no lugar.
  Clique no desenho para editar o código, com o diagrama atualizado logo abaixo enquanto você digita.
  Dois botões sobre o desenho o mostram ampliado e o salvam como imagem (PNG ou SVG).
- **Fórmulas.** `$…$` no meio do texto, e `$$…$$` ou um bloco ` ```math ` em linhas próprias, são
  desenhados como fórmula, com as regras da prévia de Markdown do VS Code. Clique na fórmula para
  editar o texto dela, com o desenho ao lado enquanto você digita.
- **Também dentro de listas e citações.** Uma tabela, um diagrama, uma fórmula, um vídeo, um bloco de HTML ou
  uma seção que abre e fecha, escritos num item de lista, numa citação ou num alerta, são desenhados
  ali mesmo, alinhados com o texto em volta, e editados como os outros.
- **Links entre documentos do projeto.** Um link para outro arquivo Markdown abre esse arquivo no
  editor visual, já na seção indicada. Um comando escolhe o documento e a seção e escreve o link.
- **Sugestões ao digitar.** No endereço de um link, uma lista mostra os arquivos e as pastas do
  projeto e, depois de `#`, as seções; depois de `][`, os rótulos que o documento define; depois de
  `[^`, as notas de rodapé; depois da cerca de um bloco de código, as linguagens; e `/` no começo de
  uma linha lista o que pode ser inserido ali: título, lista, tabela, diagrama, alerta, nota.
- **Arrastar e soltar.** Uma imagem vira imagem, um vídeo vira um reprodutor, outro documento ou um
  endereço da web vira link.
- **Colar.** Uma imagem copiada, ou uma captura de tela, é salva ao lado do documento e entra no
  texto; um endereço colado sobre um trecho selecionado vira link; texto formatado copiado de uma
  página ou de uma planilha vira Markdown, com tabelas, listas e ênfase.
- **Sumário.** Um comando escreve a lista dos títulos do documento, com um link para cada um, e ela
  acompanha os títulos enquanto você digita.
- **Ir para um título, avisos e correções.** `Ctrl/Cmd+Shift+O` lista os títulos do documento. O que
  um corretor ortográfico ou outra extensão apontar aparece sublinhado, e `Ctrl/Cmd+.` lista as
  correções oferecidas.
- **Seções recolhidas pelos títulos.** Um triângulo na margem recolhe o que está sob um título e o
  mostra de novo. As teclas de recolher e expandir do editor de texto fazem o mesmo, e dois comandos
  recolhem e expandem todos os títulos de uma vez. O arquivo não muda.
- **Menu do botão direito.** Sobre um link, abre o link ou copia o endereço dele; no texto, reúne os
  comandos de formatar e de inserir e copia como texto formatado; em qualquer ponto, vai a um título,
  recolhe ou expande todos e abre o editor de texto.
- **Copiar como texto formatado.** Um comando copia a seleção, ou o documento inteiro, para ser
  colado num e-mail, num documento ou numa conversa com os títulos, as listas, as tabelas e os links,
  em vez das marcas do Markdown.
- **Exportar para HTML.** Um comando grava o documento como uma página só, que um navegador abre
  sozinha, com as imagens do projeto, os diagramas e as fórmulas dentro do arquivo e o código com as
  cores da linguagem.
- **Exportar para PDF.** Outro comando gera o PDF do documento, usando um navegador que já está no
  computador (Chrome, Edge, Chromium ou Brave), sem abrir janela e sem instalar nada.
- **Estrutura do documento na barra lateral.** Uma visão no Explorador lista os títulos do documento
  como uma árvore, acompanha a seção que está no alto do editor e leva ao título clicado.
- **Contagem de palavras.** A barra de status mostra quantas palavras o documento tem e o tempo de
  leitura e, com uma seleção, quantas estão selecionadas.
- **Rolagem acompanhada.** Com o editor visual e o editor de texto do mesmo arquivo lado a lado,
  rolar um leva o outro à mesma linha do documento. Dois editores visuais do mesmo arquivo também
  se acompanham.
- **Digitação como no editor de texto.** Parênteses e colchetes se fecham sozinhos, um caractere de
  marcação digitado sobre uma seleção a envolve, e vários cursores digitam juntos.
- **Editor padrão, se você quiser.** Um comando faz todo arquivo Markdown abrir direto no editor
  visual, e outro desfaz. Ao passar do editor de texto para o visual, ou de volta, você continua no
  mesmo lugar do documento.
- **Modo leitura.** Um botão na barra do editor alterna entre editar e apenas ler.
- **Tema claro e escuro.** Um botão alterna entre os dois temas que você escolheu no VS Code.
- **Em seis idiomas.** Inglês, português do Brasil, espanhol (com o vocabulário de sete países),
  francês, alemão e italiano, conforme o idioma do VS Code.
- **O texto não é reescrito.** Só mudam os caracteres que você alterou. O HTML que não está na
  lista e links entre colchetes duplos aparecem como estão no arquivo.

A lista de arquivos, o controle de versões, a busca e a conversa com agentes são os do próprio
VS Code: a extensão acrescenta só o editor.

## Como usar

Abra um arquivo `.md` e use uma destas formas:

- o botão **Abrir no Editor Visual** na barra de título do editor de texto: é o que tem o ícone do
  Markdown, um `M` com uma seta para baixo. O botão da página com a lupa, que fica perto dele, é
  **Abrir Prévia ao Lado**, do próprio VS Code: mostra a prévia do VS Code, e não este editor;
- o menu de contexto do arquivo no Explorador, **Abrir no Editor Visual**;
- a Paleta de Comandos, **Markdown Visual: Abrir no Editor Visual**;
- **Abrir Com…** → **Editor Visual de Markdown**.

O botão **Abrir no Editor de Texto** leva de volta ao editor comum. Os dois podem ficar lado a lado
no mesmo arquivo: o que muda em um aparece no outro.

Ao passar de um editor para o outro por esses botões, você continua no mesmo lugar: a mesma seleção,
feita no mesmo sentido, e a mesma linha no alto. No editor de texto, essa linha é a primeira da área
do editor; com os cabeçalhos fixos (`editor.stickyScroll.enabled`) ligados, o VS Code os desenha por
cima das primeiras linhas, como faz quando é você quem rola. Ir e voltar sem rolar devolve cada
editor ao ponto em que estava.

### Editor padrão dos arquivos Markdown

Instalada, a extensão só se oferece: os arquivos Markdown continuam abrindo no editor de texto. Para
que abram direto no editor visual, execute **Markdown Visual: Abrir Arquivos Markdown no Editor
Visual por Padrão**, na Paleta de Comandos ou no menu `…` da barra do editor visual. **Abrir
Arquivos Markdown no Editor de Texto por Padrão** desfaz.

Os dois comandos escrevem a configuração `workbench.editorAssociations` do usuário, e só quando você
os executa. O primeiro associa ao editor visual os nomes de arquivo que a extensão reconhece
(`*.md`, `*.markdown`, `*.mdown`, `*.mkd`, `*.mkdn` e `*.mdwn`); o segundo tira só essas associações.
O que você escolheu para outros arquivos fica como está. O mesmo efeito, à mão:

```json
"workbench.editorAssociations": {
  "*.md": "markdownVisual.editor"
}
```

Com o editor visual como padrão:

- Um arquivo aberto pelo Explorador, pela busca de arquivos ou por um link abre no editor visual.
- Uma comparação de duas versões, como as do controle de versões, continua sendo de texto.
- Outra extensão que pede o editor de texto de um arquivo continua recebendo o editor de texto.
- Um pedido para abrir o arquivo numa linha abre o editor visual no começo do documento: o VS Code
  não repassa a linha a editores como este.
- Se a área de trabalho tem a própria `workbench.editorAssociations` (em `.vscode/settings.json`),
  ela vem antes da sua. Os comandos avisam quando é esse o caso e não mexem nela.
- Se a extensão for desinstalada, a associação fica nas suas configurações e o VS Code volta a abrir
  os arquivos no editor de texto. Para não deixá-la, execute o segundo comando antes de desinstalar.

### Tabelas

Uma tabela é desenhada como tabela. Clique numa célula para editá-la: ao sair dela, só o texto dessa
célula muda no arquivo. O menu `⋯`, no canto da tabela (`Shift+F10` ou a tecla de menu, com uma
célula aberta), age sobre a linha e a coluna da célula em que o cursor está:

| Entradas | O que fazem |
|---|---|
| **Inserir linha acima**, **abaixo**; **Inserir coluna à esquerda**, **à direita** | Abrem uma linha ou uma coluna vazia, com a célula nova pronta para ser preenchida |
| **Mover linha para cima**, **para baixo** | Trocam a linha de lugar com a vizinha, como `Alt+↑` e `Alt+↓` numa célula |
| **Mover coluna para a esquerda**, **para a direita** | Trocam a coluna de lugar com a vizinha em todas as linhas; o alinhamento vai com ela |
| **Ordenar linhas por esta coluna**, em ordem crescente ou decrescente | Escrevem as linhas na ordem dos valores da coluna |
| **Excluir linha**, **Excluir coluna** | Removem a linha ou a coluna |
| **Alinhar coluna à esquerda**, **Centralizar coluna**, **Alinhar coluna à direita** | Mudam o alinhamento; escolher o que a coluna já tem o remove |
| **Editar tabela como texto** | Mostra o Markdown da tabela, até o cursor sair dela |

- **Nada é reformatado.** Mover e ordenar levam cada linha e cada célula como estão escritas, com os
  espaços que alinham as colunas no arquivo. Cada operação é um passo de desfazer.
- **A célula aberta vai junto** com a linha ou a coluna movida, para você continuar movendo ou
  digitando. O cabeçalho não muda de lugar nem entra na ordenação.
- **Como a ordenação compara.** Números vêm antes de textos e valem pelo valor: com vírgula ou ponto
  nos decimais, separador de milhar, sinal, moeda, porcentagem ou unidade (`1,5`, `-3`,
  `R$ 1.200,00`, `40 %`, `1.5 GB`). Textos seguem a ordem alfabética do idioma do VS Code, e os
  números dentro deles valem como números (`item 2` antes de `item 10`). Células vazias ficam por
  último nos dois sentidos, e linhas de mesmo valor continuam na ordem em que estavam.
- **O que vale é o que a célula mostra**, não as marcas: `**10**` é o número 10, e um link é
  ordenado pelo texto dele.
- **Uma tabela larga rola para o lado.** Nenhuma palavra é cortada no meio para a tabela caber: as
  colunas se estreitam enquanto há espaços onde quebrar a linha e, daí em diante, a tabela rola para
  o lado dentro da própria moldura, como na página exportada. Vale também para as tabelas escritas
  em HTML. Com uma célula aberta, o que está escrito nela (o endereço de um link, por exemplo)
  quebra em qualquer ponto e as colunas ficam onde estavam.

### Front matter

O front matter é o bloco YAML entre duas linhas `---`, no começo do arquivo:

```markdown
---
title: Guia de instalação
draft: false
tags: [guia, instalação]
description: >
  Um texto longo,
  em mais de uma linha.
author:
  name: Ana
aliases:
  - Instalação
  - Como instalar
---
```

O editor o mostra como uma tabela de propriedades, com o nome à esquerda e o valor à direita:

| No arquivo | Na tabela | Como se edita |
|---|---|---|
| `title: Guia de instalação` | O valor | Clique no valor e digite |
| `draft: true` ou `false` | Uma caixa de seleção | Clique na caixa, ou `Espaço` com o foco nela |
| `tags: [guia, instalação]` | Uma etiqueta por item | Clique e digite os itens separados por vírgula |
| `description: >` ou `\|`, com o texto nas linhas seguintes | O texto | Clique e digite; `Enter` quebra a linha |
| `author:` com propriedades nas linhas seguintes | As propriedades, recuadas sob o nome | Cada uma como acima |
| `aliases:` com um item por linha (`- item`) | Os itens, recuados sob o nome | Cada item como um valor |
| Referências (`&a`, `*a`), tipos (`!!str`), `{a: 1}`, listas de grupos, listas entre colchetes em várias linhas | O YAML como está escrito | Um clique abre o front matter como texto, naquele ponto |

- Um clique num nome o renomeia. Um nome vazio ou igual ao de outra propriedade do mesmo grupo não é
  aceito: o nome anterior volta.
- `Tab` e `Shift+Tab` passam de um campo ao outro; `Enter` e as setas para cima e para baixo andam
  pela coluna; `Esc` desiste do que foi digitado e volta ao texto. Num texto de várias linhas, `Enter`
  e as setas são do texto. Nada é escrito no documento enquanto o campo está aberto: ele é escrito
  quando o foco sai dele.
- O menu `⋯`, ao lado da tabela (`Shift+F10` ou a tecla de menu, com o foco num campo), insere uma
  propriedade abaixo da que tem o foco e exclui a propriedade com tudo o que está sob ela. Numa lista
  com um item por linha, insere e exclui itens. **Editar front matter como texto** mostra o YAML até
  o cursor sair dele.
- **Inserir Front Matter** (menu `…` da barra do editor e Paleta de Comandos) cria o bloco num
  documento que não o tem, com uma primeira propriedade cujo nome já está selecionado para ser
  trocado. Num documento que já tem front matter, leva o foco ao primeiro campo.
- Seta para cima, na linha logo abaixo do front matter, entra no último campo. `Backspace` nessa
  linha seleciona o front matter; pressionar de novo o apaga.
- No modo leitura a tabela aparece, sem edição.

O YAML não é reescrito: só mudam os caracteres do campo alterado. Comentários, aspas, ordem e recuo
ficam como estão no arquivo.

O que mais vale saber:

- O que você digita num valor é escrito sem aspas sempre que o YAML o lê de volta como o mesmo texto,
  e entre aspas quando elas são necessárias (`a: b`, um valor que começa com `#` ou `[`). Um valor que
  já estava entre aspas continua entre aspas. Por isso `true`, `12` ou `2024-01-01` digitados num
  valor sem aspas passam a ser, para quem lê o YAML, um booleano, um número e uma data.
- Comentários (`# …`) são mantidos, mas não aparecem na tabela. Um front matter que só tem
  comentários aparece como texto, para que nada fique escondido.
- Só `true` e `false`, em minúsculas, com inicial maiúscula ou em maiúsculas, viram caixa de seleção.
  `yes`, `no`, `on` e `off` aparecem como texto.
- Um front matter com YAML inválido, ou que não é uma lista de nomes e valores (uma lista ou um valor
  solto no topo, um nome que é uma lista ou uma referência, mais de um documento YAML), aparece como
  texto, para ser corrigido ali mesmo.
- O front matter só existe quando a primeira linha do arquivo é exatamente `---` e outra linha `---`
  o fecha. Enquanto a linha de fechamento não existe, tudo o que vem depois da primeira é lido como
  YAML e aparece como texto.
- Enquanto a tabela está desenhada, o cursor do texto fica abaixo dela. Para mexer no YAML
  diretamente, use **Editar front matter como texto** ou o editor de texto.

### Alertas

Uma citação cuja primeira linha é só uma destas marcas é um alerta, escrito como no GitHub:

```markdown
> [!NOTE]
> Informação que vale saber, mesmo numa leitura rápida.

> [!WARNING]
> Algo que pede atenção imediata.
```

O editor mostra um título no lugar da marca e pinta o título e a barra da citação com a cor do tipo:

| Marca | Título | Cor |
|---|---|---|
| `[!NOTE]` | Nota | Azul |
| `[!TIP]` | Dica | Verde |
| `[!IMPORTANT]` | Importante | Roxo |
| `[!WARNING]` | Aviso | Amarelo |
| `[!CAUTION]` | Cuidado | Vermelho |

- A marca pode estar em maiúsculas ou em minúsculas e precisa estar sozinha na primeira linha da
  citação. Com outra palavra entre os colchetes, ou com mais texto nessa linha, a citação é uma
  citação comum.
- O título aparece no idioma do VS Code; no arquivo fica a marca. Com o cursor na primeira linha, a
  marca aparece como está escrita, para ser trocada ou apagada.
- As cores são as que o tema do VS Code dá aos gráficos (`charts.blue`, `charts.green`,
  `charts.purple`, `charts.yellow` e `charts.red`), então acompanham o tema claro, o escuro e os de
  alto contraste. Não há ícone: o título e a cor distinguem os tipos.
- Um alerta dentro de uma lista ou de outra citação é desenhado do mesmo modo. A documentação do
  GitHub diz que lá os alertas não podem ficar dentro de outros elementos.
- Para escrever um alerta, digite `/` no começo de uma linha e escolha o tipo (veja
  [Sugestões ao digitar](#sugestões-ao-digitar)), ou faça uma citação e digite a marca na primeira
  linha. Não há comando na Paleta de Comandos.

### Notas de rodapé

```markdown
O prazo é de trinta dias[^prazo], contados da entrega[^1].

[^1]: Dias corridos.

[^prazo]: Conforme a cláusula 4,
que trata dos prazos.

    Um segundo parágrafo da mesma nota, recuado quatro espaços.
```

- `[^rótulo]` no texto aparece como o número da nota, sobrescrito. A nota começa com `[^rótulo]:`,
  em qualquer ponto do documento. Enquanto você edita, ela aparece onde está escrita, com o número
  na frente.
- **No modo leitura, as notas ficam reunidas no fim do documento**, abaixo de uma linha, na ordem
  dos números, cada uma com tudo o que tem (os parágrafos, as listas, o código), e não aparecem
  onde estão escritas. É como uma página as mostra, e como elas saem na
  [página exportada](#exportar-para-html), no [PDF](#exportar-para-pdf) e na
  [cópia como texto formatado](#copiar-como-texto-formatado). Ao voltar a editar, cada nota está de
  novo onde foi escrita, que é onde ela se edita.
- A nota continua no que vem depois dela recuado quatro espaços (ou um tab), como no GitHub: outros
  parágrafos, listas, blocos de código. Depois de uma linha em branco, a primeira linha sem esse
  recuo já não é da nota. O rótulo pode ficar sozinho na linha, com o texto na linha de baixo,
  recuado. Dentro de uma nota não se começa outra: ali, `[^outra]:` é texto.
- Os números seguem a ordem em que o texto se refere às notas pela primeira vez, como no GitHub, e
  não a ordem em que elas estão escritas nem o rótulo: no exemplo, `[^prazo]` é a nota 1 e `[^1]` é a
  nota 2. Uma referência digitada antes das outras renumera as demais.
- `Ctrl/Cmd+clique` no número leva à nota. No número que fica à frente da nota, leva de volta ao
  primeiro ponto do texto que se refere a ela. No modo leitura basta clicar, e o clique leva à nota
  no fim do documento. A linha de chegada fica destacada por um instante (ou a célula, quando esse
  ponto está numa tabela; ou a nota, no fim do documento), e o cursor continua onde estava.
- **Ir para a Nota de Rodapé** (`F12`, ou pela Paleta de Comandos) faz o mesmo pelo teclado, e leva
  o cursor junto: com o cursor numa referência, vai ao começo do texto da nota; com o cursor em
  qualquer linha da nota, volta à referência de onde ele veio ou, se não veio de nenhuma, ao primeiro
  ponto do texto que se refere a ela. Quando não há para onde ir (uma referência sem nota, uma nota a que nada se refere,
  o cursor fora de uma nota), um aviso no alto do editor diz por quê.
- Parar o mouse sobre o número mostra o começo da nota.
- Com o cursor encostado no número, a referência (ou o rótulo da nota) aparece como está escrita.
- Uma nota a que o texto não se refere fica com o rótulo como está escrito, sem número, e continua
  onde está escrita também no modo leitura. Uma referência a uma nota que não existe fica como
  texto.
- O rótulo não tem espaços nem colchetes, e maiúsculas e minúsculas não fazem diferença: `[^Prazo]` e
  `[^prazo]` são a mesma nota. Quando duas notas têm o mesmo rótulo, vale a primeira; a segunda fica
  onde está escrita, também no modo leitura.
- A referência numa célula de tabela também aparece como número e leva à nota. A nota pode estar
  dentro de uma citação ou de um item de lista, também de um item aninhado, onde ela fica com quatro
  espaços ou mais de recuo.
- `[^texto](endereço)` e `[^texto][ref]` continuam sendo links, como eram.
- Depois de `[^`, uma lista mostra as notas que o documento tem e oferece começar uma nova; `/` no
  começo de uma linha também oferece **Nota de rodapé** (veja
  [Sugestões ao digitar](#sugestões-ao-digitar)).

### Diagramas

Um bloco de código marcado como `mermaid`, ou como `plantuml` (ou `puml`), é desenhado no lugar:

````markdown
```plantuml
@startuml
Alice -> Bob: olá
@enduml
```
````

O comando **Inserir Diagrama…** oferece modelos prontos das duas linguagens (fluxograma, sequência,
classes, estados, casos de uso, Gantt, mapa mental e outros). Quando o código tem um erro, o lugar do
desenho mostra a mensagem do motor de diagramas; no PlantUML, com o número da linha.

Os dois motores vão dentro da extensão. O PlantUML é o motor oficial compilado para JavaScript: não
precisa de Java, de Graphviz nem de servidor, e nada do diagrama sai da sua máquina.

Com o ponteiro sobre um diagrama desenhado, dois botões aparecem no canto dele. Os mesmos dois
comandos estão no menu do botão direito sobre o diagrama e, na Paleta de Comandos, valem para o
diagrama em cujo código o cursor está. Funcionam também no modo leitura, e não mudam o documento.

- **Ampliar Diagrama** mostra o desenho sobre o editor inteiro, primeiro do tamanho que cabe na
  janela. Os botões do alto, ou as teclas `+` e `-`, aumentam e diminuem; `0` volta ao tamanho que
  cabe; `Ctrl/Cmd` com a roda do mouse, ou o gesto de pinça, aumenta e diminui em torno do ponteiro.
  Arrastar o desenho, a roda do mouse ou as setas o movem. `Tab` anda pelos botões, e `Esc` ou o
  botão **Fechar** volta ao editor.
- **Salvar Diagrama como Imagem…** pergunta onde salvar e grava um PNG ou, se o nome terminar em
  `.svg`, um SVG. O nome sugerido é o do documento com o número do diagrama
  (`notas-diagrama-2.png`). A imagem é o diagrama desenhado em cores claras, com as fontes que todo
  sistema tem: o PNG tem fundo branco e o dobro do tamanho do desenho, para ficar nítido num slide
  ou num documento; o SVG pode ser aberto e ampliado sem perda em qualquer programa que leia SVG.

### Fórmulas

As fórmulas são escritas em LaTeX, entre cifrões, e desenhadas pelo KaTeX:

````markdown
A área do círculo é $\pi r^2$, e $$e^{i\pi} + 1 = 0$$ fica numa linha só dela.

$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$

```math
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
```
````

- `$…$` é desenhada no meio do texto. `$$…$$` escrita no meio do texto é desenhada numa linha
  própria, centralizada.
- Em linhas próprias, a fórmula começa na linha que abre com `$$` e vai até a linha que termina
  com `$$`; pode caber numa linha só (`$$E = mc^2$$`). Um bloco de código marcado como `math` é
  desenhado do mesmo jeito.
- Com o cursor numa fórmula do texto, ela aparece como está escrita, com o desenho logo depois.
  Um clique numa fórmula de linhas próprias abre o texto dela, com o desenho logo abaixo,
  refeito enquanto você digita. No modo leitura as fórmulas ficam sempre desenhadas.
- Dinheiro não vira fórmula: em `custa $5, e não $10` nada muda. As regras dos cifrões são as da
  prévia de Markdown do VS Code: o que abre não vem logo depois de uma letra, de um número, de
  `\` ou de outro cifrão; o que fecha não vem logo antes de uma letra ou de um número; e `\$` é
  sempre um cifrão comum.
- Também nas células de tabela e dentro de listas, de citações e de alertas.
- Uma fórmula que o KaTeX não consegue ler aparece como foi escrita, na cor de erro do tema, com
  a mensagem dele ao parar o mouse em cima. Um comando que ele não conhece aparece nessa cor, e o
  resto da fórmula é desenhado.
- **Inserir Fórmula** (no menu `…` da barra do editor e na Paleta de Comandos) escreve as duas
  linhas de `$$` abaixo da linha do cursor e deixa o cursor entre elas. `/` no começo de uma linha
  também oferece **Fórmula**, e `$` digitado com um trecho selecionado envolve a seleção. Com
  `markdown.math.enabled` desligada, o comando não é oferecido: nem no menu `…`, nem no menu do
  botão direito, nem na Paleta, nem na lista de `/`.

A extensão segue as duas configurações que o VS Code tem para fórmulas: `markdown.math.enabled`
(desligada, os cifrões são texto e um bloco `math` é um bloco de código como os outros) e
`markdown.math.macros`, as macros que valem em todas as fórmulas:

```json
"markdown.math.macros": { "\\RR": "\\mathbb{R}" }
```

O KaTeX vai dentro da extensão, com a folha de estilo e as fontes dele, e só é carregado quando o
documento tem uma fórmula. Nada é buscado na internet.

### Links entre documentos

Os links são Markdown padrão, com o caminho a partir do documento em que estão:

```markdown
Veja a [instalação](guia/instalacao.md#requisitos), a [seção abaixo](#detalhes)
e a [linha 12 do script](scripts/build.sh#L12).
```

- Um link para outro arquivo Markdown abre esse arquivo no editor visual. Com `#secao`, o editor já
  mostra a seção; se ela não existe, um aviso diz qual não foi encontrada.
- `#secao` sozinho leva à seção do próprio documento.
- A seção é o título em minúsculas, com hífens no lugar dos espaços e sem pontuação, como no GitHub:
  `## Como usar` é `#como-usar`. Títulos repetidos recebem `-1`, `-2`…
- Um link para outro tipo de arquivo abre no editor do VS Code; `#L12` abre na linha 12.
- Links por referência (`[texto][ref]`, `[texto][]` e `[ref]`, com `[ref]: endereço` em outro ponto do
  documento) são mostrados e abrem como os demais. O mesmo vale para imagens por referência. A
  definição é lida como o Markdown manda: começa um parágrafo (vem depois de uma linha em branco, de
  um título ou de outra definição) e tem só o endereço e, se houver, um título entre aspas. Uma linha
  como `[Nota]: isto é importante` é texto, e `[Nota]` não vira link.

**Inserir Link para Documento…** (no menu `…` da barra do editor e na Paleta de Comandos) lista os
documentos Markdown do projeto e, depois, as seções do documento escolhido. O texto selecionado vira o texto do link; sem seleção, o link mostra o título do documento
ou da seção. O documento precisa estar salvo, porque o caminho é escrito a partir dele.

No modo edição um link abre com `Ctrl/Cmd+clique`; no modo leitura basta clicar.

### Sugestões ao digitar

Enquanto você digita, o editor oferece o que cabe naquele ponto, numa lista abaixo do cursor, como o
editor de texto do VS Code faz. `↑` e `↓` andam pela lista, `Tab` ou `Enter` escolhem e `Esc` fecha.
Continuar digitando reduz a lista ao que combina com o que foi digitado.

**No endereço de um link ou de uma imagem**, depois de `](`:

```markdown
Veja a [instalação](gu
```

- A lista mostra o que há na pasta do documento: primeiro as pastas, depois os documentos Markdown
  (numa imagem, as figuras) e por fim os outros arquivos.
- Escolher uma pasta escreve o nome dela com `/` e mostra o que há dentro. `../` sobe uma pasta, e um
  endereço que começa com `/` parte da pasta do projeto.
- Depois de `#`, a lista mostra as seções do arquivo escrito antes dele, cada uma com o título ao
  lado. `#` sozinho mostra as seções do próprio documento.
- O nome é escrito como o endereço precisa, do mesmo modo que nas sugestões do editor de texto: o
  espaço vira `%20`, e parênteses, `#`, `?` e `%` também são codificados; os acentos ficam como são.
  Num endereço entre `<` e `>` (`[guia](<meu guia.md>)`), espaços e parênteses ficam como estão.
- O mesmo vale para o endereço de uma definição de link (`[ref]: `).
- Nomes que começam com ponto e a pasta `node_modules` não aparecem, e de cada pasta são mostradas
  até 500 entradas. Num endereço da web nada é sugerido.

**Depois de `[^`**, a lista mostra as notas de rodapé do documento, cada uma com o começo do seu
texto, e por último uma nota nova: com o rótulo que você digitou, se nenhuma nota o tem, ou com o
primeiro número livre. Escolher uma nota escreve a referência. Escolher a nota nova escreve a
referência e começa a nota no fim do documento (`[^2]: `), com o cursor nela, para você digitar o
texto.

**Depois de `][`**, num link ou numa imagem por referência (`[texto][` e `![texto][`), a lista
mostra os rótulos a que o documento dá um endereço (`[rótulo]: endereço`), cada um com o endereço ao
lado. Maiúsculas e minúsculas não fazem diferença, e os rótulos que começam com o que foi digitado
vêm antes dos que só o contêm. Escolher escreve o rótulo e fecha o colchete.

**Depois da cerca que abre um bloco de código** (` ``` ` ou `~~~`), a lista mostra as linguagens
que começam com o que você digitou: na frente, o que o editor desenha (`mermaid`, `plantuml` e, com
as fórmulas ligadas, `math`); depois, as linguagens que ele realça, em ordem alfabética.

- A lista aparece depois da primeira letra, e some quando o que está escrito já é um nome conhecido
  (`js`, `py`, `python`), para que `Enter` quebre a linha. `Ctrl+Espaço` a pede em qualquer caso,
  também logo depois da cerca, quando ela mostra tudo.
- O nome sugerido é o mais usado para a linguagem (`cpp` para C++, `csharp` para C#), a não ser que
  você esteja digitando outro: `ba` sugere `bash`, e `she`, `shell`.
- Além dos nomes das linguagens, o editor entende os nomes curtos mais comuns (`py`, `rs`, `kt`,
  `md`, `golang`, `docker`, `ps1`, `patch` e outros) e dá ao bloco as cores da linguagem. Um bloco
  marcado como `text` ou `plaintext` fica sem cores.

**Depois de `/` no começo de uma linha**, a lista mostra o que pode ser inserido ali, com o Markdown
que cada entrada escreve:

| Entrada | O que faz |
|---|---|
| **Título 1**, **Título 2**, **Título 3** | Faz da linha um título |
| **Lista com marcadores**, **Lista numerada**, **Lista de tarefas** | Começa a lista |
| **Citação** | Começa a citação |
| **Bloco de código** | Escreve as duas cercas e deixa o cursor depois da primeira, onde vai a linguagem |
| **Tabela** | Insere uma tabela, com a primeira célula aberta |
| **Diagrama…** | Mostra os modelos de diagrama e insere o escolhido |
| **Fórmula** | Escreve as duas linhas de `$$` e deixa o cursor entre elas (só com `markdown.math.enabled` ligada) |
| **Alerta: Nota**, **Dica**, **Importante**, **Aviso**, **Cuidado** | Escreve a marca do alerta e deixa o cursor na linha do texto |
| **Nota de rodapé** | Escreve a referência, com o primeiro número livre, e começa a nota no fim do documento |
| **Link para documento…** | Mostra os documentos do projeto e as seções do escolhido, e escreve o link |
| **Linha horizontal** | Escreve a linha e deixa o cursor abaixo dela |
| **Sumário** | Escreve o [sumário](#sumário) dos títulos que vêm depois do cursor |
| **Front matter** | Cria o front matter no começo do documento, ou vai para o que já existe |

- Digite depois da barra para achar uma entrada: `/tab`, `/alerta`, `/h2`. Vale o começo de qualquer
  palavra do nome, no idioma do VS Code ou em inglês, com ou sem acento. A fórmula também atende por
  `/math` e `/latex`.
- Ao escolher, a barra e o que foi digitado depois dela saem do texto. `Esc` fecha a lista e deixa a
  barra onde está.
- A lista aparece quando a barra é a primeira coisa da linha e o cursor está no fim dela. Antes da
  barra só pode haver o recuo e as marcas da citação ou do item de lista em que a linha está (`> /`,
  `- /`, `1. /`). Em qualquer outro ponto, `/` é só uma barra.
- Numa citação e num item de lista, a lista mostra o que cabe ali, e o que você escolhe é escrito
  depois das marcas, dentro da citação ou do item:
  - Numa citação (`> /`), tudo menos o sumário e o front matter. As outras linhas do que é inserido
    levam a marca da citação. Um alerta só é oferecido na primeira linha da citação, que é onde a
    marca dele vale.
  - Depois do marcador de um item (`- /`, `1. /`), o que pode começar naquela linha: citação, bloco
    de código, alerta, nota de rodapé e link para documento.
  - Depois da caixa de uma tarefa (`- [ ] /`), o que vai no texto: nota de rodapé e link para
    documento.
- Tabela, diagrama e fórmula são desenhados no lugar das suas linhas, e por isso precisam de linhas
  só deles. Para ter um deles dentro de um item de lista, peça a lista numa linha do item recuada
  como o texto dele: depois de `Enter` no fim do item, `Backspace` troca o marcador novo por esse
  recuo. O bloco é escrito ali, com o mesmo recuo em todas as linhas.
- `markdownVisual.slashCommands` desliga essa lista.

`Ctrl+Espaço` pede a lista quando ela não está aberta (no macOS, `Alt+Esc` também). Numa linha vazia,
mostra o que pode ser inserido, sem a barra, e o que você digitar em seguida reduz a lista. Isso vale
mesmo com `markdownVisual.slashCommands` desligada.

Nada é sugerido dentro de código, de HTML e do front matter, nas células de uma tabela, no modo
leitura nem num documento somente leitura. A lista segue três configurações do VS Code:
`editor.suggestOnTriggerCharacters` (desligada, a lista só aparece com `Ctrl+Espaço`),
`editor.acceptSuggestionOnEnter` (em `off`, só `Tab` escolhe, e `Enter` quebra a linha) e
`markdown.suggest.paths.enabled` (desligada, arquivos e seções não são sugeridos).

### Arrastar e soltar

Solte sobre o texto, no ponto em que o resultado deve entrar:

| O que é arrastado | O que entra no documento |
|---|---|
| Imagem do projeto | A imagem, na largura do documento: `![nome](caminho)` |
| Vídeo do projeto | Um reprodutor, numa linha própria: `<video src="caminho" controls title="nome"></video>` |
| Outro documento Markdown | Um link com o título do documento: `[Título](caminho)` |
| Outro arquivo ou uma pasta | Um link com o nome: `[nome.ext](caminho)` |
| Link de uma página da web | Um link com o texto que a página mostrava: `[Título](https://…)` |
| Endereço da web sem título | O endereço como link: `<https://…>` |
| Endereço de uma imagem na web | A imagem: `![nome](https://…)`, que só aparece com as imagens da internet ligadas |

- **Do Explorador do VS Code, segure `Shift` ao soltar.** Sem `Shift`, o VS Code abre o arquivo
  arrastado, como sempre faz.
- Quando o endereço da web aponta para uma seção da página, ela aparece no texto do link:
  `[Título (#secao)](https://…#secao)`.
- O título de um link da web é o que o navegador coloca no arrasto. A extensão não acessa a página:
  arrastado da barra de endereços, um endereço chega sem título e entra como endereço.
- Nada é copiado para o projeto. Um arquivo de fora dele (do Finder, do Explorador de Arquivos) não é
  aceito, e um aviso diz como proceder: copie o arquivo para o projeto e arraste-o do Explorador.
- No modo leitura e em documentos somente leitura, nada é solto.

### Colar

O que está na área de transferência decide o que a colagem faz:

| O que foi copiado | O que entra no documento |
|---|---|
| Uma imagem: captura de tela, imagem copiada de um programa, arquivo de imagem copiado no gerenciador de arquivos | O arquivo é salvo e a imagem entra: `![image](image.png)` |
| Um arquivo de vídeo | O arquivo é salvo e entra um reprodutor, numa linha própria |
| Um arquivo de som | O arquivo é salvo e entra um link: `[voz.mp3](voz.mp3)` |
| Um endereço da web, com um trecho selecionado | O trecho vira link: `[trecho](https://…)` |
| Um endereço da web, sem seleção | O endereço, como texto |
| Texto formatado, de uma página, de um editor de textos ou de uma planilha | Markdown: títulos, negrito, itálico, tachado, código, links, listas, citações e tabelas |
| Qualquer outra coisa | O texto, como sempre |

O lugar e o nome do arquivo salvo seguem as configurações do editor de Markdown do próprio VS Code,
para que colar aqui deixe o arquivo onde colar no editor de texto deixaria:

- Sem configuração, o arquivo fica ao lado do documento, com o nome que tinha (`image.png` para uma
  captura de tela). Se já existe um arquivo com esse nome, o novo recebe um número: `image-1.png`.
- `markdown.copyFiles.destination` escolhe a pasta, por padrão de nome do documento. Por exemplo,
  uma pasta de imagens por documento:

  ```json
  "markdown.copyFiles.destination": {
    "**/*.md": "imagens/${documentBaseName}/"
  }
  ```

- `markdown.copyFiles.overwriteBehavior` em `overwrite` substitui o arquivo de mesmo nome em vez de
  numerar o novo.
- `markdown.editor.filePaste.enabled` em `never` desliga a colagem de arquivos, e
  `markdown.editor.filePaste.copyIntoWorkspace` em `never` impede que sejam copiados para o projeto.
- `markdown.editor.pasteUrlAsFormattedLink.enabled` decide quando um endereço vira link: só sobre uma
  seleção (o padrão), sempre que possível, sempre ou nunca.

O que mais vale saber:

- Só imagens, vídeos e sons são salvos, até 20 arquivos e 64 MB por colagem, e sempre com extensão
  de imagem, de vídeo ou de som: um arquivo que se diz imagem e se chama `build.sh` é salvo como
  `build.sh.png`. O resto da colagem é recusado, com um aviso.
- O documento precisa estar salvo: sem isso não há pasta ao lado dele.
- Dentro de um bloco de código, de HTML, de um link, de uma referência a uma nota de rodapé ou do
  front matter, o que é colado entra como texto. O mesmo vale para texto copiado de um editor do
  VS Code, que é código.
- **Colar como Texto Simples** (Paleta de Comandos e menu `…` da barra do editor) cola só o texto.
  Para nunca converter texto formatado, desligue `markdownVisual.pasteAsMarkdown`.
- Desfazer a colagem retira do documento o que foi escrito, mas o arquivo salvo continua na pasta.
- No modo leitura e em documentos somente leitura, nada é colado.

### Copiar como texto formatado

**Copiar como Texto Formatado**, na Paleta de Comandos, no menu `…` da barra do editor e no menu do
botão direito, põe na área de transferência o que está selecionado ou, sem nada selecionado, o
documento inteiro, sem o front matter. Colado num e-mail, num editor de documentos ou numa conversa,
o texto chega com os títulos, as listas, as tabelas, o negrito e os links, em vez das marcas do
Markdown. Funciona também no modo leitura.

- **O que vai.** Títulos, parágrafos, ênfase, código, listas (as de tarefas com ☐ e ☑), citações,
  alertas com o título, tabelas com o alinhamento, linhas horizontais, blocos de código, notas de
  rodapé com o número, reunidas no fim, abaixo de uma linha e na ordem dos números, e o HTML da
  [lista](#html), com as tabelas e as listas escritas em HTML. Um
  link por referência (`[texto][rótulo]`) leva o endereço definido no documento, mesmo com a
  definição fora da seleção.
- **O que só faz sentido no projeto vira texto.** Um link para outro arquivo ou para uma seção do
  documento fica só com o texto dele, e uma imagem do projeto, com a descrição (ou o nome do
  arquivo). Links e imagens da web (`http`, `https` e `mailto`) continuam links e imagens.
- **Nada é desenhado.** Uma fórmula vai como está escrita (`$x^2$`), um diagrama como o código dele
  e um vídeo como o HTML que o escreve.
- **Como texto simples** vai o próprio Markdown, que é o que um programa sem formatação recebe.
  Colada de volta neste editor, a cópia é esse Markdown, e não o texto formatado lido de novo.
- **Várias seleções** são copiadas uma depois da outra, na ordem do documento.
- **Sem atalho de fábrica.** `Ctrl/Cmd+C` continua copiando o Markdown da seleção. Para dar uma
  tecla a este comando, use os **Atalhos de Teclado** do VS Code
  (`markdownVisual.copyAsFormattedText`).
- **Pelo menu `…` ou pela Paleta**, a cópia é feita quando o editor volta a ter o foco, um instante
  depois; o comando leva o foco para ele. Se a área de transferência não aceitar a cópia, um aviso
  aparece no alto do editor.

### Exportar para HTML

**Exportar para HTML…**, na Paleta de Comandos e no menu `…` da barra do editor, grava o documento
como uma página só, que um navegador abre sozinha: o texto formatado, a folha de estilos, as imagens
do projeto, os diagramas e as fórmulas vão dentro do arquivo. O comando pergunta onde salvar (por
padrão, ao lado do documento, com o mesmo nome e `.html`) e, depois de salvar, oferece abrir a página
no navegador. O documento não muda, e o comando funciona também no modo leitura.

- **O que a página tem.** O que a [cópia como texto formatado](#copiar-como-texto-formatado) leva e
  mais o que só uma página pode ter: títulos com âncora, links para as seções do documento e para
  arquivos ao lado dele, tarefas como caixas marcadas, alertas com a cor do tipo, notas de rodapé
  reunidas no fim da página, com link de ida e de volta, seções que abrem e fecham (`<details>`) e
  vídeos com reprodutor.
- **Imagens.** Uma imagem do projeto vai dentro da página, até 8 MB cada uma e 48 MB ao todo. Acima
  disso fica o caminho escrito no documento, que vale enquanto a página estiver ao lado dele. Imagens
  da web continuam com o endereço delas: o navegador as busca quando a página é aberta.
- **Diagramas e fórmulas.** Cada diagrama é desenhado em cores claras e vai como uma imagem (SVG),
  com os rótulos como texto do próprio desenho. Cada fórmula vai desenhada como no editor, e a
  página leva junto a folha de estilos e as fontes do KaTeX, escritas dentro dela (cerca de 0,4 MB a
  mais, só quando há fórmula desenhada). O que não pôde ser desenhado (um diagrama ou uma fórmula
  com erro) vai como o código.
- **Código.** Um bloco de código que diz a linguagem (` ```js `, ` ```python `) vai com as cores
  dela: palavras-chave, textos, números, comentários, tipos, funções e propriedades, nas mesmas
  categorias que o editor colore e com os mesmos nomes de linguagem que ele aceita (`py`, `jsonc`,
  `sh`). As cores são da página, uma paleta para o claro e outra para o escuro, e não as do tema do
  VS Code. Um bloco sem linguagem, ou de uma linguagem desconhecida, vai sem cores. Ficam também sem
  cores um bloco com mais de 100 mil caracteres e o que passar de 1 milhão de caracteres de código
  na mesma página.
- **Título e idioma.** O nome da página é o `title` do front matter; sem ele, o primeiro título de
  nível 1, depois o primeiro título, depois o nome do arquivo. Com `lang` (ou `language`) no front
  matter, a página diz o idioma dela. O front matter não aparece na página.
- **Claro, escuro e papel.** A página segue o tema do sistema de quem a lê. Impressa pelo navegador,
  sai em preto sobre branco (o código mantém as cores do claro), quebra as linhas de código que não
  cabem na folha e evita cortar no meio uma tabela, um bloco de código ou um diagrama. Para ter um
  PDF sem passar pelo navegador, use [**Exportar para PDF…**](#exportar-para-pdf).
- **Nada na página roda.** Ela não tem nenhum script e diz ao navegador, numa política de segurança
  de conteúdo, que não aceita nenhum. O HTML do documento que não está na [lista](#html) vai como
  texto, e só viram link os endereços da web, de e-mail e os caminhos do projeto.
- **Links para outros documentos** ficam como estão escritos (`guia/instalar.md`): levam ao arquivo
  Markdown, não a uma página exportada dele.

### Exportar para PDF

**Exportar para PDF…**, na Paleta de Comandos e no menu `…` da barra do editor, gera o PDF do
documento. O comando pergunta onde salvar (por padrão, ao lado do documento, com o mesmo nome e
`.pdf`), mostra um aviso de andamento que pode ser cancelado e, no fim, oferece abrir o PDF. O
documento não muda, e o comando funciona também no modo leitura.

Quem desenha o PDF é um navegador que já está no computador: o VS Code não imprime, e a extensão não
instala nada. Ela procura, nesta ordem, o **Google Chrome**, o **Microsoft Edge**, o **Chromium** e o
**Brave** nos lugares onde costumam ser instalados, e usa o primeiro que achar.

- **Como o navegador é usado.** Ele roda sem janela, só durante a exportação (um ou dois segundos
  num documento comum), com um perfil próprio e vazio: não usa o seu perfil, os seus favoritos, as
  suas senhas nem as suas extensões, e não aparece no Dock nem na barra de tarefas. A página, o
  perfil e o PDF ficam numa pasta temporária criada para isso, que é apagada no fim, tenha dado
  certo ou não; o PDF pronto é copiado de lá para o lugar que você escolheu.
- **Sem navegador.** Se nenhum dos quatro for encontrado, o comando avisa e oferece **Exportar para
  HTML** (a página pode ser impressa em PDF por qualquer navegador) ou abrir as configurações.
  `markdownVisual.pdfBrowserPath` aponta outro navegador feito a partir do Chromium, ou um dos
  quatro instalado em outro lugar; no macOS pode ser o caminho do aplicativo (`…/Vivaldi.app`).
  Essa configuração só é lida das suas configurações de usuário, nunca das de um workspace.
- **O que o PDF tem.** O mesmo que a página exportada, na aparência do tema claro: links e alertas
  com cor, código com as cores da linguagem e fundo, diagramas e fórmulas desenhados. O título do
  PDF é o da página (o `title` do front matter, o primeiro título ou o nome do arquivo).
- **Papel.** A4 por padrão; `markdownVisual.pdfPaperSize` troca para Carta (`Letter`). As margens são
  fixas, e o rodapé de cada folha traz o número dela e o total (`2 / 5`). Uma linha de código
  comprida é quebrada, uma tabela ocupa no máximo a largura da folha, e uma tabela, um bloco de
  código ou um diagrama só é cortado entre folhas se não couber numa.
- **O que muda em relação à página.** Um PDF não fica ao lado dos arquivos do documento. Por isso
  um link para outro arquivo do projeto vira só o texto dele (os links da web, de e-mail e para as
  seções do próprio documento continuam funcionando), as seções que abrem e fecham vão todas
  abertas, e um vídeo vira um link para ele (da web) ou o caminho dele (do projeto).
- **Imagens.** As do projeto vão dentro do PDF, com os mesmos limites da página (8 MB cada, 48 MB ao
  todo); a que passar do limite, ou não for encontrada, aparece pelo texto alternativo dela. As da
  web só são buscadas se `markdownVisual.allowRemoteImages` estiver ligada, num workspace confiável,
  e só por `https`, como no editor; sem isso, aparecem pelo texto alternativo e o navegador roda sem
  acesso à rede.
- **Se der errado.** Um navegador que não gera o PDF em 90 segundos é encerrado. Nesse caso, ou se
  ele terminar sem gerar o PDF, uma mensagem avisa e oferece **Exportar para HTML**; o motivo fica
  no painel **Saída**, em **Markdown Visual Editor**.

### Ir para um título

**Ir para Título…** (`Ctrl/Cmd+Shift+O`, o atalho que no editor de texto lista os símbolos do arquivo)
mostra os títulos do documento, recuados conforme o nível e com o número da linha. O escolhido vai
para o alto do editor, com o cursor no fim dele. Funciona também no modo leitura.

### Estrutura do documento na barra lateral

Enquanto há um editor visual aberto, o Explorador do VS Code ganha a visão **Estrutura do
Documento**, que começa recolhida, no fim da barra lateral. Ela faz pelo editor visual o que a
**Estrutura de Tópicos** do VS Code faz pelo editor de texto, e que ela não consegue fazer por um
editor como este.

- **O que mostra.** Os títulos do documento que está no editor visual da frente, como uma árvore:
  cada título fica dentro do título maior que vem antes dele. Parar o mouse sobre um título mostra a
  linha dele. O botão do cabeçalho da visão recolhe todos os níveis.
- **Clique.** Um clique num título leva o editor até ele: o título vai para o alto, com o cursor no
  fim dele, como em **Ir para Título…**. O foco continua na visão, para seguir navegando pelas setas.
- **Acompanha o editor.** Ao rolar o editor, a visão seleciona o título da seção que está no alto
  dele. Ao digitar, a árvore é atualizada um instante depois de você parar.
- **Como abrir.** **Mostrar Estrutura do Documento**, na Paleta de Comandos, no menu `…` da barra do
  editor e no menu do botão direito, abre a visão e a deixa à vista. Como qualquer visão do VS Code,
  ela pode ser arrastada para outro lugar: a barra lateral secundária, o painel de baixo.
- **Sem editor visual na frente** (um editor de texto, um terminal em foco no lugar do editor), a
  visão diz para que serve e não lista nada. Fechado o último editor visual, ela sai do Explorador.
- **Documentos grandes.** A visão lista até 5.000 títulos e avisa quando há mais. Num documento com
  mais de 2 MB ela não lista nada, e diz por quê.

### Recolher seções pelos títulos

Com o mouse sobre o editor, cada título que tem alguma coisa abaixo dele ganha um triângulo na
margem esquerda. Um clique no triângulo recolhe a seção: o título fica, seguido de `…`, e o que
está sob ele sai da tela. Outro clique no triângulo, ou um clique no `…`, mostra tudo de novo. O
triângulo de um título recolhido fica à vista mesmo com o mouse longe.

- **O que é recolhido.** Tudo até o próximo título do mesmo nível ou de um nível acima, com os
  títulos menores que houver no caminho. As linhas em branco do fim da seção ficam à vista. Um
  título dentro de uma citação, de um item de lista ou de uma seção que abre e fecha (`<details>`)
  recolhe só o que está ali dentro. Um título sublinhado (`===`, `---`) vale como os outros.
- **Pelo teclado.** `Ctrl+Shift+[` recolhe a seção em que o cursor está e, pressionada de novo, a
  seção em volta dela; `Ctrl+Shift+]` expande o título em que o cursor está (no macOS, `⌥⌘[` e
  `⌥⌘]`). São as mesmas teclas das seções que abrem e fecham: com o cursor dentro de uma delas, é
  ela que fecha primeiro.
- **Todos de uma vez.** **Recolher Todos os Títulos** (`Ctrl/Cmd+K Ctrl/Cmd+0`) e **Expandir Todos
  os Títulos** (`Ctrl/Cmd+K Ctrl/Cmd+J`), com os atalhos que o editor de texto tem para isso, estão
  também na Paleta de Comandos, no menu `…` da barra do editor e no menu do botão direito. Com tudo
  recolhido ficam à vista o que vem antes do primeiro título e os títulos que não estão dentro de
  outro. Os de dentro continuam recolhidos quando o de fora é expandido.
- **O arquivo não muda.** Recolher é um estado daquela aba do editor, como abrir e fechar uma
  seção: nada é escrito no documento. O estado continua ao trocar de aba e voltar, e se perde quando
  a aba é fechada. Dois editores do mesmo arquivo recolhem cada um o seu.
- **Nada muda escondido.** O cursor passa por cima do que está recolhido. `Backspace` logo depois
  de uma seção recolhida, ou `Delete` no fim do título dela, abre a seção em vez de apagar o que não
  se vê. O que é digitado no fim de um título recolhido entra no título, e a seção continua
  recolhida; `Enter` ali abre a seção e quebra a linha. Uma seleção feita por cima de uma seção
  recolhida inclui o texto escondido: copiar, recortar e apagar valem para ele também.
- **O que abre uma seção recolhida.** O que leva o cursor para dentro dela ou pede para mostrar um
  ponto dela: um link para um título que está ali, **Ir para Título…**, a busca. E uma mudança feita
  ali por outro programa ou pelo editor de texto ao lado.
- Funciona também no modo leitura e em documentos somente leitura.

### Contagem de palavras

Com um editor visual em foco, a barra de status do VS Code mostra, à direita, **Palavras: 1.234 ·
6 min de leitura**. Com texto selecionado, mostra quantas palavras a seleção alcança: **Palavras:
12 de 1.234**. O número acompanha o que você digita, com um instante de atraso, e o item some quando
outro editor fica em foco. Funciona também no modo leitura.

- **O que conta.** O texto que se lê. Não contam o front matter, os blocos de código, as fórmulas de
  linhas próprias, os comentários e as marcas de HTML, as linhas que definem links por referência,
  as imagens, os endereços dos links, os rótulos das notas de rodapé, as marcas dos alertas e as
  marcas do Markdown. Um endereço escrito solto no texto conta como uma palavra, e uma palavra com
  hífen ou apóstrofo (`guarda-chuva`) também. Em chinês e japonês, cada caractere conta como uma
  palavra.
- **O tempo de leitura** é o número de palavras a 200 por minuto, arredondado, com um minuto no
  mínimo.
- **Com várias seleções**, somam-se as palavras de todas. Uma palavra alcançada pela metade conta.
- Os números são escritos como o idioma do VS Code os escreve (`1.234` em português, `1,234` em
  inglês). Para tirar o item da barra, clique nela com o botão direito e desmarque **Markdown
  Visual: Contagem de Palavras**.

### Rolagem acompanhada com o editor de texto

Com o editor visual e o editor de texto do mesmo arquivo à vista, lado a lado, rolar um leva o outro
ao mesmo ponto do documento, como o VS Code faz entre o editor de texto e a prévia de Markdown. Para
pôr os dois lado a lado, divida o editor (**Dividir Editor à Direita**) e, numa das metades, troque
de editor com **Abrir no Editor de Texto**.

- **Do editor de texto para o visual.** O editor visual passa a começar na linha em que o editor de
  texto começa. Num parágrafo longo, que nos dois ocupa várias linhas da tela, o visual começa na
  linha da tela que tem o mesmo trecho do parágrafo.
- **Do editor visual para o de texto.** O editor de texto passa a começar na linha em que o visual
  começa: a mesma linha no alto dos dois, nos dois sentidos, e nada se ajusta quando você passa a
  rolar o outro lado. O VS Code, quando lhe pedem uma linha "no alto", a deixa algumas linhas abaixo
  do topo (o espaço dos títulos fixos, `editor.stickyScroll`, ou o de
  `editor.cursorSurroundingLines`), e não aceita o pedido de outro jeito. A extensão pede então um
  ponto essas linhas abaixo, confere onde o editor foi parar e corrige o pedido, até quatro vezes,
  em poucos décimos de segundo. Num parágrafo longo, que ocupa várias linhas da tela, o editor de
  texto começa na linha da tela que tem o mesmo trecho, com erro de até uma linha da tela. Com os
  títulos fixos ligados, o VS Code os desenha por cima das primeiras linhas do editor, como faz
  quando é você quem rola.
- **Tabelas, diagramas e seções recolhidas** ocupam no editor visual outra altura que as linhas
  deles no texto: dentro deles, o ponto é calculado em proporção.
- **Só a rolagem move o outro editor.** Digitar sem que a tela role, mudar o tamanho da janela ou um
  desenho que termina de carregar deixam o outro onde está.
- **Ao abrir, ou ao voltar a uma aba**, o editor visual começa onde está o editor de texto do mesmo
  arquivo que estiver à vista ou, sem ele, onde está outro editor visual do mesmo arquivo; sem
  nenhum dos dois, volta ao ponto em que estava.
- **Cada sentido tem a sua configuração**, as mesmas da prévia de Markdown do VS Code:
  `markdown.preview.scrollPreviewWithEditor` (o visual acompanha o de texto) e
  `markdown.preview.scrollEditorWithPreview` (o de texto acompanha o visual). As duas vêm ligadas.
- **Dois editores visuais do mesmo arquivo**, lado a lado, também se acompanham, pela configuração
  `markdown.preview.scrollPreviewWithEditor`.
- O cursor e o foco ficam onde estão: só a rolagem é acompanhada.

### Sumário

**Inserir ou Atualizar Sumário**, na Paleta de Comandos e no menu `…` da barra do editor, escreve a
lista dos títulos do documento, cada um com um link para a sua seção:

```markdown
<!-- toc -->

- [Instalação](#instalação)
  - [No Linux](#no-linux)
- [Uso](#uso)

<!-- /toc -->
```

- **Onde entra.** Num documento sem sumário, ele é escrito abaixo da linha do cursor. Entram os
  títulos que vêm depois dele: o título do documento, que fica acima, não entra.
- **Acompanha os títulos.** Quando você muda, acrescenta ou apaga um título, o sumário é escrito de
  novo, sozinho, pouco menos de um segundo depois da última tecla, sem aviso e como um passo próprio
  do desfazer. Um sumário em que o cursor está (ou que a seleção toca) não é reescrito enquanto
  isso: fica para a próxima alteração feita fora dele. `markdownVisual.updateTableOfContents`
  desliga esse acompanhamento.
- **Atualizar pelo comando.** Execute o mesmo comando de novo, com o cursor em qualquer lugar: a
  lista é escrita outra vez, e um aviso no alto do editor diz se ela mudou ou se já estava em dia.
  Desfazer traz a lista anterior de volta de uma vez.
- **As duas marcas** são comentários, que nenhuma ferramenta de Markdown mostra; no editor, aparecem
  como estão escritas. É por elas que o sumário é reconhecido. Tudo o que há entre as duas é
  substituído a cada atualização: não escreva ali.
- **Os níveis.** Um título fica recuado sob o último título de nível maior que veio antes dele, um
  passo por vez, mesmo que o documento pule níveis. Um título sem texto não entra.
- **Mais de um sumário.** A entrada **Sumário** da lista de `/` escreve um sumário onde o cursor
  está, mesmo que o documento já tenha outro. Cada um lista os títulos que vêm depois dele, e o
  comando atualiza todos.
- **Marcas de outras ferramentas.** `<!-- TOC -->` e `<!-- /TOC -->`, em maiúsculas, e
  `<!-- tocstop -->` como marca de fim também são reconhecidas, e continuam escritas como estão.

### Avisos de outras extensões

O que outras extensões apontam no documento (um corretor ortográfico, um verificador de estilo, a
validação de links do VS Code) aparece sublinhado no texto, com a cor que o VS Code dá a erros,
alertas e informações. Parar o mouse sobre o trecho mostra a mensagem e quem a escreveu.

**Correção Rápida…** (`Ctrl/Cmd+.`) lista o que essas extensões oferecem para o trecho em que o cursor
está, como as grafias sugeridas por um corretor, e aplica a escolhida.

A extensão não tem dicionário nem regras próprias: sem outra extensão que analise arquivos Markdown,
nada é sublinhado. No modo leitura os sublinhados ficam escondidos.

### HTML

O HTML mais comum nos arquivos Markdown é desenhado. A lista é fechada: só entram os elementos e os
atributos da tabela, e todo o resto aparece como está escrito.

| Onde | Elementos | Atributos lidos |
|---|---|---|
| No meio do texto e nas células de tabela | `<b>`, `<strong>`, `<i>`, `<em>`, `<s>`, `<del>`, `<strike>`, `<u>`, `<ins>`, `<mark>`, `<small>`, `<sub>`, `<sup>`, `<kbd>`, `<code>`, `<br>` | Nenhum |
| No meio do texto e nas células de tabela | `<a>` | `href` |
| No meio do texto e nas células de tabela | `<img>` | `src`, `alt`, `title`, `width`, `height` |
| Nas células de tabela | `<ul>`, `<ol>` e `<li>` | `start`, em `<ol>` |
| Em linhas próprias | Os mesmos, mais `<p>`, `<div>` e `<h1>` a `<h6>` | `align` (`left`, `center` ou `right`) |
| Em linhas próprias | `<details>` e `<summary>` | `open` |
| Em linhas próprias | `<ul>`, `<ol>` e `<li>` | `start`, em `<ol>` |
| Em linhas próprias | `<table>`, `<caption>`, `<thead>`, `<tbody>`, `<tfoot>`, `<tr>`, `<th>` e `<td>` | `align`; nas células, também `colspan` e `rowspan` |
| Em linhas próprias | `<colgroup>` e `<col>` | Nenhum: são lidos, e nada é desenhado para eles |
| Em linhas próprias | `<pre>` | Nenhum |

```markdown
Pressione <kbd>Ctrl</kbd>+<kbd>S</kbd>. H<sub>2</sub>O, x<sup>2</sup> e <mark>destaque</mark>.

<p align="center"><img src="img/logo.png" alt="Logo" width="200"></p>

<details>
<summary>Como instalar</summary>

Aqui dentro vale **Markdown**: listas, tabelas, blocos de código.

</details>

<table>
  <caption>Planos</caption>
  <tr><th>Plano</th><th colspan="2">Limites</th></tr>
  <tr><td rowspan="2">Básico</td><td>Projetos</td><td align="right">3</td></tr>
  <tr><td>Pessoas</td><td align="right">5</td></tr>
</table>

| Passo | O que fazer |
|-------|-------------|
| 1 | <ul><li>Baixar</li><li>**Instalar**</li></ul> |
```

- **No meio do texto.** As marcas somem e o conteúdo aparece formatado. Com o cursor dentro do
  elemento, as marcas voltam a aparecer, como acontece com `**negrito**`. `<br>` quebra a linha.
  `<img>` aparece no tamanho pedido: `width` e `height` aceitam um número (pixels) ou uma
  porcentagem. `<a href>` é um link como os outros: `Ctrl/Cmd+clique` abre e, no modo leitura, basta
  clicar.
- **Em linhas próprias.** Um bloco de HTML é desenhado no lugar das suas linhas quando tudo o que há
  nele está na lista e está fechado corretamente. Clique no desenho para editar o código, com o
  resultado logo abaixo enquanto você digita, como num diagrama. Um bloco com um elemento de fora da
  lista (`<span>`, `<center>`, `<font>`…) aparece inteiro como texto.
- **Tabelas em HTML.** Servem para o que a tabela de Markdown não tem: uma célula que ocupa várias
  colunas (`colspan`) ou várias linhas (`rowspan`), uma legenda (`<caption>`), cabeçalho e rodapé
  (`<thead>`, `<tfoot>`), e parágrafos, listas, `<pre>` ou outra tabela dentro de uma célula.
  - `align` vale na célula, na linha (`<tr>`) e na parte da tabela (`<thead>`, `<tbody>`,
    `<tfoot>`). `<table align="center">` põe a tabela no meio.
  - As marcas que o HTML deixa sem fechamento podem faltar: `</td>`, `</th>`, `</tr>`, `</thead>`,
    `</tbody>`, `</tfoot>` e `</li>`.
  - A tabela é desenhada inteira e editada pelo código: um clique mostra o código, com a tabela
    logo abaixo. As células não são editadas uma a uma, como as de uma tabela de Markdown, e os
    comandos de tabela (inserir linha, mover, ordenar) não valem para ela.
  - O Markdown escrito dentro de uma célula não é lido, como no GitHub: `**negrito**` aparece como
    está. Use `<b>`, `<i>`, `<code>` e `<a href>`.
  - Largura, bordas e cores pedidas na tabela (`width`, `border`, `bgcolor`, `style`) são
    ignoradas: ela fica com a aparência das outras tabelas do editor. Uma tabela mais larga que o
    texto rola para os lados.
- **Listas em HTML.** `<ul>` e `<ol>`, com `<li>`. `<ol start="3">` começa a numeração em 3. Um item
  pode ter texto, parágrafos, outra lista ou uma tabela.
  - **Numa célula de tabela de Markdown** é o jeito de ter uma lista: `<ul><li>um</li><li>dois</li></ul>`
    na célula é desenhado como lista, e dentro dos itens vale Markdown (`**negrito**`, links). A
    lista precisa estar fechada e não ter texto fora dos itens; senão, fica como está escrita.
  - No meio do texto de um parágrafo, as marcas de lista ficam como texto.
- **`<pre>`** mantém o texto como está escrito, com os espaços e as quebras de linha (as linhas em
  branco também), em letra de largura fixa. Dentro dele valem os elementos do meio do texto; `<` e
  `&` se escrevem `&lt;` e `&amp;`.
- **Uma linha em branco encerra o bloco**, pela regra do Markdown; a exceção é `<pre>`. Uma tabela
  ou uma lista em HTML com uma linha em branco no meio não é desenhada, e as marcas aparecem como
  texto: tire as linhas em branco de dentro dela.
- **Uma seção (`<details>`) dentro de uma lista, de uma tabela ou de um `<div>`**, sem linhas em
  branco, é desenhada junto com o bloco e abre e fecha com um clique no resumo.
- **Atributos de fora da lista são ignorados.** `style`, `class`, `id` e os de evento (`onclick`…)
  não chegam à página; o elemento é desenhado sem eles. Maiúsculas e minúsculas não fazem diferença
  (`<BR>`, `<br/>` e `<br />` valem o mesmo).
- **Seções que abrem e fecham.** `<details>` numa linha própria, com o `<summary>` na mesma linha ou
  na seguinte, começa uma seção; `</details>` sozinho numa linha a termina. Entre os dois vale
  Markdown, desde que haja uma linha em branco depois do `<summary>`, como no GitHub. A seção aparece
  fechada, a menos que esteja escrita com `<details open>`, e mostra só o resumo, com um triângulo na
  frente. Sem `<summary>`, o resumo é **Detalhes**.
  - Um clique no triângulo abre ou fecha. No modo leitura, um clique em qualquer ponto do resumo.
  - Abrir e fechar não muda o arquivo: vale para aquela janela do editor, e o documento reaberto
    volta ao que está escrito.
  - Um clique no texto do resumo põe o cursor nele e mostra as duas marcas como estão escritas.
  - `Ctrl+Shift+[` fecha a seção em que o cursor está e `Ctrl+Shift+]` abre a seção em cujo resumo o
    cursor está (no macOS, `⌥⌘[` e `⌥⌘]`): são as teclas que recolhem e expandem no editor de texto.
    Com a seção já fechada, `Ctrl+Shift+[` segue para o título sob o qual ela está (veja
    [Recolher seções pelos títulos](#recolher-seções-pelos-títulos)).
  - O cursor nunca fica no que está escondido: ao fechar, ele vai para depois da seção; e o que leva
    o cursor para dentro de uma seção fechada (um link para um título que está nela,
    **Ir para Título…**, a busca, `Backspace` logo depois dela) abre a seção.
  - Uma seção que está sendo digitada fica aberta.
- **Nas células de tabela**, os mesmos elementos do meio do texto, e mais as listas (`<ul>`, `<ol>`).
- As referências de caractere mais usadas (`&nbsp;`, `&copy;`, `&mdash;`, `&rarr;`, `&#8212;`…)
  aparecem como o caractere dentro do HTML desenhado e nas células de tabela.

Para o que fica de fora, veja as [limitações](#limitações-conhecidas).

### Vídeos

Um elemento de vídeo numa linha própria aparece como reprodutor:

```markdown
<video src="midia/demo.mp4" controls title="Demonstração"></video>
```

Só arquivos do projeto ou da pasta do documento são reproduzidos; um vídeo da internet não é
carregado. O formato precisa ser um dos que o VS Code reproduz: H.264 em `.mp4` ou `.mov` funciona;
WebM e outros codecs não (veja as limitações).

### Dentro de listas e citações

Uma tabela, um diagrama, uma fórmula de linhas próprias, um vídeo, um bloco de HTML e uma seção que
abre e fecha também são desenhados quando estão num item de lista, numa citação ou num alerta. Num item de lista, as linhas
do bloco vão recuadas até o texto do item; numa citação, cada uma começa com `>`:

``````markdown
1. Confira os valores:

   | Ambiente | Porta |
   | --- | ---: |
   | teste | 8080 |

2. Veja o fluxo:

   ```mermaid
   graph LR
     A --> B
   ```

> [!NOTE]
> Os limites de cada plano:
>
> | Plano | Limite |
> | --- | ---: |
> | Básico | 10 |
``````

- O desenho fica alinhado com o texto do item. Numa citação ou num alerta, a barra continua ao lado
  dele, na cor do alerta.
- Tudo funciona como fora da lista: a edição célula a célula e o menu da tabela, o clique que abre
  o código de um diagrama, de uma fórmula, de um vídeo ou de um bloco de HTML, o triângulo de uma seção. Uma linha
  ou uma coluna inserida numa tabela mantém o recuo, ou o `>`, das outras linhas, e o clique que
  abre o código põe o cursor depois do recuo.
- Vale em qualquer profundidade: uma lista dentro de outra, uma citação dentro de um item, um item
  dentro de um alerta.
- O bloco precisa começar numa linha própria, e todas as suas linhas precisam começar do mesmo
  jeito, com o mesmo recuo e os mesmos `>`. O que fica de fora está nas
  [limitações](#limitações-conhecidas).

### Tema claro e escuro

O botão **Alternar Tema Claro/Escuro**, na barra do editor, usa o comando do próprio VS Code: troca
entre os temas definidos em `workbench.preferredLightColorTheme` e
`workbench.preferredDarkColorTheme` (e entre os dois de alto contraste, se for o caso). O editor e os
diagramas acompanham o tema da janela. Com `window.autoDetectColorScheme` ligado, quem decide é o
sistema operacional: o VS Code avisa disso em vez de trocar.

### Menu do botão direito

O clique com o botão direito abre o menu de contexto do VS Code, com **Recortar**, **Copiar** e
**Colar**. A extensão acrescenta a ele, conforme o lugar do clique:

| Onde | O que entra no menu |
|---|---|
| Sobre um link, no texto, numa célula de tabela ou num bloco de HTML desenhado | **Abrir Link** e **Copiar Endereço do Link** |
| Sobre um diagrama desenhado, editando ou lendo | **Ampliar Diagrama** e **Salvar Diagrama como Imagem…** |
| No texto, editando | **Formatar** (negrito, itálico, tachado, código e link; título, listas e citação), **Inserir** (tabela, diagrama, bloco de código e fórmula; link para documento; sumário e front matter) e **Colar como Texto Simples** |
| No texto, editando ou lendo | **Copiar como Texto Formatado**, logo abaixo de **Copiar** |
| Em qualquer ponto do editor | **Ir para Título…**, **Mostrar Estrutura do Documento**, **Recolher Todos os Títulos**, **Expandir Todos os Títulos** e **Abrir no Editor de Texto** |

- **Abrir Link** segue o link como um clique nele: outro documento do projeto abre no editor
  visual, uma seção é mostrada, um endereço da web vai para o navegador. **Copiar Endereço do Link**
  copia o destino do link como o documento o tem (`guia/instalar.md#linux`), e não o caminho
  completo do arquivo.
- **Formatar** e **Inserir** agem onde o cursor ou a seleção estão, como pela Paleta de Comandos.
  No macOS, o clique com o botão direito numa palavra a seleciona, como nos outros aplicativos:
  **Formatar → Negrito** vale então para essa palavra.
- **Copiar como Texto Formatado** copia a seleção ou, sem uma, o documento inteiro (veja
  [Copiar como texto formatado](#copiar-como-texto-formatado)).
- Sobre uma tabela, um diagrama, o front matter ou outro bloco desenhado, **Formatar**, **Inserir**,
  **Copiar como Texto Formatado** e **Colar como Texto Simples** não aparecem: agiriam onde o cursor
  do texto está, e não no bloco clicado. As ações da tabela e do front matter continuam no menu `⋯`
  de cada um.
- No modo leitura a extensão só acrescenta as entradas que não mudam o documento.

### Teclado

| Tecla | O que faz |
|---|---|
| `Ctrl/Cmd+B`, `Ctrl/Cmd+I` | Negrito e itálico |
| `Enter` numa lista | Continua a lista |
| `Tab`, `Shift+Tab` numa lista | Aninha o item e desfaz o aninhamento |
| `Ctrl/Cmd+F` | Localizar e substituir no documento |
| `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z` | Desfazer e refazer (o histórico é o do documento no VS Code) |
| `Ctrl/Cmd+clique` num link | Abre o link (no modo leitura, basta clicar) |
| `Ctrl/Cmd+clique` no número de uma nota de rodapé | Vai à nota ou, no número à frente da nota, volta ao texto (no modo leitura, basta clicar) |
| `F12` com o cursor numa referência a uma nota de rodapé, ou na nota | Leva o cursor à nota e, da nota, de volta à referência de onde veio |
| `Ctrl/Cmd+Shift+O` | Lista os títulos do documento e vai para o escolhido |
| `Ctrl/Cmd+.` | Lista as correções oferecidas para o aviso sob o cursor |
| `Ctrl+Espaço` (no macOS, `Alt+Esc` também) | Pede a lista de sugestões; numa linha vazia, a do que pode ser inserido |
| `↑`, `↓`, `PageUp`, `PageDown`, `Tab` ou `Enter`, `Esc` com a lista de sugestões aberta | Andam pela lista, escolhem a entrada e fecham a lista |
| `(`, `[`, `{`, `<` | Fecham-se sozinhos; digitar o fechamento passa por cima do que já está lá |
| `*`, `_`, `~`, `"`, `'`, `$`, crase ou um dos anteriores, com texto selecionado | Envolve a seleção: `*` duas vezes faz negrito |
| `Alt+clique` | Acrescenta um cursor |
| `Ctrl/Cmd+Alt+↑`, `Ctrl/Cmd+Alt+↓` | Acrescenta um cursor na linha de cima ou de baixo |
| `Ctrl/Cmd+D` | Seleciona também a próxima ocorrência do que está selecionado |
| `Shift+Alt` e arrastar | Seleciona um retângulo, com um cursor por linha |
| Seta para baixo ou para cima ao lado de uma tabela | Entra na tabela |
| `Tab`, `Shift+Tab`, `Enter`, setas, `Esc` numa célula | Andam pela tabela; `Esc` cancela a edição |
| `Alt+↑`, `Alt+↓` numa célula (no macOS, `⌥↑` e `⌥↓`) | Movem a linha da tabela para cima ou para baixo, como movem uma linha no editor de texto |
| `Shift+F10` ou tecla de menu numa célula | Abre o menu da tabela, com o foco na primeira entrada |
| Setas, `Enter` ou `Espaço`, `Esc` no menu | Andam pelas entradas, escolhem a entrada e fecham o menu, com o foco de volta na célula |
| `Backspace` logo depois de uma tabela | Seleciona a tabela; pressionar de novo a apaga |
| `Ctrl+Shift+[` (no macOS, `⌥⌘[`) | Fecha a seção (`<details>`) em que o cursor está; sem uma para fechar, recolhe a seção do título em que o cursor está e, pressionada de novo, a de fora |
| `Ctrl+Shift+]` (no macOS, `⌥⌘]`) | Abre a seção fechada em cujo resumo o cursor está, ou expande o título recolhido em que o cursor está |
| `Ctrl/Cmd+K Ctrl/Cmd+0` | Recolhe todos os títulos |
| `Ctrl/Cmd+K Ctrl/Cmd+J` | Expande todos os títulos |
| `Backspace` logo depois de uma seção recolhida, `Delete` no fim do título dela | Abre a seção em vez de apagar o que está escondido |
| `Enter` no fim de um título recolhido | Abre a seção e quebra a linha |
| `Backspace` logo depois de uma seção fechada | Abre a seção, com o cursor no fim dela, em vez de apagar o que está escondido |
| `Delete` logo antes de uma seção | Põe o cursor no começo dela, com as marcas do resumo à mostra |
| `Backspace` logo depois de um bloco de HTML desenhado, `Delete` logo antes | Abre o código do bloco, com o cursor nessa ponta |
| Seta para cima logo abaixo do front matter | Entra no último campo do front matter |
| `Tab`, `Shift+Tab`, `Enter`, setas, `Esc` num campo do front matter | Andam pelos campos; `Esc` cancela a edição |
| `Espaço` numa caixa de seleção do front matter | Marca ou desmarca |
| `Shift+F10` ou tecla de menu num campo do front matter | Abre o menu do front matter |
| `Backspace` logo abaixo do front matter | Seleciona o front matter; pressionar de novo o apaga |

Os demais comandos (tachado, código, link, link para documento, título, listas, citação, bloco de
código, inserir tabela, inserir diagrama, inserir fórmula, inserir front matter, inserir ou atualizar sumário, copiar
como texto formatado, exportar para HTML, exportar para PDF, mostrar a estrutura do documento, colar como texto simples e os dois de editor padrão) estão na Paleta de Comandos, em **Markdown Visual**, e no menu `…` da barra do editor.
**Ampliar Diagrama** e **Salvar Diagrama como Imagem…** estão na Paleta e no menu do botão direito sobre um diagrama.
Os de formatar e de inserir estão também no [menu do botão direito](#menu-do-botão-direito).

Os pares e os cursores seguem as configurações do editor do VS Code. Com
`editor.multiCursorModifier` em `ctrlCmd`, as teclas trocam de papel: `Ctrl/Cmd+clique` acrescenta um
cursor e `Alt+clique` abre o link.

### Configurações

| Configuração | Padrão | O que faz |
|---|---|---|
| `markdownVisual.defaultMode` | `edit` | Abre os documentos para edição (`edit`) ou para leitura (`read`). |
| `markdownVisual.contentWidth` | `900` | Largura máxima da coluna de texto, em pixels; `0` usa toda a largura. |
| `markdownVisual.allowRemoteImages` | `false` | Carrega imagens da internet (somente `https`). |
| `markdownVisual.pasteAsMarkdown` | `true` | Cola texto formatado como Markdown; desligada, cola só o texto. |
| `markdownVisual.slashCommands` | `true` | `/` no começo de uma linha, ou logo depois da marca de uma citação ou do marcador de um item de lista, lista o que pode ser inserido ali; desligada, a lista só aparece com `Ctrl+Espaço` numa linha vazia. |
| `markdownVisual.updateTableOfContents` | `true` | Escreve de novo os sumários do documento quando os títulos mudam, um instante depois da última tecla; desligada, só o comando **Inserir ou Atualizar Sumário** os atualiza. |
| `markdownVisual.pdfPaperSize` | `A4` | O papel de **Exportar para PDF…**: `A4` ou `Letter` (Carta). |
| `markdownVisual.pdfBrowserPath` | vazio | O caminho completo do navegador que gera o PDF. Vazia, é usado o primeiro encontrado entre Chrome, Edge, Chromium e Brave. Só vale nas configurações de usuário: um workspace não pode defini-la. |

A extensão também segue estas configurações do próprio VS Code, em vez de repeti-las:

| Configuração do VS Code | O que decide aqui |
|---|---|
| `markdown.preview.fontFamily`, `fontSize`, `lineHeight` | A fonte, o tamanho e a altura de linha do texto |
| `markdown.copyFiles.destination`, `markdown.copyFiles.overwriteBehavior` | Onde um arquivo colado é salvo e o que acontece se o nome já existe |
| `markdown.editor.filePaste.enabled`, `markdown.editor.filePaste.copyIntoWorkspace` | Se arquivos colados são aceitos e copiados para o projeto |
| `markdown.editor.pasteUrlAsFormattedLink.enabled` | Quando um endereço colado vira link |
| `markdown.suggest.paths.enabled` | Se arquivos e seções são sugeridos no endereço de um link |
| `markdown.math.enabled`, `markdown.math.macros` | Se as fórmulas são desenhadas, e as macros que todas elas conhecem |
| `markdown.preview.scrollPreviewWithEditor`, `markdown.preview.scrollEditorWithPreview` | Se o editor visual acompanha a rolagem do editor de texto ao lado, e se o editor de texto acompanha a do visual |
| `editor.suggestOnTriggerCharacters`, `editor.acceptSuggestionOnEnter` | Se a lista de sugestões aparece sozinha e se `Enter` escolhe uma entrada |
| `editor.autoClosingBrackets`, `editor.autoSurround` | Se os pares se fecham sozinhos e se envolvem a seleção |
| `editor.multiCursorModifier` | A tecla que acrescenta um cursor e a que abre um link |

## Idiomas

A extensão fala o idioma em que o VS Code é exibido (**Configure Display Language**):

| VS Code exibido em | Textos da extensão |
|---|---|
| Inglês, de qualquer região | Inglês americano |
| Português do Brasil (`pt-br`) | Português do Brasil |
| Espanhol (`es`) | Espanhol da Argentina, do Chile, da Colômbia, da Espanha, do México, do Peru ou do Uruguai; espanhol da América Latina para os demais países |
| Francês (`fr`) | Francês |
| Alemão (`de`) | Alemão |
| Italiano (`it`) | Italiano |
| Outro idioma, ou idioma que não pôde ser identificado | Inglês |

Uma variante regional sem tradução própria usa a do idioma (`fr-ca` usa o francês), como o VS Code
faz. Português de Portugal não tem tradução: fica em inglês.

### Espanhol por país

O VS Code tem um espanhol só, então o país vem do que ele informa sobre a máquina, nesta ordem:

1. o idioma pedido ao VS Code, quando traz o país (`"locale": "es-co"`, veja abaixo);
2. o formato regional do sistema e, depois, o idioma do sistema, quando são um espanhol com país;
3. o país de um sistema em outro idioma (um sistema em inglês com região Argentina: `en-AR`).

Sem nenhuma dessas pistas, ou num país fora da lista, vale o espanhol da América Latina.

O que muda de um país para outro é pouco e está em arquivos pequenos, só com as diferenças: a forma
de tratamento (*seleccioná* na Argentina e no Uruguai; *selecciona* no Chile, na Colômbia, na Espanha,
no México e no Peru; *seleccione* no restante), palavras como *gráfico de torta*, *gráfica de pastel*,
*vídeo* e *pulsar*, e o tempo verbal usado na Espanha (*no se ha podido*).

**Para escolher o país à mão**, rode **Preferences: Configure Runtime Arguments**, defina
`"locale": "es-co"` (ou `es-ar`, `es-cl`, `es-es`, `es-mx`, `es-pe`, `es-uy`) e reinicie o VS Code.
Ele continua em espanhol e a extensão passa a usar o país indicado. O painel
**Saída → Markdown Visual Editor** registra o idioma escolhido e as pistas que levaram a ele.

### O que não muda com o país

- Os títulos dos comandos e as descrições das configurações são traduzidos pelo próprio VS Code, que
  só conhece um espanhol. Eles foram escritos de forma que sirva a todos os países.
- Numa janela remota (SSH, WSL, contêiner), a extensão roda na outra máquina e não recebe o país do
  seu computador: usa o que a máquina remota informar e, sem isso, o espanhol da América Latina.
- Os detalhes de um erro de diagrama vêm do Mermaid ou do PlantUML, e os de um erro de fórmula, do
  KaTeX, em inglês.

## Privacidade e segurança

- A extensão não faz nenhuma conexão de rede e não coleta dados de uso. Problemas são escritos só no
  painel **Saída → Markdown Visual Editor**, na sua máquina.
- A extensão só inicia outro programa num caso: o navegador que gera o PDF, quando você executa
  **Exportar para PDF…** (os detalhes estão mais abaixo). Fora disso, nenhum programa é iniciado.
- Imagens da internet não são carregadas, a menos que você ligue `markdownVisual.allowRemoteImages`.
  Em áreas de trabalho não confiáveis elas nunca são carregadas. Vídeos da internet nunca são
  carregados.
- O conteúdo do documento nunca é entregue a um interpretador de HTML nem executado. O HTML que o
  editor desenha (veja [HTML](#html) e [Vídeos](#vídeos)) é lido pelo próprio editor, como texto, e a
  página recebe elementos criados um a um, com nomes de uma lista fixa e só com os atributos dessa
  lista. `style`, `class`, `id` e os atributos de evento ficam de fora, e um elemento que não está
  na lista (`<script>`, `<iframe>`, `<style>`, `<span>`…) aparece como texto. O endereço de um `<a>`
  segue a regra dos outros links e o de um `<img>` a das outras imagens. Um bloco de HTML com mais de
  20 mil caracteres, mais de 2 mil marcas ou mais de 32 níveis não é desenhado. Numa célula de tabela
  e no meio do texto, o que passa de 32 níveis, um dentro do outro, fica como está escrito. De uma
  célula de tabela em HTML só são lidos o alinhamento e dois números, o de colunas e o de linhas que
  ela ocupa, cada um até mil.
- O que está escrito num documento não impede o editor de abri-lo, nem o deixa parado. Texto
  aninhado em milhares de níveis (citações dentro de citações, listas dentro de listas, ênfase
  dentro de ênfase, parênteses dentro de parênteses num bloco de código, colchetes no YAML do front
  matter, marcas de HTML nunca fechadas) pode esgotar a pilha do programa que lê o documento, mais
  cedo ou mais tarde conforme o computador, e custar um tempo que cresce muito mais depressa que o
  texto. Três limites cuidam disso. Blocos dentro de blocos param em 100 (`nesting.ts`), como na
  prévia de Markdown do VS Code. O que é desenhado um dentro do outro no texto para em 32 níveis.
  E os analisadores passam por uma proteção (`parseGuard.ts`): o trecho em que um deles falha, ou
  que ele devolve fundo demais, é lido como texto simples, e o resto continua como sempre (veja as
  [limitações](#limitações-conhecidas)).
- A página do editor só roda scripts da pasta da própria extensão: a política de segurança de
  conteúdo não permite `eval` nem scripts de outra origem, e o único script embutido é o carregador
  da extensão, admitido por um valor aleatório que muda a cada página.
- Os diagramas Mermaid são desenhados no modo `strict`: sem scripts e sem ações de clique. Os do
  PlantUML são mostrados como imagem, e o motor não lê arquivos nem endereços: `!include` de um
  arquivo, de uma URL ou de uma biblioteca que não veio no pacote falha na hora.
- As fórmulas são desenhadas pelo KaTeX sem os comandos que alcançam fora da fórmula: links,
  imagens, classes e estilos de HTML (`\href`, `\url`, `\includegraphics`, `\htmlClass` e os outros
  da família) não são atendidos, e no lugar aparece só o nome do comando, na cor de erro. O tamanho
  que uma fórmula pode pedir é limitado, e uma fórmula
  com mais de 10 mil caracteres não é desenhada. As fontes do KaTeX vão escritas dentro da folha de
  estilo dele, e a página só aceita fontes vindas assim (`font-src data:`): nenhuma é lida de um
  arquivo nem buscada na rede.
- Ao soltar algo no editor, a extensão usa só o que veio no arrasto. Não busca o título de uma página
  na internet e não grava nem copia arquivos.
- Além do próprio documento, a extensão só grava um arquivo em quatro situações: ao colar uma imagem,
  um vídeo ou um som, e ao exportar para HTML, exportar para PDF ou salvar um diagrama como imagem,
  no lugar que você escolhe na caixa de salvar. Para gerar um PDF ela usa também uma pasta
  temporária, que apaga em seguida. Ao colar, ela grava só mídia, com extensão de mídia, no lugar que as configurações do
  VS Code indicam (por padrão, ao lado do documento), e não substitui um arquivo existente a menos que
  `markdown.copyFiles.overwriteBehavior` peça. O nome que vem da área de transferência nunca escolhe a
  pasta. Em área de trabalho não confiável, o arquivo só é gravado dentro dela e nunca através de um
  link simbólico; se a pasta configurada não serve, ele vai para o lado do documento. O caminho de
  cada arquivo gravado fica registrado no painel **Saída**.
- Texto formatado colado é lido como dado e convertido em Markdown. Scripts, estilos e imagens que
  vierem nele não rodam e não são buscados, e dos links só ficam os `http`, `https` e `mailto`.
- Para sugerir arquivos no endereço de um link, a extensão lê uma pasta por vez, e só as pastas do
  projeto e a pasta do documento: um caminho que sai delas (`../` além da pasta do projeto, um
  caminho de outro disco, um endereço com esquema) não mostra nada. Do que lê, o editor recebe só os
  nomes dos arquivos e das pastas e, de outro documento Markdown, os títulos. A lista de `/` só pede
  à extensão três comandos, os de inserir tabela, diagrama e link para documento.
- Os avisos sublinhados vêm de outras extensões instaladas no seu VS Code. A extensão só os mostra e,
  quando você escolhe uma correção, aplica o que a outra extensão ofereceu.
- A extensão só escreve uma configuração do VS Code, a `workbench.editorAssociations` do usuário, e só
  quando você executa um dos dois comandos de editor padrão. Ela muda as associações dos nomes de
  arquivo Markdown e nenhuma outra. A configuração de uma área de trabalho nunca é escrita.
- A extensão só escreve na área de transferência quando você pede: **Copiar Endereço do Link**, no
  menu do botão direito, escreve só esse endereço, e **Copiar como Texto Formatado** escreve o
  trecho copiado, como texto formatado e como o Markdown que ele é. Para o VS Code montar o menu do
  botão direito, a página diz a ele o modo do editor, se o clique foi no texto ou num bloco
  desenhado e, sobre um link, o endereço dele. Isso fica na sua máquina.
- O texto formatado que **Copiar como Texto Formatado** escreve é montado pela extensão, só com
  elementos de uma lista fixa. O texto do documento entra sempre como texto, nunca como HTML dele
  próprio; de endereços, só os `http`, `https` e `mailto`. Nenhuma imagem é lida nem embutida, e
  nada é buscado na rede.
- A contagem de palavras e a rolagem acompanhada são feitas na sua máquina, com o documento que já
  está aberto: nada é lido além dele.
- Um diagrama salvo como imagem é desenhado na sua máquina e gravado só onde você escolher. O SVG
  passa pela mesma limpeza do desenho mostrado no editor (sem scripts, sem ações de clique, sem
  endereços que executam algo), porque um arquivo SVG aberto sozinho num navegador não é uma imagem
  dentro de uma página. Antes de gravar, a extensão confere que o que recebeu da página é o texto de
  um SVG ou os bytes de um PNG, dentro de um limite de tamanho.
- **Exportar para HTML** monta a página na sua máquina e a grava só onde você escolher. Para pôr as
  imagens dentro dela, a extensão lê as imagens que o documento usa, e só elas: arquivos de imagem
  (pela extensão do nome), das pastas do projeto e da pasta do documento, até 8 MB cada um e 48 MB ao
  todo, e só enquanto uma exportação pedida por você está em andamento. Nada é buscado na rede: uma
  imagem da web vai para a página só com o endereço, e é o navegador de quem abrir a página que a
  busca. A página é escrita pela extensão, com elementos de uma lista fixa e o texto do documento
  sempre como texto; não tem script, e leva uma política de segurança de conteúdo que não admite
  nenhum, nem formulários, quadros ou conexões; de fontes, só as escritas na própria página. Os
  diagramas vão como imagens, em que nada roda, e as fórmulas como o desenho que o KaTeX faz delas,
  conferido antes de entrar na página: só os elementos de um desenho de fórmula, sem nada que rode
  ou leve a um endereço. As cores do código são trechos marcados com nomes de uma lista fixa de nove
  categorias; o código em si entra sempre como texto.
- **Exportar para PDF** é o único ponto em que a extensão inicia outro programa, e só quando você
  executa o comando:
  - O programa é um navegador que já está no computador. Ele é procurado numa lista fixa de lugares
    (Chrome, Edge, Chromium e Brave, onde cada sistema os instala) ou é o que você indicar em
    `markdownVisual.pdfBrowserPath`. Essa configuração tem escopo de máquina e a extensão só lê o
    valor das suas configurações de usuário: um repositório aberto no VS Code não consegue escolher
    o programa. Nada é baixado nem instalado.
  - O navegador é iniciado pelo caminho do arquivo, sem passar por um interpretador de comandos, e
    recebe só as opções que a extensão escreve e três caminhos dentro de uma pasta temporária criada
    na hora, que só o seu usuário lê: a página, um perfil vazio e o PDF a gerar. A proteção interna
    do navegador (o *sandbox*) não é desligada, nenhuma porta é aberta para controlá-lo, e ele não
    recebe o seu perfil, os seus cookies, as suas senhas nem as suas extensões.
  - A página que ele recebe é a mesma da exportação para HTML, escrita pela extensão, sem script, e
    com uma política de segurança de conteúdo mais fechada: só admite as imagens que estão dentro
    dela. Ela não aponta para nenhum arquivo do computador.
  - O navegador roda sem acesso à rede: as atualizações, os relatórios e a sincronização dele são
    desligados, e nenhum nome de servidor é resolvido. A exceção é quando
    `markdownVisual.allowRemoteImages` está ligada num workspace confiável: aí ele pode buscar as
    imagens da web do documento, só por `https`, como o editor já faz.
  - A pasta temporária é apagada no fim, com sucesso, erro, cancelamento ou tempo esgotado (90
    segundos). O PDF é copiado dela para o lugar que você escolheu na caixa de salvar, e só para lá.
  - O PDF não registra de onde veio: não tem cabeçalho nem rodapé com o caminho do arquivo. Como
    todo PDF gerado por esses navegadores, ele registra nos metadados o nome e a versão do navegador
    que o gerou.
- A visão **Estrutura do Documento** mostra só os títulos do documento que já está aberto no editor
  visual da frente. Nada é lido além dele.
- Links só abrem endereços `http`, `https` e `mailto`, ou arquivos locais no próprio VS Code.
- Para escolher o idioma, a extensão lê o idioma do VS Code e a região do sistema. Isso fica na sua
  máquina.

## Limitações conhecidas

- Dentro de listas e citações: um bloco escrito na própria linha do marcador da lista
  (`- | a | b |`) aparece como texto. Também aparece como texto um bloco recuado com tabulação, e um
  bloco de HTML cujas linhas não começam todas do mesmo jeito. Numa citação, depois de um bloco de
  HTML o Markdown não é lido até o fim da citação: o que está dentro de uma seção que abre e fecha
  aparece ali sem formatação (num item de lista, é lido normalmente).
- Tabelas e listas em HTML: uma linha em branco dentro delas encerra o bloco, e o que fica de cada
  lado aparece como texto; é o caso de uma tabela com Markdown dentro das células, separado por
  linhas em branco. Elas não são editadas célula a célula nem pelos comandos de tabela. Larguras,
  bordas, cores, `valign`, o que `<col>` pede e o `type` e o `value` das listas são ignorados. Uma
  célula escrita direto na tabela, sem `<tr>`, e uma lista escrita direto dentro de outra, sem
  `<li>`, deixam o bloco como texto. Uma tabela muito grande passa dos limites de um bloco de HTML
  (20 mil caracteres ou 2 mil marcas) e não é desenhada.
- HTML: fora da [lista](#html) nada é desenhado, o que inclui `<span>`, `<center>`, `<font>`,
  `<hr>`, `<blockquote>`, `<dl>`, `<picture>` e os comentários (`<!-- -->`), que aparecem como estão
  escritos. O Markdown escrito dentro de um bloco de HTML não é lido, como no GitHub. Num
  `<div align="center">` em volta de parágrafos de Markdown, com linhas em branco no meio, as duas
  marcas ficam como texto e o que está entre elas aparece sem a centralização. Um título escrito em HTML
  (`<h2>`) é desenhado, mas não entra em **Ir para Título…** nem serve de destino a um link. `align`
  numa imagem é ignorado. Uma marca com `<` dentro do valor de um atributo não é lida. Das
  referências de caractere com nome, só as mais usadas são trocadas pelo caractere.
- Seções que abrem e fecham: texto depois de `</summary>` na mesma linha, ou `</details>` com mais
  alguma coisa na linha, e não há seção. Aberta ou fechada é um estado da janela do editor, não do
  arquivo. As setas para cima e para baixo passam direto pelo resumo de uma seção (as setas para os
  lados entram nele). O triângulo não recebe o foco do teclado: pelo teclado, use as teclas de
  recolher e expandir. Num teclado em que os colchetes não ficam onde o teclado americano os tem,
  essas teclas foram conferidas só por simulação (veja [Testes](#testes)).
- Recolher seções: só títulos recolhem (listas, citações e blocos de código, não), e um título
  escrito em HTML (`<h2>`) não recolhe. Os triângulos só aparecem com o mouse sobre o editor e não
  recebem o foco do teclado: pelo teclado, use as teclas. Uma seção recolhida não cresce com o
  documento: se o título que a encerrava é apagado, o que passou a fazer parte dela aparece depois
  do `…`. Ao trocar de aba e voltar são lembradas até 2 mil seções recolhidas. Num documento grande
  que o editor ainda está lendo, o triângulo, as teclas e os comandos avisam e não recolhem nada:
  basta repetir em seguida. Os atalhos de duas teclas (`Ctrl/Cmd+K Ctrl/Cmd+0` e
  `Ctrl/Cmd+K Ctrl/Cmd+J`) não foram pressionados dentro do VS Code: os testes executam os comandos.
- Menu do botão direito: **Recortar**, **Copiar** e **Colar** são do VS Code e aparecem sempre; no
  modo leitura, **Recortar** e **Colar** não fazem nada. Com `markdown.math.enabled` desligada,
  **Inserir Fórmula** sai dos menus e da Paleta; um atalho de teclado que você tenha dado ao comando
  ainda o executa, e ele escreve as marcas, que então aparecem como texto. O número de
  uma nota de rodapé não é tratado como link. Que entradas aparecem em cada lugar é decidido pelo
  VS Code, a partir das condições do manifesto e do que a página diz do clique: as duas pontas foram
  conferidas, mas o menu em si não é aberto pelos testes (veja [Testes](#testes)).
- Copiar como texto formatado: fórmulas, diagramas e vídeos vão como estão escritos, não como
  desenho; imagens do projeto não são embutidas; as cores do código e os tamanhos de imagem dados em
  Markdown não vão. Como o resultado aparece depende do programa em que se cola. A escrita na área
  de transferência de verdade não é feita pelos testes automáticos, e a colagem em outro programa
  não foi conferida por eles (veja [Testes](#testes)). Um trecho copiado pelo menu `…` ou pela
  Paleta e colado em outro editor visual, que não o que fez a cópia, é lido como texto formatado de
  qualquer outro lugar: links por referência voltam com o endereço escrito no próprio link.
- Diagramas ampliados e salvos: os botões sobre o desenho são para o ponteiro; pelo teclado, use os
  comandos, com o cursor no código do diagrama. O diagrama ampliado é o do momento em que foi
  aberto: não acompanha o que for digitado depois. A imagem salva usa as cores claras e as fontes
  comuns, e não as do tema do editor; os rótulos dos diagramas Mermaid vão como texto do desenho e
  podem quebrar de linha em pontos diferentes dos do editor. Um diagrama com mais de 8192 pixels de
  lado, ou grande demais para o navegador pintar, sai num PNG menor que o dobro do desenho ou só
  como SVG. A caixa de salvar não é aberta pelos testes automáticos (veja [Testes](#testes)).
- Texto aninhado em milhares de níveis:
  - Blocos dentro de blocos (citação em citação, lista em lista) são lidos até 100; a marca que
    abriria mais um é texto. Uma lista conta dois, ela e o seu item: são 50 listas, ou 100
    citações. É o limite da prévia de Markdown do VS Code. O que não guarda blocos (título, bloco
    de código, tabela) é lido em qualquer profundidade.
  - No texto, ênfase dentro de ênfase, dentro de um link, ou marcas de HTML umas dentro das outras
    são desenhadas até 32 níveis; o que está mais fundo aparece como está escrito, com as marcas.
    O mesmo vale para o texto de um título na lista de seções e na estrutura do documento.
  - Um bloco de código que se aninha além de 1.500 níveis (parênteses dentro de parênteses, por
    exemplo) aparece sem cores, no editor e na página exportada, e um front matter assim aparece
    como está escrito. Cadeias compridas de operadores ou de chamadas, que são código de verdade,
    ficam abaixo desse limite e mantêm as cores.
  - Um documento cuja árvore passa de 2.000 níveis no total (um parágrafo com ênfase aninhada
    milhares de vezes, ou o YAML do front matter), ou em que o analisador falha, é mostrado inteiro
    como texto simples, sem os desenhos e sem aviso, e continua editável; volta a ser desenhado
    quando deixa de ser assim. Na exportação e na cópia como texto formatado, um texto que não pôde
    ser lido vai como está escrito, e os títulos de um arquivo assim não aparecem nas listas.
  - O tempo de leitura de um parágrafo com milhares de marcas de ênfase que se aninham deixou de
    crescer com o quadrado do número delas: no lugar do pareamento de marcas do analisador de
    Markdown, a extensão põe um que dá as mesmas árvores no tempo do tamanho do texto
    (`src/shared/markPairing.ts`). Nos testes de unidade, neste Mac, 20 mil níveis num só parágrafo
    são lidos em cerca de 20 ms; com o pareamento do analisador, em 1,3 s. Dentro do VS Code, com um
    parágrafo assim no documento, cada letra digitada leva perto de 16 ms; com o pareamento do
    analisador, o editor não respondia a tempo ao mesmo teste. O que continua crescendo
    com o quadrado é do próprio analisador, e ficou como está: milhares de links seguidos num mesmo
    parágrafo (perto de 0,15 s com 10 mil, 0,5 s com 20 mil e 2 s com 40 mil) e milhares de marcas
    de ênfase que nada fecha seguidas de colchetes de fechamento sem par (0,3 s com 20 mil marcas ao
    todo, 1,1 s com 40 mil), a cada vez que o parágrafo é lido. Com um link por parágrafo, o tempo
    é o do tamanho do texto.
- Exportar para HTML: as cores do código são as da página, não as do tema do VS Code, e seguem as
  categorias que o editor colore (as linhas acrescentadas e removidas de um `diff`, por exemplo, não
  têm cor em nenhum dos dois). Um bloco em que o código se aninha além de 1.500 níveis vai sem
  cores, como no editor. Links para outros documentos levam ao arquivo Markdown, não a uma página dele. Um caminho que começa com `/` fica como está
  escrito: vale num site cuja raiz é a do projeto, não numa página aberta do disco. Uma imagem maior
  que o limite, ou além dele, fica como caminho, e some se a página for levada para outro lugar sem
  ela; o mesmo vale para os vídeos, que nunca vão dentro da página. Além de 200 imagens, 200
  diagramas ou 2 mil fórmulas, o que passa vai como caminho ou como código. Os rótulos dos diagramas
  Mermaid são desenhados como texto do desenho, e não como HTML, e podem quebrar de linha em pontos
  diferentes dos do editor. Uma página com fórmulas fica cerca de 0,4 MB maior, pela folha de
  estilos e pelas fontes que as desenham; num programa que ignora folhas de estilos (alguns de
  e-mail), as fórmulas aparecem como símbolos em sequência. A caixa de salvar e a abertura no
  navegador não são exercitadas pelos testes automáticos (veja [Testes](#testes)).
- Exportar para PDF: precisa de um navegador feito a partir do Chromium (Chrome, Edge, Chromium,
  Brave) no computador em que a extensão roda; o Safari e o Firefox não servem. Numa janela remota
  (SSH, WSL, contêiner) esse computador é a máquina remota, que normalmente não tem um. Foi
  conferido no macOS com o Chrome; no Windows e no Linux os caminhos e a chamada estão cobertos por
  testes de unidade, mas o comando não foi executado neles, e um Chromium instalado como pacote
  isolado (Snap, Flatpak) pode não conseguir ler a pasta temporária. Links para outros arquivos do
  projeto viram texto, e uma imagem que não coube nos limites aparece pelo texto alternativo. As
  margens e o rodapé com o número da folha são fixos; o número só aparece em navegadores recentes
  (no Chrome, a partir da versão 131). Não há sumário de marcadores no PDF nem cabeçalho. A caixa de
  salvar e o botão de abrir o PDF não são exercitados pelos testes automáticos.
- Estrutura do documento: a seção selecionada é a que está no alto do editor, não a do cursor, e só
  muda quando o editor é rolado ou levado a um título. Um título escrito em HTML (`<h2>`) não entra
  na árvore, como não entra em **Ir para Título…**. A visão só existe enquanto há um editor visual
  aberto, e a aparência dela (ícones, recuo) é a do VS Code.
- Rolagem acompanhada: quando é o editor visual que conduz, o editor de texto chega à linha exata
  corrigindo o próprio pedido, o que pode aparecer como um ou dois pequenos saltos logo depois de
  rolar. Dentro de um parágrafo que ocupa várias linhas da tela o ponto pode ficar uma linha da
  tela fora; dentro de uma tabela ou de um diagrama é uma proporção, não a linha exata. Ficam
  aproximados também o fim do documento (o editor de texto não rola além dele), um editor de texto
  com menos de umas dez linhas à vista e um com trechos recolhidos à vista, em que a correção não é
  feita e o ponto pode cair dentro de um deles. Com os títulos fixos (`editor.stickyScroll`)
  ligados, a linha exata é a primeira da área do editor, e o VS Code desenha os títulos por cima
  das primeiras linhas. Logo depois de mudar o tamanho de um editor visual (ao dividir a janela,
  por exemplo), a rolagem dele não é repassada por um instante. Foi conferida com os editores em
  duas colunas; a roda do mouse e a barra de rolagem não são usadas pelos testes.
- Contagem de palavras: é feita linha a linha, sem o analisador de Markdown, para custar pouco num
  documento grande. Código no meio do texto (entre crases) e fórmulas no meio do texto contam como
  as palavras que têm; o texto dentro de marcas de HTML conta. O tempo de leitura é uma estimativa
  a 200 palavras por minuto, sem opção de outra velocidade.
- Fórmulas: uma linha em branco encerra uma fórmula de linhas próprias que ainda não foi fechada, e
  as linhas dela ficam como texto (na prévia do VS Code, um `$$` sem par leva junto o resto do
  documento); por isso não há linha em branco dentro de uma fórmula. Uma fórmula do texto com mais
  de 4 mil caracteres, ou qualquer uma com mais de 10 mil, aparece como texto. Uma macro definida
  numa fórmula (`\newcommand`, `\def`) vale só nela: para todas, use `markdown.math.macros`. Na
  linha do marcador de uma lista (`- $$`), uma fórmula de linhas próprias aparece como texto. As
  mensagens de erro do KaTeX são em inglês. Copiar um trecho que tem uma fórmula copia o texto
  dela, não o desenho.
- PlantUML: o desenho usa o arranjo do próprio PlantUML, não o do Graphviz, então pode diferir do que
  o PlantUML instalado na máquina produz. Dos acessórios da biblioteca padrão só vão os temas, os
  emojis e os ícones OpenIconic; os demais (C4, por exemplo) não estão disponíveis. Alguns tipos de
  diagrama não existem neste motor, e o erro aparece no lugar do desenho. O texto de um desenho do
  PlantUML não pode ser selecionado.
- Vídeo: o VS Code não reproduz WebM (VP8, VP9), AV1 nem MPEG-4 Part 2; H.264 em `.mp4` e `.mov`
  funciona. O teste foi feito com vídeos sem áudio.
- Arrastar e soltar: arquivos de fora do projeto não são aceitos. Colar aceita, e salva o arquivo.
- Colar: desfazer não apaga o arquivo que foi salvo. Som entra como link, sem reprodutor. Na conversão
  de texto formatado, cores, fontes e tamanhos se perdem, células mescladas de uma tabela viram
  células vazias e imagens que estavam embutidas na página não são trazidas.
- Avisos de outras extensões: não aparecem dentro de tabelas, diagramas e vídeos desenhados. O
  corretor ortográfico embutido no VS Code para campos de texto não é usado no editor.
- Front matter: comentários não aparecem na tabela; YAML que não é um campo (referências, tipos,
  grupos escritos numa linha só, listas de grupos) é mostrado como está escrito e editado como texto;
  `yes`, `no`, `on` e `off` não viram caixa de seleção; um valor digitado sem aspas passa a ser lido
  pelo YAML como booleano, número ou data quando tiver essa forma.
- Notas de rodapé: enquanto se edita, a nota aparece onde está escrita; reunidas no fim do
  documento, como o GitHub as mostra, elas ficam no modo leitura, na página exportada, no PDF e na
  cópia como texto formatado. Uma nota a que o texto não se refere e a segunda nota de um mesmo
  rótulo ficam sempre onde estão escritas. Reunidas no modo leitura, as notas não são alcançadas
  pelo cursor, e a busca do editor ainda encontra o texto delas nas linhas que não aparecem, sem
  ter o que mostrar; uma citação dentro de uma nota aparece sem a barra, e um título, do tamanho do
  texto. Num documento muito longo, as notas escritas além do que o editor já leu (ele lê cerca de
  100 mil caracteres adiante do que está à vista) entram na lista do fim quando são lidas: ao rolar
  até lá, ou ao clicar numa referência, que manda ler o documento até o fim; se essa leitura passar
  de um segundo, o clique leva ao lugar em que a nota está escrita. Dentro de uma nota, tabelas,
  diagramas, fórmulas em linhas próprias, vídeos e blocos de HTML
  aparecem como estão escritos, sem desenho; na página exportada e na cópia como texto formatado
  eles saem como no resto do documento. Um bloco de código feito só com recuo, escrito logo abaixo
  de uma nota, passa a ser um parágrafo dela, como no GitHub: separe os dois com outro parágrafo ou
  use um bloco entre crases. Uma nota escrita dentro de um bloco de HTML ou de uma fórmula em
  linhas próprias é texto do bloco, mas a referência a ela ainda aparece como número. Pelo teclado,
  **Ir para a Nota de Rodapé** vale para a referência ou a nota em que o
  cursor do texto está: numa célula de tabela desenhada e no modo leitura, ir à nota e voltar é com
  o mouse. `F12` é a tecla que o VS Code usa para ir à definição; para outra, use os **Atalhos de
  Teclado** do VS Code (`markdownVisual.goToFootnote`).
- Sumário: acompanha o que é digitado neste editor, pouco menos de um segundo depois da última
  tecla. O que muda por desfazer e refazer, por outro editor do mesmo arquivo ou por outro programa
  não o atualiza: fica para a próxima tecla ou para o comando. Também não acompanha no modo
  leitura, num documento só para leitura, nem num documento que não é lido até o fim em 30 ms: ali,
  use o comando. Desfazer logo depois de uma atualização automática desfaz primeiro a atualização,
  e só então o que foi digitado; depois de desfazer, o sumário não é escrito de novo sozinho. Entram
  os títulos de todos os níveis, sem opção para limitar a profundidade. Marcas escritas dentro de uma lista ou de uma
  citação não são reconhecidas. Num documento grande que o editor ainda está lendo, o comando avisa
  e não escreve nada: basta executá-lo de novo em seguida.
- Sugestões ao digitar: logo depois do marcador de um item de lista, `/` não oferece tabela,
  diagrama nem fórmula, e os comandos que inserem esses blocos os escrevem abaixo da lista, fora
  dela: dentro do item, eles vão numa linha recuada (veja [Sugestões ao digitar](#sugestões-ao-digitar)).
  O sumário é sempre escrito no começo da linha, fora de listas e citações. A lista de linguagens
  só aparece com o cursor no fim da primeira palavra depois da cerca, e tem as linguagens que o
  editor realça: um nome que ele não conhece não está nela, mas pode ser escrito. Para um arquivo
  com espaço no nome, digite o começo do nome e escolha na lista: fora de `<` e `>` o espaço encerra
  o endereço, e `%20` digitado não é comparado com os nomes. Ao começar uma nota de rodapé nova, o
  cursor vai para a nota, no fim do documento; `Ctrl/Cmd+clique` no número à frente dela mostra de
  novo o ponto do texto, e o cursor continua na nota até você clicar onde quer seguir.
- Tabelas largas: uma palavra sem espaços (um endereço, um nome com pontos) alarga a coluna inteira,
  e a tabela passa a rolar para o lado; datas e palavras com hífen quebram no hífen. Com uma célula
  aberta, uma palavra digitada que não cabe na coluna aparece quebrada até a célula ser fechada, e
  só então a coluna se alarga. Numa tabela que cabe na largura do texto, abrir uma célula com um
  link de endereço comprido ainda redistribui as colunas enquanto ela está aberta.
- Ordenar uma tabela: `1,234` e `1.234` sozinhos podem ser lidos de dois jeitos, e vale o costume
  do idioma do VS Code (em português, vírgula nos decimais e ponto nos milhares). Datas só ficam em
  ordem quando escritas com o ano na frente (`2024-03-01`). Unidades não são convertidas: `900 MB`
  vem depois de `1,5 GB`. Mover uma coluna numa tabela escrita sem as barras das pontas reescreve
  os espaços das duas células trocadas.
- Campos do front matter e células de tabela: com um campo aberto, `Ctrl/Cmd+Z` fica com o campo e
  não desfaz o documento. Se a tecla desfaz o que foi digitado no campo não foi conferido dentro do
  VS Code; `Esc` desiste de tudo o que foi digitado nele. O histórico do documento volta a valer
  quando o campo fecha.
- Documentos muito grandes: a digitação fica mais lenta quanto mais texto há antes do cursor. Num
  documento de 20 mil linhas cada letra leva de 3 a 5 ms; com 100 mil linhas (3,4 MB), 5 ms no meio
  e 23 ms no fim do documento, mais do que um quadro da tela. Quase todo esse tempo é do analisador
  de Markdown da biblioteca do editor, que a cada alteração passa por todos os blocos que já leu
  (perto de 3 ms em 20 mil linhas) e, no fim de um documento de 100 mil linhas, gasta os 20 ms que
  tem para isso. O que o editor faz por conta própria a cada alteração (a lista das tabelas, dos
  diagramas e das seções do documento, e a contagem dos níveis da árvore, o limite de 2.000 níveis
  acima) custa menos de 1 ms no fim de um documento de 20 mil linhas (ver
  [Leveza](#leveza)). Logo depois de um salto para um ponto distante de um documento desse tamanho,
  as primeiras letras levam cerca de 22 ms cada uma, até o analisador chegar àquele ponto.
- Blocos de código: as cores chegam um instante depois do texto na primeira vez que uma página tem
  um bloco numa linguagem conhecida, porque o arquivo das linguagens é pedido só então (ele chegou
  entre 40 e 100 ms depois do pedido, nas medições).
- Editor padrão: com o editor visual como padrão, o que pede o arquivo numa linha abre o documento no
  começo. Isso foi conferido com o comando do VS Code que abre um arquivo numa linha; os cliques num
  resultado da busca e no painel Problemas usam o mesmo caminho, mas não foram feitos à mão.
- Troca de editor: o lugar é mantido pelos botões e comandos da extensão. **Reabrir Editor Com…** e
  **Abrir Com…**, do VS Code, não passam por ela. Só a seleção principal é levada: os outros cursores
  ficam para trás. Quando a linha do alto do editor de texto fica dentro de uma tabela, de um
  diagrama ou de um vídeo, o editor visual mostra o desenho inteiro, desde o começo.
- A busca do editor substitui a busca embutida do VS Code dentro deste editor.
- Idiomas: os textos em espanhol, francês, alemão e italiano seguem o vocabulário do VS Code nesses
  idiomas, mas não foram revisados por falantes nativos.
- Testado no VS Code 1.147 e 1.148 para macOS (Apple Silicon). A extensão não tem código nativo, então o
  mesmo pacote serve para Windows, Linux e macOS, Intel ou ARM; essas outras combinações ainda não
  foram exercitadas.

## Desenvolvimento

Requisitos: Node.js 22.12 ou mais recente e npm.

```sh
npm run deps            # instala as dependências (npm ci)
npm run typecheck       # verificação de tipos
npm test                # testes de unidade
npm run test:coverage   # os mesmos testes, com a cobertura de cada arquivo de src/
npm run build           # gera dist/ (desenvolvimento, com mapas de código)
npm run harness         # bancada: o editor num navegador comum, em http://127.0.0.1:5179/
npm run e2e             # testes dentro do VS Code instalado na máquina
npm run package         # gera dist/ de produção e markdown-visual-editor-<versão>.vsix nesta pasta
```

Para experimentar a extensão a partir do código, abra esta pasta no VS Code e use
**Executar e Depurar → Run Extension** (`F5`).

`MARKDOWN_VISUAL_DIST` aponta o build, a bancada e os testes dentro do VS Code para outra pasta de
saída, sem tocar em `dist/`. Serve para trabalhar enquanto uma janela do VS Code está carregada a
partir de `dist/`:

```sh
MARKDOWN_VISUAL_DIST=/caminho/para/dist-dev npm run build
MARKDOWN_VISUAL_DIST=/caminho/para/dist-dev npm run harness
MARKDOWN_VISUAL_DIST=/caminho/para/dist-dev npm run e2e
```

Para instalar o pacote: **Extensões → … → Instalar do VSIX…**, ou
`code --install-extension markdown-visual-editor-<versão>.vsix`. Onde o VS Code é gerenciado por uma
organização que restringe as extensões permitidas (`extensions.allowed`), ele recusa o pacote até que
a extensão entre na lista.

### Testes

`npm test` roda os testes de unidade, só com Node. `npm run e2e` abre uma janela do VS Code com perfil
e pasta de extensões próprios, numa pasta temporária, e exercita o editor de verdade: digitação,
tabelas (com mover, ordenar e a rolagem das largas), front matter, alertas, notas de rodapé, HTML e seções que abrem e
fecham, tabelas e listas escritas em HTML, blocos dentro de listas e citações, código aninhado além
do que o editor colore, citações, listas e ênfase aninhadas em milhares de níveis, sumário, seções
recolhidas pelos títulos, o que o menu
do botão direito recebe e executa, a contagem de palavras, a rolagem acompanhada entre os dois
editores e entre dois editores visuais, a cópia como texto formatado, a exportação para HTML e para
PDF, a estrutura do documento
na barra lateral, diagramas, fórmulas, links, sugestões ao digitar, vídeo,
arrasto, colagem, títulos, avisos de outra extensão, pares e cursores, comandos, o editor padrão, a
troca entre os dois editores, salvamento, alterações feitas por outro programa, um documento de 20
mil linhas e os textos em cada idioma. Suas configurações, extensões, janelas abertas e a área de
transferência não são tocadas: o que os testes escrevem em configurações vai para o perfil
descartável e para a pasta temporária.

Os testes de unidade são escritos para não depender da velocidade da máquina. Os que guardam contra
um texto feito para demorar (um padrão de arquivos, um HTML, o texto de um arrasto) medem o tempo de
processador que o teste gastou, e não o do relógio, que numa máquina ocupada é quase todo espera. E
os que mudam um documento e olham o que o editor fez da mudança a reaplicam quando o analisador de
Markdown não terminou no prazo que a biblioteca do editor lhe dá a cada alteração (20 ms): com o
analisador atrasado, uma seção cuja última linha foi escrita por outro editor do documento só é
reconhecida depois, e fica como o texto dela diz em vez de abrir (digitada aqui ela abre de todo
modo, porque o cursor está nela).

| Comando | O que faz |
|---|---|
| `npm run e2e` | Testa a cópia de trabalho (rode `npm run build` antes). |
| `npm run e2e -- --coverage` | O mesmo, seguido da cobertura do código que rodou no VS Code e na página do editor. |
| `npm run e2e -- --profile=pasta` | O mesmo, gravando em `pasta` para onde vai o tempo de processador das páginas do editor: um arquivo `.cpuprofile` (que as ferramentas de desenvolvedor do Chromium abrem) para o começo de cada página e um para cada trecho que um teste marca, como a digitação do teste do documento grande. Os limites de tempo ficam de fora, porque medir atrasa. Não combina com `--coverage`. |
| `npm run e2e -- --vsix` | Testa o pacote: confere o que há no `.vsix`, desempacota numa pasta temporária e roda os testes sobre essa cópia. |
| `npm run e2e -- --vsix --install` | O mesmo, sobre a cópia que o próprio VS Code instala num perfil descartável. |
| `npm run e2e -- --only=palavras` | Roda só os testes cujo nome contém essas palavras; vários trechos de nomes vão separados por uma barra vertical (`--only="um trecho\|outro trecho"`). |
| `npm run e2e -- --focus` | Espera, antes dos testes, a janela do VS Code que se abre ter o foco do sistema (clique nela). |
| `npm run e2e -- --display=pointer` | Deixa a janela de teste onde o VS Code a abre: no monitor em que o ponteiro do mouse está. |
| `npm run e2e -- --keep` | Mantém a pasta temporária (perfil e logs); com `--coverage`, guarda também um diário do que as páginas do editor fizeram. |
| `npm run e2e -- --trace` | Como `--keep`, com os logs mais detalhados do VS Code. |

Os testes de desfazer e refazer e o dos atalhos que o VS Code repassa ao editor (`Ctrl/Cmd+Shift+O` e
`Ctrl/Cmd+.`) precisam que a janela de teste tenha o foco do sistema, porque o VS Code encaminha
esses comandos e essas teclas conforme o foco do teclado. Sem o foco eles são pulados, e o resultado
diz quantos foram pulados; com `--focus` e um clique na janela, eles rodam.

O teste do documento grande anota, no fim da rodada, em quanto tempo ele abriu e quanto leva cada
letra digitada no começo, no meio e no fim, e falha se uma letra passar de 16 ms. Uma medição acima
do limite é refeita uma vez antes de reprovar: logo depois do salto para o meio ou para o fim, as
primeiras letras esperam o analisador de Markdown chegar àquele ponto (a biblioteca do editor gasta
até 20 ms nisso a cada alteração, e a medição dá perto de 22 ms), e outro programa ocupando a máquina
também a atrasa. A anotação diz quando isso aconteceu e se a janela de teste estava atrás de outra. Para medir outro
tamanho, sem esses limites: `MVE_E2E_LONG_LINES=100000 npm run e2e -- --only="long document"`.

O teste da carga da página abre e fecha seis vezes dois documentos pequenos, um só de texto e outro
com um bloco de código, e anota, contados do começo da carga, quando o script da página chegou,
quando terminou de rodar e quando o documento apareceu: a primeira vez à parte e o meio das outras
cinco. Uma página é refeita cada vez que a aba dela aparece, então é isso que uma troca de aba custa.

A janela de teste também precisa estar sendo desenhada. Com ela minimizada, escondida ou em outra
área de trabalho (atrás de um aplicativo em tela cheia, por exemplo), o VS Code não dá tamanho ao
editor, e os testes que olham a posição das coisas na página não têm o que conferir. Um teste que
para nessa condição é contado como pulado, com o motivo; para uma rodada completa, deixe a janela
visível.

O que se faz na janela de teste com o mouse ou o teclado chega aos editores que estão sendo
testados: rolar, clicar ou digitar nela durante uma rodada pode reprovar um teste sem que haja
defeito (o da rolagem acompanhada, por exemplo, confere onde cada editor está a cada passo). O VS
Code abre uma janela que roda testes no monitor em que o ponteiro do mouse está, e não aceita outro
lugar para ela, nem por configuração nem pela linha de comando. Por isso, num Mac que tem tela
própria e mais um monitor (um notebook com monitor externo), o script leva a janela para esse outro
monitor assim que ela nasce, fora do caminho de quem está no computador e sempre do mesmo tamanho
(1440 × 900, ou o que couber), e a saída diz em que monitor ela ficou. Para isso o VS Code de teste
é iniciado com `--remote-debugging-pipe`: o protocolo de depuração do Chromium por dois pipes que
só o script enxerga, sem abrir porta. Com `--coverage`, que já abre uma porta de depuração em
`127.0.0.1`, a janela é movida por essa porta, porque o VS Code, recebendo os dois, só abre os
pipes. A página só leva a própria janela a outro monitor com a permissão de gerenciar janelas, que
é dada pelo tempo do pedido e retirada em seguida. Com um monitor só, num computador sem tela
própria, no Windows e no Linux, a janela fica onde o VS Code a abriu; `--display=pointer` pede isso
em qualquer caso.

O que os testes dentro do VS Code não alcançam:

- **Arrasto de verdade.** Os testes entregam ao editor o mesmo conteúdo que o Explorador do VS Code e
  um navegador colocam num arrasto, mas quem solta é o teste, não o mouse.
- **Colagem de verdade.** Do mesmo modo, os testes entregam ao editor o evento de colar com o texto,
  o texto formatado e os arquivos que uma área de transferência teria. `Ctrl/Cmd+V` com uma captura
  de tela copiada pelo sistema não é pressionado por eles.
- **Mouse e teclado de verdade nas tabelas e no front matter.** Os testes entregam à página os
  eventos de clique e de tecla, e digitam com o comando de inserir texto do navegador. O que depende
  do foco de verdade (clicar fora de um campo para gravá-lo, `Enter` quebrando a linha num texto de
  várias linhas, `Espaço` numa caixa de seleção, `Enter` numa entrada do menu) foi conferido à mão na
  bancada, num navegador, e não dentro do VS Code. O mesmo vale para o clique no número de uma nota
  de rodapé: com o mouse de verdade, só na bancada. E para a lista de sugestões: dentro do VS Code os
  testes digitam, entregam à página as teclas que andam pela lista e a pedem (`Ctrl+Espaço`
  incluída) e conferem o que ela mostra e escreve; com o teclado de verdade, só na bancada. Se o
  sistema operacional ou o VS Code ficam com `Ctrl+Espaço` antes de a tecla chegar à página não foi
  conferido. O mesmo vale para `Alt+↑` e `Alt+↓` numa célula de tabela: dentro do VS Code os testes
  entregam essas teclas à página; pressionadas de verdade, só na bancada, num navegador no macOS.
- **O teclado de outros sistemas.** Os testes entregam à página as teclas de recolher e expandir uma
  seção como o teclado do sistema em que rodam as manda. Para os outros sistemas há a bancada: aberta
  como `http://127.0.0.1:5179/?platform=Win32` (ou `?platform=Linux%20x86_64`), a página se diz desse
  sistema e o editor passa a usar as teclas dele. Assim foram conferidas, com as teclas que um
  teclado americano e um teclado brasileiro (ABNT2) mandam no Windows e no Linux. É uma simulação:
  num Windows e num Linux de verdade elas não foram pressionadas.
- **A caixa de salvar e o navegador.** Ao exportar para HTML e ao salvar um diagrama como imagem, o
  teste diz à extensão onde salvar, no lugar de quem responderia à caixa de salvar do VS Code, e
  confere o arquivo gravado: a caixa não é aberta, e o botão que abre a página no navegador não é
  clicado. No diagrama ampliado, os testes pressionam os botões e entregam as teclas à página; a
  roda do mouse, o gesto de pinça e o arrasto foram conferidos à mão na bancada. As imagens e os desenhos da
  página são carregados pelo teste na própria página do editor, não num navegador.
- **O navegador que gera o PDF.** Um teste põe no lugar do navegador um programa de mentira, que
  anota como foi chamado, guarda a página que recebeu e grava um PDF dele: assim são conferidos as
  opções da chamada, a página, a pasta temporária (que some no fim), o papel da configuração, o
  navegador que falha e o computador sem navegador. Outro teste usa o navegador de verdade, quando a
  máquina tem um (aqui, o Chrome), e confere o PDF gerado: o título, o link da web e que nenhum
  caminho do computador ficou nele; sem navegador, esse teste é pulado. Os dois dizem à extensão
  onde salvar: a caixa de salvar não é aberta e o botão de abrir o PDF não é clicado. No Windows o
  primeiro é pulado, porque o programa de mentira é um script de shell. A aparência das folhas foi
  conferida à mão, numa amostra.
- **A visão da estrutura.** O que a visão mostra e qual título ela seleciona é calculado fora do
  VS Code (`structureModel.ts`) e conferido pelos testes de unidade, com a espera pela pausa na
  digitação. Dentro do VS Code, os testes leem o que a visão entrega a ele (os títulos, o recuo, a
  mensagem, o título selecionado) e executam o comando de um título como um clique faria. A árvore
  desenhada pelo VS Code na barra lateral, e o clique nela, não são abertos para ver.
- **Texto aninhado em milhares de níveis.** O ponto em que a pilha se esgota depende do computador.
  Com a pilha do Node, de cerca de 1 MB, os testes de unidade reproduzem as falhas que os limites
  contêm: o que colore o código atravessa pouco menos de 4.000 níveis, e o limite do documento é a
  metade disso. A folga é essa, de duas vezes: com metade da pilha, um documento no limite pode já
  não ser colorido. O analisador de Markdown da biblioteca do editor se esgota antes do que colore:
  com essa pilha, não lê um parágrafo com ênfase aninhada entre 2.200 e 2.400 vezes quando essa é
  a primeira coisa que o programa lê (depois de ter lido bastante, vai mais longe). O efeito é o
  mesmo do limite: o documento aparece como texto simples, e o texto lido uma vez só (na
  exportação, na cópia, nos títulos de outro arquivo) vai como está escrito. Por isso os testes só
  afirmam que um texto é lido até 1.500 níveis de ênfase; acima disso, afirmam que nada falha. Na
  janela de teste do VS Code deste Mac a pilha é maior, e lá os testes conferem os limites em si
  (100 blocos, 32 níveis desenhados, 1.500 no código, 2.000 no documento), que não dependem dela.
  Cada limite foi retirado uma vez, para ver os testes dele falharem: sem os dois do documento, um
  parágrafo com ênfase aninhada 2.400 vezes deixava o editor sem responder.
- **Outra extensão de verdade.** Os avisos e as correções vêm de um corretor ortográfico de mentira,
  criado pelo teste com a mesma interface que as extensões usam.
- **Área de trabalho não confiável.** A janela de teste confia na pasta. A regra que impede gravar
  fora da área de trabalho é conferida nos testes de unidade.
- **Menus.** Os testes executam os dois comandos de editor padrão e conferem a configuração e o editor
  em que um arquivo abre. Qual dos dois aparece no menu e na paleta é decidido pelo VS Code, a partir
  de uma condição do manifesto, e isso eles não abrem para ver. O mesmo vale para o menu do botão
  direito, que é do VS Code e os testes não abrem. Eles conferem as duas pontas: o que a página diz
  ao VS Code sobre o lugar do clique (no texto, numa tabela, sobre um link, no modo leitura) e o que
  os comandos do menu fazem com o que o VS Code lhes entrega; as condições de cada entrada são
  conferidas no manifesto, nos testes de unidade. O clique com o botão direito de verdade foi feito
  só na bancada, num navegador no macOS.
- **A área de transferência de verdade.** Os testes não escrevem nela: é de quem está usando o
  computador. Para **Copiar como Texto Formatado**, eles fazem à página a pergunta que o navegador
  faz ao copiar e conferem o que ela responde (o texto formatado, o Markdown e a marca de que os dois
  vão juntos), que a seleção da página volta a ser a de antes e que o VS Code dá à página a permissão
  de escrever na área de transferência. A cópia em si, pelo menu ou pela Paleta, e a colagem em
  outro programa ficam para quem usa.
- **Rolagem com o mouse.** Os testes rolam o editor de texto pedindo ao VS Code que mostre uma linha
  e o editor visual pedindo o mesmo à página, e conferem onde o outro vai parar: a linha exata, nos
  dois sentidos, com as configurações de fábrica do VS Code (títulos fixos ligados). A conta que
  leva o editor de texto à linha exata (`screenRows.ts`) é conferida nos testes de unidade contra
  um editor de mentira que quebra as linhas como o VS Code, com milhares de documentos e larguras
  sorteados. A roda do mouse, o teclado e a barra de rolagem não são usados.
- **Atalhos de duas teclas.** `Ctrl/Cmd+K Ctrl/Cmd+0` e `Ctrl/Cmd+K Ctrl/Cmd+J` são entregues pelo
  VS Code, conforme o foco do teclado. Os testes executam os dois comandos e conferem, no manifesto,
  as teclas e a condição de cada um; as teclas não são pressionadas.
- **VS Code em outro idioma.** A janela de teste não tem pacotes de idioma, então fica em inglês. Os
  testes fazem a extensão escolher cada idioma como se o VS Code estivesse nele e conferem os textos
  na página e nas listas. Os títulos dos comandos, que o VS Code traduz a partir de
  `package.nls.<idioma>.json`, são conferidos só nos arquivos: mesmas chaves, nada vazio. Que o
  VS Code aceita `"locale": "es-co"` e continua em espanhol foi conferido no código dele, não numa
  janela em espanhol.

### Leveza

A página do editor é refeita cada vez que a aba dela aparece (o VS Code não a guarda enquanto a aba
está escondida), então o que a página carrega é pago a cada troca de aba; e o que o editor faz a
cada alteração é pago a cada letra digitada. O que o editor faz para pesar pouco nas duas contas:

- **A página carrega só o editor.** O script da página (`webview.js`) tem 0,9 MB. As linguagens dos
  blocos de código (mais de cem, 1,05 MB) ficam em `languages.js`, que a página pede só quando o
  documento tem um bloco de código numa linguagem conhecida, com o documento já na tela. O Mermaid,
  o PlantUML e o KaTeX também são arquivos à parte, pedidos só quando o documento tem um diagrama
  ou uma fórmula. Os dois scripts são montados em separado, e o que uma linguagem usa do editor tem
  de ser a mesma cópia que o editor usa; por isso a página entrega a `languages.js`, ao carregá-lo,
  os pacotes que os dois teriam. O build descobre quais são, e para se algum ficar nos dois.
- **A cada alteração, só as linhas alcançadas são lidas de novo.** As tabelas, os diagramas, as
  fórmulas, o HTML e as seções do documento não são procurados outra vez no documento inteiro:
  valem os que já tinham sido encontrados, levados para onde estão agora, e lê-se de novo só o
  trecho que mudou (`scanBlocks`, em `src/webview/livePreview/blocks.ts`). O trecho é achado
  comparando o que o documento tinha antes com o que tem agora: os blocos que o analisador não
  refez são os mesmos objetos. Um teste altera documentos de três mil maneiras e compara, a cada
  uma, com a leitura do documento inteiro.
- **As cores vão direto aos blocos que estão na tela.** A biblioteca que dá as cores anda pela
  árvore do documento desde o primeiro bloco até os da tela, a cada alteração e a cada rolagem:
  perto do fim de um documento de 20 mil linhas são dez mil passos. O editor chega aos blocos da
  tela pela posição e entrega cada um a essa mesma biblioteca (`src/webview/colouring.ts`), de modo
  que as cores são as que ela dá; um teste confere isso para trechos quaisquer de um documento.
- **A contagem dos níveis da árvore** (a proteção contra documentos fundos demais, em
  `src/shared/parseGuard.ts`) reconhece os blocos pela ordem em que os viu na contagem anterior,
  antes de procurar cada um numa tabela.

Medido no mesmo computador, com o build de antes e o de depois testados em rodadas alternadas
(`npm run e2e -- --only="the page of an editor|a long document"`), duas rodadas de cada, a janela
de teste atrás de outra:

| | Antes | Depois |
|---|---|---|
| Script que toda página carrega | 1.904 KB | 899 KB |
| Letra digitada no fim de um documento de 20 mil linhas (669 KB) | 7,1 e 7,2 ms | 4,6 e 4,3 ms |
| Letra digitada no meio dele | 6,9 e 6,2 ms | 5,2 e 4,6 ms |
| Letra digitada no começo dele | 2,9 e 3,0 ms | 2,6 e 3,2 ms |
| Página pronta, documento de 20 mil linhas | 84 e 98 ms | 71 e 81 ms |
| Página pronta, documento pequeno só de texto (meio de cinco cargas) | 72 e 86 ms | 69 e 85 ms |
| Página pronta, documento pequeno com um bloco de código | 66 e 79 ms | 61 e 54 ms |

O que essas medições não mostram: a carga de uma página pequena quase não mudou. O script chega à
página em 20 a 50 ms, mais pelo caminho que o VS Code faz para entregar um arquivo do que pelo
tamanho dele; carregar menos da metade poupa ao navegador ler e guardar um megabyte de texto de
programa em cada página (isso não foi medido), e pouco tempo. O pacote não ficou menor: os dois
scripts juntos têm 47 KB a mais do que o script único tinha, porque a página guarda inteiros os
pacotes que entrega às linguagens. E no fim de um documento de 100 mil linhas uma letra continua levando 23 ms, porque
ali o analisador da biblioteca gasta sozinho os 20 ms que tem a cada alteração.

No fim de um documento de 20 mil linhas, dos cerca de 4,5 ms de uma letra perto de 3 ms são do
analisador de Markdown da biblioteca, que reaproveita os blocos que não mudaram mas passa por todos
eles, e o resto é desenhar a linha. `npm run e2e -- --profile=pasta` mostra essa conta função por
função.

### Estrutura

| Pasta | Conteúdo |
|---|---|
| `src/extension.ts`, `src/host/` | Parte que roda no VS Code: registra o editor, sincroniza o documento, abre links, escolhe o idioma, monta o que entra num arrasto, grava os arquivos colados, diz ao editor o que há numa pasta do projeto e que seções um documento tem, repassa os avisos de outras extensões, leva o lugar de um editor para o outro, mantém a rolagem dos dois junta, conta as palavras para a barra de status, mostra a estrutura do documento na barra lateral (`structureView.ts`, com o que não depende do VS Code em `structureModel.ts`), roda o navegador que gera o PDF (`pdf.ts`, o único arquivo que inicia outro programa) e escreve, a pedido, o editor padrão dos arquivos Markdown. |
| `src/webview/` | O editor em si (CodeMirror 6), que roda dentro da página do editor. |
| `src/shared/` | O que as duas partes têm em comum: o protocolo de mensagens, os textos, as âncoras dos títulos, o Markdown que as duas leem (`syntax.ts`), com a sintaxe das notas de rodapé, a das fórmulas e o limite de blocos dentro de blocos (`nesting.ts`), a proteção dos analisadores (`parseGuard.ts`), a escrita de Markdown, a escrita de bytes como texto, a contagem de palavras, o ponto do documento que os dois editores mostram juntos, a conta das linhas da tela que leva o editor de texto à linha exata (`screenRows.ts`) e o pareamento das marcas de ênfase no tempo do tamanho do texto (`markPairing.ts`). |
| `test/` | Testes de unidade, testes dentro do VS Code (`test/e2e`) e a bancada (`test/harness`). |
| `scripts/` | Build, testes, empacotamento e geração do ícone, só com Node. |
| `l10n/`, `package.nls*.json` | As traduções: textos usados pelo código e textos do manifesto. |
| `dist/` | Gerado pelo build: `extension.js` (a parte do VS Code), `webview.js` e `webview.css` (o editor), `languages.js` (as linguagens dos blocos de código, carregadas só quando o documento tem um bloco numa linguagem conhecida), `mermaid.js` e `plantuml/` (os motores de diagramas, carregados só quando o documento tem um diagrama daquela linguagem) e `katex.js` (a biblioteca das fórmulas, com a folha de estilo e as fontes dentro, carregada só quando o documento tem uma fórmula). |

O documento do VS Code é a única fonte da verdade. O editor mantém uma cópia e as duas partes trocam
só as alterações; quando duas alterações se cruzam (você digitando enquanto outro programa muda o
arquivo), a sua é reaplicada sobre a outra, sem perder o que foi digitado.

Um arquivo colado vai da página para a extensão em bytes. O VS Code só os entrega assim a uma
extensão instalada; rodando a partir do código, com `dist` num link simbólico (veja abaixo), ele os
transforma em texto no caminho. A página descobre qual é o caso com um byte de teste na primeira
mensagem e, quando os bytes não chegam como bytes, manda os arquivos em base64.

A página do editor carrega poucos arquivos de propósito. O VS Code entrega os arquivos das páginas de
extensões por uma fila com um número limitado de pedidos ao mesmo tempo, e os pedidos de uma página
fechada no meio do carregamento continuam ocupando a fila por algum tempo. Com a biblioteca de
diagramas dividida em dezenas de arquivos, trocar de aba enquanto um diagrama carregava deixava o
editor seguinte em branco por vários segundos. Por isso cada script é um arquivo só, e a biblioteca
das fórmulas leva dentro dela a folha de estilo e as vinte fontes. Se mesmo assim a
página não iniciar, a extensão percebe e a carrega de novo, até três vezes.

### Traduções

Os textos estão em inglês no código. Cada tradução é um arquivo JSON com o texto em inglês como chave:

| Arquivo | Conteúdo |
|---|---|
| `package.nls.json` | Textos do manifesto em inglês: títulos dos comandos e descrições das configurações. |
| `package.nls.<idioma>.json` | Os mesmos textos em `pt-br`, `es`, `fr`, `de` e `it`. O VS Code escolhe o arquivo. |
| `l10n/bundle.l10n.<idioma>.json` | Todos os textos usados pelo código, em `pt-br`, `es`, `fr`, `de` e `it`. |
| `l10n/bundle.l10n.es-<país>.json` | Só o que o espanhol daquele país diz de outro modo; o restante vem de `bundle.l10n.es.json`. |

No código, um texto é pedido com `l10n.t('Texto em inglês')`, de `src/host/l10n.ts`; os textos da
página do editor ficam em `src/shared/strings.ts` e chegam a ela já traduzidos. O formato dos arquivos
é o das traduções do VS Code, mas quem os lê é a extensão, e não `vscode.l10n`: o VS Code carregaria
um arquivo só, o do idioma de exibição, sem distinguir os países do espanhol. A escolha do idioma e do
país está em `src/host/locale.ts`.

Para mudar ou acrescentar um texto, altere o código e todos os arquivos `bundle.l10n` completos; nos
arquivos por país, só se aquele país disser diferente. `npm test` confere que cada tradução tem todos
os textos e nenhum a mais, que os marcadores (`{0}`, `$`) foram mantidos, que um arquivo por país só
tem diferenças e que não há caracteres invisíveis (um espaço não separável é escrito como `\u00a0`).

### Projeto em pasta sincronizada com a nuvem

Se o projeto fica numa pasta sincronizada (iCloud, Google Drive, OneDrive), deixe `node_modules` e
`dist` fora dela: crie as duas pastas em outro lugar e, no projeto, links simbólicos com esses nomes.
`npm run deps` percebe o link e instala no destino dele. Nesse arranjo não rode `npm install` nem
`npm ci` direto na pasta do projeto, porque eles trocariam o link por uma pasta de verdade.

### Antes de publicar

`publisher` em `package.json` é um nome provisório (`local`), suficiente para instalar pelo arquivo
`.vsix`. Para publicar numa loja de extensões, troque-o pelo seu identificador de publicador e defina
a licença do projeto.

## Componentes de terceiros

O pacote inclui código de bibliotecas de código aberto (CodeMirror, Lezer, Mermaid, PlantUML, KaTeX
e as dependências delas) e as fontes do KaTeX, que têm licença própria (SIL Open Font License 1.1).
A lista completa, com as licenças, vai em `dist/THIRD_PARTY_NOTICES.txt` dentro do pacote.
