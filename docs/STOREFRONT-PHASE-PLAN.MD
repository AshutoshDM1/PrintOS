# Print OS storefront: four-phase implementation plan

## How to use this plan

Build one phase at a time, and use a separate AI session for each task where useful. Before a new session, provide the phase goal, task checklist, existing project conventions, and the last review notes. Ask the AI to inspect existing code before editing and to report changed files, checks performed, assumptions, and remaining gaps.

Do not begin the next phase until its review gate passes. If a gate fails, record the issue and fix it in a follow-up session for the same phase. Keep the first product to **custom stickers**; use clearly labeled sample options and prices until real production values are confirmed.

The target journey and API/data details live in [STOREFRONT-CUSTOMER-JOURNEY.MD](STOREFRONT-CUSTOMER-JOURNEY.MD). This plan breaks that scope into manageable milestones.

## Scope and architecture

- Customer interface: `apps/print-os` (Next.js).
- Shared backend: `apps/print-os-server`.
- Shared typed contracts: `packages/api-contract`.
- Use the repository's existing modular Next.js and oRPC patterns. Keep route pages thin and put feature UI/logic in feature modules.
- This plan covers the customer storefront and its server APIs. Admin production workflows are a separate scope.
- Existing customer/auth work can be reused. Do not recreate customer profile/auth modules for storefront orders.
- Keep catalog browsing, product options, configuration, and price quotes public. Require a signed-in account before artwork upload, editor saves, draft order creation, proof actions, checkout, tracking, or reorder. Use the existing auth identity (`auth.users.id`) as the owner key. Guest buying is out of the first release.

## Phase 1 — Catalog and product discovery

**Customer outcome:** A visitor can enter from the homepage, open Labels & Stickers, and understand the first custom sticker product. The other five homepage categories have a deliberate destination or clear coming-soon state.

### Session tasks

1. Inspect current routes, modules, server router, API contracts, database schema, and seed conventions. Return a short proposed file map before editing.
2. Define a minimal catalog model for categories, products, and product options. Add one seeded custom sticker product with sample values clearly marked as examples.
3. Add public typed server procedures to list categories, list products by category, and get product details/options by slug.
4. Add storefront category and product pages. Connect the existing homepage category links to them and handle loading, empty, unavailable, and not-found states.
5. Keep data sourced from the server/catalog; avoid a separate hard-coded product definition in the UI.

### Review gate

- Homepage links work; Labels & Stickers opens its listing, and the first sticker product opens its details page.
- The product page shows available options and constraints from the server response.
- Other divisions do not lead to broken links or imply unavailable products can be ordered.
- Invalid slugs, empty categories, and server errors have usable UI states.
- Catalog contracts validate the request and response; no admin-only mutation route is exposed publicly.

**Stop here if:** the product options are not confirmed enough to configure, or category links/data shape are unclear. Resolve these before quote logic.

## Phase 2 — Configurator and authoritative quote

**Customer outcome:** A visitor can select a valid sticker configuration and quantity and see a price computed by the server.

This phase remains public: no account is required to configure a product or request a quote.

### Session tasks

1. Agree on the sample pricing model and display a visible note that values are examples until confirmed.
2. Add typed quote request/response contracts and a public quote procedure. Accept product/option IDs and quantity, not a client total.
3. Validate supported option combinations, quantity limits, active product status, and quote expiry on the server.
4. Store or return a quote snapshot containing selected options, subtotal, discount, tax, total, currency, and expiry.
5. Build the configurator UI with accessible controls, clear selected values, loading/error states, and a refreshed quote when inputs change.
6. Add focused tests for price calculation and invalid combinations if the repo's test setup supports them; otherwise provide a manual verification script/checklist.

### Review gate

- Changing size, material, finish, shape, or quantity requests a new server quote and updates the displayed breakdown.
- Tampered prices sent by the browser are ignored; invalid options and quantities are rejected.
- Currency and tax are clearly shown, and the quote explains discounts where applicable.
- Quote expiration and pricing failures are handled visibly.
- The selected configuration can be carried forward without losing or silently changing values.

**Stop here if:** UI totals do not exactly match the quote response, or the server accepts unsupported combinations.

## Phase 3 — Artwork, draft order, and proof approval

**Customer outcome:** A customer can attach artwork to a configured job, inspect a proof, request changes, and approve the current proof version.

### Session tasks

