import { Plus, X } from 'lucide-react';
import { type FormEvent, type KeyboardEvent, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useZodForm } from '@/hooks/useZodForm';
import { RingFormInput } from '@/shared';
import { type CreateBlogFormValues, createBlogSchema } from '../../types/blog.schema';
import type { BlogDTO, CreateBlogPayload } from '../../types/blog.types';

interface CreateBlogDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isSubmitting: boolean;
  onCreate: (payload: CreateBlogPayload) => Promise<BlogDTO>;
}

const INITIAL_VALUES: CreateBlogFormValues = {
  title: '',
  slug: '',
  summary: '',
  category: 'General',
  tags: [],
  coverImage: '',
};

export function CreateBlogDialog({
  open,
  onOpenChange,
  isSubmitting,
  onCreate,
}: CreateBlogDialogProps) {
  const [tagDraft, setTagDraft] = useState('');
  const [tagError, setTagError] = useState<string | null>(null);

  const { values, errors, setFieldValue, handleBlur, validate, reset } = useZodForm({
    schema: createBlogSchema,
    initialValues: INITIAL_VALUES,
  });

  function handleClose(nextOpen: boolean) {
    if (!nextOpen) {
      setTagDraft('');
      setTagError(null);
      reset();
    }
    onOpenChange(nextOpen);
  }

  function handleAddTag() {
    const nextTag = tagDraft.trim();
    if (!nextTag) return;

    if (nextTag.length > 40) {
      setTagError('Tag must be 40 characters or fewer.');
      return;
    }
    if (values.tags.length >= 20) {
      setTagError('Maximum of 20 tags allowed.');
      return;
    }
    if (values.tags.some((t) => t.toLowerCase() === nextTag.toLowerCase())) {
      setTagError('Tag already added.');
      return;
    }

    setTagError(null);
    setFieldValue('tags', [...values.tags, nextTag]);
    setTagDraft('');
  }

  function handleRemoveTag(tagToRemove: string) {
    setFieldValue(
      'tags',
      values.tags.filter((tag) => tag !== tagToRemove),
    );
  }

  function handleTagKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAddTag();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validate();
    if (!result.success) return;

    await onCreate({
      title: result.data.title,
      slug: result.data.slug || undefined,
      summary: result.data.summary || undefined,
      category: result.data.category || 'General',
      status: 'draft',
      tags: result.data.tags,
      coverImage: result.data.coverImage || undefined,
      content: '',
      contentFormat: 'markdown',
    });

    setTagDraft('');
    setTagError(null);
    reset();
    onOpenChange(false);
  }

  const activeTagError = tagError ?? errors.tags;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="rounded-2xl border-border/80 sm:max-w-3xl p-0.5">
        <DialogHeader className="pb-2">
          <DialogTitle className="font-heading text-lg font-medium">Create Blog Post</DialogTitle>
          <DialogDescription>
            Create a new draft and jump straight into the editor to write its content.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 pt-1">
          <div className="grid gap-4 sm:grid-cols-2">
            <RingFormInput
              id="create-blog-title"
              label="Title"
              value={values.title}
              onChange={(e) => setFieldValue('title', e.target.value)}
              onBlur={() => handleBlur('title')}
              error={errors.title}
              placeholder="Building Fast Edge APIs"
              className="rounded-xl"
            />

            <RingFormInput
              id="create-blog-slug"
              label="Slug (optional)"
              value={values.slug}
              onChange={(e) => setFieldValue('slug', e.target.value)}
              onBlur={() => handleBlur('slug')}
              error={errors.slug}
              placeholder="building-fast-edge-apis"
              className="rounded-xl text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <RingFormInput
              id="create-blog-category"
              label="Category"
              value={values.category}
              onChange={(e) => setFieldValue('category', e.target.value)}
              onBlur={() => handleBlur('category')}
              error={errors.category}
              placeholder="Engineering"
              className="rounded-xl"
            />

            <RingFormInput
              id="create-blog-cover"
              label="Cover Image URL (optional)"
              value={values.coverImage}
              onChange={(e) => setFieldValue('coverImage', e.target.value)}
              onBlur={() => handleBlur('coverImage')}
              error={errors.coverImage}
              placeholder="https://..."
              className="rounded-xl"
            />
          </div>

          <RingFormInput
            id="create-blog-summary"
            label="Summary"
            value={values.summary}
            onChange={(e) => setFieldValue('summary', e.target.value)}
            onBlur={() => handleBlur('summary')}
            error={errors.summary}
            placeholder="Short summary for cards and SEO metadata"
            className="rounded-xl"
          />

          <Field data-invalid={activeTagError ? 'true' : undefined} className="gap-1.5">
            <FieldLabel htmlFor="create-blog-tag-input">Tags</FieldLabel>
            {values.tags.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {values.tags.map((tag) => (
                  <Badge
                    key={tag}
                    className="gap-1 rounded-full py-3 pr-2.5 pl-3.5 text-sm font-medium"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${tag}`}
                      onClick={() => handleRemoveTag(tag)}
                      className="rounded-full p-0.5 text-white transition-colors bg-secondary hover:opacity-80"
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            ) : null}

            <div className="flex items-center gap-2">
              <Input
                id="create-blog-tag-input"
                value={tagDraft}
                onChange={(e) => {
                  setTagDraft(e.target.value);
                  if (tagError) setTagError(null);
                }}
                onKeyDown={handleTagKeyDown}
                aria-invalid={Boolean(activeTagError)}
                placeholder="Type a tag and click Add"
                className="h-10 rounded-xl border-input focus-visible:ring-3 focus-visible:ring-primary/30"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddTag}
                disabled={!tagDraft.trim()}
                className="h-10 shrink-0 gap-1 rounded-xl px-3"
              >
                <Plus className="size-3.5" />
                Add
              </Button>
            </div>
            {activeTagError ? <FieldError className="text-xs">{activeTagError}</FieldError> : null}
          </Field>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleClose(false)}
              disabled={isSubmitting}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="rounded-xl">
              {isSubmitting ? 'Creating...' : 'Create Draft'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
