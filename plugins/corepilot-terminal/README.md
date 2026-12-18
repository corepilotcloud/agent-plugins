# CorePilot Terminal

Work in [CorePilot Terminal](https://corepilot.ai), the ERP for the aviation aftermarket, from an AI agent.

The plugin connects to CorePilot's MCP server at `https://terminal.corepilot.ai/mcp`. The first time you use it, you sign in to CorePilot and pick which account the agent works in. Every call runs as you, with your seat's permissions: the agent can do what you could do in CorePilot, and nothing more.

## Install

In Claude Code:

```
/plugin install corepilot-terminal --marketplace corepilotcloud/agent-plugins
```

For Codex, Cursor, Gemini CLI or any MCP client, see the [repository's README](../../README.md#install).

## What the tools can do

The server has nine tools. Each one says whether it only reads, changes records, or cannot be undone.

| Tool | What it does |
| --- | --- |
| `search`, `get`, `list`, `summarize`, `describe` | Read only. They find and read records, and describe what fields and verbs a kind of record has. |
| `create`, `update` | Create records and change their fields: quotes, orders, invoices, parts, inventory, companies, imports and the rest. |
| `act` | Run a verb that can be undone or changed later. This includes marking a quote or order sent, trashing and restoring records, publishing a form's printed layout (the account's owners and admins are emailed), pushing a quote to the business's own AvSight where it has one connected, testing or resending a webhook to the business's own endpoint, and, for a seat that administers the account, inviting a person by email and activating or deactivating seats and roles. |
| `act_irreversibly` | Run a verb that cannot be undone. This includes emailing quotes, orders, invoices, purchase orders, repair orders, RFQs, releases and statements to the business's customers and vendors; cancelling and voiding records, including recorded payments; deleting records and lines; revoking access tokens and shares; and making CorePilot the system of record at the end of a migration. The agent is told to confirm with you before calling it. |

What the tools never do:

- **Move money.** Customer and vendor payments are records of money that moved elsewhere. Nothing charges a card, pays a vendor or transfers funds.
- **Reach past your seat.** A refused call says why. A token cannot turn on a module, mint access tokens or turn on CorePilot's support access.

To keep an agent to reading, connect it to `https://terminal.corepilot.ai/mcp/readonly`, or approve read-only access when you sign in. It then sees only the five reading tools.

## Skills

| Skill | Teaches the agent |
| --- | --- |
| `corepilot` | How to find, read, draft, change and act on quotes, orders, invoices, parts, inventory and companies |
| `onboarding` | How to set up a new business, turn its spreadsheets and exports into imports in the right order, and move it off another system |
| `document-layouts` | How to write and publish a form's own printed layout |

## Links

- Documentation: https://terminal.corepilot.ai/llms.txt
- Privacy policy: https://corepilot.ai/privacy
- Terms: https://corepilot.ai/terms
- Support: https://corepilot.ai/contact or support@corepilotcloud.com
