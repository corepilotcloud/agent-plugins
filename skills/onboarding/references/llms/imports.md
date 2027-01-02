# CorePilot API: Imports

Base URL: `/api/v1`. Every family: `/llms-full.txt`; every refusal: [`/problems`](../problems.md). A schema named here but not listed is in the full reference.

## Imports

Spreadsheets of parts, companies, inventory and more, checked row by row and then applied.

### List imports

`GET /imports`

| Parameter | In | Type | Description |
|---|---|---|---|
| `host[]` | query | array of string uuid | Rows matching any of the values given. The uuid of a company, a manifest, a work order, a work order template, a customer quote, a vendor RFQ, a sales order or a purchase order |
| `manifest[]` | query | array of string uuid | Rows matching any of the values given. The uuid of a manifest |
| `work_order[]` | query | array of string uuid | Rows matching any of the values given. The uuid of a work order |
| `work_order_template[]` | query | array of string uuid | Rows matching any of the values given. The uuid of a work order template |
| `company[]` | query | array of string uuid | Rows matching any of the values given. The uuid of a company |
| `customer_quote[]` | query | array of string uuid | Rows matching any of the values given. The uuid of a customer quote |
| `vendor_rfq[]` | query | array of string uuid | Rows matching any of the values given. The uuid of a vendor RFQ |
| `sales_order[]` | query | array of string uuid | Rows matching any of the values given. The uuid of a sales order |
| `purchase_order[]` | query | array of string uuid | Rows matching any of the values given. The uuid of a purchase order |
| `import_type[]` | query | array of one of `parts`, `companies`, `contacts`, `company_addresses`, `facilities`, `warehouses`, `bins`, `inventories`, `inventory_lines`, `alternates`, `manifest_lines`, `customer_part_prices`, `customer_repair_prices`, `repair_capabilities`, `work_order_tasks`, `work_instructions`, `work_order_materials`, `work_order_template_tasks`, `work_order_template_materials`, `vendor_inventory_lines`, `vendor_part_prices`, `vendor_repair_prices`, `customer_rfq_lines`, `vendor_rfq_lines`, `vendor_rfqs`, `customer_quotes`, `sales_orders`, `sales_order_lines`, `allocations`, `sales_order_shipments`, `purchase_orders`, `purchase_order_lines`, `receipts`, `repair_orders`, `repair_order_lines`, `repair_order_issues`, `vendor_returns`, `vendor_exchanges`, `vendor_core_returns`, `invoices`, `customer_returns`, `credit_memos`, `customer_exchanges`, `customer_payments`, `vouchers`, `vendor_payments`, `manifests`, `inventory_transfers`, `messages`, `events`, `calendar_events`, `members`, `inventory_costs`, `ledger_defaults` | Rows matching any of the values given |
| `status[]` | query | array of one of `pending`, `checking`, `checked`, `applying`, `completed`, `failed`, `discarded` | Rows matching any of the values given. `pending`: Uploaded; checking has not started; `checking`: Its rows are being checked for problems; `checked`: Checked; rows wait to be fixed, skipped or applied; `applying`: Its rows are being written as records; `completed`: Applied; every ready row was attempted; `failed`: Stopped: the file was unusable, or applying broke off; `discarded`: Set aside for good: nothing more is checked or applied from it, and it no longer counts in its migration; the records its rows already wrote stay |
| `unfinished` | query | boolean | Only imports not yet done: still to check or apply, failed, or applied with rows that failed |
| `sort` | query | one of `created_at`, `-created_at`, `completed_at`, `-completed_at`, `updated_at`, `-updated_at`, default `-created_at` | A column, or `-column` for descending; nulls sort last either way. Rows equal under the sort follow by uuid, the sort's way. `updated_at` walks the list's changes in order; a change is stamped before it commits, so resume from a watermark a few seconds back and skip the rows already seen |
| `limit` | query | integer, default `50` | Rows per page, coerced down to 100 |
| `expand[]` | query | array of one of `twin`, `mapped_from` | Inline `twin` or `mapped_from` on each row |
| `fields[]` | query | array of ImportListField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `include[]` | query | array of one of `total_count` | Add `total_count` to the answer, counted only when asked |
| `cursor` | query | string | The `next_cursor` of the previous page; opaque |
| `updated_since` | query | string date-time | Only rows changed at or after this instant |
| `view` | query | string | The uuid of a view (`/views`) whose `resource` is this list, or a built-in view's `key` (`unanswered`): its criteria narrow the rows, each filter sent beside it winning and one sent blank lifting the view's, and it sorts as you personalize it (`/views/{uuid}/personalization`), else as the view does, unless `sort` is sent |

Responses:
- `200` One page: ImportList; headers `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `invalid_cursor`, `cursor_mismatch`, `unknown_field`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `429` Too Many Requests, a Problem typed `too_many_requests`


### Create an import

`POST /imports`

| Parameter | In | Type | Description |
|---|---|---|---|
| `expand[]` | query | array of one of `locked_values`, `saved_mappings`, `twin`, `mapped_from` | Inline `locked_values`, `saved_mappings`, `twin`, or `mapped_from` on the record |
| `fields[]` | query | array of ImportField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `Idempotency-Key` | header | string | Up to 255 characters; the first success is replayed for 24 hours, and a refusal keeps nothing |

Body: ImportCreate, or the file as `multipart/form-data`: ImportCreateMultipart, see Schemas.

Responses:
- `201` The import: Import; headers `ETag`, `Location`, `Idempotent-Replayed`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `unknown_field`, `invalid_body`, `invalid_idempotency_key`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`, `not_entitled`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `409` Conflict, a Problem typed `not_allowed`, `idempotency_key_reused`, `idempotency_key_in_flight`
- `422` Unprocessable Content, a Problem typed `validation_failed`
- `429` Too Many Requests, a Problem typed `too_many_requests`


### Retrieve an import

`GET /imports/{uuid}`

| Parameter | In | Type | Description |
|---|---|---|---|
| `uuid` | path | string uuid |  |
| `expand[]` | query | array of one of `locked_values`, `saved_mappings`, `twin`, `mapped_from` | Inline `locked_values`, `saved_mappings`, `twin`, or `mapped_from` on the record |
| `fields[]` | query | array of ImportField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `If-None-Match` | header | string | A tag from an earlier read; answers 304 while it still holds |

Responses:
- `200` The import: Import; headers `ETag`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `304` Unchanged since the tag in `If-None-Match`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `unknown_field`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `429` Too Many Requests, a Problem typed `too_many_requests`


### Update an import

`PATCH /imports/{uuid}`

| Parameter | In | Type | Description |
|---|---|---|---|
| `uuid` | path | string uuid |  |
| `expand[]` | query | array of one of `locked_values`, `saved_mappings`, `twin`, `mapped_from` | Inline `locked_values`, `saved_mappings`, `twin`, or `mapped_from` on the record |
| `fields[]` | query | array of ImportField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `If-Match` | header | string | The record's tag as last read, or `*`; a stale tag is a 412 |

Body: ImportUpdate, see Schemas.

Responses:
- `200` The import: Import; headers `ETag`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `unknown_field`, `invalid_body`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `409` Conflict, a Problem typed `not_allowed`
- `412` Precondition Failed, a Problem typed `precondition_failed`
- `422` Unprocessable Content, a Problem typed `validation_failed`
- `429` Too Many Requests, a Problem typed `too_many_requests`


### Apply an import

`POST /imports/{uuid}/apply`

Risk: destructive.

| Parameter | In | Type | Description |
|---|---|---|---|
| `uuid` | path | string uuid |  |
| `expand[]` | query | array of one of `locked_values`, `saved_mappings`, `twin`, `mapped_from` | Inline `locked_values`, `saved_mappings`, `twin`, or `mapped_from` on the record |
| `fields[]` | query | array of ImportField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `If-Match` | header | string | The record's tag as last read, or `*`; a stale tag is a 412 |
| `Idempotency-Key` | header | string | Up to 255 characters; the first success is replayed for 24 hours, and a refusal keeps nothing |

Body: ImportApply, see Schemas.

