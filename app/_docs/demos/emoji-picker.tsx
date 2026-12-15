"use client"

import * as React from "react"

import { EmojiPicker } from "@/registry/winlab/blocks/emoji-picker/emoji-picker"
import { Button } from "@/registry/winlab/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/winlab/ui/popover"

export function Demo() {
  const [open, setOpen] = React.useState(false)
  const [picked, setPicked] = React.useState("🎉")
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="outline" />}>
        {picked} 選表情
      </PopoverTrigger>
      <PopoverContent align="center" className="w-88">
        <EmojiPicker
          className="h-96"
          onPick={(emoji) => {
            setPicked(emoji)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
