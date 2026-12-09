---
title: Estrutura, cores do código e PDF
lang: pt-BR
---

# Estrutura, cores do código e PDF

Se este documento abriu como texto, use o botão **Open in Visual Editor**
(**Abrir no Editor Visual**), na barra de título. Os textos do editor aparecem em inglês e, entre
parênteses, como ficam com o VS Code em português.

Este roteiro cobre três coisas: a visão com a estrutura do documento na barra lateral, as cores do
código na página exportada e a exportação direta para PDF. O documento é comprido de propósito, para
a visão ter o que mostrar e o PDF ter mais de uma folha.

## A estrutura na barra lateral

### Abrir a visão

1. No menu `…` da barra de título, escolha **Show Document Structure** (**Mostrar Estrutura do
   Documento**). O mesmo comando está no menu do botão direito e na Paleta de Comandos.

O que deve acontecer: o Explorador abre, com a visão **Document Structure** (**Estrutura do
Documento**) à vista. Ela lista os títulos deste documento em árvore: **Estrutura, cores do código
e PDF** no topo e, dentro dele, **A estrutura na barra lateral**, **Cores do código na página
exportada**, **Exportar para PDF** e as outras seções, cada uma com as suas partes.

2. Pare o mouse sobre um título da visão.

O que deve acontecer: aparece a linha do título (`linha 16`, no caso de **A estrutura na barra
lateral**).

### Ir a um título

1. Na visão, clique em **O que conferir no PDF**.

O que deve acontecer: o editor vai até esse título, que fica no alto, com o cursor no fim dele. O
foco continua na visão: as setas do teclado andam pelos títulos e `Enter` leva ao título
selecionado.

2. Clique no triângulo de **Exportar para PDF**, na visão.

O que deve acontecer: as partes dessa seção somem da árvore; outro clique as traz de volta. O botão
do cabeçalho da visão recolhe todos os níveis de uma vez.

### A visão acompanha o editor

1. Clique no editor e role o documento devagar, até o fim.

O que deve acontecer: na visão, a seleção acompanha a seção que está no alto do editor.

2. No fim do documento, numa linha vazia, digite `## Título novo` e pare de digitar.

O que deve acontecer: em menos de um segundo, **Título novo** aparece na árvore. `Cmd+Z` desfaz
(`Ctrl+Z` fora do macOS), e o título some da árvore.

### Sem editor visual na frente

1. Abra um arquivo qualquer no editor de texto, em outra aba.

O que deve acontecer: a visão diz que mostra a estrutura de um documento enquanto o editor visual
dele está na frente, e não lista nada. Volte para a aba deste documento, e a árvore volta.

2. Feche todas as abas de editor visual.

O que deve acontecer: a visão sai do Explorador. Ela volta quando um editor visual é aberto.

## Cores do código na página exportada

Os blocos abaixo servem para conferir as cores. No editor eles já aparecem coloridos; o que entrou
agora é a página exportada levar as cores também.

```ts
// Um comentário
interface Pessoa<T> {
  readonly nome: string;
  idade?: number;
}

export async function saudar(pessoa: Pessoa<unknown>): Promise<string> {
  const texto = `Olá, ${pessoa.nome}!`;
  return pessoa.idade === undefined ? texto : texto + " " + String(pessoa.idade * 2);
}
```

```python
@dataclass
class Ponto:
    x: float = 0.0

    def norma(self) -> float:
        """A distância até a origem."""
        return (self.x ** 2) ** 0.5 if self.x is not None else 0  # comentário
```

```html
<!DOCTYPE html>
<a href="pagina.html" class="botao">texto &amp; mais</a>
<script>let x = 1 < 2;</script>
```

```json
{ "nome": "valor", "lista": [1, 2.5, true, null] }
```

```sh
#!/bin/sh
for f in *.md; do echo "$f" | wc -l; done  # conta as linhas
```

Um bloco sem linguagem fica sem cores:

```
sem linguagem: const a = 1;
```

E uma linha de código bem comprida, para ver a quebra no papel:

```js
const comprida = "uma linha que não cabe na largura da folha: " + "x".repeat(200) + " e continua, e continua, e continua, e continua, e continua, até passar da margem";
```

### O que conferir na página

1. No menu `…` da barra de título, escolha **Export to HTML…** (**Exportar para HTML…**), salve e,
   no aviso que aparece, clique em **Open in Browser** (**Abrir no Navegador**).

O que deve acontecer: na página, as palavras-chave (`interface`, `export`, `def`, `for`) aparecem
numa cor, os textos entre aspas em outra, os números e as propriedades em outra, os comentários em
cinza e itálico, os nomes de tipos (`Pessoa`, `string`), os de funções (`saudar`, `norma`) e as
marcas do HTML (`a`, `script`), cada grupo com a sua. O bloco sem linguagem aparece sem cores.

2. Troque o tema do sistema entre claro e escuro (no macOS, em Ajustes do Sistema → Aparência).

O que deve acontecer: a página troca de fundo e as cores do código mudam junto, sempre legíveis
sobre o fundo do bloco.

## Exportar para PDF

