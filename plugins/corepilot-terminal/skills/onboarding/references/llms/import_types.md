# CorePilot API: Import types

Base URL: `/api/v1`. Every family: `/llms-full.txt`; every refusal: [`/problems`](../problems.md).

## Import types

The spreadsheets we can import, with the columns each reads and which are required.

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
| `errors` | array of { param: string; pointer: string; code: string; detail: string; limit: integer; existing: Stub or CodedStub or AccountingTransactionStub or AlternateStub or AutoquoteSettingsStub or AvsightIntegrationStub or AvsightMigrationStub or BillingAddressStub or BinStub or CarrierAccountStub or CertificateStub or CompanyAddressStub or ConsignorStatementStub or ConversationStub or CorepilotLegacyMigrationStub or CustomerExchangeStub or CustomerLeaseStub or CustomerPartPriceStub or CustomerPaymentStub or CustomerQuoteStub or CustomerQuoteLineStub or CustomerRepairPriceStub or CustomerReturnStub or CustomerReturnLineStub or CustomerRfqLineStub or CustomerTaxExemptionStub or DocumentStub or DocumentTemplateStub or DocumentTemplateVersionStub or EmailLayoutBlockStub or EmailLayoutStub or EmailSenderRuleStub or EmailSendingSettingsStub or EmailSuppressionStub or EmployeeStub or EmployeeSkillStub or EventStub or ExportStub or ExternalRecordStub or FacilityStub or FxRateStub or ImportStub or InspectionChecklistItemStub or InspectionStub or InventoryEntryStub or InventoryExpenseStub or InventoryLineStub or InventoryParticipationStub or InventoryTransferStub or InventoryTransferLineStub or InvestorStatementStub or InvoiceStub or InvoiceLineStub or LaborEntryStub or MaintenanceReleaseStub or ManifestStub or ManifestLineStub or MarketplaceIntegrationStub or MessageStub or MigrationStub or PartStub or PartNumberAliasStub or PartRepairServiceStub or PublicationRevisionStub or PurchaseOrderStub or PurchaseOrderLineStub or QuickbooksIntegrationStub or ReceiptStub or ReceiptLineStub or RejectionStub or ReleaseStub or ReleaseLineStub or RepairOrderStub or RepairOrderLineStub or RepairStationApprovalStub or SalesOrderStub or SalesOrderLineStub or SalesforceIntegrationStub or SendingAddressStub or ShareStub or ShipViaStub or SourcingRequestStub or VendorCapabilityStub or VendorCertificateStub or VendorExchangeStub or VendorInventoryLineStub or VendorLeaseStub or VendorPartPriceStub or VendorPaymentStub or VendorQuoteLineStub or VendorRepairPriceStub or VendorReturnStub or VendorReturnLineStub or VendorRfqStub or VendorRfqLineStub or VoucherStub or VoucherLineStub or WebhookEndpointStub or WorkInstructionStub or WorkOrderChargeStub or WorkOrderStub or WorkOrderFindingStub or WorkOrderMaterialStub or WorkOrderQuoteStub or WorkOrderQuoteLineStub or WorkOrderSettingsStub or WorkOrderShopSupplyStub or WorkOrderTaskStub or WorkOrderTemplateInstructionStub or WorkOrderTemplateMaterialStub or WorkOrderTemplatePartStub or WorkOrderTemplatePhaseStub or WorkOrderTemplateTaskStub } | optional |

### AccountingTransactionStub

A reference to an accounting transaction: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `accounting_transaction` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### AlternateStub

A reference to an alternate: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `alternate` |  |
| `uuid` | string uuid |  |
| `part` | PartStub |  |
| `alternate_part` | PartStub |  |

### AutoquoteSettingsStub

A reference to an autoquote settings: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `autoquote_settings` |  |
| `uuid` | string uuid |  |
| `organization` | CodedStub |  |

### AvsightIntegrationStub

A reference to an AvSight integration: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `avsight_integration` |  |
| `uuid` | string uuid |  |
| `version` | string | The version of AvSight installed in the org, as Salesforce lists it under Installed Packages |

### AvsightMigrationStub

