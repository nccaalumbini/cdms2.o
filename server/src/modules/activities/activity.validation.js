import { z } from 'zod';

export const activityCreateSchema = z.object({
  activityTypeId: z.coerce.number().int().positive().optional().nullable(),
  organizationId: z.coerce.number().int().positive().optional().nullable(),
  title: z.string().trim().max(255).optional().nullable(),
  activityDate: z.string().date().optional().nullable(),
  location: z.string().trim().max(255).optional().nullable(),
  description: z.string().trim().max(5000).optional().nullable(),
  coordinationDetails: z.string().trim().max(5000).optional().nullable(),
});

export const activityUpdateSchema = activityCreateSchema.partial().extend({
  effectiveness: z.string().trim().max(5000).optional().nullable(),
});

export const activityIdParamSchema = z.object({
  publicId: z.string().uuid(),
  activityId: z.coerce.number().int().positive(),
});

export const attachActivityTypeSchema = z.object({
  activityTypeId: z.coerce.number().int().positive(),
});

export const activityTypeIdParamSchema = z.object({
  publicId: z.string().uuid(),
  activityTypeId: z.coerce.number().int().positive(),
});
