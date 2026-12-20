# Design

Styles that make web pages read like rendered Markdown — plain HTML, IBM Plex type, iOS system colors.

## Use

Copy `design.css`, `design.js`, and the `fonts/` directory from `elements/` into your site.

```html
<link rel="stylesheet" href="fonts/fonts.css">
<link rel="stylesheet" href="design.css">

<!-- at the end of <body> -->
<script type="module" src="design.js"></script>
```

A browser does not load a module file in a page opened from disk. Leave out `type="module"` there.

Most elements are plain HTML. Chips, callouts, tiles, cards, and charts use a few classes shown in `rules/ELEMENTS.md`. Code blocks are highlighted when marked as `<pre data-lang="python">`. Pages still read well without ECMAScript.
