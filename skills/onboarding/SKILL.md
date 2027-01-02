---
name: onboarding
description: Onboard a business onto CorePilot, the ERP for the aviation aftermarket, through its MCP server or REST API — set up the account, turn the business's own spreadsheets and exports into imports in the right order, fix what each import refuses, and, when it is leaving another system, import its history and cut over. Use when asked to set up a new CorePilot tenant, load or clean a customer's parts, inventory, companies or contacts, migrate from another ERP, connect QuickBooks, or finish the Get started steps.
metadata:
  author: corepilot
  version: "1"
---

# Onboarding a business

This skill is the order and the judgment; the [`corepilot`](../corepilot/SKILL.md) skill is how the tools work, and [import formats](references/llms/import_formats.md) is every column of every import. Read both before the first write.

You act as the person who connected you, with their seat's grants. Setting up the account asks for `settings:manage` (an owner or an admin); getting an import ready asks for `data:prepare` or `data:import`, and applying one for `data:import` and the write grant of what it brings in (`catalog:write` for parts, `directory:write` for companies and contacts, `inventory:write` for inventory); importing history asks for `data:migrate`. A refusal names the grant missing: tell the person who in their business can give it.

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
3. **Check it, then read the check.** A new import waits as `pending` until you `act` `check`; then `get` it until its `status` moves `checking` → `checked`. `list` type `import_row` under it with `filters: { status: ["problem"] }`; each row's `problems` names the column and what is wrong. In a migration, `list` type `migration_problem` under it first: every cause with how many rows have it and the values behind it, whose `key` as the `problem` filter lists just those rows.
4. **Fix where it belongs.** A column mapped wrong: `update` the import's `column_mapping`, then `act` `check`. A value the business words its own way (`Overhauled` for `OH`, `Net 30` for `NET30`): `update` its `value_mappings`. One cell wrong: `act` `revise_lines`. A row that should not be imported: `act` `skip` with its `row_uuids` and a `reason` (without `row_uuids` it skips every row with a problem); `unskip` takes it back. Something missing that the row refers to: import that first, then `check` again. With `data:import`, your mapping is kept for the system named in `external_system`, so its next file maps the same way; with `data:prepare` alone it is this import's only.
5. **Show the person, then apply.** Say how many rows will be created, updated and matched, and what was skipped and why. `apply` runs through `act_irreversibly` because nothing undoes an import: apply only on their yes. `retry` (the rows that failed) and `resume` (an import that stopped) also write, so they run through `act_irreversibly` too. Without `data:import`, you can't apply, so ask: `act` `request_approval` with a `note` saying what you changed, what you skipped and what you were unsure of. The person who connected you is notified if they may apply it, else everyone who may; a bot's asking notifies everyone who may. Then `get` the import and read its `approval_request`: `waiting`, `applied`, `sent_back` (its `reason` says what to fix: fix it and ask again), or `lapsed` (a row, a mapping or the file changed after you asked: check again and ask again). Finish every fix before asking.

## What the checks enforce

- **Part numbers** compare in capitals with everything but letters and digits removed, so `335-004-114-0` and `3350041140` are one part. Two rows with one part number are a problem (`repeats row N`); merge them before sending.
- **Companies** match existing ones by name, in any case. A row is a customer, a vendor or both by its `type`, its `Customer?` and `Vendor?` columns, or the terms it carries (a customer payment term makes it a customer); a freight account or ship via with nothing saying which role is a problem. Collapse spellings of one company before importing: `Acme Aero` and `ACME AEROSPACE INC` would be two.
- **Inventory lines** need a condition, a quantity, an inventory code and a warehouse; a blank warehouse is the only active one, a blank inventory code the account's default. A line's part must exist unless the import's `missing_parts` option is `create`. Description and unit of measure belong to the part: a line that disagrees is a problem.
- **Money** drops `$` and thousands separators and is read in the account's home currency. **Yes/no** reads `yes y true 1 x` and `no n false 0`. **Lists** split on `;` `,` `|`.
- An inventory lines import posts opening balances dated `balances_as_of` (yesterday by default) against Opening Balance Equity; agree the date with their accountant before applying.

## Leaving another system

A plain import adds what the business has now. To import its history and keep each record's ID in the old system, send imports with `migrating: true` and the `external_system` option naming where the IDs come from. The first one opens a `migration`: from then on that system keeps the records and CorePilot holds what came from it, refusing edits, until the switch. Quotes, orders, receipts and invoices are imported only this way. On a record the old system made, a blank cell in a mapped column clears the value; a plain import, and a migrating row on a record CorePilot held first, only fill blanks.

