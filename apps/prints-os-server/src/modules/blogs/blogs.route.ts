import { openapi } from '@orpc/openapi';
import { adminBase, base } from '../../orpc.js';
import {
  blogIdInputSchema,
  blogSchema,
  blogSlugInputSchema,
  createBlogInputSchema,
  deleteBlogOutputSchema,
  listBlogsInputSchema,
  listBlogsOutputSchema,
  scheduleBlogInputSchema,
  updateBlogInputSchema,
} from './blogs.validation.js';
import { createBlog } from './controllers/create-blog.controller.js';
import {
  deleteBlog,
  permanentDeleteBlog,
  restoreBlog,
} from './controllers/delete-blog.controller.js';
import { getBlogById, getBlogBySlug, listBlogs } from './controllers/get-blogs.controller.js';
import { updateBlog } from './controllers/update-blog.controller.js';

const list = base
  .meta(
    openapi({
      method: 'GET',
      path: '/blogs',
      tags: ['Blogs'],
      summary: 'List blogs',
      description:
        'List and filter blog posts with optional status, category, trashed, and search terms.',
    }),
  )
  .input(listBlogsInputSchema)
  .output(listBlogsOutputSchema)
  .handler(async ({ context, input }) => {
    return listBlogs(context.db, input);
  });

const getBySlug = base
  .meta(
    openapi({
      method: 'GET',
      path: '/blogs/slug/{slug}',
      tags: ['Blogs'],
      summary: 'Get a blog by slug',
      description: 'Get a single blog post by slug.',
    }),
  )
  .input(blogSlugInputSchema)
  .output(blogSchema)
  .handler(async ({ context, input }) => {
    return getBlogBySlug(context.db, input.slug);
  });

const getById = base
  .meta(
    openapi({
      method: 'GET',
      path: '/blogs/{id}',
      tags: ['Blogs'],
      summary: 'Get a blog by ID',
      description: 'Get a single blog post by ID. Requires authentication.',
    }),
  )
  .input(blogIdInputSchema)
  .output(blogSchema)
  .handler(async ({ context, input }) => {
    return getBlogById(context.db, input.id);
  });

const create = adminBase
  .meta(
    openapi({
      method: 'POST',
      path: '/blogs',
      successStatus: 201,
      tags: ['Blogs'],
      summary: 'Create a blog post',
      description:
        'Create a new blog post storing Markdown or React content as a string. Requires authentication.',
    }),
  )
  .input(createBlogInputSchema)
  .output(blogSchema)
  .handler(async ({ context, input }) => {
    return createBlog(context.db, input, context.user.id);
  });

const update = adminBase
  .meta(
    openapi({
      method: 'PATCH',
      path: '/blogs/{id}',
      tags: ['Blogs'],
      summary: 'Update a blog post',
      description: 'Partially update a blog post by ID. Requires authentication.',
    }),
  )
  .input(updateBlogInputSchema)
  .output(blogSchema)
  .handler(async ({ context, input }) => {
    return updateBlog(context.db, input);
  });

const schedule = adminBase
  .meta(
    openapi({
      method: 'PATCH',
      path: '/blogs/{id}/schedule',
      tags: ['Blogs'],
      summary: 'Schedule a blog post',
      description: 'Queue a blog post for scheduled publishing. Requires authentication.',
    }),
  )
  .input(scheduleBlogInputSchema)
  .output(blogSchema)
  .handler(async ({ context, input }) => {
    return updateBlog(context.db, {
      id: input.id,
      status: 'scheduled',
      scheduledAt: input.scheduledAt,
    });
  });

const remove = adminBase
  .meta(
    openapi({
      method: 'DELETE',
      path: '/blogs/{id}',
      tags: ['Blogs'],
      summary: 'Move a blog post to trash',
      description: 'Soft-delete a blog post by ID. Requires authentication.',
    }),
  )
  .input(blogIdInputSchema)
  .output(deleteBlogOutputSchema)
  .handler(async ({ context, input }) => {
    return deleteBlog(context.db, input.id);
  });

const restore = adminBase
  .meta(
    openapi({
      method: 'POST',
      path: '/blogs/{id}/restore',
      tags: ['Blogs'],
      summary: 'Restore a trashed blog post',
      description: 'Restore a soft-deleted blog post from trash. Requires authentication.',
    }),
  )
  .input(blogIdInputSchema)
  .output(blogSchema)
  .handler(async ({ context, input }) => {
    return restoreBlog(context.db, input.id);
  });

const permanentRemove = adminBase
  .meta(
    openapi({
      method: 'DELETE',
      path: '/blogs/{id}/permanent',
      tags: ['Blogs'],
      summary: 'Permanently delete a blog post',
      description: 'Permanently remove a blog post from the database. Requires authentication.',
    }),
  )
  .input(blogIdInputSchema)
  .output(deleteBlogOutputSchema)
  .handler(async ({ context, input }) => {
    return permanentDeleteBlog(context.db, input.id);
  });

export const blogs = {
  list,
  getBySlug,
  getById,
  create,
  update,
  schedule,
  remove,
  restore,
  permanentRemove,
};
