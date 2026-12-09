import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import multer from 'multer';
import { ZodError } from 'zod';
import { logger } from '../config/logger.js';
import { ApiError, type ApiErrorDetail } from '../utils/ApiError.js';

interface MongoDuplicateError extends Error {
  code?: number;
  keyPattern?: Record<string, unknown>;
}

function resolveDuplicateError(err: MongoDuplicateError): ApiError {
  const keys = Object.keys(err.keyPattern ?? {});
  if (keys.includes('contentHash')) {
    return new ApiError(409, 'DUPLICATE_DOCUMENT', 'A document with identical content already exists.');
  }
  if (keys.includes('nameLower')) {
    return new ApiError(409, 'CATEGORY_EXISTS', 'A category with this name already exists.');
  }
  if (keys.includes('email')) {
    return new ApiError(409, 'EMAIL_TAKEN', 'An account with this email already exists.');
  }
  return new ApiError(409, 'DUPLICATE_RESOURCE', 'A conflicting resource already exists.');
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const requestId = typeof req.id === 'string' || typeof req.id === 'number' ? String(req.id) : undefined;

  let apiError: ApiError;

  if (err instanceof ApiError) {
    apiError = err;
  } else if (err instanceof ZodError) {
    const details: ApiErrorDetail[] = err.issues.map((issue) => ({
      field: issue.path.join('.') || undefined,
      message: issue.message,
    }));
    apiError = new ApiError(400, 'VALIDATION_ERROR', 'Validation failed.', details);
  } else if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      apiError = new ApiError(413, 'FILE_TOO_LARGE', 'Uploaded file exceeds the maximum allowed size.');
    } else {
      apiError = new ApiError(400, 'UPLOAD_ERROR', err.message || 'Invalid multipart upload.');
    }
  } else if (err instanceof mongoose.Error.CastError) {
    apiError = new ApiError(400, 'INVALID_ID', 'Invalid identifier format.');
  } else if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as MongoDuplicateError).code === 11000
  ) {
    apiError = resolveDuplicateError(err as MongoDuplicateError);
  } else if (err instanceof jwt.JsonWebTokenError || err instanceof jwt.TokenExpiredError) {
    apiError = new ApiError(401, 'UNAUTHENTICATED', 'Authentication required.');
  } else {
    logger.error({ err, requestId }, 'Unhandled server error');
    apiError = new ApiError(500, 'INTERNAL_ERROR', 'An unexpected error occurred.');
  }

  const payload: {
    success: false;
    error: {
      code: string;
      message: string;
      details?: ApiErrorDetail[];
      requestId?: string;
    };
  } = {
    success: false,
    error: {
      code: apiError.code,
      message: apiError.message,
      ...(apiError.details && apiError.details.length > 0 ? { details: apiError.details } : {}),
      ...(requestId ? { requestId } : {}),
    },
  };

  res.status(apiError.statusCode).json(payload);
}
