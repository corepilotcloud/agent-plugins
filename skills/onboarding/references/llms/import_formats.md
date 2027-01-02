# CorePilot API: Import formats

Base URL: `/api/v1`. Sending an import: [`/llms/imports.md`](imports.md); the same columns as data: `GET /import_types` ([`/llms/import_types.md`](import_types.md)).

An import's rows arrive on `POST /imports` as a file (`.xlsx`, `.xls`, `.csv`, `.tsv` or `.jsonl`), pasted `text`, or `rows`. JSONL is the bulk form: one JSON object per line, keyed by the type's column keys below, each value a string, number, boolean or null, and a row's number is its line. `rows` is the same rows sent inline, a JSON array of those objects. Both are mapped by their keys alone, and the import refuses a key that is no column, or a line that isn't an object, before it stores anything: a file's by its line number, `rows`' at `/rows/<i>/<key>`. A spreadsheet's header row is matched to the columns by key, label or alias, each lowercased with every run of other characters read as `_`. Each type's row is also a schema in `/openapi.json`, named below.

A `quantity` column takes a number with at most two decimal places; one with more is a problem on its row.

## References

A column with a Reference finds its record by the name or code the record goes by, in any case. One whose Reference says "or its ID in another system" (a manufacturer, a classification, a product line, a unit of measure, an applicability, a sales channel, a company, a payment term, a freight term, a ship via, a carrier, a segment, an account owner, a contact role, a facility, a ledger account, a part, a condition, an inventory code, a warehouse, a bin, a protection reason, a rejection reason, a lead time, a repair service, a work order template, a skill, an employee, a publication, a work station, a work order gate, a delay reason, a removal priority, a supply status, a disposition, an inspection compliance, an NDT quantity status, a contact, a buyer, a salesperson, a lost reason, a charge, a no quote reason, a sales order, a sales order line, a purchase order line, a repair order line, a member, a purchase order, a repair order, a shipment, a shipment line, an assignee, a return reason, a customer return, a customer return line, and an organization) first finds the record by its ID in the system the row's IDs come from: the import's `external_system` option, or the row's own `external_system` where the type takes one. A value that finds nothing is a problem, unless the column adds the record when missing or the import's `value_mappings` match it to one or leave it blank.

## Source fields

A migration (`migrating: true`) keeps what the source system held that no column takes, beside the record each row imports: a file's cells under headers no column maps, and a JSONL line's `source` object. An import that doesn't migrate refuses `source`. A row keeps at most 200 such fields, each at most 2,000 characters; a row past either is a problem to fix, never cut. Each row of `GET /imports/{uuid}/lines` reads them as `source`, and once applied the record's own `source_fields` does, rewritten by each rerun of its ID.

## Blank cells

In an import that doesn't migrate, a blank cell leaves the record's value as it is. In a migration, a record the migration imported (or CorePilot made in the source system) takes the source's final state: a blank or `null` cell in a column the file carries clears the value, unless the record can't go without one, which it then keeps. A record CorePilot already held, which the migration found by its name or number, keeps every value CorePilot holds and takes the row's only where CorePilot's is blank, on every rerun. A list column (applicability, segments, roles) only adds. A JSONL file or `rows` carries a column when any of its rows has the key; a spreadsheet, when its header row maps one. On an inventory line, a blank clears only what a rerun edits: Quantity, Inventory code, Unit cost, Unit repair cost, Owner and Protection reason keep their values, and a serialized part's unit keeps its Serial number.

## Parts

- `import_type`: `parts`
- Row schema: `PartImportRow`
- Key column: `part_number`
- Migrates: yes, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `part_number` | Part number | string | yes |  | `pn`, `part`, `part_no`, `partnumber`, `mpn` | `CFM56-3-BLADE` |
| `description` | Description | string | no |  | `desc`, `keyword`, `nomenclature`, `name` | `HPT turbine blade stage 1` |
| `manufacturer` | Manufacturer | string | no | a manufacturer, or its ID in another system, added when missing | `mfg`, `mfr`, `oem`, `make`, `brand`, `mfr_name`, `mfg_name` | `CFM International` |
| `classification` | Classification | string | no | a classification, or its ID in another system, added when missing | `class`, `category`, `part_classification`, `type`, `part_class` | `Rotable` |
| `product_line` | Product line | string | no | a product line, or its ID in another system, added when missing |  |  |
| `measurement_unit` | Unit of measure | string | no | a unit of measure, or its ID in another system | `uom`, `unit`, `um`, `measurement_unit_code` | `EA` |
| `applicabilities` | Applicability | list | no | an applicability, or its ID in another system, added when missing | `applicability`, `aircraft`, `platform`, `applications` | `737NG; A320ceo` |
| `hidden_sales_channels` | Hidden from sales channels | list | no | a sales channel, or its ID in another system | `hidden_sales_channel`, `hidden_from_marketplaces`, `hidden_marketplaces`, `hidden_marketplace`, `hide_from_services`, `hidden_from` |  |
| `ata_chapter` | ATA chapter | string | no | an ATA chapter | `ata`, `chapter` | `72` |
| `country_of_origin` | Country of origin | string | no | a country | `country`, `origin`, `coo` | `US` |
| `nsn` | NSN | string | no |  | `national_stock_number`, `niin` | `2840-01-234-5678` |
| `serialized` | Serialized | boolean | no |  | `serial`, `serialised`, `sn_tracked` | `yes` |
| `shelf_life_months` | Shelf life (months) | integer | no |  | `shelf_life` |  |
| `lead_time_days` | Lead time (days) | integer | no |  | `lead_time` |  |
| `preferred_vendor` | Preferred vendor | string | no | a company, or its ID in another system | `preferred_supplier` |  |
| `life_limited` | Life limited | boolean | no |  |  |  |
| `inspection_required` | Inspection required | boolean | no |  |  |  |
| `hot` | Hot part | boolean | no |  | `hot_part` |  |
| `pma` | PMA | boolean | no |  | `pma_part`, `pma_material` |  |
| `tool` | Tool | boolean | no |  |  |  |
| `tool_kit` | Tool kit | boolean | no |  |  |  |
| `kit` | Kit | boolean | no |  |  |  |
| `weight` | Weight | decimal | no |  | `net_weight` |  |
| `weight_unit` | Weight unit | string | no | a unit of measure, or its ID in another system | `weight_units` |  |
| `length` | Length | decimal | no |  |  |  |
| `width` | Width | decimal | no |  |  |  |
| `height` | Height | decimal | no |  |  |  |
| `dimension_unit` | Dimension unit | string | no | a unit of measure, or its ID in another system | `dimension_units` |  |
| `hazmat` | Hazmat | boolean | no |  | `haz_mat` |  |
| `un_number` | UN number | string | no |  | `hazmat_id`, `haz_mat_id` |  |
| `hazmat_class` | Hazmat class | string | no |  | `haz_mat_class_div` |  |
| `hazmat_shipping_name` | Proper shipping name | string | no |  | `proper_ship_name` |  |
| `export_controlled` | Export controlled | boolean | no |  | `export_control` |  |
| `eccn` | ECCN | string | no |  | `export_control_classification_number` |  |
| `usml_category` | USML category | string | no |  | `itar` |  |
| `hts_code` | HTS code | string | no |  | `hs_code` |  |
| `keywords` | Keywords | string | no |  | `tags`, `search_terms` |  |
| `notes` | Notes | string | no |  | `comments`, `remarks`, `internal_comments` |  |
| `active` | Active? | boolean | no |  | `is_active` |  |
| `version` | Version | string | no |  | `lock_version`, `exported_version` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `product_line`: whose equipment the part is for

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"part_number":"CFM56-3-BLADE","description":"HPT turbine blade stage 1","manufacturer":"CFM International","classification":"Rotable","measurement_unit":"EA","applicabilities":"737NG; A320ceo","ata_chapter":"72","country_of_origin":"US","nsn":"2840-01-234-5678","serialized":"yes","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Companies

- `import_type`: `companies`
- Row schema: `CompanyImportRow`
- Key column: `name`
- Migrates: yes, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `name` | Name | string | yes |  | `company`, `company_name`, `account_name`, `customer_name`, `vendor_name` | `Aero Precision (UK)` |
| `trading_name` | Name on documents | string | no |  | `dba`, `doing_business_as` | `Aero Precision` |
| `legal_name` | Legal name | string | no |  | `registered_name` | `Aero Precision Ltd` |
| `code` | Account code | string | no |  | `account_number`, `account_no`, `account`, `company_code` | `AEROUK` |
| `cage_code` | CAGE code | string | no |  | `cage` | `K0421` |
| `type` | Type | string | no |  | `accounting_type`, `account_type`, `roles` | `Both` |
| `customer` | Customer? | boolean | no |  | `is_customer` |  |
| `vendor` | Vendor? | boolean | no |  | `is_vendor`, `supplier` |  |
| `customer_payment_term` | Customer payment terms | string | no | a payment term, or its ID in another system | `customer_terms`, `account_terms` | `NET30` |
| `vendor_payment_term` | Vendor payment terms | string | no | a payment term, or its ID in another system | `vendor_terms` | `NET30` |
| `customer_currency` | Customer currency | string | no | a currency |  | `GBP` |
| `vendor_currency` | Vendor currency | string | no | a currency |  | `GBP` |
| `credit_limit` | Credit limit | decimal | no |  |  | `50000` |
| `credit_hold` | Credit hold? | boolean | no |  | `on_credit_hold`, `temporary_credit_hold` |  |
| `shipping_instructions` | Shipping instructions | string | no |  | `ship_instructions`, `shipping_notes` |  |
| `customer_freight_term` | Customer freight terms | string | no | a freight term, or its ID in another system | `customer_ship_terms` |  |
| `preferred_ship_via` | Preferred ship via | string | no | a ship via, or its ID in another system | `ship_via`, `preferred_ship_method`, `ship_method` |  |
| `freight_account` | Freight account | string | no |  | `preferred_ship_account`, `shipping_account_number`, `carrier_account` |  |
| `freight_carrier` | Freight carrier | string | no | a carrier, or its ID in another system | `freight_account_carrier`, `carrier_account_carrier` |  |
| `resale_certificate` | Resale certificate | string | no |  | `resale_number`, `resale_exemption`, `resale_certificate_number` |  |
| `approved_for` | Approved for | string | no |  | `approval`, `vendor_approval` |  |
| `segments` | Segments | list | no | a segment, or its ID in another system, added when missing | `segment` | `Airline; MRO` |
| `account_owner` | Account owner | string | no | an account owner, or its ID in another system | `owner` |  |
| `tax_id` | Tax ID | string | no |  | `ein`, `vat_number`, `tin`, `vat_tax_id` |  |
| `website` | Website | string | no |  | `url`, `web` | `aeroprecision.co.uk` |
| `phone` | Phone | string | no |  | `telephone`, `phone_number` |  |
| `fax` | Fax | string | no |  | `fax_number` |  |
| `email_address` | Email address | string | no |  | `email` |  |
| `notes` | Notes | string | no |  | `comments`, `remarks` |  |
| `active` | Active? | boolean | no |  | `is_active` |  |
| `shipping_street` | Shipping street | string | no |  | `shipping_address` | `12 Apron Way` |
| `shipping_city` | Shipping city | string | no |  |  | `Bristol` |
| `shipping_region` | Shipping state or region | string | no |  | `shipping_state`, `shipping_state_province`, `shipping_province` |  |
| `shipping_postal_code` | Shipping postal code | string | no |  | `shipping_zip`, `shipping_zip_code`, `shipping_zip_postal_code`, `shipping_postcode` | `BS34 7QW` |
| `shipping_country` | Shipping country | string | no | a country |  | `GB` |
| `billing_street` | Billing street | string | no |  | `billing_address` |  |
| `billing_city` | Billing city | string | no |  |  |  |
| `billing_region` | Billing state or region | string | no |  | `billing_state`, `billing_state_province`, `billing_province` |  |
| `billing_postal_code` | Billing postal code | string | no |  | `billing_zip`, `billing_zip_code`, `billing_zip_postal_code`, `billing_postcode` |  |
| `billing_country` | Billing country | string | no | a country |  |  |
| `version` | Version | string | no |  | `lock_version`, `exported_version` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `type` takes `Customer`, `Vendor` or `Both`
- `approved_for` takes `Purchase orders`, `Repair orders` or `Both`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"name":"Aero Precision (UK)","trading_name":"Aero Precision","legal_name":"Aero Precision Ltd","code":"AEROUK","cage_code":"K0421","type":"Both","customer_payment_term":"NET30","vendor_payment_term":"NET30","customer_currency":"GBP","vendor_currency":"GBP","credit_limit":"50000","segments":"Airline; MRO","website":"aeroprecision.co.uk","shipping_street":"12 Apron Way","shipping_city":"Bristol","shipping_postal_code":"BS34 7QW","shipping_country":"GB","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Contacts

- `import_type`: `contacts`
- Row schema: `ContactImportRow`
- Key column: `email_address`
- Migrates: yes, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `company` | Company | string | no | a company, or its ID in another system | `company_name`, `account`, `account_name`, `organization` | `Aero Precision (UK)` |
| `first_name` | First name | string | no |  | `first`, `given_name` | `Dana` |
| `last_name` | Last name | string | yes |  | `last`, `surname`, `family_name` | `Reyes` |
| `full_name` | Full name | string | no |  | `name`, `contact`, `contact_name` |  |
| `email_address` | Email address | string | no |  | `email`, `e_mail` | `dana@aeroprecision.co.uk` |
| `title` | Title | string | no |  | `job_title`, `position` | `Purchasing manager` |
| `department` | Department | string | no |  | `dept` |  |
| `salutation` | Salutation | string | no |  | `prefix` |  |
| `phone` | Phone | string | no |  | `telephone`, `phone_number`, `work_phone` |  |
| `mobile` | Mobile | string | no |  | `cell`, `mobile_phone` |  |
| `fax` | Fax | string | no |  | `fax_number` |  |
| `birthdate` | Birthdate | date | no |  | `birthday`, `date_of_birth` |  |
| `roles` | Roles | list | no | a contact role, or its ID in another system, added when missing | `role`, `contact_roles` | `Purchasing; AOG Desk` |
| `primary` | Primary contact | boolean | no |  | `is_primary` | `yes` |
| `receives_invoices` | Receives invoices? | boolean | no |  | `finance_contact`, `invoice_contact`, `billing_contact` |  |
| `notes` | Notes | string | no |  | `comments`, `remarks` |  |
| `active` | Active? | boolean | no |  | `is_active` |  |
| `version` | Version | string | no |  | `lock_version`, `exported_version` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"company":"Aero Precision (UK)","first_name":"Dana","last_name":"Reyes","email_address":"dana@aeroprecision.co.uk","title":"Purchasing manager","roles":"Purchasing; AOG Desk","primary":"yes","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Company addresses

- `import_type`: `company_addresses`
- Row schema: `CompanyAddressImportRow`
- Key column: `street`
- Imported into a company when it sends its `host_uuid`, and its rows then carry no `company`; with none, each row names its company in `company`
- Migrates: yes, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `company` | Company | string | yes | a company, or its ID in another system | `company_name`, `account`, `account_name` | `Aero Precision (UK)` |
| `label` | Label | string | no |  | `ship_to_code`, `ship_to_name`, `address_label`, `site_name` | `Hangar 4` |
| `attn` | Attention | string | no |  | `attention`, `recipient` |  |
| `street` | Street | string | yes |  | `address`, `street_address` | `12 Apron Way` |
| `city` | City | string | no |  | `town` | `Bristol` |
| `region` | State or region | string | no |  | `state`, `province`, `state_province` |  |
| `postal_code` | Postal code | string | no |  | `zip`, `zip_code`, `postcode` | `BS34 7QW` |
| `country` | Country | string | no | a country | `country_code` | `GB` |
| `shipping` | Shipping? | boolean | no |  | `ship_to`, `is_shipping` | `yes` |
| `billing` | Billing? | boolean | no |  | `bill_to`, `is_billing` |  |
| `active` | Active? | boolean | no |  | `is_active` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"company":"Aero Precision (UK)","label":"Hangar 4","street":"12 Apron Way","city":"Bristol","postal_code":"BS34 7QW","country":"GB","shipping":"yes","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Facilities

- `import_type`: `facilities`
- Row schema: `FacilityImportRow`
- Key column: `label`
- Migrates: yes, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `label` | Label | string | yes |  | `facility`, `facility_name`, `location`, `location_name` | `Fort Worth` |
| `attn` | Attention | string | no |  | `attention`, `recipient` |  |
| `street` | Street | string | no |  | `address`, `street_address` | `4400 Cargo Rd` |
| `city` | City | string | no |  | `town` | `Fort Worth` |
| `region` | State or region | string | no |  | `state`, `province`, `state_province` | `TX` |
| `postal_code` | Postal code | string | no |  | `zip`, `zip_code`, `postcode` | `76106` |
| `country` | Country | string | no | a country | `country_code` | `US` |
| `shipping` | Shipping? | boolean | no |  | `ships_from`, `is_shipping` | `yes` |
| `active` | Active? | boolean | no |  | `is_active` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"label":"Fort Worth","street":"4400 Cargo Rd","city":"Fort Worth","region":"TX","postal_code":"76106","country":"US","shipping":"yes","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Warehouses

- `import_type`: `warehouses`
- Row schema: `WarehouseImportRow`
- Key column: `warehouse`
- Migrates: yes, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `warehouse` | Warehouse | string | yes |  | `warehouse_name`, `whse`, `wh` | `Main hangar` |
| `warehouse_code` | Warehouse code | string | no |  | `whse_code`, `wh_code` | `MAIN` |
| `tool_crib` | Tool crib? | boolean | no |  |  |  |
| `facility` | Facility | string | no | a facility, or its ID in another system | `facility_name`, `facility_label` | `Fort Worth` |
| `bin` | Bin | string | no |  | `bin_name`, `bin_code`, `location`, `location_name`, `location_code`, `loc` | `A-1` |
| `bin_description` | Bin description | string | no |  | `location_description` | `Rack A, shelf 1` |
| `hidden_sales_channels` | Hidden from sales channels | list | no | a sales channel, or its ID in another system | `hidden_sales_channel`, `hidden_from_marketplaces`, `hidden_marketplaces`, `hidden_marketplace`, `hide_from_services`, `hidden_from` |  |
| `version` | Version | string | no |  | `lock_version`, `exported_version` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"warehouse":"Main hangar","warehouse_code":"MAIN","facility":"Fort Worth","bin":"A-1","bin_description":"Rack A, shelf 1","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Bins

- `import_type`: `bins`
- Row schema: `BinImportRow`
- Key column: `name`
- Migrates: yes, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `facility` | Facility | string | no | a facility, or its ID in another system | `facility_name`, `facility_label` | `Fort Worth` |
| `name` | Bin | string | yes |  | `bin`, `bin_name`, `bin_code`, `location`, `location_name`, `location_code`, `loc` | `A-1` |
| `description` | Description | string | no |  | `bin_description`, `location_description` | `Rack A, shelf 1` |
| `held_from_sale` | Held back from sale? | boolean | no |  | `held_back`, `hold_from_sale` |  |
| `active` | Active? | boolean | no |  | `is_active` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"facility":"Fort Worth","name":"A-1","description":"Rack A, shelf 1","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Inventory codes

