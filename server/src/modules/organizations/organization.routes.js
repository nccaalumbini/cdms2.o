import { Router } from 'express';
import { organizationController } from './organization.controller.js';
import { validateBody, validateParams } from '../../middleware/validation.js';
import {
  organizationCreateSchema,
  attachOrganizationSchema,
  organizationIdParamSchema,
} from './organization.validation.js';
import { publicIdParamSchema } from '../members/member.validation.js';
import { asyncHandler } from '../../middleware/error-handler.js';

// Mounted at /api/v1/organizations
export const organizationRouter = Router();
organizationRouter.get('/', asyncHandler(organizationController.list));
organizationRouter.post('/', validateBody(organizationCreateSchema), asyncHandler(organizationController.create));

// Mounted at /api/v1/members/:publicId/organizations
export const memberOrganizationsRouter = Router({ mergeParams: true });
memberOrganizationsRouter.get(
  '/',
  validateParams(publicIdParamSchema),
  asyncHandler(organizationController.listForMember)
);
memberOrganizationsRouter.post(
  '/',
  validateParams(publicIdParamSchema),
  validateBody(attachOrganizationSchema),
  asyncHandler(organizationController.attach)
);
memberOrganizationsRouter.delete(
  '/:organizationId',
  validateParams(organizationIdParamSchema),
  asyncHandler(organizationController.detach)
);