Responses:
- `200` The import: Import; headers `ETag`, `Idempotent-Replayed`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `unknown_field`, `invalid_body`, `invalid_idempotency_key`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`, `not_entitled`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `409` Conflict, a Problem typed `not_allowed`, `idempotency_key_reused`, `idempotency_key_in_flight`
- `412` Precondition Failed, a Problem typed `precondition_failed`
- `422` Unprocessable Content, a Problem typed `validation_failed`
- `429` Too Many Requests, a Problem typed `too_many_requests`


### Check an import

`POST /imports/{uuid}/check`

Risk: reversible.

| Parameter | In | Type | Description |
|---|---|---|---|
| `uuid` | path | string uuid |  |
| `expand[]` | query | array of one of `locked_values`, `saved_mappings`, `twin`, `mapped_from` | Inline `locked_values`, `saved_mappings`, `twin`, or `mapped_from` on the record |
| `fields[]` | query | array of ImportField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `If-Match` | header | string | The record's tag as last read, or `*`; a stale tag is a 412 |
| `Idempotency-Key` | header | string | Up to 255 characters; the first success is replayed for 24 hours, and a refusal keeps nothing |

Responses:
- `200` The import: Import; headers `ETag`, `Idempotent-Replayed`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `invalid_idempotency_key`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `409` Conflict, a Problem typed `not_allowed`, `idempotency_key_reused`, `idempotency_key_in_flight`
- `412` Precondition Failed, a Problem typed `precondition_failed`
- `429` Too Many Requests, a Problem typed `too_many_requests`


### Discard an import

`POST /imports/{uuid}/discard`

Risk: destructive.

| Parameter | In | Type | Description |
|---|---|---|---|
| `uuid` | path | string uuid |  |
| `expand[]` | query | array of one of `locked_values`, `saved_mappings`, `twin`, `mapped_from` | Inline `locked_values`, `saved_mappings`, `twin`, or `mapped_from` on the record |
| `fields[]` | query | array of ImportField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `If-Match` | header | string | The record's tag as last read, or `*`; a stale tag is a 412 |
| `Idempotency-Key` | header | string | Up to 255 characters; the first success is replayed for 24 hours, and a refusal keeps nothing |

Responses:
- `200` The import: Import; headers `ETag`, `Idempotent-Replayed`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `invalid_idempotency_key`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `409` Conflict, a Problem typed `not_allowed`, `idempotency_key_reused`, `idempotency_key_in_flight`
- `412` Precondition Failed, a Problem typed `precondition_failed`
- `429` Too Many Requests, a Problem typed `too_many_requests`


### List import rows

`GET /imports/{import_uuid}/lines`

| Parameter | In | Type | Description |
|---|---|---|---|
| `import_uuid` | path | string uuid |  |
| `status[]` | query | array of one of `pending`, `ok`, `problem`, `skipped`, `imported`, `failed` | Rows matching any of the values given. `pending`: Not checked yet; `ok`: Checked and ready to apply; `problem`: Checked and found a problem to fix or skip; `skipped`: Set aside; it will not be applied; `imported`: Applied; its record was written; `failed`: Applying it raised an error |
| `listed` | query | boolean | Only the rows to review: each row with a problem or skipped, each row a problem names by number (such as the other half of a repeat), and each row that checks out with a `note`; every row once the import is completed. None unless the import is checked or completed |
| `superseded` | query | boolean | `true` keeps the rows whose ID in another system a later import of their migration, not discarded, imported since; `false` every other row: beside `status[]=skipped`, the rows a migration's unskip brings back naming none |
| `uuid[]` | query | array of string | The rows whose uuids are given |
| `external_key[]` | query | array of string | The rows naming any of these IDs in the source system, matched whole |
| `problem[]` | query | array of string | The rows to fix that have any of these problems, each named by its `key` in `GET /migrations/{uuid}/problems` |
| `sort` | query | one of `row_number`, `-row_number`, `attention`, `-attention`, `updated_at`, `-updated_at`, default `row_number` | A column, or `-column` for descending; nulls sort last either way. `attention` puts the rows to fix first, with any other row neither skipped nor noted, then the skipped rows, then the rows that check out with a `note`; once the import is completed, every row not imported comes first and the imported rows last. Rows equal under the sort follow by `row_number`, then uuid, ascending either way. `updated_at` walks the list's changes in order; a change is stamped before it commits, so resume from a watermark a few seconds back and skip the rows already seen |
| `limit` | query | integer, default `50` | Rows per page, coerced down to 100 |
| `fields[]` | query | array of ImportRowListField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `include[]` | query | array of one of `total_count` | Add `total_count` to the answer, counted only when asked |
| `cursor` | query | string | The `next_cursor` of the previous page; opaque |
| `updated_since` | query | string date-time | Only rows changed at or after this instant |
| `view` | query | string | The uuid of a view (`/views`) whose `resource` is this list, or a built-in view's `key` (`unanswered`): its criteria narrow the rows, each filter sent beside it winning and one sent blank lifting the view's, and it sorts as you personalize it (`/views/{uuid}/personalization`), else as the view does, unless `sort` is sent |

Responses:
- `200` One page: ImportRowList; headers `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `invalid_cursor`, `cursor_mismatch`, `unknown_field`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `429` Too Many Requests, a Problem typed `too_many_requests`


### Retrieve an import row

`GET /imports/{import_uuid}/lines/{uuid}`

| Parameter | In | Type | Description |
|---|---|---|---|
| `import_uuid` | path | string uuid |  |
| `uuid` | path | string uuid |  |
| `expand[]` | query | array of one of `columns`, `changes`, `last_correction` | Inline `columns`, `changes`, or `last_correction` on the record |
| `fields[]` | query | array of ImportRowField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `If-None-Match` | header | string | A tag from an earlier read; answers 304 while it still holds |

Responses:
- `200` The import row: ImportRow; headers `ETag`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `304` Unchanged since the tag in `If-None-Match`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `unknown_field`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `429` Too Many Requests, a Problem typed `too_many_requests`


### Update an import row

`PATCH /imports/{import_uuid}/lines/{uuid}`

| Parameter | In | Type | Description |
|---|---|---|---|
| `import_uuid` | path | string uuid |  |
| `uuid` | path | string uuid |  |
| `expand[]` | query | array of one of `columns`, `changes`, `last_correction` | Inline `columns`, `changes`, or `last_correction` on the record |
| `fields[]` | query | array of ImportRowField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `If-Match` | header | string | The record's tag as last read, or `*`; a stale tag is a 412 |

Body: ImportRowUpdate, see Schemas.

Responses:
- `200` The import row: ImportRow; headers `ETag`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `unknown_field`, `invalid_body`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `409` Conflict, a Problem typed `not_allowed`
- `412` Precondition Failed, a Problem typed `precondition_failed`
- `422` Unprocessable Content, a Problem typed `validation_failed`
- `429` Too Many Requests, a Problem typed `too_many_requests`


### Replace the file of an import

`POST /imports/{uuid}/replace_file`

Risk: destructive.

| Parameter | In | Type | Description |
|---|---|---|---|
| `uuid` | path | string uuid |  |
| `expand[]` | query | array of one of `locked_values`, `saved_mappings`, `twin`, `mapped_from` | Inline `locked_values`, `saved_mappings`, `twin`, or `mapped_from` on the record |
| `fields[]` | query | array of ImportField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `If-Match` | header | string | The record's tag as last read, or `*`; a stale tag is a 412 |
| `Idempotency-Key` | header | string | Up to 255 characters; the first success is replayed for 24 hours, and a refusal keeps nothing |

Body: ImportReplaceFile, or the file as `multipart/form-data`: ImportReplaceFileMultipart, see Schemas.

Responses:
- `200` The import: Import; headers `ETag`, `Idempotent-Replayed`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `unknown_field`, `invalid_body`, `invalid_idempotency_key`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `409` Conflict, a Problem typed `not_allowed`, `idempotency_key_reused`, `idempotency_key_in_flight`
- `412` Precondition Failed, a Problem typed `precondition_failed`
- `422` Unprocessable Content, a Problem typed `validation_failed`
- `429` Too Many Requests, a Problem typed `too_many_requests`


### Ask someone to apply an import

`POST /imports/{uuid}/request_approval`

Risk: reversible.

| Parameter | In | Type | Description |
|---|---|---|---|
| `uuid` | path | string uuid |  |
| `expand[]` | query | array of one of `locked_values`, `saved_mappings`, `twin`, `mapped_from` | Inline `locked_values`, `saved_mappings`, `twin`, or `mapped_from` on the record |
| `fields[]` | query | array of ImportField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `If-Match` | header | string | The record's tag as last read, or `*`; a stale tag is a 412 |
| `Idempotency-Key` | header | string | Up to 255 characters; the first success is replayed for 24 hours, and a refusal keeps nothing |

Body: ImportRequestApproval, see Schemas.

Responses:
- `200` The import: Import; headers `ETag`, `Idempotent-Replayed`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `unknown_field`, `invalid_body`, `invalid_idempotency_key`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `409` Conflict, a Problem typed `not_allowed`, `idempotency_key_reused`, `idempotency_key_in_flight`
- `412` Precondition Failed, a Problem typed `precondition_failed`
- `422` Unprocessable Content, a Problem typed `validation_failed`
- `429` Too Many Requests, a Problem typed `too_many_requests`


### Resume an import

`POST /imports/{uuid}/resume`

Risk: destructive.

| Parameter | In | Type | Description |
|---|---|---|---|
| `uuid` | path | string uuid |  |
| `expand[]` | query | array of one of `locked_values`, `saved_mappings`, `twin`, `mapped_from` | Inline `locked_values`, `saved_mappings`, `twin`, or `mapped_from` on the record |
| `fields[]` | query | array of ImportField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `If-Match` | header | string | The record's tag as last read, or `*`; a stale tag is a 412 |
| `Idempotency-Key` | header | string | Up to 255 characters; the first success is replayed for 24 hours, and a refusal keeps nothing |

Responses:
- `200` The import: Import; headers `ETag`, `Idempotent-Replayed`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `invalid_idempotency_key`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`, `not_entitled`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `409` Conflict, a Problem typed `not_allowed`, `idempotency_key_reused`, `idempotency_key_in_flight`
- `412` Precondition Failed, a Problem typed `precondition_failed`
- `429` Too Many Requests, a Problem typed `too_many_requests`


### Retry an import

`POST /imports/{uuid}/retry`

Risk: destructive.

| Parameter | In | Type | Description |
|---|---|---|---|
| `uuid` | path | string uuid |  |
| `expand[]` | query | array of one of `locked_values`, `saved_mappings`, `twin`, `mapped_from` | Inline `locked_values`, `saved_mappings`, `twin`, or `mapped_from` on the record |
| `fields[]` | query | array of ImportField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `If-Match` | header | string | The record's tag as last read, or `*`; a stale tag is a 412 |
| `Idempotency-Key` | header | string | Up to 255 characters; the first success is replayed for 24 hours, and a refusal keeps nothing |

Responses:
- `200` The import: Import; headers `ETag`, `Idempotent-Replayed`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `invalid_idempotency_key`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`, `not_entitled`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `409` Conflict, a Problem typed `not_allowed`, `idempotency_key_reused`, `idempotency_key_in_flight`
- `412` Precondition Failed, a Problem typed `precondition_failed`
- `429` Too Many Requests, a Problem typed `too_many_requests`


