"use client"

import { MicIcon, MicOffIcon, VideoIcon, VideoOffIcon } from "lucide-react"
import * as React from "react"

import {
  CallControl,
  CallControls,
  CallDivider,
  CallGrid,
  CallLeave,
  CallTile,
} from "@/registry/winlab/blocks/call/call"
import { TooltipProvider } from "@/registry/winlab/ui/tooltip"

// Made-up people; no media here, so every tile shows its letter.
export function Demo() {
  const [mic, setMic] = React.useState(true)
  const [camera, setCamera] = React.useState(false)
  return (
    <TooltipProvider>
      <div className="flex h-96 w-full flex-col gap-4">
        <CallGrid count={3}>
          <CallTile name="王小明" speaking />
          <CallTile name="陳怡君" micOff />
          <CallTile name="林志豪" weak />
        </CallGrid>
        <CallControls className="justify-center">
          <CallControl
            label={mic ? "關麥克風" : "開麥克風"}
            variant="alert"
            pressed={mic}
            onClick={() => setMic(!mic)}
            offIcon={<MicOffIcon />}
          >
            <MicIcon />
          </CallControl>
          <CallControl
            label={camera ? "關鏡頭" : "開鏡頭"}
            variant="alert"
            pressed={camera}
            onClick={() => setCamera(!camera)}
            offIcon={<VideoOffIcon />}
          >
            <VideoIcon />
          </CallControl>
          <CallDivider />
          <CallLeave onClick={() => {}} />
        </CallControls>
      </div>
    </TooltipProvider>
  )
}
