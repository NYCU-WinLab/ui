import SwiftUI

/// A message's words as the portal website shows them: lists, quotes, code and tables as blocks; `code`, **bold**,
/// ~~strike~~ and links inside each; every other mark as typed (MessageMarkdown). As wide as its words, up to the
/// bubble. Relative links resolve against `messageLinkBase`.
public struct MessageText: View {
    let text: String
    @Environment(\.messageLinkBase) private var base

    public init(text: String) { self.text = text }

    public var body: some View {
        let blocks = MessageMarkdown.blocks(text)
        VStack(alignment: .leading, spacing: 0) {
            ForEach(Array(blocks.enumerated()), id: \.offset) { index, block in
                view(block)
                    .padding(.top, index == 0 ? 0 : Self.gap(blocks[index - 1], block))
            }
        }
        .lineSpacing(ChatSize.lineSpacing)
        .textSelection(.enabled)
    }

    /// Items of one list sit `ChatSize.itemGap` apart; every other pair of blocks `ChatSize.blockGap`.
    private static func gap(_ before: MessageMarkdown.Block, _ block: MessageMarkdown.Block) -> CGFloat {
        if case .item = before, case .item = block { return ChatSize.itemGap }
        return ChatSize.blockGap
    }

    @ViewBuilder private func view(_ block: MessageMarkdown.Block) -> some View {
        switch block {
        case .paragraph(let words):
            Text(inline(words))
        case .item(let marker, let depth, let words):
            HStack(alignment: .firstTextBaseline, spacing: Space.small) {
                Text(marker)
                    .monospacedDigit()
                    .fontWeight(marker == "•" ? .heavy : .regular)
                    .foregroundStyle(.secondary)
                    .frame(minWidth: ChatSize.listMarker, alignment: .trailing)
                Text(inline(words))
            }
            .padding(.leading, CGFloat(depth) * ChatSize.listIndent)
        case .code(let code):
            ScrollView(.horizontal, showsIndicators: false) {
                Text(code)
                    .font(.callout.monospaced())
                    .lineSpacing(ChatSize.codeLineSpacing)
                    .padding(.horizontal, Space.medium)
                    .padding(.vertical, Space.small)
            }
            .background(.fill.tertiary, in: .rect(cornerRadius: Corner.inner))
        case .quote(let words):
            MessageText(text: words)
                .foregroundStyle(.secondary)
                .padding(.leading, Space.medium)
                .overlay(alignment: .leading) {
                    Capsule().fill(.separator).frame(width: ChatSize.quoteBar)
                }
        case .table(let header, let rows):
            ScrollView(.horizontal, showsIndicators: false) {
                Grid(alignment: .leading, horizontalSpacing: Space.large, verticalSpacing: Space.small) {
                    GridRow {
                        ForEach(Array(header.enumerated()), id: \.offset) { _, cell in
                            Text(inline(cell)).fontWeight(.medium).foregroundStyle(.secondary)
                        }
                    }
                    ForEach(Array(rows.enumerated()), id: \.offset) { _, cells in
                        Divider()
                        GridRow {
                            ForEach(Array(cells.enumerated()), id: \.offset) { _, cell in
                                Text(inline(cell))
                            }
                        }
                    }
                }
                .font(.callout)
            }
        }
    }

    /// Inline code in the code face on a light fill, as on the website; links underlined.
    private func inline(_ words: String) -> AttributedString {
        var rich = MessageMarkdown.inline(words, base: base)
        for run in rich.runs {
            if run.inlinePresentationIntent?.contains(.code) == true {
                rich[run.range].font = .body.monospaced()
                rich[run.range].backgroundColor = Color.primary.opacity(0.08)
            }
            if run.link != nil {
                rich[run.range].underlineStyle = .single
            }
        }
        return rich
    }
}

public extension EnvironmentValues {
    /// The site that relative links in messages (/chat/..., /wiki/...) belong to, such as the portal's address.
    @Entry var messageLinkBase: URL? = nil
}
