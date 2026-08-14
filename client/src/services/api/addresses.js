import { apiClient } from './client.js';

export const addressesApi = {
  listForMember: (publicId) => apiClient.get(`/members/${publicId}/addresses`),
  create: (publicId, payload) => apiClient.post(`/members/${publicId}/addresses`, payload),
  update: (publicId, addressId, payload) => apiClient.patch(`/members/${publicId}/addresses/${addressId}`, payload),
  remove: (publicId, addressId) => apiClient.delete(`/members/${publicId}/addresses/${addressId}`),
};
