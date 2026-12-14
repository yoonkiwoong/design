// PDF 층 스크립트 — ExportPDF.swift가 WebKit 안에서 부른다. 꼭지를 A4 쪽에 나눠 담는다. DESIGN.md 'PDF에서 다른 것'.
// WebKit의 인쇄 기능에 쪽 나눔을 맡기지 않는 이유: 두 단을 한 단으로 바꾸고, 넘친 내용을 오류 없이 버린다.
// 요소는 복제하지 않고 옮긴다 — 복제한 그림은 다시 불러오는 동안 높이가 0이라 쪽을 잘못 나눈다.

const MAXIMUM_TIGHTENING = 2;
// 이만큼 이하로 남은 표의 마지막 쪽은 간격을 줄여 앞쪽에 넣어 본다.
const LEFTOVER_ROWS = 2;

function composeSheets(isLandscape) {
    const adjustments = [];
    const failures = [];
    const isHeading = (element) => /^H[1-6]$/.test(element.tagName);
    const isList = (element) => /^[UO]L$/.test(element.tagName);
    const tableIn = (element) => element.matches("table") ? element : element.querySelector(":scope > table");

    // 쓸 수 있는 문서인지 먼저 본다. 넘어가면 내용이 빠진 PDF가 된다.
    const root = document.body.querySelector(":scope > main") || document.body;
    const sections = [...root.querySelectorAll(":scope > section")];
    const strays = [...document.body.childNodes, ...(root === document.body ? [] : root.childNodes)]
        .filter((node) => node !== root && !sections.includes(node) && !/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(node.nodeName))
        // design.js가 제목 앵커의 복사 알림을 body 끝에 넣는다. 글이 아니라 화면 도구다.
        .filter((node) => !(node.nodeType === Node.ELEMENT_NODE && node.matches(".anchor-status")))
        .filter((node) => node.nodeType === Node.TEXT_NODE ? node.data.trim() : node.nodeType === Node.ELEMENT_NODE);
    strays.forEach((node) => failures.push(`section 밖에 있는 내용: ${node.textContent.trim().slice(0, 40) || node.nodeName}`));
    if (!sections.length) failures.push("본문 바로 아래에 section이 없음");
    [...document.images].filter((image) => !image.naturalWidth).forEach((image) => failures.push(`불러오지 못한 그림: ${image.currentSrc || image.src}`));
    [...document.querySelectorAll("link[rel=stylesheet]")].filter((link) => !link.sheet).forEach((link) => failures.push(`불러오지 못한 css: ${link.href}`));
    if (failures.length) return JSON.stringify({ adjustments, failures });

    const sheets = document.createElement("div");
    const footnoteItems = new Map();
    const usedFootnotes = new Set();
    const columnSplits = [];
    let sheet, flow;

    document.querySelectorAll(".footnote").forEach((footnote) => {
        const items = footnote.querySelectorAll("li[id]");
        if (!items.length) return;
        items.forEach((item) => {
            item.removeAttribute("value");
            item.querySelectorAll("a").forEach((link) => { if (/^↩/.test(link.textContent.trim())) link.remove(); });
            footnoteItems.set(item.id, item);
        });
        footnote.remove();
    });

    function openSheet() {
        sheet = document.createElement("div");
        sheet.className = isLandscape ? "pdf-sheet landscape" : "pdf-sheet";
        flow = document.createElement("div");
        flow.className = "pdf-flow";
        sheet.append(flow);
        sheets.append(sheet);
        // 앞쪽은 배치가 끝났다. 비우지 않으면 새 쪽을 배치할 때 앞쪽에서 나눈 표가 다시 이어진다.
        columnSplits.length = 0;
    }

    const sheetNumber = () => sheets.children.length;
    const columnFlowOf = (section) => section.querySelector(":scope > .pdf-column-flow");
    const contentOf = (section) => columnFlowOf(section) || section;
    // 알림에 쓸 이름: 안에서 처음 나오는 글.
    function nameOf(element) {
        const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        while (texts.nextNode()) if (texts.currentNode.data.trim()) return texts.currentNode.data.trim().slice(0, 40);
        return element.tagName;
    }

    function tighten(section, pixels) {
        section.style.setProperty("--line", `${22 - pixels}px`);
        section.style.setProperty("--row", `${18 - pixels}px`);
        section.style.setProperty("--cell", `${6 - pixels}px`);
    }

    function isOverflowing() {
        const columns = flow.querySelector(".pdf-column-flow");
        return flow.scrollHeight > flow.clientHeight + 1 || (columns && columns.scrollWidth > columns.clientWidth + 1);
    }

    // 나눈 뒤에도 열 너비가 같아야 한 표로 읽힌다.
    function fixColumnWidths(table) {
        const cells = [...table.rows[0].cells];
        if (table.querySelector("colgroup") || cells.some((cell) => cell.colSpan > 1)) return;
        const group = document.createElement("colgroup");
        const total = table.getBoundingClientRect().width;
        cells.forEach((cell) => {
            const column = document.createElement("col");
            column.style.width = `${cell.getBoundingClientRect().width / total * 100}%`;
            group.append(column);
        });
        table.prepend(group);
        table.style.width = "100%";
        table.style.tableLayout = "fixed";
    }

    function emptyCopy(table) {
        const copy = table.cloneNode(false);
        const group = table.querySelector("colgroup");
        if (group) copy.append(group.cloneNode(true));
        if (table.tHead) copy.append(table.tHead.cloneNode(true));
        copy.append(document.createElement("tbody"));
        return copy;
    }

    // 각주: 이 쪽의 번호를 1번부터 다시 매기고, 그 각주만 쪽 맨 아래에 둔다.
    function placeFootnotes() {
        sheet.querySelectorAll(".pdf-footnotes").forEach((footnotes) => footnotes.remove());
        const numbers = new Map();
        const list = document.createElement("ol");
        flow.querySelectorAll('sup a[href^="#"]').forEach((reference) => {
            const id = decodeURIComponent(reference.hash.slice(1));
            if (!footnoteItems.has(id)) return;
            if (!numbers.has(id)) {
                numbers.set(id, numbers.size + 1);
                list.append(footnoteItems.get(id).cloneNode(true));
            }
            reference.textContent = numbers.get(id);
        });
        if (!numbers.size) return;
        const footnotes = document.createElement("section");
        footnotes.className = "footnote pdf-footnotes";
        footnotes.append(list);
        (flow.querySelector(".pdf-column-flow") || sheet).append(footnotes);
    }

    // 두 단: 표의 줄이 단 사이에서 갈라지지 않게 줄과 줄 사이에서 나눠 단마다 닫는다.
    function joinColumnTables() {
        while (columnSplits.length) {
            const { table, rest } = columnSplits.pop();
            table.tBodies[0].append(...rest.tBodies[0].rows);
            rest.remove();
        }
        flow.querySelectorAll(".pdf-column-flow > *").forEach((element) => { element.style.breakBefore = ""; });
    }
    function closeTablesAtColumn(columns) {
        const middle = columns.getBoundingClientRect().left + columns.clientWidth / 2;
        const columnsOf = (node) => {
            const range = document.createRange();
            range.selectNodeContents(node);
            return new Set([...range.getClientRects()].filter((box) => box.height).map((box) => box.left < middle - 1 ? "left" : "right"));
        };
        for (const child of [...columns.children]) {
            const table = tableIn(child);
            if (!table?.tBodies[0]) continue;
            const rows = [...table.tBodies[0].rows];
            const start = (table.tHead || rows[0]);
            if (!columnsOf(start).has("left")) continue;
            const index = columnsOf(start).size > 1 ? 0 : rows.findIndex((row) => columnsOf(row).has("right"));
            if (index < 0) continue;
            if (index === 0) {
                let first = child;
                while (first.previousElementSibling && belongsToNext(first.previousElementSibling)) first = first.previousElementSibling;
                first.style.breakBefore = "column";
                continue;
            }
            fixColumnWidths(table);
            const rest = emptyCopy(table);
            rest.tBodies[0].append(...rows.slice(index));
            rest.style.breakBefore = "column";
            child.after(rest);
            columnSplits.push({ table, rest });
        }
    }
    function sinkFootnotes(columns) {
        const footnotes = columns.querySelector(".pdf-footnotes");
        if (!footnotes) return;
        const frame = columns.getBoundingClientRect();
        if (footnotes.getBoundingClientRect().left < frame.left + frame.width / 2 - 1) footnotes.style.breakBefore = "column";
        footnotes.style.paddingTop = `${Math.max(0, Math.floor(frame.bottom - footnotes.getBoundingClientRect().bottom) - 1)}px`;
    }

    // 지금 쪽을 배치해 보고 다 들어가는지 돌려준다.
    function fits() {
        joinColumnTables();
        placeFootnotes();
        const columns = flow.querySelector(".pdf-column-flow");
        if (columns) closeTablesAtColumn(columns);
        if (isOverflowing()) return false;
        if (columns) sinkFootnotes(columns);
        return true;
    }

    // 제목과, 표나 목록 위의 굵은 이름 한 줄은 바로 뒤의 내용과 떨어지지 않는다.
    function belongsToNext(element) {
        if (isHeading(element)) return true;
        const next = element.nextElementSibling;
        const name = element.firstElementChild;
        return element.tagName === "P" && name?.tagName === "STRONG" && next && (tableIn(next) !== null || isList(next))
            && [...element.childNodes].every((node) => node === name || node.nodeName === "SMALL" || !node.textContent.trim());
    }

    // 맨 뒤의 표나 문단 하나를 떼어 낸다. 목록은 맨 위 항목 하나가 문단 하나다. 더 뗄 것이 없으면 null.
    function takeLastUnit(content) {
        joinColumnTables();
        content.querySelectorAll(":scope > .pdf-footnotes").forEach((footnotes) => footnotes.remove());
        const last = content.lastElementChild;
        if (last && isList(last) && last.children.length > 1) {
            const list = last.cloneNode(false);
            list.append(last.lastElementChild);
            if (list.tagName === "OL") list.start = last.start + last.children.length;
            return [list];
        }
        const unit = [last];
        while (unit[0]?.previousElementSibling && belongsToNext(unit[0].previousElementSibling)) unit.unshift(unit[0].previousElementSibling);
        if (!unit[0]?.previousElementSibling) return null;
        unit.forEach((element) => element.remove());
        return unit;
    }

    function prependUnit(units, unit) {
        const next = units[0];
        // 같은 목록에서 하나씩 떼어 낸 항목은 다시 한 목록으로 잇는다.
        if (next && isList(next) && next.dataset.pdfList && next.dataset.pdfList === unit[0].dataset.pdfList) {
            next.prepend(...unit[0].children);
            if (next.tagName === "OL") next.start = unit[0].start;
            return;
        }
        units.unshift(...unit);
    }

    function sectionLike(section, elements) {
        const copy = section.cloneNode(false);
        copy.removeAttribute("id");
        tighten(copy, 0);
        const columns = columnFlowOf(section);
        if (columns) copy.append(columns.cloneNode(false));
        contentOf(copy).append(...elements);
        return copy;
    }

    // 한 쪽보다 긴 표: 있던 자리에서 줄과 줄 사이로 나누고 쪽마다 닫는다. 줄인 간격을 돌려주고, 한 줄도 담지 못하면 null.
    function splitLongTable(section, table, title) {
        const firstSheet = sheet;
        fixColumnWidths(table);
        const allRows = [...table.tBodies[0].rows];
        const layOut = (pixels) => {
            table.tBodies[0].append(...allRows);
            while (sheets.lastElementChild !== firstSheet) sheets.lastElementChild.remove();
            sheet = firstSheet;
            flow = sheet.querySelector(".pdf-flow");
            tighten(section, pixels);
            let current = table;
            while (!fits()) {
                const rest = emptyCopy(table);
                while (!fits()) {
                    if (current.tBodies[0].rows.length < 2) {
                        current.tBodies[0].append(...rest.tBodies[0].rows);
                        return 0;
                    }
                    rest.tBodies[0].prepend(current.tBodies[0].lastElementChild);
                }
                const next = sectionLike(section, [rest]);
                openSheet();
                flow.append(next);
                tighten(next, pixels);
                current = rest;
            }
            return current.tBodies[0].rows.length;
        };
        const leftover = layOut(0);
        const usedSheets = sheetNumber();
        if (!leftover) return null;
        if (leftover > LEFTOVER_ROWS) return 0;
        for (let pixels = 1; pixels <= MAXIMUM_TIGHTENING; pixels += 1) {
            if (layOut(pixels) && sheetNumber() < usedSheets) {
                const firstNumber = [...sheets.children].indexOf(firstSheet) + 1;
                adjustments.push(`${firstNumber}~${sheetNumber()}쪽 "${title}": 표 간격을 ${pixels}px 줄임`);
                return pixels;
            }
        }
        layOut(0);
        adjustments.push(`${sheetNumber()}쪽 "${title}": 표의 마지막 ${leftover}줄만 남음`);
        return 0;
    }

    // 꼭지 하나를 지금 쪽에 담고, 넘치면 간격 줄이기, 단위째 넘기기, 긴 표 나누기 순으로 푼다.
    function placeSection(section, title, startPixels = 0) {
        for (let pixels = startPixels; pixels <= MAXIMUM_TIGHTENING; pixels += 1) {
            tighten(section, pixels);
            if (!fits()) continue;
            if (pixels > startPixels) adjustments.push(`${sheetNumber()}쪽 "${title}": 간격을 ${pixels}px 줄임`);
            return;
        }
        tighten(section, startPixels);

        const content = contentOf(section);
        [...content.children].filter(isList).forEach((list, index) => { list.dataset.pdfList = `${sheetNumber()}-${index}`; });
        const moved = [];
        while (!fits()) {
            const table = tableIn([...content.children].filter((child) => !child.matches(".pdf-footnotes")).at(-1));
            if (table?.tBodies[0] && !columnFlowOf(section) && table.getBoundingClientRect().height > flow.clientHeight) {
                const pixels = splitLongTable(section, table, title);
                if (pixels !== null) {
                    // 표 뒤의 글은 표가 끝난 쪽에 이어서 담는다.
                    if (!moved.length) return;
                    const lastSection = flow.lastElementChild;
                    contentOf(lastSection).append(...moved);
                    placeSection(lastSection, title, pixels);
                    return;
                }
            }
            const unit = takeLastUnit(content);
            if (!unit) {
                failures.push(`${sheetNumber()}쪽 "${title}": 한 쪽에 들어가지 않음`);
                return;
            }
            prependUnit(moved, unit);
        }
        adjustments.push(`${sheetNumber()}쪽 "${title}": "${nameOf(moved[0])}"부터 다음 쪽으로 넘김`);
        const rest = sectionLike(section, moved);
        openSheet();
        flow.append(rest);
        placeSection(rest, title);
    }

    sections.forEach((section) => {
        const columns = [...section.children].find((child) => getComputedStyle(child).columnCount !== "auto");
        if (columns) {
            section.classList.add("pdf-columns");
            columns.classList.add("pdf-column-flow");
        }
    });
    const startsOnNewSheet = new Set(sections.filter((section) => /^(page|always)$/.test(getComputedStyle(section).breakBefore)));

    document.body.replaceChildren(sheets);
    openSheet();
    for (const section of sections) {
        const isColumns = columnFlowOf(section) !== null;
        if (flow.children.length && (isColumns || startsOnNewSheet.has(section) || flow.querySelector(".pdf-column-flow"))) openSheet();
        flow.append(section);
        if (flow.children.length > 1) {
            if (fits()) continue;
            section.remove();
            fits();
            openSheet();
            flow.append(section);
        }
        placeSection(section, nameOf(section.querySelector("h1, h2, h3") || section));
    }

    [...sheets.children].forEach((page, index) => {
        const number = document.createElement("div");
        number.className = "pdf-page-number";
        number.textContent = index + 1;
        page.append(number);
        page.querySelectorAll(".pdf-footnotes li").forEach((item) => usedFootnotes.add(item.id));
        const right = page.getBoundingClientRect().right;
        const wide = [...page.querySelectorAll("*")].find((element) => element.getBoundingClientRect().right > right + 1);
        if (wide) failures.push(`${index + 1}쪽: 쪽 폭을 넘는 내용 "${wide.textContent.trim().slice(0, 30)}"`);
    });
    footnoteItems.forEach((item, id) => { if (!usedFootnotes.has(id)) failures.push(`본문에 번호가 없는 각주: ${item.textContent.trim().slice(0, 40)}`); });

    // PDF로 내보낸 화면에는 링크가 남지 않아 자리를 따로 넘긴다.
    const pages = [...sheets.children].map((page) => {
        const frame = page.getBoundingClientRect();
        const links = [...page.querySelectorAll("a[href]")].flatMap((link) => {
            const id = link.getAttribute("href").startsWith("#") ? decodeURIComponent(link.hash.slice(1)) : null;
            const target = id && (page.querySelector(`[id="${CSS.escape(id)}"]`) || document.getElementById(id));
            const targetPage = target && target.closest(".pdf-sheet");
            if (id !== null && !target) return [];
            return [...link.getClientRects()].map((box) => ({
                left: box.left - frame.left, top: box.top - frame.top, width: box.width, height: box.height,
                address: target ? null : link.href,
                targetPage: target ? [...sheets.children].indexOf(targetPage) : null,
                targetTop: target ? target.getBoundingClientRect().top - targetPage.getBoundingClientRect().top : null,
            }));
        });
        return { left: frame.left + scrollX, top: frame.top + scrollY, width: frame.width, height: frame.height, links };
    });
    return JSON.stringify({ title: document.title, pages, adjustments, failures });
}
