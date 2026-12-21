import SwiftUI

// A conversation in the look of Apple's Messages, with WinLab's primary colour where Messages is green: bubbles in
// runs, plain rounded rectangles with no tail, the time as a quiet centred line between groups.

/// Who wrote a message: the member reading, on the right, or anyone else, on the left.
public nonisolated enum Side: Sendable { case mine, theirs }

/// A message's words in a bubble: sent ones in the primary colour, received ones on a neutral fill. The words sit
/// `ChatSize.bubblePaddingH` from the sides and `ChatSize.bubblePaddingV` from the top and bottom.
public struct MessageBubble<Content: View>: View {
    let side: Side
    let content: Content

    public init(side: Side, @ViewBuilder content: () -> Content) {
        self.side = side
        self.content = content()
    }

    public var body: some View {
        let round = RoundedRectangle(cornerRadius: Corner.bubble, style: .continuous)
        content
            .font(.body)
            .foregroundStyle(side == .mine ? AnyShapeStyle(.white) : AnyShapeStyle(.primary))
            .tint(side == .mine ? .white : .brand)
            .padding(.vertical, ChatSize.bubblePaddingV)
            .padding(.horizontal, ChatSize.bubblePaddingH)
            .background(Self.fill(side), in: round)
            .contentShape(round)
    }

    public static func fill(_ side: Side) -> Color {
        side == .mine ? .brand : Color(.systemGray5)
    }
}

public extension View {
    /// Puts a message on its side of the conversation, leaving room on the far side as Messages does. Long words wrap
    /// at a readable width on a wide screen; the bubble keeps its own width inside it.
    func chatSide(_ side: Side) -> some View {
        let edge: Alignment = side == .mine ? .trailing : .leading
        return frame(maxWidth: ChatSize.bubbleText, alignment: edge)
            .frame(maxWidth: .infinity, alignment: edge)
            .padding(side == .mine ? .leading : .trailing, ChatSize.farSide)
    }
}

/// The message a reply answers, above the reply's words inside its bubble, as the web's `ReplyQuote`: a bar, the
/// author, the first lines.
public struct ReplyQuote: View {
    let author: String
    let text: String

    public init(author: String, text: String) {
        self.author = author
        self.text = text
    }

    public var body: some View {
        HStack(spacing: Space.small) {
            Capsule().fill(.secondary).frame(width: ChatSize.quoteBar)
            VStack(alignment: .leading, spacing: 0) {
                Text(author).font(.caption.weight(.semibold))
                Text(text).font(.caption).lineLimit(2)
            }
            .opacity(0.8)
        }
        .fixedSize(horizontal: false, vertical: true)
    }
}

/// The quiet centred line above a message after a pause: today's time, yesterday, a weekday, then the date.
public struct TimeLine: View {
    let date: Date

    public init(_ date: Date) { self.date = date }

    public var body: some View {
        Text(date.chatTime)
            .font(.caption)
            .foregroundStyle(.secondary)
            .frame(maxWidth: .infinity)
            .padding(.top, ChatSize.speakerGap)
            .padding(.bottom, Space.small)
    }
}

/// What happened but nobody said, such as a changed name, as the web's `SystemLine`.
public struct SystemLine: View {
    let text: String

    public init(_ text: String) { self.text = text }

    public var body: some View {
        Text(text)
            .font(.caption)
            .foregroundStyle(.secondary)
            .multilineTextAlignment(.center)
            .frame(maxWidth: .infinity)
            .padding(.vertical, Space.small)
    }
}

/// The sender's name over the first bubble of a received run in a channel, lined up with the bubble's words.
public struct SenderName: View {
    let name: String

    public init(_ name: String) { self.name = name }

    public var body: some View {
        Text(name)
            .font(.caption)
            .foregroundStyle(.secondary)
            .padding(.leading, ChatSize.runAvatar + Space.small + ChatSize.bubblePaddingH)
            .accessibilityIdentifier("sender")
    }
}

/// How people reacted, as chips under the message: the emoji and a count, the reader's own in the primary colour.
/// Pressing a chip joins in or takes it back.
public struct Reactions: View {
    public struct Item: Hashable, Sendable {
        public let emoji: String
        public let count: Int
        public let mine: Bool

        public init(emoji: String, count: Int, mine: Bool) {
            self.emoji = emoji
            self.count = count
            self.mine = mine
        }
    }

    let items: [Item]
    let toggle: (String) -> Void

    public init(_ items: [Item], toggle: @escaping (String) -> Void) {
        self.items = items
        self.toggle = toggle
    }

    public var body: some View {
        HStack(spacing: Space.tight) {
            ForEach(items, id: \.emoji) { item in
                Button { toggle(item.emoji) } label: {
                    Text("\(item.emoji) \(item.count)")
                        .font(.footnote.monospacedDigit())
                        .padding(.horizontal, Space.small)
                        .padding(.vertical, Space.hairline)
                        .background(item.mine ? AnyShapeStyle(Color.brand.opacity(0.2)) : AnyShapeStyle(.fill.tertiary),
                                    in: .capsule)
                }
                .buttonStyle(.plain)
                // A footnote chip is about 22 pt tall: grown to more than the 44 pt a finger needs.
                .tapTarget(Space.medium)
                .accessibilityLabel("\(item.emoji) \(item.count) 人")
            }
        }
    }
}

public extension ChatSize {
    /// The room above a row of the timeline: none under a time line (it brings its own), `runGap` inside one
    /// person's run, `speakerGap` where another person (or the same one after something else) begins.
    static func rowGap(afterTimeLine: Bool, newRun: Bool) -> CGFloat {
        afterTimeLine ? 0 : newRun ? speakerGap : runGap
    }
}

public extension Date {
    /// The quiet line above a message after a pause: today's time, yesterday, a weekday within a week, then the date.
    var chatTime: String {
        let calendar = Calendar.current
        let time = formatted(date: .omitted, time: .shortened)
        if calendar.isDateInToday(self) { return "今天 \(time)" }
        if calendar.isDateInYesterday(self) { return "昨天 \(time)" }
        if let days = calendar.dateComponents([.day], from: self, to: .now).day, days < 7 {
            return "\(formatted(.dateTime.weekday(.wide))) \(time)"
        }
        return formatted(date: .abbreviated, time: .shortened)
    }
}
