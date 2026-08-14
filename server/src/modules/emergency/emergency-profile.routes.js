import { Router } from 'express';
import { emergencyProfileController } from './emergency-profile.controller.js';
import { validateBody, validateParams } from '../../middleware/validation.js';
import { emergencyProfileUpsertSchema } from './emergency-profile.validation.js';
import { publicIdParamSchema } from '../members/member.validation.js';
import { asyncHandler } from '../../middleware/error-handler.js';

// Mounted at /api/v1/members/:publicId/emergency-profile
export const memberEmergencyProfileRouter = Router({ mergeParams: true });
memberEmergencyProfileRouter.get(
  '/',
  validateParams(publicIdParamSchema),
  asyncHandler(emergencyProfileController.get)
);
memberEmergencyProfileRouter.put(
  '/',
  validateParams(publicIdParamSchema),
  validateBody(emergencyProfileUpsertSchema),
  asyncHandler(emergencyProfileController.upsert)
);