- `import_type`: `inventories`
- Row schema: `InventoryImportRow`
- Key column: `code`
- Migrates: yes, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |
| `code` | Code | string | yes |  | `inventory_code`, `owner_code` | `SKYWARD` |
| `name` | Name | string | no |  | `owner_code_name` | `Skyward consignment` |
| `type` | Type | string | no |  | `kind`, `code_type`, `owner_code_type` | `Consignment` |
| `internal_notes` | Internal notes | string | no |  | `comments`, `internal_comments` |  |
| `consignor` | Consignor | string | no | a company, or its ID in another system | `default_consignor` | `Skyward Components` |
| `share` | Consignor's share | decimal | no |  | `consignment_rate` | `80` |
| `consigned_on` | Consigned on | date | no |  | `consignment_start` |  |
| `remaining_cost` | Remaining cost | money | no |  | `opening_cost`, `lot_remaining_cost` |  |
| `chargeout_rate` | Chargeout rate | decimal | no |  | `chargeout` |  |
| `acquired_on` | Acquired on | date | no |  | `acquisition_date` |  |
| `investor_1` | Investor 1 | string | no | a company, or its ID in another system |  |  |
| `investor_1_share` | Investor 1's share | decimal | no |  |  |  |
| `investor_2` | Investor 2 | string | no | a company, or its ID in another system |  |  |
| `investor_2_share` | Investor 2's share | decimal | no |  |  |  |
| `inventory_acquisition_account` | Inventory – Acquisition account | string | no | a ledger account, or its ID in another system |  |  |
| `inventory_repair_account` | Inventory – Repair account | string | no | a ledger account, or its ID in another system |  |  |
| `cogs_acquisition_account` | COGS – Acquisition account | string | no | a ledger account, or its ID in another system |  |  |
| `cogs_repair_account` | COGS – Repair account | string | no | a ledger account, or its ID in another system |  |  |
| `revenue_account` | Sales Revenue account | string | no | a ledger account, or its ID in another system |  |  |
| `inventory_adjustment_account` | Inventory Adjustment account | string | no | a ledger account, or its ID in another system |  |  |
| `repair_expense_account` | Repair Expense account | string | no | a ledger account, or its ID in another system |  |  |
| `unbilled_expense_account` | Unbilled Expense account | string | no | a ledger account, or its ID in another system |  |  |
| `exchange_core_repair_account` | Exchange Core Repair account | string | no | a ledger account, or its ID in another system |  |  |
| `consignor_accrual_account` | Consignor Accrual account | string | no | a ledger account, or its ID in another system |  |  |
| `consignor_payable_account` | Consignor Payable account | string | no | a ledger account, or its ID in another system |  |  |
| `investor_accrual_account` | Investor Accrual account | string | no | a ledger account, or its ID in another system |  |  |
| `investor_payable_account` | Investor Payable account | string | no | a ledger account, or its ID in another system |  |  |
| `active` | Active? | boolean | no |  | `is_active` |  |
| `version` | Version | string | no |  | `lock_version`, `exported_version` |  |

- `type` takes `Unit-costed`, `Held for others`, `Consignment` or `Cost pool`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"code":"SKYWARD","name":"Skyward consignment","type":"Consignment","consignor":"Skyward Components","share":"80","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Inventory lines

- `import_type`: `inventory_lines`
- Row schema: `InventoryLineImportRow`
- Key column: `identifier`
- Migrates: yes, each row naming its record's ID in another system as `external_key`
- Compares: the count and `inventory_value`, in whole cents with no `currency_code`, as a migration's `totals` state them

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `identifier` | Inventory line | string | no |  | `inventory_line`, `invl` |  |
| `part_number` | Part number | string | yes | a part, or its ID in another system | `pn`, `part`, `part_no` | `CFM56-3-BLADE` |
| `description` | Description | string | no |  | `desc`, `keyword`, `nomenclature` | `HPT blade` |
| `serialized` | Serialized? | boolean | no |  |  |  |
| `measurement_unit` | Unit of measure | string | no | a unit of measure, or its ID in another system | `uom`, `unit` |  |
| `condition` | Condition | string | no | a condition, or its ID in another system | `condition_code`, `cond` | `SV` |
| `offered_condition` | Offered condition | string | no | a condition, or its ID in another system | `offered_cond`, `offered_as` |  |
| `quantity` | Quantity | quantity | no |  | `qty`, `quantity_on_hand` | `1` |
| `inventory` | Inventory code | string | no | an inventory code, or its ID in another system | `owner_code`, `inventory_code` | `MAIN` |
| `warehouse` | Warehouse | string | no | a warehouse, or its ID in another system | `whse`, `wh` | `MAIN` |
| `bin` | Bin | string | no | a bin, or its ID in another system | `location`, `loc`, `warehouse_location` | `A-1` |
| `sub_location` | Sub-location | string | no |  | `sublocation`, `shelf` |  |
| `serial_number` | Serial number | string | no |  | `serial`, `sn` | `SN-10442` |
| `batch_lot_number` | Batch/lot number | string | no |  | `batch_lot`, `lot`, `lot_number`, `batch`, `batch_number`, `serial_or_lot_number` |  |
| `unit_cost` | Unit cost | money | no |  | `acquisition_cost`, `cost`, `cost_per_unit` | `1250.00` |
| `unit_repair_cost` | Unit repair cost | money | no |  | `repair_cost` |  |
| `repair_type` | Repair type | string | no |  |  |  |
| `received_on` | Received on | date | no |  | `received_date`, `receipt_date`, `acquisition_date` | `2024-03-18` |
| `owner` | Owner | string | no | a company, or its ID in another system | `customer`, `owned_by_account` |  |
| `trace_type` | Trace type | string | no |  | `trace` | `Air carrier` |
| `tag_types` | Tag types | list | no |  | `tag_type`, `cert_type`, `certificate_type`, `tag_form`, `release_form` | `FAA 8130-3` |
| `trace_source` | Traced to | string | no |  | `source`, `obtained_from`, `last_operator` |  |
| `certificate_number` | Certificate number | string | no |  | `certificate`, `cert_number` |  |
| `tag_number` | Tag number | string | no |  | `tag` |  |
| `tagged_by` | Tagged by | string | no |  | `tag_agency` |  |
| `tagged_on` | Tagged on | date | no |  | `tag_date` |  |
| `tail_number` | Tail number | string | no |  | `tail` |  |
| `engine_serial_number` | Engine serial number | string | no |  | `esn`, `engine_serial` |  |
| `receiver_number` | Receiver number | string | no |  | `receiver` |  |
| `date_of_manufacture` | Date of manufacture | date | no |  | `manufactured_on`, `cure_date`, `dom`, `manufacture_date` |  |
| `shelf_life_expires_on` | Shelf life expires | date | no |  | `shelf_life_expiry` |  |
| `warranty_expires_on` | Warranty expires | date | no |  | `warranty_expiry`, `warranty_expr_date` |  |
| `time_since_new_hours` | Hours since new | decimal | no |  | `tsn`, `time_since_new` |  |
| `time_since_overhaul_hours` | Hours since overhaul | decimal | no |  | `tso`, `time_since_overhaul` |  |
| `cycles_since_new` | Cycles since new | integer | no |  | `csn` |  |
| `cycles_since_overhaul` | Cycles since overhaul | integer | no |  | `cso` |  |
| `time_limit_hours` | Hour limit | decimal | no |  | `time_limit` |  |
| `cycle_limit` | Cycle limit | integer | no |  |  |  |
| `protected` | Protected? | boolean | no |  | `on_hold` |  |
| `protection_reason` | Protection reason | string | no | a protection reason, or its ID in another system, added when missing | `protected_reason`, `hold_reason` |  |
| `rejected` | Rejected? | boolean | no |  |  |  |
| `rejection_reasons` | Rejection reasons | list | no | a rejection reason, or its ID in another system | `rejection_reason` |  |
| `rejection_note` | Rejection note | string | no |  | `inspection_notes` |  |
| `internal_notes` | Internal notes | string | no |  | `comments` |  |
| `listing_notes` | Listing notes | string | no |  |  |  |
| `version` | Version | string | no |  | `lock_version`, `exported_version` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `repair_type`: OEM, PMA parts, DER repair or PMA parts and DER repair

- `repair_type` takes `OEM`, `PMA parts`, `DER repair` or `PMA parts and DER repair`
- `trace_type` takes `Air carrier`, `Repair station`, `OEM`, `Distributor`, `Government` or `Other`
- `tag_types` takes any of `FAA 8130-3`, `EASA Form 1`, `UK CAA Form 1`, `TCCA Form One`, `CASA Form 1`, `CAAC Form AAC`, `Certificate of Conformance` or `Other`, separated by `;`, `,` or `|`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"part_number":"CFM56-3-BLADE","description":"HPT blade","condition":"SV","quantity":"1","inventory":"MAIN","warehouse":"MAIN","bin":"A-1","serial_number":"SN-10442","unit_cost":"1250.00","received_on":"2024-03-18","trace_type":"Air carrier","tag_types":"FAA 8130-3","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Alternates

- `import_type`: `alternates`
- Row schema: `AlternateImportRow`
- Key column: `part_number`
- Migrates: yes, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |
| `part_number` | Part number | string | yes | a part, or its ID in another system | `primary_part_number`, `inscor_primary_part_number`, `pn`, `part` | `CFM56-3-BLADE` |
| `alternate_part_number` | Alternate part number | string | yes | a part, or its ID in another system | `alternate`, `alternate_product`, `alternateproduct`, `inscor_alternateproduct`, `alternate_pn` | `CFM56-3-BLADE-B` |
| `kind` | Kind | string | no |  | `type`, `alternate_type` | `Supersession` |
| `interchangeability` | Interchangeable | string | no |  | `interchangeable`, `interchange` | `One way` |
| `relationship` | Relationship | string | no |  | `inscor_relationship`, `relation` | `Superseded by` |
| `relationship_other_side` | Relationship other side | string | no |  | `inscor_relationship_other_side`, `other_side`, `relationshipotherside` | `Is Interchangeable` |
| `authority` | Authority | string | no |  | `inscor_authority`, `authorized_by` | `OEM SB 72-0412` |
| `internal_notes` | Internal notes | string | no |  | `comments`, `internal_comments`, `notes` |  |
| `both_ways` | Both ways | boolean | no |  | `two_way`, `both_sides`, `create_records_for_both_sides` | `yes` |

- `kind` takes `Alternate` or `Supersession`
- `interchangeability` takes `Both ways`, `One way` or `None`
- `relationship` takes `Interchangeable`, `Not interchangeable`, `Superseded by` or `Supersedes`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"part_number":"CFM56-3-BLADE","alternate_part_number":"CFM56-3-BLADE-B","kind":"Supersession","interchangeability":"One way","relationship":"Superseded by","relationship_other_side":"Is Interchangeable","authority":"OEM SB 72-0412","both_ways":"yes","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Manifest lines

- `import_type`: `manifest_lines`
- Row schema: `ManifestLineImportRow`
- Key column: `uuid`
- Imported into a manifest: send its `host_uuid`
- Migrates: no

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `uuid` | Line ID | string | no |  | `line_id`, `manifest_line` |  |
| `line` | Line | integer | no |  |  |  |
| `part_number` | Part number | string | yes | a part, or its ID in another system | `pn`, `part`, `part_no` | `CFM56-3-BLADE` |
| `quantity` | Quantity | quantity | no |  | `qty`, `expected` | `1` |
| `condition` | Condition | string | no | a condition, or its ID in another system | `condition_code`, `cond` | `AR` |
| `serial_number` | Serial number | list | no |  | `serial`, `sn`, `serial_no`, `serials` | `SN-2201` |
| `description` | Description | string | no |  | `desc`, `nomenclature` | `HPT blade` |
| `warehouse` | Warehouse | string | no | a warehouse, or its ID in another system | `whse`, `wh` | `MAIN` |
| `bin` | Bin | string | no |  | `location`, `loc`, `warehouse_location` | `A-1` |
| `unit_price` | Unit price | money | no |  | `price` | `1250.00` |
| `price_effective_from` | Price date | date | no |  | `price_date`, `effective_from` |  |
| `note` | Note | string | no |  | `notes`, `remark`, `remarks` |  |
| `version` | Version | string | no |  | `exported_version` |  |

```jsonl
{"part_number":"CFM56-3-BLADE","quantity":"1","condition":"AR","serial_number":"SN-2201","description":"HPT blade","warehouse":"MAIN","bin":"A-1","unit_price":"1250.00"}
```

## Part prices

- `import_type`: `customer_part_prices`
- Row schema: `CustomerPartPriceImportRow`
- Key column: `uuid`
- Migrates: yes, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `uuid` | Price ID | string | no |  | `price_id` |  |
| `part_number` | Part number | string | yes | a part, or its ID in another system | `pn`, `part`, `part_no`, `partnumber` | `CFM56-3-BLADE` |
| `inventory_line` | Inventory line | string | no |  | `inventory_line_id`, `line` |  |
| `vendor_inventory_line` | Vendor inventory line | string | no |  | `vendor_inventory_line_id` |  |
| `request_type` | Type | string | no |  | `type`, `sale_type`, `kind` | `Outright` |
| `condition` | Condition | string | no | a condition, or its ID in another system | `condition_code`, `cond` | `OH` |
| `customer` | Customer | string | no | a company, or its ID in another system | `company`, `customer_name` |  |
| `company_segment` | Segment | string | no | a segment, or its ID in another system | `segment` |  |
| `sales_channel` | Sales channel | string | no | a sales channel, or its ID in another system |  |  |
| `minimum_quantity` | Min qty | integer | no |  | `min_qty`, `minimum`, `qty_break` | `1` |
| `unit_price` | Unit price | money | yes |  | `price`, `sell_price` | `1250.00` |
| `currency` | Currency | string | no | a currency | `currency_code` | `USD` |
| `effective_from` | In effect from | date | no |  | `from`, `starts` |  |
| `effective_until` | Until | date | no |  | `until`, `ends`, `expires` |  |
| `exchange_type` | Exchange type | string | no |  | `exchange` |  |
| `core_charge` | Core charge | money | no |  | `core_value` |  |
| `core_due_days` | Core due days | integer | no |  | `core_due`, `core_days` |  |
| `lease_rate_unit` | Lease rate unit | string | no |  | `rate_unit`, `rate_per` |  |
| `lease_minimum_days` | Lease minimum days | integer | no |  | `minimum_days` |  |
| `lease_included_hours` | Lease included hours | integer | no |  | `included_hours` |  |
| `lease_hour_fee` | Lease hour fee | money | no |  | `hour_fee`, `hourly_fee` |  |
| `lease_included_cycles` | Lease included cycles | integer | no |  | `included_cycles` |  |
| `lease_cycle_fee` | Lease cycle fee | money | no |  | `cycle_fee` |  |
| `lease_outright_price` | Lease outright price | money | no |  | `outright_price` |  |
| `lease_due_days` | Lease due days | integer | no |  | `due_back_days` |  |
| `lead_time` | Lead time | string | no | a lead time, or its ID in another system | `turn_time`, `tat`, `turnaround` |  |
| `notes` | Notes | string | no |  | `note`, `comments`, `remarks` |  |
| `active` | Active? | boolean | no |  | `is_active` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |
| `version` | Version | string | no |  | `exported_version` |  |

- `request_type` takes `Outright`, `Exchange` or `Lease`
- `exchange_type` takes `Cost plus` or `Flat rate`
- `lease_rate_unit` takes `Day`, `Week` or `Month`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"part_number":"CFM56-3-BLADE","request_type":"Outright","condition":"OH","minimum_quantity":"1","unit_price":"1250.00","currency":"USD","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Repair prices

- `import_type`: `customer_repair_prices`
- Row schema: `CustomerRepairPriceImportRow`
- Key column: `uuid`
- Migrates: yes, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `uuid` | Price ID | string | no |  | `price_id` |  |
| `part_number` | Part number | string | yes | a part, or its ID in another system | `pn`, `part`, `part_no`, `partnumber` | `CFM56-3-BLADE` |
| `repair_service` | Service | string | no | a repair service, or its ID in another system | `service`, `repair`, `repair_type` | `Overhaul` |
| `customer` | Customer | string | no | a company, or its ID in another system | `company`, `customer_name` |  |
| `company_segment` | Segment | string | no | a segment, or its ID in another system | `segment` |  |
| `minimum_quantity` | Min qty | integer | no |  | `min_qty`, `minimum`, `qty_break` | `1` |
| `unit_price` | Unit price | money | yes |  | `price`, `repair_price` | `4500.00` |
| `currency` | Currency | string | no | a currency | `currency_code` | `USD` |
| `effective_from` | In effect from | date | no |  | `from`, `starts` |  |
| `effective_until` | Until | date | no |  | `until`, `ends`, `expires` |  |
| `lead_time` | Lead time | string | no | a lead time, or its ID in another system | `turn_time`, `tat`, `turnaround` |  |
| `notes` | Notes | string | no |  | `note`, `comments`, `remarks` |  |
| `active` | Active? | boolean | no |  | `is_active` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |
| `version` | Version | string | no |  | `exported_version` |  |

- `repair_service`: Blank prices a repair of the part by any service

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"part_number":"CFM56-3-BLADE","repair_service":"Overhaul","minimum_quantity":"1","unit_price":"4500.00","currency":"USD","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Repair capabilities

- `import_type`: `repair_capabilities`
- Row schema: `RepairCapabilityImportRow`
- Key column: `part_number`
- Migrates: no

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `part_number` | Part number | string | yes | a part, or its ID in another system | `pn`, `part`, `part_no`, `partnumber` | `CFM56-3-BLADE` |
| `repair_service` | Service | string | yes | a repair service, or its ID in another system | `service`, `repair`, `repair_type`, `condition_code` | `Overhaul` |
| `active` | Active? | boolean | no |  | `is_active` | `yes` |
| `standard_turnaround_days` | Standard turnaround (days) | integer | no |  | `standard_turnaround`, `standard_tat`, `turnaround_days` | `21` |
| `work_order_template` | Linked template | string | no | a work order template, or its ID in another system | `template`, `linked_template`, `wo_template`, `work_order_template` |  |
| `customer` | Customer | string | no | a company, or its ID in another system | `customer_name`, `account` |  |
| `applies_at_opening` | Applies to new work orders | boolean | no |  | `apply_template_on_wo_creation`, `apply_on_wo_creation` |  |
| `prices_quote_lines` | Prices new quote lines | boolean | no |  | `apply_template_on_cq_line_creation`, `apply_on_cq_line_creation` |  |
| `copies` | Copies to work orders | list | no |  | `copy_from_template_to_work_order`, `copies_to_work_order` |  |
| `version` | Version | string | no |  | `exported_version` |  |

- `copies` takes any of `Header`, `Tasks`, `Work instructions`, `Materials`, `Tools`, `Publications`, `Files` or `None`, separated by `;`, `,` or `|`

```jsonl
{"part_number":"CFM56-3-BLADE","repair_service":"Overhaul","active":"yes","standard_turnaround_days":"21"}
```

## Work order tasks

