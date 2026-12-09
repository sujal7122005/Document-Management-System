import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { CategoryModel } from '../src/models/category.model.js';
import { DocumentModel } from '../src/models/document.model.js';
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
    DocumentModel.syncIndexes(),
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

async function signInAsMember() {
  const agent = request.agent(app);
  await agent
    .post('/api/v1/auth/register')
    .set('X-Requested-With', 'XMLHttpRequest')
    .send({
      name: 'Category Tester',
      email: 'cat-tester@example.com',
      password: 'Password123',
    });
  return agent;
}

describe('Categories API', () => {
  it('requires authentication on all category endpoints', async () => {
    const res = await request(app).get('/api/v1/categories');
    expect(res.status).toBe(401);
  });

  it('lists seeded categories with documentCount and supports create/update/delete', async () => {
    const agent = await signInAsMember();

    const listRes = await agent.get('/api/v1/categories');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data).toHaveLength(5);
    expect(listRes.body.data[0].documentCount).toBe(0);

    const createRes = await agent
      .post('/api/v1/categories')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ name: 'Legal', description: 'Board resolutions', color: '#2A4BC9' });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data.name).toBe('Legal');

    const dupRes = await agent
      .post('/api/v1/categories')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ name: 'legal' });
    expect(dupRes.status).toBe(409);
    expect(dupRes.body.error.code).toBe('CATEGORY_EXISTS');

    const updateRes = await agent
      .put(`/api/v1/categories/${createRes.body.data.id}`)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ name: 'Legal & Compliance', description: 'Updated', color: '#0E8F7B' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.name).toBe('Legal & Compliance');

    const delRes = await agent
      .delete(`/api/v1/categories/${createRes.body.data.id}`)
      .set('X-Requested-With', 'XMLHttpRequest');
    expect(delRes.status).toBe(200);
  });

  it('protects system Other category from rename and delete', async () => {
    const agent = await signInAsMember();
    const other = await CategoryModel.findOne({ isSystem: true });
    expect(other).toBeTruthy();

    const renameRes = await agent
      .put(`/api/v1/categories/${other!._id}`)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ name: 'Renamed Other' });
    expect(renameRes.status).toBe(403);
    expect(renameRes.body.error.code).toBe('CATEGORY_PROTECTED');

    const delRes = await agent
      .delete(`/api/v1/categories/${other!._id}`)
      .set('X-Requested-With', 'XMLHttpRequest');
    expect(delRes.status).toBe(403);
    expect(delRes.body.error.code).toBe('CATEGORY_PROTECTED');
  });

  it('blocks deleting a category that still has documents with 409 CATEGORY_IN_USE', async () => {
    const agent = await signInAsMember();
    const contracts = await CategoryModel.findOne({ name: 'Contracts' });
    const user = await UserModel.findOne({ email: 'cat-tester@example.com' });

    await DocumentModel.create({
      name: 'MSA 2026',
      category: contracts!._id,
      originalFileName: 'msa.pdf',
      mimeType: 'application/pdf',
      extension: 'pdf',
      sizeBytes: 512,
      contentHash: 'b'.repeat(64),
      storage: {
        provider: 'cloudinary',
        publicId: 'spreadme-dms-test/documents/msa.pdf',
        resourceType: 'raw',
        deliveryType: 'authenticated',
        format: 'pdf',
        version: 1,
      },
      uploadedBy: user!._id,
    });

    const listRes = await agent.get('/api/v1/categories');
    const contractsItem = listRes.body.data.find(
      (c: { name: string }) => c.name === 'Contracts',
    );
    expect(contractsItem.documentCount).toBe(1);

    const delRes = await agent
      .delete(`/api/v1/categories/${contracts!._id}`)
      .set('X-Requested-With', 'XMLHttpRequest');
    expect(delRes.status).toBe(409);
    expect(delRes.body.error.code).toBe('CATEGORY_IN_USE');
    expect(delRes.body.error.message).toContain('1 document(s)');
  });

  it('returns 400 INVALID_ID / VALIDATION_ERROR for malformed ObjectId', async () => {
    const agent = await signInAsMember();
    const res = await agent
      .delete('/api/v1/categories/not-an-id')
      .set('X-Requested-With', 'XMLHttpRequest');
    expect(res.status).toBe(400);
  });
});
