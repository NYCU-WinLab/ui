"use client"

import * as React from "react"
import {
  HashIcon,
  LockIcon,
  MessageSquareIcon,
  PencilIcon,
  ListTodoIcon,
  PlusIcon,
  TagIcon,
  Trash2Icon,
  UserIcon,
  UsersIcon,
} from "lucide-react"
import { toast } from "sonner"

import { ChatPane } from "@/registry/winlab/blocks/chat-layout/chat-layout"
import {
  ChannelItem,
  ChannelList,
  ChannelSection,
} from "@/registry/winlab/blocks/channel-list/channel-list"
import {
  Composer,
  type Mentionable,
} from "@/registry/winlab/blocks/composer/composer"
import { MemberList } from "@/registry/winlab/blocks/member-list/member-list"
import { NameLine } from "@/registry/winlab/blocks/name-line/name-line"
import {
  DayDivider,
  Mention,
  Message,
  MessageList,
  NewDivider,
  ReplyQuote,
  SystemLine,
} from "@/registry/winlab/blocks/message-list/message-list"
import { Markdown } from "@/registry/winlab/blocks/markdown/markdown"
import type { Reaction } from "@/registry/winlab/blocks/reactions/reactions"
import { Badge } from "@/registry/winlab/ui/badge"
import { Button } from "@/registry/winlab/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/registry/winlab/ui/tabs"

// A made-up lab conversation shared by the chat demos: roles, not people.
const owner = "助理"
export const mentionable: Mentionable[] = [
  { handle: "scout", name: "Scout", agent: { owner } },
  { handle: "netadmin", name: "網管" },
  { handle: "assistant", name: "助理" },
  { handle: "student", name: "小碩", original: "碩一學生" },
]

const noop = () => toast("這是示範")
const actions = (mine: boolean) => [
  { label: "回覆", icon: <MessageSquareIcon />, onSelect: noop, swipe: true },
  { label: "改名字", icon: <TagIcon />, onSelect: noop, menuOnly: true },
  ...(mine
    ? [
        { label: "編輯", icon: <PencilIcon />, onSelect: noop },
        {
          label: "刪除",
          icon: <Trash2Icon />,
          onSelect: noop,
          destructive: true,
        },
      ]
    : []),
]
/** Reactions that answer a press, starting from what is given. */
export function useDemoReactions(start: Reaction[] = []) {
  const [reactions, setReactions] = React.useState(start)
  const onReact = (emoji: string, on: boolean) =>
    setReactions((now) => {
      const it = now.find((r) => r.emoji === emoji)
      if (!it)
        return on
          ? [...now, { emoji, count: 1, mine: true, people: ["助理"] }]
          : now
      if (it.mine === on) return now
      const next = {
        ...it,
        mine: on,
        count: it.count + (on ? 1 : -1),
        people: on
          ? [...it.people, "助理"]
          : it.people.filter((name) => name !== "助理"),
      }
      return now.map((r) => (r === it ? next : r)).filter((r) => r.count > 0)
    })
  return { reactions, onReact }
}

/** A message whose reactions can be tried. */
function Reacted({
  start,
  ...props
}: React.ComponentProps<typeof Message> & { start?: Reaction[] }) {
  return <Message {...props} {...useDemoReactions(start)} />
}

const send = async () => {
  toast("已送出（示範）")
  return true
}

export function DemoChannels({ filter = true }: { filter?: boolean }) {
  return (
    <ChannelList>
      {filter && (
        <Tabs defaultValue="all">
          <TabsList className="w-full">
            <TabsTrigger value="all">全部</TabsTrigger>
            <TabsTrigger value="tasks">工作</TabsTrigger>
          </TabsList>
        </Tabs>
      )}
      <ChannelSection
        title="頻道"
        action={
          <Button variant="ghost" size="icon" aria-label="開頻道">
            <PlusIcon />
          </Button>
        }
      >
        <ChannelItem
          href="#rack"
          icon={<HashIcon />}
          label="b09-機房"
          current
        />
        <ChannelItem href="#all" icon={<HashIcon />} label="大家" unread={12} />
        <ChannelItem
          href="#papers"
          icon={<LockIcon />}
          label="論文討論"
          unread={3}
          alert
        />
      </ChannelSection>
      <ChannelSection
        title="私訊"
        action={
          <Button variant="ghost" size="icon" aria-label="傳私訊">
            <PlusIcon />
          </Button>
        }
      >
        <ChannelItem
          href="#dm"
          icon={<UserIcon />}
          label="助理"
          unread={120}
          alert
        />
        <ChannelItem
          href="#agent"
          icon={<UserIcon />}
          label={<NameLine name="Scout" owner={owner} />}
        />
        <ChannelItem
          href="#task"
          icon={<ListTodoIcon />}
          label="整理交換機設定備份"
          detail="12/19 截止"
          end={<Badge>進行中</Badge>}
        />
      </ChannelSection>
    </ChannelList>
  )
}

