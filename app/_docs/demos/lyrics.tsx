"use client"

import * as React from "react"
import { Lyrics } from "@/registry/winlab/ui/lyrics"

const words = [
  "雨停了以後操場很安靜",
  "跑道上還有一格一格的光",
  "我們把鞋子提在手上",
  "慢慢走到對面",
  "你說明天也許會放晴",
  "我說沒關係，下雨也好",
  "路燈一盞一盞亮起來",
  "像有人記得我們要回家",
  "風把樹葉吹到腳邊",
  "沒有人急著說再見",
  "操場的水慢慢退了",
  "留下一點天空的顏色",
]
const EVERY_S = 3
export const demoWords = {
  timed: true,
  lines: words.map((text, i) => ({ atS: i * EVERY_S, text })),
}

/** A song that starts again when it ends, as its player would report it. */
export function useDemoSong() {
  const [positionS, setPositionS] = React.useState(6 * EVERY_S)
  React.useEffect(() => {
    const total = words.length * EVERY_S
    const timer = setTimeout(
      () => setPositionS((at) => (at ? 0 : 0.001)),
      (total - positionS) * 1000
    )
    return () => clearTimeout(timer)
  }, [positionS])
  return positionS
}

export function Demo() {
  const positionS = useDemoSong()
  return (
    <div className="h-96 w-full max-w-lg">
      <Lyrics words={demoWords} positionS={positionS} running />
    </div>
  )
}
