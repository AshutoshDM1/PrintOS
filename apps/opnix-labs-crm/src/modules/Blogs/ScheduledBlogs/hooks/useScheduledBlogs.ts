import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { orpc } from '@/lib/orpc';
import { blogKeys, useBlogsQuery } from '@/modules/Blogs/AllBlogs/hooks/useBlogs';

export function useScheduledBlogsQuery(search?: string) {
  return useBlogsQuery({
    status: 'scheduled',
    search: search?.trim() || undefined,
    limit: 50,
    offset: 0,
  });
}

export function useDraftBlogsForQueueQuery() {
  return useBlogsQuery({
    status: 'draft',
    limit: 50,
    offset: 0,
  });
}

export function useScheduleBlogMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: { id: string; scheduledAt: string }) => orpc.blogs.schedule(payload),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: blogKeys.lists() });
      queryClient.setQueryData(blogKeys.detail(updated.id), updated);
      toast.success(`Scheduled "${updated.title}"`);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Failed to schedule blog post.');
    },
  });
}

export function useUnscheduleBlogMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => orpc.blogs.update({ id, status: 'draft', scheduledAt: null }),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: blogKeys.lists() });
      queryClient.setQueryData(blogKeys.detail(updated.id), updated);
      toast.success(`Moved "${updated.title}" back to Drafts`);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Failed to unschedule post.');
    },
  });
}

export function usePublishNowMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => orpc.blogs.update({ id, status: 'published', scheduledAt: null }),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: blogKeys.lists() });
      queryClient.setQueryData(blogKeys.detail(updated.id), updated);
      toast.success(`Published "${updated.title}"`);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Failed to publish post.');
    },
  });
}
