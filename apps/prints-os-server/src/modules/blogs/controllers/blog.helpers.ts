import { randomUUID } from 'node:crypto';
import { ORPCError } from '@orpc/server';
import { eq } from 'drizzle-orm';
import type { Database } from '../../../db/index.js';
import { blog } from '../../../db/schema.js';
import type { BlogDTO } from '../blogs.validation.js';

export type BlogRow = typeof blog.$inferSelect;

export function serializeBlog(row: BlogRow): BlogDTO {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    content: row.content,
    contentFormat: row.contentFormat,
    category: row.category,
    status: row.status,
    tags: row.tags,
    coverImage: row.coverImage,
    authorId: row.authorId,
    scheduledAt: row.scheduledAt ? row.scheduledAt.toISOString() : null,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    deletedAt: row.deletedAt ? row.deletedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function slugifyTitle(title: string): string {
  const normalized = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return normalized || `post-${randomUUID().slice(0, 8)}`;
}

export async function ensureSlugAvailable(db: Database, slug: string): Promise<void> {
  const existing = await db.select({ id: blog.id }).from(blog).where(eq(blog.slug, slug)).limit(1);

  if (existing.length > 0) {
    throw new ORPCError('CONFLICT', {
      message: `A blog with slug "${slug}" already exists.`,
    });
  }
}

export async function resolveUniqueSlug(
  db: Database,
  requestedSlug?: string,
  title?: string,
): Promise<string> {
  if (requestedSlug) {
    await ensureSlugAvailable(db, requestedSlug);
    return requestedSlug;
  }

  const baseSlug = slugifyTitle(title ?? '');
  const existing = await db
    .select({ id: blog.id })
    .from(blog)
    .where(eq(blog.slug, baseSlug))
    .limit(1);

  return existing.length === 0 ? baseSlug : `${baseSlug}-${randomUUID().slice(0, 6)}`;
}
