import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { PageMeta, Section } from '@/shared';
import { TrashBlogsHeader } from './components/TrashBlogsHeader';
import { TrashBlogsTable } from './components/TrashBlogsTable';
import {
  usePermanentDeleteBlogMutation,
  useRestoreTrashedBlogMutation,
  useTrashedBlogsQuery,
} from './hooks/useTrashBlogs';

export function TrashBlogs() {
  const [search, setSearch] = useState('');

  const { data, isLoading, isError, error } = useTrashedBlogsQuery(search);
  const restoreMutation = useRestoreTrashedBlogMutation();
  const permanentDeleteMutation = usePermanentDeleteBlogMutation();

  const busyBlogId = restoreMutation.isPending
    ? restoreMutation.variables
    : permanentDeleteMutation.isPending
      ? permanentDeleteMutation.variables
      : null;

  return (
    <>
      <PageMeta
        title="Trash — Opnix Labs CRM"
        description="Restore or permanently delete trashed Opnix Labs blog posts."
      />
      <Section className="space-y-5">
        <TrashBlogsHeader totalCount={data?.total} search={search} onSearchChange={setSearch} />

        {isError ? (
          <div className="flex items-start gap-3 rounded-2xl border border-destructive/40 bg-destructive/5 p-5 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-medium">Unable to load trashed posts</p>
              <p className="mt-0.5 text-xs text-destructive/80">
                {error instanceof Error ? error.message : 'Please try again shortly.'}
              </p>
            </div>
          </div>
        ) : (
          <TrashBlogsTable
            blogs={data?.items ?? []}
            isLoading={isLoading}
            busyBlogId={busyBlogId}
            onRestoreFromTrash={(id) => restoreMutation.mutate(id)}
            onPermanentDelete={(id) => permanentDeleteMutation.mutateAsync(id)}
          />
        )}
      </Section>
    </>
  );
}
