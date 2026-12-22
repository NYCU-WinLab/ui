# WinLab UI design rules

These rules hold for every WinLab app. `bun run tokens:check` enforces the parts a regex can see; the rest is review.

## App shell

Every WinLab app is framed by four fixed corners, 16px in from the viewport. `app-shell` draws them. By default each corner has the job below; an app that needs something else in a corner replaces it through `corners`, built from `CornerLink`, `CornerTip` and `cornerLinkClassName` (for a corner item that is not a link) so it keeps the corner's type, color and tips.

| Corner | Default job | Default content |
|--------|-----|---------|
| Top left | Where you are | Breadcrumb: the lab (portal home), then the app (its home) |
| Top right | Where you can go | The app's pages, the current one in `foreground`; last, the account: "登入" when signed out, the member's name when signed in (a link to their page, or a menu with items such as 登出); right of it, `notice`: a count such as unread messages, linking to the first of them, only above 0. Below `md` two or more pages fold into a menu; one page stays a link |
| Bottom left | Which build | The short commit of this build, linking to its CD run, with the build time (Asia/Taipei) as its tip |
| Bottom right | Whose it is | © year; its tip says NYCU WinLab |

- Actions are not navigation: a "新增訂單" button goes in the page header next to the content it changes, never in a corner.
- The exception: an app with one page has nothing for the top right and needs no page title (the breadcrumb already names it). Its one primary action, such as 上傳, takes the top right corner, and the page starts with its content.
- A page header keeps its title and actions on one row at every width, a phone too (`page-header`).
- There is no theme toggle: the theme follows the system (`theme-provider`). D switches themes, outside text fields, so a page can be checked in both.
- CI builds the image on the pull request and merging only retags it, so the commit is read at run time: a server app passes `build` to `AppShell` from its `<APP>_VERSION` (`sha-<commit>`), with `BUILD_TIME` and `BUILD_URL` baked into the image. A static site builds with `NEXT_PUBLIC_BUILD_*`. Without a commit the version reads `dev`.
- A corner with nothing to show stays empty.
- Every corner item has a tip (`tip` is required in `app-shell`, so a missing one fails the type check) that says what its label leaves out (where a link goes, what a page holds, who owns the site). A tip never repeats the label. Tips open at once, toward the page, lined up with the corner's outer edge; touch never opens them, so nothing depends on one.
- Corner text is `text-body` in `muted-foreground`, links turn `foreground` on hover and when current.
- Content that scrolls under the corners fades into a 64px band of frosted glass at the top and bottom edges. The band is solid behind the corner text (the outer 80%) and fades only in its last 13px, so scrolled content never shows through the corner words. The band carries the page color, because iOS Safari tints its own bars from a fixed element at the screen edge. An app whose own bar owns the bottom (a reader's tool bar) sets both bottom corners to `false`, which also drops the bottom band. A page with no bar that should run to the window's edge, such as a wall of photos, sets `footer={false}`: no bottom corners, no band, and the page ends `pb-edge` from the edge.
- Below `md` the pages fold into one menu button (頁面選單) holding the same links; the breadcrumb and the account stay. Keep an app to about five pages per area, so the wide layout still fits on one line. An app with a second area (such as `/admin`) shows that area's pages there instead, with one more breadcrumb.
- A bar that stays while members move between pages, such as a music player, is a `dock`. From `md` up it is the footer of the window: the full width, one line on top, no corner and no gap. On a phone it floats 16px above the bottom edge. It takes the bottom corners' place, and with nothing to show there is no dock and no room for it. The shell makes the room: every layout ends above it and `pb-edge` grows by its height, so a composer, the end of a pane, a toast or another floating bar is never under it. A page never adds its own space for it. One dock at a time.

## Page layouts

Four, chosen per page with `app-shell`'s `layout`:

| Layout | For | Shape |
|--------|-----|-------|
| `column` | Pages read top to bottom: home, lists, tables, long forms | One centered column (`max-w-4xl`) starting under the top corners |
| `wide` | A grid that needs the whole screen: a two-week timetable, a room schedule | The full width between the corners' outer edges (16px in from the viewport), starting under the top corners |
| `fill` | An app that is one screen, such as chat | The full width and height under the top corners; the page does not scroll, its panes do. The bottom corners give way to the app's own bar (a composer). A 1px line (`border`) runs under the top corners from edge to edge, and the lines between panes start at it; the band above it is 56px, so the corner text is in its middle. A pane's first row is 48px high and sits 16px below the line, so the first rows share one middle line. No other layout has that line. Panes and their lines end at the window's edge, or at the footer when a `dock` is there; the space under the last row or the composer is `pb-edge` (16px, or the home indicator's area when larger), inside what scrolls |
| `spotlight` | Pages about one thing: a single item, sign-in, a result, an empty state, a not-found, a component's doc page | The content centered horizontally and vertically between the corners (`max-w-2xl`); taller content scrolls as a column |

