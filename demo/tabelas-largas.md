# Tabelas largas

Se este documento abriu como texto, use o botão **Open in Visual Editor**
(**Abrir no Editor Visual**), na barra de título.

Uma tabela que não cabe na largura do texto não corta mais as palavras no meio para caber: as
colunas se estreitam enquanto há espaços onde quebrar a linha e, daí em diante, a tabela rola para o
lado dentro da própria moldura.

## Muitas colunas

| Identificador | Descrição do recurso | Responsável | Situação atual | Observações gerais | Prioridade | Categoria | Atualizado em | Endereço |
|---|---|---|---|---|---|---|---|---|
| REC-0001 | Sincronização incremental dos documentos compartilhados | Equipe de plataforma | Em andamento | Depende da disponibilidade do ambiente de homologação | Alta | Infraestrutura | 2026-11-20 | [painel](https://example.com/um/caminho/bem/comprido/para/o/painel/de/acompanhamento?filtro=todos&ordem=recentes) |
| REC-0002 | Internacionalização | Documentação | Concluído | Nenhuma | Média | Conteúdo | 2026-11-21 | https://example.com/outro/endereco/comprido/sem/espacos |
| REC-0003 | `configuracao.avancada.do.modulo.de.exportacao` | Pessoa responsável | Bloqueado | Supercalifragilisticexpialidoce | Baixa | Pesquisa | 2026-11-22 | nenhum |

O que deve acontecer: cada palavra aparece inteira, nenhuma cortada no meio, e a tabela é mais larga
que o texto. Datas e palavras com hífen podem quebrar no hífen.

1. Role a tabela para o lado: dois dedos no trackpad, ou `Shift` com a roda do mouse, com o
   ponteiro sobre ela.

O que deve acontecer: só a tabela rola; o resto do documento fica onde está.

2. Clique na célula **painel**, na última coluna.

O que deve acontecer: a célula mostra o que está escrito nela, `[painel](https://…)`, quebrado em
mais de uma linha, e nenhuma coluna muda de largura. `Esc` fecha a célula sem alterar nada.

3. Clique na célula **Equipe de plataforma**, digite um espaço e uma palavra bem comprida, como
   `extraordinariamentecomprida`, e clique num parágrafo fora da tabela.

O que deve acontecer: enquanto a célula está aberta, a palavra aparece quebrada dentro da coluna,
que mantém a largura. Ao sair da célula, a coluna se alarga para a palavra caber inteira. `Cmd+Z`
desfaz (`Ctrl+Z` fora do macOS).

4. Com uma célula aberta, ande pelas células com `Tab` até passar da borda do que está à vista.

O que deve acontecer: a tabela rola sozinha para mostrar a célula aberta.

## A mesma tabela escrita em HTML

<table>
<tr><th>Identificador</th><th>Descrição do recurso</th><th>Responsável</th><th>Situação atual</th><th>Observações gerais</th><th>Prioridade</th><th>Categoria</th><th>Atualizado em</th><th>Endereço</th></tr>
<tr><td>REC-0001</td><td>Sincronização incremental dos documentos compartilhados</td><td>Equipe de plataforma</td><td>Em andamento</td><td>Depende da disponibilidade do ambiente de homologação</td><td>Alta</td><td>Infraestrutura</td><td>2026-11-20</td><td><a href="https://example.com/painel">painel</a></td></tr>
<tr><td>REC-0002</td><td>Internacionalização</td><td>Documentação</td><td>Concluído</td><td>Nenhuma</td><td>Média</td><td>Conteúdo</td><td>2026-11-21</td><td>https://example.com/outro/endereco/comprido/sem/espacos</td></tr>
</table>

O que deve acontecer: o mesmo, palavras inteiras e rolagem para o lado. Uma tabela em HTML é editada
pelo código: um clique nela mostra o código, com o desenho embaixo.

## Uma tabela que cabe

| Etapa | O que fazer | O que deve acontecer | Observação |
|---|---|---|---|
| Primeira | Abra o documento no editor visual e role até a tabela | A tabela aparece desenhada, com as palavras inteiras em cada célula | Nenhuma palavra deve ser cortada no meio |
| Segunda | Diminua a largura da janela aos poucos | As colunas se estreitam enquanto houver espaço entre as palavras | Depois disso a tabela passa a rolar para o lado |

O que deve acontecer: a tabela cabe na largura do texto, com as linhas quebradas só nos espaços, e
não rola.

1. Estreite a janela do VS Code aos poucos.

O que deve acontecer: as colunas se estreitam, sempre com as palavras inteiras; quando não há mais
onde quebrar, a tabela passa a rolar para o lado.

## Dentro de uma lista

- Um item com uma tabela:

  | Identificador | Descrição do recurso | Responsável | Situação atual | Observações gerais | Prioridade | Categoria |
  |---|---|---|---|---|---|---|
  | REC-0001 | Sincronização incremental dos documentos compartilhados | Equipe de plataforma | Em andamento | Depende da disponibilidade do ambiente | Alta | Infraestrutura |

O que deve acontecer: a tabela rola para o lado dentro do item da lista.

## Uma tabela pequena

| a | b |
|---|---|
| 1 | 2 |

O que deve acontecer: nada mudou; a tabela tem a largura do que está escrito nela.
