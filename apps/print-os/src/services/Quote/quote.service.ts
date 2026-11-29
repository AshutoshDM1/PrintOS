import axios from 'axios';
import { ServerBackend } from '../apiClient';
import type { CreateQuotePayload, QuoteSnapshot } from './quote.type';

export class QuoteRequestError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'QuoteRequestError';
    this.status = status;
  }
}

const quoteClient = axios.create({
  baseURL: `${ServerBackend}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

quoteClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const data = error.response?.data as { message?: string; error?: string } | undefined;
      const message =
        data?.message || data?.error || error.message || 'Failed to compute server quote';
      return Promise.reject(new QuoteRequestError(message, status));
    }
    return Promise.reject(new QuoteRequestError('Failed to compute server quote'));
  },
);

export const quoteService = {
  async createQuote(payload: CreateQuotePayload): Promise<QuoteSnapshot> {
    const response = await quoteClient.post<QuoteSnapshot>('/quotes', payload);
    return response.data;
  },

  async getQuoteById(quoteId: string): Promise<QuoteSnapshot> {
    const response = await quoteClient.get<QuoteSnapshot>(`/quotes/${encodeURIComponent(quoteId)}`);
    return response.data;
  },
};

export default quoteService;
