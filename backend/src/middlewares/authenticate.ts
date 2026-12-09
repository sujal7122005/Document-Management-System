import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { UserModel } from '../models/user.model.js';
import { ApiError } from '../utils/ApiError.js';

interface JwtPayload {
  sub?: string;
  role?: 'admin' | 'user';
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const cookies = req.cookies as Record<string, string | undefined> | undefined;
  const token = cookies?.[env.COOKIE_NAME];

  if (!token) {
    next(new ApiError(401, 'UNAUTHENTICATED', 'Authentication required.'));
    return;
  }

  let decoded: JwtPayload;
  try {
    decoded = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] }) as JwtPayload;
  } catch {
    next(new ApiError(401, 'UNAUTHENTICATED', 'Invalid or expired session.'));
    return;
  }

  if (!decoded.sub) {
    next(new ApiError(401, 'UNAUTHENTICATED', 'Invalid session token.'));
    return;
  }

  const user = await UserModel.findById(decoded.sub).lean();
  if (!user) {
    next(new ApiError(401, 'UNAUTHENTICATED', 'Account no longer exists.'));
    return;
  }

  req.user = {
    id: String(user._id),
    role: user.role,
    name: user.name,
    email: user.email,
  };

  next();
}