export function DemoMessages() {
  return (
    <MessageList>
      <DayDivider>昨天</DayDivider>
      <Reacted
        author={{ name: "網管" }}
        time="21:40"
        dateTime="2026-12-14T21:40"
      >
        今晚 22:00 機櫃 R3 換 PDU，大約停 20 分鐘。
      </Reacted>
      <Reacted
        author={{ name: "網管" }}
        time="21:41"
        dateTime="2026-12-14T21:41"
        grouped
        actions={actions(false)}
        start={[
          {
            emoji: "👍",
            count: 3,
            mine: true,
            people: ["小碩", "助理", "Scout"],
          },
          { emoji: "🙏", count: 1, mine: false, people: ["小碩"] },
        ]}
      >
        <Markdown message>
          {
            "停機前請先把 R3 上的 VM 遷走，名單在 wiki 的機櫃頁。這次會一起換掉兩條老化的電源線，順便把 R3 背後的線整理一下：上層是管理網路、中間是資料網路、下層是儲存網路，整理完會貼照片。有任何服務不能停的話，今天下午 5 點前在這裡回我，我會排在最後才動，或改到下週末。"
          }
        </Markdown>
      </Reacted>
      <DayDivider>今天</DayDivider>
      <Reacted
        author={{ name: "助理" }}
        time="09:12"
        dateTime="2026-12-15T09:12"
        title="R3 上行埠掉包"
        actions={actions(true)}
      >
        <Mention>@scout</Mention> 幫我看一下 R3 交換機的上行埠最近有沒有掉封包
      </Reacted>
      <Reacted
        author={{ name: "Scout", agent: { owner } }}
        time="09:13"
        dateTime="2026-12-15T09:13"
        actions={actions(false)}
        quote={
          <ReplyQuote name="助理" onSelect={noop}>
            @scout 幫我看一下 R3 交換機的上行埠最近有沒有掉封包
          </ReplyQuote>
        }
      >
        R3 的 Te1/0/49 過去 24 小時有 312 個 CRC 錯誤，集中在 03:10 到
        03:40。其他埠都是 0。建議先換光模組，再看錯誤有沒有停。
      </Reacted>
      <SystemLine>助理 把 碩一學生 的名字改成 小碩</SystemLine>
      <NewDivider />
      <Reacted
        author={{ name: "小碩", original: "碩一學生" }}
        time="10:02"
        dateTime="2026-12-15T10:02"
        actions={actions(false)}
        start={[{ emoji: "🎉", count: 1, mine: false, people: ["網管"] }]}
      >
        我的實驗 VM 已經關了
      </Reacted>
      <Reacted
        author={{ name: "助理", via: "claude-code/2.1.346" }}
        time="10:04"
        dateTime="2026-12-15T10:04"
        title="收件匣已搬進聊天室(舊工具照常可用)"
        actions={actions(true)}
      >
        規則見
        https://example.invalid/wiki/infra/rack-layout-and-power-distribution?section=r3-uplink-crc-errors
        ，工具
        create_task、update_task、list_my_inbox_threads_with_status_filter_and_due_dates
        都照常可用。
      </Reacted>
      <Reacted
        author={{ name: "網管" }}
        time="10:05"
        dateTime="2026-12-15T10:05"
        mentioned
        actions={actions(false)}
      >
        <Mention>@assistant</Mention> 你的 GPU 節點也在 R3 嗎？
      </Reacted>
    </MessageList>
  )
}

export function DemoConversation({ onMembers }: { onMembers?: () => void }) {
  return (
    <ChatPane
      title="# b09-機房"
      detail="機櫃、網路、停機通知"
      actions={
        onMembers && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="成員"
            onClick={onMembers}
          >
            <UsersIcon />
          </Button>
        )
      }
      footer={
        <Composer
          placeholder="傳訊息到 # b09-機房"
          mentions={mentionable}
          onSend={send}
          menu={[{ label: "新增工單", icon: <ListTodoIcon />, onSelect: noop }]}
        />
      }
    >
      <DemoMessages />
    </ChatPane>
  )
}

// Button is 40px by 40px at size icon on every screen; layout:check taps it.
const rename = (
  <Button variant="ghost" size="icon" aria-label="改名字" onClick={noop}>
    <PencilIcon />
  </Button>
)

export function DemoMembers() {
  return (
    <MemberList
      groups={[
        {
          title: "成員",
          people: [
            { id: "1", name: "網管", role: "擁有者" },
            { id: "2", name: "助理" },
            { id: "3", name: "小碩", original: "碩一學生", action: rename },
          ],
        },
        {
          title: "Agent",
          people: [
            { id: "4", name: "Scout", agent: { owner }, action: rename },
          ],
        },
      ]}
    />
  )
}
