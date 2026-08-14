import { apiClient } from './client.js';

export const referenceDataApi = {
  listGenders: () => apiClient.get('/genders'),
  listMemberStatuses: () => apiClient.get('/member-statuses'),
  listContactMethods: () => apiClient.get('/contact-methods'),
  listNccDivisions: () => apiClient.get('/ncc-divisions'),
  listNccRanks: () => apiClient.get('/ncc-ranks'),
  listNccTrainingSchools: () => apiClient.get('/ncc-training-schools'),
  listSkillCategories: () => apiClient.get('/skill-categories'),
  listSkills: () => apiClient.get('/skills'),
  listOrganizationTypes: () => apiClient.get('/organization-types'),
  listActivityTypes: () => apiClient.get('/activity-types'),
  listLifeStatuses: () => apiClient.get('/life-statuses'),
  listEducationLevels: () => apiClient.get('/education-levels'),
  listAssociationLevels: () => apiClient.get('/association-levels'),
  listActivityBarrierReasons: () => apiClient.get('/activity-barrier-reasons'),
  listFuturePlanOptions: () => apiClient.get('/future-plan-options'),
  listTrainingImpactOptions: () => apiClient.get('/training-impact-options'),
};
