import { randomUUID } from 'node:crypto';
import { defineRelationsPart } from 'drizzle-orm';
import { index, pgEnum, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { user } from './auth-schema.js';

export const blogStatusEnum = pgEnum('blog_status', [
  'draft',
  'scheduled',
  'published',
  'archived',
]);

export const blog = pgTable(
  'blog',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    title: text('title').notNull(),
    slug: text('slug').notNull().unique(),
    summary: text('summary').notNull().default(''),
    content: text('content').notNull(),
    contentFormat: text('content_format').notNull().default('markdown'),
    category: text('category').notNull().default('General'),
    status: blogStatusEnum('status').notNull().default('draft'),
    tags: text('tags').array().notNull().default([]),
    coverImage: text('cover_image'),
    authorId: text('author_id').references(() => user.id, { onDelete: 'set null' }),
    scheduledAt: timestamp('scheduled_at'),
    publishedAt: timestamp('published_at'),
    deletedAt: timestamp('deleted_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index('blog_status_idx').on(table.status),
    index('blog_category_idx').on(table.category),
    index('blog_authorId_idx').on(table.authorId),
    index('blog_scheduledAt_idx').on(table.scheduledAt),
    index('blog_deletedAt_idx').on(table.deletedAt),
    index('blog_createdAt_idx').on(table.createdAt),
  ],
);

export const blogRelations = defineRelationsPart({ blog, user }, (r) => ({
  blog: {
    author: r.one.user({
      from: r.blog.authorId,
      to: r.user.id,
    }),
  },
  user: {
    blogs: r.many.blog({
      from: r.user.id,
      to: r.blog.authorId,
    }),
  },
}));
