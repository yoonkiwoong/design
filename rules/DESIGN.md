# Design

- Visual rules that the blog, artifacts, the wiki and PDF documents share

## Principles

- A page looks like a document rendered from Markdown. Use decoration only when it is information itself. When you override a browser default, write down the reason
- Minimal HTML: use only what maps to a standard element
- Minimal CSS: add an element only when a real document uses it
- Minimal JavaScript: use only small scripts written by hand. Do not use outside libraries or a CDN. A document must stay whole without JavaScript, losing only the extras
- Standards: the HTML standard carries the features. Write down every widened meaning and every exception with its reason. The body must come through clean in Safari Reader

## Terms

- Write element names in English in documents. Korean names live only here: a name table in every document would make copies that drift from the source
- Elements are in three groups by what they do:
  - Text 글: List 리스트, Checklist 체크리스트, Code 코드, Blockquote 인용문, Callout 콜아웃, Muted 보조 텍스트, Footnote 각주, Label 라벨, Highlight 형광펜, Divider 구분선
  - Information 정보: Table 표, Chip 칩, Tile Grid 타일 그리드, Card Grid 카드 그리드, Progress Bar 진행 바, Chart 차트, Timeline 타임라인, Diagram 다이어그램, Image 이미지
  - Navigation 탐색: Details 접기, Floating TOC 상시 목차, Sidebar 사이드바, Heading Anchor 제목 앵커
- Outside the groups: Colors 색 (Base 바탕, Grays 회색, Primaries 원색, Color Cycle 순환색), the base that every element uses
- Names used only in Briefing are kept apart. They are not in the base layer, so they have no place in the blog, the wiki or GitHub: Briefing 브리핑, Deck 덱, Slide 슬라이드, Eyebrow 장 머리 줄, Deck Bar 아래 띠, Segment 칸, Page Number 쪽수

## Layout

- The body is at most 700px wide, with 20px padding, in the center. This keeps a line near 65 characters, a width the eye can follow
- Do not use gradients or hero headers. They hold the same information as the h1 and the meta line, and only add weight to the first look
- Do not use a vertical timeline. It holds the same information as an ordered list and is only longer. A horizontal timeline holds the same information too, but it folds the whole flow into one line that you see at a glance, so it is in
- Round the corners only in the Information group, so that information you look at on its own stands apart from the text. Keep the Text and Navigation groups square, so that text sits straight as on paper. The radius has one value, 5px, and diagram boxes use it too
  - Exception: a Chip is a pill. The shape itself says that it shows a state
  - Exception: a Label is in the Text group but has 5px. It copies the shape of a key cap, so the round corner means "a thing you press"

## Color

- Use as few colors as you can. For a new use, reuse a token instead of adding a color: Info uses the link blue, the four code token colors reuse the visited link, fail, link and muted colors, and the Floating TOC uses the muted color. Adding to the palette is the last resort
- Take the palette from the iOS system colors. Their light and dark pairs are already tested, and they look at home next to the system UI on Apple devices
- The theme follows the system setting (`prefers-color-scheme`). Each medium decides whether to add a manual switch
- Base colors, light/dark:
  - Background #FFFFFF/#000000, text #000000/#FFFFFF
  - Link #007AFF/#0A84FF, visited link #AF52DE/#BF5AF2
  - Border #C6C6C8/#38383A, quote and code background #F2F2F7/#1C1C1E, quote and code border #D1D1D6/#3A3A3C
  - Muted text #8E8E93 (systemGray, the same in light and dark)
  - Every color except the category colors, which are derived, must be a value from Apple's standard colors
- Meaning colors, light/dark: Green = Success #34C759/#30D158, Orange = Warning #FF9500/#FF9F0A, Red = Fail #FF3B30/#FF453A, Blue = Info #007AFF/#0A84FF
  - They are the system colors as they are, and they mean a state only
  - Info is the same blue as links. A link also signals "there is more to see", so the meanings do not clash
  - Write color names and state names in English
