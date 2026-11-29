import axios from 'axios';

export const ApiBackend = process.env.NEXT_PUBLIC_API_URL;
export const ServerBackend = process.env.NEXT_PUBLIC_SERVER_URL;

if (!ApiBackend) {
  throw new Error('Missing required environment variable: NEXT_PUBLIC_API_URL');
}

if (!ServerBackend) {
  throw new Error('Missing required environment variable: NEXT_PUBLIC_SERVER_URL');
}

export const apiClient = axios.create({
  baseURL: `${ApiBackend}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const serverClient = axios.create({
  baseURL: `${ServerBackend}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

const handleResponseError = (error: any) => {
  const message =
    error?.response?.data?.error ||
    error?.response?.data?.message ||
    error?.message ||
    'An unexpected error occurred';
  return Promise.reject(new Error(message));
};

apiClient.interceptors.response.use((response) => response, handleResponseError);
serverClient.interceptors.response.use((response) => response, handleResponseError);
