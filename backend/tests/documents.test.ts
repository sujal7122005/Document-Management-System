import { Readable } from 'node:stream';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { CategoryModel } from '../src/models/category.model.js';
import { DocumentModel } from '../src/models/document.model.js';
import { UserModel } from '../src/models/user.model.js';
import { runSeed } from '../src/seeds/seed.js';
import { ApiError } from '../src/utils/ApiError.js';
import {
  clearInMemoryMongo,
  setupTestEnv,
  startInMemoryMongo,
  stopInMemoryMongo,
} from './setup.js';

const { uploadBufferMock, getFileStreamMock, deleteAssetMock } = vi.hoisted(() => ({
  uploadBufferMock: vi.fn(),
  getFileStreamMock: vi.fn(),
  deleteAssetMock: vi.fn(),
}));

vi.mock('../src/modules/documents/storage.service.js', () => ({
  uploadBuffer: uploadBufferMock,
  getFileStream: getFileStreamMock,
  deleteAsset: deleteAssetMock,
}));

let app: ReturnType<(typeof import('../src/app.js'))['createApp']>;

const PDF_BYTES = (tag: string) => Buffer.from(`%PDF-1.7\n%${tag}\n1 0 obj\n<<>>\nendobj\n`);
const PNG_BYTES = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);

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

  let seq = 0;
  uploadBufferMock.mockImplementation(async (_buf: Buffer, opts: { resourceType: 'raw' | 'image'; extension: string }) => {
    seq++;
    return {
      provider: 'cloudinary',
      publicId: `spreadme-dms-test/documents/file-${seq}.${opts.extension}`,
      resourceType: opts.resourceType,
      deliveryType: 'authenticated',
      format: opts.extension,
      version: seq,
    };
  });
  deleteAssetMock.mockResolvedValue(undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
  uploadBufferMock.mockReset();
  getFileStreamMock.mockReset();
  deleteAssetMock.mockReset();
});

afterAll(async () => {
  await stopInMemoryMongo();
});

async function registerAgent(email: string, name = 'Tester') {
  const agent = request.agent(app);
  await agent
    .post('/api/v1/auth/register')
    .set('X-Requested-With', 'XMLHttpRequest')
    .send({ name, email, password: 'Password123' });
  return agent;
}

async function loginAdminAgent() {
  const agent = request.agent(app);
  await agent
    .post('/api/v1/auth/login')
    .set('X-Requested-With', 'XMLHttpRequest')
    .send({
      email: process.env.SEED_ADMIN_EMAIL || 'admin@example.com',
      password: process.env.SEED_ADMIN_PASSWORD || 'ChangeMe#12345',
    });
  return agent;
}

