import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { OrderStatus } from '@print-os/api-contract';
import { orpc } from '@/lib/orpc';

export const adminOrderKeys = {
  all: ['admin-orders'] as const,
  drafts: () => [...adminOrderKeys.all, 'drafts'] as const,
  orders: () => [...adminOrderKeys.all, 'orders'] as const,
};

export function useAdminDraftsQuery() {
  return useQuery({
    queryKey: adminOrderKeys.drafts(),
    queryFn: () => orpc.adminOrders.listDrafts(),
  });
}

export function usePublishProofMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ draftId, previewNote }: { draftId: string; previewNote?: string }) =>
      orpc.adminOrders.publishProof({ draftId, previewNote }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminOrderKeys.drafts() });
    },
  });
}

export function useArtworkSignedUrlMutation() {
  return useMutation({
    mutationFn: (draftId: string) => orpc.adminOrders.getArtworkSignedUrl({ draftId }),
  });
}

export function useAdminOrdersQuery() {
  return useQuery({
    queryKey: adminOrderKeys.orders(),
    queryFn: () => orpc.adminOrders.listOrders(),
  });
}

export function useUpdateOrderStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: OrderStatus }) =>
      orpc.adminOrders.updateOrderStatus({ orderId, status }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminOrderKeys.orders() });
    },
  });
}

export function useConfirmTestPaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => orpc.adminOrders.confirmTestPayment({ orderId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminOrderKeys.orders() });
    },
  });
}
