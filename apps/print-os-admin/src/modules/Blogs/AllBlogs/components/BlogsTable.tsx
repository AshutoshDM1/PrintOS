import { cn } from 'cn';
import { ArrowUpRight, FileText, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/shared';
import { type BlogDTO, type BlogStatus, formatBlogDate } from '../../types/blog.types';

interface BlogsTableProps {
  blogs: BlogDTO[];
  isLoading: boolean;
  isDeletingId?: string | null;
  onSelectBlog: (blog: BlogDTO) => void;
  onDeleteBlog: (id: string) => Promise<unknown>;
}

const STATUS_DOT_CLASS: Record<BlogStatus, string> = {
  published: 'bg-emerald-500',
  scheduled: 'bg-sky-500',
  draft: 'bg-amber-500',
  archived: 'bg-zinc-400',
};

const STATUS_BADGE_CLASS: Record<BlogStatus, string> = {
  published: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  scheduled: 'border-sky-500/30 bg-sky-500/15 text-sky-700 dark:text-sky-400',
  draft: 'border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-400',
  archived: 'border-zinc-500/30 bg-zinc-500/15 text-zinc-600 dark:text-zinc-400',
};

const COLOR_BADGE_PALETTE = [
  'border-sky-500/30 bg-sky-500/15 text-sky-700 dark:text-sky-300',
  'border-violet-500/30 bg-violet-500/15 text-violet-700 dark:text-violet-300',
  'border-teal-500/30 bg-teal-500/15 text-teal-700 dark:text-teal-300',
  'border-rose-500/30 bg-rose-500/15 text-rose-700 dark:text-rose-300',
  'border-indigo-500/30 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
  'border-cyan-500/30 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300',
];

function getBadgeToneClass(value: string): string {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return COLOR_BADGE_PALETTE[hash % COLOR_BADGE_PALETTE.length];
}

export function BlogsTable({
  blogs,
  isLoading,
  isDeletingId,
  onSelectBlog,
  onDeleteBlog,
}: BlogsTableProps) {
  const [pendingDelete, setPendingDelete] = useState<BlogDTO | null>(null);

  const columns: DataTableColumn<BlogDTO>[] = [
    {
      key: 'title',
      header: 'Article',
      headerClassName: 'pl-5',
      cellClassName: 'pl-5',
      cell: (blog) => (
        <div className="group/row flex max-w-md items-center gap-1.5">
          <p className="font-medium text-foreground transition-colors ">{blog.title}</p>
          <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground/50 transition-transform group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5 " />
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      cell: (blog) => {
        const category = blog.category || 'General';
        return (
          <Badge
            variant="outline"
            className={cn(
              'rounded-md px-2 py-0.5 text-xs font-medium',
              getBadgeToneClass(category),
            )}
          >
            {category}
          </Badge>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      cell: (blog) => (
        <Badge
          variant="outline"
          className={cn(
            'gap-1.5 rounded-full px-2.5 py-0.5 font-medium capitalize',
            STATUS_BADGE_CLASS[blog.status],
          )}
        >
          <span
            aria-hidden="true"
            className={cn('size-1.5 rounded-full', STATUS_DOT_CLASS[blog.status])}
          />
          {blog.status}
        </Badge>
      ),
    },
    {
      key: 'updatedAt',
      header: 'Updated',
      cell: (blog) => (
        <span className="text-xs tabular-nums text-muted-foreground">
          {formatBlogDate(blog.updatedAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: <span className="sr-only">Actions</span>,
      headerClassName: 'w-[68px] pr-4 text-right',
      cellClassName: 'pr-4 text-right',
      cell: (blog) => (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Delete ${blog.title}`}
          disabled={isDeletingId === blog.id}
          onClick={(event) => {
            event.stopPropagation();
            setPendingDelete(blog);
          }}
          className="size-8 rounded-lg text-muted-foreground/70 hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="size-4" />
        </Button>
      ),
    },
  ];

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    await onDeleteBlog(pendingDelete.id);
    setPendingDelete(null);
  }

  return (
    <>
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
              <FileText className="size-5" />
            </div>
            <p className="text-sm font-medium text-foreground">No blogs found</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Try a different search or status filter, or create a new article.
            </p>
          </div>
        }
      />

      <AlertDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete blog post?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete{' '}
              <span className="font-medium text-foreground">
                {pendingDelete?.title ?? 'this blog post'}
              </span>
              . This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleConfirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
