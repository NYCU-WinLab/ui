import SwiftUI
import UIKit

/// The geometry of a field with a round control inside it, such as the composer's capsule and its send button. Every
/// number follows from the field's one-line height and one inset, so the control sits the same distance from each
/// edge it touches:
///
/// - the control is the field less the inset on both sides, so the top, bottom and trailing gaps are all `inset`;
/// - the field's corner is the control's corner plus the inset (concentric), here a capsule.
///
/// In a field that grew to several lines the control stays at the bottom, its bottom and trailing gaps equal.
public nonisolated struct FieldGeometry: Equatable, Sendable {
    /// One line of the field: its text and the room above and below it.
    public let height: CGFloat
    /// The room between the control and each edge of the field it touches.
    public let inset: CGFloat

    public init(height: CGFloat, inset: CGFloat) {
        self.height = height
        self.inset = inset
    }

    /// The round control inside the field.
    public var control: CGFloat { height - 2 * inset }
    /// The field's corner, concentric with the control's.
    public var corner: CGFloat { control / 2 + inset }
    /// The room the field's text leaves at its end for the control.
    public var textEnd: CGFloat { control + 2 * inset }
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

    /// The one-line height and the send button's inset, both growing with the reader's text size.
    @ScaledMetric(relativeTo: .body) private var height = Control.field
    @ScaledMetric(relativeTo: .body) private var inset = ChatSize.fieldInset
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
        let field = FieldGeometry(height: height, inset: inset)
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
                        .font(.title3.weight(.medium))
                        .foregroundStyle(.secondary)
                        .frame(width: field.height, height: field.height)
                        .contentShape(.circle)
                }
                .buttonStyle(.plain)
                .glassEffect(.regular.interactive(), in: .circle)
                // Grown to the 44 pt a finger needs while the row is shorter than that.
                .tapTarget(max(0, (Control.tap - field.height) / 2))
                .accessibilityLabel("加照片")
                .accessibilityIdentifier("plus")
                capsule(field)
            }
        }
        // Level with the header's round buttons, as in Messages.
        .padding(.horizontal, Space.large)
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
        // The send button hangs from the field's bottom trailing corner, `field.inset` from both edges; in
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
                .accessibilityLabel("傳送")
                .accessibilityIdentifier("send")
                // The 44 pt a finger needs, as a touch area behind the circle that the accessibility tree does not
                // see: a content shape would make the button's frame the touch area, not the circle drawn.
                .background {
                    Color.clear
                        .frame(width: Control.tap, height: Control.tap)
                        .contentShape(.rect)
                        .onTapGesture(perform: send)
                        .accessibilityHidden(true)
                }
                .padding(field.inset)
                .transition(.scale.combined(with: .opacity))
            }
        }
        // The capsule as an element of its own, its frame the capsule's: a container's frame would be only the union
        // of its children, short of the capsule's edges (tests measure the send button's gaps against it).
        .background {
            Color.clear.accessibilityElement().accessibilityIdentifier("input")
        }
        .glassEffect(.regular.interactive(), in: .rect(cornerRadius: field.corner, style: .continuous))
        .animation(.snappy, value: ready)
    }
}
