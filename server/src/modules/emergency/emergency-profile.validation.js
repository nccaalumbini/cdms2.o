import { z } from 'zod';

export const emergencyProfileUpsertSchema = z.object({
  isAvailable: z.boolean(),
  contactMethodId: z.coerce.number().int().positive().optional().nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
});
