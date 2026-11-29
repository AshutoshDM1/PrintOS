'use client';

import { useQuery } from '@tanstack/react-query';
import { catalogService } from '@/services';

export const catalogKeys = {
  all: ['catalog'] as const,
  categories: () => [...catalogKeys.all, 'categories'] as const,
  category: (categorySlug: string) => [...catalogKeys.all, 'category', categorySlug] as const,
  product: (categorySlug: string, productSlug: string) =>
    [...catalogKeys.all, 'product', categorySlug, productSlug] as const,
};

export function useCatalogCategories() {
  return useQuery({
    queryKey: catalogKeys.categories(),
    queryFn: () => catalogService.listCategories(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCategoryDetail(categorySlug: string) {
  return useQuery({
    queryKey: catalogKeys.category(categorySlug),
    queryFn: () => catalogService.getCategoryWithProducts(categorySlug),
    enabled: Boolean(categorySlug),
    retry: false,
  });
}

export function useProductDetail(categorySlug: string, productSlug: string) {
  return useQuery({
    queryKey: catalogKeys.product(categorySlug, productSlug),
    queryFn: () => catalogService.getProductBySlug(categorySlug, productSlug),
    enabled: Boolean(categorySlug && productSlug),
    retry: false,
  });
}