### Revise the lines of an import

`POST /imports/{uuid}/revise_lines`

Risk: reversible.

| Parameter | In | Type | Description |
|---|---|---|---|
| `uuid` | path | string uuid |  |
| `expand[]` | query | array of one of `locked_values`, `saved_mappings`, `twin`, `mapped_from` | Inline `locked_values`, `saved_mappings`, `twin`, or `mapped_from` on the record |
| `fields[]` | query | array of ImportField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `If-Match` | header | string | The record's tag as last read, or `*`; a stale tag is a 412 |
| `Idempotency-Key` | header | string | Up to 255 characters; the first success is replayed for 24 hours, and a refusal keeps nothing |

Body: ImportReviseLines, see Schemas.

Responses:
- `200` The import: Import; headers `ETag`, `Idempotent-Replayed`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `unknown_field`, `invalid_body`, `invalid_idempotency_key`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `409` Conflict, a Problem typed `not_allowed`, `idempotency_key_reused`, `idempotency_key_in_flight`
- `412` Precondition Failed, a Problem typed `precondition_failed`
- `422` Unprocessable Content, a Problem typed `validation_failed`
- `429` Too Many Requests, a Problem typed `too_many_requests`


### Send an import back to whoever asked for it to be applied

`POST /imports/{uuid}/send_back`

Risk: reversible.

| Parameter | In | Type | Description |
|---|---|---|---|
| `uuid` | path | string uuid |  |
| `expand[]` | query | array of one of `locked_values`, `saved_mappings`, `twin`, `mapped_from` | Inline `locked_values`, `saved_mappings`, `twin`, or `mapped_from` on the record |
| `fields[]` | query | array of ImportField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `If-Match` | header | string | The record's tag as last read, or `*`; a stale tag is a 412 |
| `Idempotency-Key` | header | string | Up to 255 characters; the first success is replayed for 24 hours, and a refusal keeps nothing |

Body: ImportSendBack, see Schemas.

Responses:
- `200` The import: Import; headers `ETag`, `Idempotent-Replayed`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `unknown_field`, `invalid_body`, `invalid_idempotency_key`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `409` Conflict, a Problem typed `not_allowed`, `idempotency_key_reused`, `idempotency_key_in_flight`
- `412` Precondition Failed, a Problem typed `precondition_failed`
- `422` Unprocessable Content, a Problem typed `validation_failed`
- `429` Too Many Requests, a Problem typed `too_many_requests`


### Skip an import

`POST /imports/{uuid}/skip`

Risk: reversible.

| Parameter | In | Type | Description |
|---|---|---|---|
| `uuid` | path | string uuid |  |
| `expand[]` | query | array of one of `locked_values`, `saved_mappings`, `twin`, `mapped_from` | Inline `locked_values`, `saved_mappings`, `twin`, or `mapped_from` on the record |
| `fields[]` | query | array of ImportField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `If-Match` | header | string | The record's tag as last read, or `*`; a stale tag is a 412 |
| `Idempotency-Key` | header | string | Up to 255 characters; the first success is replayed for 24 hours, and a refusal keeps nothing |

Body: ImportSkip, see Schemas.

Responses:
- `200` The import: Import; headers `ETag`, `Idempotent-Replayed`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `unknown_field`, `invalid_body`, `invalid_idempotency_key`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `409` Conflict, a Problem typed `not_allowed`, `idempotency_key_reused`, `idempotency_key_in_flight`
- `412` Precondition Failed, a Problem typed `precondition_failed`
- `422` Unprocessable Content, a Problem typed `validation_failed`
- `429` Too Many Requests, a Problem typed `too_many_requests`


### Unskip an import

`POST /imports/{uuid}/unskip`

Risk: reversible.

| Parameter | In | Type | Description |
|---|---|---|---|
| `uuid` | path | string uuid |  |
| `expand[]` | query | array of one of `locked_values`, `saved_mappings`, `twin`, `mapped_from` | Inline `locked_values`, `saved_mappings`, `twin`, or `mapped_from` on the record |
| `fields[]` | query | array of ImportField | Send only these fields; `object` and `uuid` always cross, and every other field is left out, required or not |
| `If-Match` | header | string | The record's tag as last read, or `*`; a stale tag is a 412 |
| `Idempotency-Key` | header | string | Up to 255 characters; the first success is replayed for 24 hours, and a refusal keeps nothing |

Body: ImportUnskip, see Schemas.

Responses:
- `200` The import: Import; headers `ETag`, `Idempotent-Replayed`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `unknown_field`, `invalid_body`, `invalid_idempotency_key`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `409` Conflict, a Problem typed `not_allowed`, `idempotency_key_reused`, `idempotency_key_in_flight`
- `412` Precondition Failed, a Problem typed `precondition_failed`
- `422` Unprocessable Content, a Problem typed `validation_failed`
- `429` Too Many Requests, a Problem typed `too_many_requests`


## Schemas

### Stub

A reference to another record: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | string |  |
| `uuid` | string uuid |  |
| `name` | string or null |  |

### CodedStub

A reference to a record the trade quotes by its code: the code, and the record's own name

| Field | Type | Notes |
|---|---|---|
| `object` | string |  |
| `uuid` | string uuid |  |
| `code` | string or null |  |
| `name` | string or null |  |

### Problem

RFC 9457 problem details; `type` is the stable code

| Field | Type | Notes |
|---|---|---|
| `type` | string |  |
| `title` | string |  |
| `status` | integer |  |
| `detail` | string | optional |
| `errors` | array of { param: string; pointer: string; code: string; detail: string; limit: integer; existing: Stub or CodedStub or AccountingTransactionStub or AlternateStub or AutoquoteSettingsStub or AvsightIntegrationStub or AvsightMigrationStub or BillingAddressStub or BinStub or CarrierAccountStub or CertificateStub or CompanyAddressStub or ConsignorStatementStub or ConversationStub or CorepilotLegacyMigrationStub or CustomerDepositEntryStub or CustomerExchangeStub or CustomerLeaseStub or CustomerPartPriceStub or CustomerPaymentStub or CustomerQuoteStub or CustomerQuoteLineStub or CustomerRefundStub or CustomerRepairPriceStub or CustomerReturnStub or CustomerReturnLineStub or CustomerRfqLineStub or CustomerTaxExemptionStub or DocumentStub or DocumentTemplateStub or DocumentTemplateVersionStub or EmailLayoutBlockStub or EmailLayoutStub or EmailSenderRuleStub or EmailSendingSettingsStub or EmailSuppressionStub or EmployeeStub or EmployeeSkillStub or EventStub or ExportStub or ExternalRecordStub or FacilityStub or FxRateStub or ImportStub or InspectionChecklistItemStub or InspectionStub or InventoryEntryStub or InventoryExpenseStub or InventoryLineStub or InventoryParticipationStub or InventoryTransferStub or InventoryTransferLineStub or InvestorStatementStub or InvoiceStub or InvoiceLineStub or KitLineStub or KitVersionStub or LaborCostAdjustmentStub or LaborEntryStub or LateCostAdjustmentStub or MaintenanceReleaseStub or ManifestStub or ManifestLineStub or MaterialCostAdjustmentStub or MessageStub or MigrationStub or OfferingStub or PartStub or PartNumberAliasStub or PartRepairServiceStub or PublicationRevisionStub or PurchaseOrderStub or PurchaseOrderLineStub or QuickbooksIntegrationStub or ReceiptStub or ReceiptLineStub or RejectionStub or ReleaseStub or ReleaseLineStub or RepairOrderStub or RepairOrderLineStub or RepairStationApprovalStub or SalesChannelListingOverrideStub or SalesOrderStub or SalesOrderLineStub or SalesforceIntegrationStub or SendingAddressStub or ShareStub or ShipViaStub or SourcingRequestStub or ToolCheckoutStub or ToolKitLineStub or TrainingRecordStub or VendorCapabilityStub or VendorCertificateStub or VendorExchangeStub or VendorInventoryLineStub or VendorLeaseStub or VendorPartPriceStub or VendorPaymentStub or VendorQuoteLineStub or VendorRefundStub or VendorRepairPriceStub or VendorReturnStub or VendorReturnLineStub or VendorRfqStub or VendorRfqLineStub or VoucherStub or VoucherLineStub or WebhookEndpointStub or WorkInstructionStub or WorkOrderChargeStub or WorkOrderChargeEntryStub or WorkOrderStub or WorkOrderFindingStub or WorkOrderIssueStub or WorkOrderMaterialStub or WorkOrderQuoteStub or WorkOrderQuoteGroupStub or WorkOrderQuoteLineStub or WorkOrderSettingsStub or WorkOrderShopSupplyStub or WorkOrderStoragePeriodStub or WorkOrderTaskStub or WorkOrderTemplateInstructionStub or WorkOrderTemplateMaterialStub or WorkOrderTemplatePartStub or WorkOrderTemplatePhaseStub or WorkOrderTemplateTaskStub or WorkOrderTemplateToolStub or WorkOrderToolStub } | optional |

