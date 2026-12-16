"use client"

import * as React from "react"
import { UsersIcon } from "lucide-react"

import { FileList, FileRow } from "@/registry/winlab/blocks/file-list/file-list"
import { RowMenu } from "@/registry/winlab/blocks/row-menu/row-menu"
import { DropdownMenuItem } from "@/registry/winlab/ui/dropdown-menu"

const menu = (name: string) => (
  <RowMenu label={name}>
    <DropdownMenuItem>分享</DropdownMenuItem>
    <DropdownMenuItem>下載</DropdownMenuItem>
    <DropdownMenuItem>重新命名</DropdownMenuItem>
  </RowMenu>
)

export function Demo() {
  const [chosen, setChosen] = React.useState(["拓樸圖.png"])
  const toggle = (name: string) =>
    setChosen((now) =>
      now.includes(name) ? now.filter((n) => n !== name) : [...now, name]
    )
  return (
    <div className="flex w-full flex-col gap-12">
      <FileList>
        <FileRow
          folder
          name="論文"
          href="#"
          time="今天 10:20"
          mark={<UsersIcon aria-label="已分享" />}
          actions={menu("論文")}
        />
        <FileRow
          name="會議簡報.pdf"
          href="#"
          size="2.4 MB"
          time="昨天 18:41"
          actions={menu("會議簡報.pdf")}
        />
        <FileRow
          name="一個檔名很長很長所以手機上一定放不下的實驗數據備份.tar.gz"
          href="#"
          size="8.1 GB"
          time="12/10 15:30"
          actions={menu("實驗數據")}
        />
      </FileList>
      <FileList>
        {["拓樸圖.png", "吞吐量結果.png"].map((name) => (
          <FileRow
            key={name}
            name={name}
            time="昨天 18:41"
            checked={chosen.includes(name)}
            onPress={() => toggle(name)}
          />
        ))}
      </FileList>
    </div>
  )
}
