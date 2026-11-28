import { AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Spinner } from '@/components/ui/spinner';
import { motionTransitions } from '@/lib/motion-tokens';
import { useDeleteBlogMutation } from '@/modules/Blogs/AllBlogs/hooks/useBlogs';
import { ScheduleBlogDialog } from '@/modules/Blogs/ScheduledBlogs/dialogs/ScheduleBlogDialog';
import {
  type BlogContentFormat,
  type BlogDTO,
  formatTagsInput,
  parseTagsInput,
} from '@/modules/Blogs/types/blog.types';
import { PageMeta, Section } from '@/shared';
import { BlogMarkdownEditor } from './components/BlogMarkdownEditor';
import { type BlogFormValues, BlogMetadataForm } from './components/BlogMetadataForm';
import { SingleBlogHeader } from './components/SingleBlogHeader';
import { useBlogQuery, useUpdateBlogMutation } from './hooks/useSingleBlog';

function toFormValues(blog: BlogDTO): BlogFormValues {
  const contentFormat: BlogContentFormat = blog.contentFormat === 'react' ? 'react' : 'markdown';

  return {
    title: blog.title,
    slug: blog.slug,
    summary: blog.summary,
    category: blog.category,
    status: blog.status,
    scheduledAt: blog.scheduledAt ?? null,
    tags: formatTagsInput(blog.tags),
    coverImage: blog.coverImage ?? '',
    content: blog.content,
    contentFormat,
  };
}

export function SingleBlog() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: blog, isLoading, isError, error } = useBlogQuery(id);
  const updateBlogMutation = useUpdateBlogMutation();
  const deleteBlogMutation = useDeleteBlogMutation();

  const [form, setForm] = useState<BlogFormValues | null>(null);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);

  useEffect(() => {
    if (blog) {
      setForm(toFormValues(blog));
    }
  }, [blog]);

  const isDirty = useMemo(() => {
    if (!blog || !form) return false;
    const initial = toFormValues(blog);
    return (
      initial.title !== form.title ||
      initial.slug !== form.slug ||
      initial.summary !== form.summary ||
      initial.category !== form.category ||
      initial.status !== form.status ||
      initial.scheduledAt !== form.scheduledAt ||
      initial.tags !== form.tags ||
      initial.coverImage !== form.coverImage ||
      initial.content !== form.content ||
      initial.contentFormat !== form.contentFormat
    );
  }, [blog, form]);

  function handleFieldChange<K extends keyof BlogFormValues>(field: K, value: BlogFormValues[K]) {
    setForm((prev) => (prev ? { ...prev, [field]: value } : prev));
  }

  async function saveBlog(overrides?: Partial<Pick<BlogFormValues, 'status' | 'scheduledAt'>>) {
    if (!blog || !form) return;

    const nextStatus = overrides?.status ?? form.status;
    const nextScheduledAt =
      overrides && 'scheduledAt' in overrides ? (overrides.scheduledAt ?? null) : form.scheduledAt;

    const title = form.title.trim();
    const content = form.content.trim();
    if (!title) {
      toast.error('Title is required.');
      return;
    }
    if (!content) {
      toast.error('Markdown content cannot be empty.');
      return;
    }
    if (nextStatus === 'scheduled' && !nextScheduledAt) {
      toast.error('Please set a schedule date and time before saving.');
      setIsScheduleDialogOpen(true);
      return;
    }

    await updateBlogMutation.mutateAsync({
      id: blog.id,
      title,
      slug: form.slug.trim() || undefined,
      summary: form.summary.trim(),
      category: form.category.trim() || 'General',
      status: nextStatus,
      scheduledAt: nextStatus === 'scheduled' ? nextScheduledAt : null,
      tags: parseTagsInput(form.tags),
      coverImage: form.coverImage.trim() ? form.coverImage.trim() : null,
      content,
      contentFormat: form.contentFormat,
    });
  }

  async function handleSave() {
    await saveBlog();
  }

  async function handleScheduleFromDialog({ scheduledAt }: { id: string; scheduledAt: string }) {
    setForm((prev) => (prev ? { ...prev, status: 'scheduled', scheduledAt } : prev));
    await saveBlog({ status: 'scheduled', scheduledAt });
  }

  async function handleDelete() {
    if (!blog) return;
    await deleteBlogMutation.mutateAsync(blog.id);
    navigate('/dashboard/blogs', { replace: true });
  }

  if (isLoading || (blog && !form)) {
    return (
      <div className="flex min-h-90 items-center justify-center">
        <Spinner className="size-6 text-primary" />
      </div>
    );
  }

  if (isError || !blog || !form) {
    return (
      <Section className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border border-destructive/40 bg-destructive/5 p-5 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">Blog post not found</p>
            <p className="mt-0.5 text-xs text-destructive/80">
              {error instanceof Error
                ? error.message
                : 'The requested article could not be loaded.'}
            </p>
          </div>
        </div>
        <Button
          render={<Link to="/dashboard/blogs" />}
          nativeButton={false}
          variant="outline"
          className="rounded-xl"
        >
          Back to Blogs
        </Button>
      </Section>
    );
  }

  return (
    <>
      <PageMeta
        title={`${blog.title} — Opnix Labs CRM`}
        description={blog.summary || 'Edit blog post'}
      />
      <Section className="flex h-[calc(100vh-6.5rem)] max-w-full flex-col gap-5 space-y-0">
        <SingleBlogHeader
          title={form.title}
          status={form.status}
          createdAt={blog.createdAt}
          updatedAt={blog.updatedAt}
          publishedAt={blog.publishedAt}
          isDirty={isDirty}
          isSaving={updateBlogMutation.isPending}
          isDeleting={deleteBlogMutation.isPending}
          onSave={handleSave}
          onDelete={handleDelete}
        />

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={motionTransitions.springGentle}
          className="grid min-h-0 flex-1 items-stretch gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_540px]"
        >
          <div className="h-full min-h-0 min-w-0">
            <BlogMarkdownEditor
              value={form.content}
              coverImage={form.coverImage}
              contentFormat={form.contentFormat}
              onChange={(value) => handleFieldChange('content', value)}
              onCoverImageChange={(nextUrl) => handleFieldChange('coverImage', nextUrl)}
              onContentFormatChange={(format) => handleFieldChange('contentFormat', format)}
            />
          </div>

          <ScrollArea className="h-full min-h-0 rounded-2xl">
            <BlogMetadataForm
              values={form}
              onChange={handleFieldChange}
              onOpenScheduleDialog={() => setIsScheduleDialogOpen(true)}
            />
          </ScrollArea>
        </motion.div>
      </Section>

      <ScheduleBlogDialog
        open={isScheduleDialogOpen}
        onOpenChange={setIsScheduleDialogOpen}
        draftBlogs={[]}
        targetBlog={{
          ...blog,
          title: form.title.trim() || blog.title,
          scheduledAt: form.scheduledAt,
        }}
        isSubmitting={updateBlogMutation.isPending}
        onSchedule={handleScheduleFromDialog}
      />
    </>
  );
}
