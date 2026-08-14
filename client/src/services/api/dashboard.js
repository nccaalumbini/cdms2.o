import { apiClient } from './client.js';

export const dashboardApi = {
  getOverview: () => apiClient.get('/dashboard/overview'),
  getGeography: () => apiClient.get('/dashboard/geography'),
  getNcc: () => apiClient.get('/dashboard/ncc'),
  getDemographics: () => apiClient.get('/dashboard/demographics'),
};
