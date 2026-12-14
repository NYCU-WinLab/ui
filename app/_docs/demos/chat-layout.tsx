"use client"

import * as React from "react"

import { ChatLayout } from "@/registry/winlab/blocks/chat-layout/chat-layout"
import { Browser } from "@/registry/winlab/ui/browser"

import {
  DemoChannels,
  DemoConversation,
  DemoMembers,
  DemoThread,
} from "./chat-fixture"

export function Demo() {
  const [aside, setAside] = React.useState<"members" | "thread" | null>(
    "thread"
  )
  return (
    <Browser url="portal.winlab.tw/chat" className="h-160 w-full">
      <div className="flex min-h-0 flex-1 px-4 pb-4">
        <ChatLayout
          channels={<DemoChannels />}
          aside={
            aside === "thread" ? (
              <DemoThread onClose={() => setAside(null)} />
            ) : aside === "members" ? (
              <DemoMembers />
            ) : undefined
          }
        >
          <DemoConversation
            onMembers={() => setAside(aside === "members" ? null : "members")}
          />
        </ChatLayout>
      </div>
    </Browser>
  )
}
