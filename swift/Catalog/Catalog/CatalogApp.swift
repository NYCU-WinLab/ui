import SwiftUI
import WinLabUI

// One screen per WinLabUI component, chosen with the launch argument `-screen <name>` (CatalogShots renders each).
// Every name, message and number is made up.

enum Screen: String, CaseIterable, Identifiable {
    case tokens, list, bubbles, cards, conversation, composer, tabs, long, field
    var id: String { rawValue }
}

@main
struct CatalogApp: App {
    var body: some Scene {
        WindowGroup {
            if let name = UserDefaults.standard.string(forKey: "screen"), let screen = Screen(rawValue: name) {
                CatalogScreen(screen: screen)
            } else {
                NavigationStack {
                    List(Screen.allCases) { screen in
                        NavigationLink(screen.rawValue) { CatalogScreen(screen: screen) }
                    }
                    .navigationTitle("WinLabUI")
                }
            }
        }
    }
}

struct CatalogScreen: View {
    let screen: Screen

    var body: some View {
        Group {
            switch screen {
            case .tokens: TokensScreen()
            case .list: ListScreen()
            case .bubbles: ScrollView { BubblesSample().padding(.vertical, Space.large) }
            case .cards: CardsScreen()
            case .conversation: ConversationSample()
            case .composer: ComposerScreen()
            case .tabs: TabsScreen()
            case .long: LongMessageScreen()
            case .field: FieldScreen()
            }
        }
        // A marker of its own: an identifier on the Group would pass down and hide the components' own identifiers.
        .background {
            Color.clear.accessibilityElement().accessibilityIdentifier("screen-\(screen.rawValue)")
        }
    }
}

// MARK: Tokens

struct TokensScreen: View {
    var body: some View {
        List {
            Section("顏色") {
                HStack(spacing: Space.medium) {
                    Circle().fill(Color.brand).frame(width: Control.field, height: Control.field)
                    Text("brand").font(TypeScale.body)
                }
            }
            Section("字級") {
                Text("標題 title").font(TypeScale.title)
                Text("內文 body").font(TypeScale.body)
            }
            Section("間距") {
                ForEach([("hairline", Space.hairline), ("tight", Space.tight), ("small", Space.small),
                         ("medium", Space.medium), ("large", Space.large), ("edge", Space.edge),
                         ("section", Space.section), ("wide", Space.wide)], id: \.0) { name, value in
                    HStack {
                        Rectangle().fill(Color.brand).frame(width: value, height: Space.large)
                        Text("\(name) \(Int(value))").font(.footnote.monospaced())
                    }
                }
            }
            Section("圓角") {
                HStack(spacing: Space.medium) {
                    ForEach([("inner", Corner.inner), ("picture", Corner.picture), ("bubble", Corner.bubble),
                             ("card", Corner.card)], id: \.0) { name, value in
                        VStack {
                            RoundedRectangle(cornerRadius: value, style: .continuous)
                                .fill(.fill.secondary).frame(width: 64, height: 64)
                            Text(name).font(.caption.monospaced())
                        }
                    }
                }
            }
            Section("按鈕") {
                HStack(spacing: Space.medium) {
                    RoundButton(systemImage: "phone", label: "通話") {}
                    RoundButton(systemImage: "video.fill", label: "視訊", filled: true) {}
                    CountBadge(3)
                    CountBadge(12, style: .quiet)
                }
            }
        }
    }
}

// MARK: Chat list

struct ListScreen: View {
    var body: some View {
        NavigationStack {
            List {
                ChatSection("頻道") {
                    ChatListRow(name: "WinLab", time: .now.addingTimeInterval(-300), unread: 2) {
                        ListSymbol(systemImage: "megaphone")
                    }
                    ChatListRow(name: "論文討論", time: .now.addingTimeInterval(-3600), unread: 0) {
                        ListSymbol(systemImage: "number")
                    }
                    ChatListRow(name: "機房", time: .now.addingTimeInterval(-86400), unread: 14) {
                        ListSymbol(systemImage: "lock")
                    }
                }
                ChatSection("私訊") {
                    ChatListRow(name: "王小明", time: .now.addingTimeInterval(-120), unread: 1) {
                        Avatar(image: nil, initial: "王")
                    }
                    ChatListRow(name: "Alice Chen", time: .now.addingTimeInterval(-7200), unread: 0) {
                        Avatar(image: nil, initial: "A")
                    }
                    ChatListRow(name: "助理", time: .now.addingTimeInterval(-172800), unread: 0) {
                        Avatar(image: nil, initial: "助")
                    }
                }
            }
            .listStyle(.plain)
            .navigationTitle("聊天")
        }
    }
}

// MARK: Bubbles

struct BubblesSample: View {
    var body: some View {
        VStack(spacing: 0) {
            TimeLine(.now.addingTimeInterval(-3600))
            VStack(alignment: .leading, spacing: ChatSize.runGap) {
                SenderName("王小明")
                HStack(alignment: .bottom, spacing: Space.small) {
                    Color.clear.frame(width: ChatSize.runAvatar, height: 1)
                    MessageBubble(side: .theirs) { MessageText(text: "今天的 meeting 改到 3 點") }
                }
                HStack(alignment: .bottom, spacing: Space.small) {
                    Avatar(image: nil, initial: "王", size: ChatSize.runAvatar)
                    VStack(alignment: .leading, spacing: Space.tight) {
                        MessageBubble(side: .theirs) {
                            MessageText(text: "記得帶 **投影片**，順便看一下 `deploy.sh`")
                        }
                        Reactions([.init(emoji: "👍", count: 2, mine: true), .init(emoji: "😂", count: 1, mine: false)]) { _ in }
                    }
                }
            }
            .chatSide(.theirs)
            SystemLine("Alice Chen 把頻道名稱改成「論文討論」")
            VStack(alignment: .trailing, spacing: ChatSize.runGap) {
                MessageBubble(side: .mine) {
                    VStack(alignment: .leading, spacing: Space.tight) {
                        ReplyQuote(author: "王小明", text: "今天的 meeting 改到 3 點")
                        MessageText(text: "收到")
                    }
                }
                MessageBubble(side: .mine) {
                    MessageText(text: "我會先把實驗結果整理好：\n- 吞吐量\n- 延遲")
                }
            }
            .chatSide(.mine)
            .padding(.top, ChatSize.speakerGap)
        }
        .padding(.horizontal, Space.medium)
    }
}

