# Alertas e notas de rodapé

Se este documento abriu como texto, use o botão **Open in Visual Editor** (**Abrir no Editor
Visual**), na barra de título. Os nomes dos comandos e os títulos aparecem em inglês e, entre
parênteses, como ficam com o VS Code em português.

Para acompanhar o que está escrito no arquivo, deixe o editor de texto ao lado: **Open in Text
Editor** (**Abrir no Editor de Texto**) e arraste a aba para o lado.

## Notas de rodapé

O prazo é de trinta dias[^prazo], contados da entrega[^1]. O prazo[^prazo] pode ser prorrogado uma
vez. Esta referência não tem nota[^nenhuma].

| Item | Preço |
|---|---:|
| Caneta[^1] | 2,00 |
| Papel[^papel] | 1,50 |

As notas estão no fim deste documento, bem abaixo deste ponto.

### O que conferir

1. No parágrafo acima aparecem os números 1, 2 e 1, pequenos e elevados. O número segue a ordem em
   que o texto se refere às notas: `[^prazo]` vem primeiro, então é a nota 1, e `[^1]` é a nota 2.
2. `[^nenhuma]` aparece como está escrito, porque não existe nota com esse rótulo.
3. Na tabela, `Caneta` tem o número 2 e `Papel` tem o número 3.
4. Pare o mouse sobre o primeiro número: aparece o começo da nota.

### Ir à nota e voltar

1. Com `Cmd+clique` (`Ctrl+clique` fora do macOS) no primeiro número 1, o editor rola até o fim do
   documento e a linha da nota fica destacada por um instante. O cursor não sai de onde estava.
2. Lá embaixo, cada nota começa com o seu número. A nota 2 está escrita antes da nota 1, porque no
   arquivo `[^1]:` vem antes de `[^prazo]:`. A última nota aparece com o rótulo `[^sobra]:`, sem
   número, porque o texto não se refere a ela.
3. Com `Cmd+clique` no número `1.`, à frente da nota, o editor volta ao parágrafo, no primeiro ponto
   que se refere a ela.
4. Com `Cmd+clique` no número de `Caneta`, na tabela, o editor vai à nota 2, e a célula não abre
   para edição.
5. A nota 3 só tem referência na tabela. Lá embaixo, com `Cmd+clique` no número `3.`, o editor volta
   à tabela e a célula `Papel` fica destacada por um instante.
6. Um clique simples no número não leva a lugar nenhum: põe o cursor ali, e a referência aparece como
   está escrita (`[^prazo]`). Clique em outro parágrafo e o número volta.

### Renumerar

1. Clique no começo do parágrafo, antes de `O prazo é`, e digite `Veja[^sobra] isto.` seguido de um
   espaço.

O que deve acontecer: a referência nova vira o número 1 e as outras passam a 2, 3 e 2. Na tabela,
`Caneta` passa a ter o número 3 e `Papel` o número 4.

2. Com `Cmd+clique` no número 1 novo, o editor vai à nota que antes não tinha número: agora ela
   começa com `1.`.
3. Desfaça com `Cmd+Z` até o parágrafo voltar a começar com `O prazo é`.

### Modo leitura

Clique no botão do livro, na barra de título. Agora um clique simples no número leva à nota, e um
clique simples no número da nota traz de volta. Clique no botão de novo para voltar a editar.

## Alertas

Cada bloco abaixo é uma citação cuja primeira linha é só a marca do alerta, como no GitHub. O editor
mostra um título no lugar da marca e pinta o título e a barra com a cor do tipo.

> [!NOTE]
> Informação que vale saber, mesmo numa leitura rápida.

> [!TIP]
> Um conselho para fazer melhor ou mais fácil.

> [!IMPORTANT]
> O que é preciso saber para dar certo.

> [!WARNING]
> Algo que pede atenção imediata, para evitar problemas.

> [!CAUTION]
> Riscos ou consequências de uma ação.

### O que conferir

1. Os títulos são **Note**, **Tip**, **Important**, **Warning** e **Caution** (**Nota**, **Dica**,
   **Importante**, **Aviso** e **Cuidado**), em azul, verde, roxo, amarelo e vermelho.
2. Clique no título **Note**. A marca `[!NOTE]` aparece como está escrita. Troque `NOTE` por `tip`,
   em minúsculas, e clique em outro parágrafo: o alerta vira uma dica, verde.
3. Desfaça com `Cmd+Z`.
4. Troque o tema pelo botão do círculo meio preenchido, na barra de título: as cores acompanham o
   tema.

### O que não é um alerta

Com outra palavra entre os colchetes, ou com mais texto na primeira linha, a citação continua sendo
uma citação comum:

> [!LEMBRETE]
> Esta citação não é um alerta.

> [!NOTE] Com texto na mesma linha, também não.

### Dentro de uma lista

- Um item de lista.

  > [!TIP]
  > Esta dica pertence ao item acima.

## As notas

[^1]: Dias corridos, e não dias úteis.

[^prazo]: Conforme a cláusula 4,
que trata dos prazos.

[^papel]: Folha A4, de 75 g.

[^sobra]: Uma nota a que o texto ainda não se refere.
