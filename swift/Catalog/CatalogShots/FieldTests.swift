import XCTest

/// The send button sits as far from the composer's top, bottom and trailing edges as `FieldGeometry.inset`, by
/// construction: this measures the 3 gaps on screen, at the default text size and a large one, in one line and in
/// several (where only bottom and trailing count). scripts/catalog.sh runs it in light and dark.
final class FieldTests: XCTestCase {
    struct Case {
        let name: String
        let text: String
        let size: String?
        let oneLine: Bool
    }

    static let cases = [
        Case(name: "one line", text: "明天見", size: nil, oneLine: true),
        Case(name: "one line, large text", text: "明天見", size: "UICTContentSizeCategoryAccessibilityL", oneLine: true),
        Case(name: "several lines", text: "第一行\n第二行\n第三行", size: nil, oneLine: false),
        Case(name: "several lines, large text", text: "第一行\n第二行", size: "UICTContentSizeCategoryXXXL", oneLine: false),
    ]

    @MainActor
    func testSendButtonGapsAreEqual() throws {
        for item in Self.cases {
            let app = XCUIApplication()
            app.launchArguments = ["-screen", "field", "-text", item.text]
            if let size = item.size { app.launchArguments += ["-UIPreferredContentSizeCategoryName", size] }
            app.launch()
            let field = app.descendants(matching: .any)["composer-field"]
            let send = app.buttons["send"]
            XCTAssertTrue(field.waitForExistence(timeout: 10), "\(item.name): no composer")
            XCTAssertTrue(send.waitForExistence(timeout: 5), "\(item.name): no send button")
            let outer = field.frame, inner = send.frame
            let top = inner.minY - outer.minY
            let bottom = outer.maxY - inner.maxY
            let trailing = outer.maxX - inner.maxX
            XCTAssertEqual(bottom, trailing, accuracy: 0.5, "\(item.name): bottom \(bottom), trailing \(trailing)")
            if item.oneLine {
                XCTAssertEqual(top, bottom, accuracy: 0.5, "\(item.name): top \(top), bottom \(bottom)")
                XCTAssertEqual(inner.height, inner.width, accuracy: 0.5, "\(item.name): the button is not round")
            } else {
                XCTAssertGreaterThan(top, bottom, "\(item.name): the field did not grow")
            }
            app.terminate()
        }
    }
}
