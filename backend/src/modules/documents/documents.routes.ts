import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { uploadLimiter } from '../../middlewares/rateLimiters.js';
import { uploadSingleFile } from '../../middlewares/upload.js';
import { validate } from '../../middlewares/validate.js';
import * as documentsController from './documents.controller.js';
import {
  documentIdParamSchema,
  downloadQuerySchema,
  listDocumentsQuerySchema,
  updateDocumentBodySchema,
} from './documents.schema.js';

export const documentsRouter = Router();

documentsRouter.use(authenticate);

documentsRouter.post('/', uploadLimiter, uploadSingleFile, documentsController.upload);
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
