"use client"

import * as React from "react"
import { DownloadIcon } from "lucide-react"

import { ImageViewer } from "@/registry/winlab/blocks/image-viewer/image-viewer"
import { Button } from "@/registry/winlab/ui/button"

/** A picture of one size, with a frame that shows whether it is whole. */
const picture = (width: number, height: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="silver"/><rect x="2%" y="2%" width="96%" height="96%" fill="none" stroke="black" stroke-width="4"/></svg>`
  )}`

const pictures = [
  { name: "直長截圖.png", src: picture(1170, 5200) },
  { name: "橫寬照片.jpg", src: picture(4000, 900) },
  { name: "小圖示.png", src: picture(64, 64) },
]

export function Demo() {
  const [shown, setShown] = React.useState(pictures[0])
  const [open, setOpen] = React.useState(false)

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {pictures.map((p) => (
        <Button
          key={p.name}
          variant="outline"
          onClick={() => {
            setShown(p)
            setOpen(true)
          }}
        >
          {p.name}
        </Button>
      ))}
      <ImageViewer
        open={open}
        onOpenChange={setOpen}
        src={shown.src}
        alt={shown.name}
        actions={
          <Button
            variant="outline"
            render={<a href={shown.src} download={shown.name} />}
          >
            <DownloadIcon />
            下載原圖
          </Button>
        }
      />
    </div>
  )
}
