// The long message of fixtures/long-message.json, as the web chat draws it
// (the markdown docs page at a phone's width, in WebKit) and as the iPhone's
// WinLabUI catalogue draws it, side by side in one picture, so a drift in
// padding, line spacing or paragraph spacing shows in CI's screenshots.
// Run after `bun run build` and scripts/catalog.sh:
//   bun scripts/long-message.ts <ios.png> <out.png> [light|dark]
import { readFile } from "node:fs/promises"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { join } from "node:path"

import { webkit } from "playwright"

const [ios, out, scheme = "light"] = process.argv.slice(2)
if (!ios || !out) throw new Error("usage: long-message.ts <ios.png> <out.png>")
const root = join(import.meta.dirname, "..", "out")

const server = createServer(async (request, response) => {
  const path = new URL(request.url ?? "/", "http://x").pathname
  const name = path === "/" ? "index" : path.slice(1)
  for (const candidate of [name, `${name}.html`, join(name, "index.html")]) {
    try {
      response.end(await readFile(join(root, candidate)))
      return
    } catch {}
  }
  response.statusCode = 404
  response.end()
})
await new Promise<void>((done) => server.listen(0, "127.0.0.1", done))
const port = (server.address() as AddressInfo).port

const browser = await webkit.launch()
// The iPhone 17 Pro's width and scale, so both sides are drawn at one size.
const page = await browser.newPage({
  viewport: { width: 402, height: 874 },
  deviceScaleFactor: 3,
  colorScheme: scheme === "dark" ? "dark" : "light",
})
await page.goto(`http://127.0.0.1:${port}/markdown`)
const web = await page
  .locator('[data-fixture="long-message"]')
  .screenshot({ type: "png" })

const side = (title: string, png: Buffer) =>
  `<figure><figcaption>${title}</figcaption><img src="data:image/png;base64,${png.toString("base64")}"></figure>`
await page.setViewportSize({ width: 820, height: 900 })
await page.setContent(`<style>
  body { margin: 0; padding: 16px; display: flex; gap: 16px; align-items: flex-start; background: #888; font: 16px system-ui }
  figure { margin: 0; width: 402px } img { width: 402px } figcaption { margin-bottom: 8px; color: #666 }
</style>${side("web chat", web)}${side("iPhone (WinLabUI)", await readFile(ios))}`)
await page.screenshot({ path: out, fullPage: true })
await browser.close()
server.close()
console.log(`wrote ${out}`)
