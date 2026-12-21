import SwiftUI
import UIKit

// The kinds of message beyond words, as the web draws them: polls, tasks, announcements, cards of lab things
// (bento orders, meetings, photos, files) and files. Each sits in the bubble column at full bubble width.

/// The frame every card shares: a rounded box with a hairline, as wide as the bubble column.
public struct CardFrame<Content: View>: View {
    let content: Content

    public init(@ViewBuilder content: () -> Content) { self.content = content() }

    public var body: some View {
        content
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(.background.secondary, in: .rect(cornerRadius: Corner.card, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: Corner.card, style: .continuous).strokeBorder(.separator))
            .frame(maxWidth: ChatSize.cardWidth)
    }
}

// MARK: Poll

/// A poll, as the web's `poll-card`: the question, each option with its bar and count, the reader's choice ticked.
/// Pressing an option votes, pressing it again takes it back; a closed poll only shows its results.
public struct PollCard: View {
    public struct Option: Identifiable, Hashable, Sendable {
        public let id: String
        public let text: String
        public let count: Int
        public let mine: Bool

        public init(id: String, text: String, count: Int, mine: Bool) {
            self.id = id
            self.text = text
            self.count = count
            self.mine = mine
        }
    }

    let question: String
    let options: [Option]
    let voters: Int
    let multiple: Bool
    let closed: Bool
    let closes: Date?
    let vote: (([String]) -> Void)?

    /// `vote` gets every option the reader has chosen after the press; nil shows the poll without voting.
    public init(question: String, options: [Option], voters: Int, multiple: Bool, closed: Bool, closes: Date? = nil,
                vote: (([String]) -> Void)?) {
        self.question = question
        self.options = options
        self.voters = voters
        self.multiple = multiple
        self.closed = closed
        self.closes = closes
        self.vote = vote
    }

    public var body: some View {
        CardFrame {
            VStack(alignment: .leading, spacing: Space.medium) {
                HStack(alignment: .firstTextBaseline, spacing: Space.small) {
                    Image(systemName: "chart.bar.fill").foregroundStyle(Color.brand)
                    MessageText(text: question).font(.body.weight(.semibold))
                }
                ForEach(options) { option in
                    Button { choose(option) } label: { row(option) }
                        .buttonStyle(.plain)
                        .disabled(closed || vote == nil)
                        .accessibilityLabel("\(option.text) \(option.count) 票\(option.mine ? " 已選" : "")")
                }
                Text(footer).font(.footnote).foregroundStyle(.secondary)
            }
            .padding(Space.large)
        }
        .accessibilityIdentifier("poll")
    }

    private func row(_ option: Option) -> some View {
        // The bar is the part of the voters, so several choices can add up to more than 100%.
        let share = voters == 0 ? 0 : Double(option.count) / Double(voters)
        return HStack(spacing: Space.small) {
            Image(systemName: option.mine ? "checkmark.circle.fill" : "circle")
                .foregroundStyle(option.mine ? AnyShapeStyle(Color.brand) : AnyShapeStyle(.tertiary))
            Text(option.text).frame(maxWidth: .infinity, alignment: .leading)
            Text("\(option.count)").monospacedDigit().foregroundStyle(.secondary)
        }
        .padding(.horizontal, Space.medium)
        .padding(.vertical, Space.small)
        // A row is a button: never shorter than the 44 pt a finger needs.
        .frame(minHeight: Control.tap)
        .background(alignment: .leading) {
            GeometryReader { box in
                Rectangle().fill(Color.brand.opacity(option.mine ? 0.22 : 0.1))
                    .frame(width: box.size.width * share)
            }
        }
        .background(.fill.quaternary)
        .clipShape(.rect(cornerRadius: Corner.inner, style: .continuous))
        .contentShape(.rect)
    }

    private var footer: String {
        let people = "\(voters) 人投票"
        if closed { return "\(people)，已結束" }
        let kind = multiple ? "可複選" : "單選"
        guard let closes else { return "\(people)，\(kind)" }
        return "\(people)，\(kind)，\(closes.chatTime) 截止"
    }

    private func choose(_ option: Option) {
        guard let vote, !closed else { return }
        let chosen = options.filter(\.mine).map(\.id)
        if multiple {
            vote(option.mine ? chosen.filter { $0 != option.id } : chosen + [option.id])
        } else {
            vote(option.mine ? [] : [option.id])
        }
    }
}

// MARK: Task

