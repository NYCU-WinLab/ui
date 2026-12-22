import type { ComponentType } from "react"

import { Demo as Colors } from "@/app/_docs/demos/colors"
import { Demo as AppShell } from "@/app/_docs/demos/app-shell"
import { Demo as ConfirmDialog } from "@/app/_docs/demos/confirm-dialog"
import { Demo as FormDialogDemo } from "@/app/_docs/demos/form-dialog"
import { Demo as EmptyStateDemo } from "@/app/_docs/demos/empty-state"
import { Demo as PageHeaderDemo } from "@/app/_docs/demos/page-header"
import { Demo as SectionDemo } from "@/app/_docs/demos/section"
import { Demo as ListSkeletonDemo } from "@/app/_docs/demos/list-skeleton"
import { Demo as MemberComboboxDemo } from "@/app/_docs/demos/member-combobox"
import { Demo as MemberPickerDemo } from "@/app/_docs/demos/member-picker"
import { Demo as FieldListDemo } from "@/app/_docs/demos/field-list"
import { Demo as StatusPageDemo } from "@/app/_docs/demos/status-page"
import { Demo as ConsentDemo } from "@/app/_docs/demos/consent"
import { Demo as DatePickerDemo } from "@/app/_docs/demos/date-picker"
import { Demo as Wide } from "@/app/_docs/demos/wide"
import { Demo as ChatLayoutDemo } from "@/app/_docs/demos/chat-layout"
import { Demo as ChannelListDemo } from "@/app/_docs/demos/channel-list"
import { Demo as AnnouncementDemo } from "@/app/_docs/demos/announcement"
import { Demo as FileListDemo } from "@/app/_docs/demos/file-list"
import { Demo as UploadBarDemo } from "@/app/_docs/demos/upload-bar"
import { Demo as TaskCardDemo } from "@/app/_docs/demos/task-card"
import { Demo as PollCardDemo } from "@/app/_docs/demos/poll-card"
import { Demo as EmojiPickerDemo } from "@/app/_docs/demos/emoji-picker"
import { Demo as ReactionsDemo } from "@/app/_docs/demos/reactions"
import { Demo as MessageListDemo } from "@/app/_docs/demos/message-list"
import { Demo as ComposerDemo } from "@/app/_docs/demos/composer"
import { Demo as CallDemo } from "@/app/_docs/demos/call"
import { Demo as MemberListDemo } from "@/app/_docs/demos/member-list"
import { Demo as NameLineDemo } from "@/app/_docs/demos/name-line"
import { Demo as ActionPanelDemo } from "@/app/_docs/demos/action-panel"
import { Demo as FileUploadDemo } from "@/app/_docs/demos/file-upload"
import { Demo as Button } from "@/app/_docs/demos/button"
import { Demo as Badge } from "@/app/_docs/demos/badge"
import { Demo as Input } from "@/app/_docs/demos/input"
import { Demo as Textarea } from "@/app/_docs/demos/textarea"
import { Demo as Label } from "@/app/_docs/demos/label"
import { Demo as Select } from "@/app/_docs/demos/select"
import { Demo as Combobox } from "@/app/_docs/demos/combobox"
import { Demo as Calendar } from "@/app/_docs/demos/calendar"
import { Demo as Attachment } from "@/app/_docs/demos/attachment"
import { Demo as Checkbox } from "@/app/_docs/demos/checkbox"
import { Demo as Lyrics } from "@/app/_docs/demos/lyrics"
import { Demo as PlayerPanel } from "@/app/_docs/demos/player-panel"
import { Demo as Slider } from "@/app/_docs/demos/slider"
import { Demo as Switch } from "@/app/_docs/demos/switch"
import { Demo as Toggle } from "@/app/_docs/demos/toggle"
import { Demo as CodeBlock } from "@/app/_docs/demos/code-block"
import { Demo as Card } from "@/app/_docs/demos/card"
import { Demo as Table } from "@/app/_docs/demos/table"
import { Demo as Dialog } from "@/app/_docs/demos/dialog"
import { Demo as AlertDialog } from "@/app/_docs/demos/alert-dialog"
import { Demo as Popover } from "@/app/_docs/demos/popover"
import { Demo as Toolbar } from "@/app/_docs/demos/toolbar"
import { Demo as Command } from "@/app/_docs/demos/command"
import { Demo as CommandDialog } from "@/app/_docs/demos/command-dialog"
import { Demo as DropdownMenu } from "@/app/_docs/demos/dropdown-menu"
import { Demo as Tabs } from "@/app/_docs/demos/tabs"
import { Demo as TerminalDemo } from "@/app/_docs/demos/terminal"
import { Demo as BrowserDemo } from "@/app/_docs/demos/browser"
import { Demo as ClaudeCodeDemo } from "@/app/_docs/demos/claude-code"
import { Demo as Avatar } from "@/app/_docs/demos/avatar"
import { Demo as Tooltip } from "@/app/_docs/demos/tooltip"
import { Demo as Separator } from "@/app/_docs/demos/separator"
import { Demo as Collapsible } from "@/app/_docs/demos/collapsible"
import { Demo as SignaturePad } from "@/app/_docs/demos/signature-pad"
import { Demo as Skeleton } from "@/app/_docs/demos/skeleton"
import { Demo as Sonner } from "@/app/_docs/demos/sonner"
import { Demo as FocusDemo } from "@/app/_docs/demos/focus"
import { Demo as AvatarStackDemo } from "@/app/_docs/demos/avatar-stack"
import { Demo as CountdownDemo } from "@/app/_docs/demos/countdown"
import { Demo as MarkdownDemo } from "@/app/_docs/demos/markdown"
import { Demo as WeekCalendarDemo } from "@/app/_docs/demos/week-calendar"
import { Demo as ImageViewerDemo } from "@/app/_docs/demos/image-viewer"
import { Demo as ExpandRowDemo } from "@/app/_docs/demos/expand-row"
import { Demo as RowMenuDemo } from "@/app/_docs/demos/row-menu"
import { Demo as PlayerBarDemo } from "@/app/_docs/demos/player-bar"
import { Demo as SettingsListDemo } from "@/app/_docs/demos/settings-list"
import { Demo as Chart } from "@/app/_docs/demos/chart"
import { Demo as Progress } from "@/app/_docs/demos/progress"
import { Demo as NumberTicker } from "@/app/_docs/demos/number-ticker"
import { Demo as Orb } from "@/app/_docs/demos/orb"

