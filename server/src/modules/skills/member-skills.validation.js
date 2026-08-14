import { z } from 'zod';

export const attachSkillSchema = z.object({
  skillId: z.coerce.number().int().positive(),
});

export const skillIdParamSchema = z.object({
  publicId: z.string().uuid(),
  skillId: z.coerce.number().int().positive(),
});
