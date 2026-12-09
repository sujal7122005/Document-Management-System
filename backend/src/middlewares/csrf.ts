import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function csrfProtection(req: Request, _res: Response, next: NextFunction): void {
  if (!STATE_CHANGING_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }

  const headerValue = req.get('X-Requested-With');
  if (headerValue !== 'XMLHttpRequest') {
    next(new ApiError(403, 'CSRF_HEADER_REQUIRED', 'Missing required X-Requested-With header.'));
    return;
  }

  next();
}
