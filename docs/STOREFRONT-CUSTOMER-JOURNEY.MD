# Print OS storefront: customer journey and server API plan

## Purpose

This document turns the current Print OS landing page into a build plan for the customer-facing storefront. The homepage already introduces all six print divisions and explains the four-step idea of choosing, customizing, proofing, and printing. The next work is to make those links lead into one complete, working product journey.

The first product should be **custom stickers**. Treat the initial dimensions, materials, quantities, and prices as sample data until verified against the business's real production costs.

For an incremental implementation with clear checkpoints, follow [the four-phase storefront plan](STOREFRONT-PHASE-PLAN.MD). This document describes the target journey and API/data responsibilities; the phase plan divides that target into work that can be built and reviewed across separate AI sessions.

## Customer journey

```mermaid
flowchart TD
    A[Homepage: explore six print divisions] --> B[Choose Labels & Stickers]
    B --> C[Browse sticker products]
    C --> D[Open custom sticker product]
    D --> E[Choose shape, size, material, finish, quantity]
    E --> F[See server-calculated price]
    F --> S[Sign in or create an account]
    S --> G[Upload artwork or create a basic design]
    G --> H[Review generated proof]
    H -->|Request changes| G
    H -->|Approve proof| I[Enter delivery and contact details]
    I --> J[Review order and pay]
    J --> K[Confirmation and order tracking]
    K --> L[Reorder later]
```

The six divisions visible on the homepage are Labels & Stickers, Race & Event Numbers, MTB Boards, Stamps, Trophies, and Laser-cut Work. Initially, only Labels & Stickers needs a real product page; the other divisions can lead to category pages marked as coming soon until their products are configured.

### Account policy

Keep homepage browsing, catalog access, product configuration, and price quotes public. Require the customer to sign in or create an account **before uploading artwork, saving an editable design, or creating a draft order**. Use the existing Supabase/Better Auth identity linked to `auth.users.id` to own artwork, proofs, and orders. Keep checkout, proof approval, order tracking, and reorder behind that same account. Guest buying and guest-return tokens are outside the first release; they can be reconsidered later if customer research shows a need.

## Main website pages and features

| Page or step                         | What the customer needs                               | First-version requirements                                                                                                                                              |
| ------------------------------------ | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Homepage `/`                         | Understand what Print OS prints and choose a division | Keep the six category cards and clear links. Make the Labels & Stickers card open its category page.                                                                    |
| Category `/products/labels-stickers` | See available products in this division               | List the first product, explain what it is, show useful example imagery, starting price only if accurate, and a configure button.                                       |
| Product `/products/custom-stickers`  | Learn what can be ordered                             | Show description, supported shapes/sizes/materials/finishes, minimum quantity, turnaround guidance if known, and configure action.                                      |
| Configurator                         | Specify the print job                                 | Provide only valid combinations; let the customer choose quantity; show a refreshed price and clear selected options.                                                   |
| Sign-in gate                         | Secure the private order workflow                     | Let visitors quote anonymously. Require sign-in/create-account before upload or saving a design; return them to the product flow after successful auth.                 |
| Artwork                              | Supply printable artwork                              | For signed-in customers, accept a supported file upload. Offer a simple template editor only if time allows. Explain file requirements and show upload progress/errors. |
| Proof                                | Check the prepared artwork                            | Display a generated proof and its version. Let customer approve or request changes with a note. Keep checkout locked until approval.                                    |
| Checkout                             | Submit and pay                                        | Collect contact and delivery information, show the approved configuration and final total, then create a payment session.                                               |
| Confirmation/account                 | Know what happens next                                | Show order reference and status. Signed-in customers can return to their order and track updates.                                                                       |

### Configurator decisions

For the first sticker product, build the option model around what production can actually make. Candidate options are shape, dimensions, material, finish, and quantity. Avoid hard-coding the assumptions in the UI: the server should return the currently supported options and their availability. Quantity breaks can be a simple price table for the first version.

### Artwork scope

The smallest useful release is a secure artwork upload with file-type/size checks and an artwork preview where practical. A browser editor is a separate, larger feature. If included, start with a template, text, basic fonts/colors, and a logo/image placement area; constrain content to a printable canvas and save editable design data. Do not block the first order journey on an advanced editor.

## Server responsibilities and API plan

The `print-os` client must not be authoritative for prices, order totals, proof approval state, or payment status. It requests and displays those values; `print-os-server` validates and stores them. These are **planned storefront APIs**, separate from the customer-management APIs that already exist.

