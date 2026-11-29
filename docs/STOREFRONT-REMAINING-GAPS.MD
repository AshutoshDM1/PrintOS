# Print OS remaining gaps

This checklist tracks the remaining work against the Digital Heroes Level 2 assignment. The previous source review estimated roughly 75–80% feature coverage for the whole project. This update reflects newer code for customer proof previews and staff operations. A deployed reviewer walkthrough is still pending.

## 1. Customer storefront

**In place.** Public catalog and live quotes, sign-in, editable profile, private artwork upload, draft orders, order history, and reorder. Customers can open attached proof files through private, time-limited links, including files from earlier versions. See [the customer status doc](WHAT-A-CUSTOMER-CAN-CURRENTLY-DO.MD).

### Finish the proof and payment flow

- [x] **Require an actual file for approval.** [Proof Review](../apps/print-os/src/modules/Orders/ProofReview.tsx) opens attached files. The [server approval check](../apps/print-os-server/src/modules/draft/draft.route.ts) still accepts a ready proof without checking for an attachment. Require the latest version to have a file before enabling approval. Keep status notes available for updates.
- [ ] **Recover expired quotes on existing drafts.** The public quote lasts 15 minutes, and [checkout](../apps/print-os-server/src/modules/orders/order.route.ts) rejects an expired quote. Let customers request a fresh quote after prepress while keeping the approved artwork when the configuration stays the same. Show and confirm price changes before payment. Preserve earlier snapshots and require a revised proof if the print specification changes.
- [ ] **Complete Razorpay test checkout.** [Checkout Flow](../apps/print-os/src/modules/Orders/CheckoutFlow.tsx) creates a pending order and opens its detail page. Launch the provider checkout, handle cancellation and failure, and show payment status from the server. Update the [payment webhook](../apps/print-os-server/src/modules/orders/payment-webhook.ts) to handle provider events, check order, amount, and currency, and apply each payment event once.

### Complete the remaining customer features

- [ ] **Build the browser designer and saved designs.** Start with one sticker template. Support text, fonts, colors, logo placement, and positioning within the print area. Save editable designs with their template version, use the same inputs for preview and proof rendering, and let customers reopen or reorder from saved artwork.
- [ ] **Finish the catalog and work gallery.** Add quotable products for Trophies and Laser-cut Work, the two divisions still marked Coming Soon in [the catalog seed](../apps/print-os-server/src/modules/catalog/seed/catalog.seed.ts). Confirm options, pricing, tolerances, size and orientation rules, and the intended VAT or GST presentation before replacing sample values. Add real print examples grouped by division.
- [ ] **Add customer race-number CSV submission.** Connect the existing CSV numbering option to an upload with required-column validation, row errors, and a preview. Carry the accepted data into the proof and production job. Confirm the approved upload policy for Adobe Illustrator files and any limits currently marked as sample.
- [ ] **Add downloadable receipts or invoices.** Give signed-in owners access from order detail using the recorded order, payment, and tax details.

**Review gate.** A customer can browse and quote without signing in, then sign in, use a saved design or upload artwork, approve the file they see, recover an expired quote, pay in test mode, and download a receipt.

## 2. Staff CRM and production

**In place in the code.** Customer records and notes, searchable jobs, proof file upload, catalog and template management, and PDF/PNG and variable-data generation. Server-backed reports, the archive, staff role management, fulfillment status rules, and some transactional email triggers are also wired. The older staff status document still lists those latter features as planned. See [the staff status doc](WHAT-STAFF-CAN-CURRENTLY-DO.MD) and [the CRM phase plan](CRM-PHASE-PLAN.MD).

- [ ] **Generate from the approved artwork.** The [production worker](../apps/print-os-server/src/modules/production-files/production.queue.ts) checks the current approved proof version and loads the original upload as its render input. Use the exact approved production artwork and specification associated with that version. Verify that a corrected proof changes the generated output and a superseded approval cannot unlock a download.
- [ ] **Verify production output on real jobs.** Configure confirmed specs and run one sticker job and one race-number CSV job through the worker. Check PDF dimensions and bleed, PNG resolution, row-by-row output, and private download access.
- [ ] **Complete and verify transactional email.** Proof publishing and staff status changes already trigger notifications. Connect the provider-confirmed payment path and check proof-ready, order confirmation, status, and completion emails in the deployed environment. Repeated events should send one message.
- [ ] **Verify reports, archive, and role boundaries.** Confirm that a completed job appears in the archive, reports agree with stored orders, and a customer account cannot access staff routes or production files.

**Review gate.** Staff can publish a revised proof, generate the matching output after approval, complete the job, and retrieve it through the archive.

## 3. Submission and reviewer handoff

**In place.** The handoff guide covers the apps, schema, environment settings, and roles. Its deployment URLs are placeholders. See [the handoff guide](HANDOFF-GUIDE.md).

- [ ] **Verify a clean setup.** Deploy the storefront, CRM, API, and production worker. Confirm a new Supabase project can initialize the complete schema and seed reviewer data from the documented steps. Follow the assignment's new Vercel account and new Supabase project requirements.
- [ ] **Prepare reviewer access.** Verify the public storefront and CRM URLs, provide separate customer and admin credentials privately, and make the source and setup instructions available to reviewers.
- [ ] **Run the full reviewer walkthrough.** On mobile and desktop, take one job from quote and artwork through staff proof publication, customer approval, quote refresh, test payment, staff file download, completion email, and reorder. Also check a second customer cannot access the first customer's proofs or orders.

**Start with the proof and payment flow.** Verify the approved artwork reaches production in the same walkthrough. The browser designer and saved designs are the next major storefront deliverable.

For the original build sequence, see [the storefront phase plan](STOREFRONT-PHASE-PLAN.MD).
