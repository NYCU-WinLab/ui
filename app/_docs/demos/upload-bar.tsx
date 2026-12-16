"use client"

import { UploadBar } from "@/registry/winlab/blocks/upload-bar/upload-bar"

export function Demo() {
  return (
    <div className="flex w-full flex-col gap-12">
      <UploadBar
        name="訓練模型.tar"
        at={1}
        count={2}
        progress={0.62}
        onCancel={() => {}}
      />
      <UploadBar
        name="校園照片.zip"
        at={2}
        count={2}
        progress={0.8}
        error="連不上"
        onRetry={() => {}}
        onCancel={() => {}}
      />
    </div>
  )
}