describe('Documents API', () => {
  it('uploads a valid document, rejects duplicates (409), and validates errors', async () => {
    const agent = await registerAgent('doc1@example.com', 'Doc Uploader');
    const contracts = await CategoryModel.findOne({ name: 'Contracts' });

    const okRes = await agent
      .post('/api/v1/documents')
      .set('X-Requested-With', 'XMLHttpRequest')
      .field('name', 'Vendor Agreement 2026')
      .field('categoryId', String(contracts!._id))
      .field('description', 'Signed MSA')
      .attach('file', PDF_BYTES('v1'), 'vendor-msa.pdf');

    expect(okRes.status).toBe(201);
    expect(okRes.body.data.name).toBe('Vendor Agreement 2026');
    expect(okRes.body.data.category.name).toBe('Contracts');
    expect(okRes.body.data.uploadedBy.name).toBe('Doc Uploader');
    expect(okRes.body.data.storage).toBeUndefined();
    expect(okRes.body.data.contentHash).toBeUndefined();

    // Duplicate content -> 409 with existingDocumentId & existingDocumentName
    const dupRes = await agent
      .post('/api/v1/documents')
      .set('X-Requested-With', 'XMLHttpRequest')
      .field('name', 'Duplicate Vendor Agreement')
      .field('categoryId', String(contracts!._id))
      .attach('file', PDF_BYTES('v1'), 'copy.pdf');

    expect(dupRes.status).toBe(409);
    expect(dupRes.body.error.code).toBe('DUPLICATE_DOCUMENT');
    expect(dupRes.body.error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'existingDocumentId', message: okRes.body.data.id }),
        expect.objectContaining({ field: 'existingDocumentName', message: 'Vendor Agreement 2026' }),
      ]),
    );

    // Missing file -> 400
    const noFileRes = await agent
      .post('/api/v1/documents')
      .set('X-Requested-With', 'XMLHttpRequest')
      .field('name', 'No file')
      .field('categoryId', String(contracts!._id));
    expect(noFileRes.status).toBe(400);

    // Invalid categoryId -> 400
    const badCatRes = await agent
      .post('/api/v1/documents')
      .set('X-Requested-With', 'XMLHttpRequest')
      .field('name', 'Bad Cat')
      .field('categoryId', 'bad-id')
      .attach('file', PDF_BYTES('v2'), 'v2.pdf');
    expect(badCatRes.status).toBe(400);

    // Unknown category -> 404
    const missingCatId = new mongoose.Types.ObjectId();
    const unknownCatRes = await agent
      .post('/api/v1/documents')
      .set('X-Requested-With', 'XMLHttpRequest')
      .field('name', 'Unknown Cat')
      .field('categoryId', String(missingCatId))
      .attach('file', PDF_BYTES('v3'), 'v3.pdf');
    expect(unknownCatRes.status).toBe(404);
    expect(unknownCatRes.body.error.code).toBe('CATEGORY_NOT_FOUND');

    // Disallowed extension -> 415
    const badExtRes = await agent
      .post('/api/v1/documents')
      .set('X-Requested-With', 'XMLHttpRequest')
      .field('name', 'Evil SVG')
      .field('categoryId', String(contracts!._id))
      .attach('file', Buffer.from('<svg></svg>'), 'evil.svg');
    expect(badExtRes.status).toBe(415);
    expect(badExtRes.body.error.code).toBe('UNSUPPORTED_FILE_TYPE');

    // Spoofed content -> 415
    const spoofRes = await agent
      .post('/api/v1/documents')
      .set('X-Requested-With', 'XMLHttpRequest')
      .field('name', 'Spoofed PDF')
      .field('categoryId', String(contracts!._id))
      .attach('file', PNG_BYTES, 'fake.pdf');
    expect(spoofRes.status).toBe(415);
    expect(spoofRes.body.error.code).toBe('FILE_CONTENT_MISMATCH');
  });

  it('cleans up Cloudinary asset if DB insert fails during upload', async () => {
    const agent = await registerAgent('comp@example.com');
    const contracts = await CategoryModel.findOne({ name: 'Contracts' });

    vi.spyOn(DocumentModel, 'create').mockRejectedValueOnce(new Error('Simulated DB outage'));

    const res = await agent
      .post('/api/v1/documents')
      .set('X-Requested-With', 'XMLHttpRequest')
      .field('name', 'Compensated Doc')
      .field('categoryId', String(contracts!._id))
      .attach('file', PDF_BYTES('comp'), 'comp.pdf');

    expect(res.status).toBe(500);
    expect(deleteAssetMock).toHaveBeenCalledTimes(1);
  });

  it('lists documents with search, category filter, sort, and pagination', async () => {
    const agent = await registerAgent('list@example.com');
    const contracts = await CategoryModel.findOne({ name: 'Contracts' });
    const invoices = await CategoryModel.findOne({ name: 'Invoices' });
    const user = await UserModel.findOne({ email: 'list@example.com' });

    const baseTime = new Date('2026-06-01T10:00:00.000Z').getTime();
    await DocumentModel.create([
      {
        name: 'Alpha Contract',
        description: 'First doc',
        category: contracts!._id,
        originalFileName: 'alpha.pdf',
        mimeType: 'application/pdf',
        extension: 'pdf',
        sizeBytes: 100,
        contentHash: '1'.repeat(64),
        storage: { provider: 'cloudinary', publicId: 'p1', resourceType: 'raw', deliveryType: 'authenticated', format: 'pdf', version: 1 },
        uploadedBy: user!._id,
        createdAt: new Date(baseTime + 1000),
      },
      {
        name: 'Beta Invoice',
        description: 'Monthly billing',
        category: invoices!._id,
        originalFileName: 'beta.pdf',
        mimeType: 'application/pdf',
        extension: 'pdf',
        sizeBytes: 200,
        contentHash: '2'.repeat(64),
        storage: { provider: 'cloudinary', publicId: 'p2', resourceType: 'raw', deliveryType: 'authenticated', format: 'pdf', version: 1 },
        uploadedBy: user!._id,
        createdAt: new Date(baseTime + 2000),
      },
      {
        name: 'Gamma Contract',
        description: 'Renewal billing terms',
        category: contracts!._id,
        originalFileName: 'gamma.pdf',
        mimeType: 'application/pdf',
        extension: 'pdf',
        sizeBytes: 300,
        contentHash: '3'.repeat(64),
        storage: { provider: 'cloudinary', publicId: 'p3', resourceType: 'raw', deliveryType: 'authenticated', format: 'pdf', version: 1 },
        uploadedBy: user!._id,
        createdAt: new Date(baseTime + 3000),
      },
    ]);

    // Default newest first, page 1 limit 2
    const page1 = await agent.get('/api/v1/documents?page=1&limit=2');
    expect(page1.status).toBe(200);
    expect(page1.body.data.map((d: { name: string }) => d.name)).toEqual([
      'Gamma Contract',
      'Beta Invoice',
    ]);
    expect(page1.body.meta).toEqual({ page: 1, limit: 2, total: 3, totalPages: 2 });

    // Combined search ("billing") + category (Contracts) + sort oldest
    const filtered = await agent.get(
      `/api/v1/documents?search=billing&category=${contracts!._id}&sort=oldest`,
    );
    expect(filtered.status).toBe(200);
    expect(filtered.body.data).toHaveLength(1);
    expect(filtered.body.data[0].name).toBe('Gamma Contract');
  });

  it('retrieves detail, updates metadata (PATCH), streams download/inline, and enforces delete rules', async () => {
    const ownerAgent = await registerAgent('owner@example.com', 'Owner');
    const otherAgent = await registerAgent('other@example.com', 'Other User');
    const adminAgent = await loginAdminAgent();
    const contracts = await CategoryModel.findOne({ name: 'Contracts' });
    const reports = await CategoryModel.findOne({ name: 'Reports' });

    const payload = PDF_BYTES('download-test');
    const uploadRes = await ownerAgent
      .post('/api/v1/documents')
      .set('X-Requested-With', 'XMLHttpRequest')
      .field('name', 'Quarterly Brief')
      .field('categoryId', String(contracts!._id))
      .attach('file', payload, 'Q1 Brief.pdf');
    const docId = uploadRes.body.data.id as string;

    // Detail + 404 + 400
    const detailRes = await otherAgent.get(`/api/v1/documents/${docId}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.originalFileName).toBe('Q1 Brief.pdf');

    const badIdRes = await otherAgent.get('/api/v1/documents/not-valid');
    expect(badIdRes.status).toBe(400);

    const notFoundRes = await otherAgent.get(`/api/v1/documents/${new mongoose.Types.ObjectId()}`);
    expect(notFoundRes.status).toBe(404);

    // PATCH metadata
    const patchRes = await ownerAgent
      .patch(`/api/v1/documents/${docId}`)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ name: 'Q1 Executive Brief', categoryId: String(reports!._id), description: 'Updated' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.name).toBe('Q1 Executive Brief');
    expect(patchRes.body.data.category.name).toBe('Reports');

    // Download attachment + inline
    getFileStreamMock.mockImplementation(async () => Readable.from(payload));
    const dlRes = await otherAgent.get(`/api/v1/documents/${docId}/download`);
    expect(dlRes.status).toBe(200);
    expect(dlRes.headers['x-content-type-options']).toBe('nosniff');
    expect(dlRes.headers['content-disposition']).toContain('attachment;');
    expect(dlRes.headers['content-disposition']).toContain('Q1%20Brief.pdf');

    const inlineRes = await otherAgent.get(`/api/v1/documents/${docId}/download?inline=true`);
    expect(inlineRes.status).toBe(200);
    expect(inlineRes.headers['content-disposition']).toContain('inline;');

    // Non-owner cannot delete -> 403
    const forbiddenDel = await otherAgent
      .delete(`/api/v1/documents/${docId}`)
      .set('X-Requested-With', 'XMLHttpRequest');
    expect(forbiddenDel.status).toBe(403);

    // Storage failure on delete -> 502 and DB row is kept
    deleteAssetMock.mockRejectedValueOnce(new ApiError(502, 'STORAGE_DELETE_FAILED', 'Cloud error'));
    const failDel = await ownerAgent
      .delete(`/api/v1/documents/${docId}`)
      .set('X-Requested-With', 'XMLHttpRequest');
    expect(failDel.status).toBe(502);
    expect(await DocumentModel.findById(docId)).toBeTruthy();

    // Admin can delete any document
    deleteAssetMock.mockResolvedValueOnce(undefined);
    const adminDel = await adminAgent
      .delete(`/api/v1/documents/${docId}`)
      .set('X-Requested-With', 'XMLHttpRequest');
    expect(adminDel.status).toBe(200);
    expect(await DocumentModel.findById(docId)).toBeNull();
  });

  it('supports bulk-move and bulk-delete with ownership checks', async () => {
    const ownerAgent = await registerAgent('bulk-owner@example.com', 'Bulk Owner');
    const otherAgent = await registerAgent('bulk-other@example.com', 'Other User');
    const contracts = await CategoryModel.findOne({ name: 'Contracts' });
    const reports = await CategoryModel.findOne({ name: 'Reports' });

    const up1 = await ownerAgent
      .post('/api/v1/documents')
      .set('X-Requested-With', 'XMLHttpRequest')
      .field('name', 'Bulk One')
      .field('categoryId', String(contracts!._id))
      .attach('file', PDF_BYTES('bulk-1'), 'bulk1.pdf');

    const up2 = await ownerAgent
      .post('/api/v1/documents')
      .set('X-Requested-With', 'XMLHttpRequest')
      .field('name', 'Bulk Two')
      .field('categoryId', String(contracts!._id))
      .attach('file', PDF_BYTES('bulk-2'), 'bulk2.pdf');

    const ids = [up1.body.data.id as string, up2.body.data.id as string];

    const moveRes = await ownerAgent
      .post('/api/v1/documents/bulk-move')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ ids, categoryId: String(reports!._id) });
    expect(moveRes.status).toBe(200);
    expect(moveRes.body.data.modifiedCount).toBe(2);

    const forbiddenBulkDel = await otherAgent
      .post('/api/v1/documents/bulk-delete')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ ids });
    expect(forbiddenBulkDel.status).toBe(403);

    const okBulkDel = await ownerAgent
      .post('/api/v1/documents/bulk-delete')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ ids });
    expect(okBulkDel.status).toBe(200);
    expect(okBulkDel.body.data.deletedCount).toBe(2);
    expect(await DocumentModel.countDocuments({ _id: { $in: ids } })).toBe(0);
  });

  it('filters documents by mine=true to return only the current user uploads', async () => {
    const userA = await registerAgent('usera@example.com', 'User A');
    const userB = await registerAgent('userb@example.com', 'User B');
    const contracts = await CategoryModel.findOne({ name: 'Contracts' });

    await userA
      .post('/api/v1/documents')
      .set('X-Requested-With', 'XMLHttpRequest')
      .field('name', 'User A Doc')
      .field('categoryId', String(contracts!._id))
      .attach('file', PDF_BYTES('user-a-doc'), 'a.pdf');

    await userB
      .post('/api/v1/documents')
      .set('X-Requested-With', 'XMLHttpRequest')
      .field('name', 'User B Doc')
      .field('categoryId', String(contracts!._id))
      .attach('file', PDF_BYTES('user-b-doc'), 'b.pdf');

    const allForA = await userA.get('/api/v1/documents');
    expect(allForA.status).toBe(200);
    expect(allForA.body.data).toHaveLength(2);

    const mineForA = await userA.get('/api/v1/documents?mine=true');
    expect(mineForA.status).toBe(200);
    expect(mineForA.body.data).toHaveLength(1);
    expect(mineForA.body.data[0].name).toBe('User A Doc');

    const mineForB = await userB.get('/api/v1/documents?mine=true');
    expect(mineForB.status).toBe(200);
    expect(mineForB.body.data).toHaveLength(1);
    expect(mineForB.body.data[0].name).toBe('User B Doc');
  });
});