Use `wide` only when the content is a grid that loses meaning when squeezed; text and lists stay in `column`, so lines never run across a whole monitor.

In a spotlight, the title and description center above the focal content; text that is the focus itself stays left-aligned when it runs to more than one line.

## Focus and quiet

Every app page has one loud thing and keeps the rest quiet.

- **The focus** is what a member opened the page for: the next meeting, today's lunch order, what waits on their signature. It sits right under the page header, in the `focus` block, and nowhere else on the page.
- Only the focus may use the primary color for text (`FocusHighlight`), the spring (`duration-spring`, `animate-rise`) and the large type of `FocusTitle`. Numbers in it roll (`number-ticker`, `countdown`); people in it show as an `avatar-stack`.
- **Everything else is quiet**: lists in `text-body`, secondary facts in `muted-foreground`, motion at `duration-state` / `duration-overlay`. Every list arrives with `stagger-rise`, so pages feel the same when they load.
- A page with nothing pressing (a settings page, a list of records) has no focus. Do not invent one.
- A row that has more to say opens in place (`expand-row`) instead of sending the member to another page; editing still happens in a dialog.

## Chat

Chat is the one app with a pane that stays: Discord's structure (channels, conversation, members) in the page's own colors, and Telegram's phone layout. It uses `fill`, `chat-layout`, `channel-list`, `message-list`, `composer` and `member-list`.

