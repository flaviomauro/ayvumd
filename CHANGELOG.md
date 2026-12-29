# Changelog

## 0.2.1

- **Segurança:** atualizada a dependência transitiva `es-toolkit` (`1.52.0` → `1.54.0`, via `mermaid`) corrigindo a vulnerabilidade de severidade alta (`GHSA-mc5p-3gj7-h877`).
- **Dependências:** atualizados `@types/node` (`26.6.11` → `26.6.12`), `ovsx` (`1.4.0` → `1.5.0`) e `typescript` (`7.0.2` → `7.1.2`).

## 0.2.0

- **Observabilidade e robustez no host:** tratamento centralizado de erros em handlers assíncronos do `provider.ts`, registro de timeouts e falhas em `session.ts`, `openLink` e comandos (`extension.ts`), descarte explícito de listeners e timers em `savePdf` e `dispose`.
- **Segurança e sistema de arquivos:** endurecido o sanitizador SVG (`inertSvg` em `diagrams.ts`) contra bypass por caracteres de controle e elementos animados/estilizados; detecção de symlinks quebrados via `lstat` em `pastedFiles.ts`; corrigida substituição vazia (`${var/padrao//}`) em `copyFiles.ts`.
- **Frontend e acessibilidade:** desconexão do `MutationObserver` de tema em `Editor.destroy()`, fechamento de `BlockMenu` ao desmontar widgets de tabela e front matter, atributo `aria-expanded` e foco inicial por teclado em `BlockMenu`, botões inline de diagrama acessíveis por teclado, `role="region"` no container de diagrama (separando o desenho dos botões) com `alt`/`role="img"` no desenho, `aria-label` em `<table>` e tratamento de rejeição em `math.ts`.
- **Performance:** substituído o wrapper `yamlFrontmatter` (`LRParser` sobre o corpo inteiro) por extensão nativa `parseBlock` em `@lezer/markdown` (`language.ts`), reduzindo a latência de digitação no meio/fim de documentos longos (20 mil linhas) de ~22,6 ms para ~12–13,8 ms.
- **Especificação:** adicionado `maximum: 10000` em `ayvumd.contentWidth` no manifesto e atualizados exemplos de versão em `OPENVSX.md`.

## 0.1.2

- Atualizado `@lezer/markdown` para `1.8.3`.
- Melhorado o reuso incremental de blocos e a atualização de notas de rodapé em tabelas no [blocks.ts](src/webview/livePreview/blocks.ts).

## 0.1.1

- Identificadores internos (`ayvumd.*`), comandos, configurações e `viewType` (`ayvumd.editor`) unificados para a nova marca **AyvuMD**.
- Documentação multilíngue: `README.md` em inglês e versões traduzidas em `pt-br`, `es`, `de`, `fr` e `it`, além de `CONTRIBUTING.md` e `docs/LIMITATIONS.md`.
- Segurança: HTML exportado passa a respeitar `ayvumd.allowRemoteImages` (também no `buildExport`) e nunca carrega `http:`; adicionado `SECURITY.md`, CI em Node.js 26 LTS e Dependabot.
- Atualizações de dependências (`mermaid`, `katex`, `@codemirror/commands`, `@codemirror/lang-markdown`, `@codemirror/search`, `@lezer/common`, `@plantuml/core`).
- Adicionado suporte a `sponsor` no manifesto e links para GitHub Sponsors.

## 0.1.0

Primeira versão.

- Editor visual de Markdown com prévia ao vivo: títulos, ênfase, código, links, imagens, listas,
  listas de tarefas, citações, linhas horizontais e blocos de código com realce.
- Tabelas desenhadas e editáveis célula a célula, com inserção e remoção de linhas e colunas,
  alinhamento e edição como texto.
- Tabelas: o menu também move a linha para cima e para baixo (`Alt+↑` e `Alt+↓` numa célula), move
  a coluna para a esquerda e para a direita, com o alinhamento, e ordena as linhas por uma coluna,
  em ordem crescente ou decrescente: números pelo valor (com vírgula ou ponto nos decimais, milhar,
  moeda, porcentagem e unidade) e textos na ordem do idioma. Nada é reformatado, e a célula aberta
  acompanha o que foi movido.
