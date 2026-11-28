import { cn } from 'cn';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Save, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { motionTransitions } from '@/lib/motion-tokens';
import { type BlogStatus, formatBlogDate } from '@/modules/Blogs/types/blog.types';

interface SingleBlogHeaderProps {
  title: string;
  status: BlogStatus;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  isDirty: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  onSave: () => void;
  onDelete: () => void;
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

export function SingleBlogHeader({
  title,
  status,
  createdAt,
  updatedAt,
  publishedAt,
  isDirty,
  isSaving,
  isDeleting,
  onSave,
  onDelete,
}: SingleBlogHeaderProps) {
  return (
    <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="truncate font-heading text-2xl tracking-tight text-foreground">
            {title || 'Untitled Blog'}
          </h1>
          <Badge
            variant="outline"
            className={cn(
              'gap-1.5 rounded-full px-2.5 py-0.5 font-medium capitalize transition-colors',
              STATUS_BADGE_CLASS[status],
            )}
          >
            <span
              aria-hidden="true"
              className={cn('size-1.5 rounded-full transition-colors', STATUS_DOT_CLASS[status])}
            />
            {status}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <AnimatePresence mode="wait">
            {isDirty ? (
              <motion.span
                key="dirty"
                initial={{ opacity: 0, y: -2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -2 }}
                transition={motionTransitions.springSnappy}
                aria-live="polite"
                className="inline-flex items-center gap-1.5 font-medium text-amber-600 dark:text-amber-400"
              >
                <span className="size-1.5 animate-pulse rounded-full bg-amber-500" />
                Unsaved changes
              </motion.span>
            ) : (
              <motion.span
                key="saved"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={motionTransitions.springSnappy}
              >
                All changes saved
              </motion.span>
            )}
          </AnimatePresence>

          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Created {formatBlogDate(createdAt)}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Updated {formatBlogDate(updatedAt)}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {publishedAt ? `Published ${formatBlogDate(publishedAt)}` : 'Not published'}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <AlertDialog>
          <AlertDialogTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                disabled={isDeleting || isSaving}
                className="h-9 gap-1.5 rounded-xl px-3 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive active:scale-[0.98]"
              />
            }
          >
            <Trash2 className="size-4" />
            Delete
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete blog post?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete{' '}
                <span className="font-medium text-foreground">{title || 'this blog post'}</span>.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={onDelete}>
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <motion.div
          whileTap={isDirty && !isSaving && !isDeleting ? { scale: 0.97 } : undefined}
          transition={motionTransitions.springSnappy}
        >
          <Button
            type="button"
            onClick={onSave}
            disabled={!isDirty || isSaving || isDeleting}
            className="h-9 gap-1.5 rounded-xl px-4 shadow-xs"
          >
            {isSaving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
