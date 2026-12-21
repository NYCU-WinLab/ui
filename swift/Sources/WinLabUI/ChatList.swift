import SwiftUI
import UIKit

/// A member's or an agent's round picture, as the web's `avatar`: their picture when there is one, else the first
/// letter of their name in the muted colour on the muted fill, the same for everyone. The caller loads the picture.
public struct Avatar: View {
    let image: UIImage?
    let initial: String
    let size: CGFloat

    public init(image: UIImage?, initial: String, size: CGFloat = Control.field) {
        self.image = image
        self.initial = initial
        self.size = size
    }

    public var body: some View {
        ZStack {
            Circle().fill(.fill.tertiary)
            if let image {
                Image(uiImage: image).resizable().scaledToFill()
            } else {
                Text(initial)
                    .font(.system(size: size * 0.4))
                    .foregroundStyle(.secondary)
            }
        }
        .frame(width: size, height: size)
        .clipShape(.circle)
        .overlay { Circle().strokeBorder(.separator, lineWidth: 1 / 3) }
        .accessibilityHidden(true)
    }
}

/// A channel's picture where a person would have theirs: its symbol in white on the primary colour.
public struct ChannelPicture: View {
    let systemImage: String
    let size: CGFloat

    public init(systemImage: String, size: CGFloat = Control.field) {
        self.systemImage = systemImage
        self.size = size
    }

    public var body: some View {
        Image(systemName: systemImage)
            .font(.system(size: size * 0.42, weight: .semibold))
            .foregroundStyle(.white)
            .frame(width: size, height: size)
            .background(Color.brand.gradient, in: .circle)
            .accessibilityHidden(true)
    }
}

/// A channel's symbol in a list row, quiet, in an avatar's place.
public struct ListSymbol: View {
    let systemImage: String

    public init(systemImage: String) { self.systemImage = systemImage }

    public var body: some View {
        Image(systemName: systemImage)
            .font(.headline)
            .foregroundStyle(.secondary)
            .frame(width: Control.field, height: Control.field)
            .accessibilityHidden(true)
    }
}

/// The one sign of unread messages, as the web's `CountBadge`: the number in a capsule. `filled` is white on the
/// primary colour (what the reader is looking for); `quiet` is a muted number. Nothing at 0.
public struct CountBadge: View {
    public enum Style: Sendable { case filled, quiet }

    let count: Int
    let style: Style

    public init(_ count: Int, style: Style = .filled) {
        self.count = count
        self.style = style
    }

    public var body: some View {
        if count > 0 {
            Text(count, format: .number)
                .font(.footnote.weight(.semibold).monospacedDigit())
                .foregroundStyle(style == .filled ? AnyShapeStyle(.white) : AnyShapeStyle(.secondary))
                .padding(.horizontal, Space.small)
                .padding(.vertical, Space.hairline)
                .frame(minWidth: ChatSize.count)
                .background(style == .filled ? AnyShapeStyle(Color.brand) : AnyShapeStyle(.fill.tertiary), in: .capsule)
                .accessibilityLabel("\(count) 則未讀")
        }
    }
}

/// One conversation in the chat list: its picture, its name (bold while something is unread), when it last moved,
/// and the unread count at the end. No dot: the count is the one sign.
public struct ChatListRow<Picture: View>: View {
    let name: String
    let time: Date?
    let unread: Int
    let bold: Bool
    let picture: Picture

    /// `bold` defaults to having unread messages; pass it when something else counts, such as a new announcement.
    public init(name: String, time: Date?, unread: Int, bold: Bool? = nil, @ViewBuilder picture: () -> Picture) {
        self.name = name
        self.time = time
        self.unread = unread
        self.bold = bold ?? (unread > 0)
        self.picture = picture()
    }

    public var body: some View {
        HStack(spacing: Space.medium) {
            picture
            VStack(alignment: .leading, spacing: Space.hairline) {
                Text(name)
                    .font(.body.weight(bold ? .semibold : .regular))
                    .lineLimit(1)
                if let time {
                    Text(time, format: .relative(presentation: .named))
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                }
            }
            Spacer(minLength: 0)
            CountBadge(unread)
        }
        .padding(.vertical, Space.tight)
    }
}

/// A part of the chat list (channels, direct messages) in a plain list, with the system's section header. Nothing when empty.
public struct ChatSection<Content: View>: View {
    let title: String
    let isEmpty: Bool
    let content: Content

    public init(_ title: String, isEmpty: Bool = false, @ViewBuilder content: () -> Content) {
        self.title = title
        self.isEmpty = isEmpty
        self.content = content()
    }

    public var body: some View {
        if !isEmpty {
            Section(title) { content }
        }
    }
}
