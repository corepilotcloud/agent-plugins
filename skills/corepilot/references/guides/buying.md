# Buying: from a part we need to a paid vendor bill

A purchase runs through these records in order: a **sourcing request** (`SR-`) saying what part we need, a **vendor RFQ** (`RFQ-`) asking one vendor to quote it, the **vendor quote lines** the vendor answers with on that same RFQ, a **purchase order** (`PO-`) made from the quote lines we accept, a **receipt** (`RCT-`) checking the parts in to inventory, and a **voucher** (`VCH-`) entering the vendor's bill. Payments are recorded against the approved voucher. Vendor returns (`RTV-`) and vendor exchange cores (`VEX-`) hang off the purchase order. The prefixes are defaults an account can change.

Every path below is under `/api/v1`. Each write answers the record with its `actions`, the verbs it allows next.

## The chain

1. **Say what is needed.** `POST /sourcing_requests` with `part_uuid` or `part_number_raw`, `quantity`, `condition_uuids` and `need_by`. A request raised from a sales order line, a quote, a purchase order or a repair order names it as its `origin`; raising one from those records is web-only, and so is putting a request to vendors or ordering it straight onto a purchase order. The API reads a request's progress in `states` (`unsourced`, `asked`, `quoted`, `ordered`), `quantity_ordered` and `quantity_remaining`, and ends it with `POST /sourcing_requests/{uuid}/close` (undone by `/reopen`).

2. **Ask a vendor.** `POST /vendor_rfqs` with `vendor_uuid` (required), `need_by` and `currency_code`. What we are asking for goes in the same call as `rfq_lines: [...]`, one per part, or later through `POST /vendor_rfq_lines` with `vendor_rfq_uuid`; each takes `part_uuid` or `part_number_raw`, `quantity`, `condition_uuids` and `requested_types`. One RFQ goes to one vendor; asking three vendors is three RFQs (`POST /vendor_rfqs/{uuid}/copy` with another `vendor_uuid` duplicates one).

3. **Send it.** `POST /vendor_rfqs/{uuid}/send`. It refuses an RFQ with no lines. The RFQ moves `draft` → `sent`.

4. **Record the vendor's quote.** The vendor's answers are the RFQ's quote lines: `POST /vendor_rfqs/{uuid}/quote_lines`, each naming the ask it answers with `vendor_rfq_line_uuid`, with `unit_cost_cents`, `condition_uuid`, `lead_time_uuid`, `request_type` (`outright` or `exchange`, with `core_charge_cents` and `core_due_days`), and trace facts (`tagged_by`, `tagged_on`, `serial_number`). A line with `no_quote: true` records that the vendor declined it. `POST /vendor_rfqs/{uuid}/decline` marks every still-unanswered ask as declined at once. `PATCH /vendor_rfqs/{uuid}` stores the vendor's `vendor_quote_number` and `valid_until`.

5. **Order from the quote.** `POST /vendor_rfqs/{uuid}/order` with the quote `line_uuids` to buy. The answer is a new **draft purchase order** to that vendor, carrying the RFQ's currency, rate, addresses and the vendor's quote number as `vendor_reference`. One ask is bought once; a quote that has passed `valid_until` refuses. When the ask came from a sourcing request raised for a sales order line, the new PO line is reserved to that sales order line, as far as both quantities allow.

   A purchase order can also be written directly: `POST /purchase_orders` with `vendor_uuid`, then `POST /purchase_orders/{uuid}/lines` for each part or charge (`unit_cost_cents`, `condition_uuid`, `warehouse_uuid`, `request_type`, `need_by`). Naming an `inventory_code_uuid` on the order buys into a cost pool or a consignment rather than our own unit-costed inventory.

6. **Send the order.** `POST /purchase_orders/{uuid}/send`. It needs a vendor, at least one line, and every part line matched to a part; when the account requires approved vendors, the vendor must be approved (`PATCH /companies/{company_uuid}/vendor`). Once sent, changing its lines marks it amended; `POST /purchase_orders/{uuid}/resend` sends the amendment.

7. **Create a receipt.** `POST /purchase_orders/{uuid}/create_receipt` makes a receipt holding a line for everything still due (`201`), or adds to the order's open receipt (`200`). Every line must have a cost first, except on a consignment order. A lot bought into a cost pool is checked in from its package manifest instead, and this answers that manifest's receipt. Check each line in with `PATCH /receipts/{receipt_uuid}/lines/{uuid}`: `condition_uuid`, `quantity`, `serial_number`, `inventory_code_uuid`, `warehouse_uuid`, trace and 8130-3 facts (`trace_type`, `trace_source`, `tag_number`, `tagged_by`, `tagged_on`, `certificate_number`), and `protected` with a `protection_reason_uuid` to hold a unit back from sale. A line is ready when it has a condition and, for a serialized part, a serial and a quantity of one. Adding lines to a receipt (to split a serialized quantity) is web-only.