- Category colors are seven soft tones that tell series apart in charts and diagrams. They are the only derived layer in the palette: fixed values that start from Apple's colors and were adjusted with a checker for color vision separation, lightness band and contrast with the background
  - The order of use is a visual contrast cycle: start from Blue, then each time take the color farthest from the colors already used. Light/dark: Blue #2689FF (both) → Orange #E68600/#D47B00 → Purple #C27CE6/#B372D4 → Green #44CB66/#35AC52 → Teal #4DBBCF/#279CB8 → Pink #FF5F7E/#EB5774 → Amber #D9AD00/#B08C00. Dark is the same hue moved into the lightness band of a dark background
  - On white they have less than 3:1 contrast, so a visible label must go with them. The rule to always show the number next to a progress bar or a chart is the fix
  - Past seven, start again from Blue. Before that, first try to group the series or turn them into a table: with color alone, eight or more series do not read anyway
  - Rejected: pastels made of each system color with 45% white, and a plan to rebuild them as seven rainbow colors. Both failed the checker: green and orange were nearly the same color for red-green color blindness (ΔE 6.1), red and purple fell short even for normal vision (ΔE 14.4), and every color had less than 3:1 contrast on white. A rainbow uses only the hue axis, so it is weak for color vision differences. The current set adds colors outside the rainbow (Teal, Pink, Amber), as industry palettes such as Tableau do, to spread lightness and saturation as well
  - States use the meaning colors, and categories use the soft tones. A chart that shows states maps straight to the meaning colors instead of the cycle

## Typography

