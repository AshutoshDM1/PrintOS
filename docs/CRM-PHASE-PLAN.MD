# Print OS CRM: four-phase implementation plan

## Purpose and scope

This plan covers the staff CRM and production console in `apps/print-os-admin`, plus its admin-only procedures in `apps/print-os-server` and shared contracts in `packages/api-contract`. The storefront and customer journey remain in `apps/print-os`.

The CRM is a staff view over the **same customer, catalog, draft, proof, and order records** that the storefront uses. Do not create duplicate customer/order tables or trust the admin UI to enforce permissions. Use existing `adminBase` server authorization and typed oRPC contracts. A normal customer must never receive staff-only access.

Build one phase at a time. After each phase, check its review gate before moving on. This plan includes work already present in the repository; keep the existing working features and extend them instead of rebuilding them.

## Current CRM baseline

The repository already contains:

- Admin sign-in, protected dashboard routes, customer list/detail views, and staff customer notes.
- Staff-only server procedures for customer list/detail/notes, draft list, private artwork signed URLs, proof status publishing, order list, order status update, and test-payment confirmation.
- Admin screens for draft/prepress review and orders.

Important current limits to plan around:

- The order list currently returns the full list; a searchable/filterable production queue is still needed.
- Proof publishing records a ready state and note, but the admin action does not attach a proof file.
- The seeded catalog is readable by the storefront; admin catalog/product/option/template management is not present.
- Production-ready PDF/PNG and variable-data CSV generation/download are not present.
- The overview chart values are sample/static data, not Print OS order analytics.
- Staff-only role checks exist server-side; preserve them for every new admin procedure.

## Phase 1 — Customer 360 and searchable production queue

**Staff outcome:** Staff can find a customer or job quickly, understand its current state, and see related customer/order/draft information from shared records.

### Session tasks

1. Inspect the existing customer, order, draft, proof, and auth contracts before changing any schema. Return a file/API map first.
2. Extend the admin order query to support server-side search and filters for status, customer, date range, and product/category, with pagination and stable sorting.
3. Add customer-order summaries to the customer detail view using joins/queries over the existing order tables. Keep contact/address and notes separate from immutable order snapshots.
4. Link from a customer record to their orders and drafts, and from a draft/order to the customer record.
5. Show clear workflow state and readiness indicators: awaiting artwork/proof, proof ready, customer changes requested, approved, awaiting payment, paid, in production, completed, or cancelled.
6. Keep all new customer/order queries admin-only and validate filters through `packages/api-contract`.

### Review gate

- Staff can filter/search/paginate without loading every order into the browser.
- Customer detail shows only that customer's related records; order details retain their historical address/configuration snapshots.
- Filters combine correctly and empty/error/loading states are useful.
- A customer token cannot call admin procedures; server authorization rejects non-admin roles.
- Existing customer list/detail/notes and storefront order ownership continue to use the same underlying records.

**Stop here if:** the admin is showing seeded/placeholder customer data as live order data, or a user can read another customer's information.

## Phase 2 — Catalog, pricing, and template management

**Staff outcome:** Authorized staff can maintain what the storefront offers without editing seed code, while quotes remain consistent with server pricing.

### Session tasks

1. Add admin-only procedures and screens to create/update categories and products, set active/coming-soon/archived status, and manage product option groups/values.
2. Add pricing-rule management for base prices, quantity breaks, discounts, currency, and applicable tax settings. Keep the quote engine as the single authoritative pricing source.
3. Add template management for product families and editor constraints, including print-area bounds and per-placeholder fitting rules where the product needs them.
4. Add validation and a preview/review step before publishing catalog changes. Save an audit record of who changed product/pricing/template settings and when.
5. Mark demo products/prices as sample data; do not activate Trophies or Laser-cut Work until the business has confirmed production options and rates.
6. Revalidate cached storefront catalog and pricing data after staff publishes changes.

### Review gate

- Changes made in CRM appear in the public catalog through the shared catalog data and contracts.
- The CRM cannot save an invalid option combination or pricing rule that produces an unusable quote.
- New quotes use the active pricing version; existing drafts/orders retain their immutable quote snapshots.
- Coming-soon divisions remain unavailable to quoting until deliberately activated.
- Audit history identifies the staff actor and changed record without storing secrets.

**Stop here if:** staff edits create a pricing result that differs from the storefront's server quote or silently change an existing order.

## Phase 3 — Prepress proofs and production-file workspace

**Staff outcome:** Staff can attach real proof revisions, and approved work can produce and securely download printer-ready artifacts.

### Session tasks

