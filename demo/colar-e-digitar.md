# Colar, títulos, avisos e digitação

O que entrou nesta versão. Cada seção diz o que fazer e o que deve acontecer.

## Colar uma imagem

1. Copie uma captura de tela: `Cmd+Ctrl+Shift+4` e selecione uma área. A imagem vai para a área de
   transferência, não para um arquivo.
2. Clique na linha abaixo e cole com `Cmd+V`.

Cole a captura aqui.

O que deve acontecer: aparece a imagem, o texto fica `![image](image.png)` e o arquivo `image.png`
surge nesta pasta, no Explorador. Cole de novo: o segundo arquivo se chama `image-1.png`.

Desfazer (`Cmd+Z`) tira a imagem do texto, mas o arquivo continua na pasta.

## Colar um arquivo copiado no Finder

No Finder, selecione uma imagem ou um vídeo `.mp4`, copie com `Cmd+C` e cole abaixo. O arquivo é
copiado para esta pasta com o nome que tinha. Um vídeo entra como reprodutor, numa linha própria.

Cole o arquivo aqui.

## Colar um endereço

1. Copie um endereço da barra do navegador.
2. Selecione as palavras **a documentação** na linha abaixo e cole: elas viram um link.
3. Cole o mesmo endereço no fim da linha, sem selecionar nada: entra o endereço, como texto.

Veja a documentação antes de começar.

## Colar texto formatado

Copie um trecho de uma página da web que tenha negrito, links, uma lista ou uma tabela, ou algumas
células de uma planilha, e cole abaixo. Deve entrar como Markdown, e uma tabela deve aparecer
desenhada.

Cole o trecho aqui.

Para colar só o texto, sem a formatação: menu `…` da barra de título do editor, **Paste as Plain
Text** (**Colar como Texto Simples**, se o VS Code estiver em português).

Dentro de um bloco de código, o que é colado sempre entra como texto:

```text
cole aqui dentro
```

## Ir para um título

Pressione `Cmd+Shift+O`. A lista mostra os títulos deste documento, com o número da linha, e o
subtítulo abaixo aparece recuado. Escolha um: ele vai para o alto do editor.

### Um subtítulo, para ver o recuo

O mesmo comando está no menu `…`: **Go to Heading…** (**Ir para Título…**).

## Pares e cursores

1. Clique no fim da linha "Feche aqui" e digite `(`: o parêntese se fecha. Digite `texto)`: o
   fechamento que você digita passa por cima do que já estava lá.
2. Selecione a palavra "destaque" e digite `*` duas vezes: ela fica em negrito.
3. Segure `Option` e clique no começo de duas das três frutas: são dois cursores. Digite `- ` e as
   duas viram itens de lista.
4. Selecione a primeira palavra "igual" e pressione `Cmd+D` duas vezes: as três ficam selecionadas.
   Digite outra palavra e as três mudam.

Feche aqui

Uma palavra em destaque no meio da frase.

maçã

banana

laranja

igual igual igual

## Avisos de outras extensões

Se o seu VS Code tem um corretor ortográfico que analisa arquivos Markdown, as palavras erradas da
frase em inglês abaixo aparecem sublinhadas. Parar o mouse sobre uma delas mostra a mensagem. Com o
cursor nela, `Cmd+.` lista as correções que o corretor oferece.

This sentense has a mispeled word and anuther one.

Sem uma extensão dessas, nada é sublinhado: o editor só mostra o que as outras extensões apontam.