- `import_type`: `work_order_tasks`
- Row schema: `WorkOrderTaskImportRow`
- Key column: `uuid`
- Imported into a work order: send its `host_uuid`
- Migrates: no

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `uuid` | Task ID | string | no |  | `task_id` |  |
| `sequence` | Sequence | integer | no |  | `seq`, `step`, `task_number` | `10` |
| `name` | Name | string | yes |  | `task`, `task_name`, `title` | `Disassemble and clean` |
| `instructions` | Instructions | string | no |  | `description`, `details` | `Per the CMM, section 3` |
| `internal_notes` | Internal notes | string | no |  | `notes`, `internal_comments` |  |
| `external_notes` | External notes | string | no |  | `external_comments` |  |
| `task_type` | Task type | string | no |  | `type` | `Routine` |
| `work_scope` | Work scope | string | no |  | `scope` | `Repair` |
| `billing_type` | Billing type | string | no |  | `billing` | `Required` |
| `summary` | Summary | boolean | no |  | `summary_task` | `no` |
| `parent` | Parent | integer | no |  | `parent_sequence`, `parent_task` |  |
| `skill` | Skill | list | no | a skill, or its ID in another system | `skills` | `Airframe Mechanic` |
| `estimated_hours` | Estimated hours | string | no |  | `hours`, `est_hours` | `2.5` |
| `multiplied_by_quantity_to_repair` | Multiplied by quantity to repair | string | no |  | `hours_multiplied` |  |
| `bill_rate` | Bill rate | string | no |  | `skill_rate`, `bill_rates`, `skill_rates` | `95.00` |
| `burden_rate` | Burden rate | string | no |  | `burden_rates` | `42.00` |
| `assigned_to` | Assigned to | string | no | an employee, or its ID in another system | `assignee`, `technician` |  |
| `finding` | Finding | integer | no |  | `finding_number` |  |
| `publication` | Publication | string | no | a publication, or its ID in another system | `manual` | `CMM 72-31-05` |
| `revision` | Revision | string | no |  | `publication_revision`, `rev` |  |
| `work_station` | Work station | string | no | a work station, or its ID in another system | `station` | `WB-1` |
| `gate` | Gate | string | no | a work order gate, or its ID in another system | `toll_gate` | `Teardown` |
| `planned_start_on` | Planned start | date | no |  | `planned_start`, `start_date` | `2026-03-02` |
| `planned_end_on` | Planned end | date | no |  | `planned_end`, `end_date` | `2026-03-04` |
| `independent_inspection` | Independent inspection | boolean | no |  | `rii` | `no` |
| `inspection_required` | Inspection required | boolean | no |  | `inspection` | `no` |
| `second_inspection_required` | Second inspection required | boolean | no |  | `second_inspection` | `no` |
| `inspect_only` | Inspect only | boolean | no |  |  | `no` |
| `der_repair` | DER repair | boolean | no |  | `der` | `no` |
| `delay_reasons` | Delay reasons | list | no | a delay reason, or its ID in another system | `delay_reason` |  |
| `output_type` | Output type | string | no |  | `default_output_type` | `Detail itemized` |
| `flat_rate_price` | Flat rate price | money | no |  | `flat_rate` | `1250.00` |
| `labor_fixed_price` | Labor fixed price | money | no |  |  |  |
| `parts_billing_type` | Parts billing type | string | no |  |  |  |
| `parts_fixed_price` | Parts fixed price | money | no |  |  |  |
| `parts_markup_percent` | Parts markup percent | decimal | no |  |  |  |
| `parts_not_to_exceed` | Parts not to exceed | money | no |  |  |  |
| `parts_over_and_above_billing_type` | Parts over and above billing type | string | no |  |  |  |
| `parts_over_and_above_fixed_price` | Parts over and above fixed price | money | no |  | `parts_o_and_a_fixed_price` |  |
| `parts_over_and_above_markup_percent` | Parts over and above markup percent | decimal | no |  |  |  |
| `labor_hour_billing_type` | Labor hour billing type | string | no |  |  |  |
| `labor_fixed_hours` | Labor fixed hours | decimal | no |  |  |  |
| `labor_hours_not_to_exceed` | Labor hours not to exceed | decimal | no |  |  |  |
| `over_and_above_threshold_hours` | Over and above threshold hours | decimal | no |  |  |  |
| `labor_rate_billing_type` | Labor rate billing type | string | no |  |  |  |
| `labor_fixed_rate` | Labor fixed rate | money | no |  |  |  |
| `labor_rate_markup_percent` | Labor rate markup percent | decimal | no |  |  |  |
| `labor_rate_not_to_exceed` | Labor rate not to exceed | money | no |  |  |  |
| `misc_billing_type` | Misc billing type | string | no |  |  |  |
| `misc_fixed_price` | Misc fixed price | money | no |  |  |  |
| `misc_markup_percent` | Misc markup percent | decimal | no |  |  |  |
| `misc_not_to_exceed` | Misc not to exceed | money | no |  |  |  |
| `suppress_task_tax` | Suppress task tax | boolean | no |  |  |  |
| `suppress_labor_tax` | Suppress labor tax | boolean | no |  |  |  |
| `suppress_parts_tax` | Suppress parts tax | boolean | no |  |  |  |
| `suppress_misc_tax` | Suppress misc tax | boolean | no |  |  |  |
| `version` | Version | string | no |  | `exported_version` |  |

- `task_type` takes `Routine` or `Non-routine`
- `work_scope` takes `Inspect/test`, `Repair`, `Overhaul`, `Modify` or `Teardown`
- `billing_type` takes `Required`, `Optional`, `Warranty` or `Repair process code`
- `output_type` takes `Hidden`, `Summary`, `Detail rollup`, `Detail rollup hidden labor`, `Detail itemized` or `Detail itemized hidden labor`
- `parts_billing_type` takes `Fixed price`, `Cost markup or discount` or `Price markup or discount`
- `parts_over_and_above_billing_type` takes `Fixed price`, `Cost markup or discount` or `Price markup or discount`
- `labor_hour_billing_type` takes `Fixed hours`, `Actual hours` or `Actual hours over and above`
- `labor_rate_billing_type` takes `Fixed rate`, `Skill burden rate markup or discount` or `Skill rate markup or discount`
- `misc_billing_type` takes `Fixed price`, `Cost markup or discount` or `Price markup or discount`

```jsonl
{"sequence":"10","name":"Disassemble and clean","instructions":"Per the CMM, section 3","task_type":"Routine","work_scope":"Repair","billing_type":"Required","summary":"no","skill":"Airframe Mechanic","estimated_hours":"2.5","bill_rate":"95.00","burden_rate":"42.00","publication":"CMM 72-31-05","work_station":"WB-1","gate":"Teardown","planned_start_on":"2026-03-02","planned_end_on":"2026-03-04","independent_inspection":"no","inspection_required":"no","second_inspection_required":"no","inspect_only":"no","der_repair":"no","output_type":"Detail itemized","flat_rate_price":"1250.00"}
```

## Work instructions

- `import_type`: `work_instructions`
- Row schema: `WorkInstructionImportRow`
- Key column: `uuid`
- Imported into a work order: send its `host_uuid`
- Migrates: no

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `uuid` | Instruction ID | string | no |  | `instruction_id`, `work_instruction_id` |  |
| `task` | Task | integer | yes |  | `task_sequence`, `work_order_task` | `10` |
| `sequence` | Sequence | integer | no |  | `step`, `position` | `1` |
| `name` | Name | string | yes |  | `instruction`, `title` | `Degrease the housing` |
| `instructions` | Instructions | string | no |  | `description`, `details` | `Solvent bath, 10 minutes` |
| `skill` | Skill | string | no | a skill, or its ID in another system |  | `Airframe Mechanic` |
| `assigned_to` | Assigned to | string | no | an employee, or its ID in another system | `assignee`, `technician` |  |
| `work_station` | Work station | string | no | a work station, or its ID in another system | `station` | `WB-1` |
| `notes` | Notes | string | no |  | `note` |  |
| `environment_check` | Humidity and temperature check | boolean | no |  | `humidity_check`, `environment` | `no` |
| `max_humidity_percent` | Max humidity | decimal | no |  | `max_humidity`, `humidity_limit` |  |
| `starts_on` | Starts on | date | no |  | `start_date`, `starts` |  |
| `due_on` | Due on | date | no |  | `due_date`, `due` |  |
| `inspection_required` | Inspection required | boolean | no |  | `inspection` | `no` |
| `second_inspection_required` | Second inspection required | boolean | no |  | `second_inspection` | `no` |
| `inspect_only` | Inspect only | boolean | no |  |  | `no` |
| `version` | Version | string | no |  | `exported_version` |  |

```jsonl
{"task":"10","sequence":"1","name":"Degrease the housing","instructions":"Solvent bath, 10 minutes","skill":"Airframe Mechanic","work_station":"WB-1","environment_check":"no","inspection_required":"no","second_inspection_required":"no","inspect_only":"no"}
```

## Work order materials

- `import_type`: `work_order_materials`
- Row schema: `WorkOrderMaterialImportRow`
- Key column: `uuid`
- Imported into a work order: send its `host_uuid`
- Migrates: no

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `uuid` | Material ID | string | no |  | `material_id`, `bom_id` |  |
| `task` | Task | integer | yes |  | `task_sequence`, `work_order_task` | `10` |
| `sequence` | Sequence | integer | no |  | `line`, `item` |  |
| `part_number` | Part number | string | yes | a part, or its ID in another system | `pn`, `part`, `part_no`, `product` | `MS28775-224` |
| `description` | Description | string | no |  | `desc`, `nomenclature` | `O-ring` |
| `material_type` | Type | string | no |  | `type` | `Consumable` |
| `quantity_requested` | Qty requested | quantity | yes |  | `quantity`, `qty` | `2` |
| `condition` | Condition | string | no | a condition, or its ID in another system | `condition_code`, `cond` | `NE` |
| `multiplied_by_quantity_to_repair` | Multiplied by quantity to repair | boolean | no |  | `multiply_by_wo_qty`, `multiplied` |  |
| `customer_supplied` | Customer supplied | boolean | no |  |  | `no` |
| `optional` | Optional | boolean | no |  |  | `no` |
| `skips_reconciliation_check` | Skips reconciliation check | boolean | no |  | `override_bom_recon_validation` |  |
| `requested_reason` | Requested reason | string | no |  | `reason` |  |
| `price_category` | Price category | string | no |  |  |  |
| `teardown_finding` | Teardown finding | string | no |  | `teardown_disposition` |  |
| `part_off` | Part off | string | no | a part, or its ID in another system | `part_number_off` |  |
| `part_off_serial_number` | Part off serial number | string | no |  | `serial_number_off` |  |
| `part_off_condition` | Part off condition | string | no | a condition, or its ID in another system | `condition_off` |  |
| `part_off_life_status` | Part off life status | string | no |  |  |  |
| `expected_part` | Expected part | string | no | a part, or its ID in another system | `expected_part_install` |  |
| `expected_condition` | Expected condition | string | no | a condition, or its ID in another system | `expected_condition_install` |  |
| `expected_market_value` | Expected market value | decimal | no |  |  |  |
| `removal_priority` | Removal priority | string | no | a removal priority, or its ID in another system |  |  |
| `supply_status` | Supply status | string | no | a supply status, or its ID in another system |  |  |
| `disposition` | Disposition | string | no | a disposition, or its ID in another system |  |  |
| `inspection_compliance` | Inspection compliance | string | no | an inspection compliance, or its ID in another system |  |  |
| `ndt_quantity_status` | NDT quantity status | string | no | an NDT quantity status, or its ID in another system |  |  |
| `internal_notes` | Internal notes | string | no |  | `notes`, `internal_comments` |  |
| `version` | Version | string | no |  | `exported_version` |  |

- `material_type` takes `Consumable`, `Replace`, `Repair`, `Remove`, `Visual check`, `Component`, `Main component repair` or `Offer exchange`
- `requested_reason` takes `Missed in evaluation`, `Additional damage found`, `Broken hardware`, `Missing hardware`, `SB required`, `AD required` or `Part not on BOM list`
- `price_category` takes `In scope` or `Over and above`
- `teardown_finding` takes `Found`, `Missing`, `Damaged` or `Alternate part number`

```jsonl
{"task":"10","part_number":"MS28775-224","description":"O-ring","material_type":"Consumable","quantity_requested":"2","condition":"NE","customer_supplied":"no","optional":"no"}
```

## Work order template tasks

- `import_type`: `work_order_template_tasks`
- Row schema: `WorkOrderTemplateTaskImportRow`
- Key column: `uuid`
- Imported into a work order template: send its `host_uuid`
- Migrates: no

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `uuid` | Task ID | string | no |  | `task_id` |  |
| `sequence` | Sequence | integer | no |  | `seq`, `step`, `task_number` | `10` |
| `name` | Name | string | yes |  | `task`, `task_name`, `title` | `Disassemble and clean` |
| `instructions` | Instructions | string | no |  | `description`, `details` | `Per the CMM, section 3` |
| `task_type` | Task type | string | no |  | `type` | `Routine` |
| `work_scope` | Work scope | string | no |  | `scope` | `Repair` |
| `billing_type` | Billing type | string | no |  | `billing` | `Required` |
| `summary` | Summary | boolean | no |  | `summary_task` | `no` |
| `parent` | Parent | integer | no |  | `parent_sequence`, `parent_task` |  |
| `skill` | Skill | list | no | a skill, or its ID in another system | `skills` | `Airframe Mechanic` |
| `estimated_hours` | Estimated hours | string | no |  | `hours`, `est_hours` | `2.5` |
| `multiplied_by_quantity_to_repair` | Multiplied by quantity to repair | string | no |  | `hours_multiplied` |  |
| `publication` | Publication | string | no | a publication, or its ID in another system | `manual` | `CMM 72-31-05` |
| `work_station` | Work station | string | no | a work station, or its ID in another system | `station` | `WB-1` |
| `gate` | Gate | string | no | a work order gate, or its ID in another system | `toll_gate` | `Teardown` |
| `independent_inspection` | Independent inspection | boolean | no |  | `rii` | `no` |
| `inspection_required` | Inspection required | boolean | no |  | `inspection` | `no` |
| `second_inspection_required` | Second inspection required | boolean | no |  | `second_inspection` | `no` |
| `inspect_only` | Inspect only | boolean | no |  |  | `no` |
| `der_repair` | DER repair | boolean | no |  | `der` | `no` |
| `output_type` | Output type | string | no |  | `default_output_type` | `Detail itemized` |
| `flat_rate_price` | Flat rate price | money | no |  | `flat_rate` | `1250.00` |
| `labor_fixed_price` | Labor fixed price | money | no |  |  |  |
| `parts_billing_type` | Parts billing type | string | no |  |  |  |
| `parts_fixed_price` | Parts fixed price | money | no |  |  |  |
| `parts_markup_percent` | Parts markup percent | decimal | no |  |  |  |
| `parts_not_to_exceed` | Parts not to exceed | money | no |  |  |  |
| `parts_over_and_above_billing_type` | Parts over and above billing type | string | no |  |  |  |
| `parts_over_and_above_fixed_price` | Parts over and above fixed price | money | no |  | `parts_o_and_a_fixed_price` |  |
| `parts_over_and_above_markup_percent` | Parts over and above markup percent | decimal | no |  |  |  |
| `labor_hour_billing_type` | Labor hour billing type | string | no |  |  |  |
| `labor_fixed_hours` | Labor fixed hours | decimal | no |  |  |  |
| `labor_hours_not_to_exceed` | Labor hours not to exceed | decimal | no |  |  |  |
| `over_and_above_threshold_hours` | Over and above threshold hours | decimal | no |  |  |  |
| `labor_rate_billing_type` | Labor rate billing type | string | no |  |  |  |
| `labor_fixed_rate` | Labor fixed rate | money | no |  |  |  |
| `labor_rate_markup_percent` | Labor rate markup percent | decimal | no |  |  |  |
| `labor_rate_not_to_exceed` | Labor rate not to exceed | money | no |  |  |  |
| `misc_billing_type` | Misc billing type | string | no |  |  |  |
| `misc_fixed_price` | Misc fixed price | money | no |  |  |  |
| `misc_markup_percent` | Misc markup percent | decimal | no |  |  |  |
| `misc_not_to_exceed` | Misc not to exceed | money | no |  |  |  |
| `suppress_task_tax` | Suppress task tax | boolean | no |  |  |  |
| `suppress_labor_tax` | Suppress labor tax | boolean | no |  |  |  |
| `suppress_parts_tax` | Suppress parts tax | boolean | no |  |  |  |
| `suppress_misc_tax` | Suppress misc tax | boolean | no |  |  |  |
| `version` | Version | string | no |  | `exported_version` |  |

- `task_type` takes `Routine` or `Non-routine`
- `work_scope` takes `Inspect/test`, `Repair`, `Overhaul`, `Modify` or `Teardown`
- `billing_type` takes `Required`, `Optional`, `Warranty` or `Repair process code`
- `output_type` takes `Hidden`, `Summary`, `Detail rollup`, `Detail rollup hidden labor`, `Detail itemized` or `Detail itemized hidden labor`
- `parts_billing_type` takes `Fixed price`, `Cost markup or discount` or `Price markup or discount`
- `parts_over_and_above_billing_type` takes `Fixed price`, `Cost markup or discount` or `Price markup or discount`
- `labor_hour_billing_type` takes `Fixed hours`, `Actual hours` or `Actual hours over and above`
- `labor_rate_billing_type` takes `Fixed rate`, `Skill burden rate markup or discount` or `Skill rate markup or discount`
- `misc_billing_type` takes `Fixed price`, `Cost markup or discount` or `Price markup or discount`

```jsonl
{"sequence":"10","name":"Disassemble and clean","instructions":"Per the CMM, section 3","task_type":"Routine","work_scope":"Repair","billing_type":"Required","summary":"no","skill":"Airframe Mechanic","estimated_hours":"2.5","publication":"CMM 72-31-05","work_station":"WB-1","gate":"Teardown","independent_inspection":"no","inspection_required":"no","second_inspection_required":"no","inspect_only":"no","der_repair":"no","output_type":"Detail itemized","flat_rate_price":"1250.00"}
```

## Work order template materials

- `import_type`: `work_order_template_materials`
- Row schema: `WorkOrderTemplateMaterialImportRow`
- Key column: `uuid`
- Imported into a work order template: send its `host_uuid`
- Migrates: no

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `uuid` | Material ID | string | no |  | `material_id`, `bom_id` |  |
| `task` | Task | integer | yes |  | `task_sequence`, `work_order_task` | `10` |
| `sequence` | Sequence | integer | no |  | `line`, `item` |  |
| `part_number` | Part number | string | yes | a part, or its ID in another system | `pn`, `part`, `part_no`, `product` | `MS28775-224` |
| `description` | Description | string | no |  | `desc`, `nomenclature` | `O-ring` |
| `material_type` | Type | string | no |  | `type` | `Consumable` |
| `quantity_requested` | Qty requested | quantity | yes |  | `quantity`, `qty` | `2` |
| `condition` | Condition | string | no | a condition, or its ID in another system | `condition_code`, `cond` | `NE` |
| `multiplied_by_quantity_to_repair` | Multiplied by quantity to repair | boolean | no |  | `multiply_by_wo_qty`, `multiplied` |  |
| `customer_supplied` | Customer supplied | boolean | no |  |  | `no` |
| `optional` | Optional | boolean | no |  |  | `no` |
| `requested_reason` | Requested reason | string | no |  | `reason` |  |
| `price_category` | Price category | string | no |  |  |  |
| `part_off` | Part off | string | no | a part, or its ID in another system | `part_number_off` |  |
| `expected_part` | Expected part | string | no | a part, or its ID in another system | `expected_part_install` |  |
| `expected_condition` | Expected condition | string | no | a condition, or its ID in another system | `expected_condition_install` |  |
| `expected_market_value` | Expected market value | decimal | no |  |  |  |
| `removal_priority` | Removal priority | string | no | a removal priority, or its ID in another system |  |  |
| `internal_notes` | Internal notes | string | no |  | `notes`, `internal_comments` |  |
| `version` | Version | string | no |  | `exported_version` |  |

- `material_type` takes `Consumable`, `Replace`, `Repair`, `Remove`, `Visual check`, `Component`, `Main component repair` or `Offer exchange`
- `requested_reason` takes `Missed in evaluation`, `Additional damage found`, `Broken hardware`, `Missing hardware`, `SB required`, `AD required` or `Part not on BOM list`
- `price_category` takes `In scope` or `Over and above`

```jsonl
{"task":"10","part_number":"MS28775-224","description":"O-ring","material_type":"Consumable","quantity_requested":"2","condition":"NE","customer_supplied":"no","optional":"no"}
```

## Vendor inventory lines

