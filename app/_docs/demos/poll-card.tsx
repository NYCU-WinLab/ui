"use client"

import { useState } from "react"

import {
  PollCard,
  type PollOption,
} from "@/registry/winlab/blocks/poll-card/poll-card"

const lunch: PollOption[] = [
  {
    id: "curry",
    label: "咖哩飯",
    count: 3,
    mine: false,
    people: [{ name: "王小明" }, { name: "李大華" }, { name: "陳美玲" }],
  },
  {
    id: "noodle",
    label: "牛肉麵",
    count: 1,
    mine: false,
    people: [{ name: "林志豪" }],
  },
  { id: "salad", label: "舒肥雞胸沙拉，醬分開放", count: 0, mine: false },
]

const you = { name: "你" }

export function Demo() {
  const [options, setOptions] = useState(lunch)
  // One choice: a new one takes the place of the last.
  const vote = (id: string, on: boolean) =>
    setOptions((now) =>
      now.map((o) => {
        const mine = o.id === id && on
        if (mine === o.mine) return o
        const others = (o.people ?? []).filter((p) => p !== you)
        return {
          ...o,
          mine,
          count: o.count + (mine ? 1 : -1),
          people: mine ? [...others, you] : others,
        }
      })
    )
  const voters = options.reduce((sum, o) => sum + o.count, 0)
  return (
    <div className="flex w-full flex-col gap-4">
      <PollCard
        question="今天中午吃什麼？"
        options={options}
        voters={voters}
        closes="今天 11:00 截止"
        onVote={vote}
        onVoters={() => {}}
      />
      <PollCard
        question="聚餐哪幾天可以？"
        multiple
        options={[
          {
            id: "fri",
            label: "12/18 週五",
            count: 2,
            mine: true,
            people: [{ name: "王小明" }, { name: "李大華" }],
          },
          {
            id: "sat",
            label: "12/19 週六",
            count: 1,
            mine: true,
            people: [{ name: "王小明" }],
          },
        ]}
        voters={2}
        onVote={() => {}}
      />
      <PollCard
        question="期末聚餐吃哪間？"
        closed
        options={[
          { id: "hotpot", label: "火鍋", count: 5, mine: true },
          { id: "bbq", label: "燒肉", count: 2, mine: false },
        ]}
        voters={7}
        onVoters={() => {}}
      />
    </div>
  )
}