- Tabelas largas rolam para o lado dentro da própria moldura, sem cortar palavras no meio para
  caber: as colunas se estreitam enquanto há espaços onde quebrar a linha, como na página exportada.
  Vale também para as tabelas escritas em HTML. Com uma célula aberta, o que está escrito nela
  quebra em qualquer ponto e as colunas ficam onde estavam.
- Front matter mostrado como tabela de propriedades e editado campo a campo: valores, nomes, caixa de
  seleção para verdadeiro e falso, listas numa linha digitadas com vírgulas, listas com um item por
  linha, grupos e textos de várias linhas. Menu para inserir e excluir propriedades e itens e para
  editar o YAML como texto; comando **Inserir Front Matter**. O YAML não é reescrito: comentários,
  aspas, ordem e recuo ficam como estão, e o que não cabe num campo é mostrado como está escrito.
- Menus das tabelas e do front matter pelo teclado: `Shift+F10` abre, as setas andam, `Enter` ou
  `Espaço` escolhem e `Esc` fecha, com o foco de volta no campo.
- Alertas escritos como no GitHub (`> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` e
  `[!CAUTION]`) mostrados com um título no lugar da marca e com a barra e o título na cor do tipo. As
  cores são as do tema, e o título segue o idioma do VS Code.
- Notas de rodapé: `[^rótulo]` aparece como o número da nota, numerado pela ordem em que o texto se
  refere a cada uma, e a nota aparece com o número na frente. `Ctrl/Cmd+clique` no número (um clique,
  no modo leitura) leva à nota e, no número da nota, de volta ao texto, com a linha de chegada
  destacada por um instante. Também nas células de tabela.
- O HTML mais comum, por lista fechada. No meio do texto e nas células de tabela: `<b>`, `<strong>`,
  `<i>`, `<em>`, `<s>`, `<del>`, `<strike>`, `<u>`, `<ins>`, `<mark>`, `<small>`, `<sub>`, `<sup>`,
  `<kbd>`, `<code>`, `<br>`, `<a href>` e `<img>` com `width`, `height` e `title`. Em linhas
  próprias, também `<p>`, `<div>` e `<h1>` a `<h6>`, com `align`. Um bloco de HTML é desenhado no
  lugar das suas linhas e abre para edição com um clique, com o resultado logo abaixo. O que não
  está na lista continua aparecendo como está escrito, e nenhum outro atributo chega à página.
- Tabelas e listas escritas em HTML. Em linhas próprias: `<table>` com `<caption>`, `<thead>`,
  `<tbody>`, `<tfoot>`, `<tr>`, `<th>` e `<td>` (com `align`, `colspan` e `rowspan`), `<ul>`, `<ol>`
  (com `start`) e `<li>`, e `<pre>`, que mantém os espaços e as quebras de linha. As marcas que o
  HTML deixa sem fechamento (`</td>`, `</tr>`, `</li>` e as das partes da tabela) podem faltar. São
  desenhadas no lugar das suas linhas, abrem para edição do código com um clique e vão na cópia como
  texto formatado e na página exportada. Numa célula de tabela de Markdown, `<ul>` e `<ol>` são
  desenhados como lista, com Markdown dentro dos itens. Uma seção (`<details>`) escrita dentro de
  uma lista, de uma tabela ou de um `<div>` é desenhada junto com o bloco.
- O HTML das células de tabela e do meio do texto é lido numa passada só, e até 32 níveis um dentro
  do outro: uma célula com milhares de marcas que nunca fecham, ou escritas umas dentro das outras,
  não atrasa mais o editor.
- Seções que abrem e fecham (`<details>` e `<summary>`), com Markdown dentro: fechadas, a menos que
  escritas com `open`; um clique no triângulo, ou `Ctrl+Shift+[` e `Ctrl+Shift+]` (no macOS, `⌥⌘[` e
  `⌥⌘]`), abre e fecha, sem mudar o arquivo. Um link para um título que está numa seção fechada a
  abre.
- Referências de caractere com nome (`&nbsp;`, `&copy;`, `&mdash;`, `&rarr;` e outras) trocadas pelo
  caractere nas células de tabela e no HTML desenhado; um nome desconhecido aparece como está escrito.
- Diagramas Mermaid e PlantUML desenhados no lugar, com edição do código e prévia enquanto se digita.
  O motor do PlantUML vai no pacote: sem Java, sem Graphviz e sem servidor.
