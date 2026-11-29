import { oc } from '@orpc/contract';
import * as z from 'zod';

export const categoryStatusSchema = z.enum(['active', 'coming_soon']);
export const productStatusSchema = z.enum(['active', 'coming_soon', 'archived']);

export const catalogCategorySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  tagline: z.string(),
  description: z.string(),
  specs: z.string(),
  status: categoryStatusSchema,
  sortOrder: z.number().int().nonnegative(),
});

export const productOptionValueSchema = z.object({
  id: z.string(),
  value: z.string(),
  label: z.string(),
  isDefault: z.boolean(),
  sortOrder: z.number().int().nonnegative(),
});

export const productOptionGroupSchema = z.object({
  id: z.string(),
  key: z.string(),
  label: z.string(),
  description: z.string().nullable(),
  required: z.boolean(),
  sortOrder: z.number().int().nonnegative(),
  values: z.array(productOptionValueSchema),
});

export const catalogProductSummarySchema = z.object({
  id: z.string(),
  categoryId: z.string(),
  categorySlug: z.string(),
  slug: z.string(),
  name: z.string(),
  tagline: z.string(),
  description: z.string(),
  status: productStatusSchema,
  isSampleData: z.boolean(),
  minQuantity: z.number().int().positive(),
  maxQuantity: z.number().int().positive(),
});

export const catalogProductDetailSchema = catalogProductSummarySchema.extend({
  constraintsNote: z.string().nullable(),
  optionGroups: z.array(productOptionGroupSchema),
});

export const listCategoriesOutputSchema = z.object({
  items: z.array(catalogCategorySchema),
});

export const getCategoryInputSchema = z.object({
  categorySlug: z.string().trim().min(1, 'Category slug is required'),
});

export const getCategoryOutputSchema = z.object({
  category: catalogCategorySchema,
  products: z.array(catalogProductSummarySchema),
});

export const getProductInputSchema = z.object({
  categorySlug: z.string().trim().min(1, 'Category slug is required'),
  productSlug: z.string().trim().min(1, 'Product slug is required'),
});

export const catalogContract = {
  listCategories: oc.output(listCategoriesOutputSchema),
  getCategoryWithProducts: oc.input(getCategoryInputSchema).output(getCategoryOutputSchema),
  getProductBySlug: oc.input(getProductInputSchema).output(catalogProductDetailSchema),
};

export type CategoryStatus = z.infer<typeof categoryStatusSchema>;
export type ProductStatus = z.infer<typeof productStatusSchema>;
export type CatalogCategoryDTO = z.infer<typeof catalogCategorySchema>;
export type ProductOptionValueDTO = z.infer<typeof productOptionValueSchema>;
export type ProductOptionGroupDTO = z.infer<typeof productOptionGroupSchema>;
export type CatalogProductSummaryDTO = z.infer<typeof catalogProductSummarySchema>;
export type CatalogProductDetailDTO = z.infer<typeof catalogProductDetailSchema>;
export type ListCategoriesOutput = z.infer<typeof listCategoriesOutputSchema>;
export type GetCategoryInput = z.infer<typeof getCategoryInputSchema>;
export type GetCategoryOutput = z.infer<typeof getCategoryOutputSchema>;
export type GetProductInput = z.infer<typeof getProductInputSchema>;
