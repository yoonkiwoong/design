// The PDF layer's script. ExportPDF.swift runs it inside WebKit. It puts the sections on A4 pages. rules/DESIGN.md 'PDF'.
// The print feature of WebKit does not break the pages: it turns two columns into one, and drops what does not fit without an error.
// Elements are moved, not copied: a copied image has no height while it loads again, and the pages would break in the wrong place.

const MAXIMUM_TIGHTENING = 2;
// When this many rows or fewer are left on the last page of a table, try to fit them on the page before with less spacing.
const LEFTOVER_ROWS = 2;

function composePages(isLandscape) {
    const adjustments = [];
    const failures = [];
    const isHeading = (element) => /^H[1-6]$/.test(element.tagName);
    const isList = (element) => /^[UO]L$/.test(element.tagName);
    const tableIn = (element) => element.matches("table") ? element : element.querySelector(":scope > table");

    // First check that the document can be used. Going on without this would leave content out of the PDF.
    const root = document.body.querySelector(":scope > main") || document.body;
    const sections = [...root.querySelectorAll(":scope > section")];
    const strays = [...document.body.childNodes, ...(root === document.body ? [] : root.childNodes)]
        .filter((node) => node !== root && !sections.includes(node) && !/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(node.nodeName))
        // design.js puts the copy status of the heading anchors at the end of body. It is a tool for the screen, not text.
        .filter((node) => !(node.nodeType === Node.ELEMENT_NODE && node.matches(".anchor-status")))
        .filter((node) => node.nodeType === Node.TEXT_NODE ? node.data.trim() : node.nodeType === Node.ELEMENT_NODE);
    strays.forEach((node) => failures.push(`Content outside a section: ${node.textContent.trim().slice(0, 40) || node.nodeName}`));
    if (!sections.length) failures.push("No section directly under main or body");
    [...document.images].filter((image) => !image.naturalWidth).forEach((image) => failures.push(`Image not loaded: ${image.currentSrc || image.src}`));
    [...document.querySelectorAll("link[rel=stylesheet]")].filter((link) => !link.sheet).forEach((link) => failures.push(`CSS not loaded: ${link.href}`));
    if (failures.length) return JSON.stringify({ adjustments, failures });

    const pageContainer = document.createElement("div");
    const footnoteItems = new Map();
    const usedFootnotes = new Set();
    const columnSplits = [];
    let page, flow;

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

    function openPage() {
        page = document.createElement("div");
        page.className = isLandscape ? "pdf-page landscape" : "pdf-page";
        flow = document.createElement("div");
        flow.className = "pdf-flow";
        page.append(flow);
        pageContainer.append(page);
        // The pages before are done. Without this, laying out a new page would join a table that was split on an earlier one.
        columnSplits.length = 0;
    }

    const pageNumber = () => pageContainer.children.length;
    const columnFlowOf = (section) => section.querySelector(":scope > .pdf-column-flow");
    const contentOf = (section) => columnFlowOf(section) || section;
    // The name used in messages: the first text inside.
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

    // The columns must keep their widths after the split, or the parts do not read as one table.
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

    // Footnotes: number those on this page again from 1, and put only them at the bottom of the page.
    function placeFootnotes() {
        page.querySelectorAll(".pdf-footnotes").forEach((footnotes) => footnotes.remove());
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
        (flow.querySelector(".pdf-column-flow") || page).append(footnotes);
    }

    // Two columns: split a table between its rows, and close it in each column, so that no row breaks across the columns.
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

    // Lays out the current page and returns whether everything fits.
    function fits() {
        joinColumnTables();
        placeFootnotes();
        const columns = flow.querySelector(".pdf-column-flow");
        if (columns) closeTablesAtColumn(columns);
        if (isOverflowing()) return false;
        if (columns) sinkFootnotes(columns);
        return true;
    }

    // A heading, and a single bold line that names a table or a list, stay with what comes right after.
    function belongsToNext(element) {
        if (isHeading(element)) return true;
        const next = element.nextElementSibling;
        const name = element.firstElementChild;
        return element.tagName === "P" && name?.tagName === "STRONG" && next && (tableIn(next) !== null || isList(next))
            && [...element.childNodes].every((node) => node === name || node.nodeName === "SMALL" || !node.textContent.trim());
    }

    // Takes off the last table or paragraph. In a list, one top item counts as one paragraph. null when there is nothing more to take.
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
        // Items taken one by one from the same list go back into one list.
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

    // A table longer than a page: split it between rows where it stands, and close it on each page. Returns the spacing it took away, or null when not one row fits.
    function splitLongTable(section, table, title) {
        const firstPage = page;
        fixColumnWidths(table);
        const allRows = [...table.tBodies[0].rows];
        const layOut = (pixels) => {
            table.tBodies[0].append(...allRows);
            while (pageContainer.lastElementChild !== firstPage) pageContainer.lastElementChild.remove();
            page = firstPage;
            flow = page.querySelector(".pdf-flow");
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
                openPage();
                flow.append(next);
                tighten(next, pixels);
                current = rest;
            }
            return current.tBodies[0].rows.length;
        };
        const leftover = layOut(0);
        const usedPages = pageNumber();
        if (!leftover) return null;
        if (leftover > LEFTOVER_ROWS) return 0;
        for (let pixels = 1; pixels <= MAXIMUM_TIGHTENING; pixels += 1) {
            if (layOut(pixels) && pageNumber() < usedPages) {
                const firstNumber = [...pageContainer.children].indexOf(firstPage) + 1;
                adjustments.push(`Pages ${firstNumber} to ${pageNumber()}, "${title}": table spacing ${pixels}px smaller`);
                return pixels;
            }
        }
        layOut(0);
        adjustments.push(`Page ${pageNumber()}, "${title}": only the last ${leftover} rows of the table`);
        return 0;
    }

    // Puts one section on the current page. When it does not fit: less spacing first, then moving whole units, then splitting a long table.
    function placeSection(section, title, startPixels = 0) {
        for (let pixels = startPixels; pixels <= MAXIMUM_TIGHTENING; pixels += 1) {
            tighten(section, pixels);
            if (!fits()) continue;
            if (pixels > startPixels) adjustments.push(`Page ${pageNumber()}, "${title}": spacing ${pixels}px smaller`);
            return;
        }
        tighten(section, startPixels);

        const content = contentOf(section);
        [...content.children].filter(isList).forEach((list, index) => { list.dataset.pdfList = `${pageNumber()}-${index}`; });
        const moved = [];
        while (!fits()) {
            const table = tableIn([...content.children].filter((child) => !child.matches(".pdf-footnotes")).at(-1));
            if (table?.tBodies[0] && !columnFlowOf(section) && table.getBoundingClientRect().height > flow.clientHeight) {
                const pixels = splitLongTable(section, table, title);
                if (pixels !== null) {
                    // The text after a table goes on the page where the table ends.
                    if (!moved.length) return;
                    const lastSection = flow.lastElementChild;
                    contentOf(lastSection).append(...moved);
                    placeSection(lastSection, title, pixels);
                    return;
                }
            }
            const unit = takeLastUnit(content);
            if (!unit) {
                failures.push(`Page ${pageNumber()}, "${title}": does not fit on one page`);
                return;
            }
            prependUnit(moved, unit);
        }
        adjustments.push(`Page ${pageNumber()}, "${title}": moved to the next page from "${nameOf(moved[0])}"`);
        const rest = sectionLike(section, moved);
        openPage();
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
    const startsOnNewPage = new Set(sections.filter((section) => /^(page|always)$/.test(getComputedStyle(section).breakBefore)));

    document.body.replaceChildren(pageContainer);
    openPage();
    for (const section of sections) {
        const isColumns = columnFlowOf(section) !== null;
        if (flow.children.length && (isColumns || startsOnNewPage.has(section) || flow.querySelector(".pdf-column-flow"))) openPage();
        flow.append(section);
        if (flow.children.length > 1) {
            if (fits()) continue;
            section.remove();
            fits();
            openPage();
            flow.append(section);
        }
        placeSection(section, nameOf(section.querySelector("h1, h2, h3") || section));
    }

    [...pageContainer.children].forEach((page, index) => {
        const number = document.createElement("div");
        number.className = "pdf-page-number";
        number.textContent = index + 1;
        page.append(number);
        page.querySelectorAll(".pdf-footnotes li").forEach((item) => usedFootnotes.add(item.id));
        const right = page.getBoundingClientRect().right;
        const wide = [...page.querySelectorAll("*")].find((element) => element.getBoundingClientRect().right > right + 1);
        if (wide) failures.push(`Page ${index + 1}: wider than the page, "${wide.textContent.trim().slice(0, 30)}"`);
    });
    footnoteItems.forEach((item, id) => { if (!usedFootnotes.has(id)) failures.push(`Footnote with no number in the text: ${item.textContent.trim().slice(0, 40)}`); });

    // The exported page keeps no links, so their places are passed on.
    const pages = [...pageContainer.children].map((page) => {
        const frame = page.getBoundingClientRect();
        const links = [...page.querySelectorAll("a[href]")].flatMap((link) => {
            const id = link.getAttribute("href").startsWith("#") ? decodeURIComponent(link.hash.slice(1)) : null;
            const target = id && (page.querySelector(`[id="${CSS.escape(id)}"]`) || document.getElementById(id));
            const targetPage = target && target.closest(".pdf-page");
            if (id !== null && !target) return [];
            return [...link.getClientRects()].map((box) => ({
                left: box.left - frame.left, top: box.top - frame.top, width: box.width, height: box.height,
                address: target ? null : link.href,
                targetPage: target ? [...pageContainer.children].indexOf(targetPage) : null,
                targetTop: target ? target.getBoundingClientRect().top - targetPage.getBoundingClientRect().top : null,
            }));
        });
        return { left: frame.left + scrollX, top: frame.top + scrollY, width: frame.width, height: frame.height, links };
    });
    return JSON.stringify({ title: document.title, pages, adjustments, failures });
}
