import { Queue, Worker } from 'bullmq';
import { and, eq, isNotNull, isNull } from 'drizzle-orm';
import type { Database } from '../../db/index.js';
import { blog } from '../../db/schema.js';
import { createRedisConnection } from '../../lib/redis.js';

export const BLOG_PUBLISH_QUEUE_NAME = 'blog-publish';

export interface BlogPublishJobData {
  blogId: string;
}

const queueConnection = createRedisConnection();

export const blogPublishQueue = new Queue<BlogPublishJobData>(BLOG_PUBLISH_QUEUE_NAME, {
  connection: queueConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: true,
    removeOnFail: {
      count: 50,
    },
  },
});

let workerInstance: Worker<BlogPublishJobData> | null = null;
let workerConnection: ReturnType<typeof createRedisConnection> | null = null;

function getPublishJobId(blogId: string): string {
  return `publish-blog-${blogId}`;
}

/**
 * Enqueues (or replaces) a delayed job to publish a scheduled blog at `scheduledAt`.
 */
export async function scheduleBlogPublishJob(blogId: string, scheduledAt: Date): Promise<void> {
  const jobId = getPublishJobId(blogId);
  const existing = await blogPublishQueue.getJob(jobId);
  if (existing) {
    await existing.remove();
  }

  const delay = Math.max(0, scheduledAt.getTime() - Date.now());
  await blogPublishQueue.add('publish-scheduled-blog', { blogId }, { jobId, delay });
}

/**
 * Cancels any pending publish job for the given blog ID.
 */
export async function cancelBlogPublishJob(blogId: string): Promise<void> {
  const existing = await blogPublishQueue.getJob(getPublishJobId(blogId));
  if (existing) {
    await existing.remove();
  }
}

/**
 * Reconciles all scheduled blogs in Postgres with BullMQ on server startup.
 */
export async function syncScheduledBlogJobs(db: Database): Promise<void> {
  const scheduledRows = await db
    .select({ id: blog.id, scheduledAt: blog.scheduledAt })
    .from(blog)
    .where(and(eq(blog.status, 'scheduled'), isNotNull(blog.scheduledAt), isNull(blog.deletedAt)));

  await Promise.all(
    scheduledRows.map(async (row) => {
      if (!row.scheduledAt) return;
      const existing = await blogPublishQueue.getJob(getPublishJobId(row.id));
      if (!existing) {
        await scheduleBlogPublishJob(row.id, row.scheduledAt);
      }
    }),
  );
}

/**
 * Starts the BullMQ worker that promotes due scheduled blogs to `published`.
 */
export function startBlogPublishWorker(db: Database): Worker<BlogPublishJobData> {
  if (workerInstance) {
    return workerInstance;
  }

  workerConnection = createRedisConnection();
  workerInstance = new Worker<BlogPublishJobData>(
    BLOG_PUBLISH_QUEUE_NAME,
    async (job) => {
      const { blogId } = job.data;
      const [row] = await db.select().from(blog).where(eq(blog.id, blogId)).limit(1);

      if (!row || row.deletedAt !== null || row.status !== 'scheduled') {
        return;
      }

      if (row.scheduledAt && row.scheduledAt.getTime() > Date.now() + 1000) {
        await scheduleBlogPublishJob(row.id, row.scheduledAt);
        return;
      }

      const now = new Date();
      await db
        .update(blog)
        .set({
          status: 'published',
          publishedAt: row.publishedAt ?? now,
          scheduledAt: null,
        })
        .where(and(eq(blog.id, blogId), eq(blog.status, 'scheduled'), isNull(blog.deletedAt)));
    },
    { connection: workerConnection },
  );

  workerInstance.on('failed', (job, err) => {
    console.error(`[blog-publish] Job ${job?.id ?? 'unknown'} failed:`, err);
  });

  return workerInstance;
}

/**
 * Gracefully closes the BullMQ worker, queue, and Redis connections.
 */
export async function stopBlogScheduler(): Promise<void> {
  if (workerInstance) {
    await workerInstance.close();
    workerInstance = null;
  }
  if (workerConnection) {
    await workerConnection.quit();
    workerConnection = null;
  }
  await blogPublishQueue.close();
  await queueConnection.quit();
}
