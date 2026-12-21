import SwiftUI
import UIKit

/// The geometry of a field with a round control inside it, such as the composer's capsule and its send button. Every
/// number follows from the field's one-line height and one inset, so the control sits the same distance from each
/// edge it touches, at every text size:
///
/// - the field is one line of body text with `Space.small` above and below;
/// - the control is the field less the inset on both sides, so top, bottom and trailing gaps are all `inset`;
/// - the field's corner is the control's corner plus the inset (concentric), here a capsule.
///
/// In a field that grew to several lines the control stays at the bottom, its bottom and trailing gaps equal.
public struct FieldGeometry: Equatable, Sendable {
    /// The room between a control and each edge of the field it touches.
    public static let inset: CGFloat = Space.tight

    /// One line of the field's text, with its room above and below.
    public let height: CGFloat
    /// The round control inside the field.
    public var control: CGFloat { height - 2 * Self.inset }
    /// The field's corner, concentric with the control's.
    public var corner: CGFloat { control / 2 + Self.inset }
    /// The room the field's text leaves at its end for the control.
    public var textEnd: CGFloat { control + 2 * Self.inset }

    /// `lineHeight` is one line of the field's font.
    public init(lineHeight: CGFloat) {
        height = (lineHeight + 2 * Space.small).rounded(.up)
    }

    /// The geometry for body text at a Dynamic Type size.
    public init(_ size: DynamicTypeSize) {
        let traits = UITraitCollection(preferredContentSizeCategory: UIContentSizeCategory(size))
        self.init(lineHeight: UIFont.preferredFont(forTextStyle: .body, compatibleWith: traits).lineHeight)
    }
}


/// The input row of Messages, the web's `composer` on a phone: a small round + at the left, then one capsule one
/// line tall that grows to `ChatSize.composerLines`. Photos waiting to go sit in the top of the capsule; the send
/// button sits inside its right end, in the primary colour, only when there is something to send. A message being
/// answered shows above, with an X to drop it.
public struct Composer: View {
    /// The message a reply answers: who wrote it and its words.
    public struct Reply: Equatable, Sendable {
        public let author: String
        public let text: String

        public init(author: String, text: String) {
            self.author = author
            self.text = text
        }
    }

    @Environment(\.dynamicTypeSize) private var typeSize
    @Binding var text: String
    let typing: FocusState<Bool>.Binding
    let images: [UIImage]
    let reply: Reply?
    let plus: () -> Void
    let removeImage: (Int) -> Void
    let cancelReply: () -> Void
    let send: () -> Void

    public init(text: Binding<String>, typing: FocusState<Bool>.Binding, images: [UIImage] = [], reply: Reply? = nil,
                plus: @escaping () -> Void, removeImage: @escaping (Int) -> Void = { _ in },
                cancelReply: @escaping () -> Void = {}, send: @escaping () -> Void) {
        _text = text
        self.typing = typing
        self.images = images
        self.reply = reply
        self.plus = plus
        self.removeImage = removeImage
        self.cancelReply = cancelReply
        self.send = send
    }

    /// Text or photos to send.
    private var ready: Bool { !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || !images.isEmpty }

    public var body: some View {
        let field = FieldGeometry(typeSize)
        VStack(alignment: .leading, spacing: Space.small) {
            if let reply {
                HStack {
                    VStack(alignment: .leading, spacing: 0) {
                        Text("回覆 \(reply.author)").font(.caption.weight(.semibold))
                        Text(reply.text).font(.caption).lineLimit(1)
                    }
                    .foregroundStyle(.secondary)
                    Spacer()
                    Button("取消回覆", systemImage: "xmark", action: cancelReply)
                        .labelStyle(.iconOnly)
                        .frame(minWidth: Control.tap, minHeight: Control.tap)
                }
                .padding(.leading, field.height + Space.small + Space.medium)
                .transition(.move(edge: .bottom).combined(with: .opacity))
            }
            HStack(alignment: .bottom, spacing: Space.small) {
                Button(action: plus) {
                    Image(systemName: "plus")
                        .font(.body.weight(.medium))
                        .foregroundStyle(.secondary)
                        .frame(width: field.height, height: field.height)
                        .contentShape(.circle)
                }
                .buttonStyle(.plain)
                .glassEffect(.regular.interactive(), in: .circle)
                .accessibilityLabel("加照片")
                .accessibilityIdentifier("plus")
                capsule(field)
            }
        }
        .padding(.horizontal, Space.medium)
        .padding(.vertical, Space.small)
    }

    private func capsule(_ field: FieldGeometry) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            if !images.isEmpty {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: Space.small) {
                        ForEach(Array(images.enumerated()), id: \.offset) { index, image in
                            Image(uiImage: image).resizable().scaledToFill()
                                .frame(width: Control.thumbnail, height: Control.thumbnail)
                                .clipShape(.rect(cornerRadius: Corner.inner, style: .continuous))
                                .overlay(alignment: .topTrailing) {
                                    Button { removeImage(index) } label: {
                                        Image(systemName: "xmark.circle.fill")
                                            .symbolRenderingMode(.palette)
                                            .foregroundStyle(.white, .black.opacity(0.6))
                                            // About 20 pt drawn, 44 pt to the finger.
                                            .tapTarget(Space.medium)
                                    }
                                    .buttonStyle(.plain)
                                    .padding(Space.tight)
                                    .accessibilityLabel("移除照片")
                                }
                        }
                    }
                    .padding(Space.small)
                }
                Divider()
            }
            // One line is `field.height` tall: the text's line and `Space.small` above and below it.
            TextField("訊息", text: $text, axis: .vertical)
                .font(.body)
                .lineLimit(1...ChatSize.composerLines)
                .focused(typing)
                .padding(.leading, Space.medium)
                .padding(.trailing, ready ? field.textEnd : Space.medium)
                .padding(.vertical, Space.small)
                .frame(minHeight: field.height)
                .accessibilityIdentifier("composer")
        }
        // The send button hangs from the field's bottom trailing corner, `FieldGeometry.inset` from both edges; in
        // one line the field is the button and that inset on each side, so the top gap is the same.
        .overlay(alignment: .bottomTrailing) {
            if ready {
                Button(action: send) {
                    Image(systemName: "arrow.up")
                        .font(.subheadline.weight(.bold))
                        .foregroundStyle(.white)
                        .frame(width: field.control, height: field.control)
                        .background(Color.brand, in: .circle)
                }
                .buttonStyle(.plain)
                // Grown to the 44 pt a finger needs, over the inset around it.
                .tapTarget(max(FieldGeometry.inset, (Control.tap - field.control) / 2))
                .accessibilityLabel("傳送")
                .accessibilityIdentifier("send")
                .padding(FieldGeometry.inset)
                .transition(.scale.combined(with: .opacity))
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityIdentifier("composer-field")
        .glassEffect(.regular.interactive(), in: .rect(cornerRadius: field.corner, style: .continuous))
        .animation(.snappy, value: ready)
    }
}
