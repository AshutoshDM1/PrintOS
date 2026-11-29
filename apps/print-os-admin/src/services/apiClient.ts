import axios from 'axios';

export const ApiBackend = import.meta.env.VITE_API_URL;

if (!ApiBackend) {
  throw new Error('Missing required environment variable: VITE_API_URL');
}

export const apiClient = axios.create({
  baseURL: `${ApiBackend}/api`,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.error ||
      error?.response?.data?.message ||
      error?.message ||
      'An unexpected error occurred';
    return Promise.reject(new Error(message));
  },
);
