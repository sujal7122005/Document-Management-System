import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { csrfProtection } from './middlewares/csrf.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { notFound } from './middlewares/notFound.js';
import { globalLimiter } from './middlewares/rateLimiters.js';
import { activityRouter } from './modules/activity/activity.routes.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { categoriesRouter } from './modules/categories/categories.routes.js';
import { dashboardRouter } from './modules/dashboard/dashboard.routes.js';
import { documentsRouter } from './modules/documents/documents.routes.js';
import { sendSuccess } from './utils/response.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadOpenApiSpec(): Record<string, unknown> {
  const candidates = [
    path.resolve(__dirname, 'docs/openapi.yaml'),
    path.resolve(__dirname, '../src/docs/openapi.yaml'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      const content = fs.readFileSync(candidate, 'utf8');
      return YAML.parse(content) as Record<string, unknown>;
    }
  }
  return { openapi: '3.0.3', info: { title: 'VaultFlow DMS API', version: '1.0.0' }, paths: {} };
}

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  if (env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
  }

  app.use(
    pinoHttp({
      logger,
      genReqId: (req) => {
        const incoming = req.headers['x-request-id'];
        if (typeof incoming === 'string' && incoming.trim().length > 0) {
          return incoming;
        }
        return crypto.randomUUID();
      },
      customSuccessMessage: (req, res) => `${req.method} ${req.url} -> ${res.statusCode}`,
    }),
  );

  app.use((req, res, next) => {
    if (req.id) {
      res.setHeader('X-Request-Id', String(req.id));
    }
    next();
  });

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || env.CORS_ALLOWLIST.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      allowedHeaders: ['Content-Type', 'X-Requested-With'],
      exposedHeaders: ['Content-Disposition'],
    }),
  );

  app.use(compression());
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use(cookieParser());
  app.use(globalLimiter);
  app.use(csrfProtection);

  const apiRouter = express.Router();
  apiRouter.get('/health', (_req, res) => {
    sendSuccess(res, { status: 'ok', uptime: process.uptime() });
  });
  apiRouter.use('/auth', authRouter);
  apiRouter.use('/categories', categoriesRouter);
  apiRouter.use('/documents', documentsRouter);
  apiRouter.use('/dashboard', dashboardRouter);
  apiRouter.use('/activity', activityRouter);

  app.get('/', (_req, res) => {
    sendSuccess(res, {
      service: 'VaultFlow DMS API',
      health: `${env.API_PREFIX}/health`,
      docs: '/api/docs',
    });
  });

  app.use(env.API_PREFIX, apiRouter);

  const openApiDocument = loadOpenApiSpec();
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
