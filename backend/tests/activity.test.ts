import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { ActivityModel } from '../src/models/activity.model.js';
import { CategoryModel } from '../src/models/category.model.js';
import { UserModel } from '../src/models/user.model.js';
import { runSeed } from '../src/seeds/seed.js';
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
  await Promise.all([
    UserModel.syncIndexes(),
    CategoryModel.syncIndexes(),
    ActivityModel.syncIndexes(),
  ]);
  const mod = await import('../src/app.js');
  app = mod.createApp();
});

beforeEach(async () => {
  await clearInMemoryMongo();
  await runSeed();
});

afterAll(async () => {
  await stopInMemoryMongo();
});

describe('Activity API', () => {
  it('requires authentication and logs category actions with filtering & pagination', async () => {
    const unauthRes = await request(app).get('/api/v1/activity');
    expect(unauthRes.status).toBe(401);

    const agent = request.agent(app);
    await agent
      .post('/api/v1/auth/register')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        name: 'Audit Tester',
        email: 'audit@example.com',
        password: 'Password123',
      });

    const createCat = await agent
      .post('/api/v1/categories')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ name: 'Compliance' });
    const catId = createCat.body.data.id as string;

    await agent
      .put(`/api/v1/categories/${catId}`)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ name: 'Compliance Ops' });

    const listAll = await agent.get('/api/v1/activity');
    expect(listAll.status).toBe(200);
    expect(listAll.body.data).toHaveLength(2);
    expect(listAll.body.data[0].action).toBe('category.update');
    expect(listAll.body.data[0].actor.name).toBe('Audit Tester');

    const filtered = await agent.get('/api/v1/activity?action=category.create');
    expect(filtered.status).toBe(200);
    expect(filtered.body.data).toHaveLength(1);
    expect(filtered.body.data[0].targetName).toBe('Compliance');
  });
});

