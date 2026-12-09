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

beforeAll(async () => {
  await setupTestEnv();
  await startInMemoryMongo();
  await Promise.all([
    UserModel.syncIndexes(),
    CategoryModel.syncIndexes(),
    DocumentModel.syncIndexes(),
  ]);
});

beforeEach(async () => {
  await clearInMemoryMongo();
});

afterAll(async () => {
  await stopInMemoryMongo();
});

describe('Database Models, Indexes & Seed', () => {
  it('runSeed is idempotent and creates 5 categories, 1 admin, and 1 demo user', async () => {
    await runSeed();
    await runSeed();

    const categories = await CategoryModel.find().sort({ name: 1 });
    expect(categories).toHaveLength(5);

    const other = categories.find((c) => c.name === 'Other');
    expect(other?.isSystem).toBe(true);

    const admins = await UserModel.find({ role: 'admin' });
    const members = await UserModel.find({ role: 'user' });
    expect(admins).toHaveLength(1);
    expect(members).toHaveLength(1);
  });

  it('has expected unique and compound indexes', async () => {
    const userIndexes = await UserModel.collection.getIndexes();
    const catIndexes = await CategoryModel.collection.getIndexes();
    const docIndexes = await DocumentModel.collection.getIndexes();

    expect(Object.keys(userIndexes).some((k) => k.includes('email'))).toBe(true);
    expect(Object.keys(catIndexes).some((k) => k.includes('nameLower'))).toBe(true);
    expect(Object.keys(docIndexes).some((k) => k.includes('contentHash'))).toBe(true);
    expect(Object.keys(docIndexes).some((k) => k.includes('category_1_createdAt_-1'))).toBe(true);
  });

  it('enforces case-insensitive category uniqueness via nameLower', async () => {
    await CategoryModel.create({ name: 'Contracts', color: '#5B5BD6' });
    await expect(
      CategoryModel.create({ name: 'contracts', color: '#5B5BD6' }),
    ).rejects.toMatchObject({ code: 11000 });
  });

  it('enforces unique contentHash and strips internal fields in toJSON', async () => {
    const user = await UserModel.create({
      name: 'Alice',
      email: 'alice@example.com',
      passwordHash: 'hashed_pw_value',
      role: 'user',
    });
    const category = await CategoryModel.create({ name: 'Invoices', color: '#0E8F7B' });

    const doc = await DocumentModel.create({
      name: 'Q1 Invoice',
      category: category._id,
      originalFileName: 'invoice.pdf',
      mimeType: 'application/pdf',
      extension: 'pdf',
      sizeBytes: 1024,
      contentHash: 'a'.repeat(64),
      storage: {
        provider: 'cloudinary',
        publicId: 'spreadme-dms/documents/abc.pdf',
        resourceType: 'raw',
        deliveryType: 'authenticated',
        format: 'pdf',
        version: 1,
      },
      uploadedBy: user._id,
    });

    const json = doc.toJSON() as Record<string, unknown>;
    expect(json['id']).toBeTruthy();
    expect(json['_id']).toBeUndefined();
    expect(json['contentHash']).toBeUndefined();
    expect(json['storage']).toBeUndefined();

    const userJson = user.toJSON() as Record<string, unknown>;
    expect(userJson['passwordHash']).toBeUndefined();

    await expect(
      DocumentModel.create({
        name: 'Duplicate Invoice',
        category: category._id,
        originalFileName: 'invoice-copy.pdf',
        mimeType: 'application/pdf',
        extension: 'pdf',
        sizeBytes: 1024,
        contentHash: 'a'.repeat(64),
        storage: {
          provider: 'cloudinary',
          publicId: 'spreadme-dms/documents/def.pdf',
          resourceType: 'raw',
          deliveryType: 'authenticated',
          format: 'pdf',
          version: 1,
        },
        uploadedBy: user._id,
      }),
    ).rejects.toMatchObject({ code: 11000 });
  });
});