- IBM Plex Sans and IBM Plex Sans KR for text, IBM Plex Mono for code. Each medium loads the fonts in its own way, and only PDF uses other fonts
- Code highlighting colors four tokens only: keywords systemPurple (#AF52DE/#BF5AF2), strings systemRed (#FF3B30/#FF453A), numbers systemBlue (#007AFF/#0A84FF), comments systemGray (#8E8E93). Do not color function or type names, to keep color noise down. Token colors are the same in every language: a fixed color for each category is the usual way of highlighters
  - A small script written by hand (about 40 lines, no outside library) finds `pre[data-lang]` and adds the spans when the page runs. Without JavaScript the code shows in one color
- Give a code block a language label. Take it from the info string of the Markdown fence (```python) and show it at the top right in the muted color. It tells which syntax to read, so it is information, not decoration. The label has an absolute position and would cover the first line of code, so `padding-top` on `pre` makes room for it
- Line breaks: set `word-break: keep-all` on the body so that Korean does not break between syllables. By default the browser treats every Korean syllable as a break point. That rule comes from Chinese and Japanese, where one character is one word, and it does not fit Korean: "문서" breaks into 문 and 서
  - Pair it with `overflow-wrap: break-word`. With keep-all alone, a long run with no spaces goes past the body width, such as an identifier in inline code or a URL. This property breaks only when there is no other way. Code blocks scroll sideways, so it does not apply to them
  - The cost is a more uneven right edge. It comes with not breaking words, and for Korean text it is easier to read
  - Rejected: `text-wrap: pretty`. It shares out lines better, but Safari added it late, so it looks different from browser to browser

## Document elements

- Two principles for every element:
  - Show what Markdown syntax has with its standard HTML mapping
  - Show what Markdown lacks but you need with a standard HTML element of the same meaning. Prefer a standard element to a made-up class, because a standard element keeps its meaning in other Markdown viewers

### List

- Ordered lists go decimal → lower-alpha → lower-roman. Unordered lists go disc → circle → square
- Nested lists indent 16px. That is the 1em that a marker and its gap take, so it is the safe lower limit: the structure shows and the text loses the least width. Any narrower and the markers run into the level above
- Use at most three levels. When a fourth level seems needed, the problem is the structure, not the list: make the top items headings, or rebuild it as a table

### Checklist

- Do not use the native widget of a GFM checkbox (`- [x]`). The OS draws it, so it does not match the type of the document
- Mark a done item with GFM strikethrough (`~~ ~~`, mapped to `del`) in the muted color. Leave an open item plain

### Code

- Inline code has a background color only. A block has a background color and a 1px border

### Blockquote

- A background color and a 4px line on the left
- Three uses are allowed: quoting a source (its real meaning), a callout, and the meta block at the top of a document (facts from other documents, such as the source spec or the code it is based on)
- Do not use a pull quote to stress your own sentence. It breaks the meaning of blockquote, "content from another source". Stress belongs to `strong`, Highlight and Callout

### Callout

- The same shape as a blockquote, with only the left line in a meaning color. Do not make a new shape: keep it a kind of blockquote and mark it up as `blockquote`. The `>` of `> [!WARNING]` (GFM alerts) maps to blockquote in Markdown, so this follows the first principle
- Rejected: rendering it as a `div`, as GitHub does. The Markdown mapping comes before strict HTML meaning
- Its content may be your own sentences without breaking the ban on pull quotes, because the `[!TYPE]` marker declares the meaning in a dialect structure
- Colors: the background and text are as in a blockquote, and only the 4px left line takes a meaning color. Success: resolved or confirmed. Warning: needs care or waits for a check. Fail: a reproduced defect or a blocker. Info: background, schedule or assumptions that do not affect a verdict. Do not make colors only for callouts
- GFM alerts mapping: `[!NOTE]` and `[!TIP]` → Info, `[!WARNING]` and `[!IMPORTANT]` → Warning, `[!CAUTION]` → Fail. Success is a type that GFM does not have, for recording "resolved" in QA documents
- Do not make a fifth type (the place of purple). Traffic lights plus blue, four colors, is the common practice everywhere, and beyond that the ecosystem has no agreement
- Use callouts sparingly. Do not stack them, and use them only for content where a reader who skims must stop. When callouts multiply, they have all become body text

### Muted

- Document meta (the date and status line), side notes and footnotes step back one level in the muted color (#8E8E93)
- The renderer adds it to fixed places such as the meta line. For a side note in the middle of the text, use `<small>`: the HTML standard uses it for side comments, so it fits the second principle

### Label

- Use `kbd` when the text names something seen in the UI, such as a key, a button or a menu
- The standard meaning of `kbd` is "user input from a keyboard". This system widens it to every UI label, because a [Turn On Notifications] button on screen is, like a key cap, "the name of a thing you press"
- In Korean, write "라벨", not "레이블"

### Highlight

- The `mark` element. The background is systemYellow #FFCC00 (both themes), with black text
- A highlighter carries stress through lightness, not hue, so it shows fully for color vision differences too. That is why real highlighters are yellow
- Rejected: pastel yellow #FFE373. Its lightness contrast with white was 1.24:1, faint for everyone whatever their color vision. Reusing the system color also leaves one less derived value

### Divider

- `---` mapped to `hr`. 1px in the border color, with 2em of space above and below
- Use it only where a boundary between pieces of information is really needed, such as a change of context in a long text
- Do not use it between list items: the items already split the information
- Do not draw a line under a heading: sections are split by the space above them
- Lines in many places weaken the signal that a divider gives

### Table

- 1px cell borders (`--border`), the header row in the quote background color, cell padding of 8–12px, and 5px outer corners
- Center a merged cell (colspan). Against one side of the columns it spans, it reads as the value of that column

### Chip

- A state chip (pass, fail and the like) is a pill with text in a meaning color and a 1px border in the same color. Colored text alone carries the same information, but the pill matches how team tools such as Jira show states
- A category chip (tag, platform, environment, version) has a border in the border color and text in the muted color. It uses no meaning color, so it is not mistaken for a state
- No standard HTML element matches it, so it is an exception to the second principle
- Give it 2px of vertical margin, so that chips that wrap onto several lines on a narrow screen do not touch

### Tile Grid

- Summary numbers. Map them to `dl`, the standard element for label and value pairs, in a box with the quote background and the quote border
- Rejected: a line of numbers in the text with no box. It was hard to see

### Card Grid

- Independent units of content side by side. Map them to `article`, in a box with a border in the border color
- Data where column alignment matters goes in a table, not in cards

### Progress Bar

- Use the standard `progress` element. Strip the native widget look with `appearance: none` and the vendor pseudo-elements (`::-webkit-progress-value`, `::-moz-progress-bar`), and paint it with system tokens: the track in the quote background, the fill in soft tone Blue #2689FF, corners of 5px. The vendor pseudo-elements are not standard, but every browser supports them, and they are the only way to control the look while keeping the standard element
- Always show the number next to it, for example 42/86 or 49%. The bar alone cannot tell the value
- Put the bar and the number in one flex line. On a narrow screen the number does not wrap, and the bar gets shorter instead
- The bar fills the body width, as a chart does. The longer the bar, the easier the same difference in ratio is to see, and it shares the visual grammar of charts

### Chart

- A chart in this system is a set of progress bars. Each row is "label + bar + number", and the bar length is the ratio to the largest value
- Mark it up as `dl` (`dt` label, `dd` bar, `dd` value), and line up the columns with grid so that the bars start at the same place whatever the label length
- Do not use a table: grid lines get in the way of comparing bar lengths
- Put the title above in bold, with the unit in muted text
- Several series change the fill color in the order of the category colors, with a legend
- Trend lines, pies and other pictures that are not bars are outside the scope. Discuss them when they are needed
- Rejected: bars drawn by hand in SVG. Standard elements put together carry the same information

### Timeline

- Points or periods in order, laid out across, as an ordered list (`ol`) with `time` elements
- Split the body width equally by the number of items, and put a dot in soft tone Blue at the left end of each cell. It is the same blue as the default fill of Progress Bar and Chart. Do not use the link blue: it makes the dot look like something to press
- Under the dot, write the date in bold (year, year.month, or a full date), and under that a short text
- Draw the line only from the first dot to the last. Both ends must be closed, so that the first dot reads as the start and the last as the end. Say that something is still going in words (2023.08–present)
- The spacing is equal, not to scale. The order of cells reads as the order of time, so do not put overlapping periods in one line
- Keep the date to one line and the text to what fits in two lines. When it overflows, split the line at a company or a period
- On a narrow screen, fold the cells two to a row

### Diagram

- Write the positions of boxes, lines and text directly in SVG. A diagram is seen at a glance, so boxes that line up in rows and columns matter most
- Rejected: mermaid. It places and sizes things itself, so a flow that should be one line bends, lines that go back curve and cross, and the box width changes with each text length
- Rejected: building a tool that draws for you. Making lines go around each other is close to building mermaid again
- Markup: put an `svg` inside `<figure class="diagram">`. Add `role="img"` and an `aria-label` that puts the flow into words. `elements/design.css` adds the colors and fonts, so do not write them in the SVG: the SVG is inside the page, so one copy serves light and dark. The live example is `elements/examples/diagram.html`
- Size: draw at real size. Give `width`, `height` and `viewBox` the same values, and do not stretch or shrink it. The width is at most 660px, the 700px body minus the left and right padding. When it overflows, do not make the text smaller: reduce the box width, the spacing or the descriptions, or split the line. On a narrower screen it scrolls sideways like a table
- Boxes: boxes with the same role have the same width and height in one diagram. Place the main flow on one row or one column with equal gaps, and line up both ends of stacked boxes. Corner 5, line width 1. A step (`step`) has the background color with the border color, and an input or a reference (`reference`) has the quote background with the quote border color
- Text in a box: centered. The name (`name`) is 12px bold, with a description under it in 11px muted text
- Lines: draw only across and down, and turn at right angles. Start and end at a box border. A solid line (`flow`) is the main flow. A dashed line (`side-flow`) is a flow that goes back, an exception, or a reference. Muted color, width 1.2
- Lines that go back: do not pass between boxes; go around outside them. When there are several, do not put them all on one side; split them above and below or left and right, and keep parallel lines more than 16px apart
- Branching lines: stack the next boxes lined up in one row, and write the condition on each line
- Text on a line (`line-text`): set it on the middle of the line. A border in the background color hides the line behind it, so the line looks cut. Space the boxes wide enough that the line shows on both sides of the text. Write the text after the line behind it
- Groups (`group`): a dashed border in the border color, with the name (`group-name`) at the top left on the border
- Check: after drawing, run `swift elements/CheckDiagram.swift <file>` to find overlapping text and fix it, then look at light and dark with your own eyes. The tool does not check alignment or the paths of lines

### Image

- `![description](path)` mapped to `img`. Shrink it to the body width (`max-width: 100%`) and keep its ratio (`height: auto`), so that a large image does not push the page sideways on a phone
- A photo inside a paragraph shrinks to at most 480px high and sits in the center, so that a tall photo does not take a whole screen. Space opens on both sides as it shrinks
- Do not leave the alt text (`[description]`) empty. Screen readers, and screens that cannot load the image, read only this
- No caption: Markdown syntax has none

### Heading Anchor

- Hybrid. The standard path is a real link next to the heading, an icon `<a href="#id">` that shows on hover: keyboard focus, screen readers and right-click copy work through it
- The heading itself is the large click target: click or tap it to go to its section (a JavaScript enhancement, `cursor: pointer`)
- Do not wrap the heading text in a link: Safari Reader would render the heading as a link and look messy. A separate icon is dropped in Reader, so the heading stays clean. That is why the icon exists
- The icon is always in the DOM and shows only by opacity: adding and removing it shakes the underline. It does not take the visited color: it is a tool, not a content link
- Pressing the icon goes to the section and puts its address on the clipboard, then the icon turns into a check in a circle for 1.5 seconds to show that it was copied. The color stays the same; only the shape changes
- The icon is one muted color in every state: visited, hover and focus. On devices with a mouse, the underline on the heading text shows that it can be pressed. Screen readers hear the same through a status area
- Pressing a heading goes to it and keeps its icon visible, so on a phone with no hover a second tap copies in the same way. It is a mark on the pressed heading, not a hover rule, so hover does not eat the first tap

## Media

- Four media carry the same rules: the blog, artifacts, the wiki and PDF. The sections above apply to all four, and this section holds only what differs by medium
- The shared layer that makes the elements is `elements/`. What a medium adds has its own folder: `blog/`, `artifact/`, `wiki/` and `pdf/`
- GitHub is not a medium made with these rules. It is where people read the Markdown source of a repository, so it has a section of its own
- Do not keep a copy of this document anywhere else

### Blog

- Host the woff2 files that IBM splits and ships itself. Rejected: a CDN, which is an outside dependency. Do not make subsets yourself, because of the Reserved Font Name "Plex" of IBM Plex: a changed file cannot be shipped again under that name. How to make the files again is at the top of `elements/fonts/fonts.css`
- The theme follows the system setting only. There is no switch: a switch needs saved state, and that would be the only state this site has
- The header (the site menu and the line under it) stays at the top of the screen while you scroll. `scroll-padding-top` stops a heading reached by a link just below the header, so the header does not hide it, and the Floating TOC uses the same value as its line for the current section
- The menu stands in the same place on every page. A scroll bar takes room only on a long page, so `scrollbar-gutter: stable` keeps that room on every page. Without it, the menu and the text move sideways when you go from a long page to a short one
- The menu is in muted text, so it does not look like a link in the body. The current place is in the body text color with a link blue line under it. Mark it with `aria-current`, not a class: `page` on the page the menu points to, `true` on the pages below it
- The language chip stands at the right end of the menu line. It is a Chip with the border color and link blue text, because it is a link, and it names only the language you can change to
- On screens 350px wide or narrower, the space between the menu items gets smaller, so that four items and the chip stay on one line
- Print gives the same look as the screen. A reader who prints is that interested, so the text must read fully on paper too
  - Print background colors as on screen. Browsers leave them out by default
  - Leave out the menu, the footer, the previous and next post links, and heading anchors: they are for pressing, and of no use on paper
  - Do not split cards, tables, callouts, code blocks or diagrams across pages, and keep a heading on the same page as what follows it. Anything longer than a page is cut
  - Wrap long code lines so that they all print: paper cannot scroll sideways
  - Write the address next to an outside link, even next to a link whose text already shows the address: CSS cannot compare the text with the address

### Artifact

- Load fonts from Google Fonts. It is the only font host that the artifact CSP allows
- The theme follows the system setting, and must also support the viewer's manual switch (`data-theme`)
- On wide screens (1200px and wider), always show a Floating TOC of h2 and h3 to the right of the body, made by JavaScript
- Do not put a table of contents in the body: two tables of contents spoil the look. On a narrow screen or without JavaScript, the reader scrolls with no table of contents

#### Briefing

- A form for presenting, where one slide is one screen. It is published as an artifact, so the Artifact rules apply as they are
- It is a layer on top of the base layer, not a rewrite of it. It adds no new color or typeface, and no new table, chip, tile grid, callout, blockquote or code. Only the sizes change with the screen width
- It defines four new elements. Deck is the sideways scroller that holds the slides, Slide is one slide, Eyebrow is the position line at the top of a slide, and Deck Bar is the band fixed to the bottom of the screen. The band holds a list of Segments, one for each slide, and the page number, and each Segment is a link to its slide. The markup is an ordered list with `aria-current` on the current segment: it is a list of slides with the current one marked, so the meaning fits
- A two-column comparison box is not a new element but a Card Grid fixed to two columns. Do not give it a name of its own
- Fix the band to the screen. Page numbers placed on each slide with an absolute position would move sideways with the slides and fly around on every turn
- The current segment uses the link token. The segment really is a link, so there is no reason for a new color. Do not use the category colors: they tell chart series apart, and the current segment is not a series
- On narrow screens (below 640px), hide the segments and keep only the current slide name and the page number. Past ten slides, one segment becomes too narrow for any text
- In print, undo the sideways layout, put one slide on each page, and leave out the band
- It breaks only two base rules. Every other rule applies as it is:
  - It breaks the 700px body width of Layout. A slide uses the full screen width and only the inner box is 980px, but paragraphs keep 65ch, so a line stays a width the eye can follow, which was the aim of the original rule
  - The ban on hero headers in Layout does not cover the cover slide. In a medium where one slide is one screen, that is what the first slide does, and it holds no more than the h1 and the meta line. Once a picture or a gradient goes on it, it is a hero
- JavaScript only builds the band, follows the current slide, and turns slides with keys and the wheel. The band is not written in HTML: slide names would then be written in two places, the slide and the band, and there would be two sources. Read from the slides, there is one source. CSS alone cannot do it: scroll-driven animation gives only a ratio, and `:target` reacts only to clicks and misses swipes. Without JavaScript there is no band, and the position line at the top of each slide and scrolling sideways by hand keep the document readable
- How much goes on one slide is not set here. When a slide overflows, it scrolls down inside the slide, and that is as far as this document goes. The amount is judged where the briefing is made

### Wiki

- A wiki page has three columns. The body stays 700px in the center as in Layout, the Sidebar, a list of every wiki page, goes in the left margin, and the Floating TOC of the page goes in the right margin. The whole site on the left and this page on the right is what most documentation sites do, so it reads without explanation. The wiki layer is `wiki/`
- Build the Sidebar as static HTML from the folder structure at build time. The markup is `details` inside `nav`, with a `summary` and nested `ul` inside. Pages are links, and folders are names that are not links (`span`). The link of the page you are on has `aria-current="page"`. There is no JavaScript
- It looks like the Floating TOC: muted text, a left line in the border color, and the page you are on in the body text color with a link blue line. There are no new colors. Levels show only by the left padding of the text, and the line stays one line. Folders go at most three levels deep, the same limit as List
- The two side columns are 210px each, 22px outside the body, so all three columns fit at 1164px. The breakpoint is 1200px, the same as the Floating TOC, so both side columns appear and go together
- Below 1200px the TOC goes away and the Sidebar moves under the body. Scrolling can stand in for the TOC, but without the Sidebar the only way to other pages is the links in the body. It does not move above the body because, as the pages grow, every visit would pass the list before reaching the body
- Under the body, the Sidebar is a closed Details. On wide screens, hide the summary line and show the list even when it is closed. In browsers that do not support `::details-content`, which opens a closed details with CSS alone, it stays a closed Details on wide screens too, and a click on the summary line opens it. Width alone decides this, so no JavaScript is needed

### PDF

- An A4 document written as one HTML file and exported with macOS WebKit. The PDF layer is `pdf/`: `pdf.css` sets the sizes and spacing, `pdf.js` breaks the pages, `ExportPDF.swift` exports, and `CheckPDF.swift` checks

#### Look

- The fonts are Apple's system fonts: the system font for English, Apple SD Gothic Neo for Korean, and the system monospace font for code. A PDF goes out under the developer's name, so it must read as made by a person, even in parts that are not words, such as the fonts
- Sizes and spacing are the same in every PDF. Do not change them with a document's CSS: when each document is a little smaller, they stop looking made by the same person
  - Page margins: top 12mm, left and right 12.4mm, bottom 14mm. The page number goes at the right of the bottom margin
  - Headings: h1 28px, h2 24px, h3 17px
  - Body and lists: text 14px, line height 22px
  - Tables: text 12px, line height 18px, cell padding 6px
  - Muted text, footnotes, timelines: text 11px, line height 17px
- Print light colors and light diagrams even when the system uses the dark theme

#### Diagrams

- Follow Diagram under Document elements as it is, and fit only the width to the paper
- The width is at most 699px on a portrait page and 1028px on a landscape page. In two columns, it is at most the column width
- For a document that is also read on screen, the width is at most 660px

#### Page breaks

A unit is one `section` directly under the body. These steps keep the first line of a unit from staying alone at the bottom of a page, and its last line or two from falling alone onto the next page.

1. Do not cut a unit that fits on one page. When it does not fit in the space left, move the whole unit to the next page.
2. When a unit is a little longer than a page, shrink the spacing of that unit only, 1px at a time, and stop as soon as it fits. Shrink at most 2px: more, and the lines look stuck together. Body text shrinks its line height, and tables shrink their line height and the top and bottom cell padding together. Do not shrink the text size, letter spacing, scale or page margins.
3. When it still does not fit, go back to the default spacing and move whole tables or paragraphs to the next page one at a time, starting from the last. A list counts each top item as one paragraph. A heading, and a bold name line above a table or a list, moves together with what is right under it. Rejected: moving the large blocks grouped by headings first, because the earlier page can end up nearly empty.
4. Close tables on every page. Split only a table longer than a page, between rows where it stands, and repeat the header row on the next page. When only a row or two are left on the last page, try to pull them onto the page before by shrinking the spacing of the whole table as in the second step.
5. Two columns fill the left column first, then move on to the right column. Do not move content out of the left column even when the right column is empty. Write a table that continues as one table in HTML: the tool splits and closes it where the column breaks.
6. When a long unit adds pages, look at the content first. Cut repeated meaning, then extra space, then element size, then choose representative cases. The developer decides whether the page count changes.

#### Footnotes

- Put footnotes in one column at the bottom of the same page as the numbered text. Do not attach them right after the text. On a portrait page they go on the left, and on a landscape page in the place of the right column, even when the body has one column
- Number them in order of appearance from 1 on each page. The tool numbers them again after it breaks the pages, whatever the numbers in the HTML
- Do not add links back to the text (↩)

#### Tools

```sh
swift pdf/ExportPDF.swift <HTML> <PDF> <portrait|landscape>
swift pdf/CheckPDF.swift <PDF> <page count> <portrait|landscape> <folder for images>
```

- `ExportPDF.swift` reads `elements/design.css` and `pdf/pdf.css` from this repository and applies them. The HTML does not need to load them, and a repository that uses them keeps no copy. A layout that only one document uses stays in that repository's CSS
- It prints where it shrank the spacing or moved content to the next page, and the design commit it used. Write that commit down when you commit the result
- When content could go missing, it makes no PDF and reports where: content that does not fit on one page, content wider than the page, content outside a `section`, a footnote with no number in the text, and images or CSS that failed to load
- Make everything that goes in one PDF as one HTML file and export it at once. Do not join PDFs exported separately: the page numbers start again from 1
- `CheckPDF.swift` checks the page count, the size and orientation, and pages with no text. For each page it leaves a full image and an image of the right edge at four times the size. A person looks at every page image: a machine cannot tell whether a page break is awkward
- Rejected: Chrome's `--print-to-pdf`. It splits Apple SD Gothic Neo text in the middle of words, so words cannot be found in the PDF
- Rejected: WebKit's print function (`printOperation`). It turns two columns into one, and drops content that overflows with no error

### GitHub

- GitHub removes the `style` and `class` attributes when it renders Markdown. So the whole visual layer becomes GitHub's: the body and code fonts are GitHub's system stack, and light and dark are GitHub's themes. IBM Plex and the iOS system colors have no place, and only structure and meaning remain. The results below were checked on the HTML that the GitHub Markdown API actually returned
- Kept as they are: blockquote, callout (GFM alerts), table (with colspan and align), strikethrough for done items, Highlight `mark`, Label `kbd`, mermaid diagrams, Details, heading anchors (GitHub makes them), footnotes, dividers, images (GitHub wraps them in a link to the original). Code blocks are kept too, but the highlighting uses GitHub's palette and the language label does not show
- Five elements step down:
  - Progress Bar: the `progress` tag is removed, so keep only the number. The rule already says to show the number, so no information is lost
  - Chart: becomes a table of labels and numbers. The reason a table was rejected, that grid lines get in the way of comparing bars, goes away when there are no bars
  - Muted: `small` is removed, so move it to a footnote. The aim, stepping back one level, is the same
  - Tile Grid: `dl` survives, and only the box goes
  - Timeline: stays an ordered list with dates
- Cannot be used: Chip, Card Grid (`article` is removed), the category and meaning colors in general, and the line break rule in Typography: there is no way to stop GitHub from breaking Korean between syllables. Rejected: shields.io badge images in place of chips, because they are an outside dependency, which the principles rule out
- It is no accident that the elements that follow the principles nearly all pass. GitHub's filter removes made-up classes, inline styles and extensions outside the standard, which points the same way as the two principles in Document elements. That is also why the chip, the one accepted exception, is the first to drop
