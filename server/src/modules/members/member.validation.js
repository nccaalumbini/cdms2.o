import { z } from 'zod';

export const memberCreateSchema = z.object({
  fullName: z.string().trim().min(1).max(200),
  fullNameNe: z.string().trim().max(200).optional().nullable(),
  genderId: z.coerce.number().int().positive().optional().nullable(),
  primaryPhone: z.string().trim().max(20).optional().nullable(),
  primaryEmail: z.string().trim().email().max(255).optional().nullable(),
  statusId: z.coerce.number().int().positive().optional(),
});

export const memberUpdateSchema = memberCreateSchema.partial();

export const memberListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().max(200).optional(),
  provinceId: z.coerce.number().int().positive().optional(),
  districtId: z.coerce.number().int().positive().optional(),
  localGovernmentId: z.coerce.number().int().positive().optional(),
  statusId: z.coerce.number().int().positive().optional(),
});

export const publicIdParamSchema = z.object({
  publicId: z.string().uuid(),
});