A reference to an AvSight migration: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `avsight_migration` |  |
| `uuid` | string uuid |  |
| `applying_since` | string date-time or null | When someone first applied the migration; null until then |
| `finished_at` | string date-time or null | When the initial load was finished, by someone or on its day; AvSight stays the system of record, and each pull is still checked and applied until CorePilot is made the system of record in AvSight's place; null while it loads |

### BillingAddressStub

A reference to a billing address: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `billing_address` |  |
| `uuid` | string uuid |  |
| `label` | string |  |
| `street` | string |  |

### BinStub

A reference to a bin: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `bin` |  |
| `uuid` | string uuid |  |
| `name` | string |  |
| `facility` | FacilityStub |  |

### CarrierAccountStub

A reference to a carrier account: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `carrier_account` |  |
| `uuid` | string uuid |  |
| `carrier` | Stub |  |
| `account_number` | string |  |
| `nickname` | string or null | What we call the account; null for one called by its carrier and number |

### CertificateStub

A reference to a certificate: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `certificate` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### CompanyAddressStub

A reference to a company address: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `company_address` |  |
| `uuid` | string uuid |  |
| `label` | string or null |  |
| `street` | string |  |

### ConsignorStatementStub

A reference to a consignor statement: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `consignor_statement` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### ConversationStub

A reference to a conversation: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `conversation` |  |
| `uuid` | string uuid |  |
| `subject` | string or null | The subject it started with; null for one that had none |

### CorepilotLegacyMigrationStub

A reference to a CorePilot legacy migration: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `corepilot_legacy_migration` |  |
| `uuid` | string uuid |  |
| `system_of_record_switched_at` | string date-time or null | When CorePilot took CorePilot legacy's place as the system of record; null while CorePilot legacy keeps the records |

### CustomerExchangeStub

A reference to a customer exchange: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `customer_exchange` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### CustomerLeaseStub

A reference to a customer lease: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `customer_lease` |  |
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

### CustomerQuoteLineStub

A reference to a customer quote line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `customer_quote_line` |  |
| `uuid` | string uuid |  |
| `position` | integer |  |
| `customer_quote` | CustomerQuoteStub |  |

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

### CustomerReturnLineStub

A reference to a customer return line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `customer_return_line` |  |
| `uuid` | string uuid |  |
| `position` | integer |  |
| `customer_return` | CustomerReturnStub |  |

### CustomerRfqLineStub

A reference to a customer RFQ line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `customer_rfq_line` |  |
| `uuid` | string uuid |  |
| `position` | integer |  |
| `customer_quote` | CustomerQuoteStub |  |

### CustomerTaxExemptionStub

A reference to a customer tax exemption: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `customer_tax_exemption` |  |
| `uuid` | string uuid |  |
| `customer` | Stub or null |  |
| `jurisdiction` | string |  |

### DocumentStub

A reference to a document: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `document` |  |
| `uuid` | string uuid |  |
| `form` | one of `customer_quote`, `customer_quote_with_work_order_tasks`, `customer_order_acknowledgement`, `proforma_invoice`, `invoice`, `credit_memo`, `pick_list`, `packing_list`, `shipping_packet`, `commercial_invoice`, `purchase_order`, `repair_order`, `consignor_statement`, `investor_statement`, `rejection_report`, `vendor_rfq`, `receiving_inspection_report`, `inventory_label`, `teardown_report`, `outbound_qc_record`, `conformance`, `material_certification`, `true_copy`, `split_statement`, `faa_8130_3`, `easa_form_1`, `uk_caa_form_1`, `work_order_label`, `unused_bom_parts`, `work_order_quote`, `work_order_pick_list`, `teardown_manifest`, `return_material_authorization`, `return_to_vendor`, `customer_core_return`, `vendor_core_return`, `customer_lease_agreement`, `vendor_lease_agreement`, `bin_label`, `move_list` | The form printed, the value `POST /documents` takes |
| `reference` | string or null |  |

### DocumentTemplateStub

A reference to a document template: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `document_template` |  |
| `uuid` | string uuid |  |
| `label` | string | The form's name as its document is titled, such as `Packing List` |

### DocumentTemplateVersionStub

A reference to a document template version: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `document_template_version` |  |
| `uuid` | string uuid |  |
| `form` | string | The form it is a version of, the value `POST /documents` takes |
| `number` | integer |  |

### EmailLayoutBlockStub

