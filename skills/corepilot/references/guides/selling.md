# Selling: from a customer's RFQ to a paid invoice

A sale runs through five records, each made from the one before it: a **customer quote** (`CQ-`) holding the customer's RFQ lines and our answers, a **sales order** (`SO-`) cut from the lines the customer accepts, **allocations** that reserve inventory to the order's lines, a **release** (`RLS-`) that ships those reservations, and an **invoice** (`INVC-`) drawn from the shipped release. Payments are recorded against the sent invoice. Returns (`RMA-`) and exchange cores (`CEX-`) hang off the sales order. The prefixes are defaults; an account can change them, and a changed prefix renames nothing already numbered.

Every path below is under `/api/v1`. Every write answers the record with its `actions`: the verbs it allows next. Read `actions` rather than inferring from `status`.

## The chain

1. **Open a quote.** `POST /customer_quotes` with `customer_uuid` (or `customer_name_raw` when the company is not on file yet), `channel` (`manual`, `email`, `ils`, `partsbase`, `marketplace`) and `priority`. The quote starts `draft`.

2. **Record what the customer asked for.** `POST /customer_quotes/{uuid}/rfq_lines` with `part_number_raw` or `part_uuid`, `quantity_requested`, `condition_uuids`, `requested_types` and `need_by`. An RFQ line is the customer's ask; it is not a quote line and never prices anything. Each ask seeds a quote line to answer it.

   **Steps 1 to 3 can be one call.** `POST /customer_quotes` takes `rfq_lines: [...]` (the asks) and `lines: [...]` (the answers) in the same body, in one transaction. An answer names the ask it meets by `customer_rfq_line_index`, its position in `rfq_lines`: the first answer to an ask becomes the line it seeds, and an ask no answer names seeds its own. A refusal points at the row, such as `/rfq_lines/1/quantity_requested`.

3. **Answer it with quote lines.** `POST /customer_quotes/{uuid}/lines`, naming the ask with `customer_rfq_line_uuid`. A line prices a part (`part_uuid`) or a charge (`charge_uuid`), with `unit_price_cents`, `condition_uuid`, `lead_time_uuid` and `request_type`:
   - `outright`: the customer buys the unit.
   - `exchange`: the customer takes our unit and owes a core back; set `core_charge_cents` and `core_due_days`.
   - `repair`: we repair the customer's own unit; set `repair_service_uuid`.

   Name the unit being quoted with `inventory_line_uuid`, or the vendor quote it was priced from with `vendor_quote_line_uuid`. A line answered with `no_quote_reason_uuid` instead of a price tells the customer we cannot quote it.

4. **Send the quote.** `POST /customer_quotes/{uuid}/send`, optionally with `valid_until`. At least one line must be answered, priced or no-quoted. Sending again reissues it and may extend `valid_until`; `sent_at` keeps the first send.

5. **Win or lose it.**
   - Won: `POST /customer_quotes/{uuid}/order` with the `line_uuids` the customer accepted and their `customer_po_number`. The answer is a new **draft sales order** carrying the quote's customer, terms, addresses, currency and tax. The quote becomes `won`. A quote line that named an inventory line reserves that unit to the new order line; if the unit is no longer available, the order narrates `quoted_unit_unavailable` and the line is left unreserved. Ordering needs a linked customer, and each picked line needs a price. A lost quote reopens itself when ordered.
   - Lost: `POST /customer_quotes/{uuid}/lose` with a `reason_uuid` from `/customer_quote_lost_reasons`. `POST /customer_quotes/{uuid}/reopen` undoes it. A won quote cannot be lost.

   A sales order can also be written directly: `POST /sales_orders` with its `lines` in the same body.

6. **Open the order.** `POST /sales_orders/{uuid}/open` moves `draft` to `open`. It refuses while any part line is not matched to a part (`part_uuid`). Creating a release (step 8) also opens a draft order.

7. **Reserve stock.** `POST /allocations` with `demand_type: "sales_order_line"`, the line's `demand_uuid`, and a supply:
   - `inventory_line`: a unit on hand (`/inventory_lines`). It refuses a unit that is protected, inactive, another customer's property, or has fewer available than asked.
   - `purchase_order_line` or `repair_order_line`: a unit still inbound. When it is received, the reservation moves to the inventory line the receipt makes.

   An allocation is `live` until a release holds it, `staged` while an unshipped release holds it, and `consumed` once shipped. `DELETE /allocations/{uuid}` lets a `live` one go.

8. **Plan the shipment.** `POST /releases` with `sales_order_uuid`, the `allocation_uuids` to ship, and any `charge_line_uuids` (charge lines are released without an allocation). Only allocations of inventory on hand can be released, and not one under an open rejection. A **release** is one shipment: a pick list, a packing list, one set of tracking references, and later one invoice. One order can ship on many releases. The release starts `open`.

