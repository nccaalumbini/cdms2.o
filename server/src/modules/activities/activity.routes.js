import { Router } from 'express';
import { activityController } from './activity.controller.js';
import { validateBody, validateParams } from '../../middleware/validation.js';
import {
  activityCreateSchema,
  activityUpdateSchema,
  activityIdParamSchema,
  attachActivityTypeSchema,
  activityTypeIdParamSchema,
} from './activity.validation.js';
import { publicIdParamSchema } from '../members/member.validation.js';
import { asyncHandler } from '../../middleware/error-handler.js';

// Mounted at /api/v1/members/:publicId/activities
export const memberActivitiesRouter = Router({ mergeParams: true });
memberActivitiesRouter.get('/', validateParams(publicIdParamSchema), asyncHandler(activityController.listActivities));
memberActivitiesRouter.post(
  '/',
  validateParams(publicIdParamSchema),
  validateBody(activityCreateSchema),
  asyncHandler(activityController.createActivity)
);
memberActivitiesRouter.patch(
  '/:activityId',
  validateParams(activityIdParamSchema),
  validateBody(activityUpdateSchema),
  asyncHandler(activityController.updateActivity)
);
memberActivitiesRouter.delete(
  '/:activityId',
  validateParams(activityIdParamSchema),
  asyncHandler(activityController.deleteActivity)
);

// Mounted at /api/v1/members/:publicId/activity-types
export const memberActivityTypesRouter = Router({ mergeParams: true });
memberActivityTypesRouter.get(
  '/',
  validateParams(publicIdParamSchema),
  asyncHandler(activityController.listActivityTypes)
);
memberActivityTypesRouter.post(
  '/',
  validateParams(publicIdParamSchema),
  validateBody(attachActivityTypeSchema),
  asyncHandler(activityController.attachActivityType)
);
memberActivityTypesRouter.delete(
  '/:activityTypeId',
  validateParams(activityTypeIdParamSchema),
  asyncHandler(activityController.detachActivityType)
);
