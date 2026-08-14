import { apiClient } from './client.js';

export const emergencyApi = {
  get: (publicId) => apiClient.get(`/members/${publicId}/emergency-profile`),
  upsert: (publicId, payload) => apiClient.put(`/members/${publicId}/emergency-profile`, payload),
};