### AlternateStub

A reference to an alternate: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `alternate` |  |
| `uuid` | string uuid |  |
| `part` | PartStub |  |
| `alternate_part` | PartStub |  |

### BinStub

A reference to a bin: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `bin` |  |
| `uuid` | string uuid |  |
| `name` | string |  |
| `facility` | FacilityStub |  |

### CompanyAddressStub

A reference to a company address: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `company_address` |  |
| `uuid` | string uuid |  |
| `label` | string or null |  |
| `street` | string |  |

### CustomerExchangeStub

A reference to a customer exchange: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `customer_exchange` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### CustomerPartPriceStub

A reference to a customer part price: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `customer_part_price` |  |
| `uuid` | string uuid |  |
| `part` | PartStub |  |
| `reason` | string | Who and what it prices, in a sentence |

### CustomerPaymentStub

A reference to a customer payment: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `customer_payment` |  |
| `uuid` | string uuid |  |
| `reference` | string or null |  |
| `paid_on` | string date or null |  |

### CustomerQuoteStub

A reference to a customer quote: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `customer_quote` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### CustomerRepairPriceStub

A reference to a customer repair price: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `customer_repair_price` |  |
| `uuid` | string uuid |  |
| `part` | PartStub |  |
| `reason` | string | Which service it prices and for whom, in a sentence |

### CustomerReturnStub

A reference to a customer return: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `customer_return` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### CustomerRfqLineStub

A reference to a customer RFQ line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `customer_rfq_line` |  |
| `uuid` | string uuid |  |
| `position` | integer |  |
| `customer_quote` | CustomerQuoteStub |  |

### EventStub

A reference to an event: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `event` |  |
| `uuid` | string uuid |  |
| `action` | one of `access_request_declined`, `access_requested`, `access_token_minted`, `access_token_revoked`, `activated`, `activity_logged`, `added_from_message`, `added_to_quick_views`, `added_to_receipt`, `added_to_repair_order`, `added_to_suppression_list`, `all_parts_in_inventory`, `all_parts_issued`, `answered`, `answered_no_quote`, `application_authorized`, `application_revoked`, `applied`, `approval_requested`, `approved`, `arrived`, `asked`, `asked_for`, `assembly_opened`, `assigned`, `assignments_forgotten`, `autoquoted`, `bought_outright`, `budget_unchecked`, `built`, `calendar_feed_issued`, `calendar_feed_reset`, `calibrated`, `cancelled`, `capabilities_changed`, `carried_over`, `certificate_deleted`, `certificate_drafted`, `certificate_revised`, `certificate_signed`, `certificate_signed_by_hand`, `certificate_voided`, `change_acknowledged`, `charge_added`, `charge_billed`, `charge_removed`, `charge_updated`, `checked`, `checklists_changed`, `chosen_to_open_first`, `closed`, `combined`, `combined_into`, `sales_channel_images_followed`, `sales_channel_images_replaced`, `sales_channel_notes_followed`, `sales_channel_notes_replaced`, `comparison_stated`, `company_linked`, `company_unlinked`, `completed`, `condition_mapped`, `conditions_changed`, `confirmed`, `confirmed_not_posted`, `confirmed_posted`, `connected`, `contacts_changed`, `conversion_reverted`, `converted`, `converted_to_cost_pool`, `copied`, `copied_from`, `core_added_to_repair_order`, `core_allocated`, `core_billed`, `core_bought`, `core_due_revised`, `core_owed`, `core_purchase_removed`, `core_received`, `core_repair_billed`, `core_returned_to_inventory`, `core_scrapped`, `core_shipped`, `core_unshipped`, `corrected`, `correction_generated`, `cost_pool_revised`, `cost_recovered`, `cost_transferred_in`, `cost_transferred_out`, `cost_unpriced`, `cost_variance`, `created`, `created_in_quickbooks`, `credentials_changed`, `credit_applied`, `credit_generated`, `credit_memo_generated`, `credit_memo_sent`, `credit_unapplied`, `credited`, `currency_changed`, `custody_allocated`, `custody_returned`, `customer_match_confirmed`, `customer_replied`, `customer_unit_received`, `customer_unit_returned`, `customer_unit_scrapped`, `deactivated`, `declined`, `declined_quote_sending_started`, `declined_quote_sending_stopped`, `defaults_changed`, `deleted`, `deposit_freed`, `deposit_held`, `deposit_revised`, `did_not_arrive`, `difference_acceptance_withdrawn`, `difference_accepted`, `difference_reopened`, `direct_rfq_answers_changed`, `disconnected`, `discarded`, `downloaded`, `draft_discarded`, `drafted`, `drafted_from_message`, `due_back_revised`, `duplicated`, `duplicated_from`, `email_bounced`, `email_reported_as_spam`, `email_resumed`, `email_stopped`, `email_template_chosen`, `email_template_cleared`, `emailed`, `exchange_activity_recorded`, `exchange_cancelled`, `exchange_offered`, `exchange_opened`, `exchange_sales_order_generated`, `expense_added`, `expense_removed`, `expense_revised`, `expired`, `external_key_linked`, `external_key_unlinked`, `failed`, `fields_drafted`, `file_attached`, `file_copying_started`, `file_copying_stopped`, `file_removed`, `files_shared`, `finding_added`, `finding_removed`, `finding_updated`, `finish_asked`, `finish_refused`, `finish_scheduled`, `finished`, `following_revised`, `fx_rate_stamped`, `gate_reached`, `generated`, `given`, `handed_back_to_parent`, `held`, `held_for_review`, `hidings_copied`, `hidden_sales_channels_changed`, `left_out_of_sales_channel`, `relisted_on_sales_channel`, `hold_lifted`, `hold_placed`, `humidity_over_limit`, `ignored`, `initial_load_reopened`, `inspection_completed`, `inspection_discarded`, `inspection_item_answered`, `inspection_item_waived`, `inspection_removed`, `inspection_reopened`, `inspection_started`, `instruction_added`, `instruction_assigned`, `instruction_cancelled`, `instruction_carried_forward`, `instruction_completed`, `instruction_inspected`, `instruction_removed`, `instruction_reopened`, `instruction_updated`, `instructions_imported`, `inventory_line_minted`, `invited`, `invoice_generated`, `invoice_sent`, `issue_allocated`, `issue_quarantined`, `issue_removed`, `issue_seeded`, `issue_split_planned`, `kept_as_draft`, `kept_from_autoquote`, `key_created`, `key_revoked`, `kit_added`, `kit_opened`, `kits_unbuilt`, `labor_clocked_in`, `labor_charged`, `labor_clocked_out`, `labor_corrected`, `labor_keyed`, `labor_removed`, `late_cost_noted`, `late_cost_recorded`, `layout_fell_back`, `lease_opened`, `lease_unit_held`, `ledger_accounts_changed`, `line_added`, `line_allocated`, `line_cancelled`, `line_closed`, `line_deallocated`, `line_estimate_approved`, `line_estimate_recorded`, `line_final_cost_recorded`, `line_matched`, `line_moved`, `line_picked`, `line_promise_revised`, `line_rejected`, `line_removed`, `line_repointed`, `line_returned_to_inventory`, `line_scrapped`, `line_shipped`, `line_split`, `line_unpicked`, `line_unshipped`, `line_unverified`, `line_updated`, `line_verified`, `lines_aligned_to_requests`, `lines_added`, `lines_imported`, `lines_moved_in`, `lines_reordered`, `load_failed`, `loaded`, `logged`, `lost`, `lost_reason_changed`, `mapping_saved`, `made_units_removed`, `maintenance_release_deleted`, `maintenance_release_revised`, `maintenance_release_signed`, `maintenance_release_signed_by_hand`, `maintenance_release_voided`, `maintenance_releases_drafted`, `material_added`, `material_added_to_repair_order`, `material_cost_adjusted`, `material_flagged_unused`, `material_issued`, `material_moved`, `material_ordered`, `material_reallocated`, `material_rejected`, `material_removed`, `material_returned`, `material_turn_in_cancelled`, `material_turned_in`, `material_updated`, `material_visually_checked`, `materials_imported`, `materials_left_unallocated`, `measurement_unit_mapped`, `members_changed`, `moved`, `noted_from_message`, `notified_people_changed`, `occurrence_cancelled`, `occurrence_revised`, `onboarding_dismissed`, `onboarding_undismissed`, `opened`, `opened_under_parent`, `ordered`, `orders_left_waiting`, `outright_purchase_removed`, `own_unit_taken_in`, `package_added`, `package_arrived`, `part_numbers_resolved`, `part_removed`, `participant_added`, `parts_added`, `parts_issued`, `parts_not_in_inventory`, `parts_returned_to_inventory`, `parts_shipped`, `parts_unshipped`, `payment_applied`, `payment_recorded`, `payment_refunded`, `payment_unapplied`, `payment_voided`, `period_billed`, `period_charged`, `pin_cleared`, `pin_set`, `posted`, `posting_recorded`, `pre_approval_skipped`, `priced`, `print_expired`, `print_failed`, `print_requested`, `printed`, `promise_revised`, `protection_held`, `protection_released`, `published`, `publications_applied`, `publications_changed`, `pulls_paused`, `pulls_resumed`, `purchased_without_coverage`, `push_back_scheduled`, `quickbooks_linked`, `quickbooks_match_dismissed`, `quickbooks_match_reopened`, `quickbooks_relinked`, `quickbooks_unlinked`, `quote_answered`, `quote_creation_started`, `quote_line_added`, `quote_line_moved`, `quote_line_removed`, `quote_line_updated`, `quote_lines_aligned_to_requests`, `quote_removed`, `quote_sent`, `quoted_unit_unavailable`, `quoted_vendor_inventory_unavailable`, `quotes_added`, `quoting_reading_started`, `quoting_reading_stopped`, `rate_revised`, `read`, `receipt_created`, `receipt_received`, `received`, `reconciled`, `reconciliation_reset`, `recorded`, `records_skipped`, `records_unskipped`, `refund_clamped`, `refund_voided`, `reissued`, `removed_from_quick_views`, `removed_from_suppression_list`, `render_failed`, `rendered`, `renamed`, `release_cancelled`, `release_generated`, `release_shipped`, `release_split`, `release_unshipped`, `releases_combined`, `reopened`, `repair_service_mapped`, `replacement_ordered`, `reply_handled`, `reposted`, `reprint_requested`, `reprinted`, `reprocessed`, `request_line_added`, `request_line_moved`, `request_line_removed`, `request_line_updated`, `request_lines_imported`, `requested_for`, `requirement_added`, `requirement_removed`, `requirement_waived`, `requirements_changed`, `resent`, `restated_from_message`, `restored`, `resumed`, `return_opened`, `returned_to_inventory`, `returned_to_queue`, `returned_to_vendor`, `revised`, `revision_adopted`, `role_mapped`, `roles_changed`, `rows_skipped`, `rows_unskipped`, `scrapped`, `sender_allowed`, `sender_blocked`, `sending_domain_failing`, `sending_domain_recovered`, `sent`, `sent_back`, `sent_to_purchasing`, `sent_to_sourcing`, `sent_to_system_of_record`, `share_extended`, `share_fresh_link_sent`, `share_link_asks_for_code`, `share_link_extended`, `share_link_reissued`, `share_open_to_anyone_with_link`, `share_recipient_extended`, `share_recipient_revoked`, `share_recipients_added`, `share_revised`, `share_revoked`, `shared_document_replaced`, `shared_file_downloaded`, `shared_file_removed`, `shared_files_added`, `shared_files_downloaded`, `shared_files_opened`, `shipment_cancelled`, `shipped`, `shop_supply_added`, `shop_supply_removed`, `shop_supply_updated`, `signed_out`, `signer_skill_changed`, `skip_reason_changed`, `skipped`, `skipped_away`, `sold_outright`, `sourcing_request_carried_over`, `split`, `split_from`, `phases_changed`, `statement_sent`, `status_changed`, `stopped_opening_first`, `storage_removed`, `storage_started`, `storage_updated`, `sub_work_order_opened`, `superseded`, `supply_claimed`, `supply_landed`, `supply_reassigned`, `supply_released`, `support_access_turned_off`, `support_access_turned_on`, `switch_asked`, `switch_cancelled`, `switch_refused`, `system_of_record_switched`, `task_added`, `task_assigned`, `task_cancelled`, `task_removed`, `task_checklists_changed`, `task_skills_changed`, `task_inspected`, `task_status_changed`, `task_updated`, `tasks_imported`, `tasks_made_ready`, `tasks_reconciled`, `tasks_repriced`, `tax_applied`, `tax_suppressed`, `teardown_completed`, `teardown_undone`, `template_applied`, `template_instructions_copied`, `template_materials_copied`, `tier_changed`, `tool_added`, `tool_checked_in`, `tool_checked_out`, `tool_inspected`, `tool_kit_added`, `tool_removed`, `tool_reserved`, `tool_transferred`, `tool_unreserved`, `tool_updated`, `tools_transferred`, `transferred`, `trashed`, `trigger_skipped`, `turned_off`, `turned_on`, `unit_added_to_repair_order`, `unit_received_as_core`, `unit_returned`, `units_made`, `units_returned_to_inventory`, `unit_shipped_back`, `unit_unshipped`, `unrecovered_cost_billed`, `updated`, `value_adjusted`, `value_matches_changed`, `verified`, `version_added`, `voucher_generated`, `vouchered`, `warehouse_defaults_applied`, `warehouse_defaults_dismissed`, `withdrawn`, `won`, `work_completed`, `work_credited`, `work_started`, `written_off` |  |
| `subject_label` | string or null | What the subject was called when this happened, kept once it is renamed or deleted |

