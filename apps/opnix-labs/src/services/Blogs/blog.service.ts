import { ServerBackend, serverClient } from '../apiClient';
import type { BlogDTO, ListBlogsParams, ListBlogsResponse } from './blog.type';

const blogService = {
  async list(params: ListBlogsParams = {}): Promise<ListBlogsResponse> {
    const response = await serverClient.get<ListBlogsResponse>('/blogs', {
      baseURL: `${ServerBackend}/api`,
      params,
    });
    return response.data;
  },

  async getBySlug(slug: string): Promise<BlogDTO> {
    const response = await serverClient.get<BlogDTO>(`/blogs/slug/${encodeURIComponent(slug)}`, {
      baseURL: `${ServerBackend}/api`,
    });
    return response.data;
  },
};

export default blogService;
