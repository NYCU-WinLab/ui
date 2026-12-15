"use client"

import {
  ReactionButton,
  ReactionChips,
} from "@/registry/winlab/blocks/reactions/reactions"
import { buttonVariants } from "@/registry/winlab/ui/button"

import { useDemoReactions } from "./chat-fixture"

const many = ["網管", "小碩", "會計", "門禁管理", "Scout", "學長", "學姊"]

export function Demo() {
  const { reactions, onReact } = useDemoReactions([
    {
      emoji: "👍",
      count: 14,
      mine: false,
      people: [...many, "訪客", "工讀生", "專題生"],
    },
    { emoji: "🎉", count: 3, mine: true, people: ["小碩", "助理", "網管"] },
  ])
  return (
    <div className="flex items-center gap-4">
      <ReactionChips reactions={reactions} onReact={onReact} className="mt-0" />
      <ReactionButton
        reactions={reactions}
        onReact={onReact}
        className={buttonVariants({ variant: "ghost", size: "icon" })}
      />
    </div>
  )
}
