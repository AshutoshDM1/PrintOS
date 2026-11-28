import { Calendar } from 'reicon-react';
import { AnimatedTabs, type TabItem } from '@/components/easy-ui/animated-tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  BLOG_STATUS_OPTIONS,
  type BlogContentFormat,
  type BlogStatus,
  formatBlogDateTime,
} from '@/modules/Blogs/types/blog.types';

export interface BlogFormValues {
  title: string;
  slug: string;
  summary: string;
  category: string;
  status: BlogStatus;
  scheduledAt: string | null;
  tags: string;
  coverImage: string;
  content: string;
  contentFormat: BlogContentFormat;
}

interface BlogMetadataFormProps {
  values: BlogFormValues;
  onChange: <K extends keyof BlogFormValues>(field: K, value: BlogFormValues[K]) => void;
  onOpenScheduleDialog: () => void;
}

const STATUS_TABS: TabItem[] = BLOG_STATUS_OPTIONS.map((option) => ({
  id: option.value,
  label: option.label,
}));

export function BlogMetadataForm({
  values,
  onChange,
  onOpenScheduleDialog,
}: BlogMetadataFormProps) {
  return (
    <aside className="h-full rounded-2xl border border-border/70 bg-card/60 p-5 shadow-xs">
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-1">
          <h2 className="font-heading text-sm tracking-tight text-foreground">Post Settings</h2>
          <span className="text-[11px] text-muted-foreground">metadata</span>
        </div>

        <div className="space-y-2">
          <Label>Status</Label>
          <AnimatedTabs
            tabs={STATUS_TABS}
            activeTab={values.status}
            onChange={(tabId) => onChange('status', tabId as BlogStatus)}
            renderContent={false}
            layoutId="single-blog-status-tabs"
            tabsContainerClassName="grid w-full grid-cols-4"
          />

          {values.status === 'scheduled' ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/70 px-3 py-2.5">
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs text-muted-foreground">Publish Schedule</p>
                <p
                  className={
                    values.scheduledAt
                      ? 'truncate text-sm font-medium text-foreground'
                      : 'truncate text-sm text-amber-600 dark:text-amber-400'
                  }
                >
                  {values.scheduledAt
                    ? formatBlogDateTime(values.scheduledAt)
                    : 'Date & time required'}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onOpenScheduleDialog}
                className="h-8 shrink-0 gap-1.5 rounded-lg px-2.5 text-xs shadow-none"
              >
                <Calendar size={14} weight="Filled" />
                {values.scheduledAt ? 'Edit Schedule' : 'Set Schedule'}
              </Button>
            </div>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="blog-title">Title</Label>
          <Input
            id="blog-title"
            value={values.title}
            onChange={(e) => onChange('title', e.target.value)}
            placeholder="Blog title"
            className="rounded-xl bg-background shadow-none"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="blog-slug">Slug</Label>
          <div className="flex items-center rounded-xl border border-input bg-background px-3 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
            <span className="select-none text-xs text-muted-foreground">/</span>
            <input
              id="blog-slug"
              value={values.slug}
              onChange={(e) => onChange('slug', e.target.value)}
              placeholder="url-friendly-slug"
              className="h-9 w-full bg-transparent pl-1 text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <div className="space-y-1.5">
            <Label htmlFor="blog-category">Category</Label>
            <Input
              id="blog-category"
              value={values.category}
              onChange={(e) => onChange('category', e.target.value)}
              placeholder="General"
              className="rounded-xl bg-background shadow-none"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="blog-tags">Tags (comma-separated)</Label>
            <Input
              id="blog-tags"
              value={values.tags}
              onChange={(e) => onChange('tags', e.target.value)}
              placeholder="engineering, release"
              className="rounded-xl bg-background shadow-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="blog-summary">Summary</Label>
          <Textarea
            id="blog-summary"
            rows={4}
            value={values.summary}
            onChange={(e) => onChange('summary', e.target.value)}
            placeholder="Brief description shown in listings and SEO metadata..."
            className="resize-none rounded-xl bg-background text-sm shadow-none"
          />
        </div>
      </div>
    </aside>
  );
}
