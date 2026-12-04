#!/usr/bin/env node
// Every JSON file parses, and each plugin's manifests agree on its name,
// version, description and MCP URL wherever they state them.

import { execFileSync } from "node:child_process"
import { readFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const problems = []

const files = execFileSync("git", ["ls-files", "*.json"], { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean)
const json = {}
for (const file of files) {
  try {
    json[file] = JSON.parse(await readFile(join(root, file), "utf8"))
  } catch (error) {
    problems.push(`${file}: ${error.message}`)
  }
}

const products = json["scripts/products.json"] ?? []
const marketplace = json[".claude-plugin/marketplace.json"]

for (const { plugin, origin, gemini } of products) {
  const dir = `plugins/${plugin}`
  const manifests = {
    [`${dir}/.claude-plugin/plugin.json`]: json[`${dir}/.claude-plugin/plugin.json`],
    [`${dir}/.codex-plugin/plugin.json`]: json[`${dir}/.codex-plugin/plugin.json`],
    [`${dir}/.cursor-plugin/plugin.json`]: json[`${dir}/.cursor-plugin/plugin.json`],
    [`.claude-plugin/marketplace.json → ${plugin}`]: marketplace?.plugins?.find((entry) => entry.name === plugin)
  }
  if (gemini) manifests["gemini-extension.json"] = json["gemini-extension.json"]

  const reference = manifests[`${dir}/.claude-plugin/plugin.json`]
  for (const [name, manifest] of Object.entries(manifests)) {
    if (!manifest) {
      problems.push(`${name}: missing`)
      continue
    }
    for (const key of ["name", "version", "description"]) {
      if (manifest[key] !== reference?.[key]) problems.push(`${name}: ${key} is ${JSON.stringify(manifest[key])}, not ${JSON.stringify(reference?.[key])}`)
    }
  }

  const mcpUrl = new URL("/mcp", origin).toString()
  const urls = [
    ...Object.values(json[`${dir}/.mcp.json`]?.mcpServers ?? {}).map((server) => [`${dir}/.mcp.json`, server.url]),
    ...Object.values(json[`${dir}/mcp.json`]?.mcpServers ?? {}).map((server) => [`${dir}/mcp.json`, server.url]),
    ...(gemini ? Object.values(json["gemini-extension.json"]?.mcpServers ?? {}).map((server) => ["gemini-extension.json", server.httpUrl]) : [])
  ]
  if (urls.length === 0) problems.push(`${dir}: no MCP server`)
  for (const [file, url] of urls) if (url !== mcpUrl) problems.push(`${file}: MCP URL is ${url}, not ${mcpUrl}`)
}

if (problems.length) {
  console.error(problems.join("\n"))
  process.exit(1)
}
console.log(`${files.length} JSON files parse; ${products.length} plugin(s) agree.`)
