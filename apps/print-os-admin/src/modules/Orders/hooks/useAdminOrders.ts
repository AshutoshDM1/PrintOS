import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AdminListDraftsInput,
  AdminListOrdersInput,
  AdminUploadProofInput,
  GenerateProductionFilesInput,
  OrderStatus,
} from '@print-os/api-contract';
import { orpc } from '@/lib/orpc';

export const adminOrderKeys = {
  all: ['admin-orders'] as const,
  drafts: (params?: AdminListDraftsInput) =>
    [...adminOrderKeys.all, 'drafts', params ?? {}] as const,
  orders: (params?: AdminListOrdersInput) =>
    [...adminOrderKeys.all, 'orders', params ?? {}] as const,
  production: (orderId: string) => [...adminOrderKeys.all, 'production', orderId] as const,
  categories: () => ['catalog', 'categories'] as const,
};

export function useAdminDraftsQuery(params: AdminListDraftsInput = {}) {
  return useQuery({
    queryKey: adminOrderKeys.drafts(params),
    queryFn: () => orpc.adminOrders.listDrafts(params),
  });
}

export function usePublishProofMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ draftId, previewNote }: { draftId: string; previewNote?: string }) =>
      orpc.adminOrders.publishProof({ draftId, previewNote }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminOrderKeys.all });
    },
  });
}

export function useArtworkSignedUrlMutation() {
  return useMutation({
    mutationFn: (draftId: string) => orpc.adminOrders.getArtworkSignedUrl({ draftId }),
  });
}

export function useAdminOrdersQuery(params: AdminListOrdersInput = {}) {
  return useQuery({
    queryKey: adminOrderKeys.orders(params),
    queryFn: () => orpc.adminOrders.listOrders(params),
  });
}

export function useCatalogCategoriesQuery() {
  return useQuery({
    queryKey: adminOrderKeys.categories(),
    queryFn: () => orpc.catalog.listCategories(),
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

export function useUploadProofMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AdminUploadProofInput) => orpc.adminProofs.uploadAndPublish(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminOrderKeys.all });
    },
  });
}

export function useProofSignedUrlMutation() {
  return useMutation({
    mutationFn: ({ draftId, proofVersionId }: { draftId: string; proofVersionId: string }) =>
      orpc.adminProofs.getProofSignedUrl({ draftId, proofVersionId }),
  });
}

export function useProductionWorkspaceQuery(orderId: string, enabled = true) {
  return useQuery({
    queryKey: adminOrderKeys.production(orderId),
    queryFn: () => orpc.productionFiles.getWorkspace({ orderId }),
    enabled: Boolean(orderId) && enabled,
    refetchInterval: (query) => {
      const jobs = query.state.data?.jobs ?? [];
      const hasActive = jobs.some((j) => j.status === 'queued' || j.status === 'processing');
      return hasActive ? 3000 : false;
    },
  });
}

export function useGenerateProductionFilesMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: GenerateProductionFilesInput) => orpc.productionFiles.generate(input),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: adminOrderKeys.production(variables.orderId),
      });
    },
  });
}

export function useProductionArtifactSignedUrlMutation() {
  return useMutation({
    mutationFn: ({ orderId, artifactId }: { orderId: string; artifactId: string }) =>
      orpc.productionFiles.getArtifactSignedUrl({ orderId, artifactId }),
  });
}
