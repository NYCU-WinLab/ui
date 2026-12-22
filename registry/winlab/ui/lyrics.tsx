"use client"

import * as React from "react"

import { cn } from "@/registry/winlab/lib/utils"

type LyricsLine = {
  /** Seconds into the song; null in lyrics without times. */
  atS: number | null
  text: string
}
type LyricsWords = {
  /** Every line has its time. */
  timed: boolean
  lines: LyricsLine[]
}

/** The lines stay where a hand put them for this long, then follow again. */
const HANDS_OFF_MS = 4000

// The words of a song to sing along with, large and on the left. Timed lines
// follow the music: the line being sung is larger and the brightest, and
// stays in the middle; the others fade with their distance. A hand on the
// list holds it still for a moment. Lines without times are a plain text to
// scroll. The height comes from the parent.
function Lyrics({
  words,
  positionS,
  running,
  className,
}: {
  /** Left out while they load. */
  words?: LyricsWords
  /** Where the song was when the player last said so. Give the same number
   * until it says so again: the lines count on from it by themselves. */
  positionS: number
  /** False while paused: the lines wait. */
  running: boolean
  className?: string
}) {
  const box = React.useRef<HTMLDivElement>(null)
  const touched = React.useRef(0)
  const touch = () => {
    touched.current = Date.now()
  }
  return (
    <section
      ref={box}
      aria-label="歌詞"
      aria-busy={!words}
      tabIndex={0}
      onWheel={touch}
      onTouchMove={touch}
      onKeyDown={touch}
      className={cn(
        "relative flex h-full min-h-0 [scrollbar-width:none] flex-col gap-4 overflow-y-auto overscroll-contain mask-y-from-85% text-title font-medium outline-none",
        words?.timed
          ? "before:h-1/2 before:shrink-0 after:h-1/2 after:shrink-0"
          : "py-16",
        className
      )}
    >
      {words?.timed ? (
        <TimedLines
          box={box}
          touched={touched}
          lines={words.lines}
          positionS={positionS}
          running={running}
        />
      ) : (
        words?.lines.map((line, i) => (
          <p key={i} className="min-h-4 shrink-0">
            {line.text}
          </p>
        ))
      )}
    </section>
  )
}

/** How bright a line is, by its distance from the one being sung. */
const fade = ["", "opacity-50", "opacity-35", "opacity-25", "opacity-15"]

function TimedLines({
  box,
  touched,
  lines,
  positionS,
  running,
}: {
  box: React.RefObject<HTMLElement | null>
  touched: React.RefObject<number>
  lines: LyricsLine[]
  positionS: number
  running: boolean
}) {
  const active = useActiveLine(lines, positionS, running)
  const at = React.useRef(0)

  const follow = React.useCallback(
    (behavior: ScrollBehavior) => {
      const el = box.current
      const line = el?.querySelector<HTMLElement>(`[data-line="${at.current}"]`)
      if (!el || !line) return
      el.scrollTo({
        top: line.offsetTop - el.clientHeight / 2 + line.clientHeight / 2,
        behavior,
      })
    },
    [box]
  )

  // At once when the lyrics appear or change size: a phone shows them in
  // place of the cover.
  React.useEffect(() => {
    if (!box.current) return
    const watch = new ResizeObserver(() => follow("instant"))
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [box, follow])

  React.useEffect(() => {
    at.current = Math.max(0, active)
    if (Date.now() - touched.current < HANDS_OFF_MS) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    follow(still ? "instant" : "smooth")
  }, [follow, touched, active])

  return lines.map((line, i) => (
    <p
      key={i}
      data-line={i}
      aria-current={i === active || undefined}
      className={cn(
        // Four fifths wide, so the line that grows by a quarter still fits.
        "min-h-4 w-4/5 shrink-0 origin-left transition duration-overlay motion-reduce:transition-none",
        i === active && "scale-125",
        fade[Math.min(Math.abs(i - Math.max(0, active)), fade.length - 1)] ||
          (active < 0 ? "opacity-50" : "")
      )}
    >
      {line.text}
    </p>
  ))
}

/** The line being sung, counted on from each report of the player. */
function useActiveLine(
  lines: LyricsLine[],
  positionS: number,
  running: boolean
) {
  const [active, setActive] = React.useState(() => lineAt(lines, positionS))
  React.useEffect(() => {
    const from = Date.now()
    const step = () =>
      setActive(
        lineAt(lines, positionS + (running ? (Date.now() - from) / 1000 : 0))
      )
    step()
    if (!running) return
    const id = setInterval(step, 200)
    return () => clearInterval(id)
  }, [lines, positionS, running])
  return active
}

function lineAt(lines: LyricsLine[], positionS: number) {
  let at = -1
  while (at + 1 < lines.length && lines[at + 1].atS! <= positionS) at++
  return at
}

export { Lyrics, type LyricsLine, type LyricsWords }
