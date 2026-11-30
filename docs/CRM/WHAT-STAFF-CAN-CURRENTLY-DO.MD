### What Staff Can Currently Do in the Admin CRM (`apps/print-os-admin`)

1. **Sign In to the Protected Admin Console**: Authenticate into `/dashboard` (`/` and `/signup`); all CRM and admin server procedures (`adminBase`) verify the session token and enforce `role === 'admin'` on the server, rejecting customer/member accounts with `FORBIDDEN`.
2. **Search & Browse Customers** (`/dashboard/customers`): Search customer profiles by name, email, company, or phone in a paginated `<DataTable>` (`20` per page) backed by the shared `customer_profiles` table.
3. **Customer 360 View & Private Staff Notes** (`/dashboard/customers/:id`):
   - View customer contact details, saved delivery addresses, and summary metrics (**Total Orders**, **Active & Past Drafts**, and **Total Paid Spend**).
   - Inspect the customer's linked orders and drafts with workflow state & readiness indicators, and jump directly to their filtered orders or drafts.
   - Record private, timestamped staff notes (`customers.addNote`) without mutating immutable order snapshots.
4. **Prepress Review, Proof File Uploads & Signed Previews** (`/dashboard/drafts`):
   - Review customer draft orders in a `<DataTable>` with row action popups and detail/publish dialogs (including filtering by customer via `?customerId=...`), inspect selected options, quote totals, and customer change-request notes, and link to the customer's profile.
   - Generate short-lived (`300s`) signed URLs (`adminOrders.getArtworkSignedUrl`) to inspect private customer artwork stored in Supabase Storage.
   - Upload and publish private proof files (`PNG`, `JPG`, `WebP`, `SVG`, or `PDF` up to `15 MB` via `adminProofs.uploadAndPublish`) attached to immutable proof versions, preview attached proofs via signed URLs (`adminProofs.getProofSignedUrl`), or publish status-note-only updates (`adminOrders.publishProof`) without implying a visual proof exists.
5. **Searchable Production Queue, Order Management & Production Files** (`/dashboard/orders`):
   - Search and filter orders server-side in a `<DataTable>` by order number, customer name/email, product, category, artwork filename, order status, date range (`Calendar` range picker), and customer, with deterministic sorting (`createdAt`, `updatedAt`, `orderNumber`, `total`, `status`) and pagination.
   - Inspect full order snapshots and shipping details, advance fulfillment status (`adminOrders.updateOrderStatus`), and idempotently confirm `test_webhook` payments (`adminOrders.confirmTestPayment`) via dedicated dialogs.
   - Open the **Production Files** workspace (`productionFiles.*`) per order to verify confirmed product specifications and exact-version proof approval, queue background BullMQ jobs to generate high-resolution `PDF` (bleed/trim boxes, crop marks) and `PNG` (configured DPI) outputs, ingest & validate variable-data CSVs with shrink-to-fit/min-max font bounds, and download artifacts via short-lived signed URLs.
6. **Catalog, Pricing & Template Management** (`/dashboard/catalog`, `/dashboard/catalog/products/:productId`):
   - Create and edit storefront categories (`active` / `coming_soon`, with safeguards keeping `trophies` and `laser-cut-work` in `coming_soon` until confirmed) and products (`active` / `coming_soon` / `archived`, with `Sample data` indicators) in a `<DataTable>` and dialogs.
   - Manage product option groups/values, versioned server pricing rules (`baseUnitPrice`, `currency`, `taxRate`, option adjustments, quantity breaks), and print-area/template specifications (`printAreaWidthMm`, `printAreaHeightMm`, `bleedMm`, `safeMarginMm`, `minDpi`, `colorProfile`, `supportedFonts`, `outputNamingPattern`, `allowVariableData`, and per-placeholder fitting rules).
   - Run live server quote previews before publishing, record staff audit logs (`catalog_audit_logs`), and publish/revalidate storefront catalog data (`adminCatalog.publishChanges`).
7. **Personal Profile & Settings** (`/dashboard/profiles`, `/dashboard/settings`): Manage staff account details, security, active sessions, and console preferences.

> **Not yet active (planned for Phase 4):** Live PrintOS analytics on `/dashboard` (currently sample data), server-enforced allowed order-state transitions, searchable completed-job archive, automated transactional email notifications, and staff/role administration UI.
