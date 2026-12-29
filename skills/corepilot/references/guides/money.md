# Money: invoices, vouchers, payments, tax and the ledger

Money enters CorePilot on four kinds of record: **invoices** (`INVC-`) we send customers, **vouchers** (`VCH-`) entering vendors' bills, and **consignor** and **investor statements** (`CST-`, `IST-`) settling what partners are owed. Each is written as a draft and becomes final by one verb (send or approve). The final verb posts it to the ledger as an **accounting transaction** (`TXN-`) and opens what is owed, which **payments** then record as paid. Credits and corrections are the same records, told apart by `kind`, never edits to a final one. The prefixes are defaults an account can change.

Every path below is under `/api/v1`.

## Amounts

- Every `_cents` field is an integer in **minor units** of a currency, and its schema note says which: the record's `currency_code`, or the account's home currency. Minor units follow the currency's exponent (`currency_exponent`, `home_currency_exponent`): 2 for USD or EUR, 0 for JPY. Divide by `10 ** exponent` to display.
- `total_cents` is in the record's own currency; `home_total_cents` is the same fact converted to the account's home currency (`home_currency_code`). A home figure is `null` when the record is in a foreign currency with no rate. Nothing is guessed.
- A record in a foreign currency snapshots its `fx_rate` when created, from the latest `/fx_rates` row for that currency on or before its date, unless a rate is given. A rate is home units per one unit of the foreign currency. `POST /fx_rates` with `currency_code`, `rate` and `as_of` adds a day's rate; a snapshot already taken does not move.

## Customer side

1. **Invoice.** An invoice is drawn from a shipped release: shipping makes a draft when the account's auto-invoice setting is on, and `POST /releases/{uuid}/invoice` makes one when it is off ([selling](selling.md)). Its lines copy the sold lines' prices and taxes; freight entered at shipping becomes a charge line.
2. **Send.** `POST /invoices/{uuid}/send` makes it final: `status` becomes `sent` and an accounting transaction with activity `invoice` is minted. `due_on` follows the `invoice_date` and payment terms. A sent invoice cannot be cancelled or edited.
3. **Credit.** Two records credit a sent invoice, both invoices, one `kind: credit_memo` and the other `kind: correction`:
   - a **credit memo** from a customer return: `POST /customer_returns/{uuid}/credit`, for units that came back and were billed;
   - a **correction**: `POST /invoices/{uuid}/correct`, for a price or amount billed wrongly.

   Both start `draft` and are sent with `POST /invoices/{uuid}/send`, posting `credit_memo` or `correction`. Sent, each comes off the balance of the invoice it credits. A credit memo or correction takes no payment.
4. **Payment.** `POST /customer_payments` with `invoice_uuid`, `amount_cents`, `paid_on`, `reference`; `POST /customer_payments/{uuid}/void` reverses one. One check covering several invoices is one payment per invoice sharing the `reference`.

## Vendor side

1. **Voucher.** `POST /purchase_orders/{uuid}/voucher` or `POST /repair_orders/{uuid}/voucher` drafts one from received, unvouchered lines ([buying](buying.md), [repair](repair.md)). Enter the vendor's `invoice_number`, `invoice_date` and terms with `PATCH /vouchers/{uuid}`; `due_on` follows the `invoice_date` and payment terms.
2. **Approve.** `POST /vouchers/{uuid}/approve` makes it final (`approved`), restates the received cost to what was billed, posts a `bill`, and opens a payable.
3. **Credit.** A **vendor credit** from a vendor return (`POST /vendor_returns/{uuid}/credit`) or a **correction** (`POST /vouchers/{uuid}/correct`) is a voucher (`kind: credit` or `kind: correction`), approved the same way; it posts `vendor_credit` or `voucher_correction` and comes off what we owe.
4. **Payment.** `POST /vendor_payments` naming exactly one of `voucher_uuid`, `consignor_statement_uuid` or `investor_statement_uuid`, with `amount_cents`, `paid_on` and `reference`; `POST /vendor_payments/{uuid}/void` reverses one.

## Consignor and investor statements

A sale of consigned stock accrues the consignor's share, and a sale from an inventory an investor participates in accrues the investor's (`/inventory_participations`: a participant that does not own the inventory is an investor; see [stock](stock.md)). A statement gathers the accrued, unsettled shares for one payee. Drawing a statement is web-only; the API reads it (`/consignor_statements`, `/investor_statements`), removes lines while it is `draft` (`DELETE …/lines/{uuid}`), and finalizes it:

