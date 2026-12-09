import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response.js';
import * as dashboardService from './dashboard.service.js';

export async function summary(_req: Request, res: Response): Promise<void> {
  const data = await dashboardService.getDashboardSummary();
  sendSuccess(res, data);
}