- The panes are split by a line (`border-l`), never by a second fill: the channel pane is not a sidebar with its own surface. Only the current channel row has the `muted` fill.
- Below `md` one pane shows at a time, in the order of a phone app: the list, the conversation, the members. The breadcrumb is the way back (Chat / # 頻道); there is no separate back bar.
- Messages are rows, not bubbles: a run by one author within a few minutes shows the avatar, name and time once. No divider between messages; a day line and the 新訊息 line are the only lines in the list.
- Unread messages have one sign, the number at the end of the row (`CountBadge`, the same as in the page's header), with the name in bold: filled in `primary` for a direct message or a mention, a plain muted number for the rest. No dot beside it. The numbers add up to the header's.
- Inside chat, an @mention, the 新訊息 line, and those filled counts use `primary`: they are what the reader is looking for, the way the focus is on other pages. A message that mentions the reader gets a `primary` tint and a bar at its left edge.
- Actions on a message: the first two as icon buttons and a `⋯` menu with all of them, shown on hover or focus. Touch screens have no hover; see the next rules. Nothing ever sits on top of the text.
- Nothing in the list is wider than its pane: message text, titles and badges break or truncate (`wrap-anywhere`), and no row uses a negative margin to reach past the pane. `bun run layout:check` loads the message demos at 390px in Chromium and WebKit and fails when a list scrolls sideways.
- Touch works like Telegram: a tap does nothing, a long press opens the message menu (複製 first, then its actions), and a swipe to the left runs the action marked `swipe` (回覆). Pointing devices keep the hover bar: its first two actions as icons, the rest under `⋯`, never the same one in both, and no `⋯` when nothing is left.
- Message text reads at `leading-read` (1.625, for mixed Chinese and English). The avatar spans the name line and the first line of text (`size-avatar-row`, `mt-avatar-row-top`, both derived from the type tokens); `layout:check` holds it to 1.5px and fails when a message is cut off. A client name (`via`) is quiet text, not a badge.
- The composer is one line inside the screen's bottom edge, the send button inside it. A plain message has no title field. A task starts from its own action (`+`), in a channel. The gap from the box's edge to the `+` glyph equals the gap from the glyph to the text, and focus only darkens the border (no ring: the box is large).
- The composer's `+` opens its menu (`menu`: icon, label, onSelect), above the box on every screen: one entry per thing to add (新增工單, 圖片與檔案, later photos and cloud files). An entry that needs more opens the caller's own dialog. Paste and drop go straight to `onFiles`, not through `+`; waiting files show above the box (`files`).
- There are no threads, only replies, as in Telegram: every message is on the one timeline. A reply shows the message it answers above its text (`ReplyQuote`: name and first line), and pressing the quote goes there. 回覆 puts that message above the composer (`replyTo`) with an X to drop it.
- A poll is a `poll-card`: pressing an option is the vote, pressing it again takes it back, and there is no submit button. Counts and faces always show; a poll is never anonymous. The bar is the part of the voters, so several choices can add up to more than 100%.
- A name and its note are 2 fields, drawn by `name-line`: the name, then the note in `muted-foreground`. An agent's note is its owner ("Scout", "助理 的 agent"), which no nickname or long name hides; there is no agent badge beside it. Under a nickname the note also holds the original name.
- What happened but nobody said, such as a changed name, is one `SystemLine`.
- Reactions are chips under the text (`reactions`): the emoji and a count, the reader's own in `primary` with a bolder number. Pressing a chip joins in or takes it back; hover, or a long press on a phone, shows who. The smiley in the hover bar opens a row of 6 common emoji, and the same row tops the long-press menu; its last button opens the whole `emoji-picker`, in place on a desktop and as a sheet on a phone.

## Files

A file app uses chat's structure: `fill`, `chat-layout`, places on the left (`channel-list`), the folder in the middle (`file-list` in a `ChatPane`), and one thing's sharing or details in the aside.

- A press on a row opens it. Everything else is in the row's menu, so a row has no buttons of its own.
- The folder's path is the pane's head, not a second breadcrumb in the corner.
- Uploads under way are one `upload-bar` at the foot of the pane, for all of them together. It stays while members move between folders.
- Deleting puts things in the trash, and the toast offers to undo it: no confirm. Only emptying the trash confirms.

## Two layers

The interface is flat and has exactly two layers.

| Layer | What lives there | Surface |
|-------|------------------|---------|
| 1. Page | Everything that is on the page when it loads: titles, text, lists, tables, long forms | None. No borders around groups, no shadows, no card backgrounds |
| 2. Overlay | Anything called up on top of the page: `dialog`, `alert-dialog`, the `select` menu, popovers and menus | The `overlay` fill (the background at 85%) over frosted glass (`bg-overlay backdrop-blur-md`, 12px), a border, a shadow, `rounded-surface` or `rounded-menu`, so fields stay legible over any page. The dialog backdrop is frosted glass with no fill |

- Small floating surfaces (menus, select lists, popovers, tool bars, the actions of a message, toasts) are one recipe, `floatingClassName` in `lib/floating.ts`: the menu corner, a border, one shadow, 4px around 40px controls. None draws its own; `tokens:check` rejects `bg-overlay` anywhere else. A menu opened from a bar hangs from the bar (`anchor`), 4px below it, with the same right edge.
- A picture opens as a lightbox (`image-viewer`): the picture on the dimmed, frosted page, with no name and one bar at the top right: download, then close. Removing it is in the menu of the message it was opened from.
- Group page content with spacing and, where a line helps, a divider (`border-t` / `border-b`). Never wrap a group in a frame. Where another kit would use a card, use `section`: a divider above, the group's title and its actions.
- The one exception is a grid of equal things a member acts on one at a time, such as the ports of a switch or the machines in a rack: each is a `card` (a border and `rounded-control`, no fill, no shadow), and the current one has the `foreground` border. Records, settings and anything read top to bottom stay rows.
- Every pick-a-value control (select, combobox) looks like an input when closed: one shared trigger class. Never use a button as a field.
- A form control (input, select, combobox, date picker, textarea) fills the width of its column, like the buttons under it, so a stacked form on a phone lines up. A compact control beside other content, such as a filter in a header, sets its width from `md` up (`md:w-40`); `tokens:check` rejects a bare width on one.
- A dialog whose only content is one single-choice question lists the options directly, and a tap finishes: no dropdown inside a dialog, no confirm button (`member-picker` for people and agents). A confirm button appears only when several can be chosen.
- Date and time fields (`date`, `time`, `datetime-local`, `month`, `week`) are an `Input` like any other. `Input` sets `appearance: none` on them, because iOS Safari otherwise gives them its own minimum width and they stick out of a dialog; `layout:check` looks at one in a dialog at 390px. For a date use `date-picker` (`name` and `defaultValue` in a form), not a native field: that one shows the order, the language and the calendar of the browser.
- Controls keep their own outline: inputs, selects and outline buttons are controls, not containers. A segmented tab list may use the `muted` fill: it is one control.
- A button that stays on or off is a `toggle`, never a button whose variant is swapped by hand. Its state shows in two ways, never color alone: the fill, and the icon when the two states have their own (`offIcon`); the icon always shows the state now, not the action. A feature that starts off (captions, a panel) fills with `primary` while on. A device that is expected to be on (microphone, camera, speaker) uses `variant="alert"`: off is the `destructive` tint with the struck-through icon, so being muted is what stands out.
- A music player is a `player-bar` in the dock: the song, play or pause (the one filled button) and skip on every screen. From `md` up the song is on the left, previous, play and skip are exactly in the middle of the window, and a like, the volume and the queue are on the right; the progress runs on the line above. The last button opens the rest as a page, not a card: it rises out of the bar, edge to edge, square and opaque, with a trace of the cover's color, and never repeats what the bar shows. In it (`player-panel`) the lyrics are what it is about, the cover is large, the queue is on the right from `lg` up, and the switches wait in one small menu. On a phone the bar gives the song's place to the like and previous while the page is open. The volume is a speaker that mutes and a `slider` (`PlayerBarVolume`), never a number; on a phone the speaker opens it over the whole bar (`PlayerBarVolumePanel`). The bar shows what was pressed at once and is corrected by the server, never the other way round; while the sound has not caught up, only the play button says so.
- A floating tool bar (`toolbar`) opens its panels out of the bar itself: the bar's width and radius, 8px away, so the bar seems to grow. Never a separate popover beside one of its buttons.
- Tooltips are the one inverted overlay (`bg-foreground text-background`): a few words over any content must stay legible, so they are not frosted.
- A form either is the page (layer 1, no frame) or is called up in a `dialog` (layer 2). Short edits, such as adding one item or changing one field of a row, go in a dialog; a form that is the purpose of the page stays on the page.
- No helper text under a field. If a field needs explaining, its label says it ("備註（簽核人看得到）"); errors go in a toast.
- A section title on a page is followed by more space (`gap-6`) than a field label (`gap-2`), so the two never read as the same level.

## Lists

- A divider separates 2 rows, so the last row of a list has none. The base does it for every `ul`, `ol` and `dl` whose rows have `border-b`; a list in columns takes `row-grid` instead, and its rows no border.
- Rows are separated by dividers (`border-b`), never framed: no card per row, no border around the list. A row's text lines up with the page's left edge.
- Row actions follow how many there are (a settings page has its own rule, see Settings):

| Actions on a row | Shape |
|------------------|-------|
| One or two | Ghost icon buttons, each with a tooltip naming the verb ("編輯", "刪除") |
| Three or more | One `⋯` button opening a `dropdown-menu`; the destructive action last, after a separator |

- A delete button stays muted on the row. Red belongs to the confirmation that follows, not to the trigger.
- Every action that cannot be undone asks first, in the `confirm-dialog` block. Its confirm button names the verb ("刪除", "撤回"), never "確定".

## Settings

A settings page is made of `settings-list` rows. The name is on the left, one control is at the end, and no row wraps on a phone: a name that does not fit is cut.

| What the member does | Control |
|----------------------|---------|
| Turns something on or off | `SettingsSwitch`. It saves itself |
| Picks one of a few | `SettingsSelect`. It saves itself; every one has the same width |
| Acts on a thing they own (a device, an agent, a key, a webhook) | `row-menu`, even for a single action |
| Types a short value (a few characters, a name) | An input at the row's end, as wide as a select. It saves on Enter or when it loses focus; there is no save button |
| Types a longer value, or several together | A button or a menu item that opens a `form-dialog` |

- A text button only opens a dialog (簽名, 設定). Never a link for an action, and never two buttons in a row.
- An action names its object: 移除這台裝置的通知, 撤銷這把金鑰, not 移除. The same word never means two things on a page.
- What removes or stops a thing is the last item of its menu, after a separator, and asks first in a `confirm-dialog`. There is no red on the page.
- At most one primary button in a section: the one that adds a thing (新增 agent).
- Groups have names a member would say (通知, 其他裝置), not names of the system. A page with more than about 10 rows splits into `tabs`, what few members need under 進階.
- A row shows the name and at most one fact. The rest of what is known about the thing opens from its menu (看金鑰資料).

## Status and categories

Color means state: something that changes as work moves on. A category (a kind, a tag, a group) never gets a color.

| What it is | Badge |
|------------|-------|
| Waiting on someone (審核中, 送簽中) | `warning` |
| Done or accepted (已通過, 已完成) | `success` |
| Rejected or failed (已拒絕, 失敗) | `destructive` |
| Open, active, in progress (進行中) | `default` |
| Closed, inactive, draft (已關閉, 停用, 草稿) | `muted` |
| A category or tag, not a state | `outline` |

- Each app maps its status values to these variants in one place, next to the status labels, and every page reads that map.
- A status that only applies to some rows shows nothing on the others; do not add a "normal" badge.

## Copy

Say it once, in as few words as the thing needs. No sentence explains what the screen already shows.

- Buttons are the verb: "登入", "刪除", "允許". While it runs, the verb + "中…".
- Titles name the thing or ask the question: "收據", "刪除這張收據？", "找不到這個頁面". There is no subtitle; blocks have no description slot, so a page cannot grow one.
- Toasts are the outcome or the reason, a few words: "已送出", "檔案超過 10 MB".
- Field labels carry what a field needs; there is no helper text (see Two layers).

## Type

Two sizes, by role: `text-title` (24px) for page and dialog titles, `text-body` (16px) for everything else. Weight and the muted color carry the rest: section titles `font-semibold`, labels and buttons `font-medium`, secondary text `text-muted-foreground`.

## Radius

Radii are concentric: an outer corner equals the inner corner plus the padding between them.

| Utility | Value | Use |
|---------|-------|-----|
| `rounded-control` | `--radius` (16px) | Buttons, inputs, select triggers, menu items |
| `rounded-menu` | control + 4px | Menus, bars and toasts with `p-1` around control-radius items |
| `rounded-surface` | control + 16px | Dialogs with `p-4` around controls |
| `rounded-full` | pill / circle | Badges, switches, checkboxes, avatars |

Every corner is an ordinary round corner. No `corner-shape: squircle`: Chromium draws it and Safari does not, so the same radius looks smaller in one browser than the other.

One frame per surface: a bordered control never sits directly inside a bordered container of the same shape. A search input in a dialog or popover has no border; the surface's outline is the only one, and a `border-t` divides the input from the results. `CommandDialog` takes the menu shape (`rounded-menu` around `p-1`), so the empty dialog is as tall as a field and the input keeps the field padding. Where two frames must stay, they follow the concentric rule with the same gap on all 4 sides. `layout:check` opens the search dialog at 390px and fails on a second frame.

A box inside a box keeps the same gap to the top, the bottom and the near side, at both ends of a row, and its corner is the outer corner minus that gap. A row whose box is shorter than its text breaks this: make the box as tall as the text (the 48px icon of an `attachment` beside two lines). `layout:check` measures it on the attachment, the composer and the action bar of a message.

A new container picks its radius from this rule, not by eye. If its padding is not 4px or 24px, it either changes padding or adds a token here.

## Color

The neutrals are a soft grayscale, never pure black or white: light is near-white paper (`oklch(0.993 0.001 90)`, the same neutrals as ui.zyx.tw) with dark gray text, dark is deep gray (`oklch(0.17 0 0)`) with light gray text. Full-contrast black and white glare on screens and tire the eyes.

Use the theme tokens only: `background` / `foreground`, `primary`, `muted` (the one neutral fill and the secondary text color), `border` / `input` / `ring`, `destructive`, `success`, `warning`. There is no `secondary`, `accent` or `card` (they duplicated `muted` or `background`), no `popover` (overlays use `overlay`, the background at 85%) and no `sidebar-*`: a sidebar needs a second surface color, which layer 1 does not have. Navigation lives in the app shell's corners or in an overlay.

Charts use the same colors, not chart-specific tokens:

| Series | Color |
|--------|-------|
| The main series | `primary` |
| A comparison (last year, average) | `muted-foreground` |
| A series with a meaning (income, expense, overdue) | `success`, `destructive`, `warning` |
| Several series of one kind stacked into one total (usage by model, by key) | `primary`, then `primary-2` to `primary-6` (`primaryShades`), each lighter; the rest merged into one 其他 in `muted-foreground` |

A chart that needs more than two series to be told apart by color is split into small multiples or shown as a table, unless the series are parts of one total: then they stack, in shades of `primary` ordered largest first, at most six before 其他. No Tailwind palette colors and no color literals.

One exception: a handwritten signature is black ink on white paper in every theme, because it ends up on printed documents. `signature-pad` keeps both colors inside its canvas and preview; nothing else may use them.

Draw charts with `chart` (recharts underneath). Its config takes only these colors, so a chart cannot drift from the table above. Bars have 4px rounded ends at the top, lines are 2px, the grid is horizontal only, and two or more series always come with a legend so color is never the only label. Values in the tooltip and on axes use the same units the page does (NT$, 次).

Focus follows the component's own color. `--ring` is a neutral gray, so inputs, selects and outline or ghost buttons show a gray focus ring; the primary button shows a primary ring and the destructive button a destructive one. Ultramarine marks the main action, not every focused control.

## Motion

Quiet things move briefly and ease out; the page's one focus moves on a spring.

| Utility | Duration | Use |
|---------|----------|-----|
| `duration-state` | 150ms | A control changing state: hover, focus, check, switch, the tab highlight sliding |
| `duration-overlay` | 200ms | Something appearing or leaving: dialogs, menus, popovers, tooltips, a collapsible opening |
| `duration-spring` | 500ms, overshooting 10% | Only what the page is about: the `focus` block, digits rolling, an avatar stack spreading, a row opening in place |

| Utility | What it does |
|---------|--------------|
| `animate-rise` | A single element rises 8px into place on the spring |
| `stagger-rise` | On a list or the focus: its rows rise one after another, 30ms apart, in 200ms each, so the page always arrives top to bottom and never as one block |

- Every animation runs the same way in both directions: what zooms in zooms out, what fades in fades out, at the same duration.
- Overlays fade and zoom from where they open; a select menu that sits over its trigger only fades, opening and closing.
- Menu rows highlight instantly, so keyboard navigation never lags.
- The spring is for the focus only. A spring on every button makes the page loud everywhere, which is the same as nowhere.
- When the system asks for reduced motion (`prefers-reduced-motion: reduce`), every zoom and slide is dropped and the fades stay; rising becomes fading, digits change without rolling, sliding highlights and height animations jump instead.
- `tokens:check` rejects other durations (`duration-300`), easing classes and delays.
- Toasts keep sonner's own timing, which also follows reduced motion.

Animation that keeps running, such as a terminal demo or a drawing that plays a story, must stay smooth on a slow phone. Measure it with the CPU slowed 6 times (Chrome DevTools, Performance) before shipping.

- Draw again only when what is shown changes: a keystroke, a new line, a 100ms spinner tick. A clock may run every frame; React state and DOM writes may not.
- Stop the frame loop once everything has settled, and wake it with a timer for the next step. Stop it when the element is off screen or the tab is hidden.
- Write an attribute only when its value changed, and round it first (2 decimals for opacity).
- Give the moving part its own layer (`will-change-transform`, as `terminal` does), so its redraws repaint only itself and not the page.
- Do not animate a property on an element that CSS also transitions: each write restarts the transition.
- The CJK fonts arrive as many small files split by character, and each one lays out the whole page again. Load every file the animation will need in one `document.fonts.load()` call before it starts.


## Pictures of other programs

`browser` frames a picture of a web page and uses only the site's tokens. `terminal` shares its outer edge (`border`), corners and 2.5rem title bar, so a guide can show a terminal step and a browser step one after the other. `terminal` and `claude-code` draw another program's screen, so they keep that program's look instead of the page's: their own dark colors in both themes (`terminal-*` for the window and shell text, `claude-*` for Claude Code's screen, named and valued after Claude Code's dark theme), 1.25rem rows and two-cell East Asian characters. Use them only to show what a member will see in a terminal, such as a demo or an install guide, never as page chrome. Change what they say through props, not how they look; a color they need is a `terminal-*` or `claude-*` token, never a literal; check a new screen against a real `claude` run with an empty `CLAUDE_CONFIG_DIR`. Everything on a terminal screen is a character, rules (`─`), bars (`│`), round boxes (`╭╮╰╯`) and the Claude logo (`▐▛███▛█`) included: never draw them with borders or SVG. `terminal` fills block and box-drawing characters to the whole cell, the way a terminal does, so rows touch and the text still copies.

Text a member copies, such as a command, a request or a config file, goes in a `code-block`, never in a line of `font-mono` prose: one block per step, the bar says what the step does, and the text is ready to run, with the values the page already knows (an id, a URL) filled in and the rest as `<placeholders>`. It is the one framed thing on layer 1 besides these pictures and shares their edge, but it is part of the page, so it uses the page's colors in both themes. An id or a URL on its own stays a `field-list` value.

A service that signs other programs in, such as an MCP server, asks the member on a `consent` page in the spotlight layout: the title names the service, the client is named as the server received it, and the two buttons are 取消 (outline) and 允許 (primary). A service that renders HTML outside React copies the block's markup and these tokens into its own page, so every WinLab consent page looks the same.