/// A task: its status, subject, due day and who it is for. Pressing it opens the task.
public struct TaskCard: View {
    let title: String
    let status: String
    let due: String?
    let assignees: [String]
    let open: () -> Void

    /// `status` is the portal's (open, doing, blocked, done, cancelled); `due` is a day as YYYY-MM-DD.
    public init(title: String, status: String, due: String?, assignees: [String], open: @escaping () -> Void) {
        self.title = title
        self.status = status
        self.due = due
        self.assignees = assignees
        self.open = open
    }

    public var body: some View {
        Button(action: open) {
            CardFrame {
                VStack(alignment: .leading, spacing: Space.small) {
                    HStack(spacing: Space.small) {
                        Label(Self.label[status] ?? status, systemImage: Self.symbol[status] ?? "circle")
                            .font(.footnote.weight(.semibold))
                            .foregroundStyle(Self.tone(status))
                        Spacer()
                        if let due { Text("\(Self.day(due)) 前").font(.footnote).foregroundStyle(.secondary) }
                    }
                    Text(title).font(.body.weight(.semibold)).multilineTextAlignment(.leading)
                    if !assignees.isEmpty {
                        Text(assignees.joined(separator: "、")).font(.footnote).foregroundStyle(.secondary)
                    }
                }
                .padding(Space.large)
            }
        }
        .buttonStyle(.plain)
        .accessibilityIdentifier("task")
    }

    static let label = ["open": "待辦", "doing": "進行中", "blocked": "卡住", "done": "完成", "cancelled": "取消"]
    static let symbol = ["open": "circle", "doing": "circle.lefthalf.filled", "blocked": "exclamationmark.circle",
                         "done": "checkmark.circle.fill", "cancelled": "xmark.circle"]

    static func tone(_ status: String) -> Color {
        switch status {
        case "doing": .brand
        case "blocked": .orange
        case "done": .green
        default: .secondary
        }
    }

    static func day(_ text: String) -> String {
        let parts = text.split(separator: "-")
        guard parts.count == 3, let m = Int(parts[1]), let d = Int(parts[2]) else { return text }
        return "\(m)/\(d)"
    }
}

// MARK: Announcement

/// A lab announcement: marked as one, its title, then its words; an unread one carries a dot.
public struct AnnouncementCard: View {
    let title: String?
    let words: String
    let unread: Bool

    public init(title: String?, words: String, unread: Bool) {
        self.title = title
        self.words = words
        self.unread = unread
    }

    public var body: some View {
        CardFrame {
            VStack(alignment: .leading, spacing: Space.small) {
                HStack(spacing: Space.small) {
                    Label("公告", systemImage: "megaphone.fill")
                        .font(.footnote.weight(.semibold))
                        .foregroundStyle(Color.brand)
                    if unread {
                        Circle().fill(.red).frame(width: Space.small, height: Space.small).accessibilityLabel("未讀")
                    }
                }
                if let title { Text(title).font(.headline) }
                if !words.isEmpty { MessageText(text: words) }
            }
            .padding(Space.large)
        }
        .accessibilityIdentifier("announcement")
    }
}

// MARK: Link cards

/// A card of a lab thing (a bento order, a meeting, a photo, a cloud file, a wiki page): its picture, title, a short
/// state such as 'taking orders', a detail, and a chevron. Pressing it opens the thing.
public struct LinkCard<Picture: View>: View {
    let title: String
    let detail: String?
    let badge: String?
    let open: () -> Void
    let picture: Picture

    /// `picture` is drawn at `ChatSize.cardThumb`, usually a `CardThumbnail`.
    public init(title: String, detail: String? = nil, badge: String? = nil, open: @escaping () -> Void,
                @ViewBuilder picture: () -> Picture) {
        self.title = title
        self.detail = detail
        self.badge = badge
        self.open = open
        self.picture = picture()
    }

