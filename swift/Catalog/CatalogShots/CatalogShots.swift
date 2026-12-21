import XCTest

/// Renders every catalogue screen to a screenshot attachment named `<n>-<screen>`; scripts/catalog.sh exports them.
final class CatalogShots: XCTestCase {
    static let screens = ["tokens", "list", "bubbles", "cards", "conversation", "composer", "tabs", "long"]

    @MainActor
    func testScreens() throws {
        for (index, screen) in Self.screens.enumerated() {
            let app = XCUIApplication()
            app.launchArguments = ["-screen", screen]
            app.launch()
            XCTAssertTrue(app.descendants(matching: .any)["screen-\(screen)"].waitForExistence(timeout: 10),
                          "\(screen) did not open")
            // Let the glass and the first layout settle.
            Thread.sleep(forTimeInterval: 1)
            let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
            shot.name = "\(index)-\(screen)"
            shot.lifetime = .keepAlways
            add(shot)
            app.terminate()
        }
    }
}
