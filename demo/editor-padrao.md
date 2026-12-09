# Editor padrão e troca de editor

Cada seção diz o que fazer e o que deve acontecer. Os nomes dos comandos
aparecem em inglês e, entre parênteses, como ficam com o VS Code em português.

Esta pasta não escolhe mais o editor dos arquivos Markdown. Quem decide agora é a sua configuração de
usuário, e é ela que os comandos abaixo mudam.

Comece com este documento no editor visual. Se ele abriu como texto, use o botão **Open in Visual
Editor** (**Abrir no Editor Visual**), na barra de título.

## Trocar de editor sem perder o lugar

1. Role este documento até a seção "Texto para rolar" e selecione algumas palavras no meio de um
   parágrafo, arrastando da direita para a esquerda.
2. Clique no botão **Open in Text Editor** (**Abrir no Editor de Texto**), na barra de título.

O que deve acontecer: o editor de texto abre com as mesmas palavras selecionadas, o cursor na mesma
ponta da seleção, e com o mesmo trecho à vista. Acima da linha que estava no alto aparecem algumas
linhas a mais: é o espaço que o VS Code reserva para os cabeçalhos fixos.

3. Sem rolar, clique em **Open in Visual Editor** (**Abrir no Editor Visual**).

O editor visual volta ao ponto em que estava. Repita a ida e a volta algumas vezes: nenhum dos dois
sai do lugar.

4. No editor de texto, role para outro ponto, ponha o cursor numa linha e volte ao editor visual. Ele
   abre nesse ponto, com o cursor nessa linha.

## Tornar o editor visual o padrão

1. No Explorador, clique em `diagramas.md`. Ele abre no editor de texto, que é o padrão do VS Code:
   instalada, a extensão só se oferece.
2. Volte a este documento. No menu `…` da barra de título, escolha **Open Markdown Files in the
   Visual Editor by Default** (**Abrir Arquivos Markdown no Editor Visual por Padrão**). O mesmo
   comando está na Paleta de Comandos, em **Markdown Visual**.
3. Feche `diagramas.md` e clique nele de novo no Explorador: agora abre no editor visual.

O comando escreveu isto nas suas configurações de usuário (**Preferences: Open User Settings
(JSON)**), e nada mais:

```json
"workbench.editorAssociations": {
  "*.md": "markdownVisual.editor",
  "*.markdown": "markdownVisual.editor",
  "*.mdown": "markdownVisual.editor",
  "*.mkd": "markdownVisual.editor",
  "*.mkdn": "markdownVisual.editor",
  "*.mdwn": "markdownVisual.editor"
}
```

Essa configuração é a do seu usuário: vale para todas as suas janelas do VS Code, não só para esta.
Numa janela em que a extensão não está carregada, o VS Code não encontra esse editor e abre o arquivo
no editor de texto, como antes.

## Voltar ao editor de texto

1. No menu `…`, a entrada agora é **Open Markdown Files in the Text Editor by Default** (**Abrir
   Arquivos Markdown no Editor de Texto por Padrão**). Escolha-a.
2. Feche `diagramas.md` e clique nele no Explorador: abre no editor de texto.

As seis linhas saíram das suas configurações. O que havia lá para outros tipos de arquivo ficou como
estava.

## O que continua em texto

Com o editor visual como padrão, selecione dois arquivos `.md` no Explorador (`Cmd+clique` no
segundo), clique com o botão direito e escolha **Compare Selected** (**Comparar Selecionados**). A
comparação abre como texto, lado a lado.

## Quando a pasta decide

Uma pasta pode ter a própria escolha, e ela vem antes da sua. Para ver: crie nesta pasta o arquivo
`.vscode/settings.json` com o conteúdo abaixo e execute o primeiro comando.

```json
{
  "workbench.editorAssociations": {
    "*.md": "default"
  }
}
```

O que deve acontecer: aparece um aviso de que esta área de trabalho tem a própria configuração, e os
arquivos desta pasta continuam abrindo no editor de texto. O arquivo da pasta não é alterado. Apague
o conteúdo dele para voltar ao normal.

## Texto para rolar

Parágrafo 1. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 2. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 3. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 4. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 5. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 6. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 7. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 8. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 9. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 10. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 11. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 12. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 13. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 14. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 15. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 16. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 17. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 18. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 19. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 20. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 21. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 22. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 23. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 24. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 25. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 26. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 27. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 28. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 29. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 30. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 31. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 32. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 33. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 34. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 35. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 36. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 37. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 38. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 39. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 40. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 41. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 42. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 43. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 44. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 45. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 46. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 47. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 48. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 49. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 50. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 51. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 52. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 53. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 54. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 55. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 56. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 57. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 58. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 59. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 60. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 61. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 62. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 63. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 64. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 65. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 66. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 67. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 68. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 69. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.

Parágrafo 70. Um trecho de texto corrido, comprido o bastante para ocupar a linha e dar ao documento o que rolar.
