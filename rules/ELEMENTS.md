# Elements

- Every element that blog posts, artifacts, wiki pages and PDF documents use, with a live example of each

## Principles

- Show what Markdown syntax has with its standard HTML mapping.
- Show what Markdown lacks with a standard HTML element of the same meaning.
- Elements are in three groups by what they do: Text, Information and Navigation. Within a group, put elements in the order artifacts use them most.
- Colors come last, outside the groups.

## Text

Elements that make up text, used inside sentences and paragraphs.

### List

Ordered lists go decimal → lower-alpha → lower-roman, and unordered lists go disc → circle → square. Nested lists indent 16px, and the top level sets its 40px too. Use at most three levels. When a fourth level seems needed, make the top items headings, or rebuild it as a table.

- Sign-up flow checks
  - Email verification
    - Boundary time when the verification link expires
  - Social login
- Payment state change checks

### Checklist

A done item is the rendering of GFM strikethrough `~~done~~`: it maps to the standard `del` element and takes the secondary color. An open item stays plain. Do not use the native widget of a GFM checkbox (`- [ ]`).

- ~~Check the staging deploy~~
- ~~Prepare eight test accounts~~
- Find a way to connect from an overseas IP

### Code

Inline code such as `verify_email_token()` has a background color only, and a block has a background color and a 1px border. Highlighting colors four tokens only (keywords, strings, numbers, comments), and the language label comes from the info string of the fence and shows at the top right.

The live highlighting shows in the artifact made from this document. `elements/design.js` adds it when the page runs, with no outside library. The source has only `data-lang` and plain code. With ECMAScript off, the code falls back to one color.

```python
# Retry threshold: the spec says "about 2 minutes", the code default is 60 seconds (R-007)
RETRY_THRESHOLD_SECONDS = 60

def can_retry(elapsed_seconds):
    return elapsed_seconds >= RETRY_THRESHOLD_SECONDS
```

- Every token color is an Apple standard color (systemPurple, Red, Blue, Gray), with the same palette for every language.
- Do not use an outside highlighter. The script is written by hand, and without ECMAScript the code falls back to one color.
- Do not write spans into the source by hand.
- The language label follows the CommonMark info string. The top padding of the block makes room for it.

### Blockquote

A background color and a 4px line on the left. Three uses are allowed: quoting a source (its real meaning), a callout (the version in a meaning color), and the meta block at the top of a document (facts from other documents, such as the source spec or the code it is based on). Do not use it to stress your own sentence (a pull quote). Use `strong`, Highlight or Callout.

> Spec 4.2 — "When a payment fails, the user can retry with another method up to three times on the same screen."

### Callout

Use it to give a state by putting a meaning-color line on the blockquote shape. It is a kind of blockquote, not a new shape.

> [!WARNING]
> **Needs a check: allowed retries**
> The spec says 3, the code allows 2. Waiting to learn whether the plan changed or the code missed it.

- Only the left line takes a meaning color. There are four types: Success, Warning, Fail and Info (blue).
- The markup is `blockquote`.
- Do not go back to a `div`. A callout may hold your own sentences.
- There are no colors only for callouts: they reuse the meaning colors. GFM mapping: NOTE and TIP → Info, WARNING and IMPORTANT → Warning, CAUTION → Fail
- Do not make a fifth type.
- Use them sparingly.

### Secondary

Information that you may read or skip steps back one level. The renderer adds it to the document meta line, and in the middle of the text you write it with the `small` element, <small>like this: the HTML standard element for side comments.</small>

- The color is systemGray #8E8E93 in both themes.
- A side note in the text maps to `small`.

### Footnote

Move sources and long side notes into footnotes.[^1] The form has the same structure as the GFM extension syntax `[^1]`: a superscript link and a list at the end of the document.

- It follows how GFM footnotes render (`sup`, a link and a list at the bottom).

### Label

Use it when the text names something seen in the UI, such as a key, a button or a menu: <kbd>Space</kbd>, <kbd>Esc</kbd>, <kbd>Turn On Notifications</kbd>.

- It is the standard `kbd` element, with its definition widened to every UI label.
- Corners of 5px, the one radius of the system

### Highlight

Use it to point at a phrase in a source, with the `mark` element, as in <mark>send an email 24 hours before expiry</mark>. The background is systemYellow (both themes), and the text is black.

- Do not use pastel yellow #FFE373.

### Icon