### FacilityStub

A reference to a facility: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `facility` |  |
| `uuid` | string uuid |  |
| `label` | string |  |
| `street` | string or null |  |

### ImportStub

A reference to an import: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `import` |  |
| `uuid` | string uuid |  |
| `label` | string | What was imported, such as `Parts` or `Companies` |
| `filename` | string |  |

### InventoryExpenseStub

A reference to an inventory expense: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `inventory_expense` |  |
| `uuid` | string uuid |  |
| `inventory_code` | CodedStub |  |
| `spent_on` | string date |  |

### InventoryLineStub

A reference to an inventory line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `inventory_line` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### InventoryTransferStub

A reference to an inventory transfer: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `inventory_transfer` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### InvoiceStub

A reference to an invoice: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `invoice` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### IssuedPartStub

A reference to an issued part: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `issued_part` |  |
| `uuid` | string uuid |  |
| `order_line` | PurchaseOrderLineStub or RepairOrderLineStub or null | A stub; a purchase order line's own stub where it is one; a repair order line's own stub where it is one |
| `part` | PartStub or null |  |

### ManifestStub

A reference to a manifest: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `manifest` |  |
| `uuid` | string uuid |  |
| `inventory_code` | CodedStub |  |
| `name` | string |  |

### ManifestLineStub

A reference to a manifest line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `manifest_line` |  |
| `uuid` | string uuid |  |
| `position` | integer |  |
| `manifest` | ManifestStub |  |

### MessageStub

A reference to a message: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `message` |  |
| `uuid` | string uuid |  |
| `label` | string | What the Inbox calls it: an email's subject, or a logged call or chat by who it was with (`Call from Acme Aero`) |

### MigrationStub

A reference to a migration: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `migration` |  |
| `uuid` | string uuid |  |
| `external_system` | CodedStub |  |
| `system_of_record_switched_at` | string date-time or null | When CorePilot became the system of record in its system's place; null while open |

### PartStub

A reference to a part: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `part` |  |
| `uuid` | string uuid |  |
| `part_number` | string |  |

### PartRepairServiceStub

A reference to a part repair service: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `part_repair_service` |  |
| `uuid` | string uuid |  |
| `part` | PartStub |  |
| `repair_service` | Stub |  |

### PurchaseOrderStub

A reference to a purchase order: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `purchase_order` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### PurchaseOrderLineStub

A reference to a purchase order line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `purchase_order_line` |  |
| `uuid` | string uuid |  |
| `position` | integer |  |
| `purchase_order` | PurchaseOrderStub |  |

### ReceiptStub

A reference to a receipt: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `receipt` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### ReleaseStub

A reference to a release: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `release` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### RepairOrderStub

A reference to a repair order: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `repair_order` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### RepairOrderLineStub

A reference to a repair order line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `repair_order_line` |  |
| `uuid` | string uuid |  |
| `position` | integer or null |  |
| `repair_order` | RepairOrderStub |  |

### SalesOrderStub

A reference to a sales order: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `sales_order` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### SalesOrderLineStub

A reference to a sales order line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `sales_order_line` |  |
| `uuid` | string uuid |  |
| `position` | integer |  |
| `sales_order` | SalesOrderStub |  |

### VendorExchangeStub

A reference to a vendor exchange: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `vendor_exchange` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### VendorInventoryLineStub

A reference to a vendor inventory line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `vendor_inventory_line` |  |
| `uuid` | string uuid |  |
| `vendor` | Stub or null |  |
| `part` | PartStub |  |

### VendorPartPriceStub

A reference to a vendor part price: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `vendor_part_price` |  |
| `uuid` | string uuid |  |
| `vendor` | Stub or null |  |
| `part` | PartStub |  |
| `reason` | string | Whom it buys from and in which condition, in a sentence |

### VendorPaymentStub

A reference to a vendor payment: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `vendor_payment` |  |
| `uuid` | string uuid |  |
| `reference` | string or null |  |
| `paid_on` | string date or null |  |

### VendorRepairPriceStub

A reference to a vendor repair price: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `vendor_repair_price` |  |
| `uuid` | string uuid |  |
| `vendor` | Stub or null |  |
| `part` | PartStub |  |
| `reason` | string | Which service it buys, from whom and in which condition, in a sentence |

### VendorReturnStub

A reference to a vendor return: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `vendor_return` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### VendorRfqStub

A reference to a vendor RFQ: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `vendor_rfq` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### VendorRfqLineStub

A reference to a vendor RFQ line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `vendor_rfq_line` |  |
| `uuid` | string uuid |  |
| `position` | integer |  |
| `vendor_rfq` | VendorRfqStub |  |

### VoucherStub

A reference to a voucher: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `voucher` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### VoucherLineStub

A reference to a voucher line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `voucher_line` |  |
| `uuid` | string uuid |  |
| `voucher` | VoucherStub |  |
| `part` | PartStub or null |  |

### WorkInstructionStub

A reference to a work instruction: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_instruction` |  |
| `uuid` | string uuid |  |
| `position` | integer |  |
| `work_order_task` | WorkOrderTaskStub |  |

### WorkOrderStub

A reference to a work order: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### WorkOrderMaterialStub

A reference to a work order material: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order_material` |  |
| `uuid` | string uuid |  |
| `sequence` | integer | Where it sits among its task's materials, numbered from 1 |
| `work_order_task` | WorkOrderTaskStub |  |