A business leaving AvSight has a migration of its own (`avsight_migration`): use it, not imports. Each figure AvSight and CorePilot don't agree on is an `avsight_migration_difference`: `list` them with `filters: { unaccepted: true }`, then `list` type `avsight_migration_differing_record` with the difference as `parent` for the records behind it, the furthest apart first, each with what both sides have. Say which records differ and why. The person corrects a record that came from AvSight in AvSight, since CorePilot refuses edits to it until the switch, and one made in CorePilot here. Then `act` `check_records` on `avsight_integration` (it asks for `integrations:manage`) pulls, checks and compares again, and once applying has started also applies every record it finds ready. It runs in the background: `get` `avsight_migration` until `checking` and `counting` are false and `checked_at` and `compared_at` have moved, then `list` the differences again. A difference that is right as it is takes `accept` with a `reason`: leave that to the person, since an accepted difference no longer holds the switch. A business leaving CorePilot Legacy is moved by CorePilot: tell the person to ask.

A migration is a cut-over, not a parallel run: load everything, then for each family state the old system's own count and totals on the migration (`update` type `migration` with the `family`, its `source_count` and `totals`, each a `total`, its `currency_code` and the `source` figure; over REST, `PATCH /api/v1/migrations/{uuid}/comparisons/{family}`; `get` type `migration` shows each family's comparison beside what was imported, counted in the background: read it again until `counting` is false), and when every family matches, `act_irreversibly` `switch_system_of_record`. That is the moment CorePilot becomes the business's system: plan it with the person for a quiet day, and confirm before calling it. It is refused while an import is still running, has problems, or a comparison doesn't match.

## Connecting the accounting system

CorePilot posts to QuickBooks Online. Reading any of this asks for `read`; changing it asks for `integrations:manage`. Do it after companies are imported, so there is something to match.

1. **Connect.** `act` `connect` on type `quickbooks_integration` answers an `authorize_url`: give it to the person, who signs in at Intuit and approves it within minutes. A bot is refused `connect`: the person connects it in CorePilot themselves. Never ask for their QuickBooks password. Then `get` it until `connected` is true and `last_synced_at` is set; `problems` says what stands in the way of posting, and `write_refusal` why nothing can be written there.
2. **Settle the matches.** Records with the same name on both sides, and no other of that name, link themselves, unless their currencies or their numbers differ. `list` type `accounting_system_match` gives the rest: `yours`, `theirs` and the `reasons` they may be one. Show the person each with what agrees and what differs. On their answer, `create` an `accounting_assignment` (`record_type`, `record_uuid`, `key`) to link the two, or an `accounting_match_dismissal` to say they differ. An `accounting_transaction` that is already in QuickBooks takes `confirm_posted` instead, through `act_irreversibly`, which asks for `accounting:void`.
3. **Link what found no match.** `list` type `accounting_system_record` with the `link_status` filter shows what is still unlinked. A GL account or a tax rate is never added to QuickBooks: the person adds it there, then you link it. `act_irreversibly` `create_missing_records` writes payment terms and items into their QuickBooks, so run it only on their yes.
4. **Agree the first posting day.** Nothing posts until `accounting_system` has a `cutover_on`, and nothing dated before it ever does. Ask their accountant for the day after the last entry made in QuickBooks, and `update` it on their yes. Invoices, vouchers and journal entries dated from that day then post, once QuickBooks has been read in full. In a migration they wait until the switch, since the old system still posts its own, and nothing posts to a QuickBooks company kept in another currency.
5. **Compare what is owed.** `list` type `accounting_system_balance` sets what customers owe and what is owed to vendors here beside QuickBooks, and in a migration beside the old system; `accounting_system_balance_difference` lists each invoice or bill that differs, with the `reason`. Show the person the differences; which side is right is theirs to say.

## What to ask CorePilot for

A token cannot turn on a module (a refusal says "Ask CorePilot to turn it on"), create a sandbox to rehearse a migration in, mint access tokens, or change support access. Tell the person to ask CorePilot, and carry on with what doesn't need it.

## Working with the person

- Say the plan first: the steps left, the files you need from them, and the order.
- One family at a time: send, check, fix, show, apply, then the next.
- Ask, never guess, about the business's own words: what a condition code means to them, which of two near-identical companies is real, whether old parts with no inventory should be imported.
- After each apply, `get` type `onboarding` and tell them what is done and what is next.
