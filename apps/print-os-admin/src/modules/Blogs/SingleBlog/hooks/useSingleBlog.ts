import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { orpc } from '@/lib/orpc';
import { blogKeys } from '@/modules/Blogs/AllBlogs/hooks/useBlogs';
import type { UpdateBlogPayload } from '@/modules/Blogs/types/blog.types';

export function useBlogQuery(id: string | undefined) {
  return useQuery({
    queryKey: blogKeys.detail(id ?? ''),
    queryFn: () => {
      if (!id) {
        throw new Error('Blog ID is required.');
      }
      return orpc.blogs.getById({ id });
    },
    enabled: Boolean(id),
  });
}

export function useUpdateBlogMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateBlogPayload) => orpc.blogs.update(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(blogKeys.detail(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: blogKeys.lists() });
      toast.success('Blog post saved');
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Failed to save blog post.');
    },
  });
}
