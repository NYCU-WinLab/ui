"use client"

import * as React from "react"

import { Orb, type OrbState } from "@/registry/winlab/ui/orb"
import { Toggle } from "@/registry/winlab/ui/toggle"

const states: { value: OrbState; label: string }[] = [
  { value: "idle", label: "待機" },
  { value: "listening", label: "聆聽" },
  { value: "thinking", label: "思考" },
  { value: "speaking", label: "說話" },
]

// A made-up voice for the demo: syllables about five times a second, in
// phrases with short pauses. An app passes its real audio level instead.
function demoVolume() {
  const t = performance.now() / 1000
  const phrase = Math.sin(t * 0.9) + Math.sin(t * 0.37 + 2) > -0.9 ? 1 : 0.05
  const syllable = Math.max(
    0,
    Math.sin(t * 31) * 0.35 + Math.sin(t * 19 + 1) * 0.35 + 0.45
  )
  return Math.min(1, syllable * phrase)
}

export function Demo() {
  const [state, setState] = React.useState<OrbState>("speaking")
  return (
    <div className="flex flex-col items-center gap-6">
      <Orb state={state} volume={demoVolume} className="w-64" />
      <div className="flex gap-3">
        {states.map((s) => (
          <Toggle
            key={s.value}
            size="text"
            pressed={state === s.value}
            onPressedChange={() => setState(s.value)}
          >
            {s.label}
          </Toggle>
        ))}
      </div>
    </div>
  )
}
