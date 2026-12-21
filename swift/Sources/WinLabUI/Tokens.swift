import SwiftUI
import UIKit

// The WinLab look on iOS. A screen takes its colours, spaces, corners and sizes from here and writes no number of
// its own. The colours are the web registry's (app/globals.css), which TokenTests checks; spaces and corners are
// the ones iOS reads well at, as the web's are for a browser.

public extension Color {
    /// WinLab's primary colour, ultramarine (Pantone 286 C): the web's `--primary`, light and dark. It marks what the
    /// reader looks for: their own bubbles, unread counts, the send button.
    static let brand = Color(uiColor: UIColor { traits in
        traits.userInterfaceStyle == .dark ? Brand.dark : Brand.light
    })
}

/// The primary colour's two values, in sRGB.
public enum Brand {
    /// `oklch(0.378 0.182 262.5)`, #0033A0.
    public static let light = UIColor(red: 0x00 / 255, green: 0x33 / 255, blue: 0xA0 / 255, alpha: 1)
    /// `oklch(0.68 0.168 262.5)`, #5E94FF: 6.7:1 on the dark page.
    public static let dark = UIColor(red: 0x5E / 255, green: 0x94 / 255, blue: 0xFF / 255, alpha: 1)
}

/// The web's two type sizes as Dynamic Type styles, so they follow the reader's text size. Everything else on a
/// screen is a system text style, set apart by weight and colour as on the web.
public enum TypeScale {
    /// The web's `text-title`: a page or sheet title.
    public static let title = Font.title2.weight(.semibold)
    /// The web's `text-body`: what people read.
    public static let body = Font.body
}

/// Spaces, from the gap between two lines to the gap between two blocks.
public enum Space {
    /// A badge's text from its edge.
    public static let hairline: CGFloat = 2
    /// A line and the line under it.
    public static let tight: CGFloat = 4
    /// Items side by side.
    public static let small: CGFloat = 8
    /// Groups inside a card, and text from the side of a bubble.
    public static let medium: CGFloat = 12
    /// Paragraphs, and content from the edge of a card.
    public static let large: CGFloat = 16
    /// A floating control from the screen's edge.
    public static let edge: CGFloat = 20
    /// Blocks apart.
    public static let section: CGFloat = 24
    /// Large empty margins.
    public static let wide: CGFloat = 32
}

/// Corners, from small things inside a card to the card itself.
public enum Corner {
    /// Code, a thumbnail, a poll option.
    public static let inner: CGFloat = 12
    /// Photos.
    public static let picture: CGFloat = 16
    /// A message bubble.
    public static let bubble: CGFloat = 18
    /// A card in the bubble column, a picture in a message.
    public static let card: CGFloat = 20
}

/// Sizes of controls and of the things in a chat.
public enum Control {
    /// The icon inside a round button.
    public static let icon: CGFloat = 24
    /// An avatar in a list row, a one-line field.
    public static let field: CGFloat = 40
    /// The smallest tap target (HIG: 44 pt).
    public static let tap: CGFloat = 44
    /// The widest and the tallest a photo in a message grows.
    public static let photoWidth: CGFloat = 240
    public static let photoHeight: CGFloat = 320
    /// A photo waiting in the composer.
    public static let thumbnail: CGFloat = 64
}

/// The chat's own sizes (iPhone).
public enum ChatSize {
    /// A member's picture beside the last bubble of their run in a channel, as in a group in Messages.
    public static let runAvatar: CGFloat = 28
    /// The room a bubble leaves on the far side of the screen.
    public static let farSide: CGFloat = 56
    // The words of a message: the values Loki approved in the Kilo app's chat (zyx-tw/app: ChatBubble,
    // ChatMetrics.blockGap, MarkdownText), as NYCU-WinLab/ios#13 collected them. A chat view writes none itself.

