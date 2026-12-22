"use client"

import * as React from "react"

import { demoWords, useDemoSong } from "@/app/_docs/demos/lyrics"
import { PlayerBarRow } from "@/registry/winlab/blocks/player-bar/player-bar"
import { PlayerPanel } from "@/registry/winlab/blocks/player-panel/player-panel"
import { Switch } from "@/registry/winlab/ui/switch"

const queue = [
  ["第七層樓的風", "小晴，小波 點播"],
  ["凌晨的便利商店", "慢車，小波 點播"],
  ["把燈留著", "晚安電台，自動推薦"],
  ["沿著河走", "南方，自動推薦"],
].map(([title, detail]) => ({ id: title, cover: null, title, detail }))

/** The panel's content, which the player-bar demo opens too. */
export function DemoPanel({ sung }: { sung: boolean }) {
  const positionS = useDemoSong()
  return (
    <PlayerPanel
      songId="demo"
      cover={null}
      title="雨停之後的操場，還有一個很長很長的歌名"
      artist="晚安電台"
      detail="小晴 點播"
      time="1:12 / 3:34"
      lyrics={sung ? demoWords : null}
      positionS={positionS}
      running
      queue={queue}
      settings={
        <PlayerBarRow label="自動推薦">
          <Switch defaultChecked aria-label="自動推薦" />
        </PlayerBarRow>
      }
    />
  )
}

export function Demo() {
  const [sung, setSung] = React.useState(true)
  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      <PlayerBarRow label="這首有歌詞">
        <Switch
          checked={sung}
          onCheckedChange={(next) => setSung(next)}
          aria-label="這首有歌詞"
        />
      </PlayerBarRow>
      <div className="h-160 w-full">
        <DemoPanel sung={sung} />
      </div>
    </div>
  )
}
