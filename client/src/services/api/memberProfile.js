import { apiClient } from './client.js';

export const memberProfileApi = {
  getExtras: (publicId) => apiClient.get(`/members/${publicId}/profile-extras`),
};
