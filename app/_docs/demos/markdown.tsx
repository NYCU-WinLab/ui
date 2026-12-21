import longMessage from "@/fixtures/long-message.json"
import { Markdown } from "@/registry/winlab/blocks/markdown/markdown"

const source = `## 本週進度

模擬器分成 **simulation mode** 與 *emulation mode*，最高約 \`250Mbps\`。

1. 鏈路預算：等 TASA 提供
2. QoS 注入點：放在封裝前
3. 待確認清單：https://gitlab.winlab.tw/winlab

> 衛星端也能做 QoS，下次介紹做法。

| 項目 | 負責 | 期限 |
| --- | --- | --- |
| 需求分析 | 詠翔 | 11/30 |
| S-NOS API | TASA | 11/13 |

![架構圖](https://ui.winlab.tw/icon.png)`

// A chat message: what an agent writes, then what a person types in a hurry.
const message = `部署完成，請看 \`/changelog\`。
改了 2 個地方：
- \`lib/chat.ts\` 的 **send** 流程
- 新增一則更新說明

\`\`\`json
{"channel": "general", "notify": "none"}
\`\`\`
2*3*4 = 24，__init__ 照打，約 ~5 分
按 <Enter> 送出
# 不是標題`

export function Demo() {
  return (
    <div className="flex flex-col gap-8">
      <Markdown>{source}</Markdown>
      <Markdown message className="max-w-prose leading-read">
        {message}
      </Markdown>
      {/* The long message the iPhone's WinLabUI catalogue draws too (swift workflow, long-message.png). */}
      <div data-fixture="long-message">
        <Markdown message className="max-w-prose leading-read">
          {longMessage.text}
        </Markdown>
      </div>
    </div>
  )
}
