import { apiClient } from './client.js';

export const membersApi = {
  list: (params) => apiClient.get('/members', { params }),
  getByPublicId: (publicId) => apiClient.get(`/members/${publicId}`),
  create: (payload) => apiClient.post('/members', payload),
  update: (publicId, payload) => apiClient.patch(`/members/${publicId}`, payload),
  remove: (publicId) => apiClient.delete(`/members/${publicId}`),
};
