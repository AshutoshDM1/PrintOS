'use client';

import { useQuery } from '@tanstack/react-query';
import { blogService, type ListBlogsParams } from '@/services';

export const blogKeys = {
  all: ['blogs'] as const,
  lists: () => [...blogKeys.all, 'list'] as const,
  list: (params: ListBlogsParams) => [...blogKeys.lists(), params] as const,
  details: () => [...blogKeys.all, 'detail'] as const,
  detail: (slug: string) => [...blogKeys.details(), slug] as const,
};

export function useBlogsQuery(params: ListBlogsParams = { status: 'published', limit: 24 }) {
  return useQuery({
    queryKey: blogKeys.list(params),
    queryFn: () => blogService.list(params),
  });
}

export function useBlogBySlugQuery(slug: string) {
  return useQuery({
    queryKey: blogKeys.detail(slug),
    queryFn: () => blogService.getBySlug(slug),
    enabled: Boolean(slug),
  });
}
