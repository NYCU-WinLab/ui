import SwiftUI

/// The app's places in the system tab bar, with WinLab's primary colour on the chosen one. The caller builds the
/// `TabView` and its `Tab`s; an unread count goes on a tab with `.badge(_:)`.
public extension View {
    func appTabs() -> some View {
        tint(.brand)
    }
}
