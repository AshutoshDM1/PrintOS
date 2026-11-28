import { apiClient } from '../apiClient';
import type { HealthResponse } from './health.type';

export const healthService = {
  getHealth: async (): Promise<HealthResponse> => {
    const response = await apiClient.get<HealthResponse>('/health');
    return response.data;
  },
};
