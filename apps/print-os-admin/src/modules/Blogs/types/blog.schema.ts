import { z } from 'zod';

export const createBlogSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Title must be at least 2 characters')
    .max(200, 'Title must be 200 characters or fewer'),
  slug: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === '' ||
        (value.length >= 2 && value.length <= 200 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)),
      'Slug must be 2–200 chars using lowercase letters, numbers, and hyphens',
    ),
  summary: z.string().trim().max(500, 'Summary must be 500 characters or fewer'),
  category: z
    .string()
    .trim()
    .min(1, 'Category is required')
    .max(80, 'Category must be 80 characters or fewer'),
  tags: z
    .array(z.string().trim().min(1).max(40, 'Each tag must be 40 characters or fewer'))
    .max(20, 'Up to 20 tags allowed'),
  coverImage: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || z.string().url().safeParse(value).success,
      'Cover image must be a valid URL (https://...)',
    ),
});

export type CreateBlogFormValues = z.infer<typeof createBlogSchema>;
