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
// The two icons are link-outline and checkmark-circle-outline from elements/icons/. They are written here, not read
// from the files, because the script draws them in the page. Keep them the same as the files.
// Ionicons 7.1.0. MIT License, Copyright (c) 2015-present Ionic (http://ionic.io/). The license is in elements/icons/LICENSE.
const LINK_ICON = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" class="ionicon" viewBox="0 0 512 512"><path d="M208 352h-64a96 96 0 010-192h64M304 160h64a96 96 0 010 192h-64M163.29 256h187.42" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="36"/></svg>';
const CHECK_ICON = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" class="ionicon" viewBox="0 0 512 512"><path d="M448 256c0-106-86-192-192-192S64 150 64 256s86 192 192 192 192-86 192-192z" fill="none" stroke="currentColor" stroke-miterlimit="10" stroke-width="32"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32" d="M352 176L217.6 336 160 272"/></svg>';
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
