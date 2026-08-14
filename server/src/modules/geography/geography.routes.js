import { Router } from 'express';
import { geographyController } from './geography.controller.js';
import { validateParams } from '../../middleware/validation.js';
import { idParamSchema } from './geography.validation.js';
import { asyncHandler } from '../../middleware/error-handler.js';

export const geographyRouter = Router();

geographyRouter.get('/provinces', asyncHandler(geographyController.listProvinces));
geographyRouter.get(
  '/provinces/:id/districts',
  validateParams(idParamSchema),
  asyncHandler(geographyController.listDistricts)
);
geographyRouter.get(
  '/districts/:id/local-governments',
  validateParams(idParamSchema),
  asyncHandler(geographyController.listLocalGovernments)
);
geographyRouter.get(
  '/local-governments/:id/wards',
  validateParams(idParamSchema),
  asyncHandler(geographyController.listWards)
);
