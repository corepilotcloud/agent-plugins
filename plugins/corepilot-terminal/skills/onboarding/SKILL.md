---
name: onboarding
description: Onboard a business onto CorePilot, the ERP for the aviation aftermarket, through its MCP server or REST API — set up the account, turn the business's own spreadsheets and exports into imports in the right order, fix what each import refuses, and, when it is leaving another system, bring its history over and cut over. Use when asked to set up a new CorePilot tenant, load or clean a customer's parts, inventory, companies or contacts, migrate from another ERP, or finish the Get started steps.
metadata:
  author: corepilot
  version: "1"
---

# Onboarding a business

This skill is the order and the judgment; the [`corepilot`](https://terminal.corepilot.ai/.well-known/agent-skills/corepilot/SKILL.md) skill is how the tools work, and [import formats](https://terminal.corepilot.ai/llms/import_formats.md) is every column of every import. Read both before the first write.

You act as the person who connected you, with their seat's grants. Setting up the account asks for `settings:manage` (an owner or an admin); imports ask for `data:import` and the write grant of what they bring in (`catalog:write` for parts, companies and contacts, `inventory:write` for inventory); bringing history over asks for `data:migrate`. A refusal names the grant missing: tell the person who in their business can give it.

## Where the business stands

`get` type `onboarding` says what is left and the next step; `list` type `onboarding_step` gives all eight, each `done`, `skipped` or `to_do`. Every step but the payment term is done by doing it, never by confirming it.

| Step | Done when | How |
| --- | --- | --- |
| `letterhead` | The default organization has a street address, and a phone or an email address | `create` its `billing_address` and `update` the `organization`'s `phone` or `email_address`; `act` `upload_logo` for its logo |
| `companies` | At least one customer and one vendor exist | A companies import (below) |
| `parts` | A part exists | A parts import |
| `inventory` | An inventory line exists | An inventory lines import |
| `payment_term` | The default term new customers start on is no longer Prepayment, or the person confirmed it | Ask which term they give new customers, `update` `account_settings` `default_customer_payment_term_uuid`; or `act` `confirm` on the step once they say Prepayment is right |
| `team` | A second person has a seat | `create` a `membership` (`email_address`, `name`, `tier`, `role_uuids`); it invites them unless `invite: false` |
| `sending_domain` | Mail goes out from the business's own verified domain | `create` a `sending_domain`, give the person its DNS records, `act` `check` once they are added, then `update` `email_sending_settings` to `verified_domain` |
| `first_quote` | A customer quote has been sent | Leave this to the person: it is their first real quote |

`act` `skip` on a step they don't need; `reopen` takes a skip or a confirmation back.

## The order data goes in

Each import finds what it refers to by name or code, so what is referred to goes first:

1. **Rosters the account starts with**: conditions (`FN NE NS OH SV RD AR IN US RP BER`), units of measure, payment terms (`COD`, `PREPAY`, `NET10`…`NET60`), a `MAIN` inventory code and a `MAIN` warehouse. Conditions, units of measure and payment terms have no import: compare the business's own codes with `list`, and `create` what is missing one at a time (a condition they call `AR` but mean something else is a conversation, not a create).
2. **Where things are**: facilities (a business in more than one building), warehouses (one row per bin), bins, inventory codes (`Plain`, `Held for others`, `Consignment`, `Cost pool`).
3. **Companies**, then their **contacts** and **addresses**.
4. **Parts**, then **alternates**.
5. **Inventory lines**, then customer and vendor **prices**, repair capabilities and prices.
6. **History**, only in a migration (below): quotes, then sales orders, their lines and shipments, purchase orders, their lines and receipts, then invoices.

## Turning their files into imports

Ask for the exports their old system makes, or the spreadsheets they keep; never retype a file. For each:

1. **Read it before sending it.** Note the columns, what each holds, the date format (`mdy`, `dmy`, `ymd`), the codes in coded columns, and rows that are headings, totals or blank. A file that mixes two kinds of row (a part's line and its serials, a company and its contacts) becomes two imports.
2. **Send it.** `create` type `import` with `import_type`, and the file as `filename` and `content_base64` (RFC 4648, no line breaks), or the rows you cleaned as `rows`, one object per row keyed by the import's column keys. A header is matched by key, label or alias, so most exports map without help. When the file carries the old system's IDs, name that system in the `external_system` option by its code; the system must exist first (`list` type `external_system`, else `create` one with a `code` and `name`).
3. **Check it, then read the check.** A new import waits as `pending` until you `act` `check`; then `get` it until its `status` moves `checking` → `checked`. `list` type `import_row` under it with `filters: { status: ["problem"] }`; each row's `problems` names the column and what is wrong.
4. **Fix where it belongs.** A column mapped wrong: `update` the import's `column_mapping`, then `act` `check`. A value the business words its own way (`Overhauled` for `OH`, `Net 30` for `NET30`): `update` its `value_mappings`. One cell wrong: `act` `revise_lines`. A row that should not come over: `act` `skip` with its `row_uuids` and a `reason` (without `row_uuids` it skips every row with a problem); `unskip` takes it back. Something missing that the row refers to: import that first, then `check` again. Your mapping is kept for the system named in `external_system`, so its next file maps the same way.
5. **Show the person, then apply.** Say how many rows will be created, updated and matched, and what was skipped and why. `apply` runs through `act_irreversibly` because nothing undoes an import: apply only on their yes. `retry` (the rows that failed) and `resume` (an import that stopped) also write, so they run through `act_irreversibly` too.

## What the checks enforce

- **Part numbers** compare in capitals with everything but letters and digits removed, so `335-004-114-0` and `3350041140` are one part. Two rows with one part number are a problem (`repeats row N`); merge them before sending.
- **Companies** match existing ones by name, in any case. A row is a customer, a vendor or both by its `type`, its `Customer?` and `Vendor?` columns, or the terms it carries (a customer payment term makes it a customer); a freight account or ship via with nothing saying which role is a problem. Collapse spellings of one company before importing: `Acme Aero` and `ACME AEROSPACE INC` would be two.
- **Inventory lines** need a condition, a quantity, an inventory code and a warehouse; a blank warehouse is the only active one, a blank inventory code the account's default. A line's part must exist unless the import's `missing_parts` option is `create`. Description and unit of measure belong to the part: a line that disagrees is a problem.
- **Money** drops `$` and thousands separators and is read in the account's home currency. **Yes/no** reads `yes y true 1 x` and `no n false 0`. **Lists** split on `;` `,` `|`.
- An inventory lines import posts opening balances dated `balances_as_of` (yesterday by default) against Opening Balance Equity; agree the date with their accountant before applying.

## Leaving another system

A plain import brings over what the business has now. To bring its history and keep each record's ID in the old system, send imports with `migrating: true` and the `external_system` option naming where the IDs come from. The first one opens a `migration`: from then on that system keeps the records and CorePilot holds what came from it, refusing edits, until the switch. Quotes, orders, receipts and invoices come over only this way. On a record the old system made, a blank cell in a mapped column clears the value; a plain import, and a migrating row on a record CorePilot held first, only fill blanks.

A business leaving AvSight has a migration of its own (`avsight_migration`): use it, not imports. One leaving CorePilot Legacy is moved by CorePilot: tell the person to ask.

A migration is a cut-over, not a parallel run: load everything, then for each family state the old system's own count and totals on the migration (`PATCH /api/v1/migrations/{uuid}/comparisons/{family}` with `source_count` and `totals`, each a `total`, its `currency_code` and the `source` figure; `get` type `migration` shows each family's comparison beside what came over), and when every family matches, `act_irreversibly` `switch_system_of_record`. That is the moment CorePilot becomes the business's system: plan it with the person for a quiet day, and confirm before calling it. It is refused while an import is still running, has problems, or a comparison doesn't match.

## What to ask CorePilot for

A token cannot turn on a module (a refusal says "Ask CorePilot to turn it on"), create a sandbox to rehearse a migration in, mint access tokens, or change support access. Tell the person to ask CorePilot, and carry on with what doesn't need it.

## Working with the person

- Say the plan first: the steps left, the files you need from them, and the order.
- One family at a time: send, check, fix, show, apply, then the next.
- Ask, never guess, about the business's own words: what a condition code means to them, which of two near-identical companies is real, whether old parts with no inventory should come over.
- After each apply, `get` type `onboarding` and tell them what is done and what is next.