1. Define allowed artwork formats, file-size limits, and a private storage approach using existing project integrations where available. Do not invent production requirements; mark unresolved limits for confirmation.
2. Add a sign-in/create-account gate before the customer starts this phase. After authentication, return the customer to their configured product and preserve the valid quote where possible.
3. Add authenticated upload contracts/procedures, server-side validation, private storage, and opaque file references. Use the signed-in user's existing auth ID as owner; do not add guest upload tokens in this release.
4. Create a draft order from the current valid quote and artwork reference; store immutable option and price snapshots. Require a signed-in user and associate the draft with their auth ID.
5. Implement the first artwork screen as upload plus preview/validation. Treat the browser design editor as a later optional task; if included, keep it a bounded simple editor and save editable design data server-side, owned by the signed-in user.
6. Add proof version records and a proof display screen. Specify how the proof file is produced; if generation depends on staff, support a pending-proof state rather than claiming it is automated.
7. Add approve and request-changes actions. Record who acted, when, which proof version, and the request note. Invalidate prior approval when a newer proof version is created.

### Review gate

- Invalid or oversized files are rejected with a useful message; valid uploads remain private.
- Phase 1 and 2 remain usable without an account; sign-in is required before any private artwork or draft order is created.
- A customer cannot access another customer's upload, draft, or proof by changing an ID.
- The draft retains the exact configuration and quote snapshot that the customer submitted.
- Customer can inspect the proof version, approve it, or request changes with a note.
- Checkout remains blocked until the latest proof version is approved.
- Missing proof-generation infrastructure is explicit and represented as a pending workflow state.

**Stop here if:** storage is public by default, ownership checks are missing, or approval is not tied to a specific proof version.

## Phase 4 — Checkout, payment, order lifecycle, and expansion

**Customer outcome:** A customer can pay for the approved job, receive confirmation, check order status later, and start a reorder. The first commerce slice is ready to expand to other divisions.

### Session tasks

1. Add checkout validation for current proof approval, quote expiry/price changes, customer contact and delivery data, and order ownership.
2. Integrate the selected payment provider in test mode. Keep provider secrets on the server; return only the provider's intended checkout response to the client.
3. Add a signed webhook handler with signature verification and idempotent payment/order state transitions. Browser return URLs alone must never mark an order paid.
4. Build the final order review, payment redirect/step, success/cancel/error states, and confirmation view with an order reference.
5. Add customer order list/detail/status procedures and screens. Enforce ownership for every order read.
6. Add reorder as a new draft after revalidating that the old product and options are still active; never mutate the original paid order.
7. Once the sticker journey passes, configure the remaining five homepage divisions through catalog data. Add product-specific options only as production requirements are known.

### Review gate

- Checkout cannot start with an unapproved proof, expired quote, changed price without customer review, or another customer's order.
- A valid payment webhook marks the correct order paid once; duplicate deliveries do not duplicate effects.
- Failed/cancelled payment leaves an understandable retryable order state.
- Confirmation and customer order history display the persisted server status.
- Reorder creates a new draft and revalidates current availability/pricing.
- Remaining divisions can be added through catalog/configuration, without copy-pasting the sticker page flow.

**Stop here if:** payment state depends on the browser, webhook handling is not idempotent, or order ownership is not checked server-side.

## End-to-end final checklist

- [ ] Homepage → category → product → configurator works for custom stickers.
- [ ] Catalog and valid options are served by `print-os-server` through shared typed contracts.
- [ ] Every displayed total comes from a server quote and matches the order snapshot.
- [ ] Visitors can browse and quote without signing in; sign-in is required at artwork/draft creation and for later private order actions.
- [ ] Artwork is validated and privately stored; customer ownership is checked.
- [ ] Proof versions, change requests, and approval are persisted and auditable.
- [ ] Checkout requires current approval and a valid current quote.
- [ ] Payment status comes from a verified, idempotent provider webhook.
- [ ] Confirmation, order history, status, and reorder work for the signed-in customer.
- [ ] Remaining homepage divisions have clear states and can be filled from catalog data.
- [ ] No unverified production prices, print constraints, or turnaround promises are presented as facts.

## Reusable AI session brief

Copy this block into the next coding session and fill in the phase/task:

> Work only on Phase [number], task [number] from `docs/STOREFRONT-PHASE-PLAN.MD`. First inspect the current implementation and relevant repository instructions. Follow existing modular Next.js, oRPC, and shared-contract patterns. Keep unrelated modules untouched. Before coding, state the files and approach you propose. Implement only this task, then report changed files, behavior added, checks run and their results, assumptions, and any review-gate items still failing. Do not claim a check passed unless you ran it. Do not start the next phase.
