# Print OS storefront remaining gaps

The storefront already has public browsing and live quotes, account sign-in, private artwork upload, draft orders, proof decisions, checkout validation, order history, and reorder. Keep those flows as the baseline. This document tracks what remains against the Digital Heroes Level 2 PRD and where the storefront needs work from the shared server or CRM.

Status is based on the repository review. The earlier local browser check showed a sticker quote and the Trophies Coming Soon page. The checklist below describes checks to run as the missing features land.

## Recommended order

| Batch | Customer-facing outcome                                                                   | Shared dependency                                                          |
| ----- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 1     | View and approve a real proof, then pay through Razorpay test mode                        | Proof publishing, draft quote refresh, payment provider integration        |
| 2     | Design artwork in the browser, save it, and reuse it                                      | Shared template rules, rendering, private design and proof storage         |
| 3     | Browse and order across all six divisions and submit race-number data                     | Catalog rules, confirmed specifications, server print output and CSV merge |
| 4     | Manage the account, download receipts, receive updates, and complete the reviewer journey | Customer APIs, transactional email, deployment and handoff                 |

Each row can be handed to a coding agent as a separate batch. Within each batch, give the agent one checklist item at a time and use the review checks before starting the next batch. The designer can run in parallel with payment after the proof artifact and template interfaces are agreed.

## Batch 1 — Real proofs and a working checkout

PRD pp. 5–6 and 10.

- [ ] **Show the actual proof.** [ProofReview.tsx](../apps/print-os/src/modules/Orders/ProofReview.tsx) shows version state and text, and the [admin publish contract](../packages/api-contract/src/admin-orders.contract.ts) accepts a note. Connect CRM proof file upload or server generation to a private, versioned artifact. Give the signed-in customer a preview and access to previous versions of their own proof. Require an actual current proof for approval. A revision supersedes the earlier approval.
- [ ] **Let customers recover from an expired quote.** Pricing uses a 15-minute quote and [checkout](../apps/print-os-server/src/modules/orders/order.route.ts) rejects expired quotes. Add a way to re-quote the same approved job when prepress takes longer. Keep the artwork and proof when the print configuration is unchanged. Show changed pricing and ask the customer to accept the new total before payment. Preserve earlier snapshots and require a new proof if the print configuration changes.
- [ ] **Complete Razorpay checkout.** [CheckoutFlow.tsx](../apps/print-os/src/modules/Orders/CheckoutFlow.tsx) creates a pending order and navigates to its detail page. Open the Razorpay checkout modal using the server-created provider order. Handle cancellation, failure, and payment confirmation in the storefront. Update the [webhook handler](../apps/print-os-server/src/modules/orders/payment-webhook.ts) to parse Razorpay events and confirm the expected order, amount, and currency before changing payment state. Repeated deliveries should have one effect.

**Review:** Publish an actual proof, request a revision, approve the new version, and continue from an expired quote without re-uploading the artwork. Complete a provider test payment and see the verified state on the order page. Try cancellation and an unapproved proof. Credentials and live activation belong to production setup. The PRD names Stripe or a PCI-compliant equivalent and does not specify live credentials.

## Batch 2 — Browser designer and saved designs

PRD pp. 4–7 and 10.

- [ ] **Build the template editor.** Start with one sticker template. Let customers add and edit text, choose typeface, size, and color, upload a logo, and move, resize, or rotate elements within configured print areas. Apply template fitting rules, including font limits, shrink-to-fit, and tracking where needed. Keep finished-art upload available.
- [ ] **Connect live preview to the proof.** Use the same template version, dimensions, and artwork inputs for preview and server rendering. Surface out-of-bounds content or fitting failures before submission and revalidate on the server.
- [ ] **Add saved designs.** Persist editable design data and its template revision for the signed-in owner. Add a customer view to open approved proofs and saved designs, resume editing, and start a reorder with the artwork still attached. The existing order-based reorder remains useful.

**Review:** Create and save a design, reopen it after signing back in, try moving an element outside its print area, and compare the saved preview with the published proof. Start a reorder from the saved design.

## Batch 3 — Division coverage and print inputs

PRD pp. 3–6 and 8–9.

- [ ] **Finish the six-division catalog.** Trophies and Laser-cut Work currently use Coming Soon states in [catalog.seed.ts](../apps/print-os-server/src/modules/catalog/seed/catalog.seed.ts). Add quotable products with confirmed options, tolerances, and pricing for each. Check where configurable dimensions and orientation are needed. The sticker configurator currently offers preset sizes, so review which products need bounded custom dimensions.
- [ ] **Add the work gallery.** Show real print examples grouped by division and link them to the catalog. Use approved images and clearly label illustrative material.
- [ ] **Close artwork input gaps.** The upload flow covers PDF, SVG, PNG, JPG, and WebP. The PRD also lists Adobe Illustrator (AI) files. Add a validated AI path or document the supported handoff and ask reviewers whether a print-ready PDF export is acceptable. Verify production file limits before replacing the sample 10 MB cap.
- [ ] **Connect race-number CSV input to production.** Custom CSV numbering is offered as a quote option, but a customer submission and validation flow was not found. Add upload, required-column and row validation, and a preview or useful error report. The shared server should generate one artwork file per row and high-resolution PDF/PNG for supported jobs. Staff download approved outputs through the CRM. Customer proof and order screens may show progress and errors relevant to the customer. See [CRM Phase 3](CRM-PHASE-PLAN.MD#phase-3--prepress-proofs-and-production-file-workspace).
- [ ] **Confirm pricing and tax presentation.** The demo displays INR and 18% GST with sample rates. The PRD describes VAT-inclusive totals. Record the intended market and agreed terminology and show the tax-inclusive amount consistently in the quote, checkout, and receipt. Keep sample values labeled until confirmed.

**Review:** Browse work by division, obtain a quote for one configured product in each division, and submit one race-number job from a sample CSV. Confirm the approved job produces the expected staff-only outputs.

## Batch 4 — Customer dashboard and reviewer handoff

PRD pp. 7 and 9–10.

- [ ] **Finish account settings.** Add a customer account and profile screen with appropriate editable settings. Reuse the existing identity and customer records. Keep past order snapshots intact when a customer updates their details.
- [ ] **Add downloadable receipts or invoices.** Give the signed-in owner a download from order detail using persisted order and payment data. Include order reference, items, tax, amount, currency, and payment date. Use the same source records for accounting-ready data.
- [ ] **Send order and proof emails.** Add order confirmation and updates, proof status, and completion notices from persisted server events. Link recipients to their signed-in order or proof. Keep email delivery separate from the existing contact form and avoid duplicate messages when events retry.
- [ ] **Run the reviewer walkthrough.** Verify the storefront on mobile and desktop, including invalid artwork, expired quote recovery, sign-in return, a rejected or revised proof, payment failure, and reorder. Check access boundaries between two customer accounts. Verify the public deployment, reviewer credentials, and schema documentation. The PRD calls for a new Vercel account and a new Supabase project.

**Review:** A reviewer can sign in, configure, design or upload, approve an actual proof, pay in test mode, download a receipt, and start a reorder from the deployed storefront.

Related plans are [the storefront phase plan](STOREFRONT-PHASE-PLAN.MD) and [the CRM phase plan](CRM-PHASE-PLAN.MD).
