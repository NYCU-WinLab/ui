import SwiftUI

// The top of a conversation in the look of Apple's Messages: no solid bar (the messages run under it and fade
// softly), a back button that carries the unread count, the conversation's large picture centred with its name in a
// glass pill over the picture's lower edge, and the system's floating glass buttons at the right.

/// The conversation's picture with its name in a pill over the picture's lower edge. A tap shows the details.
public struct ConversationTitle<Picture: View>: View {
    let name: String
    let action: () -> Void
    let picture: Picture

    /// `picture` is drawn at `ChatSize.headerAvatar`.
    public init(name: String, action: @escaping () -> Void, @ViewBuilder picture: () -> Picture) {
        self.name = name
        self.action = action
        self.picture = picture()
    }

    public var body: some View {
        Button(action: action) {
            VStack(spacing: -ChatSize.headerOverlap) {
                picture
                HStack(spacing: Space.tight) {
                    Text(name).lineLimit(1)
                    Image(systemName: "chevron.right").imageScale(.small).foregroundStyle(.secondary)
                }
                .font(.headline)
                .padding(.horizontal, Space.medium)
                .padding(.vertical, Space.tight)
                .glassEffect(.regular, in: .capsule)
            }
            .offset(y: ChatSize.headerDrop)
        }
        .buttonStyle(.plain)
        .accessibilityLabel(name)
        .accessibilityIdentifier("conversation-title")
    }
}

/// The back button of a conversation: a chevron and the unread messages of the other conversations.
public struct BackButton: View {
    let unread: Int
    let action: () -> Void

    public init(unread: Int, action: @escaping () -> Void) {
        self.unread = unread
        self.action = action
    }

    public var body: some View {
        Button(action: action) {
            HStack(spacing: Space.tight) {
                Image(systemName: "chevron.left").fontWeight(.semibold)
                if unread > 0 {
                    Text("\(unread)").monospacedDigit()
                }
            }
        }
        .accessibilityLabel(unread > 0 ? "返回，\(unread) 則未讀" : "返回")
        .accessibilityIdentifier("back")
    }
}

/// The header of a conversation: the back button at the left, the title in the middle, `trailing` (such as a call
/// button) at the right, all in the system's floating glass with no bar behind them. `title` names the screen for
/// VoiceOver. The picture hangs below the bar: the screen's timeline starts `ChatSize.headerClearance` lower
/// (`.contentMargins(.top, ChatSize.headerClearance, for: .scrollContent)`).
///
/// The system back button is hidden, so the app keeps the edge swipe that goes back by being the delegate of
/// `UINavigationController.interactivePopGestureRecognizer`.
public struct ConversationHeader<Picture: View, Trailing: View>: ViewModifier {
    let name: String
    let unread: Int
    let back: () -> Void
    let details: () -> Void
    let picture: Picture
    let trailing: Trailing

    public init(name: String, unread: Int, back: @escaping () -> Void, details: @escaping () -> Void,
                @ViewBuilder picture: () -> Picture, @ViewBuilder trailing: () -> Trailing) {
        self.name = name
        self.unread = unread
        self.back = back
        self.details = details
        self.picture = picture()
        self.trailing = trailing()
    }

    public func body(content: Content) -> some View {
        content
            .navigationBarBackButtonHidden()
            .toolbarBackgroundVisibility(.hidden, for: .navigationBar)
            .navigationTitle(name)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) { BackButton(unread: unread, action: back) }
                ToolbarItem(placement: .principal) {
                    ConversationTitle(name: name, action: details) { picture }
                }
                ToolbarItem(placement: .topBarTrailing) { trailing }
            }
    }
}

public extension View {
    /// The Messages header on a conversation screen; see `ConversationHeader`.
    func conversationHeader<Picture: View, Trailing: View>(
        name: String, unread: Int, back: @escaping () -> Void, details: @escaping () -> Void,
        @ViewBuilder picture: () -> Picture, @ViewBuilder trailing: () -> Trailing
    ) -> some View {
        modifier(ConversationHeader(name: name, unread: unread, back: back, details: details,
                                    picture: picture, trailing: trailing))
    }
}
