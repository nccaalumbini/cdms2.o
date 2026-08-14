import { apiClient } from './client.js';

export const activitiesApi = {
  list: (publicId) => apiClient.get(`/members/${publicId}/activities`),
  create: (publicId, payload) => apiClient.post(`/members/${publicId}/activities`, payload),
  update: (publicId, activityId, payload) => apiClient.patch(`/members/${publicId}/activities/${activityId}`, payload),
  remove: (publicId, activityId) => apiClient.delete(`/members/${publicId}/activities/${activityId}`),
  listTypes: (publicId) => apiClient.get(`/members/${publicId}/activity-types`),
  attachType: (publicId, activityTypeId) => apiClient.post(`/members/${publicId}/activity-types`, { activityTypeId }),
  detachType: (publicId, activityTypeId) => apiClient.delete(`/members/${publicId}/activity-types/${activityTypeId}`),
};
