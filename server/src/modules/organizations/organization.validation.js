import { z } from 'zod';

export const organizationCreateSchema = z.object({
  organizationTypeId: z.coerce.number().int().positive().optional().nullable(),
  nameNe: z.string().trim().max(200).optional().nullable(),
  nameEn: z.string().trim().min(1).max(200),
});

export const attachOrganizationSchema = z.object({
  organizationId: z.coerce.number().int().positive(),
  role: z.string().trim().max(100).optional().nullable(),
  joinedDate: z.string().date().optional().nullable(),
});

export const organizationIdParamSchema = z.object({
  publicId: z.string().uuid(),
  organizationId: z.coerce.number().int().positive(),
});
