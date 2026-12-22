import { HashIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/registry/winlab/ui/avatar"
import {
  ChannelItem,
  ChannelList,
} from "@/registry/winlab/blocks/channel-list/channel-list"

import { DemoChannels } from "./chat-fixture"

const channel = (
  <span className="flex size-10 shrink-0 items-center justify-center">
    <HashIcon />
  </span>
)

export function Demo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-12 md:flex-row">
      <div className="min-w-0 flex-1">
        <DemoChannels />
      </div>
      <div className="min-w-0 flex-1">
        <ChannelList>
          <ul aria-label="最近的對話">
            <ChannelItem
              href="#rack"
              icon={channel}
              label="b09-機房"
              detail="王小明：晚上幾點開始？"
              time="14:32"
              unread={3}
              alert
            />
            <ChannelItem
              href="#lin"
              icon={
                <Avatar aria-hidden className="-my-1">
                  <AvatarFallback>林</AvatarFallback>
                </Avatar>
              }
              label="林小華"
              detail="你：投影片放上去了，明天開會前再看一次"
              time="12/15"
            />
            <ChannelItem
              href="#all"
              icon={channel}
              label="大家"
              detail="下午 3 點可以嗎？"
              time="12/14"
            />
          </ul>
        </ChannelList>
      </div>
    </div>
  )
}
