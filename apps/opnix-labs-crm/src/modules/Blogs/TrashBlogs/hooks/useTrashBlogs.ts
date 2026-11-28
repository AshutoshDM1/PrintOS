import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { orpc } from '@/lib/orpc';
import { blogKeys, useBlogsQuery } from '@/modules/Blogs/AllBlogs/hooks/useBlogs';

export function useTrashedBlogsQuery(search?: string) {
  return useBlogsQuery({
    trashed: true,
    search: search?.trim() || undefined,
    limit: 50,
    offset: 0,
  });
}

export function useRestoreTrashedBlogMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => orpc.blogs.restore({ id }),
    onSuccess: (restored) => {
      void queryClient.invalidateQueries({ queryKey: blogKeys.lists() });
      queryClient.setQueryData(blogKeys.detail(restored.id), restored);
      toast.success(`Restored "${restored.title}" from Trash`);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Failed to restore blog.');
    },
  });
}

export function usePermanentDeleteBlogMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => orpc.blogs.permanentRemove({ id }),
    onSuccess: (_res, id) => {
      void queryClient.invalidateQueries({ queryKey: blogKeys.lists() });
      void queryClient.removeQueries({ queryKey: blogKeys.detail(id) });
      toast.success('Blog permanently deleted');
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Failed to permanently delete blog.');
    },
  });
}
