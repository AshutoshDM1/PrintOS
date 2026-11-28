import type { Database } from '../../../db/index.js';
import { blog } from '../../../db/schema/blog-schema.js';

const SEED_BLOGS = [
  {
    title: 'Building Resilient Edge APIs with oRPC and Drizzle',
    slug: 'building-resilient-edge-apis-with-orpc-and-drizzle',
    summary:
      'How Opnix Labs combines end-to-end TypeScript RPC contracts with Drizzle ORM and OpenAPI generation for rock-solid backend services.',
    category: 'Engineering',
    status: 'published' as const,
    tags: ['orpc', 'drizzle', 'typescript', 'openapi'],
    contentFormat: 'markdown',
    coverImage:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1600&q=85&auto=format&fit=crop',
    publishedAt: new Date('2026-11-10T09:00:00Z'),
    content: `End-to-end type safety removes an entire class of integration bugs between backend services and frontend clients. When your API contract, database schema, and OpenAPI documentation all derive from the same TypeScript definitions, shipping features becomes dramatically faster.

## Why oRPC + Drizzle

At Opnix Labs, we needed a backend stack that could serve both our internal CRM over typed RPC and our public website over standard REST/OpenAPI without duplicating validation logic.

### Single Source of Truth

Zod schemas validate every incoming request and outgoing response. Because oRPC attaches OpenAPI metadata directly to each procedure, our Swagger documentation and REST endpoints stay 100% synchronized with the TypeScript router.

### Fast Local Iteration

Using \`drizzle-kit push\` during local development keeps PostgreSQL schemas aligned with our TypeScript table definitions. There is no separate code-generation step required before querying new columns.

## Procedure-Level Authentication

Rather than maintaining fragile path allowlists in Express middleware, we separate public and protected procedures at the router level using \`base\` and \`authedBase\`.

### Public vs. Protected Context

Public endpoints—such as listing published blog posts or fetching an article by slug—use \`base\`. Administrative mutations—such as creating, scheduling, or deleting posts—use \`authedBase\`, which verifies the Better Auth session and injects \`context.user\` automatically.

## Error Handling & Observability

Consistent error shapes matter just as much as happy-path types. Every controller throws typed \`ORPCError\` instances with clear HTTP status codes and human-readable messages so clients can handle failures gracefully.

## Conclusion

Combining oRPC, Drizzle ORM, and Better Auth gives our team a cohesive, low-boilerplate backend that scales cleanly across multiple frontend apps.`,
  },
  {
    title: 'Designing High-Signal Studio Dashboards',
    slug: 'designing-high-signal-studio-dashboards',
    summary:
      'Principles we use at Opnix Labs to keep internal CRM tools fast, calm, and legible under heavy data.',
    category: 'Design',
    status: 'published' as const,
    tags: ['design-systems', 'ui', 'crm'],
    contentFormat: 'markdown',
    coverImage:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1600&q=85&auto=format&fit=crop',
    publishedAt: new Date('2026-11-18T14:30:00Z'),
    content: `Internal tools fail when every metric competes for attention at the same visual weight. A high-signal dashboard respects the operator's focus and makes the next action obvious.

## Core Design Principles

When we designed the Opnix Labs CRM, we deliberately stripped away decorative clutter in favor of clear hierarchy, predictable navigation, and calm typography.

### Progressive Disclosure

Tables and list views should stay scannable. Instead of cramming every field into a dense row, we keep the primary view focused on status, title, and timestamps, while pushing deep editing into dedicated views and focused dialogs.

### Consistent Navigation

Every module shares the same breadcrumb structure, header spacing, and action placement. Operators never have to re-learn where primary actions live when switching between Blogs, Leads, or Case Studies.

## Typography & Spacing Discipline

Good spacing replaces heavy divider lines. By capping heading weights at medium and avoiding unnecessary horizontal borders, pages feel lighter and easier to scan during long work sessions.

### Tactile Controls

Custom controls—like our horizontal time scrubber for scheduling posts—give operators immediate, physical feedback without breaking the calm visual language of the workspace.

## Summary

Great internal software feels invisible: it gets out of the way so your team can publish, triage, and ship faster.`,
  },
  {
    title: 'Scaling Next.js Content Platforms with TanStack Query',
    slug: 'scaling-nextjs-content-platforms-with-tanstack-query',
    summary:
      'A practical guide to modular Axios service layers, query key factories, and smooth client-side caching in Next.js App Router.',
    category: 'Architecture',
    status: 'published' as const,
    tags: ['nextjs', 'react-query', 'axios', 'performance'],
    contentFormat: 'markdown',
    coverImage:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1600&q=85&auto=format&fit=crop',
    publishedAt: new Date('2026-11-22T11:00:00Z'),
    content: `Keeping API transport decoupled from UI components makes your frontend easier to test, cache, and evolve. In Next.js App Router, combining static generation with modular data layers gives you both speed and maintainability.

## Key Architectural Patterns

We organize every frontend app around clear boundaries between HTTP transport, caching hooks, and feature modules.

### Dedicated Service Modules

All HTTP calls live in \`src/services/\`. Each domain—such as Blogs or Email—exports a clean service object backed by a configured Axios instance with explicit environment variable checks.

### Typed Query Key Factories

For client-side interactive views, TanStack Query hooks in \`src/hooks/\` wrap our service layer with typed query key factories, making cache invalidation predictable and bug-free.

## Static Generation & ISR for SEO

For public content pages like our journal, we render full HTML on the server using Static Site Generation (SSG) with 10-minute Incremental Static Regeneration (ISR).

### Why Server Components Matter

Search engine crawlers receive complete headings, body copy, and Open Graph metadata on the very first byte—while small client islands handle interactive search, filtering, and Table of Contents highlighting.

## Wrapping Up

A clean separation between services, hooks, and feature modules keeps your Next.js codebase fast for users, legible for developers, and indexable for search engines.`,
  },
  {
    title: 'Zero-Downtime Schema Evolution in PostgreSQL',
    slug: 'zero-downtime-schema-evolution-in-postgresql',
    summary:
      'Draft notes on expand-and-contract migrations, nullable backfills, and safe index creation.',
    category: 'Architecture',
    status: 'draft' as const,
    tags: ['postgresql', 'migrations', 'backend'],
    contentFormat: 'markdown',
    coverImage:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1600&q=85&auto=format&fit=crop',
    publishedAt: null,
    content: `# Zero-Downtime Schema Evolution in PostgreSQL

> Draft outline — expand with production benchmarks before publishing.

## Expand & Contract Checklist

- Add new columns as nullable or with lightweight defaults.
- Backfill in bounded batches to avoid table locks.
- Switch application reads and writes before dropping legacy columns.
`,
  },
];

export const blogSeed = {
  name: 'blogs',
  async clear(db: Database): Promise<void> {
    await db.delete(blog);
  },
  async run(db: Database): Promise<void> {
    await db.insert(blog).values(SEED_BLOGS);
  },
};
