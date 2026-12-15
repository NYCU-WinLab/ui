"use client"

import * as React from "react"
import { KeyRoundIcon, LaptopIcon, SmartphoneIcon } from "lucide-react"

import { RowMenu } from "@/registry/winlab/blocks/row-menu/row-menu"
import {
  SettingsGroup,
  SettingsHead,
  SettingsRow,
  SettingsSelect,
  SettingsSwitch,
} from "@/registry/winlab/blocks/settings-list/settings-list"
import { Avatar, AvatarFallback } from "@/registry/winlab/ui/avatar"
import { Badge } from "@/registry/winlab/ui/badge"
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/registry/winlab/ui/dropdown-menu"

const mail = [
  { value: "immediate", label: "立刻寄" },
  { value: "daily", label: "每天 1 封" },
  { value: "off", label: "不寄" },
]

// The names are long on purpose: no row may wrap at 390px.
export function Demo() {
  const [here, setHere] = React.useState(true)
  const [mode, setMode] = React.useState("daily")
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4 text-left">
      <SettingsGroup>
        <SettingsSwitch
          label="這台裝置的通知"
          checked={here}
          onCheckedChange={setHere}
        />
        <SettingsSelect
          label="寄信通知"
          value={mode}
          items={mail}
          onValueChange={setMode}
        />
      </SettingsGroup>
      <SettingsGroup title="其他裝置">
        <SettingsRow icon={<SmartphoneIcon />} label="iPhone" value="12/14">
          <RowMenu label="iPhone">
            <DropdownMenuItem>移除這台裝置的通知</DropdownMenuItem>
          </RowMenu>
        </SettingsRow>
        <SettingsRow icon={<LaptopIcon />} label="Chrome，Windows" value="12/2">
          <RowMenu label="Chrome，Windows">
            <DropdownMenuItem>移除這台裝置的通知</DropdownMenuItem>
          </RowMenu>
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup
        head={
          <SettingsHead
            icon={
              <Avatar>
                <AvatarFallback>每</AvatarFallback>
              </Avatar>
            }
            label="每週論文整理與投影片小幫手"
            badge={<Badge variant="muted">停用</Badge>}
            note="@paper-digest-weekly"
          >
            <RowMenu label="每週論文整理與投影片小幫手">
              <DropdownMenuItem>啟用這個 agent</DropdownMenuItem>
            </RowMenu>
          </SettingsHead>
        }
      >
        <SettingsRow
          icon={<KeyRoundIcon />}
          label="Claude Code on 工作用的筆記型電腦"
          note="13:02 用過"
        >
          <RowMenu label="Claude Code on 工作用的筆記型電腦">
            <DropdownMenuItem>看金鑰資料</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>撤銷這把金鑰</DropdownMenuItem>
          </RowMenu>
        </SettingsRow>
      </SettingsGroup>
    </div>
  )
}
