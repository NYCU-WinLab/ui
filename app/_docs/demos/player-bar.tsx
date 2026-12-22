"use client"

import * as React from "react"
import { createPortal } from "react-dom"

import { DemoPanel } from "@/app/_docs/demos/player-panel"
import {
  MusicIcon,
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
} from "lucide-react"

import {
  PlayerBar,
  playerBarOpenOnly,
  PlayerBarVolume,
  PlayerBarVolumePanel,
} from "@/registry/winlab/blocks/player-bar/player-bar"
import { Button } from "@/registry/winlab/ui/button"
import { TooltipProvider } from "@/registry/winlab/ui/tooltip"

// The title is long on purpose: it truncates and the buttons stay.
export function Demo() {
  const [paused, setPaused] = React.useState(false)
  const [open, setOpen] = React.useState(false)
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
  // Over the docs page's own bottom corners, which a dock replaces.
  const page = React.useSyncExternalStore(
    () => () => {},
    () => document.body,
    () => null
  )
  if (!page) return null
  return createPortal(
    <TooltipProvider>
      {/* In the window's dock, as app-shell places it: what the last button
          opens is a page above it. */}
      <div
        data-slot="app-shell-dock"
        className="fixed inset-x-0 bottom-0 z-50 px-4 pb-edge md:bg-background md:px-0 md:pb-safe"
      >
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
          open={open}
          onOpenChange={setOpen}
          panel={<DemoPanel sung />}
        >
          <Button
            variant="ghost"
            size="icon"
            aria-label="上一首"
            className={playerBarOpenOnly}
          >
            <SkipBackIcon />
          </Button>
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
    </TooltipProvider>,
    page
  )
}
