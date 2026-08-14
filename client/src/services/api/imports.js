import { apiClient } from './client.js';

export const importsApi = {
  list: (params) => apiClient.get('/imports', { params }),
  getOne: (publicId) => apiClient.get(`/imports/${publicId}`),
  preview: (publicId, params) => apiClient.get(`/imports/${publicId}/preview`, { params }),
  errors: (publicId, params) => apiClient.get(`/imports/${publicId}/errors`, { params }),
  commit: (publicId) => apiClient.post(`/imports/${publicId}/commit`),
  cancel: (publicId) => apiClient.post(`/imports/${publicId}/cancel`),
  upload: (file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/imports', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
  },
};
