// Compares an exported PDF with what is expected, and leaves images for a person to look at. It does not replace looking at the pages.
// Usage: swift pdf/CheckPDF.swift <PDF> <page count> <portrait|landscape> <directory for images>

import AppKit
import PDFKit

func fail(_ message: String) -> Never {
    FileHandle.standardError.write(Data((message + "\n").utf8))
    exit(1)
}

let arguments = CommandLine.arguments
guard arguments.count == 5, let expectedPageCount = Int(arguments[2]), ["portrait", "landscape"].contains(arguments[3]) else {
    fail("Usage: swift pdf/CheckPDF.swift <PDF> <page count> <portrait|landscape> <directory for images>")
}
guard let document = PDFDocument(url: URL(fileURLWithPath: arguments[1])) else { fail("Cannot open: \(arguments[1])") }
let imageDirectory = URL(fileURLWithPath: arguments[4])
do { try FileManager.default.createDirectory(at: imageDirectory, withIntermediateDirectories: true) } catch { fail("Cannot make the directory: \(imageDirectory.path)") }

let shortSide = 210 / 25.4 * 72
let longSide = 297 / 25.4 * 72
let expectedSize = arguments[3] == "portrait" ? CGSize(width: shortSide, height: longSide) : CGSize(width: longSide, height: shortSide)

func savePNG(of page: PDFPage, area: CGRect, scale: Double, name: String) {
    let bitmap = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: Int(area.width * scale), pixelsHigh: Int(area.height * scale),
                                  bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
                                  colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    let context = NSGraphicsContext(bitmapImageRep: bitmap)!.cgContext
    context.setFillColor(.white)
    context.fill(CGRect(x: 0, y: 0, width: bitmap.pixelsWide, height: bitmap.pixelsHigh))
    context.scaleBy(x: scale, y: scale)
    context.translateBy(x: -area.minX, y: -area.minY)
    page.draw(with: .mediaBox, to: context)
    do { try bitmap.representation(using: .png, properties: [:])!.write(to: imageDirectory.appending(path: name)) } catch { fail("Cannot write the image: \(name)") }
}

var problems: [String] = []
if document.pageCount != expectedPageCount { problems.append("Page count: expected \(expectedPageCount), found \(document.pageCount)") }
for index in 0..<document.pageCount {
    let page = document.page(at: index)!
    let number = index + 1
    let bounds = page.bounds(for: .mediaBox)
    let text = page.string ?? ""
    let characterCount = text.filter { !$0.isWhitespace }.count
    print("Page \(number): \(characterCount) characters, \(text.split(separator: "\n").first ?? "")")
    if abs(bounds.width - expectedSize.width) > 1 || abs(bounds.height - expectedSize.height) > 1 {
        problems.append("Page \(number): expected A4 \(arguments[3]), found \(Int(bounds.width))×\(Int(bounds.height))pt")
    }
    if characterCount == 0 { problems.append("Page \(number): no text") }
    savePNG(of: page, area: bounds, scale: 2, name: "page-\(number).png")
    savePNG(of: page, area: CGRect(x: bounds.maxX - 60, y: bounds.minY, width: 60, height: bounds.height), scale: 4, name: "right-edge-\(number).png")
}
if !problems.isEmpty { fail(problems.joined(separator: "\n")) }