8. **Check it in.** `POST /receipts/{uuid}/receive`. Each ready line becomes an inventory line (`INVL-`) and its cost enters inventory. It refuses while any line is unready, unless `leave_unready: true`, which moves the unready lines to a new open receipt. Reservations held against the PO lines move to the new inventory lines, so a sales order waiting on the part can now release it. A receipt that never received anything can be cancelled with `POST /receipts/{uuid}/cancel`.

9. **Enter the vendor's bill.** `POST /purchase_orders/{uuid}/voucher` makes a draft voucher from every received line and charge line not yet vouchered. Adjust it to the vendor's bill: `PATCH /vouchers/{uuid}` for `invoice_number`, `invoice_date` and `payment_term_uuid`, and `/vouchers/{uuid}/lines` for the amounts. A consignment order is not vouchered; consigned stock is not ours to pay for.

10. **Approve it.** `POST /vouchers/{uuid}/approve`. It needs a vendor, the vendor's invoice number and date, at least one line, and an FX rate when the voucher is in another currency. Approval restates the received units' cost to what was billed, makes the bill's accounting transaction (see [money](money.md)), and raises what we owe.

11. **Record payment.** `POST /vendor_payments` with `voucher_uuid`, `amount_cents`, `paid_on` and `reference`. Only an approved voucher that is not a credit takes a payment. `POST /vendor_payments/{uuid}/void` takes one back.

## Statuses

- **Vendor RFQ**: `draft` → `sent` → `closed` (by hand, `POST /vendor_rfqs/{uuid}/close`, once the answers are in), or `cancelled` from `draft` or `sent`. How far the answers got is `states`: `awaiting`, `answered`, `declined`, `converted`, `expired`.
- **Purchase order**: `draft` → `sent` → `closed`, or `cancelled`. A PO never closes by itself: `POST /purchase_orders/{uuid}/close` ends a sent order when nothing more will come, and refuses while a receipt is open, another order holds a reservation against its lines, or issued parts are still reserved. `POST /purchase_orders/{uuid}/cancel` refuses once anything has arrived. Both need an `admin` token.
- **Receipt**: `open` → `received`, or `cancelled` while nothing on it is received.
- **Voucher**: `draft` → `approved`, or `cancelled` from `draft`. An approved voucher is corrected, not cancelled: `POST /vouchers/{uuid}/correct` opens a draft correction, approved like any voucher. How much is paid is `settlement`, not `status`.

## Parts we send the vendor

A PO line can need our own parts at the vendor, such as parts they build into what they sell back. `POST /issued_parts` with the PO line's uuid as `order_line_uuid`, `inventory_line_uuid` and `quantity` reserves them; ship them on a release with `POST /releases` naming `purchase_order_uuid` and the issue's `allocation_uuids`. When the line is received, the shipped parts are consumed, or put back per `PATCH /issued_parts/{uuid}` (`quantity_to_issue`, `quantity_to_put_back`); `POST /issued_parts/{uuid}/put_back` returns shipped parts to inventory. The same family holds what a repair order issues, so one list (`GET /issued_parts`) answers what we have out at vendors.

## Vendor returns

A vendor return (`RTV-`) sends received parts back to the vendor they were bought from. `POST /rejections/{uuid}/return` makes one from a rejected unit (with `replace: true` it also orders a replacement line); other ways of opening one are web-only. The return reserves the units; ship them with `POST /releases` naming `purchase_order_uuid` and the return's allocations. `POST /vendor_returns/{uuid}/credit` makes a draft vendor credit (a voucher with `kind: credit`) for what went back and was already billed; approve it to take it off what we owe. `POST /vendor_returns/{uuid}/close` finishes the return.

## Vendor exchange cores

Receiving an `exchange` PO line opens a vendor exchange (`VEX-`, `/vendor_exchanges`): we owe the vendor a core. It is `open` until the core ships back on a release from the purchase order (`core_shipped`), then `closed` when settled. Reserving the core unit to the exchange is web-only; once reserved, it ships on `POST /releases` like any PO release. `POST /vendor_exchanges/{uuid}/close` settles it; `/cancel` calls it off before any core ships.

## Related guides

- [Selling](selling.md): the sales order a purchase often serves
- [Repair](repair.md): repair orders, which vendors return rather than sell
- [Stock](stock.md): what a receipt makes
- [Money](money.md): vouchers, payables and posting
