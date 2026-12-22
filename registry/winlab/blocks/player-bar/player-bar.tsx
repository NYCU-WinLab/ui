"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import {
  ChevronDownIcon,
  ChevronUpIcon,
  Volume1Icon,
  Volume2Icon,
  VolumeXIcon,
} from "lucide-react"

import { cn } from "@/registry/winlab/lib/utils"
import { Button } from "@/registry/winlab/ui/button"
import { Progress } from "@/registry/winlab/ui/progress"
import { Slider } from "@/registry/winlab/ui/slider"
import {
  Toolbar,
  ToolbarPanel,
  ToolbarPanelContent,
  ToolbarPanelTrigger,
} from "@/registry/winlab/ui/toolbar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/registry/winlab/ui/tooltip"

// A music player for app-shell's dock: what plays, the few controls used all
// the time, and a last button that opens the rest. On a phone the bar is one
// floating row, with the progress along its bottom edge. From md up it is the
// footer of the window: the song on the left, the controls exactly in the
// middle, `end` on the right, and the progress on the line above it.
// What the last button opens is the same surface, not a card on the page: it
// rises out of the bar, edge to edge and opaque, up to the top corners. The
// app passes the controls, so the bar knows no player.
function PlayerBar({
  cover,
  title,
  detail,
  progress,
  end,
  panel,
  tint,
  open,
  onOpenChange,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  /** 48px square, rounded-control: the bar's corner minus its padding. */
  cover: React.ReactNode
  title: React.ReactNode
  /** One muted line: the artist, or what is wrong with the player. */
  detail?: React.ReactNode
  /** 0 to 100. */
  progress: number
  /** Right of the window from md up, before the last button: a like, the
   * volume. A phone has them in the panel. */
  end?: React.ReactNode
  /** What the last button opens; it gets the height between the top corners
   * and the bar, and never repeats what the bar shows. */
  panel: React.ReactNode
  /** The cover's address: the panel takes a trace of its color. */
  tint?: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Icon buttons, the main one filled, in the middle from md up. A phone's
   * bar has room for 3; the others carry playerBarOpenOnly, and come once the
   * panel shows the song and the bar has its place to give. */
  children: React.ReactNode
}) {
  const toggle = React.useRef<HTMLButtonElement>(null)
  const label = open ? "收起" : "展開"
  return (
    <>
      <PlayerBarPanel
        open={open}
        onOpenChange={onOpenChange}
        toggle={toggle}
        tint={tint}
      >
        {panel}
      </PlayerBarPanel>
      <Toolbar
        dock
        aria-label="播放器"
        data-open={open || undefined}
        className={cn(
          "group/player relative w-full max-md:pr-2 md:gap-4",
          className
        )}
        {...props}
      >
        <div className="flex min-w-0 flex-1 items-center gap-3 max-md:group-data-open/player:hidden">
          {cover}
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-medium">{title}</span>
            <span className="truncate text-muted-foreground">
              {detail ?? "\u00a0"}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 max-md:group-data-open/player:h-12 max-md:group-data-open/player:flex-1 max-md:group-data-open/player:justify-around md:gap-2">
          {children}
        </div>
        <div className="flex shrink-0 items-center gap-1 md:min-w-0 md:flex-1 md:justify-end">
          {end && (
            <div className="hidden items-center gap-1 md:flex">{end}</div>
          )}
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  ref={toggle}
                  variant="ghost"
                  size="icon"
                  aria-label={label}
                  aria-expanded={open}
                  onClick={() => onOpenChange(!open)}
                />
              }
            >
              {open ? <ChevronDownIcon /> : <ChevronUpIcon />}
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        </div>
        <div className="pointer-events-none absolute inset-x-5 bottom-0 md:inset-x-0 md:-top-px md:bottom-auto">
          <Progress
            aria-label="播放進度"
            value={progress}
            className="**:data-[slot=progress-track]:h-0.5"
          />
        </div>
      </Toolbar>
    </>
  )
}

/** On a control a phone shows only while the panel is open. */
const playerBarOpenOnly = "max-md:group-not-data-open/player:hidden"

/** How far down a finger pulls the panel before it closes. */
const PULL_CLOSES_PX = 96

