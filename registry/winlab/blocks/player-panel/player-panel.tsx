"use client"

import * as React from "react"
import { EllipsisIcon } from "lucide-react"

import { cn } from "@/registry/winlab/lib/utils"
import { Button } from "@/registry/winlab/ui/button"
import { Lyrics, type LyricsWords } from "@/registry/winlab/ui/lyrics"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/winlab/ui/popover"
import { Tabs, TabsList, TabsTrigger } from "@/registry/winlab/ui/tabs"

type PlayerPanelItem = {
  id: string
  cover: string | null
  title: string
  /** One muted line: the artist, who added it. */
  detail?: string
}

// What player-bar opens: the song on the left, its lyrics in the middle,
// which it is all about, and what plays next on the right (from lg up). A
// song without lyrics gives their room to its cover. A phone shows the cover
// or the lyrics, one at a time. The bar below holds the controls, so nothing
// here repeats them.
function PlayerPanel({
  songId,
  cover,
  title,
  artist,
  detail,
  time,
  lyrics,
  positionS,
  running,
  queue,
  settings,
}: {
  /** Another song starts its lyrics from the top. */
  songId: string
  cover: string | null
  title: string
  artist?: string | null
  /** A second muted line: who added it. */
  detail?: string
  /** Where the song is, on a phone, whose bar has no room for it. */
  time?: React.ReactNode
  /** Undefined while they load, null when the song has none. */
  lyrics: LyricsWords | null | undefined
  /** The player's last figure and whether it runs on; see Lyrics. */
  positionS: number
  running: boolean
  queue: PlayerPanelItem[]
  /** PlayerBarRow rows, for the menu beside the title. */
  settings: React.ReactNode
}) {
  const [shown, setShown] = React.useState<"cover" | "lyrics">("cover")
  const reading = shown === "lyrics" && lyrics !== null
  return (
    <div className="flex size-full gap-12 px-4 pb-4 max-md:flex-col max-md:gap-4 md:pb-8">
      {lyrics !== null && (
        <Tabs
          value={shown}
          onValueChange={(next) => setShown(next)}
          className="-order-2 items-center md:hidden"
        >
          <TabsList>
            <TabsTrigger value="cover">封面</TabsTrigger>
            <TabsTrigger value="lyrics">歌詞</TabsTrigger>
          </TabsList>
        </Tabs>
      )}
      <section
        aria-label="正在播放"
        className={cn(
          "flex min-h-0 min-w-0 flex-col items-center justify-center md:flex-1",
          !reading && "max-md:flex-1"
        )}
      >
        <div className="flex max-h-full min-h-0 w-full flex-col gap-4 md:max-w-lg 2xl:max-w-2xl">
          <Cover
            src={cover}
            className={cn(
              "aspect-square min-h-0 w-full shrink",
              reading && "max-md:hidden"
            )}
          />
          <div className="flex shrink-0 items-start gap-2 max-md:order-last">
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-title font-medium">{title}</span>
              <span className="truncate text-muted-foreground">{artist}</span>
              <span className="truncate text-muted-foreground">{detail}</span>
              <span className="text-muted-foreground md:hidden">{time}</span>
            </div>
            <Popover>
              <PopoverTrigger
                render={
                  <Button variant="ghost" size="icon" aria-label="設定" />
                }
              >
                <EllipsisIcon />
              </PopoverTrigger>
              <PopoverContent align="end" side="top">
                {settings}
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </section>
      {lyrics !== null && (
        <Lyrics
          key={songId}
          words={lyrics}
          positionS={positionS}
          running={running}
          className={cn(
            "max-md:-order-1 max-md:flex-1 md:flex-1",
            !reading && "max-md:hidden"
          )}
        />
      )}
      {queue.length > 0 && (
        <section
          aria-label="接下來"
          className="hidden w-80 shrink-0 flex-col gap-4 lg:flex"
        >
          <h2 className="font-medium">接下來</h2>
          <ol
            tabIndex={0}
            className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain outline-none"
          >
            {queue.map((item) => (
              <li key={item.id} className="flex items-center gap-3">
                <Cover src={item.cover} className="size-12" />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate">{item.title}</span>
                  <span className="truncate text-muted-foreground">
                    {item.detail}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  )
}

/** The cover, square, or a quiet square while there is none. */
function Cover({ src, className }: { src: string | null; className: string }) {
  const look = cn("shrink-0 rounded-control bg-muted object-cover", className)
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- remote cover art at its own size
    <img src={src} alt="" referrerPolicy="no-referrer" className={look} />
  ) : (
    <div className={look} />
  )
}

export { PlayerPanel, type PlayerPanelItem }
