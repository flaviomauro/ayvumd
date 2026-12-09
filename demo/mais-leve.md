# Mais leve

Se este documento abriu como texto, use o botão **Open in Visual Editor**
(**Abrir no Editor Visual**), na barra de título.

O editor ficou mais leve, e nada do que ele faz deveria ter mudado. Este roteiro passa pelos
pontos em que a mudança mexeu: as cores do código, e o que o editor encontra no documento
(tabelas, diagramas, seções) enquanto se digita ao redor. Cada parte tem passos numerados e,
depois deles, o que deve acontecer.

## 1. As cores do código chegam logo depois do texto

As linguagens dos blocos de código agora ficam num arquivo à parte, que a página só pede quando o
documento tem um bloco numa linguagem conhecida.

1. Feche esta aba e abra o documento de novo.
2. Olhe os blocos abaixo.

O que deve acontecer: o texto aparece e, um instante depois, as palavras ganham cor nos quatro
primeiros blocos. O quinto, de uma linguagem que não existe, fica sem cor.

```js
const resposta = 42; // a resposta
function perguntar(pergunta) {
  return `${pergunta}?`;
}
```

```python
def perguntar(pergunta):
    return pergunta + "?"  # perguntado
```

```rust
fn main() {
    let resposta: u32 = 42;
    println!("{}", resposta);
}
```

```sql
SELECT nome, total FROM pedidos WHERE total > 100 ORDER BY total DESC;
```

```linguagemquenaoexiste
isto fica sem cor
```

## 2. As cores também vão para a página exportada

1. Rode **Markdown Visual: Exportar para HTML…** e escolha onde salvar.
2. Abra a página salva num navegador.

O que deve acontecer: os quatro blocos de código acima têm cor na página, como no editor.

## 3. Um bloco aberto acima muda o que vem abaixo, e devolve

O editor agora lê de novo só as linhas que uma alteração alcança. Aqui a alteração alcança o
documento inteiro.

1. Clique no fim da linha `Linha de teste.`, abaixo, tecle `Enter` duas vezes e digite três crases.
2. Olhe a tabela, o diagrama e a seção que vêm depois.
3. Apague as três crases.

O que deve acontecer: com as crases, o que vem abaixo vira texto de código até as próximas crases
do documento, e o resto muda de forma com elas (a tabela deixa de ser tabela). Sem as crases,
tudo volta a ser como era: a tabela desenhada, o diagrama, a seção que abre e fecha.

Linha de teste.

| Item | Quantidade |
|------|-----------:|
| Um   |          1 |
| Dois |          2 |

```mermaid
graph LR
    A[Antes] --> B[Depois]
```

<details>
<summary>Uma seção que abre e fecha</summary>

Texto dentro da seção.

Mais um parágrafo dentro dela.

</details>

## 4. Digitar ao redor não mexe no que está desenhado

1. Clique no fim deste parágrafo e digite algumas palavras.
2. Abra a seção acima pelo triângulo, clique em `Texto dentro da seção.` e digite ali também.
3. Clique numa célula da tabela e mude o valor.

O que deve acontecer: a tabela, o diagrama e a seção continuam desenhados enquanto você digita
fora deles; dentro da seção, ela continua aberta; a célula muda só a célula.

## 5. Um documento longo

Abra um documento longo seu (milhares de linhas), vá para o fim e digite.

O que deve acontecer: as letras aparecem sem atraso, como no começo do documento. Tabelas e
diagramas perto do fim continuam desenhados.
