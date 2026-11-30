### What a Customer Can Currently Do on Your Website

1. **Browse the Storefront**: Explore the colorful PrintOS homepage, all six print divisions (`/products`), How It Works, Contact page, and legal pages.
2. **Discover Products Across 4 Active Divisions (12 Sample Products)**:
   - **Labels & Stickers** (`/products/labels-stickers`): _Custom Die-Cut Stickers_, _Roll Packaging Labels_, _Clear Vinyl Decals_, and _Kiss-Cut Sticker Sheets_.
   - **Race & Event Numbers** (`/products/race-event-numbers`): _Custom Marathon Bibs_, _Triathlon & Cycle Bibs_, and _Event VIP & Crew Passes_.
   - **MTB Boards** (`/products/mtb-boards`): _Custom MTB Number Plates_ and _Enduro & Downhill Fork Boards_.
   - **Stamps** (`/products/stamps`): _Custom Logo & Text Stamps_, _Self-Inking Office Stamps_, and _Large Packaging Stamps_.
   - _Trophies_ and _Laser-cut Work_ display a deliberate _Coming Soon_ state.
3. **Configure & Get Live Server Quotes (No Sign-In Needed)**: Select product-specific options and quantity, and receive an authoritative server-computed quote with volume discounts (`10%`–`32%`), `18%` GST in `INR`, and 15-minute quote expiry.
4. **Sign Up / Sign In**: Create an account or sign in via Email/Password or Google OAuth (`/sign-in`, `/sign-up`).
5. **Upload Artwork & Create a Draft Order**: Upload validated artwork (`PNG`, `JPG`, `WebP`, `SVG`, or `PDF` up to `10 MB`) to private Supabase Storage (`printos-artwork-private`) and lock in an immutable draft order (`/orders/new`).
6. **Review Proof Status**: View their draft order's proof version (`Pending Prepress Proof`, `Ready`, `Approved`, or `Changes Requested`), approve a ready proof or request changes with a note (`/orders/drafts/[draftId]`).
7. **Checkout & Order Lifecycle**:
   - **Checkout** (`/orders/checkout`): Enforces proof approval, non-expired quote, and price revalidation, collects contact & delivery address, and creates an order awaiting verified payment.
   - **Signed Payment Webhook** (`POST /api/webhooks/payment`): Verifies HMAC-SHA256 signatures idempotently before marking an order `paid`.
   - **Order History & Tracking** (`/orders`, `/orders/[orderId]`): View persisted order status, delivery details, and immutable order snapshots.
   - **1-Click Reorder**: Revalidates product/options/pricing on the server and creates a fresh draft order without mutating the original paid order.
