import axios from 'axios';
import { ServerBackend } from '../apiClient';
import type { DraftOrder } from '../Draft/draft.type';
import type {
  CheckoutSession,
  ListOrdersResponse,
  OrderRecord,
  StartCheckoutPayload,
  VerifyPaymentPayload,
} from './order.type';

export class OrderRequestError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'OrderRequestError';
    this.status = status;
  }
}

const orderClient = axios.create({
  baseURL: `${ServerBackend}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

orderClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = window.localStorage.getItem('printos_access_token');
    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }
  }
  return config;
});

orderClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const data = error.response?.data as { message?: string; error?: string } | undefined;
      const message = data?.message || data?.error || error.message || 'Order request failed';
      return Promise.reject(new OrderRequestError(message, status));
    }
    return Promise.reject(new OrderRequestError('Order request failed'));
  },
);

export const orderService = {
  async startCheckout(payload: StartCheckoutPayload): Promise<CheckoutSession> {
    const response = await orderClient.post<CheckoutSession>('/orders/checkout', payload);
    return response.data;
  },

  async verifyPayment(payload: VerifyPaymentPayload): Promise<OrderRecord> {
    const response = await orderClient.post<OrderRecord>(
      `/orders/${encodeURIComponent(payload.orderId)}/verify-payment`,
      payload,
    );
    return response.data;
  },

  async listOrders(): Promise<ListOrdersResponse> {
    const response = await orderClient.get<ListOrdersResponse>('/orders');
    return response.data;
  },

  async getOrder(orderId: string): Promise<OrderRecord> {
    const response = await orderClient.get<OrderRecord>(`/orders/${encodeURIComponent(orderId)}`);
    return response.data;
  },

  async reorder(orderId: string): Promise<DraftOrder> {
    const response = await orderClient.post<DraftOrder>(
      `/orders/${encodeURIComponent(orderId)}/reorder`,
      { orderId },
    );
    return response.data;
  },
};

export default orderService;