- `POST /consignor_statements/{uuid}/send` makes it `sent` and final, moves the accrued share to payable (activity `settlement`), and opens what we owe the payee. It refuses a statement with no lines or one that nets below zero.
- `POST /consignor_statements/{uuid}/cancel` calls off a draft; its shares wait for the next statement.

The investor statement verbs are the same under `/investor_statements`. Pay either with `POST /vendor_payments`.

## Settlement

`status` says whether a record is final; `settlement` says how its money stands. Invoices, vouchers and statements share one roster, set only once the record is final (sent or approved) and takes payment:

`unpaid` → `partially_paid` → `paid` (or `overpaid`); `credited` or `corrected` when credits or corrections cleared the balance with no payment. `paid_cents` and `balance_cents` carry the amounts, with `credited_cents` on invoices and vouchers.

Overdue is no settlement. The due date is a term of the document: an invoice or voucher carries its own `due_on`, its `invoice_date` plus its payment term's days, fixed once it is sent or approved. `overdue` is true while it is `unpaid` or `partially_paid` after that day; it is read against today, so it can change without any write. `due[]=overdue` narrows either list to those, and `sort=due_on` puts the longest overdue first. Statements carry no terms, so they are never overdue.

Recording a payment posts nothing to the ledger. CorePilot records that a document was paid; the cash itself is accounted for in the connected accounting system.

## Accounting transactions

Every event that moves money mints one accounting transaction (`/accounting_transactions`, lines under `…/{uuid}/lines`) inside the same write: an invoice or voucher going final, and each inventory movement with a cost (receipt, shipment, scrap, adjustment, pool chargeout, share accrual and settlement, write-off). `activity` names the event, `kind` what it becomes in the accounting system (`journal`, `invoice`, `credit_memo`, `bill`, `vendor_credit`), and `source` the record it came from. Quantity-only events post nothing.

Each line lands on a general-ledger account (`/ledger_accounts`) chosen by the line's purpose, from the inventory's own assignment or else the organization's. Assigning accounts to purposes is not in the API. Statuses:

- `pending`: balanced and waiting to post to the accounting system.
- `failed`: a purpose has no account, the source had no FX rate, or the date falls inside books QuickBooks has closed. `failure` says which. Fix the cause, then `POST /accounting_transactions/{uuid}/repost`, optionally with a new `posted_on`.
- `skipped`: set aside by hand with `POST …/skip` (from `pending` or `failed`); `POST …/unskip` puts it back in the queue.
- `posted`: in the accounting system. No API verb sets it.

A transaction's money is never edited: an event that is undone posts a new, opposite transaction, and `reversal_of` names the original where one reverses another outright.

## Tax

Tax is off until the account's tax settings turn it on for quotes, for sales orders, or both; invoices follow the sales-order setting. Each line is taxed under one **combined tax rate** (`/combined_tax_rates`, a tax code), which sums its jurisdiction **tax rates**, carried inline as `rates` and written as a set: `rates: [{ name, percentage, compound, ledger_account_uuid }]` in stacking order on `POST` or `PATCH /combined_tax_rates`, each matched by name. The code is picked from three axes:

- **origin**: the `tax_origin` of the warehouse the unit ships from (`/tax_origins`, set on `/warehouses`);
- **destination**: the ship-to address's `tax_destination`, else the customer's (`/tax_destinations`);
- **category**: the part's or charge's `tax_category` (`/tax_categories`).

A combined rate leaves an axis empty to match anything; among the active codes that apply to that kind of record (`applies_to_quotes`, `applies_to_sales_orders`), the one naming the most axes wins, the oldest breaking a tie. A line can name its own `combined_tax_rate_uuid` instead. A customer with a live exemption (`/customer_tax_exemptions`) is not taxed; `POST /sales_orders/{uuid}/suppress_tax` and `/apply_tax` (and the same on `/customer_quotes`) turn tax off and on for one record. Invoice lines adopt the sold lines' taxes rather than picking again.

## Related guides

- [Selling](selling.md): where invoices come from
- [Buying](buying.md): where vouchers come from
- [Repair](repair.md): repair bills
- [Stock](stock.md): cost pools, consignment and participations
