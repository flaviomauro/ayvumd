# Diagramas

Um bloco de código marcado como `mermaid` ou `plantuml` é desenhado no lugar. Clique no desenho para
editar o código: o diagrama é refeito logo abaixo enquanto você digita.

## Mermaid

```mermaid
flowchart LR
  A[Escrever] --> B{Tem diagrama?}
  B -- sim --> C[Desenhar no lugar]
  B -- não --> D[Seguir escrevendo]
  C --> D
```

```mermaid
sequenceDiagram
  participant L as Leitor
  participant E as Editor
  L->>E: abre o documento
  E-->>L: mostra o texto formatado
```

## PlantUML

```plantuml
@startuml
actor Leitor
participant Editor
Leitor -> Editor: abre o documento
Editor --> Leitor: mostra o diagrama
@enduml
```

```plantuml
@startmindmap
* Editor visual
** Texto
*** Tabelas
*** Listas
** Diagramas
*** Mermaid
*** PlantUML
** Links
@endmindmap
```

## Um erro de propósito

A terceira linha do bloco abaixo não é PlantUML. No lugar do desenho aparece a mensagem do motor, com
o número da linha. Corrija a linha e o diagrama aparece.

```plantuml
@startuml
Alice -> Bob: olá
isto está errado
@enduml
```

## Um diagrama novo

O botão de diagrama, na barra de título do editor, oferece modelos prontos das duas linguagens.
Experimente no fim deste documento.