// MARK: Long message

/// 3 paragraphs and a numbered list in Chinese, Latin and digits, from fixtures/long-message.json: the web docs draw
/// the same text, and CI puts the two side by side (long-message.png).
struct LongMessageScreen: View {
    static let text: String = {
        struct Fixture: Decodable { let text: String }
        guard let url = Bundle.main.url(forResource: "long-message", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let fixture = try? JSONDecoder().decode(Fixture.self, from: data) else { return "fixture missing" }
        return fixture.text
    }()

    var body: some View {
        ScrollView {
            MessageBubble(side: .theirs) { MessageText(text: Self.text) }
                .chatSide(.theirs)
                .padding(Space.medium)
                .accessibilityIdentifier("long-message")
        }
    }
}

// MARK: Cards

struct CardsScreen: View {
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Space.medium) {
                PollCard(question: "週五聚餐吃什麼？",
                         options: [.init(id: "a", text: "火鍋", count: 5, mine: true),
                                   .init(id: "b", text: "燒肉", count: 3, mine: false),
                                   .init(id: "c", text: "拉麵", count: 1, mine: false)],
                         voters: 8, multiple: false, closed: false) { _ in }
                TaskCard(title: "整理實驗數據", status: "doing", due: "2026-12-24", assignees: ["王小明", "Alice Chen"]) {}
                AnnouncementCard(title: "機房停電", words: "週六 9 點到 12 點停電，請先關機。", unread: true)
                LinkCard(title: "週一便當", detail: "池上便當，12 人已點", badge: "點餐中") {} picture: {
                    CardThumbnail(image: ComposerScreen.photo(.systemOrange), systemImage: "takeoutbag.and.cup.and.straw",
                                  loading: false)
                }
                LinkCard(title: "Lab meeting", detail: "週一 下午 2:00", systemImage: "calendar") {}
                FileCard(name: "thesis-draft.pdf", isPDF: true) {}
                FileCard(name: "slides.key", status: .loading(0.4)) {}
                FileCard(name: "data.csv", status: .failed("Download failed. Tap to try again.")) {}
                QuietCard("你看不到這張照片")
            }
            .chatSide(.theirs)
            .padding(Space.medium)
        }
    }
}

// MARK: Conversation

struct ConversationSample: View {
    @State private var draft = ""
    @FocusState private var typing: Bool

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                ScrollView {
                    BubblesSample()
                    BubblesSample()
                }
                .defaultScrollAnchor(.bottom)
                .scrollEdgeEffectStyle(.soft, for: .top)
                .contentMargins(.top, ChatSize.headerClearance, for: .scrollContent)
                Composer(text: $draft, typing: $typing, plus: {}, send: {})
            }
            .conversationHeader(name: "王小明", unread: 3, back: {}, details: {}) {
                Avatar(image: nil, initial: "王", size: ChatSize.headerAvatar)
            } trailing: {
                Button("通話", systemImage: "phone") {}
            }
        }
    }
}

// MARK: Composer

struct ComposerScreen: View {
    @State private var empty = ""
    @State private var typed = "明天見"
    @State private var replying = "好"
    @FocusState private var a: Bool
    @FocusState private var b: Bool
    @FocusState private var c: Bool

    var body: some View {
        VStack(spacing: Space.section) {
            Spacer()
            Composer(text: $empty, typing: $a, plus: {}, send: {})
            Composer(text: $typed, typing: $b, plus: {}, send: {})
            Composer(text: $replying, typing: $c, reply: .init(author: "王小明", text: "今天的 meeting 改到 3 點"),
                     plus: {}, send: {})
            Composer(text: $empty, typing: $a, images: [Self.photo(.systemTeal), Self.photo(.systemOrange)],
                     plus: {}, send: {})
        }
    }

    /// A made-up photo: a plain colour.
    static func photo(_ color: UIColor) -> UIImage {
        UIGraphicsImageRenderer(size: CGSize(width: 120, height: 120)).image { context in
            color.setFill()
            context.fill(CGRect(x: 0, y: 0, width: 120, height: 120))
        }
    }
}

// MARK: Field

/// One composer with the words of the launch argument `-text`, for CatalogShots to measure the send button's gaps.
struct FieldScreen: View {
    @State private var text = UserDefaults.standard.string(forKey: "text") ?? "明天見"
    @FocusState private var typing: Bool

    var body: some View {
        VStack {
            Spacer()
            Composer(text: $text, typing: $typing, plus: {}, send: {})
        }
    }
}

// MARK: Tabs

struct TabsScreen: View {
    var body: some View {
        TabView {
            Tab("聊天", systemImage: "bubble.left.and.bubble.right") { ListScreen() }
                .badge(17)
            Tab("今天", systemImage: "sun.max") { Color.clear }
            Tab("雲端", systemImage: "folder") { Color.clear }
            Tab("我", systemImage: "person.crop.circle") { Color.clear }
        }
        .appTabs()
    }
}