A reference to an email layout block: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `email_layout_block` |  |
| `uuid` | string uuid |  |
| `kind` | one of `logo`, `text`, `divider`, `summary`, `signature`, `footer` | `logo`: The organization's logo, with the alt text a reader sees while images are off; `text`: Words the layout adds to every email, in `body`; `divider`: A thin line in the layout's accent color; `summary`: The number, total and key date of the record the email is about; nothing on an email about no record; `signature`: The organization's signature in `body`, its sender chips filled from whoever sends; a person's own signature replaces it for their emails, and the banner a send matches goes directly under it. A layout holds one, after the message; `footer`: Small print in `body`, in muted type |
| `placement` | one of `before`, `after` | `before`: Above the message; `after`: Below the message |
| `position` | integer | Its place among the blocks on the same side of the message, counting from 1 |

### EmailLayoutStub

A reference to an email layout: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `email_layout` |  |
| `uuid` | string uuid |  |
| `organization` | CodedStub |  |

### EmailSenderRuleStub

A reference to an email sender rule: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `email_sender_rule` |  |
| `uuid` | string uuid |  |
| `sender` | string | The address (dana@example.com) or the domain (example.com) the rule covers, lowercase; it never changes once made |

### EmailSendingSettingsStub

A reference to an email sending settings: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `email_sending_settings` |  |
| `uuid` | string uuid |  |
| `organization` | CodedStub |  |

### EmailSuppressionStub

A reference to an email suppression: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `email_suppression` |  |
| `uuid` | string uuid |  |
| `email_address` | string | The address, lowercase |

### EmployeeStub

A reference to an employee: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `employee` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |
| `name` | string |  |

### EmployeeSkillStub

A reference to an employee skill: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `employee_skill` |  |
| `uuid` | string uuid |  |
| `employee` | EmployeeStub |  |
| `skill` | Stub |  |

### EventStub

