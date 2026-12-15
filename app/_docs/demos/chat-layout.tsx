"use client"

import * as React from "react"

import {
  ChatLayout,
  ChatPane,
} from "@/registry/winlab/blocks/chat-layout/chat-layout"
import { Browser } from "@/registry/winlab/ui/browser"

import { DemoChannels, DemoConversation, DemoMembers } from "./chat-fixture"

export function Demo() {
  const [members, setMembers] = React.useState(true)
  return (
    <Browser url="portal.winlab.tw/chat" className="h-160 w-full">
      <div className="flex min-h-0 flex-1 px-4">
        <ChatLayout
          channels={<DemoChannels />}
          aside={
            members ? (
              <ChatPane title="成員">
                <DemoMembers />
              </ChatPane>
            ) : undefined
          }
        >
          <DemoConversation onMembers={() => setMembers(!members)} />
        </ChatLayout>
      </div>
    </Browser>
  )
}
