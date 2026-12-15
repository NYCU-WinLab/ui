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
  // An avatar spans the name line and the first line under it: its top at
  // the name's em-box top, its bottom at that line's em-box bottom.
  await page.goto(`http://127.0.0.1:${port}/message-list`)
  const off = await page.evaluate(() =>
    [...document.querySelectorAll('[data-slot="message"]')].flatMap((m) => {
      const avatar = m.querySelector('[data-slot="avatar"]')
      const header = m.querySelector("header")
      const next = header?.nextElementSibling
      if (!avatar || !header || !next) return []
      const box = (el: Element) => {
        const r = el.getBoundingClientRect()
        const s = getComputedStyle(el)
        return { r, lh: parseFloat(s.lineHeight), fs: parseFloat(s.fontSize) }
      }
      const a = avatar.getBoundingClientRect()
      const h = box(header)
      const t = box(next)
      return [
        Math.max(
          Math.abs(a.top - (h.r.top + (h.lh - h.fs) / 2)),
          Math.abs(a.bottom - (t.r.top + (t.lh + t.fs) / 2))
        ),
      ]
    })
  )
  const clipped = await page.evaluate(
    () =>
      [...document.querySelectorAll('[data-slot="message"]')].filter(
        (m) => m.scrollHeight > m.clientHeight + 1
      ).length
  )
  if (clipped) {
    console.error(
      `${engine.name()} /message-list: ${clipped} messages are cut off`
    )
    failed = true
  }
  if (!off.length || Math.max(...off) > 1.5) {
    console.error(
      `${engine.name()} /message-list: avatars are off the two lines by ${JSON.stringify(off)}px`
    )
    failed = true
  }

  // The bar of a pointed-at message is whole: at rest, and with the message
  // right under the pane's head. The middle of each edge must be the bar
  // itself, not something that clips or covers it.
  for (const width of [1280, 390]) {
    const desk = await browser.newPage({ viewport: { width, height: 844 } })
    await desk.goto(`http://127.0.0.1:${port}/message-list`)
    await desk.waitForSelector('[data-slot="message-actions"]')
    // Late fonts move the messages away from the pointer.
    await desk.evaluate(() => document.fonts.ready.then(() => {}))
    const rows = desk.locator(
      '[data-slot="message"]:has([data-slot="message-actions"])'
    )
    const cut: string[] = []
    for (let i = 0; i < (await rows.count()); i++)
      for (const place of ["rest", "top"]) {
        const row = rows.nth(i)
        const isWhole = (el: Element) => {
          const bar = el.querySelector('[data-slot="message-actions"]')!
          // WebKit paints a clip that elementFromPoint does not report.
          for (
            let up = bar.parentElement!;
            up.dataset.slot !== "message-list";
            up = up.parentElement!
          )
            if (getComputedStyle(up).overflow !== "visible") return false
          const b = bar.getBoundingClientRect()
          const x = b.left + b.width / 2
          const y = b.top + b.height / 2
          return [
            [x, b.top + 2],
            [x, b.bottom - 2],
            [b.left + 2, y],
            [b.right - 2, y],
          ].every(([px, py]) => bar.contains(document.elementFromPoint(px, py)))
        }
        // Scroll and point again if it is not whole at once: the page may
        // still settle (the list opens at its new messages). A bar that is cut stays cut.
        let whole = false
        for (let turn = 0; turn < 10 && !whole; turn++) {
          await row.evaluate((el, top) => {
            const list = el.closest<HTMLElement>('[data-slot="message-list"]')!
            list.scrollIntoView({ block: "center" })
            const gap =
              el.getBoundingClientRect().top - list.getBoundingClientRect().top
            list.scrollTop += top ? gap : gap - list.clientHeight / 2
          }, place === "top")
          await desk.mouse.move(0, 0)
          const box = (await row.boundingBox())!
          await desk.mouse.move(box.x + 80, box.y + box.height / 2)
          await desk.waitForTimeout(50 * turn)
          whole = await row.evaluate(isWhole)
        }
        if (!whole) cut.push(`${i} ${place}`)
      }
    // The menu of the bar never repeats what the bar shows.
    for (let i = 0; i < (await rows.count()); i++) {
      const bar = rows.nth(i).locator('[data-slot="message-actions"]')
      const shown = await bar
        .getByRole("button")
        .evaluateAll((all) => all.map((b) => b.getAttribute("aria-label")))
      if (!shown.includes("更多動作")) continue
      await rows.nth(i).hover()
      await bar.getByRole("button", { name: "更多動作" }).click()
      await desk.getByRole("menuitem").first().waitFor()
      const items = await desk.getByRole("menuitem").allInnerTexts()
      await desk.keyboard.press("Escape")
      await desk.getByRole("menu").waitFor({ state: "detached" })
      const twice = items.filter((item) => shown.includes(item.trim()))
      if (twice.length || !items.length) {
        console.error(
          `${engine.name()} /message-list at ${width}px: message ${i} offers ${twice.join(", ") || "an empty menu"} in the bar and the menu`
        )
        failed = true
      }
    }
    if (cut.length || !(await rows.count())) {
      console.error(
        `${engine.name()} /message-list at ${width}px: the actions of messages are cut off (${cut.join(", ")})`
      )
      failed = true
    }
    await desk.close()
  }

  // A row's action in the member list can be tapped: 40px each way, and a
  // touch presses it.
  await page.goto(`http://127.0.0.1:${port}/member-list`)
  const rename = page.getByRole("button", { name: "改名字" }).first()
  const target = await rename.boundingBox()
  await rename.tap()
  const pressed = await page
    .getByText("這是示範")
    .first()
    .waitFor({ timeout: 5000 })
    .then(() => true)
    .catch(() => false)
  if (!target || target.width < 40 || target.height < 40 || !pressed) {
    console.error(
      `${engine.name()} /member-list: the rename button is no 40px touch target (${JSON.stringify({ target, pressed })})`
    )
    failed = true
  }

  // A native time field stays inside its column (iOS Safari sizes temporal
  // inputs itself unless appearance is none; see input.tsx).
  await page.goto(`http://127.0.0.1:${port}/input`)
  const date = page.locator('input[type="time"]')
  await date.waitFor()
  // In the middle of the field: block puts it at the top in Safari.
  const middle = await date.evaluate((input) => {
    const style = getComputedStyle(input)
    return style.display === "flex" && style.alignItems === "center"
  })
  if (!middle) {
    console.error(
      `${engine.name()} /input: the time is not centered in its field`
    )
    failed = true
  }
  const fit = await date.evaluate((input) => {
    const field = input.parentElement!.getBoundingClientRect()
    const box = input.getBoundingClientRect()
    return {
      appearance: getComputedStyle(input).appearance,
      inside: box.right <= field.right + 0.5,
    }
  })
  if (fit.appearance !== "none" || !fit.inside) {
    console.error(
      `${engine.name()} /input: the time field is not held to its column (${JSON.stringify(fit)})`
    )
    failed = true
  }
  // A date in a form is the registry's picker: as tall as an input, and open
  // it is inside the screen with the focus on a day.
  await page.goto(`http://127.0.0.1:${port}/form-dialog`)
  await page.getByRole("button", { name: "新增支出" }).first().click()
  const picker = page.getByRole("dialog").getByLabel("日期")
  const tall = await picker.evaluate(
    (button: HTMLElement) => button.offsetHeight
  )
  await picker.focus()
  await page.keyboard.press("Enter")
  const onDay = await page
    .waitForFunction(() => document.activeElement?.hasAttribute("data-day"), {
      timeout: 2000,
    })
    .then(
      () => true,
      () => false
    )
  // Measured once it has finished growing in.
  await page.evaluate(() =>
    Promise.allSettled(document.getAnimations().map((a) => a.finished))
  )
  const month = await page
    .locator('[data-slot="popover-content"]')
    .boundingBox()
  const size = page.viewportSize()!
  if (
    tall !== 40 ||
    !onDay ||
    !month ||
    month.x < 0 ||
    month.y < 0 ||
    month.x + month.width > size.width ||
    month.y + month.height > size.height
  ) {
    console.error(
      `${engine.name()} /form-dialog: the date picker is off (${JSON.stringify({ tall, onDay, month })})`
    )
    failed = true
  }
  // A box in a box (DESIGN.md, Radius): the same gap above, below and beside
  // it, and the outer corner minus that gap as its own.
  const desktop = await browser.newPage({
    viewport: { width: 1280, height: 844 },
  })
  for (const [path, outer, inner] of [
    [
      "attachment",
      '[data-slot="attachment"]',
      '[data-slot="attachment-media"], [data-slot="attachment-action"]',
    ],
    ["composer", '[data-slot="composer"] .rounded-menu', "button"],
    ["message-list", '[data-slot="message-actions"]', "button"],
  ]) {
    await desktop.goto(`http://127.0.0.1:${port}/${path}`)
    await desktop.waitForSelector(outer, { state: "attached" })
    const { count, off } = await desktop.evaluate(
      ([outer, inner]) => {
        const off: string[] = []
        let count = 0
        for (const frame of document.querySelectorAll<HTMLElement>(outer)) {
          const boxes = [...frame.querySelectorAll<HTMLElement>(inner)].filter(
            (box) => box.offsetWidth
          )
          if (!boxes.length) continue
          const o = frame.getBoundingClientRect()
          const corner = parseFloat(getComputedStyle(frame).borderRadius)
          for (const box of new Set([boxes[0], boxes.at(-1)!])) {
            count++
            const b = box.getBoundingClientRect()
            const side = Math.min(b.left - o.left, o.right - b.right)
            const gaps = [b.top - o.top, o.bottom - b.bottom, side]
            const own = parseFloat(getComputedStyle(box).borderRadius)
            if (
              Math.max(...gaps) - Math.min(...gaps) > 1 ||
              // The outline is 1px of the gap.
              Math.abs(corner - side - own) > 1.5
            )
              off.push(`${gaps.map(Math.round)} corner ${corner}/${own}`)
          }
        }
        return { count, off }
      },
      [outer, inner]
    )
    if (!count || off.length) {
      console.error(
        `${engine.name()} /${path}: a box is not concentric with its frame (${off.join("; ") || "none found"})`
      )
      failed = true
    }
  }
  // A picture is whole between the two rows of the viewer, at most its own
  // size, and the buttons stay on the screen.
  for (const [width, height] of [
    [1280, 800],
    [390, 844],
    [844, 390],
  ]) {
    await desktop.setViewportSize({ width, height })
    await desktop.goto(`http://127.0.0.1:${port}/image-viewer`)
    for (const name of ["直長截圖.png", "橫寬照片.jpg", "小圖示.png"]) {
      await desktop.getByRole("button", { name }).click()
      const viewer = desktop.locator('[data-slot="image-viewer"]')
      await viewer.locator("img").waitFor()
      const wrong = await viewer.evaluate((root) => {
        const img = root.querySelector("img")!
        const box = (el: Element) => el.getBoundingClientRect()
        const i = box(img)
        const stage = box(
          root.querySelector('[data-slot="image-viewer-stage"]')!
        )
        const ratio = img.naturalWidth / img.naturalHeight
        return [
          (i.top < stage.top - 1 || i.bottom > stage.bottom + 1) && "too tall",
          (i.left < stage.left - 1 || i.right > stage.right + 1) && "too wide",
          i.width > img.naturalWidth + 1 && "enlarged",
          Math.abs(i.width - i.height * ratio) > 2 && "squeezed",
          [...root.querySelectorAll("header button, footer a")].some((b) => {
            const r = box(b)
            return r.top < 0 || r.bottom > innerHeight || r.right > innerWidth
          }) && "a button is off the screen",
        ].filter(Boolean)
      })
      if (wrong.length) {
        console.error(
          `${engine.name()} /image-viewer at ${width}x${height}, ${name}: ${wrong.join(", ")}`
        )
        failed = true
      }
      await desktop.keyboard.press("Escape")
      await viewer.waitFor({ state: "detached" })
    }
  }
  await desktop.close()
  // One frame per surface (DESIGN.md, Radius): inside a dialog, no control
  // draws a full border of its own around the search input or results.
  await page.goto(`http://127.0.0.1:${port}/command-dialog`)
  await page.getByRole("button", { name: "搜尋" }).first().click()
  await page.locator('[role="dialog"] [cmdk-input]').waitFor()
  await page.keyboard.type("請")
  const framed = await page.$$eval('[role="dialog"] *', (all) =>
    all
      .filter((element) => {
        const style = getComputedStyle(element)
        return ["Top", "Right", "Bottom", "Left"].every(
          (side) =>
            parseFloat(
              style.getPropertyValue(`border-${side.toLowerCase()}-width`)
            ) > 0 &&
            style.getPropertyValue(`border-${side.toLowerCase()}-style`) !==
              "none"
        )
      })
      .map((element) => element.getAttribute("data-slot") ?? element.tagName)
  )
  if (framed.length > 0) {
    console.error(
      `${engine.name()} /command-dialog: a second frame inside the dialog (${framed.join(", ")})`
    )
    failed = true
  }
  await browser.close()
}
server.close()
if (failed) process.exit(1)
console.log(
  "at 390px no message list scrolls sideways, no message is cut off, avatars span two lines, a member row's action is a 40px touch target, date fields fit and the search dialog has one frame"
)