export const demos: Record<string, ComponentType> = {
  colors: Colors,
  "app-shell": AppShell,
  wide: Wide,
  "confirm-dialog": ConfirmDialog,
  "form-dialog": FormDialogDemo,
  "empty-state": EmptyStateDemo,
  "page-header": PageHeaderDemo,
  section: SectionDemo,
  "list-skeleton": ListSkeletonDemo,
  "member-combobox": MemberComboboxDemo,
  "member-picker": MemberPickerDemo,
  "field-list": FieldListDemo,
  "status-page": StatusPageDemo,
  consent: ConsentDemo,
  "date-picker": DatePickerDemo,
  "action-panel": ActionPanelDemo,
  "file-upload": FileUploadDemo,
  "claude-code": ClaudeCodeDemo,
  button: Button,
  badge: Badge,
  input: Input,
  textarea: Textarea,
  label: Label,
  select: Select,
  combobox: Combobox,
  calendar: Calendar,
  attachment: Attachment,
  checkbox: Checkbox,
  slider: Slider,
  lyrics: Lyrics,
  "player-panel": PlayerPanel,
  switch: Switch,
  toggle: Toggle,
  "code-block": CodeBlock,
  card: Card,
  table: Table,
  dialog: Dialog,
  "alert-dialog": AlertDialog,
  popover: Popover,
  toolbar: Toolbar,
  command: Command,
  "command-dialog": CommandDialog,
  "dropdown-menu": DropdownMenu,
  tabs: Tabs,
  terminal: TerminalDemo,
  browser: BrowserDemo,
  avatar: Avatar,
  tooltip: Tooltip,
  separator: Separator,
  collapsible: Collapsible,
  "signature-pad": SignaturePad,
  skeleton: Skeleton,
  sonner: Sonner,
  focus: FocusDemo,
  "avatar-stack": AvatarStackDemo,
  countdown: CountdownDemo,
  "week-calendar": WeekCalendarDemo,
  markdown: MarkdownDemo,
  "image-viewer": ImageViewerDemo,
  "expand-row": ExpandRowDemo,
  "row-menu": RowMenuDemo,
  "player-bar": PlayerBarDemo,
  "settings-list": SettingsListDemo,
  "number-ticker": NumberTicker,
  orb: Orb,
  progress: Progress,
  chart: Chart,
  "chat-layout": ChatLayoutDemo,
  "channel-list": ChannelListDemo,
  "emoji-picker": EmojiPickerDemo,
  reactions: ReactionsDemo,
  "message-list": MessageListDemo,
  announcement: AnnouncementDemo,
  "task-card": TaskCardDemo,
  "poll-card": PollCardDemo,
  "file-list": FileListDemo,
  "upload-bar": UploadBarDemo,
  composer: ComposerDemo,
  call: CallDemo,
  "member-list": MemberListDemo,
  "name-line": NameLineDemo,
}
