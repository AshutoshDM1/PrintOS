export type BlogStatus = 'draft' | 'scheduled' | 'published' | 'archived';
export type BlogContentFormat = 'markdown' | 'react';

export interface BlogDTO {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  contentFormat: string;
  category: string;
  status: BlogStatus;
  tags: string[];
  coverImage: string | null;
  authorId: string | null;
  scheduledAt: string | null;
  publishedAt: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ListBlogsParams {
  status?: BlogStatus;
  category?: string;
  search?: string;
  trashed?: boolean;
  limit?: number;
  offset?: number;
}

export interface ListBlogsResponse {
  items: BlogDTO[];
  total: number;
  limit: number;
  offset: number;
}

export interface CreateBlogPayload {
  title: string;
  slug?: string;
  summary?: string;
  content: string;
  contentFormat?: BlogContentFormat;
  category?: string;
  status?: BlogStatus;
  tags?: string[];
  coverImage?: string | null;
  scheduledAt?: string | null;
}

export interface UpdateBlogPayload {
  id: string;
  title?: string;
  slug?: string;
  summary?: string;
  content?: string;
  contentFormat?: BlogContentFormat;
  category?: string;
  status?: BlogStatus;
  tags?: string[];
  coverImage?: string | null;
  scheduledAt?: string | null;
}

export const BLOG_STATUS_OPTIONS: Array<{ value: BlogStatus; label: string }> = [
  { value: 'draft', label: 'Draft' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'published', label: 'Published' },
  { value: 'archived', label: 'Archived' },
];

export const BLOG_STATUS_BADGE_VARIANT: Record<BlogStatus, 'default' | 'secondary' | 'outline'> = {
  published: 'default',
  scheduled: 'secondary',
  draft: 'secondary',
  archived: 'outline',
};

export function parseTagsInput(raw: string): string[] {
  return raw
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export function formatTagsInput(tags: string[]): string {
  return tags.join(', ');
}

export function formatBlogDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatBlogDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}
