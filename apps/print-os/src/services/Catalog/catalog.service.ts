import axios from 'axios';
import { ServerBackend } from '../apiClient';
import type {
  CatalogProductDetail,
  GetCategoryResponse,
  ListCategoriesResponse,
} from './catalog.type';

export class CatalogRequestError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'CatalogRequestError';
    this.status = status;
  }
}

const catalogClient = axios.create({
  baseURL: `${ServerBackend}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

catalogClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const data = error.response?.data as { message?: string; error?: string } | undefined;
      const message =
        data?.message || data?.error || error.message || 'Failed to load catalog data';
      return Promise.reject(new CatalogRequestError(message, status));
    }
    return Promise.reject(new CatalogRequestError('Failed to load catalog data'));
  },
);

export const catalogService = {
  async listCategories(): Promise<ListCategoriesResponse> {
    const response = await catalogClient.get<ListCategoriesResponse>('/catalog/categories');
    return response.data;
  },

  async getCategoryWithProducts(categorySlug: string): Promise<GetCategoryResponse> {
    const response = await catalogClient.get<GetCategoryResponse>(
      `/catalog/categories/${encodeURIComponent(categorySlug)}`,
    );
    return response.data;
  },

  async getProductBySlug(categorySlug: string, productSlug: string): Promise<CatalogProductDetail> {
    const response = await catalogClient.get<CatalogProductDetail>(
      `/catalog/categories/${encodeURIComponent(categorySlug)}/products/${encodeURIComponent(productSlug)}`,
    );
    return response.data;
  },
};

export default catalogService;
