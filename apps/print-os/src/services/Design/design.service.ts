import axios from 'axios';
import { ServerBackend } from '../apiClient';
import type { SaveDesignPayload, SavedDesign } from './design.type';

function getAuthHeaders(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const token = window.localStorage.getItem('printos_access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const designClient = axios.create({
  baseURL: `${ServerBackend}/api`,
  headers: { 'Content-Type': 'application/json' },
});

designClient.interceptors.request.use((config) => {
  for (const [key, value] of Object.entries(getAuthHeaders())) {
    config.headers.set(key, value);
  }
  return config;
});

export const designService = {
  async listDesigns(): Promise<{ items: SavedDesign[] }> {
    const res = await designClient.get<{ items: SavedDesign[] }>('/designs');
    return res.data;
  },

  async getDesign(designId: string): Promise<SavedDesign> {
    const res = await designClient.get<SavedDesign>(`/designs/${encodeURIComponent(designId)}`);
    return res.data;
  },

  async saveDesign(payload: SaveDesignPayload): Promise<SavedDesign> {
    const res = await designClient.post<SavedDesign>('/designs', payload);
    return res.data;
  },

  async deleteDesign(designId: string): Promise<{ deleted: boolean }> {
    const res = await designClient.delete<{ deleted: boolean }>(
      `/designs/${encodeURIComponent(designId)}`,
    );
    return res.data;
  },
};

export default designService;
