"use client"

import { RowMenu } from "@/registry/winlab/blocks/row-menu/row-menu"
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/registry/winlab/ui/dropdown-menu"

export function Demo() {
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-4 border-b border-border py-2 text-left">
      <span className="truncate">小海狸</span>
      <RowMenu label="小海狸">
        <DropdownMenuItem>發金鑰</DropdownMenuItem>
        <DropdownMenuItem>換頭像</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>停用這個 agent</DropdownMenuItem>
      </RowMenu>
    </div>
  )
}
