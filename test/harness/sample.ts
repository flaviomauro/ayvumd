// Document opened by the bench: one of everything the editor draws.
export const SAMPLE = `---
title: Sample
draft: false
tags: [demo, bench]
summary: >
  A text that goes on
  over two lines.
# A comment is kept as it is, and not shown.
author:
  name: Someone
  site: https://example.com
aliases:
  - First alias
  - Second alias
updated: &date 2024-01-01
---

# Markdown Visual Editor

A paragraph with **bold**, *italic*, ~~struck~~ and \`inline code\`, a note[^why], a [link](https://example.com/page),
a bare address https://example.org and an escaped \\* star. Links by reference: [the guide][guide],
[Guide][] and [guide]; to a section here: [the code](#code) and [the images](sample.md#images-and-html).

## Lists

- First item, long enough to wrap onto a second line so that the hanging indentation of list items can be checked by eye in a narrow window
  - Nested item
    with a continuation line
- [ ] Task to do
- [x] Task done

1. One
2. Two

> A quotation
> > nested once

> [!NOTE]
> Useful information, with **bold** text
> that goes on over two lines.

> [!TIP]
> Helpful advice.

> [!IMPORTANT]
> Key information.

> [!WARNING]
> Urgent information.

> [!CAUTION]
> What to watch out for.

---

## Table

| Product | Qty | Price |
|---------|----:|:-----:|
| Pen[^1] |   2 | **1.50** |
| Ink \\| refill | 10 | \`n/a\` |

Text right after the table.

## Diagram

\`\`\`mermaid
flowchart LR
    A[Write] --> B{Review}
    B -->|ok| C[Publish]
    B -->|changes| A
\`\`\`

\`\`\`mermaid
xychart-beta
    title "Sales"
    x-axis [Jan, Feb, Mar]
    y-axis "Value" 0 --> 100
    bar [30, 55, 70]
\`\`\`

\`\`\`plantuml
@startuml
actor User
participant "Web App" as App
database Database

User -> App: Request
App -> Database: Query
Database --> App: Rows
App --> User: Response
@enduml
\`\`\`

\`\`\`puml
class Animal {
  +String name
  +makeSound()
}
class Dog
Animal <|-- Dog
\`\`\`

## Code

\`\`\`java
public final class Hello {
    public static void main(String[] args) {
        System.out.println("hi"); // comment
    }
}
\`\`\`

## Images and HTML

![A local picture](pixel.png) and a missing one ![gone](missing.png) and a remote one ![remote](https://example.com/x.png)

Press <kbd>Ctrl</kbd>+<kbd>C</kbd>: H<sub>2</sub>O, x<sup>2</sup>, <u>under</u>, <mark>marked</mark>, <small>small</small>,
first<br>second, a sized picture <img src="pixel.png" width="48" alt="small"> and <a href="https://example.com/html">a link</a>.
<span style="color: red">Any other HTML stays as text.</span>

<p align="center">
  <img src="pixel.png" width="50%" alt="Centred">
  <br>
  <b>A centred paragraph of HTML</b>
</p>

<details>
<summary>A section that <b>opens</b> and closes</summary>

Markdown inside: **bold**, a [link](https://example.com/inside) and a table.

| A | B |
|---|---|
| 1 | 2 |

</details>

<details open>
<summary>One that starts open</summary>
Plain text and <kbd>HTML</kbd> right below the summary.
</details>

<video src="clip.mp4" controls title="A short clip"></video>

## Inside lists and quotes

1. A table in a list item:

   | Name | Qty |
   |------|----:|
   | Pen  |   2 |

2. A diagram in a list item:

   \`\`\`mermaid
   graph LR
     A[List] --> B[Diagram]
   \`\`\`

   - Deeper, a block of HTML and a section:

     <p align="center"><b>Centred, two levels in</b></p>

     <details>
     <summary>A section in a list item</summary>

     Markdown inside the section.

     </details>

> A quote with a table:
>
> | A | B |
> |---|---|
> | 1 | 2 |

> [!WARNING]
>
> An alert with a diagram:
>
> \`\`\`plantuml
> Alice -> Bob: hello
> \`\`\`
>
> - And a list item in the quote:
>
>   | X | Y |
>   |---|---|
>   | 3 | 4 |

- | On | the line of the marker |
  |----|------------------------|
  | it | stays as text           |

## Formulas

The area of a circle is $\\pi r^2$, and Euler wrote $$e^{i\\pi} + 1 = 0$$ in the text. It costs $5, not $10.

$$
\\int_0^1 x^2 \\, dx
= \\frac{1}{3}
$$

A set, with a macro of the settings: $x \\in \\RR$. A mistake shows as it is written: $\\frac{1}{$.

| Formula | Meaning |
|---|---|
| $a^2 + b^2 = c^2$ | Pythagoras |

\`\`\`math
\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}
\`\`\`

> A quote with a formula of its own:
>
> $$
> a = b
> + c
> $$

[guide]: guide/setup.md#install "The guide"

Last line, with a note[^1].

[^1]: The note of the pen, with a [link](https://example.com).
[^why]: A note that goes on
over two lines.
[^unused]: A note nothing refers to.
`;
