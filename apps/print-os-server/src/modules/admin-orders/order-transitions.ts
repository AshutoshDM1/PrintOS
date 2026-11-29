import type { OrderStatus } from '@print-os/api-contract';

/**
 * Allowed staff fulfillment transitions.
 * Payment state (`paid`, `payment_failed`) is strictly provider-driven and cannot
 * be manually set via the generic order status selector.
 */
export const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  awaiting_payment: ['cancelled'],
  payment_failed: ['cancelled'],
  paid: ['in_production', 'cancelled'],
  in_production: ['shipped', 'completed', 'cancelled'],
  shipped: ['completed'],
  completed: [],
  cancelled: [],
};

export function isOrderTransitionAllowed(from: OrderStatus, to: OrderStatus): boolean {
  if (from === to) return true;
  return ALLOWED_ORDER_TRANSITIONS[from].includes(to);
}
