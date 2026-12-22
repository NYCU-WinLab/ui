```
██╗    ██╗██╗███╗   ██╗██╗      █████╗ ██████╗     ██╗   ██╗██╗
██║    ██║██║████╗  ██║██║     ██╔══██╗██╔══██╗    ██║   ██║██║
██║ █╗ ██║██║██╔██╗ ██║██║     ███████║██████╔╝    ██║   ██║██║
██║███╗██║██║██║╚██╗██║██║     ██╔══██║██╔══██╗    ██║   ██║██║
╚███╔███╔╝██║██║ ╚████║███████╗██║  ██║██████╔╝    ╚██████╔╝██║
 ╚══╝╚══╝ ╚═╝╚═╝  ╚═══╝╚══════╝╚═╝  ╚═╝╚═════╝      ╚═════╝ ╚═╝
```

# WinLab UI

> One design system for every WinLab app, installed with the shadcn CLI.

[![CI](https://github.com/NYCU-WinLab/ui/actions/workflows/ci.yml/badge.svg)](https://github.com/NYCU-WinLab/ui/actions) &nbsp;[![Live](https://img.shields.io/badge/live-ui.winlab.tw-0033A0)](https://ui.winlab.tw) &nbsp;[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](#license)

WinLab apps used to pick their own colors, spacing and component variants. This registry is the single source for all of them: a lightweight set of tokens and components, each with only the variants our apps actually use.

**[Browse it live](https://ui.winlab.tw)**

## Use it

Create a Next.js app, then init it from the WinLab base:

```bash
npx create-next-app@latest my-app
cd my-app
npx shadcn@latest init https://ui.winlab.tw/r/base.json
```

The base sets the style to `winlab`, so every component comes from this registry: a bare `npx shadcn@latest add button` fails on purpose. (`init -t next` also fails, because the template adds shadcn's own button.)

This writes the WinLab tokens into `app/globals.css` and registers the `@winlab` namespace in `components.json`, so later components install with:

```bash
npx shadcn@latest add @winlab/button
```

Components are copied into the app, so a fix here reaches an app only when it installs the item again. Never edit a copy in the app: change the item here, then update every app with `npx shadcn@latest add @winlab/<item> --overwrite`. To see which copies have fallen behind, `npx shadcn@latest add @winlab/<item> ... --dry-run` lists each file it would overwrite; an app can fail CI on that list.

Moving an existing shadcn (Radix) app over: see [MIGRATING.md](MIGRATING.md) for the install steps, what replaces `card` and `sidebar`, the Base UI behavior that changes, and test setup.

## What is in the registry

| Item | Type | What it gives you |
|------|------|-------------------|
| `base` | `registry:base` | Ultramarine brand tokens (Pantone 286 C, `#0033A0`) on a neutral scale, light and dark; `success` and `warning` status colors; `--radius: 1rem`; the font stacks below |
| `font-inter` | `registry:font` | Inter for Latin text and numbers |
| `font-noto-sans-jp` | `registry:font` | Noto Sans JP for kanji and punctuation (Japanese forms: `，。` sit in the lower left) |
| `font-noto-sans-tc` | `registry:font` | Noto Sans TC for the Traditional Chinese characters Noto Sans JP lacks |
| `font-jetbrains-mono` | `registry:font` | JetBrains Mono for code and IDs, ligatures on |
| `button` | `registry:ui` | 40px tall; variants `default`, `outline`, `ghost`, `destructive`; sizes `default`, `icon` |
| `label` | `registry:ui` | Form label |
| `input` | `registry:ui` | Text input, same height as `button` |
| `textarea` | `registry:ui` | Multi-line input that grows with its content |
| `skeleton` | `registry:ui` | Loading placeholder |
| `dialog` | `registry:ui` | Modal; sizes `default` (512px) and `wide` (672px), scrolls past 92% of the viewport height |
| `alert-dialog` | `registry:ui` | Confirmation with Cancel and an action |
| `select` | `registry:ui` | Single-choice dropdown, same height as `input` |
| `table` | `registry:ui` | Data table with muted headers; add `tabular-nums` and `text-right` to number columns |
| `popover` | `registry:ui` | Frosted menu surface anchored to a trigger, 288px wide |
| `command` | `registry:ui` | Searchable list for a combobox inside a `popover` |
| `combobox` | `registry:ui` | `ComboboxTrigger` (same field look as `select`) and `ComboboxContent` (at least as wide as the trigger) around a `command` |
| `dropdown-menu` | `registry:ui` | Action menu: items, labels, separators and submenus |
| `calendar` | `registry:ui` | One month of 40px days to pick a single date; weeks start on Monday, captions read 2026 年 10 月 |
| `attachment` | `registry:ui` | One file per row: 40px icon or thumbnail, name, a detail line and actions; states `idle` (dashed), `uploading`, `error`, `done` |
| `checkbox` | `registry:ui` | Round 20px checkbox |
| `switch` | `registry:ui` | On / off toggle, 40 x 24 |
| `slider` | `registry:ui` | One value set by feel, such as a volume: drag, click, arrow keys and, with `wheel`, the wheel; no number on screen, `valueText` is what a screen reader hears |
| `lyrics` | `registry:ui` | A song's words following the music: the line being sung is larger and the brightest and stays in the middle, the others fade; a hand on the list holds it for 4 seconds |
| `tabs` | `registry:ui` | Segmented tabs |
| `browser` | `registry:ui` | A browser window with the address in its title bar, framing a picture of a web page drawn with the site's tokens; same edge and corners as `terminal` |
| `terminal` | `registry:ui` | A terminal window: monospace rows of 1.25rem, two-cell East Asian characters, the dark `terminal-*` palette (window and shell text) in both themes |
| `code-block` | `registry:ui` | Text to copy and run or paste (a command, a request, a config file): a 2.5rem bar with a title and a copy button over monospace text that keeps its line breaks and scrolls sideways; the page's colors, the same edge and corners as `terminal` |
| `card` | `registry:ui` | One of a grid of equal things acted on one at a time, such as the ports of a switch: a border and control corners, no fill, no shadow; the current card has the foreground border |
| `avatar` | `registry:ui` | Round 40px avatar with initials fallback |
| `tooltip` | `registry:ui` | Short inverted label on hover or focus |
| `separator` | `registry:ui` | Hairline divider |
| `collapsible` | `registry:ui` | Unstyled show / hide region |
| `sonner` | `registry:ui` | Toasts: frosted surface, status-colored icons, action and cancel buttons |
| `number-ticker` | `registry:ui` | A whole number whose digits roll to their new value |
| `progress` | `registry:ui` | How much of a whole is used: an 8px muted track with a primary fill |
| `chart` | `registry:ui` | Recharts in WinLab colors: series take `primary`, `muted-foreground` or a state color; inverted tooltip and a legend |
| `app-shell` | `registry:block` | The four corners of every WinLab app (pages fold into a menu on narrow screens; the account can be a link or a menu) and the page layouts `column`, `spotlight`, `wide` and `fill`; pass `build` (read at run time) for the version corner |
| `theme-provider` | `registry:block` | Wrap the app in it: the theme follows the system (no toggle), D switches themes while checking a page; give `<html>` `suppressHydrationWarning` |
| `confirm-dialog` | `registry:block` | Asks before an action runs; the confirm button names the verb, both buttons lock while it runs, and it closes only when the action finishes |
| `form-dialog` | `registry:block` | A short form in a dialog; `FormField` puts a label over its control, fields and buttons lock while it submits, and it closes only when the submit finishes |
| `empty-state` | `registry:block` | What a list shows with no rows: "還沒有{noun}" or "找不到符合「{query}」的{noun}", with the next action; `TableEmpty` is the same sentence as a table row |
| `page-header` | `registry:block` | The top of a page: `text-title` title, and the page's own actions on the right (under the title on a phone); `SectionHeader` is the same one level down |
| `section` | `registry:block` | One group on a page instead of a card: a `border-t` divider, a title (h2) and the group's actions |
| `list-skeleton` | `registry:block` | Placeholder rows for a list (`ListSkeleton`) or a table body (`TableSkeleton`) on first load only, split by the same dividers as the real rows |
| `member-combobox` | `registry:block` | Pick lab members by name or email, and agents by name or owner, in one list (people first, agents under their own heading with the owner and the agent badge); one closes on choice, `multiple` keeps the menu open and toggles |
| `chat-layout` | `registry:block` | Chat in three panes split by lines: channels, the conversation, members; one pane at a time below `md` (`view`). `ChatPane` has a head row, a body that scrolls and a foot. Use it in `app-shell`'s `fill` layout |
| `channel-list` | `registry:block` | The channel pane: titled sections with one action each, rows with an unread mark, a mention count in primary, a muted detail line and the current row filled |
| `message-list` | `registry:block` | Messages newest last, opening at the 新訊息 line or the bottom and following new ones only from the bottom; runs by one author grouped, day lines, hover actions with a `⋯` menu that a long press opens on a touch screen, `ReplyQuote` (a reply shows the message it answers) and `Mention` |
| `composer` | `registry:block` | The compact message box: one line that grows, the send button inside, Enter sends but never while an input method composes, @ lists people and agents (arrows, Enter or Tab, Escape); `replyTo` shows the message being answered above the box |
| `call` | `registry:block` | A voice and video call's pieces: `CallTile` (video or the first letter, a ring while speaking, the name chip with microphone-off and weak-signal marks, slots for overlays and a corner button), `CallGrid` (columns by count, stacked on an upright phone), and `CallControls` with `CallControl`, `CallBadge`, `CallMicLevel` and `CallLeave`; the app passes the video element and states from its own media hooks |
| `member-list` | `registry:block` | Who is in a conversation: people, then agents with their owner, each group with its count |
| `field-list` | `registry:block` | One record's fields as a `dl`: muted names in a left column, values beside them (under them on a phone), split by dividers |
| `status-page` | `registry:block` | A spotlight page that says what happened and the way out: not found, an error, no access; the site's own 404 uses it |
| `consent` | `registry:block` | A spotlight page where a member lets a program act for them, such as an MCP client signing in; a plain form posting `allow=yes` or `allow=no` |
| `date-picker` | `registry:block` | A date field with the same closed look as `select`; opens a `calendar`, closes on choice, can block days, and posts yyyy-mm-dd under `name` for `form-dialog` |
| `task-card` | `registry:block` | A task inside a chat message, in the announcement's frame: status, subject, what is asked, the due day and the assignees; an overdue day is in the warning color, a finished task's subject is quiet |
| `file-list` | `registry:block` | Files and folders as rows: icon, name, owner, size and time in columns (under the name on a phone), a menu at the end; with `checked` a row is a choice |
| `upload-bar` | `registry:block` | The uploads under way as one line at the foot of a pane: file, count, progress, retry and cancel |
| `poll-card` | `registry:block` | A poll inside a chat message, in the announcement's frame: the question and a row per option that is the vote itself, with its count and faces; one choice or several, the closing time, and a way to who chose what |
| `image-viewer` | `registry:block` | A lightbox: the picture over the dimmed page, whole and at most its own size, with download and close at the top right; several go left and right with a swipe or the arrow keys |
| `emoji-picker` | `registry:block` | Every emoji in a grid, searched by its Traditional Chinese or English name, with the arrow keys; for a popover or a dialog |
| `reactions` | `registry:block` | Emoji on a message: chips with a count and who reacted, and a row of common emoji that opens the whole picker |
| `action-panel` | `registry:block` | A page whose job is one action, such as opening the door: one 192px round button that locks while it runs, turns `success` for a moment, and says why when it cannot be pressed |
| `file-upload` | `registry:block` | Drop, paste or pick files; chosen files list as `attachment` rows to remove, files outside `accept` or `maxSize` show as errors with the reason, and `name` posts them inside `form-dialog` |
| `signature-pad` | `registry:block` | Draw or upload a handwritten signature in a dialog; black ink on white in every theme, exported as a cropped transparent PNG |
| `focus` | `registry:block` | The one loud thing on a page, under its header: a label, a title with a highlight and a row of facts |
| `avatar-stack` | `registry:block` | Several people in the space of one; the avatars spread apart when pointed at |
| `countdown` | `registry:block` | Time left until a moment, to the minute, with rolling digits |
| `week-calendar` | `registry:block` | One week as a time grid like the week view of Calendar: hours down the side (08:00 to 20:00, stretching to fit), timed events as blocks from start to end (a later overlapping one stacks on top, indented, as in Calendar), the full title and time in a tooltip, all-day events as pills above, today circled; one row per day below `md` |
| `markdown` | `registry:block` | Text a member or a model wrote, rendered as Markdown (bold, italics, links, lists, quotes, code, GFM tables) at body size; no raw HTML, only safe link schemes, images become links; `message` for chat: line breaks and stray marks as typed |
| `claude-code` | `registry:block` | Claude Code's screen in a `terminal` for demos and install guides: welcome, prompts, MCP calls, permission questions, the `/plugins` menus (marketplaces, the plugin list with its search box, plugin details) and `/mcp`; content through props; colors are `claude-*` tokens from Claude Code's dark theme |
| `markdown-text` | `registry:lib` | `markdownText(source)`: a chat message as one plain line for previews, its Markdown marks taken off |
| `typing` | `registry:lib` | Timed keystrokes for typing animations: a steady pace (100ms a key, about 120 WPM) with jitter; Chinese typed as zhuyin that turns into the character on its tone key; `InputBox` shows the zhuyin with `composing` |
| `expand-row` | `registry:block` | A list row that opens in place to show its details |
| `player-bar` | `registry:block` | A music player for `app-shell`'s `dock`: a floating row on a phone, the footer of the window from `md` up. Cover, title and a detail line, the app's own controls in the middle, `end` controls on the right, progress along its edge. Its last button raises a page out of the bar, edge to edge and opaque; Escape, the button or a pull down closes it |
| `player-panel` | `registry:block` | The page `player-bar` opens: a large cover, `lyrics`, what plays next, and a small menu of settings. Data and callbacks only. Without lyrics the cover takes their room; a phone switches between cover and lyrics |
| `settings-list` | `registry:block` | The rows of a settings page: a name, then one switch, select or menu at the end; switches and selects save themselves; no row wraps on a phone |
| `row-menu` | `registry:block` | The actions of a row about something the member owns, behind one `⋯` button |
| `badge` | `registry:ui` | Status label; variants `default`, `muted`, `outline`, `destructive`, `success`, `warning` |

Text falls back in that order: `font-sans` is Inter, then Noto Sans JP, then Noto Sans TC. `font-mono` puts JetBrains Mono in front of the same CJK fonts. Use Inter's `tabular-nums` for amounts and table figures, not `font-mono`.

### Type scale

Two sizes, named by role:

| Utility | Size / line height | Use |
|---------|--------------------|-----|
| `text-title` | 24px / 32px | Page and container titles |
| `text-body` | 16px / 24px | Everything else; secondary text uses `text-muted-foreground` |

The base clears Tailwind's default scale (`--text-*: initial`), so `text-sm`, `text-2xl` and the rest generate nothing. Components added to this registry use `text-title` and `text-body` only. Hierarchy below a title comes from weight, the muted color and layout patterns, not size.

`bun run tokens:check` rejects anything that bypasses the tokens in this repo: the old scale names, arbitrary values (`rounded-[10px]`, `text-[13px]`), Tailwind palette colors (`bg-blue-500`), color literals, inline styles and raw `font-size`.

> [!NOTE]
> A project created with `-t next` keeps the template's Geist imports in `app/layout.tsx`. They are unused by the WinLab stacks; delete them to skip the extra download.

## SwiftUI: WinLabUI

`WinLabUI` is the same design system for the WinLab iPhone app: the same names and colours as the registry, drawn the way iOS draws. The app builds its chat screens from these components only. It is a Swift package at the root of this repo (iOS 26):

```yaml
# project.yml (xcodegen)
packages:
  WinLabUI:
    url: https://github.com/NYCU-WinLab/ui
    exactVersion: 0.1.0
```

Components take plain values and closures: no networking or app models inside. Tags such as `0.1.0` version the Swift package; the website ships from `main`.

The colours come from `app/globals.css`: `TokenTests` converts `--primary` (light and dark) to sRGB and fails when `Color.brand` drifts from it. Spaces, corners and sizes are the ones iOS reads well at (`Space`, `Corner`, `Control`, `ChatSize`); type is Dynamic Type, with the web's two sizes as `TypeScale.title` and `TypeScale.body`.

`scripts/catalog.sh` runs the token tests and renders the catalogue app (`swift/Catalog`, made-up names only) on an iOS simulator in light and dark; the `swift` workflow runs it on every change to the Swift side and keeps the screenshots as the `catalog` artifact. The pictures below come from it.

| Picture | Components |
|---------|------------|
| <img src="swift/docs/tokens.png" width="200" alt="Tokens"> | **Tokens**: `Color.brand`, `TypeScale`, `Space`, `Corner`, `Control`, `ChatSize`; `RoundButton` and `roundButton(filled:)`, glass or filled; `CountBadge`, filled or quiet |
| <img src="swift/docs/list.png" width="200" alt="Chat list"> | **Chat list**: `ChatSection` (channels, direct messages), `ChatListRow` (picture, name in bold while unread, time, the unread count and no dot), `Avatar` (picture or initial), `ListSymbol` |
| <img src="swift/docs/bubbles.png" width="200" alt="Messages"> | **Messages**: `MessageBubble` (a plain rounded rectangle, no tail, `Side.mine` or `.theirs`) placed with `chatSide(_:)`, `MessageText` (the web's message Markdown), `ReplyQuote`, `Reactions`, `TimeLine`, `SystemLine`, `SenderName` |
| <img src="swift/docs/cards.png" width="200" alt="Cards"> | **Cards**: `PollCard`, `TaskCard`, `AnnouncementCard`, `LinkCard` (a bento order, a meeting, a photo, a cloud file) with `CardThumbnail` or `CardSymbol`, `FileCard` (with its download's progress or failure), `QuietCard`, all in one `CardFrame` |
| <img src="swift/docs/conversation.png" width="200" alt="Conversation header"> | **Conversation header**: `conversationHeader(...)`, in the Messages style: no solid bar, the content scrolls under it, `BackButton` with the other conversations' unread count, `ConversationTitle` (the large picture with the name's pill over its lower edge), floating glass buttons; `ChannelPicture` for a channel |
| <img src="swift/docs/composer.png" width="200" alt="Composer"> | **Composer**: the round + and a one-line capsule that grows; the send button only when there is something to send, as far from the capsule's top, bottom and trailing edges by construction (`FieldGeometry`; `FieldTests` measures the 3 gaps); the message being answered above it; photos waiting inside it |
| <img src="swift/docs/tabs.png" width="200" alt="Tab bar"> | **Tab bar**: the system `TabView` with `appTabs()`, WinLab's colour on the chosen tab and an unread count with `.badge(_:)` |

The words of a message take their spacing from `ChatSize` (bubble padding, line and paragraph spacing, list spacing, the gaps between bubbles), the values approved in the Kilo app. The catalogue draws one long message beside the web chat's rendering of it (`fixtures/long-message.json`, `scripts/long-message.ts`), in CI's `catalog` artifact:

<img src="swift/docs/long-message.png" width="600" alt="The same long message in the web chat and in WinLabUI">

## Design rules

The two-layer model, type, radius and color rules are in [DESIGN.md](DESIGN.md).

## Tech stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 16 (App Router, static export) |
| Registry | shadcn CLI (`shadcn build`) |
| Styling | Tailwind CSS v4 + Base UI |
| Package manager | Bun |

## Getting started

```bash
git clone https://github.com/NYCU-WinLab/ui && cd ui
bun install
bun dev
```

Registry items are declared in [`registry.json`](registry.json). `bun run build` runs `shadcn build` into `public/r/` and then builds the site.

The site's own `app/globals.css` must match the `base` item's `cssVars`; `bun run theme:check` fails when they drift.

## Deploy

The site is a static export served by nginx. Each push to `main` publishes `ghcr.io/nycu-winlab/ui:main` and `ghcr.io/nycu-winlab/ui:sha-<commit>`.

```bash
cp .env.example .env   # pin UI_VERSION to a sha- tag in production
docker compose pull && docker compose up -d
```

ui.winlab.tw deploys on every push to `main`. The release workflow pushes the image, then sends a Carrel app release (`winfra/ui`). On the machine, carrel-deployd runs [deploy/carrel-start.sh](deploy/carrel-start.sh): it sets `UI_VERSION` in `/opt/winlab-ui/.env` and waits until web is healthy. A failed health check rolls back to the previous release. The app unit has a drop-in with `Type=notify`, `NotifyAccess=all` and `TimeoutStartSec=300`, so the check waits for the new container.

## Contributing

Issues and PRs welcome: start with [CONTRIBUTING.md](https://github.com/zyx1121/.github/blob/main/CONTRIBUTING.md).

## License

[MIT](LICENSE) · Ultramarine, all the way down.
