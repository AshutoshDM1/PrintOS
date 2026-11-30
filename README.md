<div align="center">

# PrintOS

**A modern, full-stack custom print-on-demand storefront & operations platform.**

Configure custom print products, upload artwork, review proofs, process payments, and manage production workflows end-to-end — built with a type-safe TypeScript monorepo stack.

[![TypeScript](https://img.shields.io/badge/TypeScript-5%2F7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![oRPC](https://img.shields.io/badge/oRPC-v2-2596BE)](https://orpc.unnoq.com/)
[![Drizzle](https://img.shields.io/badge/Drizzle-ORM-C5F74F?logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](#-license)

[Live Storefront](https://print-os-prod.vercel.app/) · [Admin CRM](https://print-os-admin.vercel.app/) · [Backend API](https://print-os-server.elitedev.space/)

</div>

---

## Overview

**PrintOS** is a full-stack, production-ready print-on-demand platform composed of three coordinated applications: a customer-facing **Storefront** (`Next.js`), an internal **Admin CRM** (`React + Vite`), and a **Backend API Server** (`Express 5 + oRPC + PostgreSQL`). It covers the complete lifecycle from custom product configuration and artwork proof approvals to checkout, production tracking, and transactional email notifications.

## Reviewer Test Credentials

Use the following demo accounts and Razorpay Test Mode card details to test the complete end-to-end flow (Storefront → Design Studio → Draft & Proof Approval → Admin CRM → Checkout & Payment):

### 1. Storefront (`apps/print-os`)

- **URL:** [https://print-os-prod.vercel.app/](https://print-os-prod.vercel.app/) (Local: `http://localhost:3000`)
- **Email:** `customer@printos.demo`
- **Password:** `PrintOS@1234`

### 2. Admin CRM (`apps/print-os-admin`)

- **URL:** [https://print-os-admin.vercel.app/](https://print-os-admin.vercel.app/) (Local: `http://localhost:5173`)
- **Email:** `admin@printos.demo`
- **Password:** `PrintOS@1234`

### 3. Razorpay Test Mode Card (Checkout)

- **Card Number (Visa Test):** `4100 2800 0000 1007`
- **Expiry Date:** Any future date (e.g. `12/28`)
- **CVV:** `123`
- **Mock Bank OTP (Success):** Any 4–10 digits (e.g. `1234`)

> **Note:** Seeded credentials are created automatically when running `pnpm --filter print-os-server db:seed`. Razorpay test cards require Test Mode API keys (`rzp_test_...`).

## Features

- **Unified Authentication** — Powered by [Supabase Auth](https://supabase.com/) (Email/Password & Google OAuth) across both the Storefront and Admin CRM.
- **Custom Print Configurator & Proofing** — Dynamic pricing calculations, artwork uploads, proof revision previews, and customer proof approvals before checkout.
- **Operations Admin CRM** — Dedicated views for **Overview**, **Customers**, **Drafts**, **Orders**, **Catalog**, **Archive**, **Notifications**, **Team**, and **Profile**.
- **Payments & Transactional Emails** — [Razorpay](https://razorpay.com/) payment integration and [Resend](https://resend.com/) email notifications with delivery logs and retry support.
- **Background Jobs** — Queue-backed async processing powered by **BullMQ** and **Redis** (`ioredis`).
- **Type-Safe API** — Contract-first end-to-end type safety from database to UI using **oRPC v2** + **Zod**.
- **Modern UI** — Built with React 19, Tailwind CSS v4, shadcn/ui, Base UI / Radix primitives, and Motion animations.
- **Monorepo Architecture** — Clean separation between `print-os`, `print-os-admin`, `print-os-server`, and shared `api-contract`.

## Tech Stack

### Storefront (`apps/print-os`)

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui** + **Base UI**
- **TanStack Query** + **Axios**
- **Supabase JS** for authentication
- **Motion** + **GSAP** + **Lenis** for animations
- **Hugeicons** / **Lucide** for icons

### Admin CRM (`apps/print-os-admin`)

- **React 19** + **Vite 8** + **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui** + **Radix / Base UI**
- **TanStack Query** + **oRPC Client**
- **React Router**
- **Supabase JS** for authentication
- **Reicon** / **Hugeicons** / **Lucide** for icons

### Backend (`apps/print-os-server`)

- **Node.js** + **Express 5** + **TypeScript**
- **oRPC v2** (`@orpc/server` + `@orpc/openapi`) with **Zod** validation
- **Drizzle ORM** with **PostgreSQL** (`pg`)
- **BullMQ** + **ioredis** for background queues
- **Supabase** server verification, **Razorpay** payments, **Resend** emails
- **Sharp** & **pdf-lib** for image/PDF processing
- **tsdown** for production bundling

### Shared (`packages/api-contract`)

- Shared **oRPC** contracts and **Zod** schemas consumed across backend and frontend apps.

### Tooling

- **pnpm** workspaces · **Biome** · **oxlint** · **Prettier** · **Husky** · **Vercel** · **PM2** · **Docker**

## Project Structure

```text
PrintOS/
├── apps/
│   ├── print-os/             # Next.js 16 customer storefront
│   │   └── src/
│   │       ├── app/          # App Router pages & API routes
│   │       ├── modules/      # Auth, Orders, Profile, Catalog feature modules
│   │       ├── hooks/        # TanStack Query hooks
│   │       └── services/     # Axios API service clients
│   ├── print-os-admin/       # React + Vite operations Admin CRM
│   │   └── src/
│   │       ├── modules/      # Overview, Customers, Drafts, Orders, Catalog, Notifications, Team
│   │       └── shared/       # Shared UI components, DataTable, guards
│   └── print-os-server/      # Express 5 + oRPC API server
│       └── src/
│           ├── db/           # Drizzle schema & database client
│           ├── modules/      # Orders, Drafts, Proofs, Catalog, Users, Notifications
│           └── seed/         # Database seed scripts
├── packages/
│   ├── api-contract/         # Shared oRPC contracts & Zod schemas
│   └── typescript-config/    # Shared TypeScript configs
├── pnpm-workspace.yaml
└── package.json
```

## Getting Started

### Prerequisites

- **Node.js** `>= 20`
- **pnpm** `9.15.4` (enabled via `corepack`)
- **PostgreSQL** database
- **Redis** instance (for BullMQ queues)
- **Supabase** project (Auth & storage)
- **Resend** & **Razorpay** API keys (for email notifications & payments)

### 1. Clone the repository

```bash
git clone https://github.com/AshutoshDM1/PrintOS.git
cd PrintOS
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create `apps/print-os-server/.env`:

```env
PORT=5000
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
DATABASE_URL=postgresql://user:password@host:port/db?sslmode=require
REDIS_URL=redis://localhost:6379

# Supabase
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SECRET_KEY=<your-supabase-secret-key>

# Resend & Storefront Revalidation
RESEND_API_KEY=<your-resend-api-key>
NOTIFICATION_FROM_EMAIL=<your-verified-sender-email>
STOREFRONT_REVALIDATE_URL=http://localhost:3000/api/revalidate/catalog

# Razorpay
RAZORPAY_KEY_ID=<your-razorpay-key-id>
RAZORPAY_KEY_SECRET=<your-razorpay-key-secret>
```

Create `apps/print-os/.env`:

```env
NEXT_PUBLIC_SERVER_URL=http://localhost:5000
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-supabase-publishable-key>
```

Create `apps/print-os-admin/.env`:

```env
VITE_API_URL=http://localhost:5000
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<your-supabase-publishable-key>
```

### 4. Set up the database

```bash
pnpm push                                  # Push Drizzle schema to PostgreSQL
pnpm --filter print-os-server db:seed      # Seed initial catalog & data
```

### 5. Run the development servers

```bash
pnpm dev     # Runs print-os-server (5000) and print-os-admin (5173)
pnpm web     # Runs print-os Next.js storefront (3000)
```

- Storefront → http://localhost:3000
- Admin CRM → http://localhost:5173
- Backend API → http://localhost:5000

## Available Scripts

| Script             | Description                                  |
| ------------------ | -------------------------------------------- |
| `pnpm dev`         | Run backend server and admin CRM in parallel |
| `pnpm web`         | Run the Next.js storefront dev server        |
| `pnpm build`       | Build server, storefront, and admin CRM      |
| `pnpm start`       | Start all built apps in parallel             |
| `pnpm push`        | Push Drizzle schema to the database          |
| `pnpm lint`        | Lint the monorepo with Biome                 |
| `pnpm lint:fix`    | Auto-fix lint issues with Biome              |
| `pnpm check`       | Run Biome checks across the workspace        |
| `pnpm format`      | Format all files with Prettier               |
| `pnpm images:webp` | Convert workspace assets to `.webp`          |

### Backend-specific (`apps/print-os-server`)

| Script                                    | Description                 |
| ----------------------------------------- | --------------------------- |
| `pnpm --filter print-os-server db:push`   | Push Drizzle schema         |
| `pnpm --filter print-os-server db:seed`   | Run database seed script    |
| `pnpm --filter print-os-server db:studio` | Open Drizzle Studio         |
| `pnpm --filter print-os-server build`     | Bundle server with `tsdown` |

## Deployment

- **Storefront & Admin CRM (`Vercel`)** — Deployed independently with `.env.production` and Supabase redirect URLs configured for `https://print-os-prod.vercel.app/` and `https://print-os-admin.vercel.app/`.
- **Backend (`VM / PM2 / Docker`)** — Deployed on a VM at `https://print-os-server.elitedev.space/` using PM2 (`pnpm restart:server`) / Docker (`scripts/command.sh`).

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feat/amazing-feature`)
5. Open a Pull Request

Pre-commit hooks via Husky will automatically run formatting and checks.

## License

Distributed under the **ISC License**.

## Author

**Ashutosh Tiwari**

<div align="center">

If you like this project, please consider giving it a star.

</div>
