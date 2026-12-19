#!/usr/bin/env node
// Regenerates every skill in this repository from what a product's server
// publishes at /.well-known/agent-skills/index.json, refusing any file whose
// sha256 differs from the index's digest, and bumps the plugin's patch
// version in every manifest when a skill changed.
//
//   node scripts/sync.mjs            write the changes
//   node scripts/sync.mjs --check    exit 1 if anything would change

import { createHash } from "node:crypto"
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises"
import { dirname, join, posix } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const check = process.argv.includes("--check")
const products = JSON.parse(await readFile(join(root, "scripts/products.json"), "utf8"))

let drift = false

for (const product of products) {
  const pluginDir = join(root, "plugins", product.plugin)
  const skills = await fetchSkills(product.origin)
  const targets = [join(pluginDir, "skills"), ...(product.gemini ? [join(root, "skills")] : [])]

  let changed = false
  for (const dir of targets) changed = (await writeSkills(dir, skills)) || changed

  if (changed) {
    drift = true
    if (!check) await bumpVersion(product)
  }
}

if (check && drift) {
  console.error("Skills differ from what production publishes: run node scripts/sync.mjs")
  process.exit(1)
}

async function fetchSkills(origin) {
  const index = await getJson(new URL("/.well-known/agent-skills/index.json", origin))
  const names = new Set(index.skills.map((skill) => skill.name))

  return Promise.all(index.skills.map(async (skill) => {
    if (skill.type !== "skill-md") throw new Error(`${skill.name}: unsupported type ${skill.type}`)

    const body = await getText(new URL(skill.url, origin))
    const digest = `sha256:${createHash("sha256").update(body).digest("hex")}`
    if (digest !== skill.digest) throw new Error(`${skill.name}: digest ${digest} does not match the index's ${skill.digest}`)

    return { name: skill.name, files: await bundle(body, origin, names) }
  }))
}

// A plugin's skill never sends the agent to fetch instructions from a server
// (Anthropic's directory policy, 2.F), so every page a skill links to on the
// server that published it travels inside the skill, under references/, and
// so does every page those link to. A link to another skill points at its
// folder beside this one. Any other link (a page that isn't markdown, another
// site) keeps its words and loses its target.
async function bundle(body, origin, names) {
  const files = { "SKILL.md": null }
  const pages = new Map()
  const queue = []

  const rewrite = (markdown, from) => markdown.replace(/(!?)\[([^\]]*)\]\(([^)\s]+)\)/g, (link, image, label, target) => {
    if (image || target.startsWith("#")) return link

    const [path, fragment] = target.split("#")
    const skill = path.match(/^\/\.well-known\/agent-skills\/([^/]+)\/SKILL\.md$/)?.[1]
    const local = skill && names.has(skill) ? `../${skill}/SKILL.md` : bundled(path)
    if (!local) return label

    if (!skill && !pages.has(path)) {
      pages.set(path, local)
      queue.push(path)
    }
    return `[${label}](${posix.relative(posix.dirname(from), local) || local}${fragment ? `#${fragment}` : ""})`
  })

  files["SKILL.md"] = rewrite(body, "SKILL.md")
  while (queue.length) {
    const path = queue.shift()
    files[pages.get(path)] = rewrite(await getText(new URL(path, origin)), pages.get(path))
  }
  return files
}

// Where a server page lives inside the skill, or null when it isn't one to carry.
function bundled(path) {
  if (!path.startsWith("/") || path === "/llms-full.txt") return null
  if (path === "/problems") return "references/problems.md"
  return path.endsWith(".md") ? `references${path}` : null
}

async function writeSkills(dir, skills) {
  let changed = false
  const wanted = new Set(skills.map((skill) => skill.name))

  for (const entry of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    if (entry.isDirectory() && !wanted.has(entry.name)) {
      changed = true
      if (!check) await rm(join(dir, entry.name), { recursive: true })
    }
  }

  for (const skill of skills) {
    const skillDir = join(dir, skill.name)
    const present = await readdir(skillDir, { recursive: true, withFileTypes: true }).catch(() => [])

    for (const entry of present) {
      const file = posix.join(posix.relative(skillDir, entry.parentPath).split("\\").join("/"), entry.name)
      if (entry.isFile() && !(file in skill.files)) {
        changed = true
        if (!check) await rm(join(skillDir, file))
      }
    }

    for (const [file, body] of Object.entries(skill.files)) {
      const path = join(skillDir, file)
      const current = await readFile(path, "utf8").catch(() => null)
      if (current === body) continue

      changed = true
      if (!check) {
        await mkdir(dirname(path), { recursive: true })
        await writeFile(path, body)
      }
    }
  }

  return changed
}

async function bumpVersion(product) {
  const files = [
    `plugins/${product.plugin}/.claude-plugin/plugin.json`,
    `plugins/${product.plugin}/.codex-plugin/plugin.json`,
    `plugins/${product.plugin}/.cursor-plugin/plugin.json`,
    ...(product.gemini ? ["gemini-extension.json"] : [])
  ]
  const current = JSON.parse(await readFile(join(root, files[0]), "utf8")).version
  const [major, minor, patch] = current.split(".").map(Number)
  const next = `${major}.${minor}.${patch + 1}`

  for (const file of files) {
    const path = join(root, file)
    const json = JSON.parse(await readFile(path, "utf8"))
    json.version = next
    await writeFile(path, `${JSON.stringify(json, null, 2)}\n`)
  }

  const marketplace = join(root, ".claude-plugin/marketplace.json")
  const catalog = JSON.parse(await readFile(marketplace, "utf8"))
  for (const entry of catalog.plugins) if (entry.name === product.plugin) entry.version = next
  await writeFile(marketplace, `${JSON.stringify(catalog, null, 2)}\n`)

  console.log(`${product.plugin}: ${current} → ${next}`)
}

async function getJson(url) {
  return JSON.parse(await getText(url))
}

async function getText(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`)
  return response.text()
}
