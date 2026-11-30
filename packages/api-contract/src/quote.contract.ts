import { oc } from '@orpc/contract';
import * as z from 'zod';

export const customDimensionsSchema = z.object({
  width: z.coerce.number().positive('Width must be positive').max(2000),
  height: z.coerce.number().positive('Height must be positive').max(2000),
  unit: z.enum(['mm', 'in']).default('in'),
});

export const orientationSchema = z.enum(['portrait', 'landscape']);

export const createQuoteInputSchema = z.object({
  categorySlug: z.string().trim().min(1, 'Category slug is required'),
  productSlug: z.string().trim().min(1, 'Product slug is required'),
  quantity: z.coerce.number().int().positive('Quantity must be a positive integer'),
  selectedOptions: z.record(z.string().trim().min(1), z.string().trim().min(1)),
  customDimensions: customDimensionsSchema.optional(),
  orientation: orientationSchema.optional(),
});

export const selectedOptionSnapshotSchema = z.object({
  groupKey: z.string(),
  groupLabel: z.string(),
  value: z.string(),
  label: z.string(),
});

export const quoteBreakdownSchema = z.object({
  unitPrice: z.number().nonnegative(),
  subtotal: z.number().nonnegative(),
  discountPercent: z.number().min(0).max(100),
  discountAmount: z.number().nonnegative(),
  discountLabel: z.string().nullable(),
  taxableAmount: z.number().nonnegative(),
  taxRate: z.number().min(0).max(1),
  taxAmount: z.number().nonnegative(),
  total: z.number().nonnegative(),
  currency: z.string(),
  isSamplePricing: z.boolean(),
});

export const quoteSnapshotSchema = z.object({
  quoteId: z.string(),
  productId: z.string(),
  categorySlug: z.string(),
  productSlug: z.string(),
  productName: z.string(),
  quantity: z.number().int().positive(),
  selectedOptions: z.array(selectedOptionSnapshotSchema),
  breakdown: quoteBreakdownSchema,
  createdAt: z.string(),
  expiresAt: z.string(),
});

export const getQuoteByIdInputSchema = z.object({
  quoteId: z.string().trim().min(1, 'Quote ID is required'),
});

export const quoteContract = {
  create: oc.input(createQuoteInputSchema).output(quoteSnapshotSchema),
  getById: oc.input(getQuoteByIdInputSchema).output(quoteSnapshotSchema),
};

export type CreateQuoteInput = z.infer<typeof createQuoteInputSchema>;
export type SelectedOptionSnapshotDTO = z.infer<typeof selectedOptionSnapshotSchema>;
export type QuoteBreakdownDTO = z.infer<typeof quoteBreakdownSchema>;
export type QuoteSnapshotDTO = z.infer<typeof quoteSnapshotSchema>;
export type GetQuoteByIdInput = z.infer<typeof getQuoteByIdInputSchema>;