### WorkOrderTaskStub

A reference to a work order task: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order_task` |  |
| `uuid` | string uuid |  |
| `sequence` | integer |  |
| `work_order` | WorkOrderStub |  |

### WorkOrderTemplateMaterialStub

A reference to a work order template material: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order_template_material` |  |
| `uuid` | string uuid |  |
| `sequence` | integer | Where it sits among its task's materials, numbered from 1 |
| `work_order_template_task` | WorkOrderTemplateTaskStub |  |

### WorkOrderTemplateTaskStub

A reference to a work order template task: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order_template_task` |  |
| `uuid` | string uuid |  |
| `sequence` | integer |  |
| `work_order_template` | Stub |  |

### Import

| Field | Type | Notes |
|---|---|---|
| `object` | `import` |  |
| `uuid` | string uuid |  |
| `import_type` | string |  |
| `status` | one of `pending`, `checking`, `checked`, `applying`, `completed`, `failed`, `discarded` | `pending`: Uploaded; checking has not started; `checking`: Its rows are being checked for problems; `checked`: Checked; rows wait to be fixed, skipped or applied; `applying`: Its rows are being written as records; `completed`: Applied; every ready row was attempted; `failed`: Stopped: the file was unusable, or applying broke off; `discarded`: Set aside for good: nothing more is checked or applied from it, and it no longer counts in its migration; the records its rows already wrote stay |
| `failure_reason` | one of `empty`, `too_many_rows` or null | `empty`: The file had no rows under its header; `too_many_rows`: The file had more rows than one import takes |
| `error` | string or null |  |
| `date_format` | one of `mdy`, `dmy`, `ymd` | `mdy`: The file's dates read month, day, year; `dmy`: The file's dates read day, month, year; `ymd`: The file's dates read year, month, day |
| `headers` | array of string |  |
| `sample_rows` | array of array of string |  |
| `column_mapping` | object |  |
| `columns_locked` | boolean | Whether its file, its `column_mapping` and the values that identify its rows can't change, since it is one record of the system it comes from |
| `value_mappings` | object |  |
| `options` | object |  |
| `migrating` | boolean | Whether its rows are another system's records migrating in, as it was received, in that system's `migration`, which keeps the system the system of record until it switches; applying one asks for `data:migrate` |
| `after_switch` | boolean | Whether it was received once its migration had made CorePilot the system of record: a row naming a record already here makes only the changes its `changes` show as applying, one naming a new record makes it, and nothing posts to the accounting system |
| `saves_mapping` | boolean | Whether the reader's change to its matching saves into the mapping (`external_systems/{uuid}/import_mappings`) of the system its `external_system` option names, holding the grants that mapping's own write asks |
| `applies_when_checked` | boolean | Whether it applies on its own once a check finds no problems, as it was received, unless a row needs whoever applies it: one that restores or removes a member, gives a record an ID in a system another bot is bound to, or receives a customer's return, a customer exchange or a manifest line |
| `total_rows` | integer |  |
| `checked_rows` | integer |  |
| `problem_rows` | integer |  |
| `skipped_rows` | integer |  |
| `created_rows` | integer |  |
| `updated_rows` | integer |  |
| `matched_rows` | integer |  |
| `failed_rows` | integer |  |
| `label` | string | What was imported, such as `Parts` or `Companies` |
| `required_grants` | array of string |  |
| `filename` | string |  |
| `stalled` | boolean |  |
| `clean` | boolean |  |
| `rows_to_update` | number or null |  |
| `replaces` | boolean | Whether applying removes the records its file leaves out, as its `left_out` option chose |
| `rows_to_remove` | number or null | On a checked import that replaces, how many records no row names, which applying removes; null for any other |
| `removed_rows` | integer | How many records applying removed, since no row named them; only an import that replaces removes any |
| `ready_rows` | number |  |
| `noted_rows` | integer | Rows that check out with a `note` saying what applying them does beyond their record, such as a repair service it adds |
| `edited_rows` | integer | Rows with a cell edited after the file was uploaded; replacing the file drops those edits |
| `started_at` | string date-time or null |  |
| `completed_at` | string date-time or null |  |
| `creator` | Stub or null |  |
| `upload` | Stub or null |  |
| `migration` | MigrationStub or null | The migration a migrating import belongs to; null for any other import |
| `host` | Stub or ManifestStub or WorkOrderStub or CustomerQuoteStub or VendorRfqStub or SalesOrderStub or PurchaseOrderStub or null | A stub; a manifest's own stub where it is one; a work order's own stub where it is one; a customer quote's own stub where it is one; a vendor RFQ's own stub where it is one; a sales order's own stub where it is one; a purchase order's own stub where it is one |
| `twin` | ImportStub or Import or null | The newest other import of the same type and the same bytes that was applied or is applying, labeled by its file |
| `mapped_from` | ImportStub or Import or null | The last completed import of the same type whose columns a pending import's mapping was matched from; null once it is checked |
| `approval_request` | { uuid: string uuid; status: one of `waiting`, `applied`, `sent_back`, `lapsed`; note: string; via: string or null; requested_at: string date-time; reason: string or null; decided_at: string date-time or null; requested_by: Stub or null; decided_by: Stub or null } or null | The newest request that someone apply it, as `request_approval` made it; null when nobody has asked |
| `created_at` | string date-time |  |
| `updated_at` | string date-time | The last change to the record, or to a line of it; `updated_since` narrows and `sort=updated_at` walks on it |
| `actions` | array of { verb: one of `update`, `check`, `replace_file`, `skip`, `unskip`, `request_approval`, `send_back`, `apply`, `retry`, `resume`, `discard`; allowed: boolean; reason: string or null; grant: string or array of string or null } | optional; The verbs this record has next, each allowed or refused with why; on a single record and every write, and in a list only where each row's verbs answer to a record other than the one read |
| `locked_values` | object | optional; Each column's raw values whose decisions an applied row acted on, which can no longer change; empty until the import is completed. Present when `expand[]=locked_values` asked for it |
| `saved_mappings` | array of { external_system: string; name: string; column_mapping: object } | optional; Each active outside system's saved mapping of this import type (`external_systems/{uuid}/import_mappings`), its columns carried onto this file's headers: the matching its `external_system` option starts from. Present when `expand[]=saved_mappings` asked for it |

### ImportRow

| Field | Type | Notes |
|---|---|---|
| `object` | `import_row` |  |
| `uuid` | string uuid |  |
| `row_number` | integer |  |
| `status` | one of `pending`, `ok`, `problem`, `skipped`, `imported`, `failed` | `pending`: Not checked yet; `ok`: Checked and ready to apply; `problem`: Checked and found a problem to fix or skip; `skipped`: Set aside; it will not be applied; `imported`: Applied; its record was written; `failed`: Applying it raised an error |
| `outcome` | one of `created`, `updated`, `matched` or null | `created`: The row made a new record; `updated`: The row changed an existing record; `matched`: The row matched an existing record and changed nothing |
| `data` | object |  |
| `file_data` | object |  |
| `source` | object | A migration's fields from its source system that no column takes, which applying keeps beside the record the row writes |
| `external_key` | string or null | The ID in another system the row names for its record, which a re-import, or a migration, finds the record by; null when it names none |
| `problems` | object |  |
| `note` | string or null |  |
| `skip_reason` | string or null | Why a skipped row was set aside, as given when it was skipped; a migration's comparison counts a skipped row with one, or with a problem, as explaining a difference |
| `overwrites` | array of string | The columns whose value here replaces what someone changed in CorePilot, on a record imported again after its migration's switch |
| `skipped_by` | Stub or null | Who set a skipped row aside, or last gave its reason; null for a row not skipped, or skipped by its check |
| `import` | ImportStub or null | The import the row came in |
| `record` | Stub or CodedStub or PartStub or InventoryLineStub or ManifestStub or ManifestLineStub or CustomerPartPriceStub or CustomerRepairPriceStub or PartRepairServiceStub or WorkOrderTaskStub or WorkOrderMaterialStub or WorkInstructionStub or WorkOrderTemplateTaskStub or WorkOrderTemplateMaterialStub or VendorInventoryLineStub or VendorPartPriceStub or VendorRepairPriceStub or CompanyAddressStub or FacilityStub or BinStub or AlternateStub or CustomerQuoteStub or CustomerRfqLineStub or VendorRfqStub or VendorRfqLineStub or SalesOrderStub or SalesOrderLineStub or ReleaseStub or CustomerReturnStub or CustomerExchangeStub or CustomerPaymentStub or PurchaseOrderStub or PurchaseOrderLineStub or RepairOrderStub or RepairOrderLineStub or IssuedPartStub or VendorReturnStub or VendorExchangeStub or ReceiptStub or InvoiceStub or VoucherLineStub or VendorPaymentStub or InventoryExpenseStub or MessageStub or EventStub or InventoryTransferStub or VoucherStub or null | A stub; a coded stub where the record is quoted by its code; a part's own stub where it is one; an inventory line's own stub where it is one; a manifest's own stub where it is one; a manifest line's own stub where it is one; a customer part price's own stub where it is one; a customer repair price's own stub where it is one; a part repair service's own stub where it is one; a work order task's own stub where it is one; a work order material's own stub where it is one; a work instruction's own stub where it is one; a work order template task's own stub where it is one; a work order template material's own stub where it is one; a vendor inventory line's own stub where it is one; a vendor part price's own stub where it is one; a vendor repair price's own stub where it is one; a company address's own stub where it is one; a facility's own stub where it is one; a bin's own stub where it is one; an alternate's own stub where it is one; a customer quote's own stub where it is one; a customer RFQ line's own stub where it is one; a vendor RFQ's own stub where it is one; a vendor RFQ line's own stub where it is one; a sales order's own stub where it is one; a sales order line's own stub where it is one; an allocation's own stub where it is one; a release's own stub where it is one; a customer return's own stub where it is one; a customer exchange's own stub where it is one; a customer payment's own stub where it is one; a purchase order's own stub where it is one; a purchase order line's own stub where it is one; a repair order's own stub where it is one; a repair order line's own stub where it is one; an issued part's own stub where it is one; a vendor return's own stub where it is one; a vendor exchange's own stub where it is one; a receipt's own stub where it is one; an invoice's own stub where it is one; a voucher line's own stub where it is one; a vendor payment's own stub where it is one; an inventory expense's own stub where it is one; a message's own stub where it is one; an event's own stub where it is one; a calendar event's own stub where it is one; an inventory transfer's own stub where it is one; a voucher's own stub where it is one |
| `created_at` | string date-time |  |
| `updated_at` | string date-time | The last change to the record, or to a line of it; `updated_since` narrows and `sort=updated_at` walks on it |
| `columns` | array of { column: string or null; label: string; source_name: string or null; said: string or null; saved: string or null; decision: one of `copied`, `edited`, `matched`, `saved_match`, `matched_by_id`, `matched_by_name`, `added`, `left_blank`, `already_held`, `not_found`, `no_column` or null; now: string or null; same: boolean or null; changed_at: string date-time or null } | optional; Each value its source gave, with what was saved of it, how that was decided and what the record holds now; a blank value is left out. Present when `expand[]=columns` asked for it |
| `changes` | array of { column: string; label: string; from: string or null; to: string or null; applies: boolean; overwritable: boolean; reason: string or null } or null | optional; On an import `after_switch`, each value that differs from the record already here, and whether applying the row changes it; empty where nothing differs, and null where the row makes a new record or is applied, or on any other import. Present when `expand[]=changes` asked for it |
| `last_correction` | { import_uuid: string uuid; data: object; source: object } or null | optional; What the source system last sent for the record since the row imported it, applied by an import `after_switch`; null where none corrected it. Present when `expand[]=last_correction` asked for it |

### ImportList

| Field | Type | Notes |
|---|---|---|
| `data` | array of Import |  |
| `next_cursor` | string or null | Pass as `cursor` for the next page; null on the last |
| `total_count` | integer | optional; Present when `include[]=total_count` asked for it: every row the list narrows to, not only this page, counted to 10,000 |
| `total_count_exact` | boolean | optional; Present beside `total_count`: false when the count stopped at its ceiling and more rows match |

### ImportRowList

| Field | Type | Notes |
|---|---|---|
| `data` | array of ImportRow |  |
| `next_cursor` | string or null | Pass as `cursor` for the next page; null on the last |
| `total_count` | integer | optional; Present when `include[]=total_count` asked for it: every row the list narrows to, not only this page, counted to 10,000 |
| `total_count_exact` | boolean | optional; Present beside `total_count`: false when the count stopped at its ceiling and more rows match |
| `actions` | array of { verb: one of `skip`, `unskip`; allowed: boolean; reason: string or null; grant: string or array of string or null } | optional; Present when `include[]=actions` asked for it: whether `POST /migrations/{uuid}/skip` takes the rows to fix, and `POST /migrations/{uuid}/unskip` the skipped rows, among those the list narrows to. Each is refused when an import holding one of them is checking, applying or failed, and `unskip` for a row whose record has since been imported |

### ImportField

One of `object`, `uuid`, `import_type`, `status`, `failure_reason`, `error`, `date_format`, `headers`, `sample_rows`, `column_mapping`, `columns_locked`, `value_mappings`, `options`, `migrating`, `after_switch`, `saves_mapping`, `applies_when_checked`, `total_rows`, `checked_rows`, `problem_rows`, `skipped_rows`, `created_rows`, `updated_rows`, `matched_rows`, `failed_rows`, `label`, `required_grants`, `filename`, `stalled`, `clean`, `rows_to_update`, `replaces`, `rows_to_remove`, `removed_rows`, `ready_rows`, `noted_rows`, `edited_rows`, `started_at`, `completed_at`, `creator`, `upload`, `migration`, `host`, `twin`, `mapped_from`, `approval_request`, `created_at`, `updated_at`, `actions`, `twin.object`, `twin.uuid`, `twin.import_type`, `twin.status`, `twin.failure_reason`, `twin.error`, `twin.date_format`, `twin.headers`, `twin.sample_rows`, `twin.column_mapping`, `twin.columns_locked`, `twin.value_mappings`, `twin.options`, `twin.migrating`, `twin.after_switch`, `twin.saves_mapping`, `twin.applies_when_checked`, `twin.total_rows`, `twin.checked_rows`, `twin.problem_rows`, `twin.skipped_rows`, `twin.created_rows`, `twin.updated_rows`, `twin.matched_rows`, `twin.failed_rows`, `twin.label`, `twin.required_grants`, `twin.filename`, `twin.stalled`, `twin.clean`, `twin.rows_to_update`, `twin.replaces`, `twin.rows_to_remove`, `twin.removed_rows`, `twin.ready_rows`, `twin.noted_rows`, `twin.edited_rows`, `twin.started_at`, `twin.completed_at`, `twin.creator`, `twin.upload`, `twin.migration`, `twin.host`, `twin.twin`, `twin.mapped_from`, `twin.approval_request`, `twin.created_at`, `twin.updated_at`, `mapped_from.object`, `mapped_from.uuid`, `mapped_from.import_type`, `mapped_from.status`, `mapped_from.failure_reason`, `mapped_from.error`, `mapped_from.date_format`, `mapped_from.headers`, `mapped_from.sample_rows`, `mapped_from.column_mapping`, `mapped_from.columns_locked`, `mapped_from.value_mappings`, `mapped_from.options`, `mapped_from.migrating`, `mapped_from.after_switch`, `mapped_from.saves_mapping`, `mapped_from.applies_when_checked`, `mapped_from.total_rows`, `mapped_from.checked_rows`, `mapped_from.problem_rows`, `mapped_from.skipped_rows`, `mapped_from.created_rows`, `mapped_from.updated_rows`, `mapped_from.matched_rows`, `mapped_from.failed_rows`, `mapped_from.label`, `mapped_from.required_grants`, `mapped_from.filename`, `mapped_from.stalled`, `mapped_from.clean`, `mapped_from.rows_to_update`, `mapped_from.replaces`, `mapped_from.rows_to_remove`, `mapped_from.removed_rows`, `mapped_from.ready_rows`, `mapped_from.noted_rows`, `mapped_from.edited_rows`, `mapped_from.started_at`, `mapped_from.completed_at`, `mapped_from.creator`, `mapped_from.upload`, `mapped_from.migration`, `mapped_from.host`, `mapped_from.twin`, `mapped_from.mapped_from`, `mapped_from.approval_request`, `mapped_from.created_at`, `mapped_from.updated_at`.

### ImportListField

One of `object`, `uuid`, `import_type`, `status`, `failure_reason`, `error`, `date_format`, `headers`, `sample_rows`, `column_mapping`, `columns_locked`, `value_mappings`, `options`, `migrating`, `after_switch`, `saves_mapping`, `applies_when_checked`, `total_rows`, `checked_rows`, `problem_rows`, `skipped_rows`, `created_rows`, `updated_rows`, `matched_rows`, `failed_rows`, `label`, `required_grants`, `filename`, `stalled`, `clean`, `rows_to_update`, `replaces`, `rows_to_remove`, `removed_rows`, `ready_rows`, `noted_rows`, `edited_rows`, `started_at`, `completed_at`, `creator`, `upload`, `migration`, `host`, `twin`, `mapped_from`, `approval_request`, `created_at`, `updated_at`, `twin.object`, `twin.uuid`, `twin.import_type`, `twin.status`, `twin.failure_reason`, `twin.error`, `twin.date_format`, `twin.headers`, `twin.sample_rows`, `twin.column_mapping`, `twin.columns_locked`, `twin.value_mappings`, `twin.options`, `twin.migrating`, `twin.after_switch`, `twin.saves_mapping`, `twin.applies_when_checked`, `twin.total_rows`, `twin.checked_rows`, `twin.problem_rows`, `twin.skipped_rows`, `twin.created_rows`, `twin.updated_rows`, `twin.matched_rows`, `twin.failed_rows`, `twin.label`, `twin.required_grants`, `twin.filename`, `twin.stalled`, `twin.clean`, `twin.rows_to_update`, `twin.replaces`, `twin.rows_to_remove`, `twin.removed_rows`, `twin.ready_rows`, `twin.noted_rows`, `twin.edited_rows`, `twin.started_at`, `twin.completed_at`, `twin.creator`, `twin.upload`, `twin.migration`, `twin.host`, `twin.twin`, `twin.mapped_from`, `twin.approval_request`, `twin.created_at`, `twin.updated_at`, `mapped_from.object`, `mapped_from.uuid`, `mapped_from.import_type`, `mapped_from.status`, `mapped_from.failure_reason`, `mapped_from.error`, `mapped_from.date_format`, `mapped_from.headers`, `mapped_from.sample_rows`, `mapped_from.column_mapping`, `mapped_from.columns_locked`, `mapped_from.value_mappings`, `mapped_from.options`, `mapped_from.migrating`, `mapped_from.after_switch`, `mapped_from.saves_mapping`, `mapped_from.applies_when_checked`, `mapped_from.total_rows`, `mapped_from.checked_rows`, `mapped_from.problem_rows`, `mapped_from.skipped_rows`, `mapped_from.created_rows`, `mapped_from.updated_rows`, `mapped_from.matched_rows`, `mapped_from.failed_rows`, `mapped_from.label`, `mapped_from.required_grants`, `mapped_from.filename`, `mapped_from.stalled`, `mapped_from.clean`, `mapped_from.rows_to_update`, `mapped_from.replaces`, `mapped_from.rows_to_remove`, `mapped_from.removed_rows`, `mapped_from.ready_rows`, `mapped_from.noted_rows`, `mapped_from.edited_rows`, `mapped_from.started_at`, `mapped_from.completed_at`, `mapped_from.creator`, `mapped_from.upload`, `mapped_from.migration`, `mapped_from.host`, `mapped_from.twin`, `mapped_from.mapped_from`, `mapped_from.approval_request`, `mapped_from.created_at`, `mapped_from.updated_at`.

### ImportRowField

One of `object`, `uuid`, `row_number`, `status`, `outcome`, `data`, `file_data`, `source`, `external_key`, `problems`, `note`, `skip_reason`, `overwrites`, `skipped_by`, `import`, `record`, `created_at`, `updated_at`.

### ImportRowListField

One of `object`, `uuid`, `row_number`, `status`, `outcome`, `data`, `file_data`, `source`, `external_key`, `problems`, `note`, `skip_reason`, `overwrites`, `skipped_by`, `import`, `record`, `created_at`, `updated_at`.

### ImportCreate

| Field | Type | Notes |
|---|---|---|
| `import_type` | one of `parts`, `companies`, `contacts`, `company_addresses`, `facilities`, `warehouses`, `bins`, `inventories`, `inventory_lines`, `alternates`, `manifest_lines`, `customer_part_prices`, `customer_repair_prices`, `repair_capabilities`, `work_order_tasks`, `work_instructions`, `work_order_materials`, `work_order_template_tasks`, `work_order_template_materials`, `vendor_inventory_lines`, `vendor_part_prices`, `vendor_repair_prices`, `customer_rfq_lines`, `vendor_rfq_lines`, `vendor_rfqs`, `customer_quotes`, `sales_orders`, `sales_order_lines`, `allocations`, `sales_order_shipments`, `purchase_orders`, `purchase_order_lines`, `receipts`, `repair_orders`, `repair_order_lines`, `repair_order_issues`, `vendor_returns`, `vendor_exchanges`, `vendor_core_returns`, `invoices`, `customer_returns`, `credit_memos`, `customer_exchanges`, `customer_payments`, `vouchers`, `vendor_payments`, `manifests`, `inventory_transfers`, `messages`, `events`, `calendar_events`, `members`, `inventory_costs`, `ledger_defaults` |  |
| `host_uuid` | string uuid or null | optional; The uuid of a host |
| `text` | string | optional |
| `filename` | string | optional |
| `content_base64` | string | optional |
| `content_type` | string | optional |
| `migrating` | boolean | optional; Whether its rows are another system's records migrating in, found again by that system's IDs and written as they stood there with nothing sent; asks for `data:migrate`. It joins that system's open migration or opens one, which makes the system the system of record until the migration's `switch_system_of_record`. Once that has switched, a live business's import joins it still, with at most 100 rows: a record never imported is made, one already here takes only the plain facts its row's `changes` show as applying, and nothing posts to the accounting system. Once CorePilot keeps the records, an import received before the switch no longer applies outside a sandbox |
| `migration_uuid` | string uuid or null | optional; The migration its rows join, whose system's IDs they carry, open or switched; omitted, as `migrating` says. A sandbox names a switched one here, or it opens another to rehearse |
| `applies_when_checked` | boolean | optional; Whether it starts its check at once and applies once the check finds no problems, holding the apply's grants now, `data:import` among them; one whose check finds a problem waits, checked, for its rows to be fixed or skipped, and one with a row that restores or removes a member, gives a record an ID in a system another bot is bound to, or receives a customer's return, a customer exchange or a manifest line waits, checked, for `apply`. Only the check it starts on receipt applies it: a changed mapping, options or file, or a check asked again, ends it, and `apply` applies the rest. Refused on an import joining a migration that has switched, which a person applies after seeing what changes |
| `rows` | array of { source: object } | optional; Its rows inline, the same rows a `.jsonl` file holds one to a line (the bulk form, sent as the file): each an object keyed by the import type's column `key`s (`GET /import_types`; every type's row, column by column, is [`/llms/import_formats.md`](import_formats.md) and the `<Type>ImportRow` schema: `PartImportRow`, `CompanyImportRow` and one for each type), each value a string, number, boolean or null, mapped by those keys alone; a key that is no column is refused at `/rows/<i>/<key>`. A migration's row may also carry `source`, an object of the source system's fields no column takes, kept beside the record it writes |
| `options` | object | optional; The import type's options, as `update` takes them |

### ImportCreateMultipart

| Field | Type | Notes |
|---|---|---|
| `file` | string binary | The file's bytes, as a form part |
| `import_type` | one of `parts`, `companies`, `contacts`, `company_addresses`, `facilities`, `warehouses`, `bins`, `inventories`, `inventory_lines`, `alternates`, `manifest_lines`, `customer_part_prices`, `customer_repair_prices`, `repair_capabilities`, `work_order_tasks`, `work_instructions`, `work_order_materials`, `work_order_template_tasks`, `work_order_template_materials`, `vendor_inventory_lines`, `vendor_part_prices`, `vendor_repair_prices`, `customer_rfq_lines`, `vendor_rfq_lines`, `vendor_rfqs`, `customer_quotes`, `sales_orders`, `sales_order_lines`, `allocations`, `sales_order_shipments`, `purchase_orders`, `purchase_order_lines`, `receipts`, `repair_orders`, `repair_order_lines`, `repair_order_issues`, `vendor_returns`, `vendor_exchanges`, `vendor_core_returns`, `invoices`, `customer_returns`, `credit_memos`, `customer_exchanges`, `customer_payments`, `vouchers`, `vendor_payments`, `manifests`, `inventory_transfers`, `messages`, `events`, `calendar_events`, `members`, `inventory_costs`, `ledger_defaults` |  |
| `host_uuid` | string uuid or null | optional; The uuid of a host |
| `text` | string | optional |
| `migrating` | boolean | optional |
| `migration_uuid` | string uuid or null | optional; The uuid of a migration |
| `applies_when_checked` | boolean | optional |

### ImportUpdate

| Field | Type | Notes |
|---|---|---|
| `date_format` | one of `mdy`, `dmy`, `ymd` | optional |
| `column_mapping` | object | optional |
| `options` | object | optional |
| `value_mappings` | object | optional; Each column's values the check asked about, to the choice for each: `{ action, value, label }`, the `action` `match` (to the record or code `value` names), `create` (added as new, where the column adds what the roster lacks) or `ignore` (the cell reads as blank, which a column the row can't go without refuses) |

### ImportApply

| Field | Type | Notes |
|---|---|---|
| `approval_request_uuid` | string uuid or null | optional; The `approval_request` you read and are deciding, by its `uuid`: refused if it ended since, as it does when the import changes. Left out, the import is decided as it stands |

### ImportRowUpdate

| Field | Type | Notes |
|---|---|---|
| `cells` | object | optional |
| `overwrites` | array of string | optional; The columns, by `key`, whose value here replaces what someone changed in CorePilot since the record was imported: each one a change in `changes` says is `overwritable`. Sent, it is the whole choice, so an empty list takes every one back |

### ImportReplaceFile

| Field | Type | Notes |
|---|---|---|
| `filename` | string |  |
| `content_base64` | string |  |
| `content_type` | string | optional |

### ImportReplaceFileMultipart

| Field | Type | Notes |
|---|---|---|
| `file` | string binary | The file's bytes, as a form part |

### ImportRequestApproval

| Field | Type | Notes |
|---|---|---|
| `note` | string | What was done to the file and what applying it will do, for whoever decides. At most 2000 characters |

### ImportReviseLines

| Field | Type | Notes |
|---|---|---|
| `lines` | object | Each row's uuid to the cells it takes: `{ "<row uuid>": { "<column key>": "value" } }` |

### ImportSendBack

| Field | Type | Notes |
|---|---|---|
| `reason` | string | What to fix before asking again, for whoever asked. At most 2000 characters |
| `approval_request_uuid` | string uuid or null | optional; The `approval_request` you read and are deciding, by its `uuid`: refused if it ended since, as it does when the import changes. Left out, the import is decided as it stands |

### ImportSkip

| Field | Type | Notes |
|---|---|---|
| `reason` | string or null | optional; Why the rows are set aside, kept on each as its `skip_reason` in place of any it was skipped with before; a migration's comparison counts a skipped row with a reason, or with a problem, as explaining a difference. At most 500 characters; none keeps each row's own |
| `row_uuids` | array of string | optional |

### ImportUnskip

| Field | Type | Notes |
|---|---|---|
| `row_uuids` | array of string | optional |
