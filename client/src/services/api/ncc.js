import { apiClient } from './client.js';

export const nccApi = {
  listBatches: () => apiClient.get('/ncc/batches'),
  createBatch: (payload) => apiClient.post('/ncc/batches', payload),
  getProfile: (publicId) => apiClient.get(`/members/${publicId}/ncc-profile`),
  upsertProfile: (publicId, payload) => apiClient.put(`/members/${publicId}/ncc-profile`, payload),
};
