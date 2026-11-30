# Storefront Remaining Gaps — Refined 2-Phase Implementation Plan (Assignment Scope)

> **Scope Note:** This plan is intentionally scoped for an **assignment / demo project**, not a production-grade SaaS launch. It focuses only on the **most essential items** needed to satisfy PRD sections **01–05** end-to-end with minimal effort, while explicitly cutting heavy production-grade infrastructure.

Reference: [STOREFRONT-REMAINING-GAPS.MD](./STOREFRONT-REMAINING-GAPS.MD)

---

## Explicitly Cut (Not Needed for Assignment)

Skip these production-grade items to avoid unnecessary work:

- **Accounting & Tax Engine:** No CGST/SGST/IGST state-code split, no GSTIN/HSN/SAC database fields, no sequential credit notes, and no Tally/Zoho/QuickBooks ledger sync.
- **Advanced Prepress Engine:** No CMYK ICC color profile conversion, no custom font-embedding engine (`supportedFonts`), and no Ghostscript/Poppler PDF-to-image rasterizer in `generator.ts` (stick to PNG/JPG/WebP artwork for print PDF generation).
- **Full Design Studio:** No multi-layer Figma/Canva clone, no vector path editing, no CAD/DXF laser-cut nesting calculator.
- **Full E2E Test Suite:** No Playwright/Vitest suite—use a single lightweight verification script instead.

---

## Phase 1: Core Fixes, Catalogue Activation & Checkout Reliability

**Goal:** Make every existing flow (all 6 divisions, proof-matched print output, payment retry, quote recovery, invoice view, and role verification) work cleanly end-to-end.

### 1.1 Activate Trophies & Laser-cut Work (PRD 04)

- **What to do:**
  - Add 2–3 sample products each for `cat_trophies` and `cat_laser_cut_work` in `apps/print-os-server/src/modules/catalog/seed/catalog.seed.ts`.
  - Change both categories' `status` from `'coming_soon'` to `'active'` and re-run the seed.
- **Outcome:** All **6 divisions** are active and orderable in the storefront and CRM.

### 1.2 Fix Proof-Matched Print Output & Duplicate Route (PRD 01 & 02)

- **What to do:**
  - Update `apps/print-os-server/src/modules/production-files/production.queue.ts` (lines 92–106) to download the approved `proofVersion.storagePath` (from `printos-proofs-private`) instead of the customer's raw `artworkUpload.storagePath`.
  - Remove the duplicate `app.post('/api/webhooks/payment', ...)` registration in `apps/print-os-server/src/index.ts`.
- **Outcome:** Generated production PDFs match the staff-approved proof.

### 1.3 Checkout Retry, Native Webhook & Inline Quote Recovery (PRD 05)

- **What to do:**
  - **Pending order retry:** Add a **"Complete / Retry Payment"** button on `apps/print-os/src/modules/Orders/OrderDetail.tsx` when `order.status` is `awaiting_payment` or `payment_failed`.
  - **Razorpay webhook alignment:** Update `handlePaymentWebhook` in `apps/print-os-server/src/modules/orders/payment-webhook.ts` to also accept Razorpay's native `{ event, payload: { payment: { entity } } }` format (keeping the existing test webhook format working).
  - **Inline expired quote refresh:** In `apps/print-os/src/modules/Orders/ArtworkDraftFlow.tsx`, if `getQuoteById` returns expired/400, show a **"Refresh Quote"** button that calls `POST /api/quotes` with the same product/options instead of redirecting to a hardcoded sticker page.
- **Outcome:** Users never get stuck on expired quotes or failed/abandoned payments.

### 1.4 Simple Printable GST Invoice (PRD 05)

- **What to do:**
  - Add a **"View / Print Invoice"** button & modal on `apps/print-os/src/modules/Orders/OrderDetail.tsx` displaying Order #, Date, Customer Company Name, Items, Subtotal, Discount, GST (18%), and Total, using `window.print()`.
- **Outcome:** Covers basic invoice/tax presentation for the assignment without building a backend invoice/ledger system.

### 1.5 Role Verification Script & `member` Guard (PRD 03)

- **What to do:**
  - Add a small script (e.g. `scripts/verify-roles.mjs`) that logs in with **2 customer accounts + 1 admin account** and verifies:
    1. Public catalog & quotes work without auth.
    2. Customer A cannot read Customer B's drafts, orders, or signed URLs (`403`/`404`).
    3. Customers cannot access `/api/admin/*` (`403`).
    4. Admin can access `/api/admin/*` (`200`).
  - Fix the `member` role UX mismatch in `apps/print-os-admin/src/modules/Auth/components/RequireAuth.tsx` so non-admin `member` accounts see a clear "Pending Admin Approval" screen instead of entering `/dashboard` and hitting `403` errors.
- **Outcome:** PRD 03 is verified and clean for demo/grading.

---

## Phase 2: Lightweight Browser Designer, Saved Designs & Custom Dimensions

**Goal:** Cover the remaining interactive PRD 02 & 04 requirements with minimal, assignment-sized implementations.

### 2.1 Custom Dimensions & Orientation (PRD 04)

- **What to do:**
  - Add optional `customDimensions` (`width`, `height`, `unit: 'mm' | 'in'`) and `orientation` (`'portrait' | 'landscape'`) support to `packages/api-contract/src/quote.contract.ts` and `apps/print-os-server/src/modules/quote/quote.pricing.ts` (simple area-based multiplier when custom dimensions are provided).
  - Add a compact **Custom Size (W × H)** input and **Portrait / Landscape** toggle in `apps/print-os/src/modules/Products/ProductDetail.tsx` for applicable products (e.g., Stickers/Labels, Laser-cut Work).
