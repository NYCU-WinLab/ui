"use client"

import * as React from "react"
import { ListTodoIcon, PaperclipIcon, ReplyIcon } from "lucide-react"
import { toast } from "sonner"

import { Composer } from "@/registry/winlab/blocks/composer/composer"

import { mentionable } from "./chat-fixture"

export function Demo() {
  const [replying, setReplying] = React.useState(false)
  return (
    <div className="flex h-80 w-full flex-col justify-end">
      <Composer
        placeholder="傳訊息"
        draft="demo"
        mentions={mentionable}
        replyTo={
          replying
            ? {
                id: "1",
                name: "網管",
                text: "停機前請先把 R3 上的 VM 遷走，名單在 wiki 的機櫃頁。",
                onCancel: () => setReplying(false),
              }
            : undefined
        }
        menu={[
          {
            label: "回覆一則訊息",
            icon: <ReplyIcon />,
            onSelect: () => setReplying(true),
          },
          {
            label: "新增工單",
            icon: <ListTodoIcon />,
            onSelect: () => toast("這是示範"),
          },
          {
            label: "圖片與檔案",
            icon: <PaperclipIcon />,
            onSelect: () => toast("這是示範"),
          },
        ]}
        onSend={async (body) => {
          toast(`已送出：${body}`)
          setReplying(false)
          return true
        }}
      />
    </div>
  )
}
