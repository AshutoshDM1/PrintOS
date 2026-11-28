import { ORPCError } from '@orpc/server';
import { and, asc, count, desc, eq, ilike, isNotNull, isNull, or, type SQL } from 'drizzle-orm';
import type { Database } from '../../../db/index.js';
import { blog } from '../../../db/schema.js';
import type { BlogDTO, ListBlogsInput } from '../blogs.validation.js';
import { serializeBlog } from './blog.helpers.js';

export async function listBlogs(db: Database, input: ListBlogsInput) {
  const filters: SQL[] = [input.trashed ? isNotNull(blog.deletedAt) : isNull(blog.deletedAt)];

  if (input.status) {
    filters.push(eq(blog.status, input.status));
  }
  if (input.category) {
    filters.push(eq(blog.category, input.category));
  }
  if (input.search) {
    const pattern = `%${input.search}%`;
    const searchCondition = or(
      ilike(blog.title, pattern),
      ilike(blog.summary, pattern),
      ilike(blog.category, pattern),
    );
    if (searchCondition) {
      filters.push(searchCondition);
    }
  }

  const whereClause = filters.length > 0 ? and(...filters) : undefined;

  const [rows, totalRows] = await Promise.all([
    db
      .select()
      .from(blog)
      .where(whereClause)
      .orderBy(input.status === 'scheduled' ? asc(blog.scheduledAt) : desc(blog.updatedAt))
      .limit(input.limit)
      .offset(input.offset),
    db.select({ value: count() }).from(blog).where(whereClause),
  ]);

  return {
    items: rows.map(serializeBlog),
    total: Number(totalRows[0]?.value ?? 0),
    limit: input.limit,
    offset: input.offset,
  };
}

export async function getBlogById(db: Database, id: string): Promise<BlogDTO> {
  const [row] = await db.select().from(blog).where(eq(blog.id, id)).limit(1);
  if (!row) {
    throw new ORPCError('NOT_FOUND', { message: `Blog "${id}" not found.` });
  }
  return serializeBlog(row);
}

export async function getBlogBySlug(db: Database, slug: string): Promise<BlogDTO> {
  const [row] = await db.select().from(blog).where(eq(blog.slug, slug)).limit(1);
  if (!row) {
    throw new ORPCError('NOT_FOUND', { message: `Blog with slug "${slug}" not found.` });
  }
  return serializeBlog(row);
}
