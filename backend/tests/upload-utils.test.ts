import { Writable } from 'node:stream';
import express from 'express';
import request from 'supertest';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { setupTestEnv } from './setup.js';

const { uploadStreamMock, destroyMock, privateDownloadUrlMock } = vi.hoisted(() => ({
  uploadStreamMock: vi.fn(),
  destroyMock: vi.fn(),
  privateDownloadUrlMock: vi.fn(),
}));

vi.mock('../src/config/cloudinary.js', () => ({
  cloudinary: {
    uploader: {
      upload_stream: uploadStreamMock,
      destroy: destroyMock,
    },
    utils: {
      private_download_url: privateDownloadUrlMock,
    },
  },
}));

let validateUploadedFile: typeof import('../src/utils/fileValidation.js').validateUploadedFile;
let sanitizeFilename: typeof import('../src/utils/sanitizeFilename.js').sanitizeFilename;
let sha256Buffer: typeof import('../src/utils/hash.js').sha256Buffer;
let escapeRegex: typeof import('../src/utils/escapeRegex.js').escapeRegex;
let uploadSingleFile: typeof import('../src/middlewares/upload.js').uploadSingleFile;
let errorHandler: typeof import('../src/middlewares/errorHandler.js').errorHandler;
let storageService: typeof import('../src/modules/documents/storage.service.js');

beforeAll(async () => {
  await setupTestEnv();
  ({ validateUploadedFile } = await import('../src/utils/fileValidation.js'));
  ({ sanitizeFilename } = await import('../src/utils/sanitizeFilename.js'));
  ({ sha256Buffer } = await import('../src/utils/hash.js'));
  ({ escapeRegex } = await import('../src/utils/escapeRegex.js'));
  ({ uploadSingleFile } = await import('../src/middlewares/upload.js'));
  ({ errorHandler } = await import('../src/middlewares/errorHandler.js'));
  storageService = await import('../src/modules/documents/storage.service.js');
});

afterEach(() => {
  vi.restoreAllMocks();
  uploadStreamMock.mockReset();
  destroyMock.mockReset();
  privateDownloadUrlMock.mockReset();
});

// Minimal valid magic headers for file-type detection
const PDF_BUF = Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n');
const PNG_BUF = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52]);
const JPG_BUF = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
const CFB_BUF = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0x00, 0x00, 0x00, 0x00]);
const ZIP_BUF = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x00, 0x00, 0x08, 0x00]);

