import { apiClient } from './client.js';

export const geographyApi = {
  listProvinces: () => apiClient.get('/provinces'),
  listDistricts: (provinceId) => apiClient.get(`/provinces/${provinceId}/districts`),
  listLocalGovernments: (districtId) => apiClient.get(`/districts/${districtId}/local-governments`),
  listWards: (localGovernmentId) => apiClient.get(`/local-governments/${localGovernmentId}/wards`),
};
