import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { orpc } from '@/lib/orpc';
import type { CreateBlogPayload, ListBlogsParams } from '../../types/blog.types';

export const blogKeys = {
  all: ['blogs'] as const,
  lists: () => [...blogKeys.all, 'list'] as const,
  list: (params: ListBlogsParams) => [...blogKeys.lists(), params] as const,
  details: () => [...blogKeys.all, 'detail'] as const,
  detail: (id: string) => [...blogKeys.details(), id] as const,
};

export function useBlogsQuery(params: ListBlogsParams) {
  return useQuery({
    queryKey: blogKeys.list(params),
    queryFn: () => orpc.blogs.list(params),
  });
}

export function useCreateBlogMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBlogPayload) => orpc.blogs.create(payload),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: blogKeys.lists() });
      toast.success(`Created "${created.title}"`);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Failed to create blog post.');
    },
  });
}

export function useDeleteBlogMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => orpc.blogs.remove({ id }),
    onSuccess: (_result, id) => {
      void queryClient.invalidateQueries({ queryKey: blogKeys.lists() });
      void queryClient.removeQueries({ queryKey: blogKeys.detail(id) });
      toast.success('Blog post deleted');
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Failed to delete blog post.');
    },
  });
}
