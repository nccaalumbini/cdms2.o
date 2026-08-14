import { apiClient } from './client.js';

export const memberSkillsApi = {
  list: (publicId) => apiClient.get(`/members/${publicId}/skills`),
  attach: (publicId, skillId) => apiClient.post(`/members/${publicId}/skills`, { skillId }),
  detach: (publicId, skillId) => apiClient.delete(`/members/${publicId}/skills/${skillId}`),
};
