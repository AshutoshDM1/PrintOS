import { ORPCError } from '@orpc/server';
import { eq } from 'drizzle-orm';
import type { Database } from '../../../db/index.js';
import { blog } from '../../../db/schema.js';
import type { BlogDTO } from '../blogs.validation.js';
import { cancelBlogPublishJob, scheduleBlogPublishJob } from '../blog-scheduler.queue.js';
import { serializeBlog } from './blog.helpers.js';

export async function deleteBlog(db: Database, id: string) {
  const [softDeleted] = await db
    .update(blog)
    .set({ deletedAt: new Date() })
    .where(eq(blog.id, id))
    .returning({ id: blog.id });

  if (!softDeleted) {
    throw new ORPCError('NOT_FOUND', { message: `Blog "${id}" not found.` });
  }

  await cancelBlogPublishJob(softDeleted.id);
  return { deleted: true as const, id: softDeleted.id };
}

export async function restoreBlog(db: Database, id: string): Promise<BlogDTO> {
  const [restored] = await db
    .update(blog)
    .set({ deletedAt: null })
    .where(eq(blog.id, id))
    .returning();

  if (!restored) {
    throw new ORPCError('NOT_FOUND', { message: `Blog "${id}" not found.` });
  }

  if (restored.status === 'scheduled' && restored.scheduledAt) {
    await scheduleBlogPublishJob(restored.id, restored.scheduledAt);
  }

  return serializeBlog(restored);
}

export async function permanentDeleteBlog(db: Database, id: string) {
  const [deleted] = await db.delete(blog).where(eq(blog.id, id)).returning({ id: blog.id });
  if (!deleted) {
    throw new ORPCError('NOT_FOUND', { message: `Blog "${id}" not found.` });
  }

  await cancelBlogPublishJob(deleted.id);
  return { deleted: true as const, id: deleted.id };
}
