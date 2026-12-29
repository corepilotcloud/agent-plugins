# Repair: sending units to a repair shop and back

A **repair order** (`RO-`) sends units to a vendor for repair, overhaul, test or calibration, and brings them back. Unlike a purchase order, nothing is bought outright: the unit is ours (or a customer's) before and after, and what the vendor bills is the work. The chain is a repair order with its lines, **issues** of our parts the shop will use, a **release** (`RLS-`) that ships the units out, a **receipt** (`RCT-`) that checks them back in, and a **voucher** (`VCH-`) for the shop's bill. A repair line on a sales order runs the same chain for a customer's own unit. The prefixes are defaults an account can change.

Every path below is under `/api/v1`. Each write answers the record with its `actions`, the verbs it allows next.

## The chain

1. **Open the repair order.** `POST /repair_orders` with `vendor_uuid`, `currency_code`, `initial_promise_on` and the shop's `vendor_quote_number`. It starts `draft`.

2. **Add a line per unit.** `POST /repair_orders/{repair_order_uuid}/lines` with `supply_uuid` (the inventory line going to the shop), `repair_service_uuid` (from `/repair_services`: overhaul, repair, test, calibration and so on), `quantity`, `estimated_unit_cost_cents`, `external_notes` (the notes to shop, printed under the line on the repair order), `internal_notes` (never printed), and what should come back: `expected_part_uuid` (when the part number changes, as on a modification) and `expected_condition_uuid` (such as `OH` after an overhaul). Naming the supply reserves that unit to the line. A line can also carry a charge (`charge_uuid`) the shop bills beside the work. Tearing a unit down into a cost pool is a web-only kind of line.

3. **Issue parts for the job, if any.** `POST /issued_parts` with the repair order line's uuid as `order_line_uuid`, `inventory_line_uuid` and `quantity` reserves our parts for the shop to use on that unit. Its `stage` reads `pending`, `allocated`, `at_vendor`, then `settled`.

4. **Ship to the shop.** `POST /releases` with `repair_order_uuid` and the `allocation_uuids` of the lines' units and any issued parts; the release goes to the order's `ship_to_address`. Pick, verify and ship it as in [selling](selling.md) (`/releases/{uuid}/pick`, `/verify`, `/ship`). The first shipped release moves the order `draft` → `at_vendor`.

   A repair release is a shipment, not a sale: the unit stays in inventory, still reserved to its line, and reads as at the vendor because its reservation sits on a shipped release. Issued parts are handled the same way until the repaired unit comes back.

5. **Price the work.** When the shop quotes or bills, set `final_unit_cost_cents` on each line with `PATCH /repair_orders/{repair_order_uuid}/lines/{uuid}`. Receiving refuses a line without it.

6. **Receive the unit back.** `POST /repair_orders/{uuid}/create_receipt` makes a receipt with a line per unit still at the vendor (`201`), or adds to the order's open receipt (`200`). Each receipt line starts from the expected part and condition and the unit's own inventory, warehouse, serial and owner; correct it with `PATCH /receipts/{receipt_uuid}/lines/{uuid}` from the shop's trace documents (`condition_uuid`, `tag_number`, `tagged_by`, `tagged_on`, `certificate_number`, and for a tool `calibration_due_on`, `calibration_result`, `calibration_certificate_number`). Then `POST /receipts/{uuid}/receive`.

   Receiving retires the unit that went out and makes a successor inventory line (`INVL-`) whose cost is the old unit's cost plus the repair. An order that reserved the repair order line as inbound supply (a sales order line can, see [selling](selling.md)) has that reservation moved to the successor, unless the successor arrives protected. Issued parts are consumed into the job, or put back per the issue's plan (`PATCH /issued_parts/{uuid}` with `quantity_to_issue` and `quantity_to_put_back`); `POST /issued_parts/{uuid}/put_back` returns shipped parts to inventory at any point.

7. **Enter the shop's bill.** `POST /repair_orders/{uuid}/voucher` makes a draft voucher from what was received and not yet vouchered, plus the order's charge lines. Set the shop's `invoice_number` and `invoice_date` with `PATCH /vouchers/{uuid}`, then `POST /vouchers/{uuid}/approve`, and pay it as in [buying](buying.md).

## Statuses

- **Repair order**: `draft` → `at_vendor` → `received`, or `cancelled`. It turns `received` when every unit has come back or been settled; there is no close verb. Unshipping a release puts it back to `draft` once no line is at the vendor. `POST /repair_orders/{uuid}/cancel` works only on a `draft` order, and refuses while another order holds a reservation against its lines or issued parts are still reserved.
- **Repair order issue** `stage` follows the parts: reserved (`allocated`), shipped (`at_vendor`), then `settled` once every part is consumed or put back.

## Customer repairs on a sales order

A sales order line with `request_type: "repair"` repairs the customer's own unit, its terms under `repair`: `{ "service_uuid": …, "expected_unit_serial": …, "expected_unit_condition_uuid": … }` when written, and the same facts as stubs, with the unit's custody, when read. The line's `repair.custody_status` follows that unit:

| `custody_status` | What has happened |
|---|---|
| `in_custody` | Not sent out yet: the customer's unit is due in or held with us |
| `at_repair` | The customer's unit is at the repair shop |
| `repaired` | Back from the repair shop and not yet shipped to the customer |
| `returned` | The repaired unit has shipped back to the customer |
| `cancelled` | The repair was called off |

`POST /sales_orders/{uuid}/create_receipt` opens the receipt for the customer's unit, received with `POST /receipts/{uuid}/receive`; `POST /sales_orders/{uuid}/lines/{uuid}/add_to_repair_order` puts it on a repair order. The unit is received into the account's managed-repair inventory as the customer's property and held for that line. From there the API carries the rest: the repair order ships, is received back as in steps 4–6, and the successor unit is reserved to the sales order line, which reads `repaired`. Release and ship it on the sales order as in [selling](selling.md); shipping it home moves the line to `returned`. Bill the work on the release's invoice like any sale.

## Rejections

A unit in stock found wrong (wrong part number, condition or trace documents) is held back with `POST /inventory_lines/{uuid}/reject` (`reason_uuids` from `/rejection_reasons`, and a `note`), which makes a rejection (`REJ-`) and protects the unit from sale. Rejecting a receipt line before it is received is web-only. A rejection stays `open` until one decision resolves it:

- `POST /rejections/{uuid}/put_back`: back into stock as usable, optionally with a new `condition_uuid`
- `POST /rejections/{uuid}/scrap`: scrapped, its remaining cost written off
- `POST /rejections/{uuid}/return`: back to the vendor it was bought from, on a vendor return; only a unit received on a purchase order can go this way, and `replace: true` also orders a replacement (see [buying](buying.md))
- `POST /rejections/{uuid}/add_to_repair_order`: out on a repair order; the rejection's `resolution` then reads `added_to_repair_order`

`POST /rejections/{uuid}/cancel` withdraws an open rejection and lifts the hold it placed.

## Related guides

- [Buying](buying.md): vouchers, payments and vendor returns
- [Selling](selling.md): releases and repair lines on a sales order
- [Stock](stock.md): successor units, protection and tools
- [Money](money.md): how the repair cost posts to accounting
