import XCTest

final class RuntimeTests: XCTestCase {
    private let app = XCUIApplication(bundleIdentifier: "com.rsm.underpressure")
    override func setUpWithError() throws {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = .portrait
        app.launch()
    }
    override func tearDownWithError() throws {
        app.terminate()
        XCUIDevice.shared.orientation = .portrait
    }
    private func button(_ prefix: String) -> XCUIElement {
        app.buttons.matching(NSPredicate(format: "label BEGINSWITH[c] %@", prefix)).firstMatch
    }
    private func text(_ prefix: String) -> XCUIElement {
        app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH[c] %@", prefix)).firstMatch
    }
    private func tap(_ prefix: String, timeout: TimeInterval = 12) {
        let b = button(prefix)
        XCTAssertTrue(b.waitForExistence(timeout: timeout), "Missing button \(prefix)")
        XCTAssertTrue(b.isHittable, "Not hittable: \(prefix)")
        b.tap()
    }
    private func capture(_ name: String) {
        let a = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        a.name = name
        a.lifetime = .keepAlways
        add(a)
    }
    private func waitUntil(_ label: String, timeout: TimeInterval = 12, _ condition: () -> Bool) {
        let end = Date().addingTimeInterval(timeout)
        repeat {
            if condition() { return }
            Thread.sleep(forTimeInterval: 0.15)
        } while Date() < end
        XCTFail("Timeout: \(label)")
    }
    func testOfflinePracticeDecisionAndRescue() throws {
        // A fresh simulator install and native local practice only; never join remote rooms.
        XCTAssertTrue(button("Dive").waitForExistence(timeout: 25))
        for label in ["Dive","Crew","Locker","Logbook","Settings"] {
            XCTAssertTrue(button(label).isHittable, "Home action \(label)")
        }
        capture("01-home-portrait")
        tap("Dive")
        tap("Practice with bots")
        XCTAssertTrue(text("OFFLINE PRACTICE").waitForExistence(timeout: 15))
        capture("02-offline-ready")
        tap("Start dive")
        let stay = button("STAY"), escape = button("ESCAPE")
        XCTAssertTrue(escape.waitForExistence(timeout: 10))
        XCTAssertTrue(stay.isHittable && escape.isHittable)
        XCTAssertGreaterThanOrEqual(stay.frame.height, 44)
        XCTAssertGreaterThanOrEqual(escape.frame.height, 44)
        XCTAssertFalse(stay.frame.intersects(escape.frame))
        capture("03-portrait-decision")
        // Tap real native WebKit accessibility controls before the actual 6.5s deadline.
        escape.tap()
        XCTAssertTrue(text("Accepted: Escape").waitForExistence(timeout: 4), "Choice did not become authoritative")
        waitUntil("personal receipt", timeout: 15) {
            self.text("Escaped").exists || self.text("Solo launch").exists || self.text("Close call").exists
        }
        capture("04-personal-result")
        if button("Rescue").exists {
            XCTAssertTrue(text("You: #").waitForExistence(timeout: 4))
            XCTAssertTrue(button("Watch crew").exists)
            capture("05-live-rescue")
            tap("Rescue")
            tap("Outside")
            capture("06-exterior")
            tap("Dive view")
        }
        // Observe the real next dive, with no game-clock or RNG instrumentation.
        XCTAssertTrue(text("DIVE 2/6").waitForExistence(timeout: 100))
        XCTAssertTrue(button("ESCAPE").waitForExistence(timeout: 5))
        XCUIDevice.shared.orientation = .landscapeLeft
        waitUntil("landscape controls", timeout: 3) {
            self.button("ESCAPE").isHittable && self.button("STAY").isHittable
        }
        capture("07-landscape-decision")
        // Do not rely on a second choice being timely after rotation; the first was checked.
        print("DT_NATIVE_RUNTIME_PASS")
    }
}
