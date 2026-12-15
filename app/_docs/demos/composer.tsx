"use client"

import { ListTodoIcon, PaperclipIcon } from "lucide-react"
import { toast } from "sonner"

import { Composer } from "@/registry/winlab/blocks/composer/composer"

import { mentionable } from "./chat-fixture"

export function Demo() {
  return (
    <div className="flex h-80 w-full flex-col justify-end">
      <Composer
        placeholder="傳訊息"
        mentions={mentionable}
        menu={[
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
          return true
        }}
      />
    </div>
  )
}
