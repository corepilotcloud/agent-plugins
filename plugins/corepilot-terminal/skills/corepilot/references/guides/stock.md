# Inventory: inventory codes, inventory lines and how units move

Inventory is held as **inventory lines** (`INVL-`, `/inventory_lines`): one line per unit or lot, carrying the part, the condition code, the warehouse and location, the quantity on hand and what it cost. Every line belongs to an **inventory code** (`/inventory_codes`), which says who owns the inventory filed there and how it is costed. A line is only ever born at a receipt and only ever leaves through a verb: a shipment, an issue, a scrap or a count. Orders claim lines through **allocations**; problems hold them back through **protection** and **rejections**. The `INVL-` prefix is a default an account can change.

Every path below is under `/api/v1`.

## Inventory codes: who owns it and how it is costed

A code reads as three facets: `owner_company` (a company, or `null` when it is ours), `custody` (`true` when it is held for its owners and never for sale) and `cost_pool` (`null`, or the pool's `acquisition_cost_cents`, `remaining_cost_cents`, `chargeout_rate`, `acquired_on`, `funded_cents` and `parent`).

`POST /inventory_codes` with `code`, `name` and a `kind` preset, plus that preset's own terms:

| `kind` | Sets | How it is costed |
|---|---|---|
| `unit_costed` | Ours, for sale | Each line carries its own cost, relieved when it ships |
| `cost_pool` | Ours, with a `cost_pool` | The lot's cost (`acquisition_cost_cents`) sits in a pool, recovered at `chargeout_rate` as parts sell |
| `consignment` | `owner_company` the consignor (`owner_company_uuid`), for sale | Each sale accrues the consignor's share at the consignment's `rate`, settled on a consignor statement |
| `custody` | `custody: true` | Held for others: a customer's unit in for repair or a vendor's we lease. Not ours to sell and carried at no value; only an order for the owning customer can reserve a customer's unit, and nothing reserves a leased one |

A consignment can also hold a cost pool: its `owner_company` is set and its `cost_pool` is not null. Investors and consignors take their shares through `/inventory_participations` (`inventory_code_uuid`, `company_uuid`, `rate`); what they are owed is settled as in [money](money.md).

The pool verbs: `POST /inventory_codes/{uuid}/add_cost_pool` gives an active consignment a pool of its own; `/fund_from_parent` moves cost into a sub-pool from its parent; `/write_off` writes off cost a pool will not recover; `/bill_unrecovered_cost` charges what a pooled consignment has not recovered against the consignor's share. `/adjust_value` restates an inventory costed at sale (a pool or a consignment) as a whole; a unit-costed one adjusts value line by line instead.

## How stock comes in

Every way in makes a receipt (`RCT-`), and each received receipt line makes an inventory line; where the unit has a cost of ours, the receipt posts it to the ledger:

- **A purchase order**: `POST /purchase_orders/{uuid}/create_receipt`, then `POST /receipts/{uuid}/receive` ([buying](buying.md)).
- **A repair order**: the same two steps; the repaired unit comes back as a successor line with the repair capitalized ([repair](repair.md)).
- **A customer return, an exchange core, or a customer's unit for repair**: `POST /customer_returns/{uuid}/create_receipt`, `/customer_exchanges/{uuid}/create_receipt` or `/sales_orders/{uuid}/create_receipt`, then `POST /receipts/{uuid}/receive`.
- **An import**: an inventory-lines spreadsheet on `POST /imports` (see `GET /import_types`), checked with `/check` and written with `/apply`; its lines land on one receipt belonging to the import, and a row with no received date takes the import's opening-balance date.
- **By hand**: `POST /inventory_lines` with `part_uuid`, `condition_uuid`, `quantity`, `acquisition_cost_cents`, and optionally `inventory_code_uuid`, `warehouse_uuid`, `serial_number` and `received_on`. This is a unit found or counted with no source document; it lands on a receipt of its own, already received. Without `inventory_code_uuid` it goes to the account's default inventory.

Receipt lines carry the trace documents that travel with the unit: trace (`trace_type`, `trace_source`), the 8130-3 or equivalent tag (`tag_number`, `tagged_by`, `tagged_on`, `certificate_number`), serial and condition. `PATCH /inventory_lines/{uuid}` corrects trace, tag and location afterwards; quantity, cost, inventory and owner each change only through their own verb.

## Reserving stock

An allocation (`/allocations`) reserves a quantity of one supply to one demand. The supply is an inventory line on hand, or an inbound purchase order or repair order line. The demand is a sales order line, a purchase order issue or a repair order issue (`POST /allocations`), or a repair order line or vendor return line, which reserve their unit when they are created. On the line, `quantity_reserved` is how much is reserved and `quantity_available` is what is left to claim.

An allocation refuses a unit that is protected, inactive, torn down into a pool, another customer's property, or consigned where the demand may not take consigned units. `live` → `staged` (on an unshipped release) → `consumed` (shipped or issued).

## Protection and rejections

A **protected** line stays on hand but cannot be reserved: an inspection hold, missing trace documents, a unit kept for tooling (`/protection_reasons`). A line is protected at receiving (`protected: true` with `protection_reason_uuid` on the receipt line) or by a rejection; protecting a line already on the shelf is web-only. `POST /inventory_lines/{uuid}/release_protection` lifts it, and refuses while a rejection is open.

A **rejection** (`REJ-`) quarantines a unit for a problem: `POST /inventory_lines/{uuid}/reject` with `reason_uuids` and a `note`. An open rejection protects the unit and blocks releasing it. It resolves by `put_back`, `scrap` or `return` (to the vendor), or by being sent out on a repair order (web-only); `cancel` withdraws it. See [repair](repair.md).

## Tools and calibration

A part marked `tool` is kept as a tool; `calibration_required` and `calibration_interval_months` say whether and how often it is calibrated. A warehouse with `tool_crib: true` is where tools are kept. Each tool line reads `calibration_state`: `current`, `due_soon` (within 30 days), `overdue`, `uncalibrated` (never calibrated) or `not_required`.

`POST /calibrations` with `inventory_line_uuid`, `due_on`, `result` (`passed`, `out_of_tolerance`, `failed`), `certificate_number` and `performed_on` records a calibration on a tool that is on hand; the line's `calibration_due_on` follows the latest one. A tool sent out for calibration goes on a repair order like any unit, and the calibration result is entered on its receipt line when it comes back.

## Warehouses and conditions

`/warehouses` are where stock sits; each names the `tax_origin` sales ship from ([money](money.md)). Locations inside a warehouse are referenced by `bin_uuid`. `/conditions` is the account's roster of condition codes (NE, OH, SV, AR, …), each with the trade's `standard_code` grade it is (FN, NE, NS, OH, RP, IN, SV, AR, BER), which inventory filters by (`standard_code[]`).

## How stock goes out

- **Shipped on a release** from a sales order: the allocation is consumed and the units' cost leaves inventory ([selling](selling.md)).
- **Shipped back to a vendor** on a purchase order release: a vendor return or an exchange core ([buying](buying.md)).
- **Sent to a repair shop**: the unit stays on our books while at the vendor, and is retired and replaced by its successor when it comes back.
- **Issued to a job** (`/issued_parts`, whose `order` is the purchase or repair order): shipped to the vendor on a release but kept on our books until the order line it serves is received, when it is consumed or put back.
- **Scrapped** through a rejection, its remaining cost written off.
- **Counted out**: `POST /inventory_lines/{uuid}/adjust_quantity` with the new `quantity_on_hand` and a `note`. `POST /inventory_lines/{uuid}/adjust_value` restates a unit's `acquisition_cost_cents` or `repair_cost_cents`.

A line with nothing left on hand stays in the books with `status: open`. `POST /inventory_lines/{uuid}/deactivate` hides it from lists and from new reservations; `/activate` brings it back. A unit torn down into a cost pool reads `status: converted`.

## Related guides

- [Selling](selling.md): allocating and shipping stock
- [Buying](buying.md): receiving it
- [Repair](repair.md): repair, issues and rejections
- [Money](money.md): what each movement posts
