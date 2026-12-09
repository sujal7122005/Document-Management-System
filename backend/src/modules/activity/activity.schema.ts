import { z } from 'zod';
import { DEFAULT_LIMIT, DEFAULT_PAGE, MAX_LIMIT } from '../../config/constants.js';
import { ACTIVITY_ACTIONS } from '../../models/activity.model.js';

export const listActivityQuerySchema = z.object({
  action: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v === '' ? undefined : v))
    .pipe(z.enum(ACTIVITY_ACTIONS).optional()),
  page: z.coerce.number().int().min(1).default(DEFAULT_PAGE),
  limit: z.coerce.number().int().min(1).max(MAX_LIMIT).default(DEFAULT_LIMIT),
});

export type ListActivityQuery = z.infer<typeof listActivityQuerySchema>;

