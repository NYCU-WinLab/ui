"use client"

import * as React from "react"

import { Button } from "@/registry/winlab/ui/button"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/registry/winlab/ui/command"

const pages = ["訂便當", "請假", "報帳", "門禁卡", "Wiki"]

export function Demo() {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const shown = query.trim()
    ? pages.filter((p) => p.toLowerCase().includes(query.trim().toLowerCase()))
    : null
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        搜尋
      </Button>
      <CommandDialog
        title="搜尋"
        open={open}
        onOpenChange={setOpen}
        shouldFilter={false}
      >
        <CommandInput
          value={query}
          onValueChange={setQuery}
          placeholder="搜尋動作、Wiki、公告、論文"
        />
        <CommandList className="max-h-96">
          {shown && <CommandEmpty>找不到符合「{query}」的結果</CommandEmpty>}
          {shown && shown.length > 0 && (
            <CommandGroup heading="頁面">
              {shown.map((p) => (
                <CommandItem key={p} value={p}>
                  {p}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  )
}
