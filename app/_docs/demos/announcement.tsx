"use client"

import { Announcement } from "@/registry/winlab/blocks/announcement/announcement"

export function Demo() {
  return (
    <div className="flex w-full flex-col gap-4">
      <Announcement title="12/20（六）B09 停電演練" unread>
        {"早上 9 點到 12 點 B09 全區停電。\n週五下班前請把自己的 VM 關機。"}
      </Announcement>
      <Announcement
        title="期末大掃除 12/26"
        readers={{ read: 41, members: 49 }}
        onReaders={() => {}}
      >
        下午 2 點，每人負責自己的座位與 B09 一格機櫃。
      </Announcement>
    </div>
  )
}