- `import_type`: `vendor_inventory_lines`
- Row schema: `VendorInventoryLineImportRow`
- Key column: `part_number`
- Imported into a company: send its `host_uuid`, and its rows carry no `vendor`; a migration may send none, each row naming its company in `vendor`, a column `GET /import_types` lists among its `columns`, and then can't choose `left_out: host`
- Migrates: yes, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `vendor` | Vendor | string | no | a company, or its ID in another system | `vendor_name`, `supplier` |  |
| `part_number` | Part number | string | yes | a part, or its ID in another system | `pn`, `part`, `part_no`, `partnumber` | `CFM56-3-BLADE` |
| `description` | Description | string | no |  | `desc`, `nomenclature`, `keyword` | `HPT blade` |
| `condition` | Condition | string | yes | a condition, or its ID in another system | `condition_code`, `cond`, `cd` | `OH` |
| `quantity` | Quantity | quantity | no |  | `qty`, `qty_available`, `quantity_available`, `available` | `2` |
| `unit_cost` | Unit cost | money | no |  | `cost`, `price`, `unit_price` | `1250.00` |
| `currency` | Currency | string | no | a currency | `currency_code`, `curr` | `USD` |
| `serial_number` | Serial number | string | no |  | `serial`, `sn`, `serial_no` |  |
| `request_type` | Outright or exchange | string | no |  | `type`, `sale_type` | `Outright` |
| `effective_on` | In effect from | date | no |  | `effective`, `from`, `starts` |  |
| `expires_on` | Expires | date | no |  | `expiry`, `expires`, `until`, `expiration` |  |
| `internal_notes` | Internal notes | string | no |  | `comments`, `internal_comments`, `notes` |  |
| `active` | Active? | boolean | no |  | `is_active` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `request_type` takes `Outright` or `Exchange`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"part_number":"CFM56-3-BLADE","description":"HPT blade","condition":"OH","quantity":"2","unit_cost":"1250.00","currency":"USD","request_type":"Outright","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Vendor part prices

- `import_type`: `vendor_part_prices`
- Row schema: `VendorPartPriceImportRow`
- Key column: `uuid`
- Imported into a company: send its `host_uuid`, and its rows carry no `vendor`; a migration may send none, each row naming its company in `vendor`, a column `GET /import_types` lists among its `columns`, and then can't choose `left_out: host`
- Migrates: yes, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `uuid` | Price ID | string | no |  | `price_id` |  |
| `vendor` | Vendor | string | no | a company, or its ID in another system | `vendor_name`, `supplier` |  |
| `part_number` | Part number | string | yes | a part, or its ID in another system | `pn`, `part`, `part_no`, `partnumber` | `CFM56-3-BLADE` |
| `request_type` | Type | string | no |  | `type`, `kind` | `Outright` |
| `condition` | Condition | string | no | a condition, or its ID in another system | `condition_code`, `cond`, `cd` | `OH` |
| `minimum_quantity` | Min qty | integer | no |  | `min_qty`, `minimum`, `qty_break` | `1` |
| `unit_cost` | Unit cost | money | yes |  | `cost`, `price`, `unit_price`, `list_price` | `1250.00` |
| `currency` | Currency | string | no | a currency | `currency_code`, `curr` | `USD` |
| `effective_from` | In effect from | date | no |  | `from`, `starts`, `effective` |  |
| `effective_until` | Until | date | no |  | `until`, `ends`, `expires` |  |
| `core_charge` | Core charge | money | no |  | `core_value` |  |
| `core_due_days` | Core due days | integer | no |  | `core_due`, `core_days` |  |
| `lead_time` | Lead time | string | no | a lead time, or its ID in another system | `turn_time`, `tat`, `turnaround` |  |
| `notes` | Notes | string | no |  | `note`, `comments`, `remarks` |  |
| `active` | Active? | boolean | no |  | `is_active` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |
| `version` | Version | string | no |  | `exported_version` |  |

- `request_type` takes `Outright` or `Exchange`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"part_number":"CFM56-3-BLADE","request_type":"Outright","condition":"OH","minimum_quantity":"1","unit_cost":"1250.00","currency":"USD","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Vendor repair prices

- `import_type`: `vendor_repair_prices`
- Row schema: `VendorRepairPriceImportRow`
- Key column: `uuid`
- Imported into a company: send its `host_uuid`, and its rows carry no `vendor`; a migration may send none, each row naming its company in `vendor`, a column `GET /import_types` lists among its `columns`, and then can't choose `left_out: host`
- Migrates: yes, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `uuid` | Price ID | string | no |  | `price_id` |  |
| `vendor` | Vendor | string | no | a company, or its ID in another system | `vendor_name`, `supplier`, `shop` |  |
| `part_number` | Part number | string | yes | a part, or its ID in another system | `pn`, `part`, `part_no`, `partnumber` | `CFM56-3-BLADE` |
| `repair_service` | Service | string | yes | a repair service, or its ID in another system | `service`, `repair`, `repair_type` | `Overhaul` |
| `condition` | Condition | string | no | a condition, or its ID in another system | `condition_code`, `cond`, `cd` |  |
| `non_oem_allowance` | Non-OEM allowed | string | no |  | `non_oem`, `allowance` |  |
| `minimum_quantity` | Min qty | integer | no |  | `min_qty`, `minimum`, `qty_break` | `1` |
| `unit_cost` | Unit cost | money | yes |  | `cost`, `price`, `unit_price`, `repair_price` | `4500.00` |
| `currency` | Currency | string | no | a currency | `currency_code`, `curr` | `USD` |
| `effective_from` | In effect from | date | no |  | `from`, `starts`, `effective` |  |
| `effective_until` | Until | date | no |  | `until`, `ends`, `expires` |  |
| `lead_time` | Lead time | string | no | a lead time, or its ID in another system | `turn_time`, `tat`, `turnaround` |  |
| `notes` | Notes | string | no |  | `note`, `comments`, `remarks` |  |
| `active` | Active? | boolean | no |  | `is_active` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |
| `version` | Version | string | no |  | `exported_version` |  |

- `non_oem_allowance` takes `OEM only`, `PMA parts`, `DER repairs` or `PMA parts and DER repairs`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"part_number":"CFM56-3-BLADE","repair_service":"Overhaul","minimum_quantity":"1","unit_cost":"4500.00","currency":"USD","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Customer RFQ lines

- `import_type`: `customer_rfq_lines`
- Row schema: `CustomerRfqLineImportRow`
- Key column: `part_number`
- Imported into a customer quote: send its `host_uuid`
- Migrates: no

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `part_number` | Part number | string | yes | a part, or its ID in another system | `pn`, `part`, `part_no`, `requested_part_number` | `CFM56-3-BLADE` |
| `description` | Description | string | no |  | `desc`, `nomenclature`, `part_description` | `HPT blade` |
| `quantity` | Quantity | quantity | no |  | `qty`, `quantity_requested`, `requested_qty` | `2` |
| `condition` | Condition | string | no |  | `condition_code`, `cond`, `conditions` | `OH` |
| `need_by` | Need by | date | no |  | `need_by_date`, `required_by`, `required_date`, `due_date` | `2026-12-01` |
| `comment` | Customer comment | string | no |  | `comments`, `customer_comment`, `notes`, `note`, `remarks` |  |
| `alternates` | Alternates | list | no |  | `alternate`, `alternate_part_numbers`, `alternate_pn`, `alt` |  |

- `condition`: your condition codes or names, or the customer's own, as a request reads them; a word neither knows is kept as written

```jsonl
{"part_number":"CFM56-3-BLADE","description":"HPT blade","quantity":"2","condition":"OH","need_by":"2026-12-01"}
```

## Vendor RFQ lines

- `import_type`: `vendor_rfq_lines`
- Row schema: `VendorRfqLineImportRow`
- Key column: `part_number`
- Imported into a vendor RFQ: send its `host_uuid`
- Migrates: no

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `part_number` | Part number | string | yes | a part, or its ID in another system | `pn`, `part`, `part_no` | `CFM56-3-BLADE` |
| `description` | Description | string | no |  | `desc`, `nomenclature`, `part_description` | `HPT blade` |
| `quantity` | Quantity | quantity | no |  | `qty` | `2` |
| `condition` | Condition | string | no |  | `condition_code`, `cond`, `conditions` | `OH` |
| `need_by` | Need by | date | no |  | `need_by_date`, `required_by`, `required_date`, `due_date` | `2026-12-01` |
| `external_notes` | Notes to vendor | string | no |  | `notes`, `note`, `remarks`, `comments` |  |
| `internal_notes` | Internal notes | string | no |  | `internal_note` |  |

- `condition`: your condition codes or names, several to a cell; any other word is kept in the line's description

```jsonl
{"part_number":"CFM56-3-BLADE","description":"HPT blade","quantity":"2","condition":"OH","need_by":"2026-12-01"}
```

## Vendor RFQs

- `import_type`: `vendor_rfqs`
- Row schema: `VendorRfqImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `rfq_line` | RFQ line ID in another system | string | no |  | `line_id`, `rfq_line_id` | `RL-1` |
| `number` | RFQ number | integer | no |  | `rfq_number` | `2001` |
| `vendor` | Vendor | string | yes | a company, or its ID in another system | `company`, `vendor_name` | `Aerodynamic Spares` |
| `contact` | Contact | string | no | a contact, or its ID in another system | `contact_id` |  |
| `buyer` | Buyer | string | no | a buyer, or its ID in another system | `assigned_to`, `purchaser` |  |
| `payment_term` | Payment terms | string | no | a payment term, or its ID in another system | `terms`, `payment_terms` |  |
| `ship_via` | Ship via | string | no | a ship via, or its ID in another system | `ship_method` |  |
| `freight_term` | Freight term | string | no | a freight term, or its ID in another system | `ship_terms`, `freight_terms` |  |
| `requested_on` | Requested on | date | no |  | `created_on`, `rfq_date` | `2024-03-18` |
| `currency` | Currency | string | no | a currency | `currency_code` |  |
| `status` | Status | string | yes |  | `rfq_status` | `Sent` |
| `sent_on` | Sent on | date | no |  | `sent`, `date_sent` |  |
| `part_number` | Part number | string | no | a part, or its ID in another system | `pn`, `part`, `part_no` | `CFM56-3-BLADE` |
| `description` | Description | string | no |  | `desc`, `nomenclature` |  |
| `quantity` | Quantity | quantity | no |  | `qty`, `quantity_requested` | `1` |
| `condition` | Condition | list | no | a condition, or its ID in another system | `condition_code`, `conditions`, `cond` | `SV` |
| `request_type` | Type | string | no |  | `type`, `type_requested` | `Outright` |
| `priority` | Priority | string | no |  | `urgency` |  |
| `quoted_unit_cost` | Quoted unit cost | money | no |  | `price`, `quoted_price` | `1250.00` |
| `quantity_quoted` | Quantity quoted | quantity | no |  | `quoted_quantity` |  |
| `quoted_condition` | Quoted condition | string | no | a condition, or its ID in another system | `condition_quoted`, `condition_code_quoted` |  |
| `quoted_part_number` | Quoted part number | string | no | a part, or its ID in another system | `product_quoted`, `part_number_quoted` |  |
| `quoted_serial_number` | Quoted serial number | string | no |  | `serial_number`, `serial` |  |
| `quoted_type` | Type quoted | string | no |  | `type_quoted` |  |
| `exchange_type` | Exchange type | string | no |  | `exchange` |  |
| `core_charge` | Core charge | money | no |  | `core_value`, `outright_price` |  |
| `core_due_days` | Core due days | integer | no |  | `core_due`, `core_days` |  |
| `lead_time` | Lead time | string | no | a lead time, or its ID in another system | `turn_time`, `delivery` |  |
| `tagged_by` | Tagged by | string | no |  | `tag_agency` |  |
| `tagged_on` | Tagged on | date | no |  | `tag_date` |  |
| `vendor_remarks` | Vendor remarks | string | no |  | `remarks` |  |
| `vendor_quote_number` | Vendor quote number | string | no |  | `vendor_reference`, `quote_number` |  |
| `valid_until` | Valid until | date | no |  | `expires_on`, `valid_through` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `rfq_line`: blank on a row giving only its RFQ's header, for an RFQ with no lines
- `buyer`: a member's name or email address; blank leaves the RFQ with no buyer
- `payment_term`: blank takes the vendor's
- `ship_via`: blank takes the vendor's preferred ship via
- `currency`: blank takes the vendor's
- `sent_on`: blank on a sent RFQ stamps it sent as the import applies
- `part_number`: required unless the row describes the line
- `condition`: the conditions the line asks for, several to a cell; blank asks for any
- `request_type`: blank asks for any kind of sale
- `quoted_unit_cost`: in the RFQ's currency; blank leaves the line unanswered
- `quantity_quoted`: blank quotes the quantity asked
- `quoted_condition`: blank quotes the condition asked, where the line asks for one
- `quoted_part_number`: blank quotes the part asked
- `quoted_type`: Outright, Exchange or No quote; blank quotes the type asked
- `core_charge`: in the RFQ's currency
- `tagged_by`: a company by its name, else the name as given

- `status` takes `Draft`, `Sent`, `Closed` or `Cancelled`
- `request_type` takes `Outright` or `Exchange`
- `priority` takes `Low`, `Routine`, `High` or `AOG`
- `quoted_type` takes `Outright`, `Exchange` or `No quote`
- `exchange_type` takes `Cost plus` or `Flat rate`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"rfq_line":"RL-1","number":"2001","vendor":"Aerodynamic Spares","requested_on":"2024-03-18","status":"Sent","part_number":"CFM56-3-BLADE","quantity":"1","condition":"SV","request_type":"Outright","quoted_unit_cost":"1250.00","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Customer quotes

- `import_type`: `customer_quotes`
- Row schema: `CustomerQuoteImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`
- Compares: the count and `quoted_value`, once per currency the records are in, each naming its `currency_code` and in that currency's minor units, as a migration's `totals` state them

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `quote_line` | Quote line ID in another system | string | yes |  | `line_id`, `quote_line_id` | `QL-1` |
| `number` | Quote number | integer | no |  | `quote_number`, `cq_number` | `5001` |
| `customer` | Customer | string | no | a company, or its ID in another system | `company`, `customer_name` | `Aerodynamic Spares` |
| `prospect_name` | Prospect name | string | no |  | `prospect`, `temp_customer` |  |
| `contact` | Contact | string | no | a contact, or its ID in another system | `contact_id` |  |
| `contact_name` | Contact name | string | no |  | `temp_contact`, `asker` |  |
| `contact_email_address` | Contact email address | string | no |  | `contact_email`, `temp_contact_email` |  |
| `contact_phone` | Contact phone | string | no |  | `phone`, `temp_contact_phone` |  |
| `customer_reference` | Customer reference | string | no |  | `customer_ref`, `rfq_number`, `rfq` |  |
| `currency` | Currency | string | no | a currency | `currency_code` |  |
| `payment_term` | Payment terms | string | no | a payment term, or its ID in another system | `terms`, `payment_terms` |  |
| `salesperson` | Salesperson | string | no | a salesperson, or its ID in another system | `sales_rep`, `salesman` |  |
| `status` | Status | string | yes |  | `quote_status` | `Sent` |
| `quoted_on` | Quoted on | date | no |  | `quote_date`, `quoted`, `created_on` | `2024-03-18` |
| `sent_on` | Sent on | date | no |  | `sent`, `date_sent` | `2024-03-19` |
| `won_or_lost_on` | Won or lost on | date | no |  | `won_on`, `lost_on`, `closed_on` |  |
| `lost_reason` | Lost reason | string | no | a lost reason, or its ID in another system, added when missing | `reason_lost` |  |
| `valid_until` | Valid until | date | no |  | `expires_on`, `valid_through` |  |
| `internal_notes` | Internal notes | string | no |  | `internal_comments`, `internal_note` |  |
| `channel` | Channel | string | no |  | `quote_source`, `source` | `Email` |
| `part_number` | Part number | string | no | a part, or its ID in another system | `pn`, `part`, `part_no` | `CFM56-3-BLADE` |
| `charge` | Charge | string | no | a charge, or its ID in another system | `charge_code`, `fee` |  |
| `description` | Description | string | no |  |  |  |
| `condition` | Condition | string | no | a condition, or its ID in another system | `condition_code`, `cond` | `SV` |
| `quantity` | Quantity | quantity | no |  | `qty` | `1` |
| `unit_price` | Unit price | money | no |  | `price` | `1250.00` |
| `requested_part_number` | Requested part number | string | no | a part, or its ID in another system | `requested_pn`, `asked_part_number` |  |
| `quantity_requested` | Quantity requested | quantity | no |  | `requested_qty`, `requested_quantity` |  |
| `need_by` | Need by | date | no |  | `need_by_date`, `required_by` |  |
| `priority` | Priority | string | no |  | `urgency` |  |
| `no_quote_reason` | No quote reason | string | no | a no quote reason, or its ID in another system, added when missing | `no_quote` |  |
| `external_order_number` | External order number | string | no |  | `order_number`, `sales_order_number`, `so_number` |  |
| `request_type` | Type | string | no |  | `type`, `quote_type`, `sale_type` | `Outright` |
| `exchange_type` | Exchange type | string | no |  | `exchange` |  |
| `core_charge` | Core charge | money | no |  | `core_value` |  |
| `core_due_days` | Core due days | integer | no |  | `core_due`, `core_days` |  |
| `core_repair_nte` | Core repair NTE | money | no |  | `repair_nte`, `core_repair_limit`, `core_repair_not_to_exceed` |  |
| `lead_time` | Lead time | string | no | a lead time, or its ID in another system | `turn_time`, `tat`, `turnaround` |  |
| `serial_number` | Serial number | string | no |  | `serial`, `serial_no`, `sn` |  |
| `external_notes` | External notes | string | no |  | `external_comments`, `line_notes` |  |
| `line_valid_until` | Line valid until | date | no |  | `price_valid_until`, `price_firm_until` |  |
| `warranty_days` | Warranty days | integer | no |  | `warranty` |  |
| `line_customer_reference` | Line customer reference | string | no |  | `customer_line_reference` |  |
| `customer_reference_line` | Customer reference line | string | no |  | `customer_line`, `customer_line_number` |  |
| `requested_condition` | Requested condition | string | no |  | `asked_condition`, `requested_condition_code` |  |
| `inventory_line` | Inventory line | string | no |  | `inventory_line_id`, `unit` |  |
| `vendor_inventory_line` | Vendor inventory line | string | no |  | `vendor_inventory_line_id`, `vendor_offer` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `customer`: blank only on a quote to a prospect, named in Prospect name
- `salesperson`: a salesperson's name, or their member's ID in another system
- `part_number`: required unless the row names a `charge`, and refused beside one
- `charge`: required unless the row names a `part_number`, and refused beside one
- `unit_price`: below 0 only for a charge, as a discount is; a part's is 0 or more
- `line_customer_reference`: the customer's own reference for this line alone, such as the RFQ they asked on
- `customer_reference_line`: the line of the customer's own reference
- `inventory_line`: its ID in the row's system, else its number (INVL-12) or uuid; one of the line's part and the quote's organization
- `vendor_inventory_line`: its ID in the row's system, else its uuid; one of the line's part and the quote's organization

- `status` takes `Draft`, `Sent`, `Won` or `Lost`
- `channel` takes `Manual`, `Email`, `Phone`, `Chat`, `ILS`, `PartsBase`, `Marketplace` or `Website`
- `priority` takes `Low`, `Routine`, `High` or `AOG`
- `request_type` takes `Outright`, `Exchange` or `Repair`
- `exchange_type` takes `Cost plus` or `Flat rate`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"quote_line":"QL-1","number":"5001","customer":"Aerodynamic Spares","status":"Sent","quoted_on":"2024-03-18","sent_on":"2024-03-19","channel":"Email","part_number":"CFM56-3-BLADE","condition":"SV","quantity":"1","unit_price":"1250.00","request_type":"Outright","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Sales orders

- `import_type`: `sales_orders`
- Row schema: `SalesOrderImportRow`
- Key column: `number`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `number` | Number | integer | no |  | `order_number`, `so_number`, `so` | `1042` |
| `customer` | Customer | string | yes | a company, or its ID in another system | `company`, `customer_name` | `Aerodynamic Spares` |
| `customer_po_number` | Customer PO | string | no |  | `customer_po`, `po`, `po_number` | `PO-778` |
| `status` | Status | string | yes |  | `order_status` | `Open` |
| `ordered_on` | Ordered on | date | no |  | `order_date`, `ordered`, `created_on` | `2024-03-18` |
| `currency` | Currency | string | no | a currency | `currency_code` |  |
| `payment_term` | Payment terms | string | no | a payment term, or its ID in another system | `terms`, `payment_terms` | `NET30` |
| `salesperson` | Salesperson | string | no | a salesperson, or its ID in another system | `sales_rep`, `salesman` |  |
| `on_hold` | On hold? | boolean | no |  | `order_hold`, `held` |  |
| `hold_reason` | Hold reason | string | no |  | `hold_code`, `hold_reasons`, `order_hold_code` |  |
| `contact` | Contact | string | no | a contact, or its ID in another system | `contact_id` |  |
| `ship_via` | Ship via | string | no | a ship via, or its ID in another system | `ship_method` |  |
| `freight_term` | Freight term | string | no | a freight term, or its ID in another system | `ship_terms`, `freight_terms` |  |
| `fob` | FOB | string | no |  | `port_dest`, `named_place`, `incoterm_place` |  |
| `billing_party` | Freight paid by | string | no |  | `bill_freight_via`, `freight_billing` |  |
| `customer_quote` | Customer quote | string | no |  | `quote`, `quote_number`, `customer_quote_id` |  |
| `external_notes` | External notes | string | no |  | `external_comments`, `notes` |  |
| `internal_notes` | Internal notes | string | no |  | `internal_comments`, `internal_note` |  |
| `ship_to_street` | Ship-to street | string | no |  | `ship_to_address`, `shipping_street` |  |
| `ship_to_city` | Ship-to city | string | no |  | `shipping_city` |  |
| `ship_to_region` | Ship-to state or region | string | no |  | `ship_to_state`, `shipping_state` |  |
| `ship_to_postal_code` | Ship-to postal code | string | no |  | `ship_to_zip`, `shipping_postal_code` |  |
| `ship_to_country` | Ship-to country | string | no | a country | `shipping_country` |  |
| `bill_to_street` | Bill-to street | string | no |  | `bill_to_address`, `billing_street` |  |
| `bill_to_city` | Bill-to city | string | no |  | `billing_city` |  |
| `bill_to_region` | Bill-to state or region | string | no |  | `bill_to_state`, `billing_state` |  |
| `bill_to_postal_code` | Bill-to postal code | string | no |  | `bill_to_zip`, `billing_postal_code` |  |
| `bill_to_country` | Bill-to country | string | no | a country | `billing_country` |  |
| `drop_ship_company` | Drop ship company | string | no | a company, or its ID in another system | `dropship_to_account`, `drop_ship_to` |  |
| `drop_ship_address` | Drop ship address | string | no |  | `dropship_site`, `drop_ship_site` |  |
| `drop_ship_street` | Drop ship street | string | no |  | `dropship_street` |  |
| `drop_ship_city` | Drop ship city | string | no |  | `drop_ship_city` |  |
| `drop_ship_region` | Drop ship state or region | string | no |  | `drop_ship_state`, `drop_ship_state` |  |
| `drop_ship_postal_code` | Drop ship postal code | string | no |  | `drop_ship_zip`, `drop_ship_postal_code` |  |
| `drop_ship_country` | Drop ship country | string | no | a country | `drop_ship_country` |  |
| `drop_ship_attn` | Drop-ship attn | string | no |  | `dropship_attn` |  |
| `drop_ship_email_address` | Drop ship email address | string | no |  | `drop_ship_email` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `salesperson`: a salesperson's name, or their member's ID in another system
- `on_hold`: whether the order is on hold there; making CorePilot the system of record places a manual hold on each open one that is
- `hold_reason`: why it is on hold there, read only when On hold? says yes; several separated by semicolons
- `ship_via`: blank takes the customer's preferred ship via
- `customer_quote`: its ID in the row's system, else its number (CQ-12) or uuid; one of the order's customer
- `drop_ship_company`: naming it, or a drop-ship address, makes the order a drop ship
- `drop_ship_address`: a company address by its ID in the row's system, else its uuid
- `drop_ship_street`: an address typed out, where no drop-ship address is named; its drop-ship company is named beside it

- `status` takes `Open`, `Closed` or `Cancelled`
- `billing_party` takes `Prepaid`, `Bill recipient`, `Bill third party`, `Collect` or `Prepaid & add`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"number":"1042","customer":"Aerodynamic Spares","customer_po_number":"PO-778","status":"Open","ordered_on":"2024-03-18","payment_term":"NET30","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Sales order lines

- `import_type`: `sales_order_lines`
- Row schema: `SalesOrderLineImportRow`
- Key column: `external_key`
- Imported into a sales order: send its `host_uuid`, and its rows carry no `sales_order`; a migration may send none, each row naming its sales order in `sales_order`, a column `GET /import_types` lists among its `columns`
- Migrates: yes, each row naming its record's ID in another system as `external_key`
- Compares: the count and `ordered_value`, once per currency the records are in, each naming its `currency_code` and in that currency's minor units, as a migration's `totals` state them

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `sales_order` | Sales order | string | yes | a sales order, or its ID in another system | `order`, `so`, `order_id` | `SO-1042` |
| `part_number` | Part number | string | no | a part, or its ID in another system | `pn`, `part`, `part_no` | `CFM56-3-BLADE` |
| `charge` | Charge | string | no | a charge, or its ID in another system | `charge_code`, `fee` |  |
| `condition` | Condition | string | no | a condition, or its ID in another system | `condition_code`, `cond` | `SV` |
| `quantity` | Quantity | quantity | no |  | `qty` | `1` |
| `unit_price` | Unit price | money | no |  | `price` | `1250.00` |
| `need_by` | Need by | date | no |  | `need_by_date`, `required_by`, `due_date` |  |
| `customer_reference` | Customer reference | string | no |  | `customer_ref` |  |
| `warranty_days` | Warranty days | integer | no |  | `warranty` |  |
| `request_type` | Type | string | no |  | `type`, `order_type`, `sale_type` | `Outright` |
| `exchange_type` | Exchange type | string | no |  | `exchange` |  |
| `core_charge` | Core charge | money | no |  | `core_value`, `outright_price` |  |
| `core_due_days` | Core due days | integer | no |  | `core_due`, `core_days` |  |
| `expected_core_condition` | Expected core condition | string | no | a condition, or its ID in another system | `expected_core_condition_code` |  |
| `expected_core_serial` | Expected core serial | string | no |  | `expected_core_serial_number` |  |
| `expected_core_part` | Expected core part number | string | no |  | `expected_core_pn`, `expected_core_part_number` |  |
| `core_disposition` | Core disposition | string | no |  |  |  |
| `return_disposition` | Return disposition | string | no |  | `inventory_disposition` |  |
| `core_repair_nte` | Core repair NTE | money | no |  | `repair_nte`, `core_repair_limit`, `core_repair_not_to_exceed` |  |
| `repair_service` | Repair service | string | no | a repair service, or its ID in another system | `service`, `work_requested` |  |
| `non_oem_allowance` | Non-OEM allowed | string | no |  | `non_oem`, `allowance` |  |
| `expected_customer_unit_condition` | Expected unit condition | string | no | a condition, or its ID in another system | `expected_unit_condition`, `customer_unit_condition` |  |
| `expected_customer_unit_serial` | Expected unit serial | string | no |  | `expected_unit_serial`, `expected_unit_serial_number`, `customer_unit_serial`, `customer_unit_serial_number` |  |
| `customer_quote_line` | Quote line | string | no |  | `quote_line`, `quote_line_id`, `quote_line_number` |  |
| `priority` | Priority | string | no |  | `urgency` |  |
| `promised_on` | Promised on | date | no |  | `promised_date`, `promise_date` |  |
| `expected_ship_on` | Expected ship on | date | no |  | `expected_ship_date`, `updated_promise_on` |  |
| `customer_reference_line` | Customer reference line | string | no |  | `customer_ref_line` |  |
| `external_notes` | External notes | string | no |  | `external_comments`, `line_notes` |  |
| `internal_notes` | Internal notes | string | no |  | `internal_comments`, `internal_note` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `part_number`: required unless the row names a `charge`, and refused beside one
- `charge`: required unless the row names a `part_number`, and refused beside one
- `quantity`: in a migration, 0 removes the line its ID names
- `expected_core_part`: as the customer's core is marked, which needn't be in the catalog
- `repair_service`: what a repair line's customer unit is sent for
- `customer_quote_line`: its ID in the row's system, else its uuid; a line of the quote the order was cut from

- `request_type` takes `Outright`, `Exchange` or `Repair`
- `exchange_type` takes `Cost plus` or `Flat rate`
- `core_disposition` takes `Overhaul`, `Repair to serviceable` or `Receive as-is`
- `return_disposition` takes `Return to inventory` or `Return to exchange vendor`
- `non_oem_allowance` takes `OEM only`, `PMA parts`, `DER repairs` or `PMA parts and DER repairs`
- `priority` takes `Low`, `Routine`, `High` or `AOG`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"sales_order":"SO-1042","part_number":"CFM56-3-BLADE","condition":"SV","quantity":"1","unit_price":"1250.00","request_type":"Outright","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Allocations

- `import_type`: `allocations`
- Row schema: `AllocationImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `sales_order_line` | Sales order line | string | yes | a sales order line, or its ID in another system | `line`, `order_line`, `line_id` | `L-1` |
| `inventory_line` | Inventory line | string | no |  | `unit`, `inventory_line_id` | `IL-1` |
| `purchase_order_line` | Purchase order line | string | no | a purchase order line, or its ID in another system | `po_line` |  |
| `repair_order_line` | Repair order line | string | no | a repair order line, or its ID in another system | `ro_line` |  |
| `quantity` | Quantity | quantity | yes |  | `qty`, `quantity_allocated` | `1` |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `inventory_line`: the ID in the same system of the unit on hand it allocates from; or name a purchase or repair order line instead
- `quantity`: what it holds now, less anything already shipped; 0 removes the allocation

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"sales_order_line":"L-1","inventory_line":"IL-1","quantity":"1","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Sales order shipments

