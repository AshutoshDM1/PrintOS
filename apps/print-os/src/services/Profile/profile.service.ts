import axios from 'axios';
import { ServerBackend } from '../apiClient';
import type {
  CreateAddressPayload,
  CustomerAddress,
  CustomerProfileMe,
  UpdateProfilePayload,
} from './profile.type';

export class ProfileRequestError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ProfileRequestError';
    this.status = status;
  }
}

const profileClient = axios.create({
  baseURL: `${ServerBackend}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

profileClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = window.localStorage.getItem('printos_access_token');
    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }
  }
  return config;
});

profileClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const data = error.response?.data as { message?: string; error?: string } | undefined;
      const message = data?.message || data?.error || error.message || 'Profile request failed';
      return Promise.reject(new ProfileRequestError(message, status));
    }
    return Promise.reject(new ProfileRequestError('Profile request failed'));
  },
);

export const profileService = {
  async getMe(): Promise<CustomerProfileMe> {
    const response = await profileClient.get<CustomerProfileMe>('/profile');
    return response.data;
  },

  async updateMe(payload: UpdateProfilePayload): Promise<CustomerProfileMe> {
    const response = await profileClient.patch<CustomerProfileMe>('/profile', payload);
    return response.data;
  },

  async createAddress(payload: CreateAddressPayload): Promise<CustomerAddress> {
    const response = await profileClient.post<CustomerAddress>('/profile/addresses', payload);
    return response.data;
  },

  async deleteAddress(addressId: string): Promise<{ success: boolean }> {
    const response = await profileClient.delete<{ success: boolean }>(
      `/profile/addresses/${encodeURIComponent(addressId)}`,
    );
    return response.data;
  },
};

export default profileService;
