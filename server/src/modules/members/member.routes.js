import { Router } from 'express';
import { memberController } from './member.controller.js';
import { validateBody, validateParams, validateQuery } from '../../middleware/validation.js';
import {
  memberCreateSchema,
  memberUpdateSchema,
  memberListQuerySchema,
  publicIdParamSchema,
} from './member.validation.js';
import { asyncHandler } from '../../middleware/error-handler.js';

export const memberRouter = Router();

memberRouter.get('/', validateQuery(memberListQuerySchema), asyncHandler(memberController.list));
memberRouter.post('/', validateBody(memberCreateSchema), asyncHandler(memberController.create));
memberRouter.get('/:publicId', validateParams(publicIdParamSchema), asyncHandler(memberController.getOne));
memberRouter.patch(
  '/:publicId',
  validateParams(publicIdParamSchema),
  validateBody(memberUpdateSchema),
  asyncHandler(memberController.update)
);
memberRouter.delete('/:publicId', validateParams(publicIdParamSchema), asyncHandler(memberController.remove));
