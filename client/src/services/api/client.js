import axios from 'axios';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  timeout: 10000,
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const envelope = error.response?.data;
    const message = envelope?.error?.message || error.message || 'Request failed.';
    return Promise.reject(
      Object.assign(new Error(message), { code: envelope?.error?.code, details: envelope?.error?.details })
    );
  }
);
