// Exports one HTML file as one A4 PDF. The rules are in rules/DESIGN.md 'PDF', and pdf.js breaks the pages.
// Usage: swift pdf/ExportPDF.swift <HTML> <PDF> <portrait|landscape>

import AppKit
import PDFKit
import WebKit

struct Link: Decodable {
    let left, top, width, height: Double
    let address: String?
    let targetPage: Int?
    let targetTop: Double?
}

struct Page: Decodable {
    let left, top, width, height: Double
    let links: [Link]
}

struct Composition: Decodable {
    let title: String?
    let pages: [Page]?
    let adjustments: [String]
    let failures: [String]
}

func fail(_ message: String) -> Never {
    FileHandle.standardError.write(Data((message + "\n").utf8))
    exit(1)
}

let arguments = CommandLine.arguments
guard arguments.count == 4, ["portrait", "landscape"].contains(arguments[3]) else {
    fail("Usage: swift pdf/ExportPDF.swift <HTML> <PDF> <portrait|landscape>")
}
let htmlURL = URL(fileURLWithPath: arguments[1])
let pdfURL = URL(fileURLWithPath: arguments[2])
let isLandscape = arguments[3] == "landscape"

let pdfDirectory = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
let designDirectory = pdfDirectory.deletingLastPathComponent()

// 1px in CSS is 1/96 inch, and 1pt in PDF is 1/72 inch.
let pointsPerPixel = 72.0 / 96.0
let portraitSize = CGSize(width: 210 / 25.4 * 72, height: 297 / 25.4 * 72)
let paperSize = isLandscape ? CGSize(width: portraitSize.height, height: portraitSize.width) : portraitSize

func read(_ url: URL) -> String {
    guard let text = try? String(contentsOf: url, encoding: .utf8) else { fail("Cannot read: \(url.path)") }
    return text
}

func designCommit() -> String {
    let git = Process()
    let output = Pipe()
    git.executableURL = URL(fileURLWithPath: "/usr/bin/git")
    git.arguments = ["-C", designDirectory.path, "describe", "--always", "--dirty", "--exclude", "*"]
    git.standardOutput = output
    guard (try? git.run()) != nil else { fail("Cannot run git") }
    let data = output.fileHandleForReading.readDataToEndOfFile()
    git.waitUntilExit()
    return String(decoding: data, as: UTF8.self).trimmingCharacters(in: .whitespacesAndNewlines)
}

@MainActor
func exportPDF(from webView: WKWebView) async throws {
    _ = try await webView.callAsyncJavaScript("""
        const addStyle = (css, place) => {
            const style = document.createElement("style");
            style.textContent = css;
            document.head[place](style);
        };
        addStyle(designCSS, "prepend");
        addStyle(pdfCSS, "append");
        document.querySelectorAll("img[loading=lazy]").forEach((image) => { image.loading = "eager"; });
        await document.fonts.ready;
        await Promise.all([...document.images].map((image) => image.decode().catch(() => {})));
        """,
        arguments: ["designCSS": read(designDirectory.appending(path: "elements/design.css")), "pdfCSS": read(pdfDirectory.appending(path: "pdf.css"))],
        contentWorld: .page)
    let result = try await webView.callAsyncJavaScript(
        read(pdfDirectory.appending(path: "pdf.js")) + "\nreturn composePages(isLandscape);",
        arguments: ["isLandscape": isLandscape], contentWorld: .page)
    let composition = try JSONDecoder().decode(Composition.self, from: Data((result as! String).utf8))

    composition.adjustments.forEach { print($0) }
    guard composition.failures.isEmpty, let pages = composition.pages else {
        fail(composition.failures.joined(separator: "\n") + "\nNo PDF was made")
    }

    let data = NSMutableData()
    var paper = CGRect(origin: .zero, size: paperSize)
    let context = CGContext(consumer: CGDataConsumer(data: data)!, mediaBox: &paper, nil)!
    for page in pages {
        let configuration = WKPDFConfiguration()
        configuration.rect = CGRect(x: page.left, y: page.top, width: page.width, height: page.height)
        let screen = try await webView.pdf(configuration: configuration)
        let drawing = CGPDFDocument(CGDataProvider(data: screen as CFData)!)!.page(at: 1)!
        context.beginPDFPage(nil)
        context.translateBy(x: 0, y: paperSize.height - drawing.getBoxRect(.mediaBox).height * pointsPerPixel)
        context.scaleBy(x: pointsPerPixel, y: pointsPerPixel)
        context.drawPDFPage(drawing)
        context.endPDFPage()
    }
    context.closePDF()

    let document = PDFDocument(data: data as Data)!
    document.documentAttributes = [PDFDocumentAttribute.titleAttribute: composition.title ?? ""]
    for (index, page) in pages.enumerated() {
        for link in page.links {
            let bounds = CGRect(x: link.left * pointsPerPixel, y: paperSize.height - (link.top + link.height) * pointsPerPixel,
                                width: link.width * pointsPerPixel, height: link.height * pointsPerPixel)
            let annotation = PDFAnnotation(bounds: bounds, forType: .link, withProperties: nil)
            if let targetPage = link.targetPage, let targetTop = link.targetTop {
                annotation.destination = PDFDestination(page: document.page(at: targetPage)!, at: CGPoint(x: 0, y: paperSize.height - targetTop * pointsPerPixel))
            } else if let address = link.address {
                annotation.url = URL(string: address)
            }
            document.page(at: index)!.addAnnotation(annotation)
        }
    }
    guard document.write(to: pdfURL) else { fail("Cannot write: \(pdfURL.path)") }
    print("Pages: \(pages.count), design \(designCommit())")
}

final class PDFExporter: NSObject, WKNavigationDelegate {
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        Task { @MainActor in
            do { try await exportPDF(from: webView) } catch { fail("Cannot export: \(error)") }
            exit(0)
        }
    }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        fail("Cannot open: \(htmlURL.path)")
    }
}

let application = NSApplication.shared
application.setActivationPolicy(.prohibited)
let frame = CGRect(x: 0, y: 0, width: (paperSize.width / pointsPerPixel).rounded(.up), height: (paperSize.height / pointsPerPixel).rounded(.up))
let webView = WKWebView(frame: frame)
let exporter = PDFExporter()
webView.navigationDelegate = exporter
// Light colors and light diagrams, also when the system is in a dark theme.
webView.appearance = NSAppearance(named: .aqua)
webView.mediaType = "print"
// The CSS, fonts and images that the HTML loads may be in any directory.
webView.loadFileURL(htmlURL, allowingReadAccessTo: URL(fileURLWithPath: "/"))
application.run()