- Fórmulas: `$…$` no meio do texto, `$$…$$` e blocos ` ```math ` em linhas próprias, desenhados pelo
  KaTeX, com as regras de cifrão da prévia de Markdown do VS Code (`$5` não vira fórmula). O texto
  da fórmula aparece com o cursor nela, com o desenho ao lado, refeito enquanto se digita. Também
  nas células de tabela e dentro de listas e citações. Comando **Inserir Fórmula** e entrada
  **Fórmula** na lista de `/`. Segue `markdown.math.enabled` e `markdown.math.macros`. O KaTeX e
  as fontes dele vão no pacote, num arquivo só, carregado quando o documento tem uma fórmula.
- Tabelas, diagramas, fórmulas, vídeos, blocos de HTML e seções que abrem e fecham também dentro de listas,
  de citações e de alertas, em qualquer profundidade: desenhados no lugar, alinhados com o texto em
  volta e com a barra da citação ao lado, e editados como os outros. Uma linha ou uma coluna inserida
  numa tabela ali mantém o recuo, ou o `>`, das outras linhas.
- Sumário: **Inserir ou Atualizar Sumário** escreve, entre duas marcas (`<!-- toc -->` e
  `<!-- /toc -->`), a lista dos títulos que vêm depois, com um link para cada um e recuada conforme
  o nível, e a escreve de novo quando os títulos mudam. Também pela entrada **Sumário** da lista de
  `/`. As marcas `<!-- TOC -->` e `<!-- tocstop -->` de outras ferramentas são reconhecidas.
- Links entre documentos do projeto: abrem o documento no editor visual, na seção indicada; links
  para uma seção do próprio documento; links por referência; `arquivo#L12` abre na linha.
- Comando para escolher um documento do projeto e uma de suas seções e escrever o link.
- Sugestões ao digitar: no endereço de um link ou de uma imagem, os arquivos e as pastas do projeto
  e, depois de `#`, as seções (`markdown.suggest.paths.enabled`); depois de `[^`, as notas de rodapé
  do documento, com a opção de começar uma nota nova; e, depois de `/` no começo de uma linha, a
  lista do que pode ser inserido ali: títulos, listas, citação, bloco de código, tabela, diagrama,
  fórmula, alertas, nota de rodapé, link para documento, linha horizontal e front matter
  (`ayvumd.slashCommands`). A lista segue `editor.suggestOnTriggerCharacters` e
  `editor.acceptSuggestionOnEnter`, e `Ctrl+Espaço` a pede.
- Sugestões ao digitar, mais duas listas: depois de `][`, num link ou numa imagem por referência, os
  rótulos a que o documento dá um endereço, cada um com o seu; e, depois da cerca que abre um bloco
  de código, as linguagens que o editor realça e o que ele desenha (`mermaid`, `plantuml`, `math`).
  A lista de linguagens some quando o que está escrito já é um nome conhecido, para `Enter` quebrar
  a linha.
- `/` também depois das marcas de uma citação e do marcador de um item de lista (`> /`, `- /`,
  `1. /`), com o que cabe em cada lugar. O que é inserido numa citação leva a marca dela em todas as
  linhas; depois de um marcador, o bloco de código e o alerta começam na linha dele.
- Inserir tabela, diagrama, fórmula, bloco de código ou linha horizontal numa linha vazia de uma
  citação, ou numa linha recuada de um item de lista, escreve o bloco dentro da citação ou do item,
  e não mais no começo da linha, fora deles.
- Blocos de código: os nomes curtos mais comuns (`py`, `rs`, `kt`, `md`, `golang`, `docker`, `ps1`,
  `patch` e outros) passam a ter as cores da linguagem. Correção: um bloco marcado como `text` ou
  `plaintext` era colorido como LaTeX.
- Um link ou uma imagem escritos em mais de uma linha são desenhados linha a linha.
- Arrastar e soltar: imagens, vídeos, documentos e pastas do projeto e endereços da web viram imagem,
  reprodutor ou link. Nada é copiado para o projeto e nenhuma página é acessada.
- Colar: uma imagem, um vídeo ou um som da área de transferência é salvo onde as configurações do
  editor de Markdown do VS Code indicam (`markdown.copyFiles.*`, `markdown.editor.filePaste.*`) e
  entra no documento; um endereço colado sobre uma seleção vira link
  (`markdown.editor.pasteUrlAsFormattedLink.enabled`); texto formatado vira Markdown, com tabelas.
  Comando para colar só o texto e configuração `ayvumd.pasteAsMarkdown`.
