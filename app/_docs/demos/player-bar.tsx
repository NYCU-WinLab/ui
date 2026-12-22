"use client"

import * as React from "react"
import { MusicIcon, PauseIcon, PlayIcon, SkipForwardIcon } from "lucide-react"

import {
  PlayerBar,
  PlayerBarRow,
  PlayerBarVolume,
  PlayerBarVolumePanel,
} from "@/registry/winlab/blocks/player-bar/player-bar"
import { Button } from "@/registry/winlab/ui/button"
import { Switch } from "@/registry/winlab/ui/switch"
import { TooltipProvider } from "@/registry/winlab/ui/tooltip"

// The title is long on purpose: it truncates and the buttons stay.
export function Demo() {
  const [paused, setPaused] = React.useState(false)
  const [level, setLevel] = React.useState(40)
  const before = React.useRef(40)
  const volume = {
    level,
    onChange: setLevel,
    onMute: () => {
      if (level) before.current = level
      setLevel(level ? 0 : before.current)
    },
  }
  return (
    <TooltipProvider>
      <div className="flex h-96 w-full min-w-0 items-end">
        <PlayerBar
          cover={
            <div className="flex size-12 shrink-0 items-center justify-center rounded-control bg-muted text-muted-foreground">
              <MusicIcon className="size-5" />
            </div>
          }
          title="雨停之後的操場，還有一個很長很長的歌名"
          detail={paused ? "已暫停" : "晚安電台，小晴 點播"}
          progress={35}
          end={<PlayerBarVolume {...volume} className="w-36" />}
          panel={
            <PlayerBarRow label="自動推薦">
              <Switch defaultChecked aria-label="自動推薦" />
            </PlayerBarRow>
          }
        >
          <Button
            size="icon"
            aria-label={paused ? "繼續" : "暫停"}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <PlayIcon /> : <PauseIcon />}
          </Button>
          <Button variant="ghost" size="icon" aria-label="跳過">
            <SkipForwardIcon />
          </Button>
          <PlayerBarVolumePanel {...volume} />
        </PlayerBar>
      </div>
    </TooltipProvider>
  )
}
