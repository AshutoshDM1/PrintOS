import type { QuoteBreakdown, SelectedOptionSnapshot } from '../Quote/quote.type';

export type OrderStatus =
  | 'awaiting_payment'
  | 'paid'
  | 'payment_failed'
  | 'in_production'
  | 'shipped'
  | 'completed'
  | 'cancelled';

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  draftOrderId: string;
  quoteId: string;
  artworkId: string;
  artworkFileName: string;
  productId: string;
  categorySlug: string;
  productSlug: string;
  productName: string;
  quantity: number;
  selectedOptions: SelectedOptionSnapshot[];
  breakdown: QuoteBreakdown;
  shippingAddress: ShippingAddress;
  status: OrderStatus;
  paymentProvider: string;
  providerOrderId: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StartCheckoutPayload {
  draftId: string;
  shippingAddress: ShippingAddress;
}

export interface CheckoutSession {
  order: OrderRecord;
  paymentMode: 'razorpay_test' | 'test_webhook';
  providerOrderId: string;
  amount: number;
  currency: string;
  razorpayKeyId: string | null;
}

export interface VerifyPaymentPayload {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface ListOrdersResponse {
  items: OrderRecord[];
}
