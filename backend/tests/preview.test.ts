import { Readable } from 'node:stream';
import request from 'supertest';
import * as XLSX from 'xlsx';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { CategoryModel } from '../src/models/category.model.js';
import { DocumentModel } from '../src/models/document.model.js';
import { UserModel } from '../src/models/user.model.js';
import { extractOfficePreview, parseHtmlToBlocks } from '../src/modules/documents/preview.service.js';
import { runSeed } from '../src/seeds/seed.js';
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

function buildWorkbookBuffer(bookType: 'xlsx' | 'xls'): Buffer {
  const wb = XLSX.utils.book_new();
  const sheet1 = XLSX.utils.aoa_to_sheet([
    ['Item', 'Qty', 'Total'],
    ['License & Support', 2, 1500],
  ]);
  const sheet2 = XLSX.utils.aoa_to_sheet([['Region', 'Status'], ['Global', 'Active']]);
  XLSX.utils.book_append_sheet(wb, sheet1, 'Summary');
  XLSX.utils.book_append_sheet(wb, sheet2, 'Regions');
  return XLSX.write(wb, { type: 'buffer', bookType }) as Buffer;
}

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
  uploadBufferMock.mockResolvedValue({
    provider: 'cloudinary',
    publicId: 'spreadme-dms-test/documents/sheet.xlsx',
    resourceType: 'raw',
    deliveryType: 'authenticated',
    format: 'xlsx',
    version: 1,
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

describe('Office Document Preview Service & Endpoint', () => {
  it('parses HTML blocks from Word conversion safely into structured nodes', () => {
    const blocks = parseHtmlToBlocks(
      '<h1>Title &amp; Scope</h1><p>First <strong>bold</strong> line.</p><ul><li>Item A</li><li>Item B</li></ul><table><tr><th>Col1</th><th>Col2</th></tr><tr><td>Val1</td><td>Val2</td></tr></table>',
    );

    expect(blocks).toEqual([
      { type: 'heading', level: 1, text: 'Title & Scope' },
      { type: 'paragraph', text: 'First bold line.' },
      { type: 'list', ordered: false, items: ['Item A', 'Item B'] },
      {
        type: 'table',
        rows: [
          ['Col1', 'Col2'],
          ['Val1', 'Val2'],
        ],
      },
    ]);
  });

  it('extracts multi-sheet preview for both .xlsx and .xls buffers', async () => {
    const xlsxBuf = buildWorkbookBuffer('xlsx');
    const xlsxPreview = await extractOfficePreview(xlsxBuf, 'xlsx');
    expect(xlsxPreview.kind).toBe('spreadsheet');
    if (xlsxPreview.kind === 'spreadsheet') {
      expect(xlsxPreview.sheets).toHaveLength(2);
      expect(xlsxPreview.sheets[0]?.name).toBe('Summary');
      expect(xlsxPreview.sheets[0]?.rows[1]).toEqual(['License & Support', '2', '1500']);
    }

    const xlsBuf = buildWorkbookBuffer('xls');
    const xlsPreview = await extractOfficePreview(xlsBuf, 'xls');
    expect(xlsPreview.kind).toBe('spreadsheet');
    if (xlsPreview.kind === 'spreadsheet') {
      expect(xlsPreview.sheets[1]?.name).toBe('Regions');
      expect(xlsPreview.sheets[1]?.rows[1]).toEqual(['Global', 'Active']);
    }
  });

  it('rejects unsupported extensions for structured preview and handles corrupt files', async () => {
    await expect(extractOfficePreview(Buffer.from('%PDF-1.4'), 'pdf')).rejects.toMatchObject({
      statusCode: 400,
      code: 'PREVIEW_NOT_STRUCTURED',
    });

    await expect(extractOfficePreview(Buffer.from('not-a-docx'), 'docx')).rejects.toMatchObject({
      statusCode: 422,
      code: 'PREVIEW_FAILED',
    });

    await expect(extractOfficePreview(Buffer.from('not-a-doc'), 'doc')).rejects.toMatchObject({
      statusCode: 422,
      code: 'PREVIEW_FAILED',
    });
  });

  it('GET /api/v1/documents/:id/preview returns spreadsheet JSON for uploaded .xlsx', async () => {
    const agent = request.agent(app);
    await agent
      .post('/api/v1/auth/register')
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ name: 'Preview User', email: 'preview@example.com', password: 'Password123' });

    const reports = await CategoryModel.findOne({ name: 'Reports' });
    const xlsxBuf = buildWorkbookBuffer('xlsx');

    const upRes = await agent
      .post('/api/v1/documents')
      .set('X-Requested-With', 'XMLHttpRequest')
      .field('name', 'Q4 Budget')
      .field('categoryId', String(reports!._id))
      .attach('file', xlsxBuf, 'budget.xlsx');

    expect(upRes.status).toBe(201);
    const docId = upRes.body.data.id as string;

    getFileStreamMock.mockResolvedValueOnce(Readable.from(xlsxBuf));
    const previewRes = await agent.get(`/api/v1/documents/${docId}/preview`);
    expect(previewRes.status).toBe(200);
    expect(previewRes.body.success).toBe(true);
    expect(previewRes.body.data.kind).toBe('spreadsheet');
    expect(previewRes.body.data.sheets[0].name).toBe('Summary');
  });
});
