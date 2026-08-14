import { z } from 'zod';

export const addressCreateSchema = z.object({
  addressType: z.enum(['PERMANENT', 'TEMPORARY']),
  provinceId: z.coerce.number().int().positive().optional().nullable(),
  districtId: z.coerce.number().int().positive().optional().nullable(),
  localGovernmentId: z.coerce.number().int().positive().optional().nullable(),
  wardId: z.coerce.number().int().positive().optional().nullable(),
  tole: z.string().trim().max(200).optional().nullable(),
  isCurrent: z.coerce.boolean().optional(),
  validFrom: z.string().date().optional().nullable(),
  validTo: z.string().date().optional().nullable(),
});

export const addressUpdateSchema = addressCreateSchema.partial().omit({ addressType: true });

export const addressIdParamSchema = z.object({
  publicId: z.string().uuid(),
  addressId: z.coerce.number().int().positive(),
});
