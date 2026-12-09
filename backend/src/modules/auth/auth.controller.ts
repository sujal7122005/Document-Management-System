import type { Request, Response } from 'express';
import { env } from '../../config/env.js';
import { sendCreated, sendSuccess } from '../../utils/response.js';
import type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from './auth.schema.js';
import * as authService from './auth.service.js';

function setAuthCookie(res: Response, token: string): void {
  res.cookie(env.COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAMESITE,
    path: '/',
    maxAge: env.JWT_EXPIRES_MS,
  });
}

function clearAuthCookie(res: Response): void {
  res.clearCookie(env.COOKIE_NAME, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAMESITE,
    path: '/',
  });
}

export async function register(req: Request, res: Response): Promise<void> {
  const input = req.validated?.body as RegisterInput;
  const { user, token } = await authService.registerUser(input);
  setAuthCookie(res, token);
  sendCreated(res, user);
}

export async function login(req: Request, res: Response): Promise<void> {
  const input = req.validated?.body as LoginInput;
  const { user, token } = await authService.loginUser(input);
  setAuthCookie(res, token);
  sendSuccess(res, user);
}

export async function logout(_req: Request, res: Response): Promise<void> {
  clearAuthCookie(res);
  sendSuccess(res, { loggedOut: true });
}

export async function me(req: Request, res: Response): Promise<void> {
  const user = await authService.getCurrentUser(req.user!.id);
  sendSuccess(res, user);
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  const input = req.validated?.body as UpdateProfileInput;
  const user = await authService.updateProfile(req.user!.id, input);
  sendSuccess(res, user);
}

export async function changePassword(req: Request, res: Response): Promise<void> {
  const input = req.validated?.body as ChangePasswordInput;
  await authService.changePassword(req.user!.id, input);
  sendSuccess(res, { updated: true });
}

export async function stats(req: Request, res: Response): Promise<void> {
  const userStats = await authService.getUserStats(req.user!.id);
  sendSuccess(res, userStats);
}