A small drawing before a short piece of information, such as <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" class="ionicon" viewBox="0 0 512 512"><rect x="48" y="96" width="416" height="320" rx="40" ry="40" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32" d="M112 160l144 112 144-112"/></svg> an email address or <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" class="ionicon" viewBox="0 0 512 512"><path d="M256 64C150 64 64 150 64 256s86 192 192 192 192-86 192-192S362 64 256 64z" fill="none" stroke="currentColor" stroke-miterlimit="10" stroke-width="32"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32" d="M256 128v144h96"/></svg> the day a post was published. It is the standard `svg` element, with an original from `elements/icons/` written into the HTML. The live example shows in the artifact made from this document.

- It is 1rem and takes the color of the text.
- `aria-hidden` hides it from screen readers. The text next to it says the same thing.

### Divider

Draw it with `---` where the context changes in a long text. 1px in the border color, with 2em of space above and below. The line below is the live example.

---

- It is the standard `hr` mapping.
- Use it only where a boundary between pieces of information is really needed. Do not use it between list items.
- No line under h2. Sections are split by the space above them, and only the divider draws lines. A PDF is the exception: the heading of each section has a line under it.

## Information

Elements that show information that reads faster as a shape than as a sentence, such as numbers, states and flows.

### Table

The element used most. 1px cell borders, the header row in the quote background, and 5px outer corners.

| Case | Platform | Result | Note |
|---|---|---|---|
| Sign-up — email verification | <span class="chip tag">iOS</span> <span class="chip tag">Android</span> | <span class="chip success">PASS</span> | — |
| Screen shown when entering without login | <span class="chip tag">Web</span> | <span class="chip warning">Needs check</span> | Spec 1-4 and 2-5 disagree (G-009) |
| Receipt for the switch to a subscription | <span class="chip tag">qa</span> | <span class="chip fail">FAIL</span> | `receipt_id` null |

- Cell padding is 8–12px.
- Wrap a wide table in `table-scroll`.
- The outer corners follow the radius rule of the Information group. Use `border-collapse: separate`, and draw the inner lines only on the right and bottom of each cell.

### Chip

A state chip has text in a meaning color with a border in the same color, and a category chip (tag, platform, environment, version) is gray. It is the only element with no matching standard HTML element.

State: <span class="chip success">PASS</span> <span class="chip warning">Needs check</span> <span class="chip fail">FAIL</span> <span class="chip info">Note</span>

Category: <span class="chip tag">iOS</span> <span class="chip tag">Android</span> <span class="chip tag">Web</span> <span class="chip tag">qa</span> <span class="chip tag">v5.2.0</span>

- There are two kinds, state and category. The state chip is a pill.
- Do not use colored text alone.
- 2px of vertical margin

### Tile Grid

Write summary numbers as a tile grid. The markup is `dl` (the standard element for label and value pairs), in a box with the quote background.

<dl class="stat-tiles">
<div><dt>Total TCs</dt><dd>86</dd></div>
<div><dt>P0</dt><dd>15</dd></div>
<div><dt>Gap</dt><dd>25</dd></div>
<div><dt>Coverage</dt><dd>100%</dd></div>
</dl>

- Do not write the numbers as a line of text with no box.
- Corners of 5px, the one radius of the system

### Card Grid

For independent units of content side by side. It maps to `article`. Data where column alignment matters goes in a table, not in cards.

<div class="cards">
<article>
<p class="card-title"><strong>Sign-up</strong></p>
<p>Email, social login, invite link</p>
<p><span class="chip success">PASS</span></p>
</article>
<article>
<p class="card-title"><strong>Payment</strong></p>
<p>Adding a card, retry, receipts</p>
<p><span class="chip warning">Needs check</span></p>
</article>
<article>
<p class="card-title"><strong>Notifications</strong></p>
<p>Opt-in, no sending at night</p>
<p><span class="chip fail">Blocked</span></p>
</article>
</div>

- Corners of 5px, the one radius of the system

### Progress Bar

The progress of one value. It is the standard `progress` element itself, and it always shows the number next to it.

<p class="progress-line"><progress value="42" max="86"></progress> <span>42/86 run <small>(49%)</small></span></p>

- Strip the native widget look and paint it with our own colors.
- Put the bar and the number in one flex line.
- The bar fills the width of main, as a chart does.
- Corners of 5px, the one radius of the system

### Chart

A chart is a set of progress bars. Each row is "label + bar + number", and the bar length is the ratio to the largest value. The markup is `dl`, and grid only lines up the columns.

