import { z } from 'zod';
import { DEFAULT_LIMIT, DEFAULT_PAGE, MAX_LIMIT } from '../../config/constants.js';
import { objectIdSchema } from '../../middlewares/validate.js';

export const documentIdParamSchema = z.object({
  id: objectIdSchema,
});

export const uploadDocumentBodySchema = z.object({
  name: z
    .string({ required_error: 'Document name is required.' })
    .trim()
    .min(2, 'Document name must be at least 2 characters.')
    .max(150, 'Document name must be at most 150 characters.'),
  categoryId: objectIdSchema,
  description: z
    .string()
    .trim()
    .max(1000, 'Description must be at most 1000 characters.')
    .optional()
    .default(''),
});

export const updateDocumentBodySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Document name must be at least 2 characters.')
      .max(150, 'Document name must be at most 150 characters.')
      .optional(),
    categoryId: objectIdSchema.optional(),
    description: z
      .string()
      .trim()
      .max(1000, 'Description must be at most 1000 characters.')
      .optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined || data.categoryId !== undefined || data.description !== undefined,
    { message: 'At least one field must be provided to update.' },
  );

const optionalCategoryParam = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val === '' ? undefined : val))
  .pipe(objectIdSchema.optional());

export const listDocumentsQuerySchema = z.object({
  search: z
    .string()
    .trim()
    .max(100, 'Search query must be at most 100 characters.')
    .optional()
    .transform((val) => (val === '' ? undefined : val)),
  category: optionalCategoryParam,
  mine: z
    .enum(['true', 'false'])
    .optional()
    .transform((val) => val === 'true'),
  sort: z.enum(['newest', 'oldest']).default('newest'),
  page: z.coerce.number().int().min(1).default(DEFAULT_PAGE),
  limit: z.coerce.number().int().min(1).max(MAX_LIMIT).default(DEFAULT_LIMIT),
});

export const downloadQuerySchema = z.object({
  inline: z
    .enum(['true', 'false'])
    .optional()
    .transform((val) => val === 'true'),
});

export const bulkDeleteDocumentsSchema = z.object({
  ids: z
    .array(objectIdSchema)
    .min(1, 'Select at least one document.')
    .max(50, 'Cannot process more than 50 documents at once.'),
});

export const bulkMoveDocumentsSchema = z.object({
  ids: z
    .array(objectIdSchema)
    .min(1, 'Select at least one document.')
    .max(50, 'Cannot process more than 50 documents at once.'),
  categoryId: objectIdSchema,
});

export type UploadDocumentBody = z.infer<typeof uploadDocumentBodySchema>;
export type UpdateDocumentBody = z.infer<typeof updateDocumentBodySchema>;
export type ListDocumentsQuery = z.infer<typeof listDocumentsQuerySchema>;
export type DownloadQuery = z.infer<typeof downloadQuerySchema>;
export type BulkDeleteDocumentsBody = z.infer<typeof bulkDeleteDocumentsSchema>;
export type BulkMoveDocumentsBody = z.infer<typeof bulkMoveDocumentsSchema>;
