# CorePilot API: Import types

Base URL: `/api/v1`. Every family: `/llms-full.txt`; every refusal: [`/problems`](../problems.md). A schema named here but not listed is in the full reference.

## Import types

The spreadsheets you can import, with the columns each reads and which are required.

### List import types

`GET /import_types`

| Parameter | In | Type | Description |
|---|---|---|---|
| `limit` | query | integer, default `50` | Rows per page, coerced down to 100 |
| `fields[]` | query | array of ImportTypeListField | Send only these fields; `object` always crosses, and every other field is left out, required or not |

Responses:
- `200` One page: ImportTypeList; headers `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- `400` Bad Request, a Problem typed `user_agent_required`, `unknown_parameter`, `unknown_expansion`, `invalid_parameter`, `invalid_cursor`, `cursor_mismatch`, `unknown_field`
- `401` Unauthorized, a Problem typed `unauthorized`
- `403` Forbidden, a Problem typed `forbidden`, `account_cancelled`, `user_terms_owed`, `account_terms_owed`
- `404` Not Found, a Problem typed `not_found`
- `406` Not Acceptable, a Problem typed `not_acceptable`
- `429` Too Many Requests, a Problem typed `too_many_requests`


## Schemas

### Problem

RFC 9457 problem details; `type` is the stable code

| Field | Type | Notes |
|---|---|---|
| `type` | string |  |
| `title` | string |  |
| `status` | integer |  |
| `detail` | string | optional |
| `errors` | array of { param: string; pointer: string; code: string; detail: string; limit: integer; existing: Stub or CodedStub or AccountingTransactionStub or AlternateStub or AutoquoteSettingsStub or AvsightIntegrationStub or AvsightMigrationStub or BillingAddressStub or BinStub or CarrierAccountStub or CertificateStub or CommerceChannelListingOverrideStub or CompanyAddressStub or ConsignorStatementStub or ConversationStub or CorepilotLegacyMigrationStub or CustomerDepositEntryStub or CustomerExchangeStub or CustomerLeaseStub or CustomerPartPriceStub or CustomerPaymentStub or CustomerQuoteStub or CustomerQuoteLineStub or CustomerRefundStub or CustomerRepairPriceStub or CustomerReturnStub or CustomerReturnLineStub or CustomerRfqLineStub or CustomerTaxExemptionStub or DocumentStub or DocumentTemplateStub or DocumentTemplateVersionStub or EmailLayoutBlockStub or EmailLayoutStub or EmailSenderRuleStub or EmailSendingSettingsStub or EmailSuppressionStub or EmployeeStub or EmployeeSkillStub or EventStub or ExportStub or ExternalRecordStub or FacilityStub or FxRateStub or ImportStub or InspectionChecklistItemStub or InspectionStub or InventoryEntryStub or InventoryExpenseStub or InventoryLineStub or InventoryParticipationStub or InventoryTransferStub or InventoryTransferLineStub or InvestorStatementStub or InvoiceStub or InvoiceLineStub or KitLineStub or KitVersionStub or LaborCostAdjustmentStub or LaborEntryStub or LateCostAdjustmentStub or MaintenanceReleaseStub or ManifestStub or ManifestLineStub or MarketplaceIntegrationStub or MaterialCostAdjustmentStub or MessageStub or MigrationStub or OfferingStub or PartStub or PartNumberAliasStub or PartRepairServiceStub or PublicationRevisionStub or PurchaseOrderStub or PurchaseOrderLineStub or QuickbooksIntegrationStub or ReceiptStub or ReceiptLineStub or RejectionStub or ReleaseStub or ReleaseLineStub or RepairOrderStub or RepairOrderLineStub or RepairStationApprovalStub or SalesOrderStub or SalesOrderLineStub or SalesforceIntegrationStub or SendingAddressStub or ShareStub or ShipViaStub or SourcingRequestStub or ToolCheckoutStub or ToolKitLineStub or TrainingRecordStub or VendorCapabilityStub or VendorCertificateStub or VendorExchangeStub or VendorInventoryLineStub or VendorLeaseStub or VendorPartPriceStub or VendorPaymentStub or VendorQuoteLineStub or VendorRefundStub or VendorRepairPriceStub or VendorReturnStub or VendorReturnLineStub or VendorRfqStub or VendorRfqLineStub or VoucherStub or VoucherLineStub or WebhookEndpointStub or WorkInstructionStub or WorkOrderChargeStub or WorkOrderChargeEntryStub or WorkOrderStub or WorkOrderFindingStub or WorkOrderIssueStub or WorkOrderMaterialStub or WorkOrderQuoteStub or WorkOrderQuoteGroupStub or WorkOrderQuoteLineStub or WorkOrderSettingsStub or WorkOrderShopSupplyStub or WorkOrderStoragePeriodStub or WorkOrderTaskStub or WorkOrderTemplateInstructionStub or WorkOrderTemplateMaterialStub or WorkOrderTemplatePartStub or WorkOrderTemplatePhaseStub or WorkOrderTemplateTaskStub or WorkOrderTemplateToolStub or WorkOrderToolStub } | optional |

### ImportType

| Field | Type | Notes |
|---|---|---|
| `object` | `import_type` |  |
| `label` | string |  |
| `singular_label` | string | The `label` for one row's record (`Sales order line`), as a count of one reads it |
| `param` | string |  |
| `help` | string |  |
| `updates` | string |  |
| `key` | string or null |  |
| `row_label` | string or null |  |
| `date_columns` | boolean |  |
| `exportable` | boolean |  |
| `host` | string or null |  |
| `host_column` | string or null | The column each row names its `host` in when the import names none, carried in `columns`; an import on a host neither offers nor reads it |
| `host_optional` | boolean | True when an import of this type may name no host (`host_uuid`), its rows then naming theirs in `host_column`; otherwise only a migration of a type with a `host_column` may |
| `retires` | boolean | True when an import of this type, set to act on what its file leaves out, marks those records inactive instead of deleting them |
| `migrates_only` | boolean | True when an import of this type is received only as a migration (`migrating`), its rows writing records as they stand in another system |
| `row_limit` | integer | The most rows one import of it reads; checking a longer file fails the import as `too_many_rows` |
| `columns` | array of { key: string; label: string; required: boolean; example: string or null; fills: string or null; type: string; reference: string or null; noun: string or null; creatable: boolean or null; keyed: boolean; aliases: array of string } | The columns a row reads. Their `key`s key each line of a `.jsonl` file, the bulk form, and each object in `rows`, the same rows sent inline; every type's, as one page: [`/llms/import_formats.md`](import_formats.md) |
| `options` | array of { key: string; label: string; warning: string or null; default: string; type: one of `choice`, `date`, `confirmation`; choices: array of { value: string; label: string }; keyed_choices: array of string } |  |

### ImportTypeList

| Field | Type | Notes |
|---|---|---|
| `data` | array of ImportType |  |
| `next_cursor` | string or null | Pass as `cursor` for the next page; null on the last |

### ImportTypeListField

One of `object`, `label`, `singular_label`, `param`, `help`, `updates`, `key`, `row_label`, `date_columns`, `exportable`, `host`, `host_column`, `host_optional`, `retires`, `migrates_only`, `row_limit`, `columns`, `options`.
