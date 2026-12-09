// Starting points offered by "Insert Diagram…". No dependency on the VS Code API.

/** The word written after the opening fence of the block; it selects the engine that draws it. */
export type DiagramLanguage = 'mermaid' | 'plantuml';

export interface DiagramTemplate {
  id: string;
  language: DiagramLanguage;
  code: string;
}

/** How each language is called. Product names: the same in every language of the interface. */
export const DIAGRAM_LANGUAGE_NAMES: Readonly<Record<DiagramLanguage, string>> = {
  mermaid: 'Mermaid',
  plantuml: 'PlantUML',
};

export const DIAGRAM_TEMPLATES: readonly DiagramTemplate[] = [
  {
    id: 'flowchart',
    language: 'mermaid',
    code: 'flowchart TD\n    A[Start] --> B{Decision}\n    B -->|Yes| C[Result 1]\n    B -->|No| D[Result 2]',
  },
  {
    id: 'sequence',
    language: 'mermaid',
    code: 'sequenceDiagram\n    participant A as Client\n    participant B as Server\n    A->>B: Request\n    B-->>A: Response',
  },
  {
    id: 'class',
    language: 'mermaid',
    code: 'classDiagram\n    class Animal {\n        +String name\n        +makeSound()\n    }\n    class Dog\n    Animal <|-- Dog',
  },
  {
    id: 'state',
    language: 'mermaid',
    code: 'stateDiagram-v2\n    [*] --> Idle\n    Idle --> Running: start\n    Running --> Idle: stop\n    Running --> [*]',
  },
  {
    id: 'er',
    language: 'mermaid',
    code: 'erDiagram\n    CUSTOMER ||--o{ ORDER : places\n    ORDER ||--|{ ITEM : contains',
  },
  {
    id: 'xychart',
    language: 'mermaid',
    code: 'xychart-beta\n    title "Sales"\n    x-axis [Jan, Feb, Mar, Apr]\n    y-axis "Value" 0 --> 100\n    bar [30, 55, 70, 90]\n    line [30, 55, 70, 90]',
  },
  {
    id: 'gantt',
    language: 'mermaid',
    code: 'gantt\n    title Plan\n    dateFormat YYYY-MM-DD\n    section Phase 1\n    Task A :a1, 2026-01-05, 7d\n    Task B :after a1, 5d',
  },
  {
    id: 'pie',
    language: 'mermaid',
    code: 'pie title Share\n    "A" : 45\n    "B" : 30\n    "C" : 25',
  },
  {
    id: 'mindmap',
    language: 'mermaid',
    code: 'mindmap\n  root((Topic))\n    Idea 1\n      Detail\n    Idea 2',
  },
  {
    id: 'timeline',
    language: 'mermaid',
    code: 'timeline\n    title History\n    2024 : Start\n    2025 : Growth\n    2026 : Today',
  },
  {
    id: 'plantumlSequence',
    language: 'plantuml',
    code: '@startuml\nactor User\nparticipant "Web App" as App\ndatabase Database\n\nUser -> App: Request\nApp -> Database: Query\nDatabase --> App: Rows\nApp --> User: Response\n@enduml',
  },
  {
    id: 'plantumlClass',
    language: 'plantuml',
    code: '@startuml\nclass Animal {\n  +String name\n  +makeSound()\n}\nclass Dog\nAnimal <|-- Dog\n@enduml',
  },
  {
    id: 'plantumlUseCase',
    language: 'plantuml',
    code: '@startuml\nleft to right direction\nactor Customer\nrectangle Shop {\n  usecase "Place order" as UC1\n  usecase "Pay" as UC2\n}\nCustomer --> UC1\nUC1 ..> UC2 : include\n@enduml',
  },
  {
    id: 'plantumlActivity',
    language: 'plantuml',
    code: '@startuml\nstart\n:Receive request;\nif (Valid?) then (yes)\n  :Process;\nelse (no)\n  :Reject;\nendif\nstop\n@enduml',
  },
  {
    id: 'plantumlComponent',
    language: 'plantuml',
    code: '@startuml\npackage "Front end" {\n  [Web App]\n}\npackage "Back end" {\n  [API]\n  database "Database" as DB\n}\n[Web App] --> [API] : HTTP\n[API] --> DB\n@enduml',
  },
  {
    id: 'plantumlState',
    language: 'plantuml',
    code: '@startuml\n[*] --> Idle\nIdle --> Running : start\nRunning --> Idle : stop\nRunning --> [*]\n@enduml',
  },
  {
    id: 'plantumlMindmap',
    language: 'plantuml',
    code: '@startmindmap\n* Topic\n** Idea 1\n*** Detail\n** Idea 2\n@endmindmap',
  },
  {
    id: 'plantumlGantt',
    language: 'plantuml',
    code: "@startgantt\nProject starts 2026-01-05\n[Task A] requires 7 days\n[Task B] requires 5 days\n[Task B] starts at [Task A]'s end\n@endgantt",
  },
];

export function fencedDiagram(template: DiagramTemplate): string {
  return `\`\`\`${template.language}\n${template.code}\n\`\`\``;
}
