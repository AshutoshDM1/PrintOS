import { oc } from '@orpc/contract';
import * as z from 'zod';
import { draftOrderSchema } from './draft.contract.js';
import { quoteBreakdownSchema, selectedOptionSnapshotSchema } from './quote.contract.js';

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().min(7, 'Valid phone number is required').max(20),
  line1: z.string().trim().min(3, 'Street address is required').max(200),
  line2: z.string().trim().max(200).optional().default(''),
  city: z.string().trim().min(2, 'City is required').max(100),
  state: z.string().trim().min(2, 'State is required').max(100),
  postalCode: z.string().trim().min(4, 'Postal code is required').max(20),
  country: z.string().trim().min(2, 'Country is required').max(100).default('India'),
});

export const orderStatusSchema = z.enum([
  'awaiting_payment',
  'paid',
  'payment_failed',
  'in_production',
  'shipped',
  'completed',
  'cancelled',
]);

export const orderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  draftOrderId: z.string(),
  quoteId: z.string(),
  artworkId: z.string(),
  artworkFileName: z.string(),
  productId: z.string(),
  categorySlug: z.string(),
  productSlug: z.string(),
  productName: z.string(),
  quantity: z.number().int().positive(),
  selectedOptions: z.array(selectedOptionSnapshotSchema),
  breakdown: quoteBreakdownSchema,
  shippingAddress: shippingAddressSchema,
  status: orderStatusSchema,
  paymentProvider: z.string(),
  providerOrderId: z.string().nullable(),
  paidAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const startCheckoutInputSchema = z.object({
  draftId: z.string().trim().min(1, 'Draft ID is required'),
  shippingAddress: shippingAddressSchema,
});

export const checkoutSessionSchema = z.object({
  order: orderSchema,
  paymentMode: z.enum(['razorpay_test', 'test_webhook']),
  providerOrderId: z.string(),
  amount: z.number().nonnegative(),
  currency: z.string(),
  razorpayKeyId: z.string().nullable(),
});

export const orderIdInputSchema = z.object({
  orderId: z.string().trim().min(1, 'Order ID is required'),
});

export const verifyRazorpayPaymentInputSchema = z.object({
  orderId: z.string().trim().min(1, 'Order ID is required'),
  razorpayOrderId: z.string().trim().min(1, 'Razorpay order ID is required'),
  razorpayPaymentId: z.string().trim().min(1, 'Razorpay payment ID is required'),
  razorpaySignature: z.string().trim().min(1, 'Razorpay signature is required'),
});

export const listOrdersOutputSchema = z.object({
  items: z.array(orderSchema),
});

export const orderContract = {
  startCheckout: oc.input(startCheckoutInputSchema).output(checkoutSessionSchema),
  verifyPayment: oc.input(verifyRazorpayPaymentInputSchema).output(orderSchema),
  listOrders: oc.output(listOrdersOutputSchema),
  getOrder: oc.input(orderIdInputSchema).output(orderSchema),
  reorder: oc.input(orderIdInputSchema).output(draftOrderSchema),
};

export type ShippingAddressDTO = z.infer<typeof shippingAddressSchema>;
export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type OrderDTO = z.infer<typeof orderSchema>;
export type StartCheckoutInput = z.infer<typeof startCheckoutInputSchema>;
export type VerifyRazorpayPaymentInput = z.infer<typeof verifyRazorpayPaymentInputSchema>;
export type CheckoutSessionDTO = z.infer<typeof checkoutSessionSchema>;
export type ListOrdersOutput = z.infer<typeof listOrdersOutputSchema>;
