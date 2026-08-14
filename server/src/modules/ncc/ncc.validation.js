import { z } from 'zod';

export const batchCreateSchema = z.object({
  code: z.string().trim().min(1).max(20),
  name: z.string().trim().min(1).max(50),
  batchNumber: z.coerce.number().int().positive().optional().nullable(),
  nccDivisionId: z.coerce.number().int().positive().optional().nullable(),
  description: z.string().trim().max(1000).optional().nullable(),
});

export const profileUpsertSchema = z.object({
  serviceNumber: z.string().trim().max(30).optional().nullable(),
  batchId: z.coerce.number().int().positive().optional().nullable(),
  divisionId: z.coerce.number().int().positive().optional().nullable(),
  trainingYearBs: z.coerce.number().int().min(2000).max(2100).optional().nullable(),
  trainingYearRaw: z.string().trim().max(150).optional().nullable(),
  trainingSchoolId: z.coerce.number().int().positive().optional().nullable(),
  passedOutLocation: z.string().trim().max(255).optional().nullable(),
  rankId: z.coerce.number().int().positive().optional().nullable(),
});
