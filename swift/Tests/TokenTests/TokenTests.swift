import Foundation
import SwiftUI
import Testing
import UIKit
@testable import WinLabUI

/// The Swift colours come from the same source as the web's: app/globals.css. A change to `--primary` there fails
/// here until Tokens.swift follows.
@Suite @MainActor struct TokenTests {
    static let css = URL(filePath: #filePath)
        .deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
        .appending(path: "app/globals.css")

    @Test func primaryMatchesTheWeb() throws {
        let text = try String(contentsOf: Self.css, encoding: .utf8)
        let light = try #require(Self.oklch("--primary", in: Self.block(":root", text)))
        let dark = try #require(Self.oklch("--primary", in: Self.block(".dark", text)))
        Self.expectClose(Brand.light, Self.srgb(light))
        Self.expectClose(Brand.dark, Self.srgb(dark))
    }

    @Test func markdownKeepsWhatNobodyTypesByAccident() {
        #expect(MessageMarkdown.blocks("# 不是標題") == [.paragraph("# 不是標題")])
        #expect(MessageMarkdown.blocks("- a\n- b").count == 2)
    }

    // MARK: Helpers

    static func block(_ selector: String, _ css: String) -> String {
        guard let start = css.range(of: "\(selector) {"), let end = css[start.upperBound...].range(of: "}") else { return "" }
        return String(css[start.upperBound..<end.lowerBound])
    }

    static func oklch(_ name: String, in block: String) -> (Double, Double, Double)? {
        guard let line = block.split(separator: "\n").first(where: { $0.contains("\(name):") }),
              let open = line.range(of: "oklch("), let close = line.range(of: ")") else { return nil }
        let parts = line[open.upperBound..<close.lowerBound].split(separator: " ").compactMap { Double($0) }
        return parts.count == 3 ? (parts[0], parts[1], parts[2]) : nil
    }

    /// OKLCH to sRGB (Björn Ottosson's OKLab matrices), each channel 0...1.
    static func srgb(_ c: (Double, Double, Double)) -> [Double] {
        let (L, C, h) = c
        let a = C * cos(h * .pi / 180), b = C * sin(h * .pi / 180)
        let l = pow(L + 0.3963377774 * a + 0.2158037573 * b, 3)
        let m = pow(L - 0.1055613458 * a - 0.0638541728 * b, 3)
        let s = pow(L - 0.0894841775 * a - 1.2914855480 * b, 3)
        let linear = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
                      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
                      -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s]
        return linear.map { x in
            let v = x <= 0.0031308 ? 12.92 * x : 1.055 * pow(x, 1 / 2.4) - 0.055
            return min(1, max(0, v))
        }
    }

    /// Within 2 of 255 per channel: the web writes OKLCH to 3 digits, the hex rounds to whole steps.
    static func expectClose(_ color: UIColor, _ expected: [Double]) {
        var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
        color.getRed(&r, green: &g, blue: &b, alpha: &a)
        for (got, want) in zip([r, g, b], expected) {
            #expect(abs(Double(got) - want) * 255 <= 2, "\(color) is not the web's \(expected.map { Int($0 * 255) })")
        }
    }
}

/// The composer's control is the field less the inset on each side, and their corners share a centre.
@Suite @MainActor struct FieldGeometryTests {
    @Test(arguments: [DynamicTypeSize.xSmall, .large, .xxxLarge, .accessibility3])
    func controlIsInsetEquallyAndConcentric(_ size: DynamicTypeSize) {
        let field = FieldGeometry(size)
        #expect(field.control + 2 * FieldGeometry.inset == field.height)
        #expect(field.corner == field.height / 2)
        #expect(field.textEnd == field.height)
    }

    @Test func growsWithTheText() {
        #expect(FieldGeometry(.accessibility3).height > FieldGeometry(.large).height)
    }
}
