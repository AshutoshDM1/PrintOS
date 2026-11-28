# OpnixLabs Applications — Features & Architecture Guide

This document catalogs the complete feature set, capabilities, and technology stacks of the three primary applications in the OpnixLabs workspace:

- **`apps/backend`** — Headless Go REST API, Data Layer & AI Automation Engine
- **`apps/admin`** — Next.js Operations & Administration Dashboard
- **`apps/frontend`** — Next.js Customer-Facing Marketing & Technical Showcase Portal

---

## 1. Technology Stack Matrix

| Component                  | `apps/backend` (Go API)                             | `apps/admin` (Admin Portal)                           | `apps/frontend` (Public Showcase)                       |
| :------------------------- | :-------------------------------------------------- | :---------------------------------------------------- | :------------------------------------------------------ |
| **Runtime & Language**     | Go 1.23                                             | TypeScript 5.7.3 / Node.js                            | TypeScript 5.7.3 / Node.js                              |
| **Web Framework**          | `go-chi/chi/v5` (Chi Router)                        | Next.js 14.2.23 (App Router)                          | Next.js 14.2.23 (App Router)                            |
| **UI Library & Styling**   | N/A                                                 | React 18.3.1, Tailwind CSS 3.4.17                     | React 18.3.1, Tailwind CSS 3.4.17, `framer-motion` 13.1 |
| **Rich-Text Editor**       | N/A                                                 | TipTap v2 (`@tiptap/react`, starter-kit, image, link) | TipTap v2 (in duplicate `/admin` route)                 |
| **Database & Driver**      | PostgreSQL (Neon) via `database/sql` & `lib/pq`     | None (consumes Go REST API via `fetch`)               | Configured `drizzle-orm` + `pg` _(Unused)_              |
| **Scheduled Tasks**        | `robfig/cron/v3` (In-process cron)                  | None                                                  | None                                                    |
| **AI Integration**         | Google GenAI SDK (`google.golang.org/genai` v0.1.0) | None (triggers Go backend endpoint)                   | None                                                    |
| **Media & Asset Pipeline** | Cloudinary API, Unsplash API                        | None                                                  | Unsplash fallback images                                |
| **Email & Notifications**  | None                                                | None                                                  | Resend REST API (Contact Form)                          |
| **Analytics & Telemetry**  | Go standard `log`                                   | `@vercel/analytics`                                   | `@vercel/analytics`, `@vercel/speed-insights`           |
| **Default Port**           | `:8080`                                             | `:3002`                                               | `:3000`                                                 |

---

## 2. Backend Features (`apps/backend`)

The Go backend serves as the core data engine and background intelligence hub.

### A. Blog Post Management (`/api/posts` and `/posts`)

- **List All Posts (`GET /api/posts`)**: Fetches all published articles ordered chronologically (`created_at DESC`).
- **Retrieve Post by ID (`GET /api/posts/id/{id}`)**: Fetches a single post record using its primary key integer ID.
- **Retrieve Post by Slug (`GET /api/posts/{slug}`)**: Fetches an article by its unique SEO URL slug for frontend rendering.
- **Create Post (`POST /api/posts`)**:
  - Accepts `title` and `content_html`.
  - Automatically generates a URL-safe, parameterized slug via `utils.GenerateSlug`.
  - Persists the record to PostgreSQL and returns the newly created entity.
- **Update Post (`PUT /api/posts/{id}`)**: Updates the title and HTML content of an existing article.
- **Delete Post (`DELETE /api/posts/{id}`)**: Permanently deletes an article from the database.

### B. Case Studies Management (`/api/case-studies` and `/case-studies`)

Stores rich, structured B2B software engineering case studies.

- **Data Model**: Captures client metadata, engagement duration, engineering models, client testimonial quotes, problem definitions, architectural solutions, technology badges, key quantifiable business outcomes, and linked previous/next case studies.
- **Endpoints**:
  - `GET /api/case-studies`: Retrieves all case studies ordered by ID.
  - `GET /api/case-studies/{slug}`: Retrieves a specific case study matching the provided slug (case-insensitive).
  - `POST /api/case-studies`: Creates a new case study record.
  - `PUT /api/case-studies/{id}`: Updates an existing case study.
  - `DELETE /api/case-studies/{id}`: Removes a case study record.
- **Automatic Seed Ingestion**: Automatically populates baseline company case studies (e.g. _Blackboard_ and _ConsumerAffairs_) on initial boot if the table is empty.

