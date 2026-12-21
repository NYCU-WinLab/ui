import XCTest

/// The send button sits as far from the composer's top, bottom and trailing edges as `FieldGeometry.inset`, by
/// construction: this measures the 3 gaps on screen, at the default text size and a large one, in one line and in
/// several, from a sentence long enough to wrap (where only bottom and trailing count; a line break in a launch argument does not survive). scripts/catalog.sh runs it in light and dark.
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
        Case(name: "several lines", text: "這是一段很長的訊息，會在輸入框裡自動換成好幾行，用來確認送出鈕仍然貼在右下角，和下緣與右緣一樣遠。", size: nil, oneLine: false),
        Case(name: "several lines, large text", text: "這是一段很長的訊息，會在輸入框裡自動換成好幾行，用來確認送出鈕仍然貼在右下角，和下緣與右緣一樣遠。", size: "UICTContentSizeCategoryXXXL", oneLine: false),
    ]

    @MainActor
    func testSendButtonGapsAreEqual() throws {
        for item in Self.cases {
            let app = XCUIApplication()
            app.launchArguments = ["-screen", "field", "-text", item.text]
            if let size = item.size { app.launchArguments += ["-UIPreferredContentSizeCategoryName", size] }
            app.launch()
            let field = app.descendants(matching: .any)["input"]
            let send = app.buttons["send"]
            XCTAssertTrue(field.waitForExistence(timeout: 10), "\(item.name): no composer")
            XCTAssertTrue(send.waitForExistence(timeout: 5), "\(item.name): no send button")
            let outer = field.frame, inner = send.frame
            let top = inner.minY - outer.minY
            let bottom = outer.maxY - inner.maxY
            let trailing = outer.maxX - inner.maxX
            // The frame is the circle drawn, so each gap is the inset, never 0.
            XCTAssertGreaterThan(bottom, 1, "\(item.name): the send button's frame is not its circle (\(inner))")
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

    /// Each poll option is a button at least 44 pt high, and a touch on it lands.
    @MainActor
    func testPollOptionsMeetTheTapSize() throws {
        let app = XCUIApplication()
        app.launchArguments = ["-screen", "cards"]
        app.launch()
        // Found by their spoken label, the votes word every option ends its label with.
        let options = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", " 票"))
        XCTAssertTrue(options.firstMatch.waitForExistence(timeout: 10), "no poll option")
        for index in 0..<options.count {
            let height = options.element(boundBy: index).frame.height
            XCTAssertGreaterThanOrEqual(height, 44 - 0.5, "option \(index) is \(height) pt high")
        }
        options.firstMatch.tap()
        XCTAssertTrue(options.firstMatch.isHittable)
    }
}
