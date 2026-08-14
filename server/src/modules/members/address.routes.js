import { Router } from 'express';
import { addressController } from './address.controller.js';
import { validateBody, validateParams } from '../../middleware/validation.js';
import { addressCreateSchema, addressUpdateSchema, addressIdParamSchema } from './address.validation.js';
import { publicIdParamSchema } from './member.validation.js';
import { asyncHandler } from '../../middleware/error-handler.js';

// Mounted at /api/v1/members/:publicId/addresses
export const memberAddressesRouter = Router({ mergeParams: true });

memberAddressesRouter.get('/', validateParams(publicIdParamSchema), asyncHandler(addressController.list));
memberAddressesRouter.post(
  '/',
  validateParams(publicIdParamSchema),
  validateBody(addressCreateSchema),
  asyncHandler(addressController.create)
);
memberAddressesRouter.patch(
  '/:addressId',
  validateParams(addressIdParamSchema),
  validateBody(addressUpdateSchema),
  asyncHandler(addressController.update)
);
memberAddressesRouter.delete(
  '/:addressId',
  validateParams(addressIdParamSchema),
  asyncHandler(addressController.remove)
);
