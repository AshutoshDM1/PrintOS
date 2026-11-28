import { AlertCircle, Search } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Input } from '@/components/ui/input';
import type { BlogDTO } from '@/modules/Blogs/types/blog.types';
import { PageMeta, Section } from '@/shared';
import { ScheduledBlogsHeader } from './components/ScheduledBlogsHeader';
import { ScheduledBlogsTable } from './components/ScheduledBlogsTable';
import { ScheduleBlogDialog } from './dialogs/ScheduleBlogDialog';
import {
  useDraftBlogsForQueueQuery,
  usePublishNowMutation,
  useScheduleBlogMutation,
  useScheduledBlogsQuery,
  useUnscheduleBlogMutation,
} from './hooks/useScheduledBlogs';

export function ScheduledBlogs() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [targetBlog, setTargetBlog] = useState<BlogDTO | null>(null);

  const { data, isLoading, isError, error } = useScheduledBlogsQuery(search);
  const { data: draftsData } = useDraftBlogsForQueueQuery();

  const scheduleMutation = useScheduleBlogMutation();
  const unscheduleMutation = useUnscheduleBlogMutation();
  const publishMutation = usePublishNowMutation();

  const busyBlogId = scheduleMutation.isPending
    ? scheduleMutation.variables.id
    : unscheduleMutation.isPending
      ? unscheduleMutation.variables
      : publishMutation.isPending
        ? publishMutation.variables
        : null;

  return (
    <>
      <PageMeta
        title="Scheduled Blogs — Opnix Labs CRM"
        description="Manage scheduled blog posts and publishing queue."
      />
      <Section className="space-y-5">
        <ScheduledBlogsHeader
          totalCount={data?.total}
          onScheduleClick={() => {
            setTargetBlog(null);
            setIsDialogOpen(true);
          }}
        />

        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search scheduled posts..."
            aria-label="Search scheduled posts"
            className="h-9 rounded-xl border-border/70 bg-card/60 pl-9 shadow-none"
          />
        </div>

        {isError ? (
          <div className="flex items-start gap-3 rounded-2xl border border-destructive/40 bg-destructive/5 p-5 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-medium">Unable to load scheduled posts</p>
              <p className="mt-0.5 text-xs text-destructive/80">
                {error instanceof Error ? error.message : 'Please try again shortly.'}
              </p>
            </div>
          </div>
        ) : (
          <ScheduledBlogsTable
            blogs={data?.items ?? []}
            isLoading={isLoading}
            busyBlogId={busyBlogId}
            onSelectBlog={(blog) => navigate(`/dashboard/blogs/${blog.id}`)}
            onReschedule={(blog) => {
              setTargetBlog(blog);
              setIsDialogOpen(true);
            }}
            onPublishNow={(id) => publishMutation.mutate(id)}
            onMoveToDraft={(id) => unscheduleMutation.mutate(id)}
          />
        )}

        <ScheduleBlogDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          draftBlogs={draftsData?.items ?? []}
          targetBlog={targetBlog}
          isSubmitting={scheduleMutation.isPending}
          onSchedule={(payload) => scheduleMutation.mutateAsync(payload)}
        />
      </Section>
    </>
  );
}
