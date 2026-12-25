---
description: Draws a diagram directly in SVG by the design repository's rules, and checks it for text that overlaps. Use when a blog post, artifact, wiki page or PDF needs a flow, a state change or a relation drawn, or when such a diagram must change.
argument-hint: <HTML or Markdown> <what to draw>
---

# /diagram

Draws one diagram in an HTML or Markdown file, then checks it. The file and what to draw come in `$ARGUMENTS`. When one is missing, take it from the conversation. If it is not there, ask.

## Steps

### Read the rules

- Read `~/Developer/design/rules/DESIGN.md` to the end. "Diagram" under "Document elements" holds the rules for every diagram, and "Diagrams" under "PDF" the width in a PDF.
- Read `~/Developer/design/elements/examples/diagram.html` for the markup.

### Draw the diagram

- Write the SVG into the file yourself, by those rules. Do not use mermaid or a drawing tool.

### Check the diagram

```sh
swift ~/Developer/design/elements/CheckDiagram.swift <HTML or Markdown>
```

- Fix every place it names, and run it again until it passes.
- Look at the diagram in light and in dark. The tool does not see boxes out of line or lines that cross.

## Report

- The file, and what the diagram shows
- What you could not look at, such as the dark theme
