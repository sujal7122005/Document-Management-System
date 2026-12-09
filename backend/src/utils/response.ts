import type { Response } from 'express';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function sendSuccess<T, M = undefined>(
  res: Response,
  data: T,
  meta?: M,
  statusCode = 200,
): void {
  if (meta !== undefined) {
    res.status(statusCode).json({ success: true, data, meta });
    return;
  }
  res.status(statusCode).json({ success: true, data });
}

export function sendCreated<T>(res: Response, data: T): void {
  sendSuccess(res, data, undefined, 201);
}
