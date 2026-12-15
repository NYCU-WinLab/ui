// Writes registry/winlab/blocks/emoji-picker/emoji-data.ts from
// emojibase-data (MIT): every emoji up to a Unicode version that phones and
// servers of today know, by group, with the Traditional Chinese name and the
// Chinese and English words to find it by. Run by hand to update:
//   bun scripts/build-emoji.ts
import { writeFile } from "node:fs/promises"

const FROM = "https://cdn.jsdelivr.net/npm/emojibase-data@18.0.0"
const NEWEST = 16

type Emoji = {
  emoji: string
  hexcode: string
  label: string
  tags?: string[]
  group?: number
  order?: number
  version: number
  type: number
}
const load = async <T>(path: string) =>
  (await (await fetch(`${FROM}/${path}`)).json()) as T

const zh = await load<Emoji[]>("zh-hant/data.json")
const en = new Map(
  (await load<Emoji[]>("en/data.json")).map((e) => [e.hexcode, e])
)
const { groups } = await load<{
  groups: { key: string; message: string; order: number }[]
}>("zh-hant/messages.json")

const clean = (words: string[]) =>
  [...new Set(words.flatMap((w) => w.toLowerCase().split(/\s+/)))]
    .join(" ")
    .replace(/[|\n"\\]/g, "")
    .replace(/[–—]/g, "-")
const out = groups
  .filter((g) => g.key !== "component")
  .map((g) => {
    const rows = zh
      .filter((e) => e.group === g.order && e.version <= NEWEST)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((e) => {
        const name = e.label.replace(/[|\n"\\]/g, "").replace(/[–—]/g, "-")
        const other = en.get(e.hexcode)
        const english = clean([other?.label ?? ""])
        const words = clean([...(e.tags ?? []), ...(other?.tags ?? [])])
        return `${e.emoji}|${name}|${english}|${words}`
      })
    return `  {\n    label: ${JSON.stringify(g.message)},\n    emoji:\n      ${JSON.stringify(rows.join("\n"))},\n  },`
  })

await writeFile(
  "registry/winlab/blocks/emoji-picker/emoji-data.ts",
  `// Made by scripts/build-emoji.ts in NYCU-WinLab/ui; do not edit.
// From emojibase-data 18.0.0, MIT License, Copyright (c) 2017-2019 Miles Johnson.
// One emoji a line: the emoji, its name, its English name, other words.
export const emojiGroups = [
${out.join("\n")}
]
`
)
