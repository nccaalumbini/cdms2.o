import { Router } from 'express';
import { nccController } from './ncc.controller.js';
import { validateBody, validateParams } from '../../middleware/validation.js';
import { batchCreateSchema, profileUpsertSchema } from './ncc.validation.js';
import { publicIdParamSchema } from '../members/member.validation.js';
import { asyncHandler } from '../../middleware/error-handler.js';

// Mounted at /api/v1/ncc
export const nccRouter = Router();
nccRouter.get('/batches', asyncHandler(nccController.listBatches));
nccRouter.post('/batches', validateBody(batchCreateSchema), asyncHandler(nccController.createBatch));

// Mounted at /api/v1/members/:publicId/ncc-profile
export const memberNccProfileRouter = Router({ mergeParams: true });
memberNccProfileRouter.get('/', validateParams(publicIdParamSchema), asyncHandler(nccController.getProfile));
memberNccProfileRouter.put(
  '/',
  validateParams(publicIdParamSchema),
  validateBody(profileUpsertSchema),
  asyncHandler(nccController.upsertProfile)
);
