import { referenceDataService } from './reference-data.service.js';
import { sendSuccess } from '../../utils/response.js';

function listHandler(serviceMethod) {
  return async (req, res) => {
    const rows = await serviceMethod();
    sendSuccess(res, rows);
  };
}

export const referenceDataController = {
  listGenders: listHandler(referenceDataService.listGenders),
  listMemberStatuses: listHandler(referenceDataService.listMemberStatuses),
  listContactMethods: listHandler(referenceDataService.listContactMethods),
  listNccDivisions: listHandler(referenceDataService.listNccDivisions),
  listNccRanks: listHandler(referenceDataService.listNccRanks),
  listNccTrainingSchools: listHandler(referenceDataService.listNccTrainingSchools),
  listSkillCategories: listHandler(referenceDataService.listSkillCategories),
  listSkills: listHandler(referenceDataService.listSkills),
  listOrganizationTypes: listHandler(referenceDataService.listOrganizationTypes),
  listActivityTypes: listHandler(referenceDataService.listActivityTypes),
  listLifeStatuses: listHandler(referenceDataService.listLifeStatuses),
  listEducationLevels: listHandler(referenceDataService.listEducationLevels),
  listAssociationLevels: listHandler(referenceDataService.listAssociationLevels),
  listActivityBarrierReasons: listHandler(referenceDataService.listActivityBarrierReasons),
  listFuturePlanOptions: listHandler(referenceDataService.listFuturePlanOptions),
  listTrainingImpactOptions: listHandler(referenceDataService.listTrainingImpactOptions),
};
