// Nothing in a chat list may scroll sideways (DESIGN.md, Chat): load the
// built docs pages that show messages at a phone's width, in Chromium and
// WebKit, and fail when a message list is wider than its pane. The demos
// hold a long link, long identifiers and a client badge on purpose.
// Run after `bun run build`; it serves out/ itself.
import { readFile } from "node:fs/promises"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { join } from "node:path"

import { chromium, webkit } from "playwright"

const pages = ["message-list", "chat-layout"]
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

let failed = false
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch()
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: engine === chromium,
  })
  for (const slug of pages) {
    await page.goto(`http://127.0.0.1:${port}/${slug}`)
    await page.waitForSelector('[data-slot="message-list"]')
    const lists = await page.$$eval('[data-slot="message-list"]', (all) =>
      all.map((list) => ({
        scroll: list.scrollWidth,
        client: list.clientWidth,
      }))
    )
    for (const { scroll, client } of lists) {
      if (scroll > client) {
        console.error(
          `${engine.name()} /${slug}: message list scrolls sideways (${scroll} > ${client})`
        )
        failed = true
      }
    }
  }
  await browser.close()
}
server.close()
if (failed) process.exit(1)
console.log("no message list scrolls sideways at 390px")
