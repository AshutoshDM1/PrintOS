import axios from 'axios';
import { ServerBackend } from '../apiClient';
import type {
  ArtworkUploadPayload,
  ArtworkUploadResult,
  CreateDraftPayload,
  DraftOrder,
} from './draft.type';

export class DraftRequestError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'DraftRequestError';
    this.status = status;
  }
}

function getAuthHeaders(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const token = window.localStorage.getItem('printos_access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const draftClient = axios.create({
  baseURL: `${ServerBackend}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

draftClient.interceptors.request.use((config) => {
  const authHeaders = getAuthHeaders();
  for (const [key, value] of Object.entries(authHeaders)) {
    config.headers.set(key, value);
  }
  return config;
});

draftClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const data = error.response?.data as { message?: string; error?: string } | undefined;
      const message = data?.message || data?.error || error.message || 'Draft order request failed';
      return Promise.reject(new DraftRequestError(message, status));
    }
    return Promise.reject(new DraftRequestError('Draft order request failed'));
  },
);

export const draftService = {
  async uploadArtwork(payload: ArtworkUploadPayload): Promise<ArtworkUploadResult> {
    const response = await draftClient.post<ArtworkUploadResult>('/drafts/artwork', payload);
    return response.data;
  },

  async createDraft(payload: CreateDraftPayload): Promise<DraftOrder> {
    const response = await draftClient.post<DraftOrder>('/drafts', payload);
    return response.data;
  },

  async listDrafts(): Promise<{ items: DraftOrder[] }> {
    const response = await draftClient.get<{ items: DraftOrder[] }>('/drafts');
    return response.data;
  },

  async getDraft(draftId: string): Promise<DraftOrder> {
    const response = await draftClient.get<DraftOrder>(`/drafts/${encodeURIComponent(draftId)}`);
    return response.data;
  },

  async getArtworkSignedUrl(draftId: string) {
    const response = await draftClient.get<{ url: string; fileName: string; mimeType: string }>(
      `/drafts/${encodeURIComponent(draftId)}/artwork-url`,
    );
    return response.data;
  },

  async getProofSignedUrl(draftId: string, proofVersionId: string) {
    const response = await draftClient.get<{ url: string; fileName: string; mimeType: string }>(
      `/drafts/${encodeURIComponent(draftId)}/proofs/${encodeURIComponent(proofVersionId)}/signed-url`,
    );
    return response.data;
  },

  async approveProof(draftId: string, proofVersionId: string): Promise<DraftOrder> {
    const response = await draftClient.post<DraftOrder>(
      `/drafts/${encodeURIComponent(draftId)}/proofs/approve`,
      { draftId, proofVersionId },
    );
    return response.data;
  },

  async requestProofChanges(
    draftId: string,
    proofVersionId: string,
    note: string,
  ): Promise<DraftOrder> {
    const response = await draftClient.post<DraftOrder>(
      `/drafts/${encodeURIComponent(draftId)}/proofs/request-changes`,
      { draftId, proofVersionId, note },
    );
    return response.data;
  },
};

export default draftService;