- Ir para um título do documento (`Ctrl/Cmd+Shift+O`).
- Seções recolhidas pelos títulos: um triângulo na margem, ao lado de cada título que tem alguma
  coisa abaixo dele, recolhe a seção, e o título fica seguido de `…`. `Ctrl+Shift+[` e
  `Ctrl+Shift+]` (no macOS, `⌥⌘[` e `⌥⌘]`) recolhem e expandem pelo teclado, a seção de dentro
  antes da de fora; **Recolher Todos os Títulos** (`Ctrl/Cmd+K Ctrl/Cmd+0`) e **Expandir Todos os
  Títulos** (`Ctrl/Cmd+K Ctrl/Cmd+J`) valem para o documento inteiro. O arquivo não muda, e o que
  está recolhido continua recolhido ao trocar de aba e voltar. O cursor passa por cima de uma seção
  recolhida, `Backspace` e `Delete` ao lado dela a abrem em vez de apagar o que não se vê, e um link,
  a busca ou **Ir para Título…** que levam para dentro dela a abrem. Também no modo leitura.
- Menu do botão direito, pelo menu de contexto do VS Code: **Abrir Link** e **Copiar Endereço do
  Link** sobre um link; **Formatar**, **Inserir** e **Colar como Texto Simples** no texto, editando;
  **Ir para Título…**, **Recolher Todos os Títulos**, **Expandir Todos os Títulos** e **Abrir no
  Editor de Texto** em qualquer ponto.
- Contagem de palavras na barra de status: as palavras do documento e o tempo de leitura (a 200
  palavras por minuto) e, com uma seleção, quantas palavras ela alcança. Não contam o front matter,
  os blocos de código, as fórmulas de linhas próprias, as imagens nem os endereços dos links. Os
  números seguem o idioma do VS Code.
- Rolagem acompanhada entre o editor visual e o editor de texto do mesmo arquivo, lado a lado, nos
  dois sentidos, seguindo `markdown.preview.scrollPreviewWithEditor` e
  `markdown.preview.scrollEditorWithPreview`. Num parágrafo que ocupa várias linhas da tela, e
  dentro de tabelas e diagramas, o ponto é acompanhado em proporção. Um editor visual que abre ao
  lado do editor de texto começa onde ele está.
- **Copiar como Texto Formatado** (Paleta de Comandos, menu `…` e menu do botão direito): a seleção,
  ou o documento inteiro sem o front matter, vai para a área de transferência como texto formatado,
  com títulos, listas, tabelas, citações, alertas, código e links, e como o Markdown que é. Links e
  imagens que só valem dentro do projeto vão como texto; fórmulas e diagramas, como estão escritos.
  Também no modo leitura.
- **Exportar para HTML…** (Paleta de Comandos e menu `…`): o documento gravado como uma página só,
  onde você escolher, com a folha de estilos, as imagens do projeto, os diagramas (como imagens) e as
  fórmulas (desenhadas como no editor) dentro do arquivo. Títulos com âncora, links para seções e para arquivos ao
  lado, tarefas, alertas, notas de rodapé com ida e volta, seções que abrem e fecham e vídeos. A
  página segue o tema claro ou escuro de quem a lê, sai bem no papel e não tem nenhum script.
  Também no modo leitura.
- Exportar para HTML: os blocos de código vão com as cores da linguagem (palavras-chave, textos,
  números, comentários, tipos, funções e propriedades), nas mesmas categorias e com os mesmos nomes
  de linguagem que o editor aceita. As cores são da página, uma paleta para o tema claro e outra
  para o escuro, com contraste conferido sobre o fundo do bloco. Um bloco sem linguagem, de
  linguagem desconhecida ou grande demais vai sem cores. No papel, uma linha de código comprida é
  quebrada e uma tabela ocupa no máximo a largura da folha.
