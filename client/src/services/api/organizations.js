import { apiClient } from './client.js';

export const organizationsApi = {
  list: () => apiClient.get('/organizations'),
  create: (payload) => apiClient.post('/organizations', payload),
  listForMember: (publicId) => apiClient.get(`/members/${publicId}/organizations`),
  attach: (publicId, payload) => apiClient.post(`/members/${publicId}/organizations`, payload),
  detach: (publicId, organizationId) => apiClient.delete(`/members/${publicId}/organizations/${organizationId}`),
};
