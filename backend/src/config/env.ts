import 'dotenv/config';
import { z } from 'zod';

const booleanFromEnv = z
  .enum(['true', 'false'])
  .default('false')
  .transform((v) => v === 'true');

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  API_PREFIX: z.string().trim().min(1).default('/api/v1'),

  MONGODB_URI: z.string().trim().min(1, 'MONGODB_URI is required'),

  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().trim().min(1).default('8h'),
  COOKIE_NAME: z.string().trim().min(1).default('dms_token'),
  COOKIE_SECURE: booleanFromEnv,
  COOKIE_SAMESITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(14).default(12),

  CORS_ORIGIN: z.string().trim().min(1).default('http://localhost:4200'),

  CLOUDINARY_CLOUD_NAME: z.string().trim().min(1, 'CLOUDINARY_CLOUD_NAME is required'),
  CLOUDINARY_API_KEY: z.string().trim().min(1, 'CLOUDINARY_API_KEY is required'),
  CLOUDINARY_API_SECRET: z.string().trim().min(1, 'CLOUDINARY_API_SECRET is required'),
  CLOUDINARY_FOLDER: z.string().trim().min(1).default('spreadme-dms'),

  MAX_FILE_SIZE_MB: z.coerce.number().positive().max(100).default(10),
  RATE_LIMIT_WINDOW_MIN: z.coerce.number().positive().default(15),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(300),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(10),

  SEED_ADMIN_EMAIL: z.string().email().default('admin@example.com'),
  SEED_ADMIN_PASSWORD: z.string().min(8).default('ChangeMe#12345'),
});

export type EnvConfig = z.infer<typeof envSchema> & {
  CORS_ALLOWLIST: string[];
  MAX_FILE_SIZE_BYTES: number;
  JWT_EXPIRES_MS: number;
};

export function parseDurationMs(duration: string): number {
  const match = /^(\d+)(ms|s|m|h|d)$/i.exec(duration.trim());
  if (!match || !match[1] || !match[2]) {
    return 8 * 60 * 60 * 1000;
  }
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers: Record<string, number> = {
    ms: 1,
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return amount * (multipliers[unit] ?? 3600000);
}

export function loadEnv(raw: NodeJS.ProcessEnv = process.env): EnvConfig {
  const parsed = envSchema.safeParse(raw);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('\n');
    console.error(`Invalid environment configuration:\n${issues}`);
    process.exit(1);
  }

  const data = parsed.data;
  const allowlist = data.CORS_ORIGIN.split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  return {
    ...data,
    CORS_ALLOWLIST: allowlist,
    MAX_FILE_SIZE_BYTES: Math.floor(data.MAX_FILE_SIZE_MB * 1024 * 1024),
    JWT_EXPIRES_MS: parseDurationMs(data.JWT_EXPIRES_IN),
  };
}

export const env: EnvConfig = loadEnv();
