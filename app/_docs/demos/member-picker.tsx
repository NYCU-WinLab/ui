"use client"

import { toast } from "sonner"

import {
  MemberPicker,
  type PickerMember,
} from "@/registry/winlab/blocks/member-picker/member-picker"
import { Button } from "@/registry/winlab/ui/button"

const members: PickerMember[] = [
  { id: "1", name: "實驗室助理", email: "assistant@winlab.tw" },
  { id: "2", name: "系統管理員", email: "admin@winlab.tw" },
  { id: "3", name: "會計", email: "accounting@winlab.tw" },
  { id: "4", name: "門禁管理", email: "door@winlab.tw" },
  { id: "5", name: "Scout", agent: { owner: "實驗室助理" } },
]

export function Demo() {
  return (
    <div className="flex gap-3">
      <MemberPicker
        title="傳私訊"
        members={members}
        recent={["3"]}
        trigger={<Button variant="outline">傳私訊</Button>}
        onPick={(id) =>
          toast(`開啟和 ${members.find((m) => m.id === id)?.name} 的私訊`)
        }
      />
      <MemberPicker
        title="加成員"
        members={members}
        multiple
        confirmLabel="加入"
        trigger={<Button variant="outline">加成員</Button>}
        onConfirm={(ids) => {
          toast(`加入 ${ids.length} 位`)
        }}
      />
    </div>
  )
}
