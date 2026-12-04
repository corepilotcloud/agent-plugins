# CorePilot Terminal

The `corepilot-terminal` MCP server is CorePilot Terminal, the ERP for the aviation aftermarket: quotes, orders, shipping, invoices, purchasing, repair, inventory, accounting and the rosters behind them. Every call acts as the person who signed in, with their seat's permissions.

Before working in it, read the skill that fits the task:

- `corepilot`: how the tools work, for any read or write.
- `onboarding`: setting up a new business, importing its files, and moving it off another system.
- `document-layouts`: a form's own printed layout.

Writes made with `create`, `update` and `act` land as drafts or can be undone. `act_irreversibly` cannot be undone: confirm with the person before calling it.
