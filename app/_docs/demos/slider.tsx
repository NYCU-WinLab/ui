"use client"

import * as React from "react"
import { Slider } from "@/registry/winlab/ui/slider"

export function Demo() {
  const [value, setValue] = React.useState(40)
  return (
    <div className="w-full max-w-64">
      <Slider
        aria-label="音量"
        value={value}
        onValueChange={setValue}
        keyStep={5}
        wheel
        valueText={(now) => `${now}%`}
      />
    </div>
  )
}
