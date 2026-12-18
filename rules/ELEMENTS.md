# Elements

- Every element that blog posts, artifacts, wiki pages and PDF documents use, with a live example of each

## Principles

- Show what Markdown syntax has with its standard HTML mapping
- Show what Markdown lacks with a standard HTML element of the same meaning
- Elements are in three groups by what they do: Text, Information and Navigation. Within a group, put elements in the order artifacts use them most
- Colors come last, outside the groups, because every element uses them

## Text

Elements that make up text, used inside sentences and paragraphs.

### List

Ordered lists go decimal → lower-alpha → lower-roman, and unordered lists go disc → circle → square. Nested lists indent 16px, the 1em that a marker and its gap take: the safe lower limit. The top level sets its 40px too, so that the markers still show where a host page resets list styles. Use at most three levels. When a fourth level seems needed, the structure is the problem: make the top items headings, or rebuild it as a table.

- 가입 흐름 검증
  - 이메일 인증
    - 인증 링크 만료 경계 시각
  - 소셜 로그인
- 결제 상태 전환 검증

### Checklist

A done item is the rendering of GFM strikethrough `~~완료~~`: it maps to the standard `del` element and takes the muted color. An open item stays plain. Rejected: the native widget of a GFM checkbox (`- [ ]`). The OS draws it, so it does not match the type of the document.

- ~~스테이징 배포 확인~~
- ~~검수 계정 8종 준비~~
- 해외 IP 접속 수단 확보

### Code

Inline code such as `verify_email_token()` has a background color only, and a block has a background color and a 1px border. Highlighting colors four tokens only (keywords, strings, numbers, comments), and the language label comes from the info string of the fence and shows at the top right.

The highlighting in this document is not spans planted by hand: a small script at the end of the document (about 40 lines, no outside library) adds it when the page runs. The source has only `data-lang` and plain code. With JavaScript off, the code falls back to one color.

```python
# 재시도 임계값: spec 문구는 "약 2분", 코드 기본값은 60초 (R-007)
RETRY_THRESHOLD_SECONDS = 60

def can_retry(elapsed_seconds):
    return elapsed_seconds >= RETRY_THRESHOLD_SECONDS
```

- Every token color is an Apple standard color (systemPurple, Red, Blue, Gray), with the same palette for every language
- An outside highlighter would be the biggest dependency, so the script is written by hand. The source stays clean, and without JavaScript the code falls back to one color
- Rejected: spans written into the source by hand. They clutter the source
- The language label follows the CommonMark info string. The top padding of the block makes room for it, so it does not cover the first line

### Blockquote

A background color and a 4px line on the left. Three uses are allowed: quoting a source (its real meaning), a callout (the version in a meaning color), and the meta block at the top of a document (facts from other documents, such as the source spec or the code it is based on). Do not use it to stress your own sentence (a pull quote): that breaks the meaning of the element, "another source". Stress belongs to `strong`, Highlight and Callout.

> spec 4.2절 — "결제 실패 시 사용자는 동일 화면에서 다른 수단으로 3회까지 재시도할 수 있다."

### Callout

Use it to give a state by putting a meaning-color line on the blockquote shape. It is a kind of blockquote, not a new shape.

> [!WARNING]
> **확인 필요: 재시도 허용 횟수**
> spec은 3회, 구현은 2회. 기획 변경인지 구현 누락인지 확인 대기 중.

- Only the left line takes a meaning color. There are four types: Success, Warning, Fail and Info (blue)
- The markup is `blockquote`. It matches both the rule that a callout is a kind of blockquote and the structure of GFM alerts (`> [!WARNING]`)
- Rejected: going back to a `div`, as GitHub renders it. The standard mapping of the `>` syntax is blockquote, so the first principle wins. A callout may hold your own sentences without misuse, because the `[!TYPE]` marker declares the meaning in a dialect structure
- There are no colors only for callouts: they reuse the meaning colors. GFM mapping: NOTE and TIP → Info, WARNING and IMPORTANT → Warning, CAUTION → Fail
- Do not make a fifth type (the place of purple). Four colors is the common practice everywhere, and colors stay minimal
- Use them sparingly. When they multiply, they have all become body text