**TCs by priority** <small>unit: count</small>

<dl class="chart">
<dt>P0</dt><dd><progress value="15" max="63"></progress></dd><dd>15</dd>
<dt>P1</dt><dd><progress value="63" max="63"></progress></dd><dd>63</dd>
<dt>P2</dt><dd><progress value="8" max="63"></progress></dd><dd>8</dd>
</dl>

When the rows are different series, use the color cycle in its order. Below, all seven colors are used. Bars for the parts of one measure, like P0, P1 and P2 above, use one color by default. Split the colors only when each row is a series of its own.

**QA work by platform** <small>unit: items</small>

<dl class="chart">
<dt>iOS</dt><dd><progress value="32" max="32"></progress></dd><dd>32</dd>
<dt>Android</dt><dd><progress class="series-2" value="27" max="32"></progress></dd><dd>27</dd>
<dt>Web</dt><dd><progress class="series-3" value="21" max="32"></progress></dd><dd>21</dd>
<dt>Desktop</dt><dd><progress class="series-4" value="17" max="32"></progress></dd><dd>17</dd>
<dt>API</dt><dd><progress class="series-5" value="12" max="32"></progress></dd><dd>12</dd>
<dt>Admin</dt><dd><progress class="series-6" value="9" max="32"></progress></dd><dd>9</dd>
<dt>Infra</dt><dd><progress class="series-7" value="5" max="32"></progress></dd><dd>5</dd>
</dl>

- Several series take the color cycle in its order, with a legend. Trend lines and pies are outside the scope.
- Do not draw it by hand in inline SVG, and do not use a table.
- Do not use `meter`.

### Timeline

Points or periods in order, laid out across. It is an ordered list (`ol`) with `time` elements. The width of main is split equally by the number of items, with a dot at the left end of each cell. The line runs only from the first dot to the last.

<ol class="timeline">
<li><time datetime="2026-10">2026.10</time>Plan fixed</li>
<li><time datetime="2026-11">2026.11</time>Feature freeze</li>
<li><time datetime="2026-12">2026.12</time>QA and beta release</li>
<li><time datetime="2027-01">2027.01</time>Launch</li>
</ol>

- Do not use a vertical timeline.
- Grid splits the cells by the number of items. Do not write the count in an inline style.
- Both ends are closed. Write in words that something is still going.
- The dot is soft tone Blue, the same blue as Progress Bar and Chart. Do not use the link blue.

### Diagram

Draw flows and state changes by writing the positions of boxes, lines and text directly in SVG. The live example is [elements/examples/diagram.html](../elements/examples/diagram.html). When you finish drawing, run `swift elements/CheckDiagram.swift <file>` to find overlapping text.

- Put it inside the page, and take the colors and the fonts from the page.
- On a narrow screen it scrolls sideways. Do not shrink it to fit the width.
- Do not use mermaid.
- Do not build a tool that draws for you.

### Image

Insert it with `![description](path)`. When it is wider than main, it shrinks and keeps its ratio. The height is at most 480px, in the center. Do not leave the alt text empty.

![Toby looks out through the round door of a quilted dog house](../elements/examples/toby.jpg)

- It is the standard `img` mapping (`max-width: 100%`, `height: auto`).
- Do not add a caption.
- The height is at most 480px. Space opens on both sides as it shrinks. The corners are 5px.

## Navigation

Elements that let the reader move inside the document or choose how much to read.

### Details

Fold long appendices, logs and sources with `<details>`. It works without ECMAScript, and a viewer that does not support it shows it open.

<details>
<summary>First items among the 25 in the gap report</summary>
<p><strong>G-020</strong> <span class="chip fail">Needed (first)</span> — The three password reset paths sit under the item "when opening the email link". The verification point of the normal login path must be fixed before testing starts.</p>
</details>

### Floating TOC

On wide screens a floating TOC of h2 and h3 stays to the right of main. The live example shows in the artifact made from this document, in a wide window: `elements/toc.js` makes it and `elements/design.css` places it. The section being read is marked, and pressing an item goes to that section. The text is Secondary, the line is Border, and the mark is Text.

- It shows only on screens 1200px wide or wider, and not on paper.
- It shows when the page has two or more h2, or any h3.
- ECMAScript makes it from h2 and h3. Without ECMAScript there is none, and main stays whole.
- It has its own file, apart from `design.js`.
- Do not put a list of links at the top of main.
- The current section is the last heading past the reading line. The reading line is `scroll-padding-top` below the top of the screen. At the end of the page the mark stays on that heading. A pressed heading that cannot reach the line is marked too, until the reader scrolls away from the end. Back at the top, nothing is marked. When the whole page fits on the screen, only a pressed heading is marked.
- Do not use IntersectionObserver.

