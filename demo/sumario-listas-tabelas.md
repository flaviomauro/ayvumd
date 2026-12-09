# Sumário, blocos em listas e tabelas

O que entrou nesta versão, em três partes. Se este documento abriu como texto, use o botão **Open in
Visual Editor** (**Abrir no Editor Visual**), na barra de título. Os textos do editor aparecem em
inglês e, entre parênteses, como ficam com o VS Code em português.

Para acompanhar o que está escrito no arquivo, deixe o editor de texto ao lado: **Open in Text
Editor** (**Abrir no Editor de Texto**) e arraste a aba para o lado.

O sumário deste documento vai entrar abaixo desta linha.

## Sumário

O comando **Insert or Update Table of Contents** (**Inserir ou Atualizar Sumário**) está na Paleta
de Comandos (`Cmd+Shift+P`, em **Markdown Visual**) e no menu `…` da barra do editor.

1. Clique na linha «O sumário deste documento vai entrar abaixo desta linha», lá em cima, e execute
   o comando.

O que deve acontecer: abaixo dela aparecem as marcas `<!-- toc -->` e `<!-- /toc -->` e, entre as
duas, a lista dos títulos que vêm depois, cada um como link. «Numa lista» e os outros títulos
menores ficam recuados sob o título da sua parte. O título do documento não entra.

2. `Cmd+clique` num item da lista (`Ctrl+clique` fora do macOS) leva à seção.
3. Execute o comando de novo, com o cursor em qualquer lugar.

O que deve acontecer: nada muda, e um aviso no alto do editor diz que o sumário já está atualizado
(«The table of contents is already up to date.»).

4. No fim deste documento, troque o título «Uma seção para renomear» por outro. O sumário continua
   com o nome antigo: ele não muda sozinho. Execute o comando.

O que deve acontecer: o item muda, e o aviso diz que o sumário foi atualizado. `Cmd+Z` traz a lista
anterior de volta de uma vez.

5. Numa linha vazia antes do último título, digite `/` e depois `toc` (ou `sum`, com o VS Code em
   português). Escolha **Table of contents** (**Sumário**) com `Enter`.

O que deve acontecer: um segundo sumário é escrito ali, só com os títulos que vêm depois daquele
ponto. `Cmd+Z` o desfaz.

## Blocos dentro de listas e citações

### Numa lista

1. Uma tabela num item de lista:

   | Ambiente | Porta |
   | --- | ---: |
   | teste | 8080 |
   | produção | 443 |

2. Um diagrama num item de lista:

   ```mermaid
   graph LR
     Pedido --> Pagamento --> Entrega
   ```

3. Uma seção que abre e fecha num item de lista:

   <details>
   <summary>Detalhes do passo</summary>

   Aqui dentro vale **Markdown**.

   </details>

- Um item
  - Um item aninhado, com uma tabela dois níveis para dentro:

    | A | B |
    |---|---|
    | 1 | 2 |

### Numa citação e num alerta

> Uma citação com uma tabela:
>
> | Plano | Limite |
> | --- | ---: |
> | Básico | 10 |
> | Completo | 100 |

> [!NOTE]
> Um alerta com um diagrama:
>
> ```plantuml
> @startuml
> Alice -> Bob: olá
> @enduml
> ```

> [!TIP]
> - Um item de lista dentro de um alerta, com uma tabela:
>
>   | Tecla | Efeito |
>   | --- | --- |
>   | `Tab` | Próxima célula |

- | Na linha | do marcador |
  |----------|-------------|
  | fica     | como texto  |

### O que conferir nos blocos

1. As tabelas e os diagramas aparecem desenhados, alinhados com o texto do item em que estão. Na
   citação e nos alertas, a barra da esquerda continua ao lado do desenho, na cor do alerta.
2. Clique na célula `8080`, troque por `8081` e pressione `Tab` até passar da última célula.

O que deve acontecer: no arquivo, só o número muda, e a linha nova que o `Tab` cria começa com os
mesmos três espaços das outras.

3. Na tabela da citação, clique numa célula, abra o menu `⋯` e escolha **Insert row below**
   (**Inserir linha abaixo**) e depois **Insert column to the right** (**Inserir coluna à direita**).

O que deve acontecer: a linha e as células novas ficam em linhas que começam com `>`, como as
outras da citação.

4. Clique no diagrama do item 2.

O que deve acontecer: o código aparece, com o cursor na primeira linha dele, depois do recuo, e o
desenho continua logo abaixo, dentro do item. Clique em outro parágrafo e o código some.

5. Clique no triângulo de «Detalhes do passo»: a seção abre e mostra o texto, sem mudar o arquivo.
6. A última tabela, que começa na própria linha do marcador `-`, aparece como texto. É uma limitação
   conhecida: o bloco precisa começar numa linha própria.

## Tabelas: mover e ordenar

| Produto | Qtd | Preço | Chegou em  |
|:--------|----:|------:|:----------:|
| Caneta  |  10 |  1,50 | 2024-03-01 |
| Tinta   |   2 | 12,00 | 2023-12-31 |
| Bloco   |   7 |  4,25 | 2024-01-15 |
| Régua   |     |  3,00 |            |

1. Clique numa célula da coluna «Qtd», abra o menu `⋯` e escolha **Sort rows by this column,
   ascending** (**Ordenar linhas por esta coluna, em ordem crescente**).

O que deve acontecer: as linhas ficam na ordem 2, 7, 10, e a linha sem quantidade vai para o fim. A
célula em que você estava continua aberta, na linha que mudou de lugar. No arquivo, cada linha
continua escrita como estava.

2. Escolha **descending** (**decrescente**): 10, 7, 2, e a linha sem quantidade continua no fim.
3. Ordene por «Preço»: 1,50, 3,00, 4,25 e 12,00. Os números valem pelo valor, com a vírgula nos
   decimais.
4. Ordene por «Produto», que fica em ordem alfabética, e por «Chegou em», que fica em ordem de data.
5. Clique numa célula da segunda linha e pressione `Alt+↑` (`⌥↑` no macOS).

O que deve acontecer: a linha sobe um lugar e a célula continua aberta. `Alt+↓` desce. Na primeira
linha, `Alt+↑` não faz nada: o cabeçalho não muda de lugar. O menu tem as mesmas ações, **Move row
up** (**Mover linha para cima**) e **Move row down** (**Mover linha para baixo**).

6. Clique numa célula de «Qtd» e escolha no menu **Move column to the left** (**Mover coluna para a
   esquerda**).

O que deve acontecer: «Qtd» passa a ser a primeira coluna em todas as linhas e continua alinhada à
direita. No arquivo, as colunas continuam alinhadas.

7. Saia da célula com `Esc` e pressione `Cmd+Z`: cada coisa feita se desfaz com um passo.

## Uma seção para renomear

Este título existe para o passo 4 do sumário.