- `import_type`: `sales_order_shipments`
- Row schema: `SalesOrderShipmentImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `sales_order_line` | Sales order line | string | yes | a sales order line, or its ID in another system | `line`, `order_line`, `line_id` | `L-1` |
| `shipment_line` | Shipment line ID in another system | string | no |  | `shipment_line_id`, `release_line`, `release_line_id` |  |
| `inventory_line` | Inventory line | string | no |  | `unit`, `inventory_line_id` |  |
| `allocation` | Allocation | string | no |  | `allocation_id`, `reservation` |  |
| `quantity` | Quantity | quantity | yes |  | `qty`, `quantity_shipped` | `1` |
| `unit_cost` | Unit cost | money | no |  | `acquisition_cost`, `cost`, `cost_per_unit` |  |
| `unit_repair_cost` | Unit repair cost | money | no |  | `repair_cost` |  |
| `shipped_on` | Shipped on | date | no |  | `ship_date`, `shipped`, `date_shipped` | `2024-03-20` |
| `shipped_at` | Shipped at | string | no |  | `ship_time`, `shipped_time` |  |
| `shipped_by` | Shipped by | string | no |  | `shipper_name` |  |
| `shipped_by_member` | Shipped by member | string | no | a member, or its ID in another system | `shipped_by_user` |  |
| `cancelled` | Cancelled | boolean | no |  | `canceled`, `is_cancelled` |  |
| `number` | Shipment number | integer | no |  | `shipment_number`, `release_number` | `5001` |
| `tracking_number` | Tracking number | string | no |  | `tracking` | `1Z999AA10123456784` |
| `warehouse` | Warehouse | string | no | a warehouse, or its ID in another system | `shipped_from`, `whse` |  |
| `requested_ship_date` | Requested ship date | date | no |  | `ship_by`, `requested_date` |  |
| `priority` | Priority | string | no |  | `urgency` |  |
| `shipped_via` | Ship via | string | no |  | `ship_method`, `shipping_method` |  |
| `pieces` | Pieces | integer | no |  | `piece_count` |  |
| `documents_only` | Documents only | boolean | no |  | `docs_only` |  |
| `ship_to_street` | Ship-to street | string | no |  | `ship_to_address`, `shipping_street` |  |
| `ship_to_city` | Ship-to city | string | no |  | `shipping_city` |  |
| `ship_to_region` | Ship-to state or region | string | no |  | `ship_to_state`, `shipping_state` |  |
| `ship_to_postal_code` | Ship-to postal code | string | no |  | `ship_to_zip`, `shipping_postal_code` |  |
| `ship_to_country` | Ship-to country | string | no | a country | `shipping_country` |  |
| `ship_to_attn` | Ship-to attn | string | no |  | `attn`, `dropship_attn`, `drop_ship_attn` |  |
| `ship_to_company` | Ship-to company | string | no | a company, or its ID in another system | `dropship_to_account`, `drop_ship_company` |  |
| `ship_to_site` | Ship-to address ID | string | no |  | `dropship_site`, `drop_ship_site` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `shipment_line`: keys the shipment's line the row is, so one order line may ship on several, and a rerun naming another allocation stages that one in its place
- `inventory_line`: the ID in the same system of the unit on hand an open shipment stages; for what shipped, the line it shipped from, which ships with its serial and trace, else blank for a unit that arrives with the shipment; a repair that shipped names the customer's unit
- `allocation`: the ID in the same system of the allocation an open shipment stages, where the line holds several of one unit
- `unit_cost`: what each unit that shipped cost; blank for none
- `unit_repair_cost`: what was spent repairing each unit that shipped; blank for none
- `shipped_on`: blank for a shipment that hasn't gone out, which stays open
- `shipped_at`: the date and time it went out, with its offset, on the day Shipped on gives; blank ships it on that day
- `shipped_by`: who shipped it, by their name in that system, kept as written; blank for nobody named
- `shipped_by_member`: the member who shipped it, by name or email address, which the shipment credits in place of Shipped by
- `cancelled`: yes cancels an open shipment an earlier import made
- `priority`: blank takes the order's
- `ship_to_street`: blank ships to the order's ship-to
- `ship_to_attn`: the person the shipment goes to
- `ship_to_company`: the company the shipment goes to, where it isn't the customer: its address book holds the ship-to
- `ship_to_site`: a company address by its ID in the row's system, else its uuid; the shipment goes to it

- `priority` takes `Low`, `Routine`, `High` or `AOG`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"sales_order_line":"L-1","quantity":"1","shipped_on":"2024-03-20","number":"5001","tracking_number":"1Z999AA10123456784","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Purchase orders

- `import_type`: `purchase_orders`
- Row schema: `PurchaseOrderImportRow`
- Key column: `number`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `number` | Number | integer | no |  | `order_number`, `po_number`, `po` | `4101` |
| `vendor` | Vendor | string | yes | a company, or its ID in another system | `company`, `vendor_name`, `supplier` | `Aerodynamic Spares` |
| `buyer` | Buyer | string | no | a buyer, or its ID in another system | `assigned_to`, `purchaser` |  |
| `vendor_reference` | Vendor reference | string | no |  | `vendor_ref`, `supplier_reference`, `quote_number` | `Q-88` |
| `status` | Status | string | yes |  | `order_status` | `Open` |
| `ordered_on` | Ordered on | date | no |  | `order_date`, `ordered`, `created_on` | `2024-03-18` |
| `currency` | Currency | string | no | a currency | `currency_code` |  |
| `payment_term` | Payment terms | string | no | a payment term, or its ID in another system | `terms`, `payment_terms` | `NET30` |
| `contact` | Contact | string | no | a contact, or its ID in another system | `contact_id` |  |
| `ship_via` | Ship via | string | no | a ship via, or its ID in another system | `ship_method` |  |
| `freight_term` | Freight term | string | no | a freight term, or its ID in another system | `ship_terms`, `freight_terms` |  |
| `fob` | FOB | string | no |  | `port_dest`, `named_place`, `incoterm_place` |  |
| `external_notes` | External notes | string | no |  | `external_comments`, `notes` |  |
| `internal_notes` | Internal notes | string | no |  | `internal_comments`, `internal_note` |  |
| `ship_to` | Ship-to facility | string | no | a facility, or its ID in another system | `ship_to_location`, `ship_to_facility` |  |
| `inventory` | Inventory code | string | no | an inventory code, or its ID in another system | `owner_code`, `inventory_code` |  |
| `drop_ship_company` | Drop ship company | string | no | a company, or its ID in another system | `dropship_to_account`, `drop_ship_to` |  |
| `drop_ship_address` | Drop ship address | string | no |  | `dropship_site`, `drop_ship_site` |  |
| `drop_ship_street` | Drop ship street | string | no |  | `dropship_street` |  |
| `drop_ship_city` | Drop ship city | string | no |  | `drop_ship_city` |  |
| `drop_ship_region` | Drop ship state or region | string | no |  | `drop_ship_state`, `drop_ship_state` |  |
| `drop_ship_postal_code` | Drop ship postal code | string | no |  | `drop_ship_zip`, `drop_ship_postal_code` |  |
| `drop_ship_country` | Drop ship country | string | no | a country | `drop_ship_country` |  |
| `drop_ship_attn` | Drop-ship attn | string | no |  | `dropship_attn` |  |
| `drop_ship_email_address` | Drop ship email address | string | no |  | `drop_ship_email` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `buyer`: a member's name or email address; blank imports a new order with no buyer
- `ship_via`: blank takes the vendor's preferred ship via
- `ship_to`: blank ships to your default facility
- `inventory`: a consignment's, naming whose inventory it receives into; blank for parts you buy
- `drop_ship_company`: naming it, or a drop-ship address, makes the order a drop ship
- `drop_ship_address`: a company address by its ID in the row's system, else its uuid
- `drop_ship_street`: an address typed out, where no drop-ship address is named; its drop-ship company is named beside it

- `status` takes `Draft`, `Open`, `Closed` or `Cancelled`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"number":"4101","vendor":"Aerodynamic Spares","vendor_reference":"Q-88","status":"Open","ordered_on":"2024-03-18","payment_term":"NET30","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Purchase order lines

- `import_type`: `purchase_order_lines`
- Row schema: `PurchaseOrderLineImportRow`
- Key column: `external_key`
- Imported into a purchase order: send its `host_uuid`, and its rows carry no `purchase_order`; a migration may send none, each row naming its purchase order in `purchase_order`, a column `GET /import_types` lists among its `columns`
- Migrates: yes, each row naming its record's ID in another system as `external_key`
- Compares: the count and `ordered_value`, once per currency the records are in, each naming its `currency_code` and in that currency's minor units, as a migration's `totals` state them

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `purchase_order` | Purchase order | string | yes | a purchase order, or its ID in another system | `order`, `po`, `order_id` | `PO-4101` |
| `part_number` | Part number | string | no | a part, or its ID in another system | `pn`, `part`, `part_no` | `CFM56-3-BLADE` |
| `charge` | Charge | string | no | a charge, or its ID in another system | `charge_code`, `fee` |  |
| `condition` | Condition | string | no | a condition, or its ID in another system | `condition_code`, `cond` | `SV` |
| `quantity` | Quantity | quantity | no |  | `qty` | `1` |
| `unit_cost` | Unit cost | money | no |  | `cost`, `price`, `unit_price` | `1250.00` |
| `need_by` | Need by | date | no |  | `need_by_date`, `required_by` |  |
| `promised_on` | Promised on | date | no |  | `expected_on`, `expected_by`, `expected_date`, `promise_date`, `due_date` |  |
| `warehouse` | Warehouse | string | no | a warehouse, or its ID in another system | `warehouse_code`, `ship_to_warehouse` |  |
| `request_type` | Type | string | no |  | `type`, `order_type`, `type_quoted` | `Outright` |
| `exchange_type` | Exchange type | string | no |  | `exchange` |  |
| `core_charge` | Core charge | money | no |  | `core_value`, `outright_price` |  |
| `core_due_days` | Core due days | integer | no |  | `core_due`, `core_days`, `core_due_in_days` |  |
| `description` | Description | string | no |  | `part_description` |  |
| `updated_promise_on` | Updated promise | date | no |  | `update_promise_date`, `updated_promise_date` |  |
| `priority` | Priority | string | no |  | `urgency` |  |
| `trace_source` | Traced to | string | no |  | `trace`, `source` |  |
| `tagged_by` | Tagged by | string | no |  | `tag_agency` |  |
| `tagged_on` | Tagged on | date | no |  | `tag_date` |  |
| `warranty_days` | Warranty days | integer | no |  | `warranty` |  |
| `inventory` | Inventory code | string | no | an inventory code, or its ID in another system | `owner_code`, `inventory_code` |  |
| `vendor_rfq_line` | Vendor RFQ line | string | no |  | `rfq_line`, `created_from_rfq` |  |
| `external_notes` | External notes | string | no |  | `external_comments`, `line_notes` |  |
| `internal_notes` | Internal notes | string | no |  | `internal_comments`, `internal_note` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `part_number`: required unless the row names a `charge`, and refused beside one
- `charge`: required unless the row names a `part_number`, and refused beside one
- `updated_promise_on`: the date the vendor moved its first promise to
- `tagged_by`: a company by its name, else the name as given
- `vendor_rfq_line`: the RFQ line it was bought from, by its ID in the row's system or its uuid; the line buys the vendor's quote on it

- `request_type` takes `Outright` or `Exchange`
- `exchange_type` takes `Cost plus` or `Flat rate`
- `priority` takes `Low`, `Routine`, `High` or `AOG`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"purchase_order":"PO-4101","part_number":"CFM56-3-BLADE","condition":"SV","quantity":"1","unit_cost":"1250.00","request_type":"Outright","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Receipts

- `import_type`: `receipts`
- Row schema: `ReceiptImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `received_against` | Received against | string | yes |  | `received_against_type`, `line_kind` | `Purchase order line` |
| `line` | Line | string | yes |  | `line_id`, `order_line` | `L-1` |
| `received_part_number` | Received part number | string | no | a part, or its ID in another system | `received_pn`, `received_part`, `part_received` |  |
| `quantity` | Quantity | quantity | yes |  | `qty`, `quantity_received` | `1` |
| `received_on` | Received on | date | yes |  | `receive_date`, `received`, `date_received` | `2024-03-20` |
| `number` | Receipt number | integer | no |  | `receipt_number` | `7001` |
| `warehouse` | Warehouse | string | no | a warehouse, or its ID in another system | `received_into`, `whse` |  |
| `inventory` | Inventory code | string | no | an inventory code, or its ID in another system | `inventory_code`, `owner_code` |  |
| `serial_number` | Serial number | string | no |  | `serial`, `sn`, `serial_number_received` |  |
| `inventory_line` | Inventory line | string | no |  | `unit`, `inventory_line_id` |  |
| `condition` | Condition | string | no | a condition, or its ID in another system | `condition_code`, `cond` |  |
| `owner` | Owner | string | no | a company, or its ID in another system | `customer`, `owned_by_account` |  |
| `trace_type` | Trace type | string | no |  | `trace` |  |
| `tag_types` | Tag types | list | no |  | `tag_type`, `cert_type`, `certificate_type`, `tag_form`, `release_form` |  |
| `trace_source` | Traced to | string | no |  | `source`, `obtained_from`, `last_operator` |  |
| `certificate_number` | Certificate number | string | no |  | `certificate`, `cert_number` |  |
| `tag_number` | Tag number | string | no |  | `tag` |  |
| `tagged_by` | Tagged by | string | no |  | `tag_agency` |  |
| `tagged_on` | Tagged on | date | no |  | `tag_date` |  |
| `tail_number` | Tail number | string | no |  | `tail` |  |
| `engine_serial_number` | Engine serial number | string | no |  | `esn`, `engine_serial` |  |
| `date_of_manufacture` | Date of manufacture | date | no |  | `manufactured_on`, `cure_date`, `dom`, `manufacture_date` |  |
| `shelf_life_expires_on` | Shelf life expires | date | no |  | `shelf_life_expiry` |  |
| `time_since_new_hours` | Hours since new | decimal | no |  | `tsn`, `time_since_new` |  |
| `time_since_overhaul_hours` | Hours since overhaul | decimal | no |  | `tso`, `time_since_overhaul` |  |
| `cycles_since_new` | Cycles since new | integer | no |  | `csn` |  |
| `cycles_since_overhaul` | Cycles since overhaul | integer | no |  | `cso` |  |
| `time_limit_hours` | Hour limit | decimal | no |  | `time_limit` |  |
| `cycle_limit` | Cycle limit | integer | no |  |  |  |
| `protected` | Protected? | boolean | no |  | `on_hold` |  |
| `protection_reason` | Protection reason | string | no | a protection reason, or its ID in another system, added when missing | `protected_reason`, `hold_reason` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `received_against`: the kind of line the unit was received against: Purchase order line, Customer return line, Manifest line, Repair order line, Customer exchange or Sales order line
- `line`: that line's ID in the same system, which an earlier import keyed
- `received_part_number`: the part number of the customer's unit on a repair line, or of a core on an exchange, where it differs from the line's part; blank takes the line's part
- `inventory`: the code the unit was received into, held to the rules receiving holds it to; blank takes the line's own
- `serial_number`: the serial a unit arrived under; a serialized part's units each take a row of their own
- `inventory_line`: the ID in the same system of the unit this receipt brought in; one already imported arrives on it, and takes a purchase order line's reservations

