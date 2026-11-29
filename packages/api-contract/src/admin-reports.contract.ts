import { oc } from '@orpc/contract';
import * as z from 'zod';
import { orderStatusSchema, shippingAddressSchema } from './order.contract.js';
import { quoteBreakdownSchema, selectedOptionSnapshotSchema } from './quote.contract.js';

export const adminOverviewInputSchema = z.object({
  dateFrom: z.string().trim().min(1).optional(),
  dateTo: z.string().trim().min(1).optional(),
});

export const categoryThroughputSchema = z.object({
  categorySlug: z.string(),
  orderCount: z.number().int().nonnegative(),
  revenue: z.number().nonnegative(),
});

export const statusAgeingSchema = z.object({
  status: orderStatusSchema,
  count: z.number().int().nonnegative(),
  oldestOrderAt: z.string().nullable(),
});

export const dailyOrderMetricSchema = z.object({
  date: z.string(),
  orders: z.number().int().nonnegative(),
  revenue: z.number().nonnegative(),
});

export const adminOverviewOutputSchema = z.object({
  dateRange: z.object({
    dateFrom: z.string().nullable(),
    dateTo: z.string().nullable(),
  }),
  currency: z.string(),
  totals: z.object({
    totalOrders: z.number().int().nonnegative(),
    paidOrders: z.number().int().nonnegative(),
    inProductionOrders: z.number().int().nonnegative(),
    completedOrders: z.number().int().nonnegative(),
    cancelledOrders: z.number().int().nonnegative(),
    totalRevenue: z.number().nonnegative(),
    averageOrderValue: z.number().nonnegative(),
  }),
  byCategory: z.array(categoryThroughputSchema),
  byStatus: z.array(statusAgeingSchema),
  dailySeries: z.array(dailyOrderMetricSchema),
});

export const searchArchiveInputSchema = z.object({
  search: z.string().trim().min(1).optional(),
  categorySlug: z.string().trim().min(1).optional(),
  dateFrom: z.string().trim().min(1).optional(),
  dateTo: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const archivedJobItemSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  userId: z.string(),
  customerName: z.string().nullable(),
  customerEmail: z.string().nullable(),
  draftOrderId: z.string(),
  productId: z.string(),
  categorySlug: z.string(),
  productSlug: z.string(),
  productName: z.string(),
  quantity: z.number().int().positive(),
  artworkFileName: z.string(),
  selectedOptions: z.array(selectedOptionSnapshotSchema),
  breakdown: quoteBreakdownSchema,
  shippingAddress: shippingAddressSchema,
  approvedProofVersionNumber: z.number().int().positive().nullable(),
  approvedProofFileName: z.string().nullable(),
  productionArtifactCount: z.number().int().nonnegative(),
  completedAt: z.string(),
  createdAt: z.string(),
});

export const searchArchiveOutputSchema = z.object({
  items: z.array(archivedJobItemSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
});

export const adminReportsContract = {
  getOverview: oc.input(adminOverviewInputSchema).output(adminOverviewOutputSchema),
  searchArchive: oc.input(searchArchiveInputSchema).output(searchArchiveOutputSchema),
};

export type AdminOverviewInput = z.input<typeof adminOverviewInputSchema>;
export type AdminOverviewOutput = z.infer<typeof adminOverviewOutputSchema>;
export type SearchArchiveInput = z.input<typeof searchArchiveInputSchema>;
export type ArchivedJobItemDTO = z.infer<typeof archivedJobItemSchema>;
export type SearchArchiveOutput = z.infer<typeof searchArchiveOutputSchema>;