### C. Client Lead Capture & Inquiries (`/api/leads` and `/leads`)

- **Ingest Inquiry (`POST /api/leads`)**: Captures prospective client submissions (name, email, message).
- **List Inquiries (`GET /api/leads`)**: Returns all inbound business leads ordered by `created_at DESC`.
- **Status Workflow Updates (`PUT /api/leads/{id}/status`)**: Allows administrators to update lead lifecycle statuses (`new`, `in-review`, `contacted`, `closed`).
- **Lead Deletion (`DELETE /api/leads/{id}`)**: Permanently purges leads or spam submissions.
- **Spam & Bot Filtering Engine**: Contains heuristic anti-bot traps:
  - Invisible honeypot input check.
  - Link flooding heuristic (flags submissions with > 3 URLs).
  - Configurable toggle via `EnableSpamDetection`.

### D. Autonomous AI Auto-Blogging System (`cron/gemini_cron.go`)

An autonomous end-to-end content generation pipeline:

- **Weekly Scheduler**: Automatically triggers on a `@weekly` cron schedule.
- **Manual Trigger Endpoint (`POST /api/admin/trigger-cron`)**: Allows operators to manually trigger immediate article generation on demand.
- **Google Gemini Integration**:
  - Uses the official Google GenAI Go SDK (`google.golang.org/genai`).
  - Instructs Gemini via a comprehensive editorial prompt to craft in-depth, search-optimized software architecture and SaaS development articles.
  - Enforces strict JSON output schema (`title`, `content` in clean semantic HTML, and `images` descriptors).
- **Automated Image Pipeline**:
  - Identifies embedded image placeholders (`<img data-image-id="IMAGE_1"...>`).
  - Queries the **Unsplash API** to find relevant, high-resolution technology photography based on prompt keywords.
  - Uploads the selected photography directly to **Cloudinary** via authenticated multipart upload for permanent CDN asset storage.
  - Replaces image tags in the generated HTML with high-speed Cloudinary CDN URLs before saving to PostgreSQL.

### E. Health & Monitoring (`/health`)

- Returns `{"status": "OK"}` with JSON headers for uptime monitoring and container liveness probes.

---

## 3. Admin Features (`apps/admin`)

An internal management portal for company operations and content creators.

### A. Access Control & Gatekeeper (`AdminAuthGuard.tsx`)

- Guards all administrative views behind a password verification prompt.
- Includes password visibility toggle and branded header with logo.
- Persists active login state across browser storage (`sessionStorage`, `localStorage`, and session cookies).

### B. Command Dashboard (`/`)

- **Executive Metrics Grid**: Real-time KPI summaries:
  - Total Published Articles count.
  - AI-Generated Articles count (automatically categorized by slug patterns).
  - Total Client Leads count.
  - Unread / New Leads count.
- **Quick Action Bar**: Direct access to article creation and case study management.
- **Recent Leads Preview**: Displays the 4 latest inquiries with one-click navigation to the full leads inbox.

### C. Rich-Text Article Studio (`/create-post` and `/edit-post/[id]`)

- **TipTap WYSIWYG Editor (`TiptapEditor.tsx`)**:
  - Text formatting: Bold, Italic, Strikethrough, Code.
  - Structural blocks: H1, H2, H3, Blockquotes, Bullet Lists, Ordered Lists.
  - Media & Hyperlinks: Interactive link insertion, image URL embedding.
- **Article Authoring (`/create-post`)**: Title input, live WYSIWYG editor, validation, and direct publishing to the Go backend.
- **Article Editing (`/edit-post/[id]`)**: Preloads existing article content from the Go API and submits updates.
- **Manual AI Trigger**: Dedicated button to trigger the Gemini auto-blogger directly from the UI.

### D. Case Studies Management (`/case-studies`)

- Interface to review, inspect, and update portfolio case studies and technology tags.

### E. Lead Inbox & Operations (`/leads`)

- Interactive dashboard to inspect client inquiries, read project scopes, and review sender contact details.
- Status management workflow buttons to mark inquiries as reviewed or contacted.
- Lead deletion capability to clear test or spam submissions.

### F. Theme Switcher (`ThemeToggle.tsx`)

- Toggle between dark mode (navy/slate palette) and clean light mode.

---

## 4. Frontend Features (`apps/frontend`)

