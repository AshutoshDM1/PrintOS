import { ArrowUpRight, CalendarClock, RotateCcw, Send } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { type BlogDTO, formatBlogDateTime } from '@/modules/Blogs/types/blog.types';
import { DataTable, type DataTableColumn } from '@/shared';

interface ScheduledBlogsTableProps {
  blogs: BlogDTO[];
  isLoading: boolean;
  busyBlogId?: string | null;
  onSelectBlog: (blog: BlogDTO) => void;
  onReschedule: (blog: BlogDTO) => void;
  onPublishNow: (id: string) => void;
  onMoveToDraft: (id: string) => void;
}

export function ScheduledBlogsTable({
  blogs,
  isLoading,
  busyBlogId,
  onSelectBlog,
  onReschedule,
  onPublishNow,
  onMoveToDraft,
}: ScheduledBlogsTableProps) {
  const columns: DataTableColumn<BlogDTO>[] = [
    {
      key: 'title',
      header: 'Article',
      headerClassName: 'pl-5',
      cellClassName: 'pl-5',
      cell: (blog) => (
        <div className="group/row flex max-w-md items-center gap-1.5">
          <p className="font-medium text-foreground">{blog.title}</p>
          <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground/50 transition-transform group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5" />
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      cell: (blog) => (
        <Badge
          variant="outline"
          className="rounded-md border-sky-500/30 bg-sky-500/15 px-2 py-0.5 text-xs font-medium text-sky-700 dark:text-sky-300"
        >
          {blog.category || 'General'}
        </Badge>
      ),
    },
    {
      key: 'scheduledAt',
      header: 'Scheduled For',
      cell: (blog) => (
        <span className="text-xs tabular-nums text-muted-foreground">
          {blog.scheduledAt ? formatBlogDateTime(blog.scheduledAt) : 'Not set'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: <span className="sr-only">Actions</span>,
      headerClassName: 'pr-4 text-right',
      cellClassName: 'pr-4 text-right',
      cell: (blog) => (
        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busyBlogId === blog.id}
            onClick={() => onReschedule(blog)}
            className="h-8 gap-1 rounded-lg px-2.5 text-xs"
          >
            <CalendarClock className="size-3.5" />
            Reschedule
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busyBlogId === blog.id}
            onClick={() => onMoveToDraft(blog.id)}
            className="h-8 gap-1 rounded-lg px-2.5 text-xs text-muted-foreground"
          >
            <RotateCcw className="size-3.5" />
            Draft
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busyBlogId === blog.id}
            onClick={() => onPublishNow(blog.id)}
            className="h-8 gap-1 rounded-lg px-2.5 text-xs"
          >
            <Send className="size-3.5" />
            Publish
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={blogs}
      getRowKey={(blog) => blog.id}
      onRowClick={onSelectBlog}
      isLoading={isLoading}
      className="overflow-hidden border-border/70 shadow-xs"
      emptyState={
        <div className="mx-auto flex max-w-xs flex-col items-center gap-2 py-4">
          <div className="flex size-10 items-center justify-center rounded-xl border border-border/70 bg-muted/50 text-muted-foreground">
            <CalendarClock className="size-5" />
          </div>
          <p className="text-sm font-medium text-foreground">No scheduled posts</p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Queue a draft article to schedule when it should go live.
          </p>
        </div>
      }
    />
  );
}
