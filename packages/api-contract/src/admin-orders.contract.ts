import { oc } from '@orpc/contract';
import * as z from 'zod';
import { draftIdInputSchema, draftOrderSchema } from './draft.contract.js';
import { orderIdInputSchema, orderSchema, orderStatusSchema } from './order.contract.js';

export const adminDraftSummarySchema = draftOrderSchema.extend({
  userId: z.string(),
  customerName: z.string().nullable(),
  customerEmail: z.string().nullable(),
});

export const adminListDraftsInputSchema = z.object({
  customerId: z.string().trim().min(1).optional(),
});

export const adminListDraftsOutputSchema = z.object({
  items: z.array(adminDraftSummarySchema),
});

export const adminOrderSortBySchema = z.enum([
  'createdAt',
  'updatedAt',
  'orderNumber',
  'total',
  'status',
]);

export const adminOrderSortOrderSchema = z.enum(['asc', 'desc']);

export const adminListOrdersInputSchema = z.object({
  search: z.string().trim().min(1).optional(),
  status: orderStatusSchema.optional(),
  customerId: z.string().trim().min(1).optional(),
  categorySlug: z.string().trim().min(1).optional(),
  productSlug: z.string().trim().min(1).optional(),
  dateFrom: z.string().trim().min(1).optional(),
  dateTo: z.string().trim().min(1).optional(),
  sortBy: adminOrderSortBySchema.default('createdAt'),
  sortOrder: adminOrderSortOrderSchema.default('desc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const adminOrderSummarySchema = orderSchema.extend({
  userId: z.string(),
  customerName: z.string().nullable(),
  customerEmail: z.string().nullable(),
});

export const adminListOrdersOutputSchema = z.object({
  items: z.array(adminOrderSummarySchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
});

export const adminArtworkSignedUrlOutputSchema = z.object({
  url: z.string(),
  fileName: z.string(),
  mimeType: z.string(),
});

export const adminPublishProofInputSchema = z.object({
  draftId: z.string().trim().min(1, 'Draft ID is required'),
  previewNote: z.string().trim().max(1000).optional(),
});

export const adminUpdateOrderStatusInputSchema = z.object({
  orderId: z.string().trim().min(1, 'Order ID is required'),
  status: orderStatusSchema,
});

export const adminOrdersContract = {
  listDrafts: oc.input(adminListDraftsInputSchema).output(adminListDraftsOutputSchema),
  getArtworkSignedUrl: oc.input(draftIdInputSchema).output(adminArtworkSignedUrlOutputSchema),
  publishProof: oc.input(adminPublishProofInputSchema).output(draftOrderSchema),
  listOrders: oc.input(adminListOrdersInputSchema).output(adminListOrdersOutputSchema),
  updateOrderStatus: oc.input(adminUpdateOrderStatusInputSchema).output(orderSchema),
  confirmTestPayment: oc.input(orderIdInputSchema).output(orderSchema),
};

export type AdminDraftSummaryDTO = z.infer<typeof adminDraftSummarySchema>;
export type AdminListDraftsInput = z.input<typeof adminListDraftsInputSchema>;
export type AdminListDraftsOutput = z.infer<typeof adminListDraftsOutputSchema>;
export type AdminOrderSortBy = z.infer<typeof adminOrderSortBySchema>;
export type AdminOrderSortOrder = z.infer<typeof adminOrderSortOrderSchema>;
export type AdminListOrdersInput = z.input<typeof adminListOrdersInputSchema>;
export type AdminOrderSummaryDTO = z.infer<typeof adminOrderSummarySchema>;
export type AdminListOrdersOutput = z.infer<typeof adminListOrdersOutputSchema>;
export type AdminArtworkSignedUrlOutput = z.infer<typeof adminArtworkSignedUrlOutputSchema>;
export type AdminPublishProofInput = z.infer<typeof adminPublishProofInputSchema>;
export type AdminUpdateOrderStatusInput = z.infer<typeof adminUpdateOrderStatusInputSchema>;
