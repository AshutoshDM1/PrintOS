# Project Guidelines & Rules

## 1. Strict Environment Variables & Fail-Fast Policy

- **Never provide fallback defaults** for required environment variables (e.g. `process.env.API_KEY || 'default'` is strictly prohibited).
- **Always throw explicit runtime errors** immediately if a required variable is missing:
  ```typescript
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error('Missing required environment variable: API_KEY');
  }
  ```
- **Server vs Client**: Never expose server secrets to client-side code (`NEXT_PUBLIC_` only for public variables).

## 2. Architecture & Modular Standards

- Follow the modular Next.js architecture guidelines defined in `.agents/skills/`.
- Keep page routers thin and delegate UI/logic to feature modules.

## 3. Image Optimization

- Whenever asked to **"optimize this image"** (or optimize workspace images), run `node script/convert-to-webp.mjs <path>` (or `pnpm images:webp` for all workspace `public/` and `src/assets/` folders) as documented in `.agents/rules/optimize-image.md`, and update any code references from the old extension to `.webp`.

## 4. Typography

- **Never use `font-mono`** anywhere in UI components, layouts, badges, inputs, or pages. Always use the project's default sans/heading fonts.
- **Heading weight cap**: Never use `font-bold` or `font-semibold` on headings (`<h1>`–`<h6>` or `font-heading` elements). The maximum allowed font weight for headings is `font-medium`.

## 5. UI Layout & Dividers

- **Avoid `border-b border-border/60 pb-4`** (and unnecessary bottom border dividers) under page headers, dialog headers, and section headings, as well as **`border-t border-border/60 pt-4`** on `DialogFooter`. Use clean spacing instead of divider lines.

## 6. Module Dialogs

- Keep module-specific dialog components in a dedicated `dialogs/` folder inside each feature module (e.g. `src/modules/Blogs/dialogs/`, `src/modules/SingleBlog/dialogs/`) rather than placing them in `components/`.

## 7. Icons (Opnix Labs CRM)

- Always use **`reicon-react`** (`https://reicon.dev/`, discovered via the `reicon` MCP server) for all new and future icons in `apps/opnix-labs-crm` instead of `lucide-react` or `@hugeicons/react`.
- Prefer **Filled** (`weight="Filled"`) or duotone-style icons from `reicon-react`.

## 8. Changelogs

- Always record changelogs inside `changelog/<app-name>/<YYYY-MM-DD>.md` (e.g. `changelog/opnix-labs/`, `changelog/opnix-labs-crm/`, `changelog/server/`) rather than creating a root `CHANGELOG.md`.

## 9. Admin CRM UI Conventions (`apps/print-os-admin`)

- **Tables & Dialogs for Collections**: Use `DataTable` (`@/shared`) for list/collection views (customers, drafts, orders, products, etc.), paired with `DropdownMenu` row action popups and dedicated `dialogs/` for inspecting details, updating statuses, or confirming actions.
- **Shared & Shadcn Components Only**: Always use the project's shadcn and custom components (`Section`, `Heading`, `PageLoader` / `Loader`, `Select` with explicit capitalized labels in `SelectValue`, `Badge`, `Card`, `Calendar`, `Empty`, `Alert`, `Dialog`) instead of native `<select>`, `<input type="date">`, or plain `"Loading..."` text.
- **Layout & Navigation**: Do not add outer `p-6` padding on pages inside `Dashboard` (use `<Section>` since `Dashboard.tsx` already provides container padding), and update the global breadcrumb in `Dashboard.tsx` instead of adding inline `← Back to ...` links.