    /// The words of a bubble from its sides, and from its top and bottom.
    public static let bubblePaddingH: CGFloat = Space.large
    public static let bubblePaddingV: CGFloat = Space.medium
    /// The room between 2 lines of one paragraph.
    public static let lineSpacing: CGFloat = 6
    /// The line spacing of the Kilo app's Markdown words (its MarkdownText), which the gap between blocks starts
    /// from: measured side by side, starting from our 6 left paragraphs 2.5 pt closer than Kilo's.
    static let markdownLineSpacing: CGFloat = 8
    /// The room between 2 blocks of one message (paragraphs, a list, code, a quote, a table): Kilo's Markdown line
    /// spacing and 0.7 of a line more, so each paragraph reads as one. A line is about 1.25 of the words' size.
    public static func blockGap(size: CGFloat) -> CGFloat {
        markdownLineSpacing + (size * 1.25 * 0.7).rounded()
    }
    /// `blockGap(size:)` at the reader's body text size (23 at the default 17 pt).
    public static var blockGap: CGFloat { blockGap(size: UIFont.preferredFont(forTextStyle: .body).pointSize) }
    /// The room between 2 lines of a code block, set closer than words.
    public static let codeLineSpacing: CGFloat = 3
    /// The room between 2 items of one list: one list reads as one block.
    public static let itemGap: CGFloat = Space.small
    /// How far each level of a nested list moves in, and the least width of a list's marker (• or 12.).
    public static let listIndent: CGFloat = Space.edge
    public static let listMarker: CGFloat = 14
    /// Between 2 bubbles of one person's run, and between 2 runs (another person, or after a call or a system line):
    /// 24, as the Kilo app leaves between speakers.
    public static let runGap: CGFloat = Space.tight
    public static let speakerGap: CGFloat = Space.section
    /// The send button's room from the composer's edges, at the default text size (`FieldGeometry`).
    public static let fieldInset: CGFloat = 5
    /// The widest a bubble's words run, so long messages wrap at a readable line on a wide screen.
    public static let bubbleText: CGFloat = 520
    /// Cards in the bubble column: as wide as a bubble may be.
    public static let cardWidth: CGFloat = 300
    /// A card's picture or symbol, and a card row's height while it loads.
    public static let cardThumb: CGFloat = 40
    public static let cardRow: CGFloat = 60
    /// The bar at the side of a quote.
    public static let quoteBar: CGFloat = 3
    /// The smallest width of an unread count.
    public static let count: CGFloat = 22
    /// The capsule grows to this many lines, then scrolls.
    public static let composerLines = 6
    /// The conversation's picture at the top, and how far its name's pill rises over it.
    public static let headerAvatar: CGFloat = 56
    public static let headerOverlap: CGFloat = 10
    /// How far the header's picture sits below the middle of the bar: clear of the status bar, level with Messages'.
    public static let headerDrop: CGFloat = 16
    /// The room a timeline leaves at its top for the header's picture and name, which hang below the bar.
    public static let headerClearance: CGFloat = headerDrop + headerOverlap + Space.medium
}

public extension View {
    /// Grows what a small control answers to, around it, so a finger finds it (HIG: 44 pt) while the layout keeps
    /// its size.
    func tapTarget(_ grow: CGFloat = Space.small) -> some View {
        contentShape(.rect.inset(by: -grow))
    }

    /// The round icon button: glass, or filled for the main action.
    func roundButton(filled: Bool = false) -> some View {
        buttonStyle(GlassButtonStyle(filled: filled)).buttonBorderShape(.circle)
    }
}

/// Glass, or filled glass. One style, so a filled and a plain button can swap without moving.
public struct GlassButtonStyle: PrimitiveButtonStyle {
    public var filled = false

    public init(filled: Bool = false) { self.filled = filled }

    public func makeBody(configuration: Configuration) -> some View {
        if filled {
            Button(role: configuration.role, action: configuration.trigger) { configuration.label }
                .buttonStyle(.glassProminent)
        } else {
            // The symbol in the text colour, as the navigation bar draws its own buttons.
            Button(role: configuration.role, action: configuration.trigger) { configuration.label }
                .buttonStyle(.glass)
                .tint(.primary)
        }
    }
}

/// A round glass button that holds one symbol.
public struct RoundButton: View {
    let systemImage: String
    let label: String
    let filled: Bool
    let action: () -> Void

    public init(systemImage: String, label: String, filled: Bool = false, action: @escaping () -> Void) {
        self.systemImage = systemImage
        self.label = label
        self.filled = filled
        self.action = action
    }

    public var body: some View {
        Button(action: action) {
            Image(systemName: systemImage)
                .font(.body.weight(.semibold))
                .frame(width: Control.icon, height: Control.icon)
        }
        .roundButton(filled: filled)
        .accessibilityLabel(label)
    }
}