- `received_against` takes `Purchase order line`, `Customer return line`, `Manifest line`, `Repair order line`, `Customer exchange` or `Sales order line`
- `trace_type` takes `Air carrier`, `Repair station`, `OEM`, `Distributor`, `Government` or `Other`
- `tag_types` takes any of `FAA 8130-3`, `EASA Form 1`, `UK CAA Form 1`, `TCCA Form One`, `CASA Form 1`, `CAAC Form AAC`, `Certificate of Conformance` or `Other`, separated by `;`, `,` or `|`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"received_against":"Purchase order line","line":"L-1","quantity":"1","received_on":"2024-03-20","number":"7001","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Repair orders

- `import_type`: `repair_orders`
- Row schema: `RepairOrderImportRow`
- Key column: `number`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `number` | Number | integer | no |  | `order_number`, `ro_number`, `ro` | `5101` |
| `vendor` | Vendor | string | yes | a company, or its ID in another system | `company`, `vendor_name`, `shop`, `repair_shop` | `Aerodynamic Spares` |
| `buyer` | Buyer | string | no | a buyer, or its ID in another system | `assigned_to`, `purchaser` |  |
| `vendor_quote_number` | Vendor quote number | string | no |  | `vendor_reference`, `vendor_quote`, `quote_number` | `Q-9` |
| `status` | Status | string | yes |  | `order_status` | `Draft` |
| `priority` | Priority | string | no |  | `urgency` |  |
| `ordered_on` | Ordered on | date | no |  | `order_date`, `ordered`, `created_on` | `2024-03-18` |
| `currency` | Currency | string | no | a currency | `currency_code` |  |
| `payment_term` | Payment terms | string | no | a payment term, or its ID in another system | `terms`, `payment_terms` | `NET30` |
| `contact` | Contact | string | no | a contact, or its ID in another system | `contact_id` |  |
| `ship_via` | Ship via | string | no | a ship via, or its ID in another system | `ship_method` |  |
| `freight_term` | Freight term | string | no | a freight term, or its ID in another system | `ship_terms`, `freight_terms` |  |
| `fob` | FOB | string | no |  | `port_dest`, `named_place`, `incoterm_place` |  |
| `billing_party` | Freight paid by | string | no |  | `bill_freight_via`, `freight_billing` |  |
| `promised_on` | Promised on | date | no |  | `promise_date`, `initial_promise_date`, `due_date` |  |
| `updated_promise_on` | Updated promise | date | no |  | `update_promise_date`, `updated_promise_date` |  |
| `return_to` | Return-to facility | string | no | a facility, or its ID in another system | `return_to_facility`, `ship_to_location` |  |
| `ship_to_street` | Ship-to street | string | no |  | `ship_to_address`, `shipping_street` |  |
| `ship_to_city` | Ship-to city | string | no |  | `shipping_city` |  |
| `ship_to_region` | Ship-to state or region | string | no |  | `ship_to_state`, `shipping_state` |  |
| `ship_to_postal_code` | Ship-to postal code | string | no |  | `ship_to_zip`, `shipping_postal_code` |  |
| `ship_to_country` | Ship-to country | string | no | a country | `shipping_country` |  |
| `drop_ship_company` | Drop ship company | string | no | a company, or its ID in another system | `dropship_to_account`, `drop_ship_to` |  |
| `drop_ship_address` | Drop ship address | string | no |  | `dropship_site`, `drop_ship_site` |  |
| `drop_ship_street` | Drop ship street | string | no |  | `dropship_street` |  |
| `drop_ship_city` | Drop ship city | string | no |  | `drop_ship_city` |  |
| `drop_ship_region` | Drop ship state or region | string | no |  | `drop_ship_state`, `drop_ship_state` |  |
| `drop_ship_postal_code` | Drop ship postal code | string | no |  | `drop_ship_zip`, `drop_ship_postal_code` |  |
| `drop_ship_country` | Drop ship country | string | no | a country | `drop_ship_country` |  |
| `drop_ship_attn` | Drop-ship attn | string | no |  | `dropship_attn` |  |
| `drop_ship_email_address` | Drop ship email address | string | no |  | `drop_ship_email` |  |
| `external_notes` | Notes to shop | string | no |  | `external_comments`, `notes`, `notes_to_shop`, `shop_notes` |  |
| `internal_notes` | Internal notes | string | no |  | `internal_comments`, `internal_note` |  |
| `vendor_notes` | Vendor notes | string | no |  | `vendor_comments` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `buyer`: a member's name or email address; blank imports a new order with no buyer
- `status`: an order given Shipped to shop is imported as a draft, and becomes Shipped to shop once a line imported with a Shipped on day is on it
- `priority`: blank is Routine
- `ship_via`: blank takes the vendor's preferred ship via
- `updated_promise_on`: the date the shop moved its first promise to; the first promise itself where the order has none
- `return_to`: where the shop sends the units back; blank returns them to your default facility
- `drop_ship_company`: naming it, or a drop-ship address, makes the order a drop ship
- `drop_ship_address`: a company address by its ID in the row's system, else its uuid
- `drop_ship_street`: an address typed out, where no drop-ship address is named; its drop-ship company is named beside it

- `status` takes `Draft`, `Shipped to shop` or `Cancelled`
- `priority` takes `Low`, `Routine`, `High` or `AOG`
- `billing_party` takes `Prepaid`, `Bill recipient`, `Bill third party`, `Collect` or `Prepaid & add`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"number":"5101","vendor":"Aerodynamic Spares","vendor_quote_number":"Q-9","status":"Draft","ordered_on":"2024-03-18","payment_term":"NET30","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Repair order lines

- `import_type`: `repair_order_lines`
- Row schema: `RepairOrderLineImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `repair_order` | Repair order | string | yes | a repair order, or its ID in another system | `order`, `ro`, `order_id` | `RO-5101` |
| `part_number` | Part number | string | no | a part, or its ID in another system | `pn`, `part`, `part_no` |  |
| `charge` | Charge | string | no | a charge, or its ID in another system | `charge_code`, `fee` |  |
| `inventory_line` | Unit sent | string | no |  | `unit`, `inventory_line_id`, `original_inventory_line` | `IL-2` |
| `shipped_on` | Shipped on | date | no |  | `shipped_date` |  |
| `shipment` | Shipment | string | no |  | `release`, `shipment_id`, `release_id` |  |
| `shipment_number` | Shipment number | integer | no |  | `release_number` |  |
| `shipped_at` | Shipped at | string | no |  | `ship_time`, `shipped_time` |  |
| `shipped_by` | Shipped by | string | no |  | `shipper_name` |  |
| `shipped_by_member` | Shipped by member | string | no | a member, or its ID in another system | `shipped_by_user` |  |
| `quantity` | Quantity | quantity | no |  | `qty`, `quantity_to_repair` | `1` |
| `quantity_received` | Quantity received | quantity | no |  | `qty_received` |  |
| `repair_service` | Repair service | string | no | a repair service, or its ID in another system | `service`, `work_requested` | `Overhaul` |
| `expected_condition` | Expected condition | string | no | a condition, or its ID in another system | `condition`, `expected_part_condition` | `OH` |
| `non_oem_allowance` | Non-OEM allowance | string | no |  | `repair_type` |  |
| `estimated_unit_cost` | Estimated unit cost | money | no |  | `estimated_repair_cost`, `estimate`, `unit_cost` | `350.00` |
| `initial_estimated_unit_cost` | Initial estimated unit cost | money | no |  | `initial_unit_repair_cost`, `initial_estimate` |  |
| `final_unit_cost` | Final unit cost | money | no |  | `final_unit_repair_cost`, `final_cost` |  |
| `estimate_received_on` | Estimate received on | date | no |  | `quote_received_date` |  |
| `estimate_approved_on` | Estimate approved on | date | no |  | `quote_approved_date` |  |
| `final_cost_received_on` | Final cost received on | date | no |  | `final_cost_date` |  |
| `inventory` | Inventory code | string | no | an inventory code, or its ID in another system | `owner_code`, `inventory_code` |  |
| `description` | Description | string | no |  | `part_description` |  |
| `external_notes` | External notes | string | no |  | `external_comments`, `line_notes` |  |
| `internal_notes` | Internal notes | string | no |  | `internal_comments`, `internal_note` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `part_number`: required unless the row names a `charge` or the unit it sends, whose part it takes; refused beside a charge
- `charge`: required unless the row names a `part_number`, and refused beside one
- `inventory_line`: the unit of your own inventory it sends to the shop, by its ID in the row's system or its uuid; blank names no unit yet
- `shipped_on`: the day its unit shipped to the shop; blank for not shipped, still reserved here
- `shipment`: the shipment its unit went to the shop on, by its ID in the same system; rows naming one share it, and blank gives the row its own
- `shipment_number`: the number a new shipment takes; blank takes the next one free
- `shipped_at`: the date and time it went out, with its offset, on the day Shipped on gives; blank ships it on that day
- `shipped_by`: who shipped it, by their name in that system, kept as written; blank for nobody named
- `shipped_by_member`: the member who shipped it, by name or email address, which the shipment credits in place of Shipped by
- `quantity`: blank takes 1
- `quantity_received`: how many of the quantity had already come back, which the inventory line it sends must leave out of its count: they are added back to ship; blank is 0. Read only as the row ships the line; give a row of the Receipts import to receive them
- `expected_condition`: blank takes the repair service's default condition
- `estimated_unit_cost`: blank takes the vendor's repair price, else 0
- `inventory`: the inventory the unit comes back into, the one it left when blank

- `non_oem_allowance` takes `OEM only`, `PMA parts`, `DER repairs` or `PMA parts and DER repairs`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"repair_order":"RO-5101","inventory_line":"IL-2","quantity":"1","repair_service":"Overhaul","expected_condition":"OH","estimated_unit_cost":"350.00","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Repair order issues

- `import_type`: `repair_order_issues`
- Row schema: `RepairOrderIssueImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `repair_order_line` | Repair order line | string | yes | a repair order line, or its ID in another system | `ro_line`, `line`, `line_id` | `ROL-1` |
| `part_number` | Part number | string | no | a part, or its ID in another system | `pn`, `part`, `part_no` |  |
| `condition` | Condition | string | no | a condition, or its ID in another system | `condition_code` |  |
| `inventory_line` | Inventory line | string | no |  | `unit`, `inventory_line_id` | `IL-1` |
| `quantity` | Quantity | quantity | yes |  | `qty`, `quantity_to_issue_in_all` | `2` |
| `quantity_issued` | Quantity issued | quantity | no |  | `issued` | `0` |
| `quantity_returned` | Quantity returned | quantity | no |  | `restocked`, `quantity_restocked` | `0` |
| `quantity_reserved` | Quantity reserved | quantity | no |  | `reserved` |  |
| `shipped_on` | Shipped on | date | no |  | `shipped_date` |  |
| `shipment` | Shipment | string | no |  | `release`, `shipment_id`, `release_id` |  |
| `shipment_number` | Shipment number | integer | no |  | `release_number` |  |
| `shipped_at` | Shipped at | string | no |  | `ship_time`, `shipped_time` |  |
| `shipped_by` | Shipped by | string | no |  | `shipper_name` |  |
| `shipped_by_member` | Shipped by member | string | no | a member, or its ID in another system | `shipped_by_user` |  |
| `quantity_to_issue` | Quantity to issue | quantity | no |  | `issue_on_receipt` |  |
| `market_value` | Market value | money | no |  | `market_value_each` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `repair_order_line`: the line, by its ID in the same system, whose repair takes the parts
- `part_number`: required unless the row names an inventory line, whose part it takes
- `condition`: blank takes the inventory line's
- `inventory_line`: the ID, in the same system, of the unit its parts come off, imported first; required while it reserves any
- `quantity`: how many it takes in all, more than 0
- `quantity_issued`: how many the vendor already used in the repair, which its inventory line no longer counts; blank is 0
- `quantity_returned`: how many already came back onto its inventory line; blank is 0
- `quantity_reserved`: how many it still holds of its inventory line, here or at the vendor; blank holds all it hasn't issued or returned
- `shipped_on`: the day the parts it holds shipped to the vendor; blank for not shipped, still reserved here
- `shipment`: the shipment the parts it holds went to the vendor on, by its ID in the same system; rows naming one share it, and blank gives the row its own
- `shipment_number`: the number a new shipment takes; blank takes the next one free
- `shipped_at`: the date and time it went out, with its offset, on the day Shipped on gives; blank ships it on that day
- `shipped_by`: who shipped it, by their name in that system, kept as written; blank for nobody named
- `shipped_by_member`: the member who shipped it, by name or email address, which the shipment credits in place of Shipped by
- `quantity_to_issue`: of the parts at the vendor, how many issue as the repaired unit is received, which then carries their cost; blank is 0
- `market_value`: each part's market value, in the account's currency

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"repair_order_line":"ROL-1","inventory_line":"IL-1","quantity":"2","quantity_issued":"0","quantity_returned":"0","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Vendor returns

