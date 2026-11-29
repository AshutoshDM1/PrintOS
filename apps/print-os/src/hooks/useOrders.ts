'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { orderService, type StartCheckoutPayload, type VerifyPaymentPayload } from '@/services';

export const orderKeys = {
  all: ['orders'] as const,
  list: () => [...orderKeys.all, 'list'] as const,
  detail: (orderId: string) => [...orderKeys.all, 'detail', orderId] as const,
};

export function useStartCheckout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: StartCheckoutPayload) => orderService.startCheckout(payload),
    onSuccess: (session) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.list() });
      queryClient.setQueryData(orderKeys.detail(session.order.id), session.order);
    },
  });
}

export function useVerifyOrderPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: VerifyPaymentPayload) => orderService.verifyPayment(payload),
    onSuccess: (updatedOrder) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.list() });
      queryClient.setQueryData(orderKeys.detail(updatedOrder.id), updatedOrder);
    },
  });
}

export function useOrdersList() {
  return useQuery({
    queryKey: orderKeys.list(),
    queryFn: () => orderService.listOrders(),
    retry: false,
  });
}

export function useOrderDetail(orderId: string) {
  return useQuery({
    queryKey: orderKeys.detail(orderId),
    queryFn: () => orderService.getOrder(orderId),
    enabled: Boolean(orderId),
    retry: false,
  });
}

export function useReorder() {
  return useMutation({
    mutationFn: (orderId: string) => orderService.reorder(orderId),
  });
}
