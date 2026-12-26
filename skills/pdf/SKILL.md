---
description: Makes one A4 PDF from one HTML file with the design repository's tools, and checks it. Use when an HTML document must become a PDF, or when such a PDF must be made again.
argument-hint: <HTML> <PDF> <portrait|landscape>
---

# /pdf

Makes one A4 PDF from one HTML file, then checks it. The HTML, the PDF and the orientation come in `$ARGUMENTS`. When one is missing, take it from the rules of the repository you work in. If they do not say, ask.

Run the tools from `~/Developer/design`, not from the plugin directory. The plugin directory has no git history, so the export there prints no design commit.

## Steps

### Read the rules

- Read `~/Developer/design/rules/DESIGN.md` to the end. "PDF" holds the rules for the HTML and the pages.

### Make the PDF

```sh
swift ~/Developer/design/pdf/ExportPDF.swift <HTML> <PDF> <portrait|landscape>
```

- When it stops, no PDF is made. Fix the place it names in the HTML, and run it again.

### Check the PDF

```sh
swift ~/Developer/design/pdf/CheckPDF.swift <PDF> <page count> <portrait|landscape> <image directory>
```

- Take the page count from the rules of the repository you work in. If they do not give one, use the count the export printed.
- Use a temporary directory for the images, outside the repository.
- Open every page image and look at it. The tool does not see a page that breaks in a bad place.

## Report

- The PDF path, the page count and the design commit the export printed
- The places where the export made the spacing smaller or moved content to the next page
- The image directory, so that the developer can look at every page
