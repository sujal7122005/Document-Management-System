import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import * as activityController from './activity.controller.js';
import { listActivityQuerySchema } from './activity.schema.js';

export const activityRouter = Router();

activityRouter.use(authenticate);
activityRouter.get('/', validate({ query: listActivityQuerySchema }), activityController.list);

