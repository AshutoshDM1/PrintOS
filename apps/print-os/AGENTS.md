<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Storefront Page Layout & Heading Rules

- **Section Container & Height**: Use `<Section height="page">` from `@/shared` on all inner storefront pages (`/products`, `/products/[categorySlug]`, `/products/[categorySlug]/[productSlug]`, `/orders/*`, `/profile`) instead of ad-hoc `py-*` or inner `mx-auto max-w-*` wrappers.
- **Page Headings**: Use `<PageHeader>` from `@/shared` for inner page headers (title + description on the left, badge(s) on the right). All page-level `<Heading as="h1">` elements must use `text-2xl md:text-3xl tracking-tight`.
- **Single-Place Loaders**: Always use `<PageLoader />` or `<Loader />` from `@/shared` instead of plain `"Loading..."` / `"Checking session..."` text or gray placeholder boxes. Place the loader in one place only (inside the feature module or `RequireAuth`, with `<Suspense fallback={null}>` in thin `app/**/page.tsx` routes) so loading UI is never duplicated between `page.tsx` and the module.
