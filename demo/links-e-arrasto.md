# Links e arrastar e soltar

## Links entre documentos

- Para uma seção de outro documento: [requisitos da instalação](guia/instalacao.md#requisitos).
- Para o fim de um documento comprido: [problemas comuns](guia/instalacao.md#problemas-comuns).
- Para uma seção deste documento: [o vídeo](#vídeo).
- Por referência: [o guia][guia] e [guia][].
- Para uma linha de um arquivo de texto: [linha 3 das notas](notas.txt#L3).
- Para uma seção que não existe: [seção inexistente](guia/instalacao.md#nao-existe). O documento abre e
  um aviso diz qual seção não foi encontrada.

[guia]: guia/instalacao.md

Para criar um link, use o comando de inserir link para documento (menu `…` da barra de título): ele
lista os documentos e depois as seções. Experimente na linha abaixo, com e sem texto selecionado:

Escreva o link aqui.

## Arrastar e soltar

Solte no ponto do texto em que o resultado deve entrar. **Do Explorador do VS Code, segure `Shift` ao
soltar**; sem `Shift`, o VS Code abre o arquivo.

1. Arraste `midia/icone.png` do Explorador para a linha abaixo: entra uma imagem.
2. Arraste `midia/clipe.mp4`: entra um reprodutor de vídeo, numa linha própria.
3. Arraste `guia/instalacao.md`: entra um link com o título do documento.
4. Arraste um link de uma página do navegador: entra um link com o texto que a página mostrava.
5. Arraste um arquivo do Finder: nada entra, e um aviso explica por quê.

Solte aqui.

## Vídeo

Um elemento de vídeo numa linha própria aparece como reprodutor:

<video src="midia/clipe.mp4" controls title="Clipe de teste"></video>

## Imagem

![Ícone da extensão](midia/icone.png)
