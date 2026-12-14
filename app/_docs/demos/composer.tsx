"use client"

import { toast } from "sonner"

import { Composer } from "@/registry/winlab/blocks/composer/composer"

import { mentionable } from "./chat-fixture"

export function Demo() {
  return (
    <div className="flex h-80 w-full flex-col justify-end">
      <Composer
        placeholder="傳訊息，打 @ 提到人"
        mentions={mentionable}
        onSend={async (body) => {
          toast(`已送出：${body}`)
          return true
        }}
      />
    </div>
  )
}