- `import_type`: `vendor_returns`
- Row schema: `VendorReturnImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `purchase_order_line` | Purchase order line | string | yes | a purchase order line, or its ID in another system | `po_line`, `line`, `line_id` | `L-1` |
| `receipt` | Receipt | string | no |  | `receipt_id` | `RC-1` |
| `serial_number` | Serial number | string | no |  | `serial`, `sn` |  |
| `inventory_line` | Inventory line | string | no |  | `unit`, `inventory_line_id` | `IL-1` |
| `quantity` | Quantity | quantity | yes |  | `qty`, `quantity_returned` | `1` |
| `quantity_shipped` | Quantity shipped | quantity | no |  | `shipped`, `shipped_quantity` |  |
| `shipped_on` | Shipped on | date | no |  | `shipped_date` |  |
| `shipment` | Shipment | string | no |  | `release`, `shipment_id`, `release_id` |  |
| `shipment_number` | Shipment number | integer | no |  | `release_number` |  |
| `shipped_at` | Shipped at | string | no |  | `ship_time`, `shipped_time` |  |
| `shipped_by` | Shipped by | string | no |  | `shipper_name` |  |
| `shipped_by_member` | Shipped by member | string | no | a member, or its ID in another system | `shipped_by_user` |  |
| `quantity_credited` | Quantity credited | quantity | no |  | `credited` |  |
| `applies_to_bills` | Applies to bills? | boolean | no |  | `applied_to_bills` |  |
| `credited_on` | Credited on | date | no |  | `credit_date` |  |
| `number` | Return number | integer | no |  | `return_number`, `rtv_number` | `4401` |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `purchase_order_line`: the line that bought the units going back
- `receipt`: the receipt that brought them in, by its ID in the same system; blank takes the one under the row's serial number, else the earliest with enough left
- `serial_number`: the serial of the unit going back, which finds its receipt
- `inventory_line`: the unit going back, by its ID in the same system, imported first; required while any is still to ship
- `quantity`: how many go back in all
- `quantity_shipped`: how many of them already shipped back, which the inventory line no longer counts; blank is 0
- `shipped_on`: the day the units shipped to the vendor; blank for not shipped, still reserved here
- `shipment`: the shipment the units went to the vendor on, by its ID in the same system; rows naming one share it, and blank gives the row its own
- `shipment_number`: the number a new shipment takes; blank takes the next one free
- `shipped_at`: the date and time it went out, with its offset, on the day Shipped on gives; blank ships it on that day
- `shipped_by`: who shipped it, by their name in that system, kept as written; blank for nobody named
- `shipped_by_member`: the member who shipped it, by name or email address, which the shipment credits in place of Shipped by
- `quantity_credited`: how many of those shipped back the vendor credited, each on a bill imported first; blank is 0
- `applies_to_bills`: whether the credit pays off what the bills for those units still owe; blank is yes, and no leaves it to apply later
- `credited_on`: the credit's date; blank takes the day they shipped

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"purchase_order_line":"L-1","receipt":"RC-1","inventory_line":"IL-1","quantity":"1","number":"4401","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Vendor exchanges

- `import_type`: `vendor_exchanges`
- Row schema: `VendorExchangeImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `purchase_order_line` | Purchase order line | string | yes | a purchase order line, or its ID in another system | `po_line`, `line`, `line_id` | `L-1` |
| `quantity_owed` | Cores owed | quantity | yes |  | `cores_owed`, `qty` | `1` |
| `received_on` | Received on | date | yes |  | `date_received`, `receive_date` | `2024-03-20` |
| `core_due_on` | Core due | date | no |  | `core_due_date`, `due_on` |  |
| `status` | Status | string | yes |  | `exchange_status` | `Open` |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `purchase_order_line`: the exchange line that owes the cores
- `quantity_owed`: how many cores the vendor was owed in all, those that went back included; each of those is a row of Vendor core returns
- `received_on`: the day the exchange unit arrived
- `core_due_on`: blank falls due the line's core due days after it arrived
- `status`: Open for one that shows Core owed or Core shipped, or has a core still to be imported as sent back: it closes once it owes nothing more

- `status` takes `Open`, `Closed` or `Cancelled`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"purchase_order_line":"L-1","quantity_owed":"1","received_on":"2024-03-20","status":"Open","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Vendor core returns

- `import_type`: `vendor_core_returns`
- Row schema: `VendorCoreReturnImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `purchase_order_line` | Purchase order line | string | yes | a purchase order line, or its ID in another system | `po_line`, `line`, `line_id` | `L-1` |
| `inventory_line` | Inventory line | string | yes |  | `unit`, `core`, `inventory_line_id` | `IL-1` |
| `quantity` | Quantity | quantity | yes |  | `qty` | `1` |
| `shipped_on` | Shipped on | date | no |  | `shipped_date` |  |
| `shipment` | Shipment | string | no |  | `release`, `shipment_id`, `release_id` |  |
| `shipment_number` | Shipment number | integer | no |  | `release_number` |  |
| `shipped_at` | Shipped at | string | no |  | `ship_time`, `shipped_time` |  |
| `shipped_by` | Shipped by | string | no |  | `shipper_name` |  |
| `shipped_by_member` | Shipped by member | string | no | a member, or its ID in another system | `shipped_by_user` |  |
| `unit_cost` | Unit cost | money | no |  | `acquisition_cost`, `cost` |  |
| `unit_repair_cost` | Unit repair cost | money | no |  | `repair_cost` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `purchase_order_line`: the exchange line whose core it is, its exchange imported first
- `inventory_line`: the core, by its ID in the same system, imported first
- `shipped_on`: the day the core shipped to the vendor; blank for not shipped, still reserved here
- `shipment`: the shipment the core went to the vendor on, by its ID in the same system; rows naming one share it, and blank gives the row its own
- `shipment_number`: the number a new shipment takes; blank takes the next one free
- `shipped_at`: the date and time it went out, with its offset, on the day Shipped on gives; blank ships it on that day
- `shipped_by`: who shipped it, by their name in that system, kept as written; blank for nobody named
- `shipped_by_member`: the member who shipped it, by name or email address, which the shipment credits in place of Shipped by
- `unit_cost`: what each core cost, read only where its first row says it shipped; blank for none
- `unit_repair_cost`: what was spent repairing each core, read only where its first row says it shipped; blank for none

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"purchase_order_line":"L-1","inventory_line":"IL-1","quantity":"1","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Invoices

- `import_type`: `invoices`
- Row schema: `InvoiceImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`
- Compares: the count and `billed_value` and `owed_value`, once per currency the records are in, each naming its `currency_code` and in that currency's minor units, as a migration's `totals` state them

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `shipment` | Shipment | string | yes | a shipment, or its ID in another system | `release`, `shipment_id`, `release_id` | `S-1` |
| `sales_order_line` | Sales order line | string | no | a sales order line, or its ID in another system | `line`, `order_line`, `line_id` | `L-1` |
| `shipment_line` | Shipment line | string | no | a shipment line, or its ID in another system | `shipment_line_id`, `release_line`, `release_line_id` |  |
| `charge` | Charge | string | no | a charge, or its ID in another system | `charge_code`, `fee` |  |
| `quantity` | Quantity | quantity | no |  | `qty`, `quantity_billed` |  |
| `unit_price` | Unit price | money | yes |  | `price`, `billed_price` | `1250.00` |
| `description` | Description | string | no |  | `line_description`, `line_comments` |  |
| `number` | Invoice number | integer | no |  | `invoice_number` | `9001` |
| `invoice_date` | Invoice date | date | yes |  | `invoiced_on`, `date` | `2024-03-21` |
| `status` | Status | string | yes |  | `invoice_status` | `Paid` |
| `sent_on` | Sent on | date | no |  | `sent`, `date_sent` |  |
| `paid_on` | Paid on | date | no |  | `paid`, `date_paid` |  |
| `voided_on` | Voided on | date | no |  | `voided`, `date_voided` |  |
| `customer_po_number` | Customer PO | string | no |  | `customer_po`, `po`, `po_number` |  |
| `payment_term` | Payment terms | string | no | a payment term, or its ID in another system | `terms`, `payment_terms` |  |
| `bill_to_street` | Bill-to street | string | no |  | `bill_to_address`, `billing_street` |  |
| `bill_to_city` | Bill-to city | string | no |  | `billing_city` |  |
| `bill_to_region` | Bill-to state or region | string | no |  | `bill_to_state`, `billing_state` |  |
| `bill_to_postal_code` | Bill-to postal code | string | no |  | `bill_to_zip`, `billing_postal_code` |  |
| `bill_to_country` | Bill-to country | string | no | a country | `billing_country` |  |
| `corrected` | Corrected | money | no |  | `corrected_amount` |  |
| `corrected_on` | Corrected on | date | no |  | `correction_date` |  |
| `corrected_by` | Corrected by | string | no |  | `correction_number` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `sales_order_line`: required unless the row names a `charge`, and refused beside one
- `shipment_line`: the ID in the same system of the shipment's line the row bills, needed only where the shipment ships the order line on more than one
- `charge`: required unless the row names a `sales_order_line`, and refused beside one; a charge added to the bill
- `quantity`: how many the row bills: on a `sales_order_line` row, no more than shipped, and blank bills all that shipped, or on a later upload leaves a draft's line as it is; on a `charge` row, 1 when blank
- `unit_price`: below 0 only for a charge, as a discount is; a part's is 0 or more
- `description`: what the invoice says of the line; blank gives a new line the sales order line's or the charge's own, and leaves a draft's line as it is
- `payment_term`: blank takes the sales order's
- `bill_to_street`: blank takes the sales order's bill-to
- `corrected`: how much a later credit took off the line, which is imported as a correction of the sent invoice; needs `corrected_on`
- `corrected_on`: the day of that credit; an invoice's lines corrected on one day under one `corrected_by` share one correction
- `corrected_by`: another system's number for that credit, kept in the correction's internal notes; the correction takes CorePilot's next invoice number

- `status` takes `Draft`, `Sent`, `Paid` or `Void`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"shipment":"S-1","sales_order_line":"L-1","unit_price":"1250.00","number":"9001","invoice_date":"2024-03-21","status":"Paid","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Customer returns

- `import_type`: `customer_returns`
- Row schema: `CustomerReturnImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `sales_order_line` | Sales order line | string | yes | a sales order line, or its ID in another system | `line`, `order_line`, `line_id` | `L-1` |
| `return_line` | Return line ID in another system | string | no |  | `return_line_id`, `customer_return_line`, `customer_return_line_id` | `RL-1` |
| `shipment` | Shipment | string | yes | a shipment, or its ID in another system | `release`, `shipment_id`, `release_id` | `S-1` |
| `shipment_line` | Shipment line | string | no | a shipment line, or its ID in another system | `shipment_line_id`, `release_line`, `release_line_id` |  |
| `quantity` | Quantity | quantity | yes |  | `qty`, `quantity_returned` | `1` |
| `unit_price` | Credit price | money | no |  | `price`, `credit_price` |  |
| `status` | Status | string | yes |  | `return_status` | `Closed` |
| `number` | Return number | integer | no |  | `return_number`, `rma_number` | `3001` |
| `assignee` | Assignee | string | no | an assignee, or its ID in another system | `assigned_to` |  |
| `return_type` | Return type | string | no |  | `type`, `rma_type` | `Credit` |
| `replacement_line` | Replacement order line | string | no | a sales order line, or its ID in another system | `replacement`, `replacement_so_line` |  |
| `reason` | Return reason | string | no | a return reason, or its ID in another system, added when missing | `return_reason` |  |
| `inventory` | Inventory code | string | no | an inventory code, or its ID in another system | `owner_code`, `inventory_code` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `return_line`: keys the return's line the row is, so a receipts or credit memos import's row can name it
- `shipment`: the shipment the line came back from
- `shipment_line`: the ID in the same system of the shipment's line that came back, needed only where the shipment ships the order line on more than one
- `unit_price`: what a unit is credited at, the line's sold price when blank
- `assignee`: a member's name or email address; a return's rows share it
- `return_type`: what the customer is owed; a return's rows share it
- `replacement_line`: the customer's order line sending a unit in place of this one
- `reason`: why the line came back, added to your return reasons where it isn't one yet
- `inventory`: the inventory the line's units come back into, the one they shipped from when blank

- `status` takes `Open`, `Closed` or `Cancelled`
- `return_type` takes `Credit`, `Warranty repair` or `Warranty replacement`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"sales_order_line":"L-1","return_line":"RL-1","shipment":"S-1","quantity":"1","status":"Closed","number":"3001","return_type":"Credit","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Credit memos

- `import_type`: `credit_memos`
- Row schema: `CreditMemoImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`
- Compares: the count and `credited_value`, once per currency the records are in, each naming its `currency_code` and in that currency's minor units, as a migration's `totals` state them

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `customer_return` | Customer return | string | yes | a customer return, or its ID in another system | `return`, `rma`, `return_id` | `R-1` |
| `sales_order_line` | Sales order line | string | yes | a sales order line, or its ID in another system | `line`, `order_line`, `line_id` | `L-1` |
| `shipment` | Shipment | string | no | a shipment, or its ID in another system | `release`, `shipment_id`, `release_id` |  |
| `return_line` | Return line | string | no | a customer return line, or its ID in another system | `return_line_id`, `customer_return_line`, `customer_return_line_id` |  |
| `quantity` | Quantity | quantity | yes |  | `qty`, `quantity_credited` | `1` |
| `unit_price` | Credit price | money | yes |  | `price`, `credit_price` | `1250.00` |
| `description` | Description | string | no |  | `line_description`, `line_comments` |  |
| `number` | Credit memo number | string | no |  | `credit_memo_number` |  |
| `invoice_date` | Credit memo date | date | yes |  | `credit_memo_date`, `credited_on`, `date` | `2024-04-05` |
| `status` | Status | string | yes |  | `credit_memo_status` | `Sent` |
| `sent_on` | Sent on | date | no |  | `sent`, `date_sent` |  |
| `voided_on` | Voided on | date | no |  | `voided`, `date_voided` |  |
| `payment_term` | Payment terms | string | no | a payment term, or its ID in another system | `terms`, `payment_terms` |  |
| `bill_to_street` | Bill-to street | string | no |  | `bill_to_address`, `billing_street` |  |
| `bill_to_city` | Bill-to city | string | no |  | `billing_city` |  |
| `bill_to_region` | Bill-to state or region | string | no |  | `bill_to_state`, `billing_state` |  |
| `bill_to_postal_code` | Bill-to postal code | string | no |  | `bill_to_zip`, `billing_postal_code` |  |
| `bill_to_country` | Bill-to country | string | no | a country | `billing_country` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `shipment`: the shipment the line came back from, needed only where the return brings it back from more than one
- `return_line`: the ID in the same system of the return's line the row credits, needed only where the return brings the order line back from one shipment on more than one line
- `description`: what the credit memo says of the line; blank gives a new line the sales order line's own, and leaves a draft's line as it is
- `number`: kept in the credit memo's internal notes, and it takes CorePilot's next invoice number, unless Credit memo numbers is set to keep it as the invoice number
- `payment_term`: blank takes the sales order's
- `bill_to_street`: blank takes the sales order's bill-to

- `status` takes `Draft`, `Sent` or `Void`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"customer_return":"R-1","sales_order_line":"L-1","quantity":"1","unit_price":"1250.00","invoice_date":"2024-04-05","status":"Sent","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Customer exchanges

- `import_type`: `customer_exchanges`
- Row schema: `CustomerExchangeImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `sales_order_line` | Sales order line | string | yes | a sales order line, or its ID in another system | `line`, `order_line`, `line_id` | `L-1` |
| `quantity_owed` | Cores owed | quantity | yes |  | `cores_owed`, `quantity_on_exchange`, `qty` | `1` |
| `shipped_on` | Shipped on | date | yes |  | `date_shipped`, `ship_date` | `2024-03-20` |
| `core_due_on` | Core due | date | no |  | `core_due_date`, `due_on` |  |
| `status` | Status | string | yes |  | `exchange_status` | `Open` |
| `core_repair_lines` | Core repair lines | list | no | a sales order line, or its ID in another system | `repair_charge_lines` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `sales_order_line`: the line whose shipment owes the cores: an exchange line, or a rental or outright line the source expects a core back on
- `quantity_owed`: how many cores went out on exchange; 0 only on an Open row whose line has more to ship
- `shipped_on`: the day the exchange unit shipped
- `core_due_on`: blank falls due the line's core due days after it shipped
- `core_repair_lines`: the order's charge lines billing the repair of its cores

- `status` takes `Open`, `Closed` or `Cancelled`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"sales_order_line":"L-1","quantity_owed":"1","shipped_on":"2024-03-20","status":"Open","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Customer payments

- `import_type`: `customer_payments`
- Row schema: `CustomerPaymentImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `customer` | Customer | string | yes | a company, or its ID in another system | `company`, `account`, `customer_name` | `Aerodynamic Spares` |
| `amount` | Amount | money | yes |  | `amount_paid`, `payment_amount` | `1000.00` |
| `refunded` | Refunded | money | no |  | `refund`, `refunded_amount`, `amount_refunded` |  |
| `paid_on` | Paid on | date | no |  | `date`, `payment_date`, `received_on` | `2024-03-05` |
| `reference` | Reference | string | no |  | `check_number`, `customer_ref`, `memo` | `Wire 5521` |
| `currency` | Currency | string | no | a currency | `currency_code` |  |
| `status` | Status | string | no |  | `payment_status` | `Recorded` |
| `invoices` | Invoices | list | no |  | `invoice`, `invoice_ids`, `applied_to` |  |
| `held_for` | Held for orders | list | no |  | `held_for_orders`, `deposit_for`, `orders` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `amount`: what the customer paid, before any refund; for a voided one, what it was for
- `refunded`: how much of the amount was given back to the customer, recorded as a refund on the day it was paid; blank is none
- `paid_on`: blank is today
- `currency`: blank takes the customer's, else the organization's
- `status`: Recorded, or Voided for one the source cancelled; blank or Open is Recorded
- `invoices`: each invoice it is applied to, as the invoice's ID in the same system, an equals sign and the amount, such as 2041=300.00; an ID alone keeps what is applied to that invoice; on a re-send, it is unapplied from that system's invoices the cell leaves out
- `held_for`: each sales order it is held for, as the order's ID in the same system, an equals sign and the amount, such as 1042=300.00; on a re-send, it is no longer held for that system's orders the cell leaves out

- `status` takes `Recorded` or `Voided`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"customer":"Aerodynamic Spares","amount":"1000.00","paid_on":"2024-03-05","reference":"Wire 5521","status":"Recorded","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Vouchers

- `import_type`: `vouchers`
- Row schema: `VoucherImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`
- Compares: the count and `owed_value`, once per currency the records are in, each naming its `currency_code` and in that currency's minor units, as a migration's `totals` state them

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `voucher` | Voucher | string | yes |  | `voucher_id`, `bill`, `bill_id` | `V-1` |
| `purchase_order_line` | Purchase order line | string | no | a purchase order line, or its ID in another system | `po_line` | `L-1` |
| `repair_order_line` | Repair order line | string | no | a repair order line, or its ID in another system | `ro_line` |  |
| `quantity` | Quantity | quantity | yes |  | `qty`, `quantity_billed` | `2` |
| `unit_cost` | Unit cost | money | yes |  | `cost`, `billed_cost` | `125.50` |
| `serial_number` | Serial number | string | no |  | `serial` |  |
| `invoice_number` | Vendor invoice number | string | no |  | `vendor_invoice`, `invoice` | `INV-77` |
| `invoice_date` | Invoice date | date | no |  | `invoiced_on`, `date_of_invoice` | `2024-03-21` |
| `due_on` | Due on | date | no |  | `due_date` |  |
| `status` | Status | string | yes |  | `voucher_status` | `Approved` |
| `quantity_paid` | Quantity paid | quantity | no |  | `paid_quantity` |  |
| `final_bill` | Final bill? | boolean | no |  | `last_bill` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `voucher`: the bill's ID in the other system; the rows giving one ID are one voucher's lines
- `purchase_order_line`: the order line it bills; required unless the row names a `repair_order_line`, and refused beside one; a bill's rows on one lot's package add up on one voucher line
- `repair_order_line`: the repair order line it bills; required unless the row names a `purchase_order_line`, and refused beside one
- `unit_cost`: what the vendor billed a unit, 0 or more
- `serial_number`: the received unit it bills first; blank bills the earliest no other row names
- `invoice_number`: required on an approved one
- `invoice_date`: required on an approved one
- `due_on`: blank takes the payment terms'
- `status`: Approved, Draft for one the source never approved, or Cancelled
- `quantity_paid`: how many of its units were paid for before the cut-over; an approved one's only, and a later upload giving more records the difference as another payment
- `final_bill`: yes on the vendor's last bill for a lot's package, which leaves nothing on it to bill though its bills total less than its price

