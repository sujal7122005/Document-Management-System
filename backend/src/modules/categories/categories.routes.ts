import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import * as categoriesController from './categories.controller.js';
import {
  categoryIdParamSchema,
  createCategorySchema,
  updateCategorySchema,
} from './categories.schema.js';

export const categoriesRouter = Router();

categoriesRouter.use(authenticate);

categoriesRouter.get('/', categoriesController.list);
categoriesRouter.post('/', validate({ body: createCategorySchema }), categoriesController.create);
categoriesRouter.put(
  '/:id',
  validate({ params: categoryIdParamSchema, body: updateCategorySchema }),
  categoriesController.update,
);
categoriesRouter.delete(
  '/:id',
  validate({ params: categoryIdParamSchema }),
  categoriesController.remove,
);