A reference to an event: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `event` |  |
| `uuid` | string uuid |  |
| `action` | one of `access_request_declined`, `access_requested`, `access_token_minted`, `access_token_revoked`, `activated`, `activity_logged`, `added_from_message`, `added_to_quick_views`, `added_to_receipt`, `added_to_repair_order`, `added_to_suppression_list`, `answered`, `answered_no_quote`, `application_authorized`, `application_revoked`, `applied`, `approved`, `arrived`, `asked`, `asked_for`, `assigned`, `assignments_forgotten`, `autoquoted`, `bought_outright`, `budget_unchecked`, `built`, `calendar_feed_issued`, `calendar_feed_reset`, `calibrated`, `cancelled`, `capabilities_changed`, `carried_over`, `certificate_deleted`, `certificate_drafted`, `certificate_revised`, `certificate_signed`, `certificate_signed_by_hand`, `certificate_voided`, `change_acknowledged`, `charge_added`, `charge_billed`, `charge_removed`, `charge_updated`, `checked`, `checklists_changed`, `chosen_to_open_first`, `closed`, `combined`, `combined_into`, `comparison_stated`, `company_linked`, `company_unlinked`, `completed`, `condition_mapped`, `confirmed`, `connected`, `contacts_changed`, `conversion_reverted`, `converted`, `converted_to_cost_pool`, `copied`, `copied_from`, `core_added_to_repair_order`, `core_allocated`, `core_billed`, `core_bought`, `core_due_revised`, `core_owed`, `core_purchase_removed`, `core_received`, `core_repair_billed`, `core_returned_to_inventory`, `core_scrapped`, `core_shipped`, `core_unshipped`, `corrected`, `correction_generated`, `cost_pool_revised`, `cost_recovered`, `cost_transferred_in`, `cost_transferred_out`, `cost_unpriced`, `cost_variance`, `created`, `credentials_changed`, `credit_generated`, `credit_memo_generated`, `credit_memo_sent`, `credited`, `currency_changed`, `custody_allocated`, `custody_returned`, `customer_replied`, `customer_unit_received`, `customer_unit_returned`, `customer_unit_scrapped`, `deactivated`, `declined`, `declined_quote_sending_started`, `declined_quote_sending_stopped`, `defaults_changed`, `deleted`, `did_not_arrive`, `direct_rfq_answers_changed`, `disconnected`, `discarded`, `downloaded`, `draft_discarded`, `drafted`, `drafted_from_message`, `due_back_revised`, `duplicated`, `duplicated_from`, `email_bounced`, `email_reported_as_spam`, `email_resumed`, `email_stopped`, `email_template_chosen`, `email_template_cleared`, `emailed`, `exchange_activity_recorded`, `exchange_cancelled`, `exchange_opened`, `expense_added`, `expense_removed`, `expense_revised`, `expired`, `external_key_linked`, `external_key_unlinked`, `failed`, `fields_drafted`, `file_attached`, `file_copying_started`, `file_copying_stopped`, `file_removed`, `files_shared`, `finding_added`, `finding_removed`, `finding_updated`, `finish_asked`, `finish_refused`, `finish_scheduled`, `finished`, `following_revised`, `fx_rate_stamped`, `gate_reached`, `generated`, `given`, `held`, `held_for_review`, `hidden_marketplaces_changed`, `hold_lifted`, `hold_placed`, `humidity_over_limit`, `ignored`, `initial_load_reopened`, `inspection_completed`, `inspection_discarded`, `inspection_item_answered`, `inspection_item_waived`, `inspection_removed`, `inspection_reopened`, `inspection_started`, `instruction_added`, `instruction_assigned`, `instruction_cancelled`, `instruction_carried_forward`, `instruction_completed`, `instruction_inspected`, `instruction_removed`, `instruction_reopened`, `instruction_updated`, `instructions_imported`, `inventory_line_minted`, `invited`, `invoice_generated`, `invoice_sent`, `issue_allocated`, `issue_quarantined`, `issue_removed`, `issue_seeded`, `issue_split_planned`, `kept_as_draft`, `kept_from_autoquote`, `labor_clocked_in`, `labor_charged`, `labor_clocked_out`, `labor_corrected`, `labor_keyed`, `labor_removed`, `layout_fell_back`, `lease_opened`, `lease_unit_held`, `line_added`, `line_allocated`, `line_cancelled`, `line_closed`, `line_deallocated`, `line_estimate_approved`, `line_estimate_recorded`, `line_final_cost_recorded`, `line_matched`, `line_moved`, `line_picked`, `line_promise_revised`, `line_rejected`, `line_removed`, `line_repointed`, `line_returned_to_inventory`, `line_scrapped`, `line_shipped`, `line_split`, `line_unpicked`, `line_unshipped`, `line_unverified`, `line_updated`, `line_verified`, `lines_aligned_to_requests`, `lines_added`, `lines_imported`, `lines_moved_in`, `lines_reordered`, `load_failed`, `loaded`, `logged`, `lost`, `lost_reason_changed`, `mapping_saved`, `maintenance_release_deleted`, `maintenance_release_revised`, `maintenance_release_signed`, `maintenance_release_signed_by_hand`, `maintenance_release_voided`, `maintenance_releases_drafted`, `material_added`, `material_added_to_repair_order`, `material_flagged_unused`, `material_issued`, `material_moved`, `material_ordered`, `material_reallocated`, `material_rejected`, `material_removed`, `material_returned`, `material_turn_in_cancelled`, `material_turned_in`, `material_updated`, `material_visually_checked`, `materials_imported`, `materials_left_unallocated`, `measurement_unit_mapped`, `members_changed`, `moved`, `noted_from_message`, `occurrence_cancelled`, `occurrence_revised`, `onboarding_dismissed`, `onboarding_undismissed`, `opened`, `ordered`, `orders_left_waiting`, `outright_purchase_removed`, `package_added`, `package_arrived`, `part_numbers_resolved`, `part_removed`, `participant_added`, `parts_added`, `parts_issued`, `parts_returned_to_inventory`, `parts_shipped`, `parts_unshipped`, `payment_applied`, `payment_recorded`, `payment_unapplied`, `payment_voided`, `period_billed`, `period_charged`, `posted`, `posting_recorded`, `pre_approval_skipped`, `priced`, `print_expired`, `print_failed`, `print_requested`, `printed`, `promise_revised`, `protection_held`, `protection_released`, `published`, `publications_applied`, `publications_changed`, `pulls_paused`, `pulls_resumed`, `purchased_without_coverage`, `push_back_scheduled`, `quickbooks_linked`, `quickbooks_relinked`, `quickbooks_unlinked`, `quote_answered`, `quote_line_added`, `quote_line_moved`, `quote_line_removed`, `quote_line_updated`, `quote_lines_aligned_to_requests`, `quote_sent`, `quoted_unit_unavailable`, `quoted_vendor_inventory_unavailable`, `quoting_reading_started`, `quoting_reading_stopped`, `rate_revised`, `read`, `receipt_created`, `receipt_received`, `received`, `reconciled`, `reconciliation_reset`, `recorded`, `records_skipped`, `records_unskipped`, `refund_clamped`, `reissued`, `removed_from_quick_views`, `removed_from_suppression_list`, `render_failed`, `rendered`, `renamed`, `release_cancelled`, `release_generated`, `release_shipped`, `release_split`, `release_unshipped`, `releases_combined`, `reopened`, `repair_service_mapped`, `replacement_ordered`, `reply_handled`, `reposted`, `reprint_requested`, `reprinted`, `reprocessed`, `request_line_added`, `request_line_moved`, `request_line_removed`, `request_line_updated`, `request_lines_imported`, `requested_for`, `requirement_added`, `requirement_removed`, `requirement_waived`, `requirements_changed`, `resent`, `restated_from_message`, `restored`, `resumed`, `return_opened`, `returned_to_inventory`, `returned_to_queue`, `returned_to_vendor`, `revised`, `revision_adopted`, `role_mapped`, `roles_changed`, `rows_skipped`, `rows_unskipped`, `scrapped`, `sender_allowed`, `sender_blocked`, `sending_domain_failing`, `sending_domain_recovered`, `sent`, `sent_to_avsight`, `sent_to_purchasing`, `sent_to_sourcing`, `share_extended`, `share_fresh_link_sent`, `share_link_asks_for_code`, `share_link_extended`, `share_link_reissued`, `share_open_to_anyone_with_link`, `share_recipient_extended`, `share_recipient_revoked`, `share_recipients_added`, `share_revised`, `share_revoked`, `shared_document_replaced`, `shared_file_downloaded`, `shared_file_removed`, `shared_files_added`, `shared_files_downloaded`, `shared_files_opened`, `shipment_cancelled`, `shipped`, `shop_supply_added`, `shop_supply_removed`, `shop_supply_updated`, `signed_out`, `signer_skill_changed`, `skip_reason_changed`, `skipped`, `skipped_away`, `sold_outright`, `sourcing_request_carried_over`, `split`, `split_from`, `phases_changed`, `statement_sent`, `status_changed`, `stopped_opening_first`, `superseded`, `supply_claimed`, `supply_landed`, `supply_reassigned`, `supply_released`, `support_access_turned_off`, `support_access_turned_on`, `system_of_record_switched`, `task_added`, `task_assigned`, `task_cancelled`, `task_removed`, `task_checklists_changed`, `task_skills_changed`, `task_inspected`, `task_status_changed`, `task_updated`, `tasks_imported`, `tasks_made_ready`, `tasks_reconciled`, `tasks_repriced`, `tax_applied`, `tax_suppressed`, `teardown_completed`, `teardown_undone`, `template_applied`, `template_instructions_copied`, `template_materials_copied`, `tier_changed`, `transferred`, `trashed`, `trigger_skipped`, `unit_added_to_repair_order`, `unit_returned`, `unit_shipped_back`, `unit_unshipped`, `unrecovered_cost_billed`, `updated`, `value_adjusted`, `value_matches_changed`, `verified`, `version_added`, `voucher_generated`, `vouchered`, `warehouse_defaults_applied`, `warehouse_defaults_dismissed`, `withdrawn`, `won`, `work_completed`, `work_started`, `written_off` |  |
| `subject_label` | string or null | What the subject was called when this happened, kept once it is renamed or deleted |

