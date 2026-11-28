import { oc } from '@orpc/contract';
import * as z from 'zod';

export const blogStatusSchema = z.enum(['draft', 'scheduled', 'published', 'archived']);
export const blogContentFormatSchema = z.enum(['markdown', 'react']);

export const blogSchema = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  summary: z.string(),
  content: z.string(),
  contentFormat: z.string(),
  category: z.string(),
  status: blogStatusSchema,
  tags: z.array(z.string()),
  coverImage: z.string().nullable(),
  authorId: z.string().nullable(),
  scheduledAt: z.string().nullable(),
  publishedAt: z.string().nullable(),
  deletedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const listBlogsInputSchema = z.object({
  status: blogStatusSchema.optional(),
  category: z.string().trim().min(1).optional(),
  search: z.string().trim().min(1).optional(),
  trashed: z.boolean().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export const listBlogsOutputSchema = z.object({
  items: z.array(blogSchema),
  total: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
  offset: z.number().int().nonnegative(),
});

export const blogIdInputSchema = z.object({
  id: z.string().trim().min(1, 'Blog ID is required'),
});

export const blogSlugInputSchema = z.object({
  slug: z.string().trim().min(1, 'Blog slug is required'),
});

export const createBlogInputSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(200),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must use lowercase letters, numbers, and hyphens')
    .optional(),
  summary: z.string().trim().max(500).default(''),
  content: z.string().default(''),
  contentFormat: blogContentFormatSchema.default('markdown'),
  category: z.string().trim().min(1).max(80).default('General'),
  status: blogStatusSchema.default('draft'),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  coverImage: z.string().trim().url('Cover image must be a valid URL').nullable().optional(),
  scheduledAt: z.string().datetime().nullable().optional(),
});

export const updateBlogInputSchema = z.object({
  id: z.string().trim().min(1, 'Blog ID is required'),
  title: z.string().trim().min(2).max(200).optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must use lowercase letters, numbers, and hyphens')
    .optional(),
  summary: z.string().trim().max(500).optional(),
  content: z.string().trim().min(1, 'Content cannot be empty').optional(),
  contentFormat: blogContentFormatSchema.optional(),
  category: z.string().trim().min(1).max(80).optional(),
  status: blogStatusSchema.optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  coverImage: z.string().trim().url('Cover image must be a valid URL').nullable().optional(),
  scheduledAt: z.string().datetime().nullable().optional(),
});

export const scheduleBlogInputSchema = z.object({
  id: z.string().trim().min(1, 'Blog ID is required'),
  scheduledAt: z.string().datetime('Valid ISO datetime is required'),
});

export const deleteBlogOutputSchema = z.object({
  deleted: z.literal(true),
  id: z.string(),
});

export type BlogDTO = z.infer<typeof blogSchema>;
export type ListBlogsInput = z.infer<typeof listBlogsInputSchema>;
export type CreateBlogInput = z.infer<typeof createBlogInputSchema>;
export type UpdateBlogInput = z.infer<typeof updateBlogInputSchema>;

export const blogsContract = {
  list: oc.input(listBlogsInputSchema).output(listBlogsOutputSchema),
  getBySlug: oc.input(blogSlugInputSchema).output(blogSchema),
  getById: oc.input(blogIdInputSchema).output(blogSchema),
  create: oc.input(createBlogInputSchema).output(blogSchema),
  update: oc.input(updateBlogInputSchema).output(blogSchema),
  schedule: oc.input(scheduleBlogInputSchema).output(blogSchema),
  remove: oc.input(blogIdInputSchema).output(deleteBlogOutputSchema),
  restore: oc.input(blogIdInputSchema).output(blogSchema),
  permanentRemove: oc.input(blogIdInputSchema).output(deleteBlogOutputSchema),
};
