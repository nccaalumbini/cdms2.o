import { Router } from 'express';
import { memberProfileController } from './member-profile.controller.js';
import { validateParams } from '../../middleware/validation.js';
import { publicIdParamSchema } from './member.validation.js';
import { asyncHandler } from '../../middleware/error-handler.js';

// Mounted at /api/v1/members/:publicId/profile-extras
export const memberProfileRouter = Router({ mergeParams: true });

memberProfileRouter.get('/', validateParams(publicIdParamSchema), asyncHandler(memberProfileController.getExtras));