// Not modal: the bar under it and the corners above it keep working. The page
// behind is covered, so it takes no focus.
function PlayerBarPanel({
  open,
  onOpenChange,
  toggle,
  tint,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  toggle: React.RefObject<HTMLButtonElement | null>
  tint?: string | null
  children: React.ReactNode
}) {
  const pull = React.useRef<{ x: number; y: number; by: number } | null>(null)

  React.useEffect(() => {
    if (!open) return
    const page = document.querySelector("main")
    page?.setAttribute("inert", "")
    return () => page?.removeAttribute("inert")
  }, [open])

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={onOpenChange}
      modal={false}
      disablePointerDismissal
    >
      <DialogPrimitive.Portal>
        {/* --bar: the bar's room, which the base takes away inside a dialog. */}
        <DialogPrimitive.Viewport className="pointer-events-none fixed inset-x-0 top-0 bottom-0 z-40 overflow-hidden [--bar:var(--dock,0px)] md:bottom-(--dock)">
          <DialogPrimitive.Popup
            data-slot="player-bar-panel"
            aria-label="播放器"
            initialFocus={false}
            finalFocus={toggle}
            className="pointer-events-auto relative size-full overflow-clip overscroll-contain bg-background pt-14 text-body text-foreground outline-hidden transition-transform duration-overlay data-ending-style:translate-y-full data-starting-style:translate-y-full motion-reduce:transition-none max-md:pb-(--bar)"
            onTouchStart={(event) => {
              const touch = event.touches[0]
              pull.current = scrolled(event.target, event.currentTarget)
                ? null
                : { x: touch.clientX, y: touch.clientY, by: 0 }
            }}
            onTouchMove={(event) => {
              const from = pull.current
              if (!from) return
              const touch = event.touches[0]
              const by = touch.clientY - from.y
              if (!from.by && Math.abs(touch.clientX - from.x) > Math.abs(by)) {
                pull.current = null
                return
              }
              from.by = Math.max(0, by)
              const { style } = event.currentTarget
              style.transition = "none"
              style.translate = `0 ${from.by}px`
            }}
            onTouchEnd={(event) => {
              const { style } = event.currentTarget
              style.transition = ""
              style.translate = ""
              if ((pull.current?.by ?? 0) > PULL_CLOSES_PX) onOpenChange(false)
              pull.current = null
            }}
          >
            {tint && (
              // eslint-disable-next-line @next/next/no-img-element -- the cover's own address, only for its color
              <img
                src={tint}
                alt=""
                aria-hidden
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 size-full scale-150 object-cover opacity-5 blur-3xl"
              />
            )}
            <div className="relative size-full">{children}</div>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/** Whether the finger is on a list that can still scroll back up, so pulling
 * down scrolls it instead. */
function scrolled(target: EventTarget, panel: Element) {
  for (
    let at = target as Element | null;
    at && at !== panel;
    at = at.parentElement
  )
    if (at.scrollTop > 0) return true
  return false
}

/** One setting in the panel: its name and one control at the end. */
function PlayerBarRow({
  label,
  children,
}: {
  label: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div
      data-slot="player-bar-row"
      className="flex min-h-10 items-center justify-between gap-4 pr-2 pl-3"
    >
      <span className="min-w-0 truncate">{label}</span>
      <span className="flex shrink-0 items-center">{children}</span>
    </div>
  )
}

/** The volume: a speaker that mutes, and a slider without a number. The app
 * remembers the level to come back to, and sends the changes at its own
 * pace (onChange runs on every step of a drag). */
function PlayerBarVolume({
  level,
  onChange,
  onMute,
  className,
}: {
  /** 0 to 100; 0 is muted. */
  level: number
  onChange: (level: number) => void
  /** Mutes, or brings back the level from before. */
  onMute: () => void
  className?: string
}) {
  const label = level ? "靜音" : "取消靜音"
  return (
    <div
      data-slot="player-bar-volume"
      className={cn("flex items-center gap-1", className)}
    >
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={label}
              onClick={onMute}
            />
          }
        >
          <VolumeIcon level={level} />
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
      <Slider
        aria-label="音量"
        value={level}
        onValueChange={onChange}
        keyStep={5}
        wheel
        valueText={(now) => `${now}%`}
      />
    </div>
  )
}

function VolumeIcon({ level }: { level: number }) {
  if (!level) return <VolumeXIcon />
  return level < 50 ? <Volume1Icon /> : <Volume2Icon />
}

/** How long the phone's volume stays after the finger lets go. */
const VOLUME_STAYS_MS = 3000

/** The same volume for a phone's bar: the speaker opens it over the whole
 * bar, where a thumb has room to drag, and it closes by itself after. */
function PlayerBarVolumePanel(
  props: Omit<React.ComponentProps<typeof PlayerBarVolume>, "className">
) {
  const [open, setOpen] = React.useState(false)
  const [held, setHeld] = React.useState<boolean | null>(null)
  // Only a finger or a mouse starts the clock: someone on a keyboard or a
  // screen reader closes it themselves.
  React.useEffect(() => {
    if (!open || held === null) return
    if (!held) {
      const timer = setTimeout(() => setOpen(false), VOLUME_STAYS_MS)
      return () => clearTimeout(timer)
    }
    const release = () => setHeld(false)
    window.addEventListener("pointerup", release)
    window.addEventListener("pointercancel", release)
    return () => {
      window.removeEventListener("pointerup", release)
      window.removeEventListener("pointercancel", release)
    }
  }, [open, held])
  return (
    <ToolbarPanel
      open={open}
      onOpenChange={(next) => {
        setHeld(null)
        setOpen(next)
      }}
    >
      <ToolbarPanelTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="音量"
            className="md:hidden"
          />
        }
      >
        <VolumeIcon level={props.level} />
      </ToolbarPanelTrigger>
      <ToolbarPanelContent
        aria-label="音量"
        onPointerDownCapture={() => setHeld(true)}
      >
        <PlayerBarVolume {...props} className="pr-4" />
      </ToolbarPanelContent>
    </ToolbarPanel>
  )
}

export {
  PlayerBar,
  playerBarOpenOnly,
  PlayerBarRow,
  PlayerBarVolume,
  PlayerBarVolumePanel,
}