### Muted

Information that you may read or skip steps back one level. The renderer adds it to the document meta line, and in the middle of the text you write it with the `small` element, <small>like this: the HTML standard element for side comments.</small>

- The color is systemGray #8E8E93 in both themes, because every color except the soft tones is an Apple standard color
- A side note in the text maps to `small`: the clearest case of the second principle

### Footnote

Move sources and long side notes into footnotes.[^1] The form has the same structure as the GFM extension syntax `[^1]`: a superscript link and a list at the end of the document.

- It follows how GFM footnotes render (`sup`, a link and a list at the bottom). It is not core Markdown, but GFM, Pandoc and Obsidian agree on it

### Label

Use it when the text names something seen in the UI, such as a key, a button or a menu: <kbd>Space</kbd>, <kbd>Esc</kbd>, <kbd>알림 켜기</kbd>.

- It is the standard `kbd` element, with its definition widened to every UI label: a button on screen is, like a key cap, "the name of a thing you press". In Korean, write "라벨", not "레이블"
- Corners of 5px, the one radius of the system

### Highlight

Use it to point at a phrase in a source, with the `mark` element, as in <mark>만료 24시간 전 이메일 발송</mark>. The background is systemYellow (both themes), and the text is black. A highlighter carries stress through lightness, not hue, so it shows fully for color vision differences too.

- Rejected: pastel yellow #FFE373. Its lightness contrast with white was 1.24:1, faint for everyone. Reusing the system color #FFCC00 also leaves one less derived value

### Divider

Draw it with `---` where the context changes in a long text. 1px in the border color, with 2em of space above and below. The line below is the live example.

---

- It is the standard `hr` mapping
- Use it only where a boundary between pieces of information is really needed. Do not use it between list items: the items already split the information
- No line under h2. Sections are split by the space above them, and only the divider draws lines

## Information

Elements that show information that reads faster as a shape than as a sentence, such as numbers, states and flows.

### Table

The element used most. 1px cell borders, the header row in the quote background, and 5px outer corners.

| 케이스 | 플랫폼 | 결과 | 비고 |
|---|---|---|---|
| 회원 가입 — 이메일 인증 | <span class="chip tag">iOS</span> <span class="chip tag">Android</span> | <span class="chip ok">PASS</span> | — |
| 비로그인 진입 시 노출 화면 | <span class="chip tag">Web</span> | <span class="chip warn">확인 필요</span> | spec 1-4와 2-5 서술 충돌 (G-009) |
| 정기 결제 전환 영수증 | <span class="chip tag">qa</span> | <span class="chip fail">FAIL</span> | `receipt_id` null |

- Cell padding is 8–12px
- Wrap a wide table in `table-scroll` so that it does not go past the body width
- The outer corners follow the radius rule of the Information group. `border-collapse: collapse` ignores the radius, so the table uses `separate`, and the inner lines are drawn only on the right and bottom of each cell

### Chip

A state chip has text in a meaning color with a border in the same color, and a category chip (tag, platform, environment, version) is gray. It is the only body element with no matching standard HTML element.

상태: <span class="chip ok">PASS</span> <span class="chip warn">확인 필요</span> <span class="chip fail">FAIL</span> <span class="chip info">참고</span>

분류: <span class="chip tag">iOS</span> <span class="chip tag">Android</span> <span class="chip tag">Web</span> <span class="chip tag">qa</span> <span class="chip tag">v5.2.0</span>

- There are two kinds, state and category. The state chip is a pill, as in the state chips of Jira
- Rejected: colored text alone. The text already carries the meaning, but it does not match how team tools show states
- 2px of vertical margin, so that chips that wrap onto several lines on a narrow screen do not touch

### Tile Grid

Write summary numbers as a tile grid. The markup is `dl` (the standard element for label and value pairs), in a box with the quote background.

