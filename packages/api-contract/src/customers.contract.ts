import { oc } from '@orpc/contract';
import * as z from 'zod';
import { draftOrderStatusSchema, proofVersionStatusSchema } from './draft.contract.js';
import { orderStatusSchema } from './order.contract.js';

export const customerAddressSchema = z.object({
  id: z.string(),
  userId: z.string(),
  label: z.string(),
  line1: z.string(),
  line2: z.string().nullable(),
  city: z.string(),
  state: z.string(),
  postalCode: z.string(),
  country: z.string(),
  isDefault: z.boolean(),
});

export const customerNoteSchema = z.object({
  id: z.string(),
  userId: z.string(),
  note: z.string(),
  createdBy: z.string(),
  createdByName: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const customerSummarySchema = z.object({
  userId: z.string(),
  email: z.string(),
  name: z.string(),
  fullName: z.string(),
  companyName: z.string().nullable(),
  phone: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const customerOrderSummarySchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  draftOrderId: z.string(),
  productName: z.string(),
  categorySlug: z.string(),
  productSlug: z.string(),
  quantity: z.number().int().positive(),
  total: z.number().nonnegative(),
  currency: z.string(),
  status: orderStatusSchema,
  paymentProvider: z.string(),
  paidAt: z.string().nullable(),
  createdAt: z.string(),
});

export const customerDraftSummarySchema = z.object({
  id: z.string(),
  productName: z.string(),
  categorySlug: z.string(),
  productSlug: z.string(),
  quantity: z.number().int().positive(),
  total: z.number().nonnegative(),
  currency: z.string(),
  status: draftOrderStatusSchema,
  latestProofStatus: proofVersionStatusSchema.nullable(),
  latestProofVersion: z.number().int().positive().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const customerOrderStatsSchema = z.object({
  totalOrders: z.number().int().nonnegative(),
  totalDrafts: z.number().int().nonnegative(),
  totalSpent: z.number().nonnegative(),
  currency: z.string(),
});

export const customerDetailSchema = customerSummarySchema.extend({
  addresses: z.array(customerAddressSchema),
  notes: z.array(customerNoteSchema),
  orders: z.array(customerOrderSummarySchema),
  drafts: z.array(customerDraftSummarySchema),
  orderStats: customerOrderStatsSchema,
});

export const listCustomersInputSchema = z.object({
  search: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const listCustomersOutputSchema = z.object({
  items: z.array(customerSummarySchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
});

export const customerIdInputSchema = z.object({
  id: z.string().trim().min(1, 'Customer ID is required'),
});

export const addCustomerNoteInputSchema = z.object({
  id: z.string().trim().min(1, 'Customer ID is required'),
  note: z.string().trim().min(1, 'Note cannot be empty').max(4000),
});

export const customerProfileMeSchema = customerSummarySchema.extend({
  avatarUrl: z.string().nullable(),
  addresses: z.array(customerAddressSchema),
  stats: z.object({
    totalOrders: z.number().int().nonnegative(),
    totalDrafts: z.number().int().nonnegative(),
  }),
});

export const updateCustomerProfileInputSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(120),
  companyName: z.string().trim().max(160).nullable().optional(),
  phone: z.string().trim().max(40).nullable().optional(),
});

export const createCustomerAddressInputSchema = z.object({
  label: z.string().trim().min(1, 'Address label is required').max(60),
  line1: z.string().trim().min(1, 'Address line 1 is required').max(200),
  line2: z.string().trim().max(200).nullable().optional(),
  city: z.string().trim().min(1, 'City is required').max(100),
  state: z.string().trim().min(1, 'State is required').max(100),
  postalCode: z.string().trim().min(1, 'Postal code is required').max(24),
  country: z.string().trim().min(1, 'Country is required').max(100),
  isDefault: z.boolean().optional().default(false),
});

export const deleteCustomerAddressInputSchema = z.object({
  addressId: z.string().trim().min(1, 'Address ID is required'),
});

export const deleteCustomerAddressOutputSchema = z.object({
  success: z.boolean(),
});

export const customersContract = {
  list: oc.input(listCustomersInputSchema).output(listCustomersOutputSchema),
  getById: oc.input(customerIdInputSchema).output(customerDetailSchema),
  addNote: oc.input(addCustomerNoteInputSchema).output(customerNoteSchema),
};

export type CustomerAddressDTO = z.infer<typeof customerAddressSchema>;
export type CustomerNoteDTO = z.infer<typeof customerNoteSchema>;
export type CustomerOrderSummaryDTO = z.infer<typeof customerOrderSummarySchema>;
export type CustomerDraftSummaryDTO = z.infer<typeof customerDraftSummarySchema>;
export type CustomerOrderStatsDTO = z.infer<typeof customerOrderStatsSchema>;
export type CustomerSummaryDTO = z.infer<typeof customerSummarySchema>;
export type CustomerDetailDTO = z.infer<typeof customerDetailSchema>;
export type CustomerProfileMeDTO = z.infer<typeof customerProfileMeSchema>;
export type UpdateCustomerProfileInput = z.infer<typeof updateCustomerProfileInputSchema>;
export type CreateCustomerAddressInput = z.infer<typeof createCustomerAddressInputSchema>;
export type ListCustomersInput = z.infer<typeof listCustomersInputSchema>;
export type ListCustomersOutput = z.infer<typeof listCustomersOutputSchema>;
export type AddCustomerNoteInput = z.infer<typeof addCustomerNoteInputSchema>;
