import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { UserModel } from '../src/models/user.model.js';
import {
  clearInMemoryMongo,
  setupTestEnv,
  startInMemoryMongo,
  stopInMemoryMongo,
} from './setup.js';

let app: ReturnType<(typeof import('../src/app.js'))['createApp']>;

beforeAll(async () => {
  await setupTestEnv();
  await startInMemoryMongo();
  await UserModel.syncIndexes();
  const mod = await import('../src/app.js');
  app = mod.createApp();
});

beforeEach(async () => {
  await clearInMemoryMongo();
});

afterAll(async () => {
  await stopInMemoryMongo();
});

describe('Auth API', () => {
  it('registers a user, sets httpOnly cookie, and retrieves /me', async () => {
    const agent = request.agent(app);

    const regRes = await agent
      .post('/api/v1/auth/register')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        name: 'Sujal Patel',
        email: 'sujal@example.com',
        password: 'Password123',
      });

    expect(regRes.status).toBe(201);
    expect(regRes.body.success).toBe(true);
    expect(regRes.body.data.email).toBe('sujal@example.com');
    expect(regRes.body.data.role).toBe('user');
    expect(regRes.body.data.passwordHash).toBeUndefined();

    const setCookie = regRes.headers['set-cookie'];
    expect(Array.isArray(setCookie)).toBe(true);
    expect(setCookie?.[0]).toContain('HttpOnly');

    const meRes = await agent.get('/api/v1/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.email).toBe('sujal@example.com');
  });

  it('rejects duplicate email registration with 409 EMAIL_TAKEN and weak password with 400', async () => {
    await request(app)
      .post('/api/v1/auth/register')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        name: 'First User',
        email: 'dup@example.com',
        password: 'Password123',
      });

    const dupRes = await request(app)
      .post('/api/v1/auth/register')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        name: 'Second User',
        email: 'DUP@example.com',
        password: 'Password123',
      });

    expect(dupRes.status).toBe(409);
    expect(dupRes.body.error.code).toBe('EMAIL_TAKEN');

    const weakRes = await request(app)
      .post('/api/v1/auth/register')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        name: 'Weak User',
        email: 'weak@example.com',
        password: 'short',
      });

    expect(weakRes.status).toBe(400);
    expect(weakRes.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('logs in, returns identical error for wrong email or wrong password, and logs out', async () => {
    const agent = request.agent(app);
    await agent
      .post('/api/v1/auth/register')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'Password123',
      });

    const logoutRes = await agent
      .post('/api/v1/auth/logout')
      .set('X-Requested-With', 'XMLHttpRequest');
    expect(logoutRes.status).toBe(200);

    const meAfterLogout = await agent.get('/api/v1/auth/me');
    expect(meAfterLogout.status).toBe(401);

    const unknownEmailRes = await request(app)
      .post('/api/v1/auth/login')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ email: 'nobody@example.com', password: 'Password123' });

    const wrongPwRes = await request(app)
      .post('/api/v1/auth/login')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ email: 'alice@example.com', password: 'WrongPassword1' });

    expect(unknownEmailRes.status).toBe(401);
    expect(wrongPwRes.status).toBe(401);
    expect(unknownEmailRes.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(wrongPwRes.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(unknownEmailRes.body.error.message).toBe(wrongPwRes.body.error.message);

    const loginRes = await agent
      .post('/api/v1/auth/login')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ email: 'alice@example.com', password: 'Password123' });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.email).toBe('alice@example.com');
  });

  it('rejects /me without cookie with 401', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('updates profile name, changes password, and returns user stats', async () => {
    const agent = request.agent(app);
    await agent
      .post('/api/v1/auth/register')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        name: 'Initial Name',
        email: 'profile@example.com',
        password: 'Password123',
      });

    const profileRes = await agent
      .patch('/api/v1/auth/profile')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ name: 'Updated Name' });
    expect(profileRes.status).toBe(200);
    expect(profileRes.body.data.name).toBe('Updated Name');

    const badPwRes = await agent
      .patch('/api/v1/auth/password')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ currentPassword: 'WrongPassword1', newPassword: 'NewPassword123' });
    expect(badPwRes.status).toBe(400);
    expect(badPwRes.body.error.code).toBe('INVALID_CURRENT_PASSWORD');

    const okPwRes = await agent
      .patch('/api/v1/auth/password')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ currentPassword: 'Password123', newPassword: 'NewPassword123' });
    expect(okPwRes.status).toBe(200);

    const loginNew = await request(app)
      .post('/api/v1/auth/login')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ email: 'profile@example.com', password: 'NewPassword123' });
    expect(loginNew.status).toBe(200);

    const statsRes = await agent.get('/api/v1/auth/stats');
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data).toEqual({ documentCount: 0, totalStorageBytes: 0 });
  });
});
