import { z } from 'zod';
import { objectIdSchema } from '../../middlewares/validate.js';

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Color must be a valid 6-digit hex code (e.g. #5B5BD6).');

export const categoryIdParamSchema = z.object({
  id: objectIdSchema,
});

export const createCategorySchema = z.object({
  name: z
    .string({ required_error: 'Category name is required.' })
    .trim()
    .min(2, 'Category name must be at least 2 characters.')
    .max(40, 'Category name must be at most 40 characters.'),
  description: z
    .string()
    .trim()
    .max(200, 'Description must be at most 200 characters.')
    .optional()
    .default(''),
  color: hexColorSchema.optional(),
});

export const updateCategorySchema = z.object({
  name: z
    .string({ required_error: 'Category name is required.' })
    .trim()
    .min(2, 'Category name must be at least 2 characters.')
    .max(40, 'Category name must be at most 40 characters.'),
  description: z
    .string()
    .trim()
    .max(200, 'Description must be at most 200 characters.')
    .optional(),
  color: hexColorSchema.optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
