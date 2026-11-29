import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  PreviewProductQuoteInput,
  PublishCatalogChangesInput,
  UpsertCategoryInput,
  UpsertPricingRuleInput,
  UpsertProductInput,
  UpsertTemplateInput,
} from '@print-os/api-contract';
import { orpc } from '@/lib/orpc';

export const adminCatalogKeys = {
  all: ['admin-catalog'] as const,
  overview: () => [...adminCatalogKeys.all, 'overview'] as const,
  product: (productId: string) => [...adminCatalogKeys.all, 'product', productId] as const,
};

export function useAdminCatalogOverviewQuery() {
  return useQuery({
    queryKey: adminCatalogKeys.overview(),
    queryFn: () => orpc.adminCatalog.getOverview(),
  });
}

export function useAdminProductDetailQuery(productId: string) {
  return useQuery({
    queryKey: adminCatalogKeys.product(productId),
    queryFn: () => orpc.adminCatalog.getProductDetail({ productId }),
    enabled: Boolean(productId),
  });
}

export function useUpsertCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpsertCategoryInput) => orpc.adminCatalog.upsertCategory(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminCatalogKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['catalog'] });
    },
  });
}

export function useUpsertProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpsertProductInput) => orpc.adminCatalog.upsertProduct(input),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: adminCatalogKeys.all });
      void queryClient.invalidateQueries({ queryKey: adminCatalogKeys.product(data.id) });
      void queryClient.invalidateQueries({ queryKey: ['catalog'] });
    },
  });
}

export function useUpsertPricingRuleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpsertPricingRuleInput) => orpc.adminCatalog.upsertPricingRule(input),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: adminCatalogKeys.all });
      void queryClient.invalidateQueries({ queryKey: adminCatalogKeys.product(data.productId) });
    },
  });
}

export function useUpsertTemplateMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpsertTemplateInput) => orpc.adminCatalog.upsertTemplate(input),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: adminCatalogKeys.all });
      void queryClient.invalidateQueries({ queryKey: adminCatalogKeys.product(data.productId) });
    },
  });
}

export function usePreviewQuoteMutation() {
  return useMutation({
    mutationFn: (input: PreviewProductQuoteInput) => orpc.adminCatalog.previewQuote(input),
  });
}

export function usePublishCatalogChangesMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PublishCatalogChangesInput) => orpc.adminCatalog.publishChanges(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminCatalogKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['catalog'] });
    },
  });
}