O PDF é gerado por um navegador que já está no computador: Chrome, Edge, Chromium ou Brave, o
primeiro que for encontrado. Ele roda sem abrir janela, só durante a exportação, com um perfil
próprio e vazio numa pasta temporária, que é apagada no fim. Nada é instalado.

### Gerar o PDF

1. No menu `…` da barra de título, escolha **Export to PDF…** (**Exportar para PDF…**).

O que deve acontecer: a caixa de salvar abre, já com o nome `estrutura-cores-pdf.pdf`, ao lado
deste documento.

2. Salve.

O que deve acontecer: um aviso **Exporting to PDF…** (**Exportando para PDF…**) aparece por um ou
dois segundos, no canto de baixo, com um botão de cancelar. Nenhuma janela de navegador abre, e
nenhum ícone novo aparece no Dock. Depois vem o aviso **Exported to estrutura-cores-pdf.pdf**
(**Exportado para…**), com o botão **Open** (**Abrir**).

3. Clique em **Open** (**Abrir**).

O que deve acontecer: o PDF abre no programa que o seu sistema usa para PDFs.

### O que conferir no PDF

1. A aparência é a do tema claro, mesmo com o VS Code e o sistema no escuro: fundo branco, links em
   azul, os blocos de código com fundo cinza-claro e com as cores da linguagem.
2. As folhas são A4, com margens, e o rodapé de cada uma traz o número dela e o total (como
   `1 / 6`).
3. A linha de código comprida, da seção anterior, aparece quebrada em várias linhas, sem cortar
   nada.
4. O título do PDF, na barra do programa que o abriu, é **Estrutura, cores do código e PDF**: vem
   do `title` do front matter, que não aparece nas folhas.
5. Esta lista de links:

   - [um link da web](https://example.com) continua clicável;
   - [um link para uma seção deste documento](#a-estrutura-na-barra-lateral) leva à folha dela;
   - [um link para outro arquivo do projeto](guia/instalacao.md) aparece só como texto, porque o PDF
     não fica ao lado dos arquivos do projeto.

6. A imagem do projeto abaixo está dentro do PDF. A imagem da web, depois dela, aparece só pelo
   texto alternativo (**Imagem da web**), a menos que `markdownVisual.allowRemoteImages` esteja
   ligada.

   ![Faixa de exemplo](midia/faixa.png)

   ![Imagem da web](https://example.com/imagem.png)

7. A seção abaixo, que no editor abre e fecha, aparece aberta no PDF, com o texto de dentro:

<details>
<summary>Uma seção fechada</summary>

O texto de dentro da seção aparece no PDF.

</details>

8. O alerta, a tabela e a tarefa aparecem como na página exportada:

> [!TIP]
> Uma dica, com a barra e o título na cor do tipo.

| Coluna | Número |
|--------|-------:|
| a      |      1 |
| b      |      2 |

- [x] uma tarefa feita
- [ ] uma tarefa por fazer

### Papel Carta

1. Abra as configurações do VS Code (`Cmd+,`; `Ctrl+,` fora do macOS), procure por `pdfPaperSize` e
   escolha `Letter`.
2. Exporte para PDF de novo, com outro nome.

O que deve acontecer: as folhas saem no tamanho Carta, mais largas e mais curtas que as A4. Volte a
configuração para `A4` depois, se quiser.

### No modo leitura

1. Clique no botão do livro, na barra de título, para entrar no modo leitura.
2. Exporte para PDF pelo menu `…`.

O que deve acontecer: o PDF sai igual. Clique no botão do lápis para voltar a editar.

### Cancelar

1. Exporte para PDF e, na caixa de salvar, clique em **Cancelar**.

O que deve acontecer: nada é gerado e nenhum aviso aparece.

### Se o navegador não for encontrado

Este passo é opcional, porque muda uma configuração sua.

1. Nas configurações de usuário, em `markdownVisual.pdfBrowserPath`, escreva um caminho que não
   existe, como `/nao/existe`.
2. Exporte para PDF.

O que deve acontecer: um aviso diz que o navegador indicado nas configurações não foi encontrado,
com o botão **Open Settings** (**Abrir Configurações**). Nenhuma caixa de salvar abre.

3. Apague o valor da configuração.

Num computador sem nenhum dos quatro navegadores, o aviso é outro: diz que é preciso ter um deles e
oferece **Export to HTML** (**Exportar para HTML**), para imprimir a página em PDF por qualquer
navegador.

## Mais texto, para o PDF ter várias folhas

### Primeira parte

Um parágrafo de enchimento. O conteúdo não importa: ele existe para o documento passar de uma folha
e para a visão da estrutura ter seções distantes umas das outras.

Outro parágrafo de enchimento, com **negrito**, *itálico*, `código` e um [link](https://example.com).

Mais um parágrafo. E outro logo depois, para ocupar espaço na folha.

Um parágrafo a mais, só para aumentar o documento.

### Segunda parte

Um parágrafo de enchimento na segunda parte.

1. Um item numerado.
2. Outro item numerado.
3. Um terceiro, com uma lista dentro:
   - um subitem;
   - outro subitem.

Outro parágrafo de enchimento, para a seção não ficar curta demais.

### Terceira parte

O último parágrafo de enchimento. Daqui para baixo não há mais nada a conferir.
