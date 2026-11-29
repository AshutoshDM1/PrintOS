# PrintOS Assignment Handoff & Deployment Guide

## 1. Architecture Overview

- **`apps/print-os`**: Customer-facing Next.js storefront & proof/order portal.
- **`apps/print-os-admin`**: Staff CRM & production console (Vite + React + TanStack Query + oRPC).
- **`apps/print-os-server`**: Express + oRPC API server, PostgreSQL (Drizzle ORM), Redis/BullMQ worker, and Supabase Auth/Storage integration.
- **`packages/api-contract`**: Shared Zod schemas and oRPC contracts.

## 2. Database Schema Summary

All CRM and storefront views share the same PostgreSQL tables (defined in `apps/print-os-server/src/db/schema/`):

| Domain                | Tables                                                                                                                                                                                 | Purpose                                                                                                                      |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Customers**         | `customer_profiles`, `customer_addresses`, `customer_notes`                                                                                                                            | Customer contact info, saved addresses, and private staff notes (`auth.users` FK).                                           |
| **Catalog & Pricing** | `catalog_categories`, `catalog_products`, `catalog_product_option_groups`, `catalog_product_option_values`, `catalog_pricing_rules`, `catalog_product_templates`, `catalog_audit_logs` | Storefront divisions, products, options, versioned server pricing rules, print-area/placeholder specs, and staff audit logs. |
| **Quotes & Prepress** | `quote_snapshots`, `artwork_uploads`, `draft_orders`, `proof_versions`                                                                                                                 | Time-bounded quote snapshots, private artwork metadata, immutable drafts, and versioned proof artifacts.                     |
| **Orders & Payments** | `orders`, `payment_transactions`, `webhook_events`                                                                                                                                     | Immutable order snapshots, payment records, and idempotent gateway webhook tracking.                                         |
| **Production**        | `production_jobs`, `production_artifacts`                                                                                                                                              | BullMQ generation jobs and private PDF/PNG production artifacts tied to exact approved proof versions.                       |
| **Notifications**     | `notification_events`                                                                                                                                                                  | Idempotent transactional email event log (`event_key` unique constraint) with retry tracking.                                |

## 3. Environment Setup (No Secrets in Source Control)

### `apps/print-os-server`

- `DATABASE_URL`: Dedicated PostgreSQL connection string.
- `REDIS_URL`: Redis connection string for BullMQ (`production-files` worker).
- `SUPABASE_URL`, `SUPABASE_SECRET_KEY`: Supabase project URL and service-role key (used for Auth verification & private storage buckets `printos-artwork-private`, `printos-proofs-private`, `printos-production-private`).
- `CORS_ORIGINS`: Comma-separated allowed origins (storefront + admin URLs).
- `PAYMENT_WEBHOOK_SECRET`: HMAC-SHA256 secret for `POST /api/webhooks/payment`.
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` _(optional)_: Live/test Razorpay credentials.
- `RESEND_API_KEY`, `NOTIFICATION_FROM_EMAIL` _(optional)_: Transactional email delivery via Resend.
- `STOREFRONT_REVALIDATE_URL`, `REVALIDATE_SECRET` _(optional)_: Storefront cache revalidation webhook.

### `apps/print-os-admin` & `apps/print-os`

- `VITE_API_URL` / `NEXT_PUBLIC_API_URL`: Backend API origin.
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (and `NEXT_PUBLIC_SUPABASE_*`): Public Supabase client configuration.

## 4. Role Boundaries & Verification

- Every CRM procedure uses `adminBase` (`apps/print-os-server/src/orpc.ts`), which requires a valid Supabase JWT and `app_metadata.role === 'admin'`. Customer/member tokens are rejected with `FORBIDDEN`.
- Payment state (`paid`, `payment_failed`) is strictly provider-driven; `adminOrders.updateOrderStatus` enforces `ALLOWED_ORDER_TRANSITIONS` server-side.
- Production file downloads (`productionFiles.getArtifactSignedUrl`) are admin-only and locked unless the exact latest proof version has `status === 'approved'`.

## 5. Deployment & Test Credentials Checklist

- **Public Storefront URL**: `<configure-on-deploy>`
- **Public Admin CRM URL**: `<configure-on-deploy>`
- **Public API URL**: `<configure-on-deploy>`
- **Test Accounts**: Create one `admin` user (`app_metadata.role = "admin"`) and one `member` customer user in Supabase Auth (do not commit passwords to git).