| Module                    | Suggested operation                                       | Purpose / access                                                                                                           |
| ------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Catalog                   | `GET /storefront/categories`                              | Public list of divisions and their active state.                                                                           |
| Catalog                   | `GET /storefront/categories/:slug/products`               | Public product listing for a division.                                                                                     |
| Catalog                   | `GET /storefront/products/:slug`                          | Product description, option definitions, constraints, and artwork guidance.                                                |
| Pricing                   | `POST /storefront/pricing/quote`                          | Validate product/options/quantity and return a server-calculated item price, tax, discounts, and total. Can be anonymous.  |
| Artwork                   | `POST /storefront/uploads`                                | Signed-in customer only; validate file, store privately, return an opaque upload ID and metadata.                          |
| Designs (optional editor) | `POST /designs`, `PATCH /designs/:id`, `GET /designs/:id` | Save/load signed-in customer's editor state; owner-only.                                                                   |
| Orders                    | `POST /orders/drafts`                                     | Signed-in customer only; create a draft from validated configuration, price quote, and artwork reference.                  |
| Proofs                    | `GET /orders/:id/proofs`                                  | Return proof versions for the order owner.                                                                                 |
| Proofs                    | `POST /orders/:id/proofs/:proofId/approval`               | Record `approved` or `changes_requested` and optional note. Owner-only; audit timestamp/version.                           |
| Checkout                  | `POST /orders/:id/checkout`                               | Revalidate quote and approval, create payment-provider session, return redirect/client secret. Owner-only.                 |
| Payments                  | `POST /webhooks/payments/:provider`                       | Verify provider signature and update payment/order state idempotently. Never trust a browser redirect as proof of payment. |
| Orders                    | `GET /me/orders`, `GET /me/orders/:id`                    | Signed-in customer's order history and detail/status; verify ownership.                                                    |
| Reorder                   | `POST /me/orders/:id/reorder`                             | Create a new draft from a prior order after checking the product/options are still available.                              |

The route paths above are readable REST examples. This repository uses **oRPC** contracts and routers, so implement equivalent procedures in the existing typed-contract pattern under `packages/api-contract` and `apps/print-os-server`, rather than adding a separate REST stack solely to match these examples.

### Important server rules

- Calculate all prices on the server from active catalog and pricing rules. The client sends option IDs and quantity, never a trusted total.
- Store a quote snapshot with currency, tax, discount, and expiry so an order has a reproducible price. Recalculate or reject an expired quote at checkout.
- Validate the requested product-option combination, quantity limits, and uploaded file metadata on the server.
- Keep uploads private. Serve them through short-lived, authorized URLs; never accept arbitrary storage paths from the browser.
- Associate drafts, designs, proofs, and orders with the authenticated customer. Guest checkout and guest ownership tokens are out of first-release scope.
- Record proof version and the exact version approved. A later proof version invalidates approval of an older one.
- Require payment-provider webhook signature verification and idempotency before marking an order paid.
- Expose only the customer's own records through `/me/*`; admin access remains a separate authorization scope.

## Suggested data records

These are conceptual records to guide the commerce modules; align names and columns with the repository's existing schema conventions before implementation.

- `product_categories`, `products`: public category/product content and active status.
- `product_options`, `product_option_values`: available configurable choices and constraints.
- `pricing_rules`: base prices, quantity breaks, tax settings, and currency.
- `price_quotes`: validated selection, computed breakdown, expiry, and pricing-rule snapshot.
- `artwork_files`: private storage key, owner/order reference, detected type, size, and validation state.
- `designs` (optional editor): owner, product, editable design JSON, and timestamps.
- `orders`, `order_items`: customer, status, address snapshots, selected options, and immutable price snapshot.
- `proofs`: order, version, preview file, status, and approval/change-request details.
- `payments`: provider reference, amount/currency, state, and idempotency/webhook data.

## High-level build order

1. Product catalog and browsing for one custom sticker product.
2. Product configurator with server-calculated quotes.
3. Artwork upload, proof review, and versioned approval.
4. Checkout, payment, confirmation, order tracking, and reorder.
5. Configure the remaining five divisions through catalog data after the first complete slice works.

See [the four-phase storefront plan](STOREFRONT-PHASE-PLAN.MD) for session-sized tasks, review gates, and the order in which to build each piece.

## Existing project boundary

At review time, the repo already has `apps/print-os` for the Next.js storefront, `apps/print-os-server` for the shared server, and typed API contracts in `packages/api-contract`. The server currently registers health, API, users, and customer procedures. The customer-management module and its profile/address/note schema are not the storefront catalog, quote, artwork, proof, order, or payment modules described above.

## First release acceptance checklist

- Homepage category card opens the sticker category and its first product.
- Customer can choose only supported sticker options and quantity.
- Changing options requests a fresh server quote; totals are not computed as trusted client data.
- Browsing, product details, configuration, and quotes work without sign-in.
- Upload, editor saves, draft order creation, proofs, checkout, tracking, and reorder require the signed-in owner.
- Customer can attach valid artwork and receive clear validation feedback for invalid files.
- Customer can inspect a proof, request changes, and approve the current version.
- Checkout is unavailable before approval and revalidates price and order state on the server.
- A successful payment webhook creates/updates the paid order once, even if delivered more than once.
- Customer can see confirmation and retrieve their own order status after signing in.
