import { oc } from '@orpc/contract';
import * as z from 'zod';
import { draftIdInputSchema, draftOrderSchema } from './draft.contract.js';
import {
  listOrdersOutputSchema,
  orderIdInputSchema,
  orderSchema,
  orderStatusSchema,
} from './order.contract.js';

export const adminDraftSummarySchema = draftOrderSchema.extend({
  userId: z.string(),
});

export const adminListDraftsOutputSchema = z.object({
  items: z.array(adminDraftSummarySchema),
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
  listDrafts: oc.output(adminListDraftsOutputSchema),
  getArtworkSignedUrl: oc.input(draftIdInputSchema).output(adminArtworkSignedUrlOutputSchema),
  publishProof: oc.input(adminPublishProofInputSchema).output(draftOrderSchema),
  listOrders: oc.output(listOrdersOutputSchema),
  updateOrderStatus: oc.input(adminUpdateOrderStatusInputSchema).output(orderSchema),
  confirmTestPayment: oc.input(orderIdInputSchema).output(orderSchema),
};

export type AdminDraftSummaryDTO = z.infer<typeof adminDraftSummarySchema>;
export type AdminListDraftsOutput = z.infer<typeof adminListDraftsOutputSchema>;
export type AdminArtworkSignedUrlOutput = z.infer<typeof adminArtworkSignedUrlOutputSchema>;
export type AdminPublishProofInput = z.infer<typeof adminPublishProofInputSchema>;
export type AdminUpdateOrderStatusInput = z.infer<typeof adminUpdateOrderStatusInputSchema>;
