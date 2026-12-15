"use client"

import { CheckIcon } from "lucide-react"

import { TaskCard } from "@/registry/winlab/blocks/task-card/task-card"
import { Badge } from "@/registry/winlab/ui/badge"

export function Demo() {
  return (
    <div className="flex w-full flex-col gap-4">
      <TaskCard
        title="整理 B09 機櫃線材"
        status={<Badge variant="default">進行中</Badge>}
        due="12/12"
        overdue
        assignees={[{ name: "王小明" }, { name: "李大華" }]}
      >
        {"把第 3 排的網路線重新標籤。\n拆下來的舊線放到門口的箱子。"}
      </TaskCard>
      <TaskCard
        title="訂期末聚餐餐廳"
        status={<Badge variant="muted">待處理</Badge>}
        due="12/24"
        assignees={[{ name: "陳美玲" }]}
      >
        預算每人 500，週五前給兩個選項。
      </TaskCard>
      <TaskCard
        title="交實驗室年報初稿"
        status={
          <Badge variant="success">
            <CheckIcon aria-hidden />
            完成
          </Badge>
        }
        finished
        due="12/1"
        assignees={[{ name: "林志豪" }]}
      />
    </div>
  )
}
