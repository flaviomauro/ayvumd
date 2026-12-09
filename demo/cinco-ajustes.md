# Cinco ajustes

Se este documento abriu como texto, use o botão **Open in Visual Editor**
(**Abrir no Editor Visual**), na barra de título.

Cinco pontos que eram limitações e foram tratados. Cada parte tem passos numerados e, depois
deles, o que deve acontecer.

<!-- toc -->

- [1. Notas de rodapé reunidas no fim](#1-notas-de-rodapé-reunidas-no-fim)
- [2. O sumário acompanha os títulos](#2-o-sumário-acompanha-os-títulos)
- [3. Inserir Fórmula com as fórmulas desligadas](#3-inserir-fórmula-com-as-fórmulas-desligadas)
- [4. Rolagem acompanhada na linha exata](#4-rolagem-acompanhada-na-linha-exata)
- [5. Um parágrafo com milhares de marcas de ênfase](#5-um-parágrafo-com-milhares-de-marcas-de-ênfase)
- [Texto para rolar](#texto-para-rolar)

<!-- /toc -->

## 1. Notas de rodapé reunidas no fim

Este parágrafo tem uma nota[^primeira], escrita no fim do documento, e outra[^segunda], escrita
logo abaixo dele.

[^segunda]: A segunda nota, escrita no meio do documento,
em duas linhas.

    Ela tem um segundo parágrafo, com *ênfase*, e uma lista:

    - um item da nota

[^solta]: Uma nota a que o texto não se refere.

1. Veja que, enquanto você edita, a segunda nota aparece logo acima, onde está escrita, com o
   número 2 na frente.
2. Passe para o modo leitura: botão **Switch to Reading Mode** (**Mudar para o Modo Leitura**), na
   barra do editor.

O que deve acontecer: a segunda nota some daqui. No fim do documento, abaixo de uma linha,
aparecem as notas 1 e 2, nessa ordem, a segunda com os dois parágrafos e a lista. A nota
`[^solta]`, a que nada se refere, continua aqui, como está escrita.

3. Ainda no modo leitura, clique no número 2 do primeiro parágrafo desta parte.

O que deve acontecer: o editor vai ao fim do documento e a nota 2 fica destacada por um instante.

4. Clique no `2.` que fica à frente da nota.

O que deve acontecer: o editor volta a esta parte, com a linha da referência destacada.

5. Volte a editar: botão **Switch to Editing Mode** (**Mudar para o Modo Edição**).

O que deve acontecer: cada nota está de novo onde foi escrita, e o fim do documento não tem mais
a lista de notas.

6. Na Paleta de Comandos, **Export to HTML…** (**Exportar para HTML…**), salve e abra a página.

O que deve acontecer: na página, as notas estão no fim, abaixo de uma linha, na ordem dos
números, e cada número leva à nota e de volta. O mesmo vale para **Copy as Formatted Text**
(**Copiar como Texto Formatado**) colado num e-mail ou num documento.

## 2. O sumário acompanha os títulos

1. No título desta parte, logo acima, acrescente uma palavra e pare de digitar.

O que deve acontecer: pouco menos de um segundo depois, a linha desta parte no sumário do alto do
documento muda sozinha, sem aviso.

2. `Cmd+Z` uma vez (`Ctrl+Z` fora do macOS), e depois outra.

O que deve acontecer: a primeira desfaz a mudança do sumário; as seguintes, o que você digitou no
título.
Depois de desfazer, o sumário não é escrito de novo sozinho.

3. Numa linha vazia abaixo deste item, escreva `### Um título novo`.

O que deve acontecer: o título novo entra no sumário, recuado sob o desta parte.

4. Nas configurações do VS Code, desligue `markdownVisual.updateTableOfContents` e mude um título.

O que deve acontecer: o sumário fica como está, até você executar **Insert or Update Table of
Contents** (**Inserir ou Atualizar Sumário**). Ligue a configuração de novo ao terminar.

## 3. Inserir Fórmula com as fórmulas desligadas

Uma fórmula para acompanhar: $a^2 + b^2 = c^2$.

1. Clique com o botão direito neste parágrafo e abra **Insert** (**Inserir**).

O que deve acontecer: **Insert Formula** (**Inserir Fórmula**) está na lista.

2. Nas configurações do VS Code, desligue `markdown.math.enabled`.

O que deve acontecer: a fórmula acima aparece como está escrita, com os cifrões.

3. Procure **Insert Formula** (**Inserir Fórmula**) no menu do botão direito, no menu `…` da barra
   do editor e na Paleta de Comandos, e digite `/` numa linha vazia.

O que deve acontecer: o comando não aparece em nenhum dos três, e a lista de `/` não oferece
**Formula** (**Fórmula**).

4. Ligue `markdown.math.enabled` de novo.

O que deve acontecer: a fórmula volta a ser desenhada e o comando volta aos menus.

## 4. Rolagem acompanhada na linha exata

1. Divida o editor (**Split Editor Right**) e, numa das metades, use **Open in Text Editor**
   (**Abrir no Editor de Texto**): o editor visual e o de texto ficam lado a lado.
2. Role o editor visual até um parágrafo numerado do texto que vem depois da parte 5.

O que deve acontecer: o editor de texto passa a começar na mesma linha em que o visual começa, e
não algumas linhas acima. Logo depois de rolar, ele pode dar um ou dois pequenos saltos até
chegar lá. Com os títulos fixos do VS Code ligados (`editor.stickyScroll.enabled`), eles são
desenhados por cima das primeiras linhas do editor de texto.

3. Role agora o editor de texto.

O que deve acontecer: o visual acompanha, e nenhum dos dois se ajusta em algumas linhas na troca
de lado.

4. Role o editor visual até o meio do parágrafo 80, o comprido, feito de `palavra1`, `palavra2`…

O que deve acontecer: o editor de texto começa no mesmo trecho do parágrafo, com erro de até uma
linha da tela.

5. Na metade do editor de texto, use **Open in Visual Editor** (**Abrir no Editor Visual**): ficam
   dois editores visuais lado a lado. Role um deles.

O que deve acontecer: o outro acompanha, e o que acabou de abrir começou onde o primeiro estava.

## 5. Um parágrafo com milhares de marcas de ênfase

Este ponto tem um documento só dele, porque um parágrafo assim faz o documento inteiro aparecer
como texto simples: [Vinte mil marcas de ênfase](vinte-mil-marcas.md).

## Texto para rolar

Parágrafo 1 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 2 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 3 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 4 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 5 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 6 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 7 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 8 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 9 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 10 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 11 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 12 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 13 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 14 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 15 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 16 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 17 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 18 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 19 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 20 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 21 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 22 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 23 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 24 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 25 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 26 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 27 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 28 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 29 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 30 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 31 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 32 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 33 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 34 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 35 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 36 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 37 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 38 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 39 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 40 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 41 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 42 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 43 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 44 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 45 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 46 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 47 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 48 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 49 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 50 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 51 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 52 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 53 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 54 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 55 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 56 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 57 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 58 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 59 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 60 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 61 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 62 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 63 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 64 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 65 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 66 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 67 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 68 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 69 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 70 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 71 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 72 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 73 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 74 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 75 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 76 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 77 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 78 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 79 do texto para rolar, com palavras o bastante para parecer uma frase.

palavra1 palavra2 palavra3 palavra4 palavra5 palavra6 palavra7 palavra8 palavra9 palavra10 palavra11 palavra12 palavra13 palavra14 palavra15 palavra16 palavra17 palavra18 palavra19 palavra20 palavra21 palavra22 palavra23 palavra24 palavra25 palavra26 palavra27 palavra28 palavra29 palavra30 palavra31 palavra32 palavra33 palavra34 palavra35 palavra36 palavra37 palavra38 palavra39 palavra40 palavra41 palavra42 palavra43 palavra44 palavra45 palavra46 palavra47 palavra48 palavra49 palavra50 palavra51 palavra52 palavra53 palavra54 palavra55 palavra56 palavra57 palavra58 palavra59 palavra60 palavra61 palavra62 palavra63 palavra64 palavra65 palavra66 palavra67 palavra68 palavra69 palavra70 palavra71 palavra72 palavra73 palavra74 palavra75 palavra76 palavra77 palavra78 palavra79 palavra80 palavra81 palavra82 palavra83 palavra84 palavra85 palavra86 palavra87 palavra88 palavra89 palavra90 palavra91 palavra92 palavra93 palavra94 palavra95 palavra96 palavra97 palavra98 palavra99 palavra100 palavra101 palavra102 palavra103 palavra104 palavra105 palavra106 palavra107 palavra108 palavra109 palavra110 palavra111 palavra112 palavra113 palavra114 palavra115 palavra116 palavra117 palavra118 palavra119 palavra120 palavra121 palavra122 palavra123 palavra124 palavra125 palavra126 palavra127 palavra128 palavra129 palavra130 palavra131 palavra132 palavra133 palavra134 palavra135 palavra136 palavra137 palavra138 palavra139 palavra140 palavra141 palavra142 palavra143 palavra144 palavra145 palavra146 palavra147 palavra148 palavra149 palavra150 palavra151 palavra152 palavra153 palavra154 palavra155 palavra156 palavra157 palavra158 palavra159 palavra160 palavra161 palavra162 palavra163 palavra164 palavra165 palavra166 palavra167 palavra168 palavra169 palavra170 palavra171 palavra172 palavra173 palavra174 palavra175 palavra176 palavra177 palavra178 palavra179 palavra180 palavra181 palavra182 palavra183 palavra184 palavra185 palavra186 palavra187 palavra188 palavra189 palavra190 palavra191 palavra192 palavra193 palavra194 palavra195 palavra196 palavra197 palavra198 palavra199 palavra200 palavra201 palavra202 palavra203 palavra204 palavra205 palavra206 palavra207 palavra208 palavra209 palavra210 palavra211 palavra212 palavra213 palavra214 palavra215 palavra216 palavra217 palavra218 palavra219 palavra220 palavra221 palavra222 palavra223 palavra224 palavra225 palavra226 palavra227 palavra228 palavra229 palavra230 palavra231 palavra232 palavra233 palavra234 palavra235 palavra236 palavra237 palavra238 palavra239 palavra240 palavra241 palavra242 palavra243 palavra244 palavra245 palavra246 palavra247 palavra248 palavra249 palavra250 palavra251 palavra252 palavra253 palavra254 palavra255 palavra256 palavra257 palavra258 palavra259 palavra260

Parágrafo 81 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 82 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 83 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 84 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 85 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 86 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 87 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 88 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 89 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 90 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 91 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 92 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 93 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 94 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 95 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 96 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 97 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 98 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 99 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 100 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 101 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 102 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 103 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 104 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 105 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 106 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 107 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 108 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 109 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 110 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 111 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 112 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 113 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 114 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 115 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 116 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 117 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 118 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 119 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 120 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 121 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 122 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 123 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 124 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 125 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 126 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 127 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 128 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 129 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 130 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 131 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 132 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 133 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 134 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 135 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 136 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 137 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 138 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 139 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 140 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 141 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 142 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 143 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 144 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 145 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 146 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 147 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 148 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 149 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 150 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 151 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 152 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 153 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 154 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 155 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 156 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 157 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 158 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 159 do texto para rolar, com palavras o bastante para parecer uma frase.

Parágrafo 160 do texto para rolar, com palavras o bastante para parecer uma frase.

[^primeira]: A primeira nota, escrita no fim do documento.
