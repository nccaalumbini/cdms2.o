import { z } from 'zod';

export const importPublicIdParamSchema = z.object({
  publicId: z.string().uuid(),
});

export const importListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});

export const importPreviewQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(200).default(50),
  status: z
    .enum(['PENDING', 'VALID', 'WARNING', 'ERROR', 'IMPORTED', 'SKIPPED', 'NEEDS_REVIEW', 'DUPLICATE'])
    .optional(),
  duplicateStatus: z.enum(['EXACT_DUPLICATE', 'POSSIBLE_DUPLICATE', 'NEW', 'UPDATE_EXISTING', 'INVALID']).optional(),
});