The primary public-facing brand platform, marketing engine, and content hub.

### A. Public Marketing & Showcase Pages

- **Home Landing Page (`/`)**: High-impact marketing layout featuring hero sections, value propositions, client logos, service cards, testimonials, and contact CTAs.
- **Services Showcase (`/services`)**: In-depth presentation of company engineering offerings (Custom Software, SaaS Development, Cloud Architecture, AI Integration).
- **Technologies Overview (`/technologies`)**: Visual breakdown of backend, frontend, cloud, and AI engineering stacks.
- **Portfolio Showcase (`/portfolio`)**: Visual catalog of completed client engineering projects.
- **About Us (`/about`)**: Company history, engineering philosophy, and leadership vision.
- **Legal & Compliance Suite**:
  - Privacy Policy (`/privacy-policy`)
  - Terms of Service (`/terms-of-service`)
  - Security & SLA (`/security-sla`)
  - Refund Policy (`/refund-policy`)

### B. Dynamic Engineering Blog (`/blog` and `/blog/[slug]`)

- **Article Listing (`/blog`)**: Grid of published technical insights with read times, dates, and cover images.
- **Dynamic Post Detail (`/blog/[slug]`)**:
  - Renders complete HTML article body with typography styling (`prose` classes).
  - Fetches data from the Go API with Next.js Incremental Static Regeneration (ISR, `revalidate: 60s`).
  - Static fallback mechanism: Serves curated fallback articles if the Go API is temporarily unreachable.
  - Dynamic SEO Metadata: Generates page titles, descriptions, OpenGraph tags, and publication timestamps on the fly.
  - Image Fallback Handling (`BlogImage.tsx`): Automatically swaps broken or missing images with curated Unsplash photography.

### C. Case Studies Showcase (`/case-studies` and `/case-studies/[slug]`)

- Comprehensive presentation of client success stories.
- Displays engagement length, client quote banners, challenge breakdowns, architecture solutions, technology badges, and quantifiable business outcomes.
- Next/Previous case study navigation links.

### D. Contact Form & Dual-Notification System (`/contact` & `/api/contact`)

- Interactive project inquiry form with client name, email, phone, and project scope inputs.
- Hidden honeypot field to block automated spambots silently.
- **Dual Email Notification via Resend**:
  1. **Customer Confirmation**: Sends a branded HTML auto-reply to the inquirer confirming receipt of their project details.
  2. **Internal Admin Alert**: Sends a high-priority notification email to the OpnixLabs team containing the client's information and project brief.

### E. SEO, Discovery & Telemetry

- **Dynamic Sitemap (`/sitemap.xml` via `sitemap.ts`)**: Automatically lists all core routes and marketing pages.
- **Robots Rules (`/robots.txt` via `robots.ts`)**: Instructs search engine crawlers on indexation policies.
- **Vercel Analytics & Speed Insights**: Real-time Core Web Vitals and user telemetry tracking.

---

## 5. System Interconnection Diagram

```
                       ┌───────────────────────────────┐
                       │        End Users / Web        │
                       └──────────────┬────────────────┘
                                      │
                                      ▼
                       ┌───────────────────────────────┐
                       │         apps/frontend         │
                       │     (Next.js Public Web)      │
                       └──────┬────────────────┬───────┘
                              │                │
            JSON / REST via   │                │ Transactional Emails
            fetch with ISR    │                ▼
                              │   ┌────────────────────────────┐
                              │   │     Resend Email API       │
                              │   └────────────────────────────┘
                              ▼
┌────────────────────────┐  HTTP   ┌───────────────────────────┐
│       apps/admin       ├────────►│       apps/backend        │
│  (Next.js Admin App)   │  CRUD   │     (Go REST API)         │
└────────────────────────┘         └─────────────┬─────────────┘
                                                 │
                     ┌───────────────────────────┼───────────────────────────┐
                     │                           │                           │
                     ▼                           ▼                           ▼
       ┌───────────────────────────┐ ┌──────────────────────┐  ┌─────────────────────────┐
       │   PostgreSQL (Neon DB)    │ │   Google Gemini AI   │  │  Unsplash & Cloudinary  │
       │   (Posts, Leads, Cases)   │ │  (Auto-Blog Engine)  │  │  (Media CDN Pipeline)   │
       └───────────────────────────┘ └──────────────────────┘  └─────────────────────────┘
```
