// swift-tools-version: 6.2
import PackageDescription

// WinLabUI: the WinLab design system's components for SwiftUI. The same names and colours as the web registry,
// drawn the way iOS draws. The WinLab iPhone app (NYCU-WinLab/ios) builds its chat screens from these alone.
let package = Package(
    name: "WinLabUI",
    platforms: [.iOS(.v26)],
    products: [
        .library(name: "WinLabUI", targets: ["WinLabUI"]),
    ],
    targets: [
        .target(
            name: "WinLabUI",
            path: "swift/Sources/WinLabUI",
            swiftSettings: [.defaultIsolation(MainActor.self)]
        ),
        // Reads app/globals.css, the web's tokens, and fails when the Swift colours drift from it.
        .testTarget(name: "TokenTests", dependencies: ["WinLabUI"], path: "swift/Tests/TokenTests"),
    ]
)
