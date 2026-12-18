# CorePilot agent plugins

Plugins that let AI agents work in [CorePilot](https://corepilot.ai), the ERP for the aviation aftermarket. Each plugin connects an agent to a CorePilot product's MCP server and gives it skills: how the product works and how to do a job in it well.

## The CorePilot Terminal plugin

Connects to `https://terminal.corepilot.ai/mcp`. The first time you use it, you sign in to CorePilot and pick which account the agent works in. It acts as you, with your seat's permissions.

Its tools read, create and change records, and can also email documents to your customers and vendors, invite people to your account, and cancel, void or delete records. The tools that cannot be undone are kept in one tool marked destructive, and nothing moves money. [What the tools can do](plugins/corepilot-terminal/README.md#what-the-tools-can-do) lists each one.

| Skill | Teaches the agent |
| --- | --- |
| `corepilot` | How to find, read, draft, change and act on quotes, orders, invoices, parts, inventory and companies |
| `onboarding` | How to set up a new business, turn its spreadsheets and exports into imports in the right order, and move it off another system |
| `document-layouts` | How to write and publish a form's own printed layout |

## Install

| Agent | How |
| --- | --- |
| Claude Code | `/plugin marketplace add corepilotcloud/agent-plugins`, then `/plugin install corepilot-terminal@corepilot` |
| Codex | `codex plugin marketplace add corepilotcloud/agent-plugins`, then install CorePilot Terminal from the plugin directory |
| Cursor | Add `corepilotcloud/agent-plugins` as a plugin marketplace, then install CorePilot Terminal |
| Gemini CLI | `gemini extensions install https://github.com/corepilotcloud/agent-plugins` |
| Any MCP client | Add `https://terminal.corepilot.ai/mcp` as a remote MCP server; the skills are at [`/.well-known/agent-skills/index.json`](https://terminal.corepilot.ai/.well-known/agent-skills/index.json) |

## How this repository is made

Nothing here is edited by hand. The skills are copied from what each product publishes at `/.well-known/agent-skills/index.json`, each checked against the index's sha256 digest, by `scripts/sync.mjs`, which also copies in every guide and reference page a skill links to, so a skill never sends the agent to the web for its instructions. A daily workflow runs it and commits any change, bumping the plugin's version in every manifest. To change a skill, change it in the product.

Questions: support@corepilotcloud.com.
