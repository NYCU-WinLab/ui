"use client"

import * as React from "react"

import { ImageViewer } from "@/registry/winlab/blocks/image-viewer/image-viewer"
import { Button } from "@/registry/winlab/ui/button"

/** A picture of one size, with a frame that shows whether it is whole. */
const picture = (width: number, height: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="silver"/><rect x="2%" y="2%" width="96%" height="96%" fill="none" stroke="black" stroke-width="4"/></svg>`
  )}`

const pictures = [
  { alt: "直長截圖", src: picture(1170, 5200) },
  { alt: "橫寬照片", src: picture(4000, 900) },
  { alt: "小圖示", src: picture(64, 64) },
]

export function Demo() {
  const [index, setIndex] = React.useState<number | null>(null)

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {pictures.map((p, i) => (
        <Button key={p.alt} variant="outline" onClick={() => setIndex(i)}>
          {p.alt}
        </Button>
      ))}
      <ImageViewer
        images={pictures.map((p) => ({ ...p, download: p.src }))}
        index={index}
        onIndexChange={setIndex}
      />
    </div>
  )
}
