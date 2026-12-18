// 파일에 든 다이어그램(<figure class="diagram">)에서 겹친 글자를 찾는다. 규칙은 rules/DESIGN.md 'Document elements'의 'Diagram'.
// 정렬과 선의 길은 보지 않는다. 눈으로 보는 확인을 대신하지 않는다.
// 사용법: swift elements/CheckDiagram.swift <HTML 또는 Markdown>

import AppKit
import WebKit

func fail(_ message: String) -> Never {
    FileHandle.standardError.write(Data((message + "\n").utf8))
    exit(1)
}

let arguments = CommandLine.arguments
guard arguments.count == 2 else { fail("사용법: swift elements/CheckDiagram.swift <HTML 또는 Markdown>") }
guard let source = try? String(contentsOfFile: arguments[1], encoding: .utf8) else { fail("읽지 못함: \(arguments[1])") }
let figures = source.matches(of: #/(?s)<figure class="diagram">.*?</figure>/#).map { String($0.output) }
guard !figures.isEmpty else { fail("<figure class=\"diagram\">이 없음: \(arguments[1])") }

let elementsFolder = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
let page = """
    <!DOCTYPE html><meta charset="utf-8">
    <link rel="stylesheet" href="\(elementsFolder.appending(path: "fonts/fonts.css").absoluteString)">
    <link rel="stylesheet" href="\(elementsFolder.appending(path: "design.css").absoluteString)">
    <body>\(figures.joined())</body>
    """

// PDF는 애플 기본 글꼴을 쓴다. 글꼴마다 글자 너비가 달라서 두 글꼴로 모두 잰다.
let findProblems = """
    const minimumGap = 3;
    const visibleLine = 6;
    const arrowhead = 7;
    // design.css가 선 위의 글자 둘레에 칠하는 바탕색의 폭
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
            const report = (text, problem) => problems.add(`${index + 1}번째 그림 "${text.textContent}": ${problem}`);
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
                if (!contains(drawing, box)) report(text, "그림 밖으로 나감");
                if (rectangles.some((rectangle) => overlaps(nearby, rectangle) && !contains(rectangle, nearby))) report(text, "칸이나 묶음의 테두리에 걸리거나 너무 가까움");
                texts.slice(order + 1).filter((other) => overlaps(box, boxOf(other))).forEach((other) => report(text, `"${other.textContent}"와 겹침`));

                const touching = lines.filter((points) => points.some((point) => holds(nearby, point)));
                if (!text.classList.contains("line-text")) {
                    if (touching.length > 0) report(text, "선이 지나가거나 너무 가까움");
                    return;
                }
                if (touching.length !== 1) return report(text, `선 하나에 얹혀야 하는데 ${touching.length}개에 닿음`);
                const covered = touching[0].map((point) => holds(grow(box, textOutline), point));
                const middle = { x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 };
                if (!touching[0].some((point) => Math.hypot(point.x - middle.x, point.y - middle.y) < 2)) report(text, "선 한가운데에 놓이지 않음");
                if (covered.indexOf(true) < visibleLine || covered.length - 1 - covered.lastIndexOf(true) < visibleLine + arrowhead) report(text, "선이나 화살표를 가림");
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
                print("그림 \(figures.count)개, 겹친 글자 없음")
                exit(0)
            } catch { fail("검사하지 못함: \(error)") }
        }
    }
}

// 글꼴과 css를 파일에서 읽게 하려면 페이지도 파일이어야 한다.
let pageURL = FileManager.default.temporaryDirectory.appending(path: "CheckDiagram-\(UUID().uuidString).html")
do { try page.write(to: pageURL, atomically: true, encoding: .utf8) } catch { fail("임시 파일을 쓰지 못함: \(pageURL.path)") }

let application = NSApplication.shared
application.setActivationPolicy(.prohibited)
let webView = WKWebView(frame: CGRect(x: 0, y: 0, width: 1200, height: 800))
let checker = DiagramChecker()
webView.navigationDelegate = checker
webView.loadFileURL(pageURL, allowingReadAccessTo: URL(fileURLWithPath: "/"))
application.run()