### Heading Anchor

The live example is the h2 and h3 of the artifact made from this document, where `elements/design.js` adds the behavior. Hovering over a heading shows an icon (a real link), and pressing anywhere on the heading goes to that section.

- Hybrid: the real link carries the standard path (keyboard, screen readers, right-click copy), and the heading carries the large area to press (an ECMAScript enhancement). Do not wrap the heading in a link.
- The icon is an inline SVG, not a CDN icon.
- The icon is always in the DOM and shows by opacity.
- Hover shows the icon only under `@media (hover: hover)`.
- Pressing the icon goes to the section and copies its URL to the clipboard. Once it is copied, the icon turns into a check in a circle (Ionicons `checkmark-circle-outline`) for 1.5 seconds, and screen readers hear "Link copied" on an English page and "링크 복사됨" on any other page. The color stays the icon color.
- Do not use a square check or Apple's SF Symbols.
- Pressing a heading goes to it and keeps its icon visible, so a second press copies on a phone too, as on a computer. Keep it visible with a mark on the pressed heading, not with a hover rule.
- The icon is one Secondary color in every state, and the focus ring takes the icon color too. The underline on the heading text shows that it can be pressed. The icon gets no text underline.

## Colors

Use as few colors as you can. For a new use, reuse a color from the groups below instead of adding one. Adding to the palette is the last resort. There are four groups: the base, four gray roles, six Apple primaries, and seven soft tones, the only derived group.

### Base

| Name | Light | Dark |
|---|---|---|
| Background | `#FFFFFF` | `#000000` |
| Text | `#000000` | `#FFFFFF` |

### Grays

There are four roles. The text gray is the darkest. The surface is just light enough to tell from the background. Lines have two steps, by their ground: on the white background, or on a gray surface.

| Name | Job | Light | Dark |
|---|---|---|---|
| Secondary | text that matters less (meta, floating TOC, category chips, done items) | `#8E8E93` | `#8E8E93` |
| Border | line on the background (hr, table cells) | `#C6C6C8` | `#38383A` |
| Fill | surface (quote, code, callout, tile) | `#F2F2F7` | `#1C1C1E` |
| Fill Border | line on a surface | `#D1D1D6` | `#3A3A3C` |

### Primaries

The six primaries of Apple's standard colors, and the state or role each one takes. A new role reuses one of these six.

| Color | State or role | Light | Dark |
|---|---|---|---|
| Blue | Link, Info, code numbers | `#007AFF` | `#0A84FF` |
| Purple | visited link, code keywords | `#AF52DE` | `#BF5AF2` |
| Green | Success | `#34C759` | `#30D158` |
| Orange | Warning | `#FF9500` | `#FF9F0A` |
| Red | Fail, code strings | `#FF3B30` | `#FF453A` |
| Yellow | Highlight | `#FFCC00` | `#FFCC00` |

### Color Cycle

Seven soft tones that tell series apart in charts and diagrams. The order of use is a visual contrast cycle: start from Blue, then each time take the color farthest on the color wheel from the colors already used. They are fixed values that start from Apple's primaries and were adjusted with a checker for color vision separation, lightness band and background contrast. Dark is the same hue moved into a darker lightness band.

| Order | Color | Light | Dark |
|---|---|---|---|
| 1 | Blue | `#2689FF` | `#2689FF` |
| 2 | Orange | `#E68600` | `#D47B00` |
| 3 | Purple | `#C27CE6` | `#B372D4` |
| 4 | Green | `#44CB66` | `#35AC52` |
| 5 | Teal | `#4DBBCF` | `#279CB8` |
| 6 | Pink | `#FF5F7E` | `#EB5774` |
| 7 | Amber | `#D9AD00` | `#B08C00` |

<small>Always put a visible label (the number next to it) with them. Past seven, start again from Blue, but first try grouping or rebuilding as a table. A chart that shows states maps straight to the meaning colors instead of this cycle.</small>

- The soft tones pass every check in light and dark. Color names are written in English.
- Do not use pastels made of each primary with 45% white, or seven rainbow colors in an order of opposite colors.

[^1]: Coverage of 100% means that every extracted condition is covered, not that the whole spec is covered.
