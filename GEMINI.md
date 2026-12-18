# CorePilot Terminal

The `corepilot-terminal` MCP server is CorePilot Terminal, the ERP for the aviation aftermarket: quotes, orders, shipping, invoices, purchasing, repair, inventory, accounting and the rosters behind them. Every call acts as the person who signed in, with their seat's permissions.

Before working in it, read the skill that fits the task:

- `corepilot`: how the tools work, for any read or write.
- `onboarding`: setting up a new business, importing its files, and moving it off another system.
- `document-layouts`: a form's own printed layout.

`create`, `update` and `act` change records inside CorePilot Terminal. `act` can also push a quote to the business's own AvSight where it has one connected, test a webhook against the business's own endpoint, and, for a seat that administers the account, invite a person by email. `act_irreversibly` cancels, voids, deletes and emails customers and vendors, none of which can be undone: confirm with the person before calling it.
