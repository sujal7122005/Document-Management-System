import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { setupTestEnv } from './setup.js';

let app: ReturnType<(typeof import('../src/app.js'))['createApp']>;

beforeAll(async () => {
  await setupTestEnv();
  const mod = await import('../src/app.js');
  app = mod.createApp();
});

describe('Health & System Routes', () => {
  it('GET /api/v1/health returns 200 with ok status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(typeof res.body.data.uptime).toBe('number');
  });

  it('unknown route returns standard 404 envelope with requestId', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
    expect(res.body.error.requestId).toBeTruthy();
  });

  it('POST without X-Requested-With header returns 403 CSRF_HEADER_REQUIRED', async () => {
    const res = await request(app).post('/api/v1/does-not-exist').send({});
    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('CSRF_HEADER_REQUIRED');
  });

  it('GET /api/docs/ serves Swagger UI documentation', async () => {
    const res = await request(app).get('/api/docs/');
    expect(res.status).toBe(200);
    expect(res.text).toContain('Swagger UI');
  });
});
