import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../../config/env.js';
import { DocumentModel } from '../../models/document.model.js';
import { UserModel } from '../../models/user.model.js';
import { ApiError } from '../../utils/ApiError.js';
import type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from './auth.schema.js';

// Pre-computed bcrypt hash used for constant-time comparison when an email does not exist
const DUMMY_PASSWORD_HASH = '$2b$10$CwTycUXWue0Thq9StjUM0uJ8lR8xJ1m1eU8U6d7J9Z3dQ2Q1F5x3a';

export interface PublicUserDto {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  createdAt?: Date;
}

function signAccessToken(userId: string, role: 'admin' | 'user'): string {
  return jwt.sign({ sub: userId, role }, env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export async function registerUser(
  input: RegisterInput,
): Promise<{ user: PublicUserDto; token: string }> {
  const existing = await UserModel.findOne({ email: input.email }).lean();
  if (existing) {
    throw new ApiError(409, 'EMAIL_TAKEN', 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(input.password, env.BCRYPT_ROUNDS);
  const created = await UserModel.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: 'user',
  });

  const user = created.toJSON() as unknown as PublicUserDto;
  const token = signAccessToken(user.id, user.role);
  return { user, token };
}

export async function loginUser(
  input: LoginInput,
): Promise<{ user: PublicUserDto; token: string }> {
  const userDoc = await UserModel.findOne({ email: input.email }).select('+passwordHash');

  if (!userDoc) {
    await bcrypt.compare(input.password, DUMMY_PASSWORD_HASH);
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  const matches = await bcrypt.compare(input.password, userDoc.passwordHash);
  if (!matches) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  const user = userDoc.toJSON() as unknown as PublicUserDto;
  const token = signAccessToken(user.id, user.role);
  return { user, token };
}

export async function getCurrentUser(userId: string): Promise<PublicUserDto> {
  const userDoc = await UserModel.findById(userId);
  if (!userDoc) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'Authentication required.');
  }
  return userDoc.toJSON() as unknown as PublicUserDto;
}

export async function updateProfile(
  userId: string,
  input: UpdateProfileInput,
): Promise<PublicUserDto> {
  const userDoc = await UserModel.findByIdAndUpdate(
    userId,
    { name: input.name },
    { new: true, runValidators: true },
  );
  if (!userDoc) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'Authentication required.');
  }
  return userDoc.toJSON() as unknown as PublicUserDto;
}

export async function changePassword(
  userId: string,
  input: ChangePasswordInput,
): Promise<void> {
  const userDoc = await UserModel.findById(userId).select('+passwordHash');
  if (!userDoc) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'Authentication required.');
  }

  const matches = await bcrypt.compare(input.currentPassword, userDoc.passwordHash);
  if (!matches) {
    throw new ApiError(400, 'INVALID_CURRENT_PASSWORD', 'Current password is incorrect.');
  }

  userDoc.passwordHash = await bcrypt.hash(input.newPassword, env.BCRYPT_ROUNDS);
  await userDoc.save();
}

export async function getUserStats(
  userId: string,
): Promise<{ documentCount: number; totalStorageBytes: number }> {
  const [agg] = await DocumentModel.aggregate<{ count: number; totalStorageBytes: number }>([
    { $match: { uploadedBy: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        count: { $sum: 1 },
        totalStorageBytes: { $sum: '$sizeBytes' },
      },
    },
  ]);

  return {
    documentCount: agg?.count ?? 0,
    totalStorageBytes: agg?.totalStorageBytes ?? 0,
  };
}
