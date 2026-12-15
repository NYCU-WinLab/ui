import { NameLine } from "@/registry/winlab/blocks/name-line/name-line"

export function Demo() {
  return (
    <div className="flex w-full max-w-80 flex-col gap-4 font-medium">
      <NameLine name="網管" />
      <NameLine name="小碩" original="碩一學生" />
      <NameLine name="Scout" owner="助理" />
      <NameLine name="機房小幫手" original="Scout" owner="助理" />
    </div>
  )
}