    public var body: some View {
        Button(action: open) {
            CardFrame {
                HStack(spacing: Space.medium) {
                    picture
                    VStack(alignment: .leading, spacing: Space.hairline) {
                        HStack(spacing: Space.small) {
                            Text(title).font(.body.weight(.semibold)).lineLimit(1)
                            if let badge {
                                Text(badge).font(.caption2.weight(.semibold))
                                    .padding(.horizontal, Space.small).padding(.vertical, Space.hairline)
                                    .background(.fill.tertiary, in: .capsule)
                            }
                        }
                        if let detail, !detail.isEmpty {
                            Text(detail).font(.footnote).foregroundStyle(.secondary).lineLimit(2)
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    Image(systemName: "chevron.right").font(.footnote).foregroundStyle(.tertiary)
                }
                .padding(Space.medium)
                .frame(minHeight: ChatSize.cardRow)
            }
        }
        .buttonStyle(.plain)
    }
}

public extension LinkCard where Picture == CardSymbol {
    /// A card whose picture is the kind's symbol.
    init(title: String, detail: String? = nil, badge: String? = nil, systemImage: String,
         open: @escaping () -> Void) {
        self.init(title: title, detail: detail, badge: badge, open: open) {
            CardSymbol(systemImage: systemImage)
        }
    }
}

/// A card's picture: the picture once the caller has it, an empty tile while it loads, else the kind's symbol in
/// the primary colour on its tint.
public struct CardThumbnail: View {
    let image: UIImage?
    let systemImage: String
    let loading: Bool

    public init(image: UIImage?, systemImage: String, loading: Bool) {
        self.image = image
        self.systemImage = systemImage
        self.loading = loading
    }

    public var body: some View {
        Group {
            if let image {
                Image(uiImage: image).resizable().scaledToFill()
                    .accessibilityIdentifier("card-picture")
            } else if loading {
                Color.clear
            } else {
                Color.brand.opacity(0.12).overlay {
                    Image(systemName: systemImage).font(.title3).foregroundStyle(Color.brand)
                }
            }
        }
        .frame(width: ChatSize.cardThumb, height: ChatSize.cardThumb)
        .background(.fill.tertiary)
        .clipShape(.rect(cornerRadius: Corner.inner))
    }
}

/// A card's symbol in the primary colour on its tint, where a picture would be.
public struct CardSymbol: View {
    let systemImage: String

    public init(systemImage: String) { self.systemImage = systemImage }

    public var body: some View {
        Image(systemName: systemImage)
            .font(.title3)
            .foregroundStyle(Color.brand)
            .frame(width: ChatSize.cardThumb, height: ChatSize.cardThumb)
            .background(Color.brand.opacity(0.12), in: .rect(cornerRadius: Corner.inner))
    }
}

/// A card the reader may not see, or one still loading (`text` nil: a blank row in the placeholder look).
public struct QuietCard: View {
    let text: String?
    let systemImage: String

    public init(_ text: String?, systemImage: String = "lock") {
        self.text = text
        self.systemImage = systemImage
    }

    public var body: some View {
        if let text {
            CardFrame {
                Label(text, systemImage: systemImage)
                    .font(.callout).foregroundStyle(.secondary)
                    .padding(Space.large)
            }
        } else {
            CardFrame { Color.clear.frame(height: ChatSize.cardRow) }.redacted(reason: .placeholder)
        }
    }
}

// MARK: Files

/// A file that is not a picture: its kind, its name, and a download sign. Pressing it opens the file.
public struct FileCard: View {
    /// Where the download of the file stands: nothing yet, under way (its share when known), or failed and why.
    public enum Status: Equatable, Sendable {
        case idle
        case loading(Double?)
        case failed(String)
    }

    let name: String
    let isPDF: Bool
    let status: Status
    let open: () -> Void

    /// A tap downloads the file and previews it; a failure says why under the name, and another tap tries again.
    public init(name: String, isPDF: Bool = false, status: Status = .idle, open: @escaping () -> Void) {
        self.name = name
        self.isPDF = isPDF
        self.status = status
        self.open = open
    }

    public var body: some View {
        Button(action: open) {
            CardFrame {
                HStack(spacing: Space.medium) {
                    CardSymbol(systemImage: isPDF ? "doc.richtext" : "doc")
                    VStack(alignment: .leading, spacing: Space.hairline) {
                        Text(name).font(.callout.weight(.semibold)).lineLimit(2)
                        if case .failed(let reason) = status {
                            Text(reason).font(.caption).foregroundStyle(.red)
                                .accessibilityIdentifier("file-error")
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    switch status {
                    case .loading(let done):
                        Group {
                            if let done { ProgressView(value: done) } else { ProgressView() }
                        }
                        .progressViewStyle(.circular)
                        .accessibilityIdentifier("file-progress")
                    case .failed:
                        Image(systemName: "arrow.clockwise.circle").foregroundStyle(.secondary)
                    case .idle:
                        Image(systemName: "arrow.down.circle").foregroundStyle(.secondary)
                    }
                }
                .padding(Space.medium)
            }
        }
        .buttonStyle(.plain)
        .accessibilityIdentifier("file")
    }
}