<dl class="stat-tiles">
<div><dt>TC 합계</dt><dd>86</dd></div>
<div><dt>P0</dt><dd>15</dd></div>
<div><dt>Gap</dt><dd>25</dd></div>
<div><dt>커버리지</dt><dd>100%</dd></div>
</dl>

- Rejected: a line of numbers in the text with no box. Side by side, the tile grid was easier to see
- Corners of 5px, the one radius of the system

### Card Grid

For independent units of content side by side. It maps to `article`. Data where column alignment matters goes in a table, not in cards.

<div class="cards">
<article>
<p class="card-title"><strong>가입</strong></p>
<p>이메일, 소셜 로그인, 초대 링크</p>
<p><span class="chip ok">PASS</span></p>
</article>
<article>
<p class="card-title"><strong>결제</strong></p>
<p>카드 등록, 재시도, 영수증 발급</p>
<p><span class="chip warn">확인 필요</span></p>
</article>
<article>
<p class="card-title"><strong>알림</strong></p>
<p>수신 동의, 야간 발송 제한</p>
<p><span class="chip fail">차단</span></p>
</article>
</div>

- `article` is a proper standard mapping, and the role of a card is different from that of a table
- Corners of 5px, the one radius of the system

### Progress Bar

The progress of one value. It is the standard `progress` element itself, and it always shows the number next to it.

<p class="progress-line"><progress value="42" max="86"></progress> <span>42/86 실행 <small>(49%)</small></span></p>

- Strip the native widget look and paint it with system tokens. The vendor pseudo-elements are not standard, but they are the only way to keep the standard element
- Put the bar and the number in one flex line, so that the number does not wrap on a phone
- The bar fills the body width, as a chart does: the longer the bar, the easier the ratio is to read
- Corners of 5px, the one radius of the system

### Chart

A chart is a set of progress bars. Each row is "label + bar + number", and the bar length is the ratio to the largest value. The markup is `dl`, and grid only lines up the columns.

**우선순위별 TC 수** <small>단위: 개</small>

<dl class="chart">
<dt>P0</dt><dd><progress value="15" max="63"></progress></dd><dd>15</dd>
<dt>P1</dt><dd><progress value="63" max="63"></progress></dd><dd>63</dd>
<dt>P2</dt><dd><progress value="8" max="63"></progress></dd><dd>8</dd>
</dl>

When the rows are different series, use the Color Cycle in its order. Below, all seven cycle colors are used. Bars for the categories of one measure, like P0, P1 and P2 above, use one color by default. Coloring each bar differently is the "rainbow bar" mistake, where color adds no information: split the colors only when each row is a series of its own.

**플랫폼별 검수 처리** <small>단위: 건</small>

<dl class="chart">
<dt>iOS</dt><dd><progress value="32" max="32"></progress></dd><dd>32</dd>
<dt>Android</dt><dd><progress class="s2" value="27" max="32"></progress></dd><dd>27</dd>
<dt>웹</dt><dd><progress class="s3" value="21" max="32"></progress></dd><dd>21</dd>
<dt>데스크톱</dt><dd><progress class="s4" value="17" max="32"></progress></dd><dd>17</dd>
<dt>API</dt><dd><progress class="s5" value="12" max="32"></progress></dd><dd>12</dd>
<dt>어드민</dt><dd><progress class="s6" value="9" max="32"></progress></dd><dd>9</dd>
<dt>인프라</dt><dd><progress class="s7" value="5" max="32"></progress></dd><dd>5</dd>
</dl>

- Several series take the Color Cycle in its order, with a legend. Trend lines and pies are outside the scope
- Rejected: inline SVG drawn by hand, and a table. Grid lines get in the way of comparing bar lengths, and standard elements carry the same information
- Rejected: `meter`. Browsers paint it green and yellow on their own, which clashes with the meaning colors

### Timeline

Points or periods in order, laid out across. It is an ordered list (`ol`) with `time` elements. The body width is split equally by the number of items, with a dot at the left end of each cell. The line runs only from the first dot to the last.