- **Exportar para PDF…** (Paleta de Comandos e menu `…`): o PDF do documento, gerado por um
  navegador que já está no computador (Chrome, Edge, Chromium ou Brave, o primeiro encontrado, ou o
  indicado em `ayvumd.pdfBrowserPath`), sem janela, com um perfil próprio numa pasta
  temporária que é apagada no fim, e sem acesso à rede. Nada é instalado. O PDF tem a aparência do
  tema claro, com as cores do código, os diagramas e as fórmulas, em A4 ou Carta
  (`ayvumd.pdfPaperSize`), com o número de cada folha no rodapé. Links para arquivos do
  projeto viram texto, as seções que abrem e fecham vão abertas e as imagens da web só são buscadas
  se `ayvumd.allowRemoteImages` estiver ligada. Sem um desses navegadores, o comando avisa
  e oferece exportar para HTML. Também no modo leitura.
- **Estrutura do Documento**: uma visão no Explorador, presente enquanto há um editor visual aberto,
  com os títulos do documento da frente em árvore. Um clique leva ao título, a seção que está no
  alto do editor fica selecionada, e a árvore acompanha o que é digitado. **Mostrar Estrutura do
  Documento** (Paleta de Comandos, menu `…` e menu do botão direito) a deixa à vista.
- O que está escrito num documento não impede o editor de abri-lo, nem o deixa parado: texto
  aninhado em milhares de níveis, que pode esgotar a pilha de quem lê o documento, é contido. Um
  bloco de código que se aninha além de 1.500 níveis aparece sem cores, no editor e na página
  exportada; um front matter assim aparece como está escrito; e um documento em que o analisador
  falha é mostrado como texto simples e continua editável.
- O mesmo para o próprio Markdown. Citações dentro de citações e listas dentro de listas são lidas
  até 100 blocos, como na prévia de Markdown do VS Code; a marca que abriria mais um é texto. Uma
  linha de milhares dessas marcas, que antes tirava as cores do código até o editor ser reaberto e
  levava segundos para ser lida, agora é lida em milissegundos. Ênfase dentro de ênfase é desenhada
  até 32 níveis, e o resto aparece como está escrito: antes, algumas centenas de níveis já deixavam
  o editor lento, e uns dois mil o deixavam sem responder. Um documento cuja árvore passa de 2.000
  níveis é mostrado como texto simples. A exportação, a cópia como texto formatado e a leitura dos
  títulos de outros arquivos têm a mesma proteção.
- Notas de rodapé pelo teclado: **Ir para a Nota de Rodapé** (`F12` ou Paleta de Comandos) leva o
  cursor da referência ao texto da nota e, de qualquer linha da nota, de volta à referência de onde
  ele veio, ou à primeira. Sem ter para onde ir, um aviso diz por quê.
- Notas de rodapé com mais de um parágrafo, como no GitHub: o que vem depois da nota recuado quatro
  espaços (parágrafos, listas, blocos de código) faz parte dela, e o rótulo pode ficar sozinho na
  linha, com o texto abaixo. Uma nota escrita num item de lista aninhado, com quatro espaços ou mais
  de recuo, recebe o seu número. Na cópia como texto formatado e na página exportada, a nota sai com
  tudo o que tem dentro. Um título escrito dentro de uma nota entra na estrutura do documento e no
  sumário.
- Notas de rodapé: a numeração acompanha as listas, as citações e as notas linha a linha, como o
  Markdown as lê, inclusive a linha que continua um parágrafo sem o recuo do seu item e os
  marcadores que não interrompem um parágrafo.
- Notas de rodapé reunidas no fim: no modo leitura, na página exportada, no PDF e na cópia como
  texto formatado, as notas a que o texto se refere aparecem no fim do documento, abaixo de uma
  linha e na ordem dos números, e não onde estão escritas. No modo leitura, o clique no número leva
  à nota ali, e o número à frente dela, de volta ao texto. Enquanto se edita, cada nota continua
  onde está escrita. Uma nota a que nada se refere e a segunda nota de um rótulo ficam onde estão.
- Sumário que acompanha os títulos: pouco menos de um segundo depois da última tecla, os sumários do
  documento são escritos de novo, sem aviso e como um passo próprio do desfazer. A configuração
  `ayvumd.updateTableOfContents` desliga isso.
- Rolagem acompanhada: quando é o editor visual que conduz, o editor de texto passa a começar na
  linha exata, e não algumas linhas acima; o mesmo ao trocar de editor por **Abrir no Editor de
  Texto**. Dois editores visuais do mesmo arquivo, lado a lado, também se acompanham, e um que abre
  ao lado do outro começa onde ele está.
- **Inserir Fórmula** sai dos menus e da Paleta de Comandos enquanto `markdown.math.enabled` está
  desligada.
