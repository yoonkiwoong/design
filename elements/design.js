// The shared layer's script. A document stays whole without it and loses only the code colors and the heading anchors.
// It also runs without type="module", because a browser does not load a module file in a page opened from disk.
// So it has no import or export, and its outermost names must not clash with those in toc.js.

// A minimal highlighter: it colors only four tokens (comments, strings, numbers, keywords) in pre[data-lang].
// It reads textContent and builds DOM nodes again, so nothing needs escaping.
const KEYWORDS = {
    python: new Set("def return for in if elif else while class import from as with try except finally lambda pass break continue not and or is None True False yield raise assert del".split(" ")),
    javascript: new Set("const let var function return for in of if else while class import from export as try catch finally throw new typeof instanceof this null undefined true false async await switch case break continue default do delete void yield extends super".split(" "))
};
const TOKEN_PATTERNS = {
    python: /(#.*)|((?:[fbru]{1,2})?(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_]\w*)\b/g,
    javascript: /(\/\/.*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_$][\w$]*)\b/g
};

function tokenClass([, comment, string, number, word], keywords) {
    if (comment) return "token-comment";
    if (string) return "token-string";
    if (number) return "token-number";
    return keywords.has(word) ? "token-keyword" : null;
}

for (const code of document.querySelectorAll("pre[data-lang] > code")) {
    const language = code.parentElement.dataset.lang;
    if (!TOKEN_PATTERNS[language]) continue;
    const source = code.textContent;
    const fragment = document.createDocumentFragment();
    let end = 0;
    for (const match of source.matchAll(TOKEN_PATTERNS[language])) {
        const className = tokenClass(match, KEYWORDS[language]);
        if (!className) continue;
        const token = document.createElement("span");
        token.className = className;
        token.textContent = match[0];
        fragment.append(source.slice(end, match.index), token);
        end = match.index + match[0].length;
    }
    fragment.append(source.slice(end));
    code.replaceChildren(fragment);
}

// Heading anchors. A real link (the icon) carries the standard path: the keyboard, screen readers and right-click copy.
// Going to the section by pressing anywhere on the heading is an extra. A real link inside a heading comes first.
// The icon of a pressed heading stays visible, so a second tap can copy on a touch device, which has no hover.
// It is a mark on the pressed heading, not a hover rule, so the first tap is not lost to a hover.
//
// CHECK_ICON is Lucide circle-check. ISC License, Copyright (c) 2026 Lucide Icons and Contributors.
// Permission to use, copy, modify, and/or distribute this software for any purpose with or without
// fee is hereby granted, provided that the above copyright notice and this permission notice appear
// in all copies. THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES.
const LINK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/></svg>';
const CHECK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/></svg>';
const COPIED_MILLISECONDS = 1500;
const isEnglishPage = document.documentElement.lang.startsWith("en");

for (const heading of document.querySelectorAll("h2[id], h3[id]")) {
    const anchor = document.createElement("a");
    anchor.className = "anchor-link";
    anchor.href = "#" + heading.id;
    anchor.setAttribute("aria-label", isEnglishPage ? "Link to this section" : "이 절의 링크");
    anchor.innerHTML = LINK_ICON;
    heading.append(anchor);
}

// The change of icon shows only on screen, so a status region tells screen readers the same thing
const copyStatus = document.createElement("span");
copyStatus.className = "anchor-status";
copyStatus.setAttribute("role", "status");
document.body.append(copyStatus);

function showCopied(anchor) {
    anchor.innerHTML = CHECK_ICON;
    anchor.classList.add("copied");
    copyStatus.textContent = isEnglishPage ? "Link copied" : "링크 복사됨";
    clearTimeout(anchor.copiedTimer);
    anchor.copiedTimer = setTimeout(() => {
        anchor.innerHTML = LINK_ICON;
        anchor.classList.remove("copied");
        copyStatus.textContent = "";
    }, COPIED_MILLISECONDS);
}

document.addEventListener("click", (event) => {
    const anchor = event.target.closest(".anchor-link");
    if (anchor && navigator.clipboard) {
        const url = location.origin + location.pathname + anchor.hash;
        navigator.clipboard.writeText(url).then(() => showCopied(anchor), () => {});
    }
    const heading = event.target.closest("h2[id], h3[id]");
    if (!heading || event.target.closest("a")) return;
    location.hash = heading.id;
    for (const shown of document.querySelectorAll(".anchor-link.shown")) shown.classList.remove("shown");
    heading.querySelector(".anchor-link").classList.add("shown");
});