<ol class="timeline">
<li><time datetime="2026-10">2026.10</time>기획 확정</li>
<li><time datetime="2026-11">2026.11</time>기능 동결</li>
<li><time datetime="2026-12">2026.12</time>QA·베타 공개</li>
<li><time datetime="2027-01">2027.01</time>정식 출시</li>
</ol>

- Rejected: a vertical timeline. It holds the same information as an ordered list and is only longer. A horizontal timeline holds the same information too, but folds the whole flow into one line seen at a glance
- Grid splits the cells by the number of items. The count is not written in an inline style, so nothing is lost on GitHub
- Both ends are closed. An open left end reads as a missing earlier part, and an open right end as still going. Write in words that something is still going
- The dot is soft tone Blue, the same blue as Progress Bar and Chart. Rejected: the link blue, which makes the dot look like something to press

### Diagram

Draw flows and state changes by writing the positions of boxes, lines and text directly in SVG. The live example is [elements/examples/diagram.html](../elements/examples/diagram.html). When you finish drawing, run `swift elements/CheckDiagram.swift <file>` to find overlapping text.

- Put it inside the page and take the colors from tokens: one copy serves light and dark, and it follows the fonts of the page
- On a narrow screen it scrolls sideways. Shrunk to fit the width, its text cannot be read on a phone
- Rejected: mermaid. Lines that go back curve and cross, and the blog had to draw it in a browser at deploy time and embed the fonts
- Rejected: a tool that draws for you. A check tool finds only the overlaps that come from coordinates written by hand

### Image

Insert it with `![description](path)`. When it is wider than the body, it shrinks and keeps its ratio. The height is at most 480px, in the center. Do not leave the alt text empty.

![토비가 퀼팅 천으로 된 강아지 집의 동그란 문 밖으로 얼굴을 내밀고 있다](../elements/examples/toby.jpg)

- It is the standard `img` mapping (`max-width: 100%`, `height: auto`)
- No caption: Markdown syntax has none
- The 480px limit keeps a tall photo from taking a whole screen. Space opens on both sides as it shrinks. Corners of 5px

## Navigation

Elements that let the reader move inside the document or choose how much to read.

### Details

Fold long appendices, logs and sources with `<details>`. It is a standard HTML element, so it works without JavaScript, and a viewer that does not support it shows it open.

<details>
<summary>Gap 리포트 25건 중 우선 항목</summary>
<p><strong>G-020</strong> <span class="chip fail">필요 (우선)</span> — 비밀번호 재설정 세 갈래가 "이메일 링크 접근 시" 항목 아래에 묶여 있다. 일반 로그인 경로의 인증 시점을 테스트 착수 전에 확정해야 한다.</p>
</details>

### Floating TOC

On wide screens a table of contents of h2 and h3 stays to the right of the body (widen the window on this document to see the live example). The section being read is marked, and pressing an item goes to that section. The text is Muted, the line is Border, and the mark is Text and Link: all reused, so there is no new color.

- It shows only on screens 1200px wide or wider
- JavaScript makes it from h2 and h3. Without JavaScript there is no table of contents, and the body stays whole
- There is no table of links at the top of the body: two tables of contents spoil the look. On a narrow screen or without JavaScript, the reader scrolls with no table of contents
- The current section is the last heading past the reading line. The reading line is `scroll-padding-top` below the top of the screen, so it also works on the blog, where the header stays at the top. At the end of the page the last heading is marked, and when a heading in between was pressed, that heading is marked. Back at the top, nothing is marked
- Rejected: IntersectionObserver. It tells only the order in which headings came into the top quarter of the screen, so pressing an h2 marked the h3 that came in with it, and on a tall screen the last heading was never marked, even at the end

### Sidebar

A list of every wiki page. On wide screens it stands to the left of the body, a mirror of the Floating TOC, and on narrow screens it moves under the body as a closed Details. The page you are on is marked. It looks like the Floating TOC, so there is no new color. It exists only in the wiki, so this document has no live example.