- `status` takes `Draft`, `Approved` or `Cancelled`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"voucher":"V-1","purchase_order_line":"L-1","quantity":"2","unit_cost":"125.50","invoice_number":"INV-77","invoice_date":"2024-03-21","status":"Approved","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Vendor payments

- `import_type`: `vendor_payments`
- Row schema: `VendorPaymentImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `purchase_order` | Purchase order | string | no | a purchase order, or its ID in another system | `po`, `po_id` | `PO-4101` |
| `repair_order` | Repair order | string | no | a repair order, or its ID in another system | `ro`, `ro_id` |  |
| `amount` | Amount | money | yes |  | `amount_paid`, `payment_amount` | `1000.00` |
| `paid_on` | Paid on | date | no |  | `date`, `payment_date` | `2024-03-05` |
| `reference` | Reference | string | no |  | `check_number`, `memo` | `Wire 5521` |
| `status` | Status | string | no |  | `payment_status` | `Recorded` |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `purchase_order`: the order it was paid on; required unless the row names a `repair_order`, and refused beside one
- `repair_order`: the repair order it was paid on; required unless the row names a `purchase_order`, and refused beside one
- `amount`: what the vendor was paid, in the order's currency; for a voided one, what it was for
- `paid_on`: blank is today
- `status`: Recorded, or Voided for one the source cancelled; blank is Recorded

- `status` takes `Recorded` or `Voided`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"purchase_order":"PO-4101","amount":"1000.00","paid_on":"2024-03-05","reference":"Wire 5521","status":"Recorded","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Manifests

- `import_type`: `manifests`
- Row schema: `ManifestImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `name` | Manifest name | string | yes |  | `manifest` | `Lot 7 teardown` |
| `inventory` | Inventory code | string | yes | an inventory code, or its ID in another system | `owner_code`, `inventory_code` | `LOT-7` |
| `purchase_order_line` | Purchase order line | string | no |  | `package`, `package_line`, `po_line` |  |
| `manifest_line` | Manifest line ID in another system | string | no |  | `line_id`, `manifest_line_id` | `ML-1` |
| `part_number` | Part number | string | no | a part, or its ID in another system | `pn`, `part`, `part_no` | `CFM56-3-BLADE` |
| `quantity` | Quantity | quantity | no |  | `qty`, `expected` | `1` |
| `condition` | Condition | string | no | a condition, or its ID in another system | `condition_code`, `cond` | `AR` |
| `serial_number` | Serial number | string | no |  | `serial`, `sn`, `serial_no` |  |
| `warehouse` | Warehouse | string | no | a warehouse, or its ID in another system | `whse`, `wh` |  |
| `bin` | Bin | string | no |  | `location`, `loc` |  |
| `unit_price` | Unit price | money | no |  | `price` |  |
| `price_effective_from` | Price date | date | no |  | `price_date`, `effective_from` |  |
| `quantity_scrapped` | Quantity scrapped | quantity | no |  | `scrapped_quantity`, `qty_scrapped`, `scrapped` |  |
| `line_status` | Line status | string | no |  | `manifest_line_status` |  |
| `status` | Status | string | no |  | `manifest_status` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `name`: the rows giving one manifest ID give it one name
- `inventory`: the lot whose cost pool the manifest lists the parts of
- `purchase_order_line`: the ID in the same system of the order line that bought the lot's package, whose parts the manifest lists
- `manifest_line`: blank, with the part number and quantity, on a row naming the manifest alone
- `bin`: a bin at the warehouse's facility, which the import never makes
- `unit_price`: in the lot's currency, more than 0; blank names no price
- `quantity_scrapped`: how many were scrapped where they were, none when blank
- `line_status`: Open when blank
- `status`: the rows giving one manifest ID give it one status, Open when blank

- `line_status` takes `Open` or `Cancelled`
- `status` takes `Open`, `Complete` or `Cancelled`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"name":"Lot 7 teardown","inventory":"LOT-7","manifest_line":"ML-1","part_number":"CFM56-3-BLADE","quantity":"1","condition":"AR","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Inventory transfers

- `import_type`: `inventory_transfers`
- Row schema: `InventoryTransferImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `number` | Transfer number | integer | no |  | `transfer_number` | `42` |
| `to_warehouse` | To warehouse | string | no | a warehouse, or its ID in another system | `destination_warehouse`, `ending_warehouse` | `MAIN` |
| `to_bin` | To bin | string | no | a bin, or its ID in another system | `destination_bin`, `ending_bin` | `A-1` |
| `from_facility` | From facility | string | no | a facility, or its ID in another system | `origin_facility`, `starting_facility` | `Fort Worth` |
| `expected_on` | Expected on | date | no |  | `expected_date` | `2019-03-01` |
| `completed_at` | Completed at | string | no |  | `received_at` | `2019-03-04T10:15:00Z` |
| `note` | Note | string | no |  | `notes`, `comments` | `Rush` |
| `transfer_line` | Transfer line ID in another system | string | no |  | `line_id`, `transfer_line_id` | `TL-1` |
| `inventory_line` | Inventory line | string | no |  | `unit`, `inventory_line_id` | `IL-1` |
| `quantity` | Quantity | quantity | no |  | `qty`, `quantity_moved` | `1` |
| `from_warehouse` | From warehouse | string | no | a warehouse, or its ID in another system | `starting_warehouse` | `CRIB` |
| `from_inventory` | From inventory code | string | no | an inventory code, or its ID in another system | `from_owner_code` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `number`: the number after TRF-, one per transfer ID; blank takes the next
- `to_warehouse`: the warehouse its units went to; a transfer names this, To bin, or both
- `to_bin`: the bin its units went to, at To warehouse's facility when both are given
- `from_facility`: the facility its units came from
- `expected_on`: the day it was expected at its destination
- `completed_at`: when it was received at its destination, a date and time with its time zone; blank leaves it complete with no time
- `note`: the transfer's note, the one thing a later row for the same transfer changes
- `transfer_line`: the line's own ID; blank for a transfer with no lines, with the line cells after it blank too
- `inventory_line`: the ID, in the same system, of the inventory line the line moved, imported first; it stays where that system left it
- `quantity`: how many the line moved, more than 0
- `from_warehouse`: the warehouse the line's units left
- `from_inventory`: the inventory code the line's units moved from; blank takes the inventory line's own

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"number":"42","to_warehouse":"MAIN","to_bin":"A-1","from_facility":"Fort Worth","expected_on":"2019-03-01","completed_at":"2019-03-04T10:15:00Z","note":"Rush","transfer_line":"TL-1","inventory_line":"IL-1","quantity":"1","from_warehouse":"CRIB","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Messages

- `import_type`: `messages`
- Row schema: `MessageImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `about` | About | string | yes |  | `about_type`, `record_type`, `related_to` | `Purchase order` |
| `about_key` | About ID in another system | string | yes |  | `about_id`, `related_to_id`, `record_id` | `PO-1` |
| `direction` | Direction | string | yes |  | `sent_or_received` | `Sent` |
| `occurred_at` | Sent at | string | no |  | `message_date`, `date`, `sent_on` | `2019-03-04T10:15:00Z` |
| `subject` | Subject | string | no |  | `title` | `Your order` |
| `body` | Body | string | no |  | `text_body`, `body_plain`, `text` | `Please find the order attached.` |
| `from_address` | From | string | no |  | `from`, `sender` | `buyer@example.com` |
| `to_addresses` | To | string | no |  | `to`, `to_address`, `recipients` | `parts@example.com` |
| `cc_addresses` | Cc | string | no |  | `cc`, `cc_address` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `about`: the kind of record the email is about: Company, Sales order, Invoice, Purchase order, Repair order, Customer return, Vendor RFQ, Customer quote or Shipment
- `about_key`: that record's ID in the same system, which an earlier import keyed
- `direction`: Sent or Received
- `occurred_at`: a date and time with its time zone, as 2019-03-04T10:15:00Z; blank is now
- `to_addresses`: addresses separated by semicolons or commas
- `cc_addresses`: addresses separated by semicolons or commas

- `about` takes `Company`, `Sales order`, `Invoice`, `Purchase order`, `Repair order`, `Customer return`, `Vendor RFQ`, `Customer quote` or `Shipment`
- `direction` takes `Sent` or `Received`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"about":"Purchase order","about_key":"PO-1","direction":"Sent","occurred_at":"2019-03-04T10:15:00Z","subject":"Your order","body":"Please find the order attached.","from_address":"buyer@example.com","to_addresses":"parts@example.com","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Events

- `import_type`: `events`
- Row schema: `EventImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `kind` | Kind | string | yes |  | `activity_kind` | `Logged` |
| `about` | About | string | yes |  | `about_type`, `record_type`, `related_to` | `Purchase order` |
| `about_key` | About ID in another system | string | no |  | `about_id`, `related_to_id`, `record_id` | `PO-1` |
| `line_key` | Line ID in another system | string | no |  | `line_id` |  |
| `unit_key` | Inventory line ID in another system | string | no |  | `inventory_line_id`, `unit_id` |  |
| `occurred_at` | Occurred at | string | no |  | `activity_date`, `date`, `completed_at` | `2019-03-04T10:15:00Z` |
| `by` | By | string | no |  | `author`, `owner`, `logged_by` | `Dana Example` |
| `member` | Member | string | no | a member, or its ID in another system | `membership`, `user` |  |
| `activity` | Activity | string | no |  | `activity_type`, `type`, `subtype` | `Call` |
| `subject` | Subject | string | no |  |  | `Call about the valve` |
| `note` | Note | string | no |  | `description` |  |
| `status` | Status | string | no |  |  | `Completed` |
| `due_on` | Due date | date | no |  | `due`, `due_date` |  |
| `contact` | Contact | string | no |  | `who` |  |
| `reference` | Reference | string | no |  | `name`, `number` |  |
| `doc_type` | Document type | string | no |  |  |  |
| `debits` | Debits | string | no |  |  |  |
| `credits` | Credits | string | no |  |  |  |
| `changes` | Changes | string | no |  | `field_changes` | `description	Description	Disk	Fan disk	text` |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `kind`: Logged (a task, call or email someone logged), Posted (an entry it posted to accounting), Created (the record's creation) or Updated (an edit of its fields)
- `about`: the kind of record the act is about: Company, Sales order, Invoice, Purchase order, Repair order, Customer return, Vendor RFQ, Customer quote, Shipment, Voucher, Customer exchange, Inventory line, Inventory code, Part, Company address, Contact, Facility, Warehouse, Bin, Alternate, Part price, Repair price, Vendor part price, Vendor repair price, Vendor inventory line, Manifest, Inventory transfer, Receipt or Vendor return
- `about_key`: that record's ID in the same system, which an earlier import keyed; blank where its line names it
- `line_key`: the record's line it was about, by its ID in the same system, on an invoice, shipment, voucher, purchase or repair order; for a customer exchange, the sales order line it exchanges
- `unit_key`: an inventory line it moved, by its ID in the same system
- `occurred_at`: a date and time with its time zone, as 2019-03-04T10:15:00Z; blank is now
- `by`: who did it, by their name in that system, kept as written; blank for nobody named
- `member`: the member who did it, by name or email address, credited as its actor; blank for none
- `activity`: the label its history line shows, such as Call or Invoice; blank is Task, or Activity for a posting
- `contact`: the person it was with, by name
- `reference`: the entry's own number in that system
- `debits`: a posting's debits, one a line within the cell
- `credits`: a posting's credits, one a line within the cell
- `changes`: the fields a creation or an update changed, one change a line within the cell. Each line holds five parts separated by tabs: the field, its label, the value before, the value after and its type. The field is the name the record's history tracks it by, such as description, where it tracks one, else the other system's own name for it. The type is text or checkbox, and blank is text; a checkbox's values are true or false, or blank for none. Within a part, write a line break as \n, a carriage return as \r, a tab as \t and a backslash as \\

- `kind` takes `Logged`, `Posted`, `Created` or `Updated`
- `about` takes `Company`, `Sales order`, `Invoice`, `Purchase order`, `Repair order`, `Customer return`, `Vendor RFQ`, `Customer quote`, `Shipment`, `Voucher`, `Customer exchange`, `Inventory line`, `Inventory code`, `Part`, `Company address`, `Contact`, `Facility`, `Warehouse`, `Bin`, `Alternate`, `Part price`, `Repair price`, `Vendor part price`, `Vendor repair price`, `Vendor inventory line`, `Manifest`, `Inventory transfer`, `Receipt` or `Vendor return`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"kind":"Logged","about":"Purchase order","about_key":"PO-1","occurred_at":"2019-03-04T10:15:00Z","by":"Dana Example","activity":"Call","subject":"Call about the valve","status":"Completed","changes":"description\tDescription\tDisk\tFan disk\ttext","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Calendar events

- `import_type`: `calendar_events`
- Row schema: `CalendarEventImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `title` | Title | string | yes |  | `subject`, `name` | `PTO` |
| `notes` | Notes | string | no |  | `description` |  |
| `location` | Location | string | no |  |  |  |
| `calendar` | Calendar | string | no |  | `calendar_name` |  |
| `calendar_kind` | Calendar kind | string | no |  | `calendar_type` |  |
| `organizer` | Organizer | string | yes | a member, or its ID in another system | `created_by`, `organized_by` | `member@example.com` |
| `attendees` | Attendees | list | no | a member, or its ID in another system | `attendee` | `member@example.com` |
| `all_day` | All day | boolean | no |  | `is_all_day`, `all_day_event` | `yes` |
| `starts_on` | Starts on | date | no |  | `start_date` | `2026-12-21` |
| `ends_on` | Ends on | date | no |  | `end_date` | `2026-12-23` |
| `starts_at` | Starts at | string | no |  | `start`, `start_time`, `start_date_time` |  |
| `ends_at` | Ends at | string | no |  | `end`, `end_time`, `end_date_time` |  |
| `time_zone` | Time zone | string | no |  | `zone` |  |
| `private` | Private | boolean | no |  | `is_private` |  |
| `show_as` | Show as | string | no |  | `show_time_as` | `Away` |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `calendar`: the name of the shared or closures calendar it is on; blank for a person's own event
- `calendar_kind`: Shared or Closures (the business's closed days): the kind of calendar to create when none by that name exists; ignored when one does
- `organizer`: the member who made it, by email address or name
- `attendees`: the members attending, by email address or name, one a line within the cell; a person's own event needs one
- `all_day`: blank is all day where the row gives no start time
- `starts_on`: an all-day event's first day
- `ends_on`: an all-day event's last day, included; blank is its first
- `starts_at`: a timed event's start, a date and time with its time zone, as 2019-03-04T10:15:00Z
- `ends_at`: a timed event's end, as its start is given
- `time_zone`: the zone a timed event was entered in, such as America/Chicago; blank is the business's
- `private`: yes shows members who neither organize nor attend it only when it is and whom it is for, never its title or notes; blank is no
- `show_as`: Away, Busy or Free; blank is Busy. Read only when the import creates the event: a later row never changes a Show as set here

- `calendar_kind` takes `Shared` or `Closures`
- `show_as` takes `Away`, `Busy` or `Free`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"title":"PTO","organizer":"member@example.com","attendees":"member@example.com","all_day":"yes","starts_on":"2026-12-21","ends_on":"2026-12-23","show_as":"Away","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Members

- `import_type`: `members`
- Row schema: `MemberImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `name` | Name | string | yes |  | `full_name`, `member`, `member_name`, `user`, `user_name` | `Sam Seller` |
| `email_address` | Email address | string | no |  | `email`, `e_mail` | `sam@example.com` |
| `salesperson` | Salesperson? | boolean | no |  | `is_salesperson` | `yes` |
| `active` | Active? | boolean | no |  | `is_active` |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"name":"Sam Seller","email_address":"sam@example.com","salesperson":"yes","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## Inventory code costs

- `import_type`: `inventory_costs`
- Row schema: `InventoryCostImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `code` | Inventory code | string | yes | an inventory code, or its ID in another system | `inventory_code`, `owner_code` | `LOT-7` |
| `amount` | Amount | money | yes |  | `total_amount`, `cost` | `1200.00` |
| `spent_on` | Spent on | date | no |  | `date`, `adjustment_date` | `2024-03-05` |
| `note` | Note | string | yes |  | `description` | `Storage: hangar rent, Q1` |
| `added_to_cost` | Added to cost? | boolean | no |  | `capitalized`, `update_owner_code_cost` | `yes` |
| `vendor` | Vendor | string | no | a company, or its ID in another system | `account` |  |
| `inventory_line` | Inventory line | string | no |  |  |  |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `added_to_cost`: yes for a cost added to a cost pool's cost, which its remaining cost already holds; no for one expensed on the code
- `inventory_line`: the ID in the same system of an inventory line filed under the code, for a cost spent on it alone

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"code":"LOT-7","amount":"1200.00","spent_on":"2024-03-05","note":"Storage: hangar rent, Q1","added_to_cost":"yes","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```

## GL defaults

- `import_type`: `ledger_defaults`
- Row schema: `LedgerDefaultImportRow`
- Key column: `external_key`
- Migrates: only, as `migrating`, each row naming its record's ID in another system as `external_key`

| Key | Label | Type | Required | Reference | Aliases | Example |
|---|---|---|---|---|---|---|
| `organization` | Organization | string | no | an organization, or its ID in another system | `company` | `Acme Aero` |
| `purpose` | Purpose | string | yes |  | `gl_default`, `default` | `accounts_payable` |
| `ledger_account` | GL account | string | no | a ledger account, or its ID in another system | `account`, `gl_account` | `2000` |
| `external_key` | ID in another system | string | no |  | `external_id`, `external_key` |  |
| `external_system` | System | string | no |  | `source_system` |  |

- `organization`: the organization whose GL default it is, by its name; blank for the import's organization
- `purpose`: what the account is the default for, by its key or its label
- `ledger_account`: its code or name; blank takes off the default the row's ID holds

- `purpose` takes `inventory_acquisition`, `inventory_repair`, `cogs_acquisition`, `cogs_repair`, `revenue`, `freight_revenue`, `non_inventory_expense`, `freight_expense`, `rounding`, `inventory_adjustment`, `opening_balance_equity`, `capitalized_cost`, `unbilled_expense`, `credit_card_fee_revenue`, `wire_transfer_fee_revenue`, `core_charge_revenue`, `sales_tax_payable`, `accounts_receivable`, `accounts_payable`, `vouchers_payable`, `voucher_variance`, `fx_gain_loss`, `customer_deposits`, `consignor_accrual`, `consignor_payable`, `investor_expense`, `investor_accrual`, `investor_payable`, `repair_expense`, `exchange_core_repair`, `exchange_core_awaiting`, `rma_clearing`, `repair_inventory_accrual`, `wo_wip_parts`, `wo_wip_labor`, `wo_wip_misc_charge`, `teardown_wip`, `wo_revenue`, `wo_revenue_labor`, `wo_revenue_parts`, `wo_cogs`, `wo_cogs_labor`, `wo_cogs_parts`, `wo_cogs_misc_charge`, `wo_labor`, `wo_warranty_expense`, `wo_late_cost`, `wo_late_cost_offset`, `inventory_on_lease`, `lease_revenue`, `lease_cogs` or `lease_expense`

Offered only where `GET /import_types` lists them: `external_key`, `external_system`.

```jsonl
{"organization":"Acme Aero","purpose":"accounts_payable","ledger_account":"2000","external_key":"SOURCE-ID-1","source":{"SOURCE_FIELD":"its value"}}
```
