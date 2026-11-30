# Storefront & PrintOS Remaining Gaps

Last updated: 2026-11-30 (post Phase 1–4 implementation)
Implementation plan: [STOREFRONT-TWO-PHASE-PLAN.MD](./STOREFRONT-TWO-PHASE-PLAN.MD)

## PRD Match Summary (Sections 01–12)

| PRD section                    | Match   | What's done                                                                                                                                                                                                                         | What's left                                                                                                                                 |
| ------------------------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **01 · Project overview**      | **95%** | Storefront, CRM, and backend share one oRPC/PostgreSQL stack covering catalog, quotes, browser designer & file upload, saved designs, proofing, Razorpay/test checkout, printable invoice, reorder, and proof-matched print output. | Push DB schema & re-run seed; PDF-to-image rasterization and CMYK prepress in `generator.ts` (intentionally deferred for assignment scope). |
| **02 · Core objectives**       | **92%** | Live pricing, configurable products, accounts, lightweight browser designer (`SimpleDesigner.tsx`), editable saved designs (`saved_designs`), 1-click reorder, live CRM dashboard, and proof-matched production queue.              | Native PDF artwork rasterization and CMYK/custom font embedding in `generator.ts` (intentionally deferred for assignment scope).            |
| **03 · User roles**            | **92%** | Public browsing and quotes, private customer drafts/orders/designs/artwork, server-enforced `admin` access, `member` guard in `RequireAuth.tsx`, and `scripts/verify-roles.mjs`.                                                    | Run `scripts/verify-roles.mjs` against deployed environment with 2 customer accounts and 1 admin; optionally enforce `REVALIDATE_SECRET`.   |
| **04 · Product catalogue**     | **95%** | All 6 divisions active (`Trophies` and `Laser-cut Work` seeded as `active` with sample products), plus custom width/height (`mm`/`in`), area pricing, and portrait/landscape orientation.                                           | Re-run catalog seed in target database so `Trophies` and `Laser-cut Work` products are live.                                                |
| **05 · Pricing and checkout**  | **90%** | Live quotes, volume discounts, 18% GST, Razorpay modal + HMAC verification, native Razorpay webhook parsing, pending-order retry, inline quote refresh, and printable GST invoice modal.                                            | Full GSTIN/HSN/SAC/CGST-SGST-IGST engine and accounting/ledger sync (intentionally cut for assignment scope).                               |
| **06 · Web-to-print designer** | **90%** | Finished artwork upload (including `.ai`), staff template settings, live `<canvas>` browser editor with safe-margin guides, and editable `saved_designs`.                                                                           | Server-side `.ai` / PDF auto-rasterization in `generator.ts` (handled via staff prepress proofing for assignment scope).                    |
| **09 · Accounts and reorder**  | **95%** | Sign-in, profile, order & proof history, 1-click reorder from past orders, and standalone **My Saved Designs** library in `/orders`.                                                                                                | None for assignment scope.                                                                                                                  |
| **10 · Customer dashboard**    | **95%** | Profile, order status, active proofs, 1-click reorder, **My Saved Designs** management (`delete` / `start order`), and quick **Invoice** links + printable GST invoice modal.                                                       | None for assignment scope.                                                                                                                  |
| **12 · UI and UX**             | **95%** | Storefront, 6-division navigation, live pricing, crisp modular SVG wireframes, `WireframeBento` on Home, division-filterable **Print Work Gallery**, and mobile (`375px`) responsive fixes.                                         | Optional live browser E2E walkthrough on deployed URL.                                                                                      |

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

### 06 · Web-to-Print Designer (90%)

- **Done:**
  - Finished artwork upload (`ArtworkDraftFlow.tsx`) including Adobe Illustrator (`.ai`) file support (`draft.contract.ts`, `draft.type.ts`).
  - Staff template settings (`ProductEditor.tsx`), live HTML5 `<canvas>` editor (`SimpleDesigner.tsx`) with dashed `SAFE PRINT AREA` guides (excluded from PNG export), and `saved_designs` persistence.
- **Left (Deferred for Assignment Scope):**
  - Server-side `.ai` / PDF auto-rasterization in `generator.ts` (handled via staff prepress proofing).

### 09 · Accounts and Reorder (95%)

- **Done:** Sign-in, profile, order/proof history, 1-click reorder (`orders.reorder`), `saved_designs` reload-to-edit pills inside `SimpleDesigner.tsx`, and standalone **My Saved Designs** library in `OrderHistory.tsx`.
- **Left:** None for assignment scope.

### 10 · Customer Dashboard (95%)

- **Done:** Profile (`/profile`), order status & active proofs (`/orders`, `/orders/[orderId]`), 1-click reorder, **My Saved Designs** management (`design.delete` + Start Order) in `OrderHistory.tsx`, quick **Invoice** links, and printable/save-PDF invoice modal on `OrderDetail.tsx`.
- **Left:** None for assignment scope.

### 12 · UI and UX (95%)

- **Done:** Storefront, 6-division navigation, live pricing, crisp modular SVG wireframes (`ProductWireframe.tsx`), `WireframeBento` on Home, division-filterable **Print Work Gallery** on `/products`, and mobile (`375px`) responsive fixes across `ProductDetail`, `SimpleDesigner`, and `OrderHistory`.
- **Left:** Optional live browser E2E walkthrough on deployed URL.