### ExportStub

A reference to an export: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `export` |  |
| `uuid` | string uuid |  |
| `label` | string |  |

### ExternalRecordStub

A reference to an external record: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `external_record` |  |
| `uuid` | string uuid |  |
| `key` | string | The system's own id for it (a Salesforce Id) |
| `label` | string | What it reads as: what it comes from, its stream and its title (AvSight's Product CFM56-BLADE), the key where it has no title |

### FacilityStub

A reference to a facility: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `facility` |  |
| `uuid` | string uuid |  |
| `label` | string |  |
| `street` | string or null |  |

### FxRateStub

A reference to an FX rate: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `fx_rate` |  |
| `uuid` | string uuid |  |
| `currency_code` | string |  |
| `as_of` | string date | The day the rate holds from, until the currency's next rate |

### ImportStub

A reference to an import: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `import` |  |
| `uuid` | string uuid |  |
| `label` | string | What was imported, such as `Parts` or `Companies` |
| `filename` | string |  |

### InspectionChecklistItemStub

A reference to an inspection checklist item: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `inspection_checklist_item` |  |
| `uuid` | string uuid |  |
| `inspection_checklist` | Stub |  |
| `prompt` | string | What the inspector is asked |

### InspectionStub

A reference to an inspection: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `inspection` |  |
| `uuid` | string uuid |  |
| `checklist_name` | string | The checklist's name when the inspection started |
| `inventory_line` | InventoryLineStub or null |  |

### InventoryEntryStub

A reference to an inventory entry: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `inventory_entry` |  |
| `uuid` | string uuid |  |
| `activity` | one of `purchase_receipt`, `repair_receipt`, `core_receipt`, `opening_balance`, `unsourced_receipt`, `vendor_lease_receipt`, `sale_return`, `lease_return`, `lease_outright`, `sale`, `lease_shipment`, `repair_dispatch`, `repair_dispatch_costed_at_sale`, `parts_issue`, `work_order_issue`, `vendor_return`, `core_shipment`, `vendor_lease_return`, `vendor_lease_buyout`, `vendor_lease_purchase`, `scrap`, `stock_count`, `turn_in_cancellation`, `opening_balance_restatement`, `revaluation`, `sale_cost_adjustment`, `bill_variance`, `vendor_credit`, `core_purchase`, `core_capitalization`, `exchange_cancellation`, `conversion`, `conversion_absorbed`, `pool_transfer_out`, `pool_transfer_in`, `cost_assignment`, `code_transfer_out`, `code_transfer_in`, `code_transfer_absorbed`, `repair_cost_left`, `repair_cost_left_absorbed`, `split_out`, `split_in`, `pool_purchase`, `pool_bill_variance`, `pool_opening_balance`, `pool_opening_balance_restatement`, `pool_opening_capitalization`, `pool_capitalization`, `pool_write_off`, `consignor_recovery`, `pool_chargeout`, `lease_pool_chargeout`, `pool_chargeout_return`, `pool_chargeout_repricing`, `share_accrual`, `share_accrual_return`, `share_accrual_repricing`, `lease_share_accrual`, `share_adjustment`, `share_settlement` | Why the entry moved inventory or cost, finer than its kind (`pool_purchase` is an acquisition) |
| `inventory_line` | InventoryLineStub or null |  |
| `source` | Stub or CodedStub or AvsightMigrationStub or CorepilotLegacyMigrationStub or CustomerExchangeStub or CustomerLeaseStub or CustomerReturnStub or ImportStub or InvoiceStub or ManifestStub or MigrationStub or ReceiptStub or ReleaseStub or SalesOrderStub or ConsignorStatementStub or InventoryLineStub or InventoryTransferStub or InvestorStatementStub or PurchaseOrderStub or RejectionStub or RepairOrderStub or VendorLeaseStub or VoucherStub or PurchaseOrderLineStub or RepairOrderLineStub or WorkOrderStub or null | A stub; a coded stub where the record is quoted by its code; an AvSight migration's own stub where it is one; a CorePilot legacy migration's own stub where it is one; a customer exchange's own stub where it is one; a customer lease's own stub where it is one; a customer return's own stub where it is one; an import's own stub where it is one; an invoice's own stub where it is one; a manifest's own stub where it is one; a migration's own stub where it is one; a receipt's own stub where it is one; a release's own stub where it is one; a sales order's own stub where it is one; a consignor statement's own stub where it is one; an inventory line's own stub where it is one; an inventory transfer's own stub where it is one; an investor statement's own stub where it is one; a purchase order's own stub where it is one; a rejection's own stub where it is one; a repair order's own stub where it is one; a vendor lease's own stub where it is one; a voucher's own stub where it is one; a purchase order line's own stub where it is one; a repair order line's own stub where it is one; a work order's own stub where it is one |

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

### InventoryParticipationStub

A reference to an inventory participation: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `inventory_participation` |  |
| `uuid` | string uuid |  |
| `inventory_code` | CodedStub |  |
| `company` | Stub |  |

### InventoryTransferStub

A reference to an inventory transfer: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `inventory_transfer` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### InventoryTransferLineStub

A reference to an inventory transfer line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `inventory_transfer_line` |  |
| `uuid` | string uuid |  |
| `position` | integer |  |
| `inventory_transfer` | InventoryTransferStub |  |

### InvestorStatementStub

A reference to an investor statement: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `investor_statement` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### InvoiceStub

A reference to an invoice: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `invoice` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### InvoiceLineStub

A reference to an invoice line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `invoice_line` |  |
| `uuid` | string uuid |  |
| `invoice` | InvoiceStub |  |
| `part` | PartStub or null |  |

### LaborEntryStub

A reference to a labor entry: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `labor_entry` |  |
| `uuid` | string uuid |  |
| `work_order_task` | WorkOrderTaskStub |  |
| `employee` | EmployeeStub |  |
| `started_at` | string date-time |  |

### MaintenanceReleaseStub

A reference to a maintenance release: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `maintenance_release` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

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

### MarketplaceIntegrationStub

A reference to a marketplace integration: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `marketplace_integration` |  |
| `uuid` | string uuid |  |
| `marketplace` | CodedStub |  |
| `organization` | CodedStub |  |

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

### PartNumberAliasStub

A reference to a part number alias: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `part_number_alias` |  |
| `uuid` | string uuid |  |
| `part` | PartStub |  |
| `part_number` | string | The other number, as written |

### PartRepairServiceStub

A reference to a part repair service: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `part_repair_service` |  |
| `uuid` | string uuid |  |
| `part` | PartStub |  |
| `repair_service` | Stub |  |

### PublicationRevisionStub

A reference to a publication revision: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `publication_revision` |  |
| `uuid` | string uuid |  |
| `publication` | Stub |  |
| `revision` | string |  |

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

### QuickbooksIntegrationStub

A reference to a QuickBooks integration: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `quickbooks_integration` |  |
| `uuid` | string uuid |  |
| `company_name` | string or null |  |

### ReceiptStub

A reference to a receipt: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `receipt` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### ReceiptLineStub

A reference to a receipt line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `receipt_line` |  |
| `uuid` | string uuid |  |
| `receipt` | ReceiptStub |  |
| `part` | PartStub |  |

### RejectionStub

A reference to a rejection: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `rejection` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### ReleaseStub

A reference to a release: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `release` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### ReleaseLineStub

A reference to a release line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `release_line` |  |
| `uuid` | string uuid |  |
| `release` | ReleaseStub |  |
| `part` | PartStub or null |  |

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

### RepairStationApprovalStub

A reference to a repair station approval: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `repair_station_approval` |  |
| `uuid` | string uuid |  |
| `authority` | one of `faa`, `easa`, `uk_caa` | The aviation authority that issued the approval. An organization with several repair stations can hold several from one authority |
| `certificate_number` | string | The repair station's own certificate or approval number from the authority, never a person's |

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

### SalesforceIntegrationStub

A reference to a Salesforce integration: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `salesforce_integration` |  |
| `uuid` | string uuid |  |
| `org_name` | string or null |  |

### SendingAddressStub

A reference to a sending address: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `sending_address` |  |
| `uuid` | string uuid |  |
| `email_address` | string | The address mail leaves as; it never changes once added |

### ShareStub

A reference to a share: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `share` |  |
| `uuid` | string uuid |  |
| `title` | string |  |

### ShipViaStub

A reference to a ship via: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `ship_via` |  |
| `uuid` | string uuid |  |
| `carrier` | Stub or null |  |
| `name` | string or null | The service, such as Priority Overnight; null on one that is its carrier alone, such as a freight forwarder with no services |

### SourcingRequestStub

A reference to a sourcing request: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `sourcing_request` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### VendorCapabilityStub

A reference to a vendor capability: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `vendor_capability` |  |
| `uuid` | string uuid |  |
| `vendor` | Stub or null |  |
| `part` | PartStub |  |
| `repair_service` | Stub or null |  |

### VendorCertificateStub

A reference to a vendor certificate: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `vendor_certificate` |  |
| `uuid` | string uuid |  |
| `vendor` | Stub or null |  |
| `certificate_standard` | Stub |  |
| `certificate_number` | string or null |  |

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

### VendorLeaseStub

A reference to a vendor lease: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `vendor_lease` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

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

### VendorQuoteLineStub

A reference to a vendor quote line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `vendor_quote_line` |  |
| `uuid` | string uuid |  |
| `position` | integer |  |
| `vendor_rfq` | VendorRfqStub |  |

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

### VendorReturnLineStub

A reference to a vendor return line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `vendor_return_line` |  |
| `uuid` | string uuid |  |
| `vendor_return` | VendorReturnStub |  |
| `part` | PartStub or null |  |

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

### WebhookEndpointStub

A reference to a webhook endpoint: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `webhook_endpoint` |  |
| `uuid` | string uuid |  |
| `url` | string |  |
| `description` | string or null |  |

### WorkInstructionStub

A reference to a work instruction: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_instruction` |  |
| `uuid` | string uuid |  |
| `position` | integer |  |
| `work_order_task` | WorkOrderTaskStub |  |

### WorkOrderChargeStub

A reference to a work order charge: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order_charge` |  |
| `uuid` | string uuid |  |
| `sequence` | integer | Where it sits among its task's charges, numbered from 1 |
| `work_order_task` | WorkOrderTaskStub |  |

### WorkOrderStub

A reference to a work order: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### WorkOrderFindingStub

A reference to a work order finding: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order_finding` |  |
| `uuid` | string uuid |  |
| `position` | integer |  |
| `work_order` | WorkOrderStub |  |

### WorkOrderMaterialStub

A reference to a work order material: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order_material` |  |
| `uuid` | string uuid |  |
| `sequence` | integer | Where it sits among its task's materials, numbered from 1 |
| `work_order_task` | WorkOrderTaskStub |  |

### WorkOrderQuoteStub

A reference to a work order quote: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order_quote` |  |
| `uuid` | string uuid |  |
| `identifier` | string |  |

### WorkOrderQuoteLineStub

A reference to a work order quote line: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order_quote_line` |  |
| `uuid` | string uuid |  |
| `position` | integer | Where it sits on the quote, numbered from 1: each task's line, then the lines under it |
| `work_order_quote` | WorkOrderQuoteStub |  |

### WorkOrderSettingsStub

A reference to a work order settings: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order_settings` |  |
| `uuid` | string uuid |  |
| `organization` | CodedStub |  |

### WorkOrderShopSupplyStub

A reference to a work order shop supply: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order_shop_supply` |  |
| `uuid` | string uuid |  |
| `sequence` | integer | Where it sits among its task's shop supplies, numbered from 1 |
| `work_order_task` | WorkOrderTaskStub |  |

### WorkOrderTaskStub

A reference to a work order task: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order_task` |  |
| `uuid` | string uuid |  |
| `sequence` | integer |  |
| `work_order` | WorkOrderStub |  |

### WorkOrderTemplateInstructionStub

A reference to a work order template instruction: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order_template_instruction` |  |
| `uuid` | string uuid |  |
| `position` | integer |  |
| `work_order_template_task` | WorkOrderTemplateTaskStub |  |

### WorkOrderTemplateMaterialStub

A reference to a work order template material: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order_template_material` |  |
| `uuid` | string uuid |  |
| `sequence` | integer | Where it sits among its task's materials, numbered from 1 |
| `work_order_template_task` | WorkOrderTemplateTaskStub |  |

### WorkOrderTemplatePartStub

A reference to a work order template part: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order_template_part` |  |
| `uuid` | string uuid |  |
| `part` | PartStub |  |
| `work_order_template` | Stub |  |

### WorkOrderTemplatePhaseStub

A reference to a work order template phase: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order_template_phase` |  |
| `uuid` | string uuid |  |
| `sequence` | integer | Where it applies among the template's phases, lowest first; one phase to a sequence |
| `work_order_template` | Stub |  |

### WorkOrderTemplateTaskStub

A reference to a work order template task: enough to show it and to fetch it

| Field | Type | Notes |
|---|---|---|
| `object` | `work_order_template_task` |  |
| `uuid` | string uuid |  |
| `sequence` | integer |  |
| `work_order_template` | Stub |  |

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