function buildMinimalZipWithEntry(entryName: string, content = ''): Buffer {
  // Minimal local file header + central directory + EOCD so file-type's OOXML parser detects docx/xlsx
  const nameBuf = Buffer.from(entryName, 'utf8');
  const dataBuf = Buffer.from(content, 'utf8');
  const localHeader = Buffer.alloc(30 + nameBuf.length);
  localHeader.writeUInt32LE(0x04034b50, 0); // local file header sig
  localHeader.writeUInt16LE(20, 4); // version needed
  localHeader.writeUInt16LE(0, 8); // compression: store
  localHeader.writeUInt32LE(dataBuf.length, 18); // compressed size
  localHeader.writeUInt32LE(dataBuf.length, 22); // uncompressed size
  localHeader.writeUInt16LE(nameBuf.length, 26);
  nameBuf.copy(localHeader, 30);

  const localEntry = Buffer.concat([localHeader, dataBuf]);

  const centralDir = Buffer.alloc(46 + nameBuf.length);
  centralDir.writeUInt32LE(0x02014b50, 0);
  centralDir.writeUInt16LE(20, 4);
  centralDir.writeUInt16LE(20, 6);
  centralDir.writeUInt32LE(dataBuf.length, 20);
  centralDir.writeUInt32LE(dataBuf.length, 24);
  centralDir.writeUInt16LE(nameBuf.length, 28);
  centralDir.writeUInt32LE(0, 42); // offset of local header
  nameBuf.copy(centralDir, 46);

  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(1, 8);
  eocd.writeUInt16LE(1, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(localEntry.length, 16);

  return Buffer.concat([localEntry, centralDir, eocd]);
}

describe('File validation, sanitization, hashing, and regex escaping', () => {
  it('accepts every allowed type in the table', async () => {
    const docxBuf = buildMinimalZipWithEntry(
      '[Content_Types].xml',
      '<Types><Override ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    );
    const xlsxBuf = buildMinimalZipWithEntry(
      '[Content_Types].xml',
      '<Types><Override ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/></Types>',
    );

    await expect(validateUploadedFile(PDF_BUF, 'report.pdf')).resolves.toEqual({
      extension: 'pdf',
      mimeType: 'application/pdf',
      resourceType: 'raw',
    });
    await expect(validateUploadedFile(CFB_BUF, 'memo.doc')).resolves.toEqual({
      extension: 'doc',
      mimeType: 'application/msword',
      resourceType: 'raw',
    });
    await expect(validateUploadedFile(docxBuf, 'contract.docx')).resolves.toEqual({
      extension: 'docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      resourceType: 'raw',
    });
    await expect(validateUploadedFile(CFB_BUF, 'ledger.xls')).resolves.toEqual({
      extension: 'xls',
      mimeType: 'application/vnd.ms-excel',
      resourceType: 'raw',
    });
    await expect(validateUploadedFile(xlsxBuf, 'budget.xlsx')).resolves.toEqual({
      extension: 'xlsx',
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      resourceType: 'raw',
    });
    await expect(validateUploadedFile(PNG_BUF, 'diagram.png')).resolves.toEqual({
      extension: 'png',
      mimeType: 'image/png',
      resourceType: 'image',
    });
    await expect(validateUploadedFile(JPG_BUF, 'photo.jpg')).resolves.toEqual({
      extension: 'jpg',
      mimeType: 'image/jpeg',
      resourceType: 'image',
    });
    await expect(validateUploadedFile(JPG_BUF, 'scan.JPEG')).resolves.toEqual({
      extension: 'jpeg',
      mimeType: 'image/jpeg',
      resourceType: 'image',
    });
  });

  it('rejects empty files, disallowed extensions, and spoofed content', async () => {
    await expect(validateUploadedFile(Buffer.alloc(0), 'empty.pdf')).rejects.toMatchObject({
      statusCode: 400,
      code: 'EMPTY_FILE',
    });

    await expect(validateUploadedFile(Buffer.from('<svg></svg>'), 'evil.svg')).rejects.toMatchObject({
      statusCode: 415,
      code: 'UNSUPPORTED_FILE_TYPE',
    });

    await expect(
      validateUploadedFile(Buffer.from('plain text masquerading'), 'fake.pdf'),
    ).rejects.toMatchObject({
      statusCode: 415,
      code: 'FILE_CONTENT_MISMATCH',
    });

    const plainZip = buildMinimalZipWithEntry('hello.txt', 'hello');
    await expect(validateUploadedFile(plainZip, 'plain-zip.docx')).rejects.toMatchObject({
      statusCode: 415,
      code: 'FILE_CONTENT_MISMATCH',
    });

    await expect(validateUploadedFile(ZIP_BUF, 'corrupt-zip.docx')).rejects.toMatchObject({
      statusCode: 415,
      code: 'FILE_CONTENT_MISMATCH',
    });

    await expect(validateUploadedFile(PNG_BUF, 'image-as-pdf.pdf')).rejects.toMatchObject({
      statusCode: 415,
      code: 'FILE_CONTENT_MISMATCH',
    });
  });

  it('sanitizes filenames and preserves extension within 120 chars', () => {
    expect(sanitizeFilename('../../etc/passwd:evil*name?"<>|.pdf')).toBe('passwdevilname.pdf');
    expect(sanitizeFilename('  My\u0000  Report   2026 .docx ')).toBe('My Report 2026.docx');

    const longName = `${'a'.repeat(150)}.xlsx`;
    const sanitized = sanitizeFilename(longName);
    expect(sanitized.length).toBeLessThanOrEqual(120);
    expect(sanitized.endsWith('.xlsx')).toBe(true);
  });

  it('computes SHA-256 hash and escapes regex characters', () => {
    expect(sha256Buffer(Buffer.from('abc'))).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
    expect(escapeRegex('foo.*(bar)+[1]?')).toBe('foo\\.\\*\\(bar\\)\\+\\[1\\]\\?');
  });
});

describe('Multer size limit & Cloudinary storage service', () => {
  it('maps oversize file to 413 FILE_TOO_LARGE', async () => {
    const app = express();
    app.post('/upload', uploadSingleFile, (_req, res) => res.json({ ok: true }));
    app.use(errorHandler);

    const oversize = Buffer.alloc(10 * 1024 * 1024 + 10);
    const res = await request(app).post('/upload').attach('file', oversize, 'big.pdf');

    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe('FILE_TOO_LARGE');
  });

  it('uploads buffer, streams download, and deletes asset via Cloudinary', async () => {
    uploadStreamMock.mockImplementation((_opts, cb) => {
      return new Writable({
        write(_chunk, _enc, done) {
          done();
        },
        final(done) {
          cb(undefined, {
            public_id: 'spreadme-dms-test/documents/uuid.pdf',
            format: 'pdf',
            version: 123,
          });
          done();
        },
      });
    });

    const storage = await storageService.uploadBuffer(PDF_BUF, {
      resourceType: 'raw',
      extension: 'pdf',
    });

    expect(storage).toEqual({
      provider: 'cloudinary',
      publicId: 'spreadme-dms-test/documents/uuid.pdf',
      resourceType: 'raw',
      deliveryType: 'authenticated',
      format: 'pdf',
      version: 123,
    });

    privateDownloadUrlMock.mockReturnValue('https://example.test/signed-pdf');
    const mockStream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(PDF_BUF));
        controller.close();
      },
    });
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(mockStream, { status: 200 })),
    );

    const downloadedStream = await storageService.getFileStream(storage);
    const chunks: Buffer[] = [];
    for await (const chunk of downloadedStream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    expect(Buffer.concat(chunks).equals(PDF_BUF)).toBe(true);

    destroyMock.mockResolvedValue({ result: 'ok' });
    await expect(storageService.deleteAsset(storage)).resolves.toBeUndefined();

    destroyMock.mockResolvedValue({ result: 'not found' });
    await expect(storageService.deleteAsset(storage)).resolves.toBeUndefined();

    destroyMock.mockResolvedValue({ result: 'error' });
    await expect(storageService.deleteAsset(storage)).rejects.toMatchObject({
      statusCode: 502,
      code: 'STORAGE_DELETE_FAILED',
    });
  });
});
