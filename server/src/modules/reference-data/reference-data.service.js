import { referenceDataRepository } from './reference-data.repository.js';

export const referenceDataService = {
  listGenders: referenceDataRepository.listGenders,
  listMemberStatuses: referenceDataRepository.listMemberStatuses,
  listContactMethods: referenceDataRepository.listContactMethods,
  listNccDivisions: referenceDataRepository.listNccDivisions,
  listNccRanks: referenceDataRepository.listNccRanks,
  listNccTrainingSchools: referenceDataRepository.listNccTrainingSchools,
  listSkillCategories: referenceDataRepository.listSkillCategories,
  listSkills: referenceDataRepository.listSkills,
  listOrganizationTypes: referenceDataRepository.listOrganizationTypes,
  listActivityTypes: referenceDataRepository.listActivityTypes,
  listLifeStatuses: referenceDataRepository.listLifeStatuses,
  listEducationLevels: referenceDataRepository.listEducationLevels,
  listAssociationLevels: referenceDataRepository.listAssociationLevels,
  listActivityBarrierReasons: referenceDataRepository.listActivityBarrierReasons,
  listFuturePlanOptions: referenceDataRepository.listFuturePlanOptions,
  listTrainingImpactOptions: referenceDataRepository.listTrainingImpactOptions,
};