- **Outcome:** Customers can configure custom dimensions and orientation with live price updates.

### 2.2 Minimal Browser Designer (PRD 01 & 02)

- **What to do:**
  - Build a lightweight single-component canvas editor (using plain HTML5 `<canvas>` or `konva`) inside `apps/print-os/src/modules/Orders/components/SimpleDesigner.tsx` supporting only:
    - Canvas size/orientation matching the selected product
    - Background color picker
    - Add/edit text (font size, color, drag position)
    - Upload/place an image/logo
    - **"Use This Design"** button that exports the canvas as a PNG and passes it directly into the existing `uploadArtwork` -> `createDraft` flow.
- **Outcome:** Satisfies "browser designer" without building a complex design suite, and reuses 100% of the existing draft/proofing pipeline.

### 2.3 Editable Saved Designs (PRD 02)

- **What to do:**
  - Add a minimal `saved_designs` table (`id`, `userId`, `productId`, `name`, `designJson`, `updatedAt`) in `apps/print-os-server/src/db/schema/` with 3 endpoints (`saveDesign`, `listDesigns`, `getDesign`) under `authedBase`.
  - Add **"Save Design"** inside `SimpleDesigner.tsx` and a **"My Saved Designs"** tab/section on `/orders` or `/profile` so a customer can reopen a saved design in the designer, edit it, and re-submit.
- **Outcome:** Completes the "editable saved designs" requirement with minimal backend/UI code.

---

## Summary Checklist

| Phase       | Items                                                                                                                                          | Effort | PRD Sections Covered |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------ | -------------------- |
| **Phase 1** | Activate Trophies & Laser-cut Work, fix proof-matched print output, payment retry & quote refresh, printable invoice, role verification script | Low    | 01, 03, 04, 05       |
| **Phase 2** | Custom W×H & orientation pricing, lightweight canvas designer, minimal `saved_designs` CRUD                                                    | Medium | 01, 02, 04           |
| **Phase 3** | Designer safe-margin guides, `.ai` upload support, Saved Designs library in `/orders`, invoice quick-link                                      | Low    | 06, 09, 10           |
| **Phase 4** | Division-filterable Print Work Gallery, mobile (`375px`) ordering flow check & responsive fixes                                                | Low    | 12                   |

---

## Phase 3: Designer Safe-Margins, `.ai` Support & Saved-Design Management

**Goal:** Close the remaining gaps in PRD sections **06, 09, and 10** with minimal, assignment-sized additions.

### 3.1 Print-Area Safe-Margin Guide in `SimpleDesigner.tsx` (PRD 06)

- **What to do:**
  - Draw a dashed safe-margin boundary inside `SimpleDesigner.tsx` canvas preview (excluded from the exported PNG) and clamp text X/Y sliders within safe bounds so artwork stays inside the printable area.
- **Outcome:** Satisfies "print-area limits" in the customer editor.

### 3.2 Adobe Illustrator (`.ai`) File Support (PRD 06)

- **What to do:**
  - Add `.ai` (`application/postscript`, `application/illustrator`, or `.ai` file extension fallback when browsers report `application/octet-stream`) to `ALLOWED_TYPES` in `ArtworkDraftFlow.tsx`, `packages/api-contract/src/draft.contract.ts`, and `apps/print-os-server/src/modules/draft/draft.route.ts`.
  - Display a clear note that `.ai` files are accepted for staff prepress proofing.
- **Outcome:** Confirms Adobe Illustrator file support end-to-end.

### 3.3 Saved Designs Library & Management in `/orders` (PRD 09 & 10)

- **What to do:**
  - Add `design.delete` endpoint in `packages/api-contract/src/design.contract.ts` and `apps/print-os-server/src/modules/design/design.route.ts` (scoped to `context.user.id`).
  - Add a **"My Saved Designs"** section on `apps/print-os/src/modules/Orders/OrderHistory.tsx` listing each saved design with **Edit / Reopen**, **Delete**, and **Start New Order** actions, plus a quick **Invoice** link on placed orders.
- **Outcome:** Customers can manage, reopen, edit, delete, and reorder from their saved designs directly from their dashboard.

---

## Phase 4: Print Work Gallery & Mobile Ordering Check

**Goal:** Close PRD section **12 (UI and UX)** cleanly.

### 4.1 Division-Filterable Print Work Gallery (PRD 12)

- **What to do:**
  - Add a clean **Print Work Gallery** section (on `/products` or `/gallery`) with filter tabs for all 6 divisions (`Labels & Stickers`, `Race & Event Numbers`, `MTB Boards`, `Stamps`, `Trophies`, `Laser-cut Work`) showcasing sample print specs, material finishes, and `<ProductWireframe />` previews with direct links to configure.
- **Outcome:** Demonstrates real print work across all 6 divisions without needing external photo hosting.

### 4.2 Mobile (`375px`) Ordering Flow Check (PRD 12)

- **What to do:**
  - Verify `ProductDetail`, `ArtworkDraftFlow` (`SimpleDesigner`), `ProofReview`, `CheckoutFlow`, and `OrderDetail` at `375px` mobile width and fix any horizontal overflow, cramped buttons, or dialog clipping.
- **Outcome:** Smooth end-to-end ordering on mobile viewports.
