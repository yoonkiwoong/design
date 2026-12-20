// Finds text that overlaps in the diagrams (<figure class="diagram">) of a file. The rules are in rules/DESIGN.md, 'Diagram' under 'Document elements'.
// It does not look at how things line up or where the lines go. It does not replace looking at the diagram.
// Usage: swift elements/CheckDiagram.swift <HTML or Markdown>

import AppKit
import WebKit

func fail(_ message: String) -> Never {
    FileHandle.standardError.write(Data((message + "\n").utf8))
    exit(1)
}

let arguments = CommandLine.arguments
guard arguments.count == 2 else { fail("Usage: swift elements/CheckDiagram.swift <HTML or Markdown>") }
guard let source = try? String(contentsOfFile: arguments[1], encoding: .utf8) else { fail("Cannot read: \(arguments[1])") }
let figures = source.matches(of: #/(?s)<figure class="diagram">.*?</figure>/#).map { String($0.output) }
guard !figures.isEmpty else { fail("<figure class=\"diagram\"> not found: \(arguments[1])") }

let elementsDirectory = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
let page = """
    <!DOCTYPE html><meta charset="utf-8">
    <link rel="stylesheet" href="\(elementsDirectory.appending(path: "fonts/fonts.css").absoluteString)">
    <link rel="stylesheet" href="\(elementsDirectory.appending(path: "design.css").absoluteString)">
    <body>\(figures.joined())</body>
    """

// A PDF uses Apple's system font. Text has a different width in each font, so this measures in both.
let findProblems = """
    const minimumGap = 3;
    const visibleLine = 6;
    const arrowhead = 7;
    // The width of the background color that design.css paints around text on a line
    const textOutline = 4;
    const problems = new Set();
    const boxOf = (element) => {
        const { x, y, width, height } = element.getBBox();
        return { left: x, top: y, right: x + width, bottom: y + height };
    };
    const grow = (box, gap) => ({ left: box.left - gap, top: box.top - gap, right: box.right + gap, bottom: box.bottom + gap });
    const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const contains = (outer, inner) => outer.left <= inner.left && outer.top <= inner.top && outer.right >= inner.right && outer.bottom >= inner.bottom;
    const holds = (box, point) => point.x > box.left && point.x < box.right && point.y > box.top && point.y < box.bottom;

    for (const fontFamily of ["", "-apple-system, 'Apple SD Gothic Neo', sans-serif"]) {
        document.body.style.fontFamily = fontFamily;
        document.body.getBoundingClientRect();
        await document.fonts.ready;
        document.querySelectorAll(".diagram svg").forEach((svg, index) => {
            const report = (text, problem) => problems.add(`Diagram ${index + 1}, "${text.textContent}": ${problem}`);
            const { x, y, width, height } = svg.viewBox.baseVal;
            const drawing = { left: x, top: y, right: x + width, bottom: y + height };
            const texts = [...svg.querySelectorAll("text")];
            const rectangles = [...svg.querySelectorAll("rect")].map(boxOf);
            const lines = [...svg.querySelectorAll(".flow, .side-flow")].map((line) => {
                const length = line.getTotalLength();
                return Array.from({ length: Math.ceil(length) + 1 }, (_, step) => line.getPointAtLength(Math.min(step, length)));
            });
            texts.forEach((text, order) => {
                const box = boxOf(text);
                const nearby = grow(box, minimumGap);
                if (!contains(drawing, box)) report(text, "goes outside the diagram");
                if (rectangles.some((rectangle) => overlaps(nearby, rectangle) && !contains(rectangle, nearby))) report(text, "touches the border of a step or a group, or is too close to it");
                texts.slice(order + 1).filter((other) => overlaps(box, boxOf(other))).forEach((other) => report(text, `overlaps "${other.textContent}"`));

                const touching = lines.filter((points) => points.some((point) => holds(nearby, point)));
                if (!text.classList.contains("line-text")) {
                    if (touching.length > 0) report(text, "a line goes through it or is too close");
                    return;
                }
                if (touching.length !== 1) return report(text, `must stand on one line, and touches ${touching.length}`);
                const covered = touching[0].map((point) => holds(grow(box, textOutline), point));
                const middle = { x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 };
                if (!touching[0].some((point) => Math.hypot(point.x - middle.x, point.y - middle.y) < 2)) report(text, "is not in the middle of the line");
                if (covered.indexOf(true) < visibleLine || covered.length - 1 - covered.lastIndexOf(true) < visibleLine + arrowhead) report(text, "covers the line or its arrow");
            });
        });
    }
    return [...problems].join("\\n");
    """

final class DiagramChecker: NSObject, WKNavigationDelegate {
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        Task { @MainActor in
            do {
                let problems = try await webView.callAsyncJavaScript(findProblems, contentWorld: .page) as! String
                try? FileManager.default.removeItem(at: pageURL)
                if !problems.isEmpty { fail(problems) }
                print("Diagrams: \(figures.count). No text overlaps")
                exit(0)
            } catch { fail("Cannot check: \(error)") }
        }
    }
}

// The page must be a file too, so that it can read the fonts and the CSS from files.
let pageURL = FileManager.default.temporaryDirectory.appending(path: "CheckDiagram-\(UUID().uuidString).html")
do { try page.write(to: pageURL, atomically: true, encoding: .utf8) } catch { fail("Cannot write the temporary file: \(pageURL.path)") }

let application = NSApplication.shared
application.setActivationPolicy(.prohibited)
let webView = WKWebView(frame: CGRect(x: 0, y: 0, width: 1200, height: 800))
let checker = DiagramChecker()
webView.navigationDelegate = checker
webView.loadFileURL(pageURL, allowingReadAccessTo: URL(fileURLWithPath: "/"))
application.run()
