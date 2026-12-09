import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response.js';
import type { ListActivityQuery } from './activity.schema.js';
import * as activityService from './activity.service.js';

export async function list(req: Request, res: Response): Promise<void> {
  const query = req.validated?.query as ListActivityQuery;
  const { items, meta } = await activityService.listActivity(query);
  sendSuccess(res, items, meta);
}