1. Confirm production specifications per product before implementing output: dimensions, bleed, resolution, color/profile requirements, supported fonts/assets, and output naming. Treat unknown values as explicit blockers/configuration, not guesses.
2. Add an admin proof-file upload/attach procedure using private storage. Associate each file with an immutable proof version; keep the existing status/note-only action from implying a visual proof exists.
3. Show artwork and proof previews/download links in the staff queue through short-lived signed URLs. Keep files private and check admin role and draft/order association on every request.
4. Add a server-side generation service for high-resolution PDF and PNG outputs with configured bleed/resolution and predictable order-based paths.
5. Add CSV variable-data ingestion for products that need it (race numbers/bulk jobs), with schema validation, one output per row, and shrink-to-fit/tracking/min/max font rules for variable placeholders.
6. Store generation job/result metadata. If processing is slow, use the existing background job infrastructure rather than blocking an HTTP request.
7. Unlock production-file downloads only when the exact current proof version has been approved. A newer proof version invalidates approval of the older file set.

### Review gate

- Each proof version has its own private proof artifact, status, actor, timestamp, and approval/change-request history.
- The customer-approved proof version is traceable to the generated production output.
- Files cannot be downloaded before approval, by another customer, or through a guessed storage path.
- Generated PDF/PNG output meets the confirmed production specification; variable-data output has row-level validation and no overflow beyond print areas.
- Generation errors are visible and recoverable; duplicate retries do not produce conflicting order outputs.

**Stop here if:** real production specifications are still unknown, or the system marks a status note as an attached/generated proof.

## Phase 4 — Fulfillment pipeline, reports, archive, and staff operations

**Staff outcome:** Staff can move paid jobs through production, customers receive updates, and reporting reflects persisted Print OS data.

### Session tasks

1. Enforce an allowed order-state transition workflow from quote/order/artwork/proof through production to completed/cancelled. Keep payment state provider-driven; staff cannot mark an unpaid order paid through a generic status selector.
2. Add a searchable completed-job archive with retained configuration, proof version, files, customer, and order snapshots for repeat/event retrieval.
3. Replace sample overview metrics with backend-derived counts and totals for orders, revenue, product-family throughput, status ageing, and completed work. Respect date ranges and currency.
4. Add email notifications for order confirmation/status changes, proof ready/change requested, and completion, with retry/error tracking and no duplicate emails for repeated events.
5. Add authorized staff/user administration only if needed by the assignment: list staff/customer accounts, assign supported roles through a protected operation, and preserve an audit trail. Never expose credentials or client-side role editing.
6. Prepare assignment handoff artifacts: documented database schema, admin/customer test credentials, deployed public URL, and environment setup notes. Use dedicated deployment/database projects required by the PRD, with secrets kept out of source control.

### Review gate

- Invalid state transitions are rejected server-side; payment remains based on verified gateway events.
- Reports reconcile with persisted order/payment rows and clearly indicate date range/currency.
- Notifications are sent only after the corresponding persisted state transition and are safe to retry.
- Completed work can be found again with its approved proof and production file set.
- Role tests confirm customer, staff, and admin boundaries for every procedure.
- The public deployment, test accounts, database schema, and source handoff are documented and verified.

**Stop here if:** sample charts are still presented as live data, payment state can be manually forged, or the production archive loses approval/file history.

## CRM API ownership guide

Use the existing shared typed contracts and oRPC router. Names below are suggested procedure groupings, not a requirement to create a second HTTP framework.

| Procedure group     | Responsibility                                                                               | Access                                                                         |
| ------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `customers.*`       | Search customers, detail/addresses/notes, linked order summaries                             | Admin only; existing customer procedures can be extended                       |
| `adminOrders.*`     | Search/filter orders and drafts, set allowed fulfillment transitions, inspect artwork/proofs | Admin only; extend current group                                               |
| `adminCatalog.*`    | Maintain categories, products, options, pricing rules, templates                             | Admin only; backed by shared catalog/pricing records                           |
| `adminProofs.*`     | Attach/publish versioned proof files and inspect decisions                                   | Admin only for file publishing; customer approval remains a customer procedure |
| `productionFiles.*` | Generate, list, and download approved PDF/PNG/CSV outputs                                    | Admin-only generation/download; customer never sees production files           |
| `adminReports.*`    | Order/revenue/throughput summaries and archive search                                        | Admin only; aggregate persisted Print OS records                               |
| `notifications.*`   | Create/retry delivery of transactional email events                                          | Server-controlled; staff may inspect delivery state                            |

## Suggested implementation session brief

> Work only on Phase [number], task [number] from `docs/CRM-PHASE-PLAN.MD`. Inspect the current Print OS admin modules, server procedures, shared contracts, and repo instructions before editing. Reuse existing customer/order/draft/proof/catalog records; do not duplicate storefront data or build a second API framework. Follow the typed oRPC pattern and enforce role/ownership checks on the server. Implement only the named task, then report changed files, checks performed and results, assumptions, and any review-gate items still failing. Do not start the next phase.
