import { oc } from '@orpc/contract';
import * as z from 'zod';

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

export const customerDetailSchema = customerSummarySchema.extend({
  addresses: z.array(customerAddressSchema),
  notes: z.array(customerNoteSchema),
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

export const customersContract = {
  list: oc.input(listCustomersInputSchema).output(listCustomersOutputSchema),
  getById: oc.input(customerIdInputSchema).output(customerDetailSchema),
  addNote: oc.input(addCustomerNoteInputSchema).output(customerNoteSchema),
};

export type CustomerAddressDTO = z.infer<typeof customerAddressSchema>;
export type CustomerNoteDTO = z.infer<typeof customerNoteSchema>;
export type CustomerSummaryDTO = z.infer<typeof customerSummarySchema>;
export type CustomerDetailDTO = z.infer<typeof customerDetailSchema>;
export type ListCustomersInput = z.infer<typeof listCustomersInputSchema>;
export type ListCustomersOutput = z.infer<typeof listCustomersOutputSchema>;
export type AddCustomerNoteInput = z.infer<typeof addCustomerNoteInputSchema>;
