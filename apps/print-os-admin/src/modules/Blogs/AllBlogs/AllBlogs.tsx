import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { PageMeta, Section } from '@/shared';
import { BlogsHeader } from './components/BlogsHeader';
import { BlogsTable } from './components/BlogsTable';
import { CreateBlogDialog } from './dialogs/CreateBlogDialog';
import { useBlogsQuery, useCreateBlogMutation, useDeleteBlogMutation } from './hooks/useBlogs';
import type { BlogDTO, BlogStatus } from '../types/blog.types';

export function AllBlogs() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<BlogStatus | 'all'>('all');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data, isLoading, isError, error } = useBlogsQuery({
    search: search.trim() || undefined,
    status: statusFilter === 'all' ? undefined : statusFilter,
    limit: 50,
    offset: 0,
  });

  const createBlogMutation = useCreateBlogMutation();
  const deleteBlogMutation = useDeleteBlogMutation();

  function handleSelectBlog(blog: BlogDTO) {
    navigate(`/dashboard/blogs/${blog.id}`);
  }

  async function handleCreateBlog(payload: Parameters<typeof createBlogMutation.mutateAsync>[0]) {
    const created = await createBlogMutation.mutateAsync(payload);
    navigate(`/dashboard/blogs/${created.id}`);
    return created;
  }

  return (
    <>
      <PageMeta
        title="Blogs — Opnix Labs CRM"
        description="Manage Opnix Labs blog posts, drafts, and publications."
      />
      <Section className="space-y-5">
        <BlogsHeader
          totalCount={data?.total}
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onCreateClick={() => setIsCreateOpen(true)}
        />

        {isError ? (
          <div className="flex items-start gap-3 rounded-2xl border border-destructive/40 bg-destructive/5 p-5 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-medium">Unable to load blog posts</p>
              <p className="mt-0.5 text-xs text-destructive/80">
                {error instanceof Error ? error.message : 'Please try again shortly.'}
              </p>
            </div>
          </div>
        ) : (
          <BlogsTable
            blogs={data?.items ?? []}
            isLoading={isLoading}
            isDeletingId={deleteBlogMutation.isPending ? deleteBlogMutation.variables : null}
            onSelectBlog={handleSelectBlog}
            onDeleteBlog={(id) => deleteBlogMutation.mutateAsync(id)}
          />
        )}

        <CreateBlogDialog
          open={isCreateOpen}
          onOpenChange={setIsCreateOpen}
          isSubmitting={createBlogMutation.isPending}
          onCreate={handleCreateBlog}
        />
      </Section>
    </>
  );
}
