---
name: corepilot
description: Drive CorePilot, the ERP for the aviation aftermarket, through its MCP server or its REST API. Use when asked to find, read, draft, change or act on quotes, sales orders, releases, invoices, purchase and repair orders, receipts, vouchers, payments, parts, inventory, companies and contacts in a CorePilot tenant, or to connect a client to one.
metadata:
  author: corepilot
  version: "1"
---

# Working in CorePilot

CorePilot keeps a dealer's counterparties, catalog and stock, and every record of selling, buying, repair, shipping and accounting; `describe` with no type lists them all. Every tool call and every API request runs under a bearer token minted inside one tenant, as one person's or one bot's seat, and the tenant's activity feed says who did what and through which client.

## Connecting

- **Claude Code**: `claude mcp add --transport http corepilot https://<host>/mcp`, then `/mcp` to sign in: the browser opens the consent page, the person picks the tenant and approves. A personal token works too: `--header "Authorization: Bearer cp_…"`, minted in the tenant's settings (Access tokens).
- **claude.ai and other connectors**: add `https://<host>/mcp` as a custom connector; the sign-in is the same consent page.
- **The Messages API MCP connector**: `url: https://<host>/mcp`, `authorization_token: cp_…` (a personal token).
- **Anything else**: the REST API under `/api/v1`, described at `/openapi.json` and, as one page, `/llms-full.txt`.

A `read` token, a `read`-only approval or the `/mcp/readonly` mount sees only the five reading tools. The server at `/mcp` is stateless (no session, no stream).

## The nine tools

| Tool | Use it to | Risk |
| --- | --- | --- |
| `search` | Turn a name, part number, CAGE code or identifier (`SO-1042`) into records with a `kind` and a `uuid` | read |
| `describe` | Learn a type's area and role, fields, filters, sort, expansions, create and update attributes, verbs, the calls that make one, its lifecycle and children; no `type` gives the roster | read |
| `list` | Narrow a type by its filters, `q`, `sort`, `updated_since`; page with `cursor` | read |
| `get` | One record by uuid or its handle (an identifier, a part number, a roster code), with its `actions` and an `etag` | read |
| `summarize` | Totals over a type's rows ("what was our win rate last quarter") by the measures `describe` lists under its `summary`, grouped by a dimension, over a `period`, beside the one before with `compare` | read |
| `create` | A new record, landing as a draft; needs an `idempotency_key` | write |
| `update` | Merge attributes into a record; `null` clears | write |
| `act` | A verb that keeps everything or can be undone: `open`, `close`, `trash`, `restore`, `lift` | write |
| `act_irreversibly` | A verb that cannot be undone: `cancel`, `delete` | destructive |

## How to work

1. **Handles first.** A record the user quotes by its natural key is addressed by it directly: an identifier (`SO-1042`, `INVL-28`, `TXN-7`), a part number (`335-004-114-0`, however it is spaced), a roster code (`OH`, `NET30`). For a name, `search` it and take the `uuid`; `kind: ["company"]` finds a customer or vendor among the orders named after it. Never guess a uuid.
2. **Read the type before the first write.** `describe` with the type says which attributes `create` and `update` accept, which references are `<name>_uuid`, and which verbs the type offers; a nested type (a sales order's lines and holds) takes `parent`.
3. **Drafts, then people.** A created sales order is a draft; opening, sending and allocating are a person's acts unless they asked you to `act`. Say what you created and what it allows next: its `actions` list each verb, and one with `allowed: false` says why in `reason`.
4. **Confirm before `act_irreversibly`.** Cancel is final and a deleted line is gone. Trash only hides a record, and `act` with `restore` brings it back.
5. **Read the refusal.** A refused call answers with the API's own problem: `unknown_field` names every field it did not know, with the one you probably meant, `validation_failed` lists every pointer such as `/lines/0/quantity`, `not_allowed` says why the state refuses the verb, `precondition_failed` means the record changed since your `get` (read it again). Fix and retry; never retry blindly.
6. **Keep answers small.** Answers are minified and leave out null fields; `list` defaults to 20 rows and stops early past about ten thousand tokens, returning the cursor. Pass `fields` to keep only what you need and `limit` when you need more.

## Guides

How records follow one another, step by step with the call for each: [selling](https://terminal.corepilot.ai/guides/selling.md) (quote → order → release → invoice → payment), [buying](https://terminal.corepilot.ai/guides/buying.md) (sourcing → RFQ → purchase order → receipt → voucher), [repair](https://terminal.corepilot.ai/guides/repair.md), [stock](https://terminal.corepilot.ai/guides/stock.md) and [money](https://terminal.corepilot.ai/guides/money.md). Who is out, and putting time on people's calendars (a vacation, an audit), is the [calendar](https://terminal.corepilot.ai/guides/calendar.md) guide. Read the one for the chain before a first write in it. Every refusal's `type` is a page at [`/problems`](https://terminal.corepilot.ai/problems). Writing a form's own printed layout is the [`document-layouts`](https://terminal.corepilot.ai/.well-known/agent-skills/document-layouts/SKILL.md) skill; setting up a new business, loading its data and moving it off another system is the [`onboarding`](https://terminal.corepilot.ai/.well-known/agent-skills/onboarding/SKILL.md) skill.

## Vocabulary

- **Customer** and **vendor** are roles of a **company**, and the company's uuid names them everywhere: a `customer` or `vendor` stub is a `company` stub, `filters: { customer: "<company uuid>" }` narrows sales orders to it, and `customer_uuid` / `vendor_uuid` in a body take the company's uuid. A company that plays no such role is refused; add the role through the company's `roles`.
- A **sales order** moves `draft → open → closed`, or is `cancelled`; a **hold** (`credit`, `export`, `manual`) is placed on it and lifted from it.
- **How a record ended is its `status`** (`closed`, `cancelled`, a quote's `won`/`lost`). Lists hide ended records until `status` names them (`filters: { status: ["cancelled"] }`) or an identifier does. **Whether it shows** is separate: a trashed record needs `include_trashed`, an inactive one `include_inactive`, and each carries `trashed_at` / `inactive_at`.
- A **part** is addressed by its part number and an **inventory line** by its identifier (`INVL-28`); each carries a **condition** code (`SV`, `OH`, `NE`, …). A line typed with a `part_number_raw` stays as typed until you link it: find the part with `filters: { part_number: [...] }` and `update` the line's `part_uuid`.
- Money is in minor units of the record's `currency_code` (`total_cents`).
