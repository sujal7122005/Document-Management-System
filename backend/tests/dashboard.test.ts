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

describe('Dashboard API', () => {
  it('requires authentication on /dashboard/summary', async () => {
    const res = await request(app).get('/api/v1/dashboard/summary');
    expect(res.status).toBe(401);
  });

  it('computes totals, UTC month boundary, storage, category breakdown, and recent 5', async () => {
    const agent = request.agent(app);
    await agent
      .post('/api/v1/auth/register')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        name: 'Dash User',
        email: 'dash@example.com',
        password: 'Password123',
      });

    const user = await UserModel.findOne({ email: 'dash@example.com' });
    const contracts = await CategoryModel.findOne({ name: 'Contracts' });
    const invoices = await CategoryModel.findOne({ name: 'Invoices' });

    const now = new Date();
    const prevMonthDate = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 15, 12, 0, 0),
    );
    const thisMonthBase = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 10, 0),
    ).getTime();

    // 1 document in previous UTC month + 5 in current UTC month (total 6)
    const docsToInsert = [
      {
        name: 'Last Month Contract',
        category: contracts!._id,
        originalFileName: 'last-month.pdf',
        mimeType: 'application/pdf',
        extension: 'pdf',
        sizeBytes: 1000,
        contentHash: '0'.repeat(64),
        storage: {
          provider: 'cloudinary',
          publicId: 'd0',
          resourceType: 'raw',
          deliveryType: 'authenticated',
          format: 'pdf',
          version: 1,
        },
        uploadedBy: user!._id,
        createdAt: prevMonthDate,
      },
    ];

    for (let i = 1; i <= 5; i++) {
      docsToInsert.push({
        name: `Current Doc ${i}`,
        category: i <= 3 ? contracts!._id : invoices!._id,
        originalFileName: `doc-${i}.pdf`,
        mimeType: 'application/pdf',
        extension: 'pdf',
        sizeBytes: i * 500,
        contentHash: String(i).repeat(64),
        storage: {
          provider: 'cloudinary',
          publicId: `d${i}`,
          resourceType: 'raw',
          deliveryType: 'authenticated',
          format: 'pdf',
          version: 1,
        },
        uploadedBy: user!._id,
        createdAt: new Date(thisMonthBase + i * 1000),
      });
    }

    await DocumentModel.create(docsToInsert);

    const res = await agent.get('/api/v1/dashboard/summary');
    expect(res.status).toBe(200);
    expect(res.body.data.totalDocuments).toBe(6);
    expect(res.body.data.uploadedThisMonth).toBe(5);
    expect(res.body.data.categoryCount).toBe(5);
    expect(res.body.data.totalStorageBytes).toBe(1000 + 500 + 1000 + 1500 + 2000 + 2500);

    const contractsStat = res.body.data.documentsByCategory.find(
      (c: { name: string }) => c.name === 'Contracts',
    );
    expect(contractsStat.count).toBe(4);

    expect(res.body.data.recentDocuments).toHaveLength(5);
    expect(res.body.data.recentDocuments[0].name).toBe('Current Doc 5');

    const pdfTypeStat = res.body.data.documentsByType.find(
      (t: { group: string }) => t.group === 'PDF',
    );
    expect(pdfTypeStat.count).toBe(6);
  });
});
