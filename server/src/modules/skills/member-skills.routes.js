import { Router } from 'express';
import { memberSkillsController } from './member-skills.controller.js';
import { validateBody, validateParams } from '../../middleware/validation.js';
import { attachSkillSchema, skillIdParamSchema } from './member-skills.validation.js';
import { publicIdParamSchema } from '../members/member.validation.js';
import { asyncHandler } from '../../middleware/error-handler.js';

// Mounted at /api/v1/members/:publicId/skills
export const memberSkillsRouter = Router({ mergeParams: true });

memberSkillsRouter.get('/', validateParams(publicIdParamSchema), asyncHandler(memberSkillsController.list));
memberSkillsRouter.post(
  '/',
  validateParams(publicIdParamSchema),
  validateBody(attachSkillSchema),
  asyncHandler(memberSkillsController.attach)
);
memberSkillsRouter.delete('/:skillId', validateParams(skillIdParamSchema), asyncHandler(memberSkillsController.detach));
