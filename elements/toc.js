// Floating TOC: made from h2 and h3, and shown on the right. design.css decides from which width.
// It is apart from design.js, because a page that loads design.js does not always want a floating TOC.
// It also runs without type="module", so it has no import or export, and its outermost names must not clash with those in design.js.
//
// The current section is the last heading past the reading line. The reading line is scroll-padding-top below the top
// of the screen: just under the header on the blog, where the header stays at the top, and the top of the screen in an artifact.
// Rejected: IntersectionObserver on the top quarter of the screen. It tells only the order in which headings came in,
// so pressing an h2 marked the h3 that came in with it.
const tocHeadings = [...document.querySelectorAll("h2[id], h3[id]")];
const tocLinks = new Map();
let currentLink = null;
let isUpdateScheduled = false;
// The address of the last pressed heading, once the reader has scrolled away from it
let leftHash = null;
let wasAtBottom = false;

// A heading reached by a link stands on the reading line, but it can stop a fraction of a pixel below it
const READING_LINE_TOLERANCE = 2;

function addToc() {
    const toc = document.createElement("nav");
    toc.className = "toc";
    toc.setAttribute("aria-label", document.documentElement.lang.startsWith("en") ? "Contents" : "목차");
    for (const heading of tocHeadings) {
        const link = document.createElement("a");
        link.href = "#" + heading.id;
        link.textContent = heading.textContent;
        if (heading.tagName === "H3") link.className = "toc-h3";
        toc.append(link);
        tocLinks.set(heading, link);
    }
    document.body.append(toc);
}

function findCurrentHeading() {
    // scroll-padding-top is "auto" when it is not set, which is no number
    const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const readingLine = scrollPadding + READING_LINE_TOLERANCE;
    const firstAhead = tocHeadings.findIndex((heading) => heading.getBoundingClientRect().top > readingLine);
    const passedIndex = (firstAhead < 0 ? tocHeadings.length : firstAhead) - 1;

    const isAtBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1;
    if (wasAtBottom && !isAtBottom) leftHash = location.hash;
    wasAtBottom = isAtBottom;
    // At the end the page cannot scroll further, so a pressed heading may stay below the reading line. Mark it anyway.
    // Scrolling away ends that, so a reader who comes back to the end by scrolling sees the section being read.
    if (!isAtBottom || location.hash === leftHash) return tocHeadings[passedIndex];
    let pressedId = "";
    try {
        pressedId = decodeURIComponent(location.hash.slice(1));
    } catch {} // An address such as #50% cannot be decoded, and no heading was pressed
    const pressedIndex = tocHeadings.indexOf(document.getElementById(pressedId));
    return tocHeadings[Math.max(passedIndex, pressedIndex)];
}

function updateToc() {
    isUpdateScheduled = false;
    const link = tocLinks.get(findCurrentHeading());
    if (link === currentLink) return;
    currentLink?.removeAttribute("aria-current");
    link?.setAttribute("aria-current", "true");
    currentLink = link;
}

function scheduleTocUpdate() {
    if (isUpdateScheduled) return;
    isUpdateScheduled = true;
    requestAnimationFrame(updateToc);
}

function markPressedHeading() {
    leftHash = null;
    scheduleTocUpdate();
}

// With a single h2 there is no other section to go to
if (tocHeadings.length > 1 || tocHeadings[0]?.tagName === "H3") {
    addToc();
    window.addEventListener("scroll", scheduleTocUpdate, { passive: true });
    window.addEventListener("resize", scheduleTocUpdate);
    // Pressing a heading that already shows at the end does not scroll, and pressing the same one again does not change the address
    window.addEventListener("hashchange", markPressedHeading);
    document.addEventListener("click", (event) => {
        if (event.target.closest(".toc a, h2[id], h3[id]")) markPressedHeading();
    });
    updateToc();
}
