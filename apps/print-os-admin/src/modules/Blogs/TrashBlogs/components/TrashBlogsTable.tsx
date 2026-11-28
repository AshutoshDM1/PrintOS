import { RotateCcw, Trash2 } from 'lucide-react';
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
import { type BlogDTO, formatBlogDate } from '@/modules/Blogs/types/blog.types';
import { DataTable, type DataTableColumn } from '@/shared';

interface TrashBlogsTableProps {
  blogs: BlogDTO[];
  isLoading: boolean;
  busyBlogId?: string | null;
  onRestoreFromTrash: (id: string) => void;
  onPermanentDelete: (id: string) => Promise<unknown>;
}

export function TrashBlogsTable({
  blogs,
  isLoading,
  busyBlogId,
  onRestoreFromTrash,
  onPermanentDelete,
}: TrashBlogsTableProps) {
  const [pendingPermanent, setPendingPermanent] = useState<BlogDTO | null>(null);

  const columns: DataTableColumn<BlogDTO>[] = [
    {
      key: 'title',
      header: 'Article',
      headerClassName: 'pl-5',
      cellClassName: 'pl-5',
      cell: (blog) => <p className="max-w-md font-medium text-foreground">{blog.title}</p>,
    },
    {
      key: 'category',
      header: 'Category',
      cell: (blog) => (
        <Badge
          variant="outline"
          className="rounded-md border-zinc-500/30 bg-zinc-500/10 px-2 py-0.5 text-xs font-medium text-muted-foreground"
        >
          {blog.category || 'General'}
        </Badge>
      ),
    },
    {
      key: 'deletedAt',
      header: 'Deleted',
      cell: (blog) => (
        <span className="text-xs tabular-nums text-muted-foreground">
          {blog.deletedAt ? formatBlogDate(blog.deletedAt) : '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: <span className="sr-only">Actions</span>,
      headerClassName: 'pr-4 text-right',
      cellClassName: 'pr-4 text-right',
      cell: (blog) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busyBlogId === blog.id}
            onClick={() => onRestoreFromTrash(blog.id)}
            className="h-8 gap-1.5 rounded-lg px-2.5 text-xs"
          >
            <RotateCcw className="size-3.5" />
            Restore
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busyBlogId === blog.id}
            onClick={() => setPendingPermanent(blog)}
            className="h-8 gap-1.5 rounded-lg px-2.5 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="size-3.5" />
            Delete Forever
          </Button>
        </div>
      ),
    },
  ];

  async function handleConfirmPermanentDelete() {
    if (!pendingPermanent) return;
    await onPermanentDelete(pendingPermanent.id);
    setPendingPermanent(null);
  }

  return (
    <>
      <DataTable
        columns={columns}
        data={blogs}
        getRowKey={(blog) => blog.id}
        isLoading={isLoading}
        className="overflow-hidden border-border/70 shadow-xs"
        emptyState={
          <div className="mx-auto flex max-w-xs flex-col items-center gap-2 py-4">
            <div className="flex size-10 items-center justify-center rounded-xl border border-border/70 bg-muted/50 text-muted-foreground">
              <Trash2 className="size-5" />
            </div>
            <p className="text-sm font-medium text-foreground">Trash is empty</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Deleted articles appear here until permanently removed.
            </p>
          </div>
        }
      />

      <AlertDialog
        open={Boolean(pendingPermanent)}
        onOpenChange={(open) => {
          if (!open) setPendingPermanent(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Permanently delete blog post?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently erase{' '}
              <span className="font-medium text-foreground">
                {pendingPermanent?.title ?? 'this blog post'}
              </span>{' '}
              from the database. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleConfirmPermanentDelete}>
              Delete Forever
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