- Um parágrafo com milhares de marcas de ênfase aninhadas é lido no tempo do seu tamanho: 20 mil
  níveis, que levavam mais de um segundo a cada leitura, levam cerca de 20 ms.
- Correção: uma linha que só começa como a definição de um link (`[Nota]: isto é importante`,
  `[1]: Silva et al., 2020`), ou uma definição escrita no meio de um parágrafo, era lida como
  definição, e `[Nota]` no texto virava um link que não levava a lugar nenhum. A definição agora é
  lida como o Markdown manda: um endereço e, no máximo, um título. Na contagem de palavras, uma
  linha assim passa a contar.
- Correção: no diagrama ampliado, **Ajustar à janela** (ou a tecla `0`), depois de o desenho ter
  sido aumentado, deixava-o um pouco menor do que ao abrir: a medida era tirada com as barras de
  rolagem ainda à mostra, onde elas ocupam espaço.
- Correção: o botão **Abrir no Editor Visual** era desenhado com o mesmo ícone de **Abrir Prévia
  ao Lado**, do VS Code, que fica ao lado dele na barra de título, e um era tomado pelo outro. Agora
  tem o ícone do Markdown.
- Correção: uma linha de texto que começa com código entre três crases (como em
  ` ```npm test``` roda os testes`) era lida como o começo de um bloco de código pela numeração das
  notas, pelas definições de link e pela contagem de palavras, e o que vinha depois dela ficava de
  fora.
- Diagramas: dois botões sobre o desenho, e os comandos **Ampliar Diagrama** e **Salvar Diagrama
  como Imagem…** (Paleta de Comandos e menu do botão direito sobre um diagrama). Ampliado, o
  diagrama cobre o editor e pode ser aumentado, diminuído e movido com o mouse ou pelo teclado.
  Salvo, vira um PNG de fundo branco com o dobro do tamanho do desenho ou um SVG, onde você
  escolher. Também no modo leitura.
- Copiar como texto formatado: dentro de uma citação, um bloco de HTML, uma fórmula e um título
  sublinhado não levam mais as marcas `>` das linhas seguintes; as linhas de um bloco de HTML que
  não são desenhadas vão como texto em vez de sumir; e um documento com citações dentro de citações
  sem fim não derruba mais a cópia.
- Avisos de outras extensões (corretor ortográfico, verificadores) sublinhados no texto, com a lista
  de correções que elas oferecem (`Ctrl/Cmd+.`).
- Pares que se fecham sozinhos, marcação em volta da seleção e vários cursores, seguindo
  `editor.autoClosingBrackets`, `editor.autoSurround` e `editor.multiCursorModifier`.
- Comandos para tornar o editor visual o editor padrão dos arquivos Markdown e para voltar ao editor
  de texto. Escrevem a configuração `workbench.editorAssociations` do usuário, só quando executados;
  instalada, a extensão continua só se oferecendo.
- Ao passar do editor de texto para o visual, ou de volta, pelos botões da extensão, a seleção e a
  linha do alto são mantidas.
- Vídeos do projeto mostrados como reprodutor.
- Modo leitura.
- Botão para alternar entre o tema claro e o tema escuro definidos no VS Code.
- Comandos de formatação, inserção de tabela e de diagrama.
- Textos em inglês, português do Brasil, espanhol (América Latina, Argentina, Chile, Colômbia,
  Espanha, México, Peru e Uruguai), francês, alemão e italiano, conforme o idioma do VS Code; inglês
  para os demais idiomas.
- Página do editor restrita aos arquivos da própria extensão; imagens da internet desligadas por
  padrão e nunca carregadas em áreas de trabalho não confiáveis; vídeos da internet nunca carregados.
- A página do editor se recarrega sozinha quando não consegue iniciar.
- Mais leve, sem mudar o que faz. As linguagens dos blocos de código saíram do script que toda
  página carrega (de 1,9 MB para 0,9 MB) para um arquivo pedido só quando o documento tem um bloco
  numa linguagem conhecida. A cada alteração o editor lê de novo só as linhas que ela alcançou, em
  vez de procurar outra vez as tabelas, os diagramas e as seções do documento inteiro, e leva as
  cores direto aos blocos que estão na tela. No fim de um documento de 20 mil linhas, uma letra
  digitada passou de cerca de 7 ms para cerca de 4,5 ms.
