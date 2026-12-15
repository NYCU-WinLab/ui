// Everything visual must come from the base tokens. This rejects the ways
// around them: sizes outside text-title / text-body, radii outside the
// concentric scale, arbitrary values, Tailwind palette colors, color
// literals, inline styles and raw font-size. Page code (outside the
// registry components) also may not draw layer-2 surfaces; see DESIGN.md.
import { readdir, readFile } from "node:fs/promises"
import { join } from "node:path"

const roots = ["app", "components", "registry", "hooks", "lib"]
const palette =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white"
const colorUtilities =
  "bg|text|border|ring|outline|fill|stroke|from|via|to|decoration|divide|placeholder|caret|accent|shadow"

const patterns = [
  {
    name: "size outside the scale",
    regex: /\btext-(?:xs|sm|base|lg|xl|[2-9]xl)\b/g,
  },
  // Arbitrary values such as rounded-[10px]; arbitrary variants such as
  // data-[state=open]: end in ":" or "/" and stay allowed.
  {
    name: "arbitrary value",
    regex: /\b[a-z][\w-]*-\[[^\]\s]+\](?![:/\]])/g,
  },
  // rounded-control / -menu / -surface / -full only.
  {
    name: "radius outside the scale",
    regex:
      /\brounded(?:-(?:t|r|b|l|s|e|tl|tr|br|bl|ss|se|es|ee))?(?:-(?:none|xs|sm|md|lg|xl|[2-4]xl))?\b(?!-)/g,
  },
  // Motion comes from duration-state / duration-overlay only.
  {
    name: "duration or easing outside the tokens",
    regex:
      /\b(?:duration-(?:\d+|\()|ease-(?:linear|in|out|in-out)\b|delay-\d+)/g,
  },
  {
    name: "palette color",
    regex: new RegExp(`\\b(?:${colorUtilities})-(?:${palette})\\b`, "g"),
  },
  // secondary, accent and card duplicated other colors, overlays are
  // frosted glass instead of popover, charts use the existing colors, and
  // there is no sidebar in the two-layer model.
  {
    name: "removed color token",
    regex: new RegExp(
      `\\b(?:${colorUtilities}|color|border-[trblxyse])-(?:secondary|accent|card|popover|sidebar|chart)(?![\\w])(?:-[\\w-]+)?`,
      "g"
    ),
  },
  {
    name: "color literal",
    regex: /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\(/g,
  },
  { name: "inline style", regex: /\bstyle=\{/g },
  { name: "CSS font-size", regex: /\bfont-size\s*:/g },
]

// rounded-surface is the radius of an overlay with p-4 around controls
// (DESIGN.md, Corners); anything inside one, or on a page, is a control,
// a menu or a pill.
const surfaces = ["dialog.tsx", "alert-dialog.tsx"]
const surfacePattern = {
  name: "rounded-surface outside an overlay (use rounded-control)",
  regex: /\brounded-surface\b/g,
}

// A small floating surface takes floatingClassName (lib/floating.ts), so
// menus, popovers, bars and toasts share one corner, border, shadow and
// padding. A name plate on a video tile (call.tsx) is frosted but no surface.
const frosted = [...surfaces, "floating.ts", "call.tsx"]
const floatingPattern = {
  name: "floating surface of its own (use floatingClassName)",
  regex: /\bbg-overlay\b/g,
}

// Layer 1 (the page) groups by spacing and dividers only.
const pagePatterns = [
  { name: "shadow on a page", regex: /\bshadow(?:-[\w/]+)?/g },
  {
    name: "frame on a page (use spacing or border-t / border-b)",
    regex: /(?<![-\w])border(?:-[xy])?(?![-\w])/g,
  },
]
const componentRoot = join("registry", "winlab")

async function* files(dir: string): AsyncGenerator<string> {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => [])
  for (const entry of entries) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* files(path)
    else if (/\.(tsx?|css)$/.test(entry.name)) yield path
  }
}

let failed = false
for (const root of roots) {
  for await (const path of files(root)) {
    // globals.css defines the tokens themselves.
    if (path === join("app", "globals.css")) continue
    const lines = (await readFile(path, "utf8")).split("\n")
    const isComponent = path.startsWith(componentRoot)
    const rules = [
      ...patterns,
      ...(isComponent ? [] : pagePatterns),
      ...(surfaces.some((name) => path.endsWith(`/${name}`))
        ? []
        : [surfacePattern]),
      ...(frosted.some((name) => path.endsWith(`/${name}`))
        ? []
        : [floatingPattern]),
    ]
    lines.forEach((line, index) => {
      for (const { name, regex } of rules) {
        for (const match of line.matchAll(regex)) {
          console.error(`${path}:${index + 1}: ${name}: ${match[0]}`)
          failed = true
        }
      }
    })
  }
}

// A form control fills its column on a phone (DESIGN.md, Two layers): a
// fixed width on one must start at a breakpoint (md:w-40), never bare.
const controls =
  /<(?:SelectTrigger|ComboboxTrigger|MemberCombobox|DatePicker|Input|Textarea)\b[^>]*?className="([^"]*)"/g
const bareWidth = /(?:^|\s)((?:max-)?w-(?!full\b)[\w./-]+)/
for (const root of roots) {
  for await (const path of files(root)) {
    if (!path.endsWith(".tsx")) continue
    const text = await readFile(path, "utf8")
    for (const match of text.matchAll(controls)) {
      const width = bareWidth.exec(match[1])
      if (!width) continue
      const line = text.slice(0, match.index).split("\n").length
      console.error(
        `${path}:${line}: fixed width on a form control (use md:${width[1]}): ${width[1]}`
      )
      failed = true
    }
  }
}

if (failed) process.exit(1)
console.log("everything uses the tokens")
