export type BlogStatus = 'draft' | 'scheduled' | 'published' | 'archived';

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
  limit?: number;
  offset?: number;
}

export interface ListBlogsResponse {
  items: BlogDTO[];
  total: number;
  limit: number;
  offset: number;
}
