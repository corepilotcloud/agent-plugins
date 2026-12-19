# AGENTS.md

This repository publishes CorePilot's plugins for AI agents: Claude Code and
Claude, Codex and ChatGPT, Cursor, and Gemini CLI. It is **public**: everything
committed here is read by customers and by every directory that lists us.

## What is generated, and where to change it

- **Skills are never edited here.** `plugins/<plugin>/skills/` and the root
  `skills/` (Gemini's copy) are written by `scripts/sync.mjs` from what each
  product serves at `/.well-known/agent-skills/index.json`, checked against
  the index's sha256 digest. Change a skill in the product
  (`corepilotcloud/corepilot`, `public/.well-known/agent-skills/`); the daily
  `Sync skills` workflow brings it here once it is deployed. Every page on
  the product a skill links to (a guide, an import reference) is copied into
  the skill's `references/` and linked there, because a plugin's skill must
  not send the agent to fetch instructions from a server (Anthropic's
  directory policy, 2.F); a link to anything else keeps only its words.
- **Versions are bumped by the sync**, in every manifest at once. Never bump
  one by hand.
- **Manifests are written by hand** and must agree: a plugin's `name`,
  `version` and `description` are the same in its `.claude-plugin`,
  `.codex-plugin` and `.cursor-plugin` manifests, the root
  `.claude-plugin/marketplace.json` entry and, for the Gemini plugin,
  `gemini-extension.json`. `scripts/check.mjs` holds them to it.

## Layout

| Path | Read by |
| --- | --- |
| `.claude-plugin/marketplace.json` | Claude Code (`/plugin marketplace add corepilotcloud/agent-plugins`) and Claude's directory |
| `.agents/plugins/marketplace.json` | Codex and ChatGPT |
| `.cursor-plugin/marketplace.json` | Cursor (`metadata.pluginRoot` is `plugins`) |
| `gemini-extension.json`, `GEMINI.md`, `skills/` | Gemini CLI, which installs only from the repository root |
| `plugins/<plugin>/` | One plugin: its manifests, `.mcp.json` (Claude, Codex), `mcp.json` (Cursor), `skills/`, `assets/` |
| `scripts/products.json` | Which product each plugin syncs from, and which one Gemini gets |

A new product is a `scripts/products.json` entry, a `plugins/<name>/` folder
with its three manifests and MCP files, and an entry in each marketplace.

## Checks

```bash
node scripts/check.mjs          # manifests parse and agree
node scripts/sync.mjs --check   # skills match production
npx -y @anthropic-ai/claude-code plugin validate .
npx -y @anthropic-ai/claude-code plugin validate plugins/corepilot-terminal
```

CI runs them on every pull request (`Checks`). `main` takes changes only
through a pull request Thomas approves, the daily sync's included: it opens
`sync/skills` when production's skills changed.

## Rules

- Nothing private: no tenant names, customer data, internal hosts, tokens or
  links into `corepilotcloud/corepilot`, which is private.
- The MCP URL is production's (`https://terminal.corepilot.ai/mcp`), the same
  in every manifest.
- Conventional commits; an agent's commits carry its tool's co-author trailer.
