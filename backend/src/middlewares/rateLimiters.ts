import rateLimit from 'express-rate-limit';
import type { Request } from 'express';
import { UPLOAD_RATE_LIMIT_MAX } from '../config/constants.js';
import { env } from '../config/env.js';

function rateLimitResponse(code: string, message: string) {
  return {
    success: false,
    error: {
      code,
      message,
    },
  };
}

export const globalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MIN * 60 * 1000,
  limit: env.RATE_LIMIT_MAX,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => env.NODE_ENV === 'test',
  message: rateLimitResponse('RATE_LIMITED', 'Too many requests, please try again later.'),
});

export const authLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MIN * 60 * 1000,
  limit: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => env.NODE_ENV === 'test',
  message: rateLimitResponse(
    'AUTH_RATE_LIMITED',
    'Too many authentication attempts, please wait and try again.',
  ),
});

export const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: UPLOAD_RATE_LIMIT_MAX,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => env.NODE_ENV === 'test',
  keyGenerator: (req: Request) => req.user?.id ?? req.ip ?? 'anonymous',
  message: rateLimitResponse(
    'UPLOAD_RATE_LIMITED',
    'Too many uploads in a short period. Please try again shortly.',
  ),
});
