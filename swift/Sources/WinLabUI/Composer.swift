import SwiftUI
import UIKit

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
                .padding(.leading, ChatSize.input + Space.small + Space.medium)
                .transition(.move(edge: .bottom).combined(with: .opacity))
            }
            HStack(alignment: .bottom, spacing: Space.small) {
                Button(action: plus) {
                    Image(systemName: "plus")
                        .font(.body.weight(.medium))
                        .foregroundStyle(.secondary)
                        .frame(width: ChatSize.input, height: ChatSize.input)
                        .contentShape(.circle)
                }
                .buttonStyle(.plain)
                .glassEffect(.regular.interactive(), in: .circle)
                .tapTarget(Space.tight)
                .accessibilityLabel("加照片")
                .accessibilityIdentifier("plus")
                capsule
            }
        }
        .padding(.horizontal, Space.medium)
        .padding(.vertical, Space.small)
    }

    private var capsule: some View {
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
            HStack(alignment: .bottom, spacing: Space.tight) {
                TextField("訊息", text: $text, axis: .vertical)
                    .lineLimit(1...ChatSize.composerLines)
                    .focused(typing)
                    .padding(.leading, Space.medium)
                    .padding(.vertical, Space.small)
                    .frame(minHeight: ChatSize.input)
                    .accessibilityIdentifier("composer")
                if ready {
                    Button(action: send) {
                        Image(systemName: "arrow.up")
                            .font(.subheadline.weight(.bold))
                            .foregroundStyle(.white)
                            .frame(width: ChatSize.send, height: ChatSize.send)
                            .background(Color.brand, in: .circle)
                    }
                    .buttonStyle(.plain)
                    .padding(Space.tight)
                    // 28 pt drawn, 36 pt with its padding, grown to the 44 pt a finger needs (Control.tap).
                    .tapTarget((Control.tap - ChatSize.send) / 2 - Space.tight)
                    .transition(.scale.combined(with: .opacity))
                    .accessibilityLabel("傳送")
                    .accessibilityIdentifier("send")
                }
            }
            .padding(.trailing, ready ? 0 : Space.medium)
        }
        .glassEffect(.regular.interactive(), in: .rect(cornerRadius: ChatSize.input / 2, style: .continuous))
        .animation(.snappy, value: ready)
    }
}
