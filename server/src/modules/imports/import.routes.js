import { Router } from 'express';
import { importController } from './import.controller.js';
import { uploadWorkbookMiddleware } from './upload.middleware.js';
import { validateParams, validateQuery } from '../../middleware/validation.js';
import { importPublicIdParamSchema, importListQuerySchema, importPreviewQuerySchema } from './import.validation.js';
import { asyncHandler } from '../../middleware/error-handler.js';
import { importUploadRateLimiter } from '../../middleware/rate-limit.js';

export const importRouter = Router();

importRouter.post('/', importUploadRateLimiter, uploadWorkbookMiddleware, asyncHandler(importController.create));
importRouter.get('/', validateQuery(importListQuerySchema), asyncHandler(importController.list));
importRouter.get('/:publicId', validateParams(importPublicIdParamSchema), asyncHandler(importController.getOne));
importRouter.get(
  '/:publicId/preview',
  validateParams(importPublicIdParamSchema),
  validateQuery(importPreviewQuerySchema),
  asyncHandler(importController.preview)
);
importRouter.get(
  '/:publicId/errors',
  validateParams(importPublicIdParamSchema),
  validateQuery(importPreviewQuerySchema),
  asyncHandler(importController.errors)
);
importRouter.post(
  '/:publicId/commit',
  validateParams(importPublicIdParamSchema),
  asyncHandler(importController.commit)
);
importRouter.post(
  '/:publicId/cancel',
  validateParams(importPublicIdParamSchema),
  asyncHandler(importController.cancel)
);
