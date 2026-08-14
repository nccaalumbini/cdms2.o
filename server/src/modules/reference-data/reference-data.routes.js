import { Router } from 'express';
import { referenceDataController } from './reference-data.controller.js';
import { asyncHandler } from '../../middleware/error-handler.js';

export const referenceDataRouter = Router();

referenceDataRouter.get('/genders', asyncHandler(referenceDataController.listGenders));
referenceDataRouter.get('/member-statuses', asyncHandler(referenceDataController.listMemberStatuses));
referenceDataRouter.get('/contact-methods', asyncHandler(referenceDataController.listContactMethods));
referenceDataRouter.get('/ncc-divisions', asyncHandler(referenceDataController.listNccDivisions));
referenceDataRouter.get('/ncc-ranks', asyncHandler(referenceDataController.listNccRanks));
referenceDataRouter.get('/ncc-training-schools', asyncHandler(referenceDataController.listNccTrainingSchools));
referenceDataRouter.get('/skill-categories', asyncHandler(referenceDataController.listSkillCategories));
referenceDataRouter.get('/skills', asyncHandler(referenceDataController.listSkills));
referenceDataRouter.get('/organization-types', asyncHandler(referenceDataController.listOrganizationTypes));
referenceDataRouter.get('/activity-types', asyncHandler(referenceDataController.listActivityTypes));
referenceDataRouter.get('/life-statuses', asyncHandler(referenceDataController.listLifeStatuses));
referenceDataRouter.get('/education-levels', asyncHandler(referenceDataController.listEducationLevels));
referenceDataRouter.get('/association-levels', asyncHandler(referenceDataController.listAssociationLevels));
referenceDataRouter.get('/activity-barrier-reasons', asyncHandler(referenceDataController.listActivityBarrierReasons));
referenceDataRouter.get('/future-plan-options', asyncHandler(referenceDataController.listFuturePlanOptions));
referenceDataRouter.get('/training-impact-options', asyncHandler(referenceDataController.listTrainingImpactOptions));
