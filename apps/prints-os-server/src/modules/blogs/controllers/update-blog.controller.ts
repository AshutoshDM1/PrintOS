import { ORPCError } from '@orpc/server';
import { eq } from 'drizzle-orm';
import type { Database } from '../../../db/index.js';
import { blog } from '../../../db/schema.js';
import type { BlogDTO, UpdateBlogInput } from '../blogs.validation.js';
import { cancelBlogPublishJob, scheduleBlogPublishJob } from '../blog-scheduler.queue.js';
import { ensureSlugAvailable, serializeBlog } from './blog.helpers.js';

export async function updateBlog(db: Database, input: UpdateBlogInput): Promise<BlogDTO> {
  const [existing] = await db.select().from(blog).where(eq(blog.id, input.id)).limit(1);
  if (!existing) {
    throw new ORPCError('NOT_FOUND', { message: `Blog "${input.id}" not found.` });
  }

  const updates: Partial<typeof blog.$inferInsert> = {};

  if (input.title !== undefined) updates.title = input.title;
  if (input.summary !== undefined) updates.summary = input.summary;
  if (input.content !== undefined) updates.content = input.content;
  if (input.contentFormat !== undefined) updates.contentFormat = input.contentFormat;
  if (input.category !== undefined) updates.category = input.category;
  if (input.tags !== undefined) updates.tags = input.tags;
  if (input.coverImage !== undefined) updates.coverImage = input.coverImage;

  if (input.slug !== undefined && input.slug !== existing.slug) {
    await ensureSlugAvailable(db, input.slug);
    updates.slug = input.slug;
  }

  if (input.status !== undefined) {
    updates.status = input.status;
    if (input.status === 'published' && !existing.publishedAt) {
      updates.publishedAt = new Date();
    }
    if (input.status !== 'scheduled' && input.scheduledAt === undefined) {
      updates.scheduledAt = null;
    }
  }

  if (input.scheduledAt !== undefined) {
    updates.scheduledAt = input.scheduledAt ? new Date(input.scheduledAt) : null;
  }

  if (Object.keys(updates).length === 0) {
    return serializeBlog(existing);
  }

  const [updated] = await db.update(blog).set(updates).where(eq(blog.id, input.id)).returning();

  if (!updated) {
    throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Failed to update blog.' });
  }

  if (updated.status === 'scheduled' && updated.scheduledAt && !updated.deletedAt) {
    await scheduleBlogPublishJob(updated.id, updated.scheduledAt);
  } else if (existing.status === 'scheduled') {
    await cancelBlogPublishJob(updated.id);
  }

  return serializeBlog(updated);
}
