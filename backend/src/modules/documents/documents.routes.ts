import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { uploadLimiter } from '../../middlewares/rateLimiters.js';
import { uploadSingleFile } from '../../middlewares/upload.js';
import { validate } from '../../middlewares/validate.js';
import * as documentsController from './documents.controller.js';
import {
  bulkDeleteDocumentsSchema,
  bulkMoveDocumentsSchema,
  documentIdParamSchema,
  downloadQuerySchema,
  listDocumentsQuerySchema,
  updateDocumentBodySchema,
} from './documents.schema.js';

export const documentsRouter = Router();

documentsRouter.use(authenticate);

documentsRouter.post('/', uploadLimiter, uploadSingleFile, documentsController.upload);
documentsRouter.post(
  '/bulk-move',
  validate({ body: bulkMoveDocumentsSchema }),
  documentsController.bulkMove,
);
documentsRouter.post(
  '/bulk-delete',
  validate({ body: bulkDeleteDocumentsSchema }),
  documentsController.bulkDelete,
);
documentsRouter.get(
  '/',
  validate({ query: listDocumentsQuerySchema }),
  documentsController.list,
);
documentsRouter.get(
  '/:id',
  validate({ params: documentIdParamSchema }),
  documentsController.getById,
);
documentsRouter.get(
  '/:id/download',
  validate({ params: documentIdParamSchema, query: downloadQuerySchema }),
  documentsController.download,
);
documentsRouter.get(
  '/:id/preview',
  validate({ params: documentIdParamSchema }),
  documentsController.preview,
);
documentsRouter.patch(
  '/:id',
  validate({ params: documentIdParamSchema, body: updateDocumentBodySchema }),
  documentsController.update,
);
documentsRouter.delete(
  '/:id',
  validate({ params: documentIdParamSchema }),
  documentsController.remove,
);