9. **Pick and verify.** `POST /releases/{uuid}/pick` and `POST /releases/{uuid}/verify`, each with `line_uuids`. Both stamp who and when on the lines, and the release's `queue` filter (`picking`, `qc`, `shipping`) reads those stamps. Shipping does not require them. `POST /releases/{uuid}/split` moves lines to a new release. When the order changes after a release is planned, the release carries `changed_at` and `change_reason` (`changed=true` lists them); `POST /releases/{uuid}/acknowledge` clears the flag, and shipping clears it too.

10. **Ship.** `POST /releases/{uuid}/ship` with `shipped_via`, `pieces`, `total_weight`, `freight_charge_cents` and `tracking_references`. Every line leaves at its allocated quantity; shipping part of a line is web-only. It refuses while the order has an active hold. On ship:
    - the allocations are consumed and the units' cost leaves inventory;
    - an exchange line opens a customer exchange (`CEX-`) for the core owed;
    - when the account's auto-invoice setting is on (the default), a **draft invoice** is made for the release.

    `POST /releases/{uuid}/unship` reverses a shipment while its invoice is unsent. `POST /releases/{uuid}/cancel` calls off an unshipped release and hands its allocations back to the order.

11. **Invoice.** If shipping made no invoice, `POST /releases/{uuid}/invoice` makes the draft. A release has at most one live invoice. Edit its lines on `/invoices/{uuid}/lines` while it is `draft`, then `POST /invoices/{uuid}/send`. Sending needs a customer and at least one line, and refuses while the order is cancelled, trashed, or on an export hold. A sent invoice is posted to the books as an accounting transaction (see [money](money.md)).

12. **Record payment.** `POST /customer_payments` with `invoice_uuid`, `amount_cents`, `paid_on` and `reference`. Only a sent invoice that is not a credit memo takes a payment; overpaying is allowed and reads `overpaid`. `POST /customer_payments/{uuid}/void` takes one back. The invoice's `settlement`, `paid_cents` and `balance_cents` recount on each.

## Holds

`POST /sales_orders/{uuid}/holds` with `kind` (`credit`, `export`, `manual`) and a `note`; `POST /sales_orders/{sales_order_uuid}/holds/{uuid}/lift` lifts it. An order holds one active hold per kind. Any active hold refuses shipping. Only an `export` hold also refuses sending the invoice; a credit hold stops goods, not invoices. Holds do not stop allocating or planning a release. `on_hold=true` narrows `/sales_orders` to held orders.

## Statuses

- **Customer quote**: `draft` → `sent` → `won` or `lost`. `won` and `lost` are outcomes recorded on the quote, not further sends; a quote can be ordered from `draft` too.
- **Sales order**: `draft` → `open` → `closed`, or `cancelled`. An open order closes by itself once `fulfillment_status` is `shipped` and `billing_status` is `billed` (checked when a release ships and when an invoice is sent); `POST /sales_orders/{uuid}/close` closes it early. `POST /sales_orders/{uuid}/cancel` refuses once anything has shipped or while a release is open, and lets every reservation go.
- **Invoice**: `draft` → `sent`, or `cancelled` from `draft`. Paid is not a status: `settlement` (`unpaid`, `partially_paid`, `paid`, `overpaid`, `overdue`, `credited`, `corrected`) says how a sent invoice stands. A sent invoice cannot be cancelled; `POST /invoices/{uuid}/correct` opens a draft correction against it, which is sent like any invoice.

## Returns

A customer return (`RMA-`) authorizes parts back against a sales order. Opening a return and sending it to receiving are web-only; the receipt it makes is received with `POST /receipts/{uuid}/receive`. Then:

- `POST /customer_returns/{uuid}/credit` makes a **credit memo**: an invoice with `kind: credit_memo`, drawn from what came back and was billed but not yet credited. Send it with `POST /invoices/{uuid}/send`; it comes off the balance of the invoice it credits.
- `POST /customer_returns/{uuid}/close` finishes the return; units received and never credited stay with us and the sale keeps its revenue. `POST /customer_returns/{uuid}/cancel` calls it off before anything arrives.

## Exchange cores

Shipping an `exchange` line opens a customer exchange (`CEX-`, `/customer_exchanges`): `open` while the core is owed, `core_received` once it arrives, `closed` when it came back, was billed or was written off. `POST /customer_exchanges/{uuid}/create_receipt` opens the core's receipt, received with `POST /receipts/{uuid}/receive`. A received core is routed with `put_back`, `add_to_repair_order` or `scrap`, each naming it by `core_uuid`; `bill_core` bills a core that never came back. `POST /customer_exchanges/{uuid}/close` finishes it; closing with core cost still parked writes that cost off.

## Related guides

- [Buying](buying.md): sourcing the parts a sale needs
- [Repair](repair.md): repair lines on a sales order
- [Stock](stock.md): what an allocation reserves
- [Money](money.md): invoices, credit, tax and the ledger