```html
<nav class="sidebar" aria-label="위키 페이지">
  <details>
    <summary>위키 페이지</summary>
    <ul>
      <li><a href="/">처음</a></li>
      <li><span>검수</span>
        <ul>
          <li><a href="/qa/login/">로그인</a></li>
          <li><a href="/qa/payment/" aria-current="page">결제 상태 전환</a></li>
        </ul>
      </li>
    </ul>
  </details>
</nav>
```

- It is built at build time as static HTML from the folder structure, so there is no JavaScript. Pages are links, folders are names (`span`), and the page you are on has `aria-current="page"`
- It is fixed to the left of the body at 1200px and wider, the same breakpoint as the Floating TOC, so both columns appear and go together
- On narrow screens it goes under the body. Above the body, every visit would pass a list that grows with the pages before reaching the body
- Folders go at most three levels deep, the same limit as List
- Under the body it is a closed Details. On wide screens the summary line is hidden and `::details-content` shows the list open. A browser that does not support it keeps a closed Details on wide screens too, and a click opens it

### Heading Anchor

The h2 and h3 of this document are the live example. Hovering over a heading shows an icon (a real link), and clicking or tapping anywhere on the heading goes to that section.

- Hybrid: the real link carries the standard path (keyboard, screen readers, right-click copy), and the heading carries the large click target (a JavaScript enhancement). The heading is not wrapped in a link, because Reader mode would render the heading as a link
- The icon is an inline SVG, not a CDN icon
- The icon is always in the DOM and shows by opacity. Adding and removing it on hover shook the underline
- Hover shows the icon only under `@media (hover: hover)`. Touch devices (iOS WebKit) took the first tap as a hover and needed two taps
- Pressing the icon goes to the section and copies its address to the clipboard. Once it is copied, the icon turns into a check in a circle (Lucide circle-check) for 1.5 seconds, and screen readers hear "링크 복사됨". The color stays the icon color: the change of shape alone says it was copied
- Rejected: a square check, which reads as a form checkbox. Apple's SF Symbols are licensed for Apple platforms only and cannot be used on the web, so only their shape was a reference
- Pressing a heading goes to it and keeps its icon visible, so a second tap copies on a phone too, as on a computer. It is a mark on the pressed heading, not a hover rule, so the two-tap problem does not come back
- The icon is one Muted color in every state, and the focus ring takes the icon color too. The underline on the heading text shows that it can be pressed: the heading itself is the large click target, and an SVG icon gets no text underline

## Colors

Use as few colors as you can. For a new use, reuse a token from the layers below instead of adding a color. Adding to the palette is the last resort. There are four layers: the base, four gray roles, six Apple primaries, and seven soft tones, the only derived layer.

### Base

| Name | Light | Dark |
|---|---|---|
| Background | `#FFFFFF` | `#000000` |
| Text | `#000000` | `#FFFFFF` |

### Grays

There are four roles. Surface, line and text are different jobs on different grounds, so they cannot be one gray. The text gray must be read, so it is the darkest. The surface is just light enough to tell from the background. Lines have two steps, by their ground: on the white background, or on a gray surface.

| Name | Job | Light | Dark |
|---|---|---|---|
| Muted | secondary text (meta, table of contents, category chips, done items) | `#8E8E93` | `#8E8E93` |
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

<small>On a white background they have less than 3:1 contrast, so a visible label (the number next to it) must go with them. Past seven, start again from Blue, but first try grouping or rebuilding as a table. A chart that shows states maps straight to the meaning colors instead of this cycle.</small>

- The soft tones spread lightness and saturation with colors outside the rainbow (Teal, Pink, Amber), as industry palettes do, and pass every check in light and dark. Color names are written in English
- Rejected: pastels made of each primary with 45% white, and seven rainbow colors in an order of opposite colors. Both failed the checker: green and orange were ΔE 6.1 apart for red-green color blindness, red and purple ΔE 14.4 for normal vision, and all had less than 3:1 contrast on white. A rainbow uses only the hue axis, so it is weak for color vision differences

[^1]: 커버리지 100%는 "추출한 조건은 모두 덮었다"는 뜻이지 spec 전체를 덮었다는 보증이 아니다.
