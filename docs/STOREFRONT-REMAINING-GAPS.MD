# Storefront & PrintOS Remaining Gaps

Last updated: 2026-11-30 (post Phase 1 & Phase 2 implementation)
Implementation plan: [STOREFRONT-TWO-PHASE-PLAN.MD](./STOREFRONT-TWO-PHASE-PLAN.MD)

## PRD Match Summary (Sections 01–05)

| PRD section                   | Match   | What's done                                                                                                                                                                                                                         | What's left                                                                                                                                 |
| ----------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **01 · Project overview**     | **95%** | Storefront, CRM, and backend share one oRPC/PostgreSQL stack covering catalog, quotes, browser designer & file upload, saved designs, proofing, Razorpay/test checkout, printable invoice, reorder, and proof-matched print output. | Push DB schema & re-run seed; PDF-to-image rasterization and CMYK prepress in `generator.ts` (intentionally deferred for assignment scope). |
| **02 · Core objectives**      | **92%** | Live pricing, configurable products, accounts, lightweight browser designer (`SimpleDesigner.tsx`), editable saved designs (`saved_designs`), 1-click reorder, live CRM dashboard, and proof-matched production queue.              | Native PDF artwork rasterization and CMYK/custom font embedding in `generator.ts` (intentionally deferred for assignment scope).            |
| **03 · User roles**           | **92%** | Public browsing and quotes, private customer drafts/orders/designs/artwork, server-enforced `admin` access, `member` guard in `RequireAuth.tsx`, and `scripts/verify-roles.mjs`.                                                    | Run `scripts/verify-roles.mjs` against deployed environment with 2 customer accounts and 1 admin; optionally enforce `REVALIDATE_SECRET`.   |
| **04 · Product catalogue**    | **95%** | All 6 divisions active (`Trophies` and `Laser-cut Work` seeded as `active` with sample products), plus custom width/height (`mm`/`in`), area pricing, and portrait/landscape orientation.                                           | Re-run catalog seed in target database so `Trophies` and `Laser-cut Work` products are live.                                                |
| **05 · Pricing and checkout** | **90%** | Live quotes, volume discounts, 18% GST, Razorpay modal + HMAC verification, native Razorpay webhook parsing, pending-order retry, inline quote refresh, and printable GST invoice modal.                                            | Full GSTIN/HSN/SAC/CGST-SGST-IGST engine and accounting/ledger sync (intentionally cut for assignment scope).                               |

---

## Detailed Status by Section

### 01 · Project Overview (95%)

- **Done:** End-to-end journey from product configuration -> browser design or file upload -> saved designs -> staff proof publish -> customer proof approval -> Razorpay/test checkout -> printable invoice -> proof-matched production PDF generation -> 1-click reorder. Duplicate `/api/webhooks/payment` route in `apps/print-os-server/src/index.ts` removed.
- **Left:** Push Drizzle schema (`saved_designs`) and re-run `catalog.seed.ts` against the target database.

### 02 · Core Objectives (92%)

- **Done:**
  - Lightweight HTML5 `<canvas>` browser designer (`apps/print-os/src/modules/Orders/components/SimpleDesigner.tsx`) integrated into `ArtworkDraftFlow.tsx`.
  - Editable saved designs (`saved_designs` table, `packages/api-contract/src/design.contract.ts`, `apps/print-os-server/src/modules/design/design.route.ts`, `useDesigns.ts`).
  - `apps/print-os-server/src/modules/production-files/production.queue.ts` now downloads the staff-approved `latestProof.storagePath` first so production output matches the approved proof.
- **Left (Deferred for Assignment Scope):**
  - `generator.ts` still returns `null` for `application/pdf` artwork uploads (use PNG/JPG/WebP for image artwork) and uses RGB + `HelveticaBold` instead of CMYK ICC profiles.

### 03 · User Roles (92%)

- **Done:**
  - Public (`base`), Customer (`authedBase` with `userId` ownership checks), and Admin (`adminBase` requiring `app_metadata.role === 'admin'`).
  - `apps/print-os-admin/src/modules/Auth/components/RequireAuth.tsx` now displays a **Pending Admin Approval** screen for non-admin `member` accounts instead of letting them into `/dashboard` to hit `403` errors.
  - Added `scripts/verify-roles.mjs` to test public catalog, 2-customer isolation, customer-vs-admin blocking (`403`), and admin access (`200`).
- **Left:**
  - Execute `node scripts/verify-roles.mjs` against your deployed API URL with 2 customer accounts and 1 admin account.
  - Optional: require `REVALIDATE_SECRET` in `apps/print-os/src/app/api/revalidate/catalog/route.ts`.

### 04 · Product Catalogue (95%)

- **Done:**
  - `cat_trophies` and `cat_laser_cut_work` activated (`status: 'active'`) with 4 new sample products and pricing rules in `catalog.seed.ts` and `quote.pricing.ts`.
  - Custom dimensions (`width`, `height`, `mm`/`in`) with area-based pricing and `portrait`/`landscape` orientation added to `quote.contract.ts`, `quote.pricing.ts`, `quote.route.ts`, and `ProductDetail.tsx`.
- **Left:** Re-run the catalog seed in the target database.

### 05 · Pricing and Checkout (90%)

- **Done:**
  - Razorpay checkout modal, HMAC-SHA256 `verifyPayment`, and native Razorpay webhook payload parsing in `payment-webhook.ts`.
  - **Complete / Retry Payment** button on `OrderDetail.tsx` for `awaiting_payment` / `payment_failed` orders.
  - Inline **Refresh quote & retry** in `ArtworkDraftFlow.tsx` preserving product and options.
  - **View / Print Invoice** modal on `OrderDetail.tsx` using `window.print()`.
- **Left (Cut for Assignment Scope):**
  - Multi-state CGST/SGST/IGST tax split, GSTIN/HSN/SAC database fields, sequential credit notes, and Tally/Zoho/QuickBooks ledger sync.
