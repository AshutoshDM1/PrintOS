import { ORPCError } from '@orpc/server';
import type { Database } from '../../../db/index.js';
import { blog } from '../../../db/schema.js';
import type { BlogDTO, CreateBlogInput } from '../blogs.validation.js';
import { scheduleBlogPublishJob } from '../blog-scheduler.queue.js';
import { resolveUniqueSlug, serializeBlog } from './blog.helpers.js';

export async function createBlog(
  db: Database,
  input: CreateBlogInput,
  authorId: string,
): Promise<BlogDTO> {
  const slug = await resolveUniqueSlug(db, input.slug, input.title);
  const now = new Date();

  const [created] = await db
    .insert(blog)
    .values({
      title: input.title,
      slug,
      summary: input.summary,
      content: input.content,
      contentFormat: input.contentFormat,
      category: input.category,
      status: input.status,
      tags: input.tags,
      coverImage: input.coverImage ?? null,
      authorId,
      scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
      publishedAt: input.status === 'published' ? now : null,
    })
    .returning();

  if (!created) {
    throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Failed to create blog.' });
  }

  if (created.status === 'scheduled' && created.scheduledAt) {
    await scheduleBlogPublishJob(created.id, created.scheduledAt);
  }

  return serializeBlog(created);
}
