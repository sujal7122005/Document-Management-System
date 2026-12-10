import type { Readable } from 'node:stream';
import type { FilterQuery } from 'mongoose';
import type { AuthUser } from '../../types/express.js';
import { CategoryModel } from '../../models/category.model.js';
import { DocumentModel, type DocumentSchemaType } from '../../models/document.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { escapeRegex } from '../../utils/escapeRegex.js';
import { validateUploadedFile } from '../../utils/fileValidation.js';
import { sha256Buffer } from '../../utils/hash.js';
import type { PaginationMeta } from '../../utils/response.js';
import { sanitizeFilename } from '../../utils/sanitizeFilename.js';
import {
  type BulkDeleteDocumentsBody,
  type BulkMoveDocumentsBody,
  type ListDocumentsQuery,
  type UpdateDocumentBody,
  uploadDocumentBodySchema,
} from './documents.schema.js';
import { recordActivity } from '../activity/activity.service.js';
import * as previewService from './preview.service.js';
import * as storageService from './storage.service.js';

export interface DocumentDto {
  id: string;
  name: string;
  description: string;
  category: {
    id: string;
    name: string;
    color: string;
  };
  originalFileName: string;
  mimeType: string;
  extension: string;
  sizeBytes: number;
  uploadedBy: {
    id: string;
    name: string;
  };
  createdAt: Date;
}

interface PopulatedDocLean {
  _id: unknown;
  name: string;
  description?: string;
  category: { _id: unknown; name: string; color: string } | null;
  originalFileName: string;
  mimeType: string;
  extension: string;
  sizeBytes: number;
  uploadedBy: { _id: unknown; name: string } | null;
  createdAt: Date;
}

export function toDocumentDto(doc: PopulatedDocLean): DocumentDto {
  return {
    id: String(doc._id),
    name: doc.name,
    description: doc.description ?? '',
    category: doc.category
      ? {
          id: String(doc.category._id),
          name: doc.category.name,
          color: doc.category.color,
        }
      : { id: '', name: 'Unknown', color: '#667085' },
    originalFileName: doc.originalFileName,
    mimeType: doc.mimeType,
    extension: doc.extension,
    sizeBytes: doc.sizeBytes,
    uploadedBy: doc.uploadedBy
      ? {
          id: String(doc.uploadedBy._id),
          name: doc.uploadedBy.name,
        }
      : { id: '', name: 'Unknown User' },
    createdAt: doc.createdAt,
  };
}

export async function uploadDocument(params: {
  file: Express.Multer.File | undefined;
  rawBody: unknown;
  userId: string;
}): Promise<DocumentDto> {
  if (!params.file) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Validation failed.', [
      { field: 'file', message: 'A file is required.' },
    ]);
  }

  // Order per spec: extension -> magic bytes -> zod fields -> category exists -> hash duplicate -> Cloudinary -> DB
  const validatedFile = await validateUploadedFile(
    params.file.buffer,
    params.file.originalname,
  );
  const parsedBody = uploadDocumentBodySchema.parse(params.rawBody);
  const safeOriginalName = sanitizeFilename(params.file.originalname);

  const category = await CategoryModel.findById(parsedBody.categoryId).lean();
  if (!category) {
    throw new ApiError(404, 'CATEGORY_NOT_FOUND', 'Selected category does not exist.');
  }

  const contentHash = sha256Buffer(params.file.buffer);
  const existingDuplicate = await DocumentModel.findOne({ contentHash })
    .select('_id name')
    .lean();

  if (existingDuplicate) {
    throw new ApiError(
      409,
      'DUPLICATE_DOCUMENT',
      'A document with identical content already exists.',
      [
        { field: 'existingDocumentId', message: String(existingDuplicate._id) },
        { field: 'existingDocumentName', message: existingDuplicate.name },
      ],
    );
  }

  const storage = await storageService.uploadBuffer(params.file.buffer, {
    resourceType: validatedFile.resourceType,
    extension: validatedFile.extension,
  });

  try {
    const created = await DocumentModel.create({
      name: parsedBody.name,
      description: parsedBody.description,
      category: category._id,
      originalFileName: safeOriginalName,
      mimeType: validatedFile.mimeType,
      extension: validatedFile.extension,
      sizeBytes: params.file.size,
      contentHash,
      storage,
      uploadedBy: params.userId,
    });

    const populated = await DocumentModel.findById(created._id)
      .populate('category', 'name color')
      .populate('uploadedBy', 'name')
      .lean();

    const dto = toDocumentDto(populated as unknown as PopulatedDocLean);
    await recordActivity({
      action: 'document.upload',
      actorId: params.userId,
      targetType: 'document',
      targetId: dto.id,
      targetName: dto.name,
      metadata: { extension: dto.extension, categoryName: dto.category.name },
    });

    return dto;
  } catch (err) {
    // Compensation: clean up uploaded Cloudinary asset if DB insert fails
    await storageService.deleteAsset(storage).catch(() => undefined);
    throw err;
  }
}

export async function listDocuments(
  query: ListDocumentsQuery,
  userId?: string,
): Promise<{ items: DocumentDto[]; meta: PaginationMeta }> {
  const filter: FilterQuery<DocumentSchemaType> = {};

  if (query.mine && userId) {
    filter.uploadedBy = userId;
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { originalFileName: regex }];
  }

  const sortOrder = query.sort === 'oldest' ? 1 : -1;
  const skip = (query.page - 1) * query.limit;

  const [rows, total] = await Promise.all([
    DocumentModel.find(filter)
      .sort({ createdAt: sortOrder })
      .skip(skip)
      .limit(query.limit)
      .populate('category', 'name color')
      .populate('uploadedBy', 'name')
      .lean(),
    DocumentModel.countDocuments(filter),
  ]);

  const items = rows.map((row) => toDocumentDto(row as unknown as PopulatedDocLean));
  const totalPages = total === 0 ? 0 : Math.ceil(total / query.limit);

  return {
    items,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages,
    },
  };
}

export async function getDocumentById(id: string): Promise<DocumentDto> {
  const doc = await DocumentModel.findById(id)
    .populate('category', 'name color')
    .populate('uploadedBy', 'name')
    .lean();

  if (!doc) {
    throw new ApiError(404, 'DOCUMENT_NOT_FOUND', 'Document not found.');
  }

  return toDocumentDto(doc as unknown as PopulatedDocLean);
}

export async function getDocumentDownload(
  id: string,
  inline: boolean,
  actorId?: string,
): Promise<{ stream: Readable; mimeType: string; contentDisposition: string }> {
  const doc = await DocumentModel.findById(id).lean();
  if (!doc) {
    throw new ApiError(404, 'DOCUMENT_NOT_FOUND', 'Document not found.');
  }

  const stream = await storageService.getFileStream(doc.storage);
  const dispositionType = inline ? 'inline' : 'attachment';
  const asciiFallback = doc.originalFileName.replace(/[^\x20-\x7e]/g, '_').replace(/"/g, '');
  const utf8Encoded = encodeURIComponent(doc.originalFileName);
  const contentDisposition = `${dispositionType}; filename="${asciiFallback}"; filename*=UTF-8''${utf8Encoded}`;

  if (!inline && actorId) {
    await recordActivity({
      action: 'document.download',
      actorId,
      targetType: 'document',
      targetId: String(doc._id),
      targetName: doc.name,
    });
  }

  return {
    stream,
    mimeType: doc.mimeType,
    contentDisposition,
  };
}

async function streamToBuffer(stream: Readable): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

export async function getDocumentPreview(
  id: string,
): Promise<previewService.DocumentPreviewPayload> {
  const doc = await DocumentModel.findById(id).lean();
  if (!doc) {
    throw new ApiError(404, 'DOCUMENT_NOT_FOUND', 'Document not found.');
  }

  const stream = await storageService.getFileStream(doc.storage);
  const buffer = await streamToBuffer(stream);
  return previewService.extractOfficePreview(buffer, doc.extension);
}

export async function updateDocument(
  id: string,
  input: UpdateDocumentBody,
  actorId?: string,
): Promise<DocumentDto> {
  const doc = await DocumentModel.findById(id);
  if (!doc) {
    throw new ApiError(404, 'DOCUMENT_NOT_FOUND', 'Document not found.');
  }

  if (input.categoryId) {
    const categoryExists = await CategoryModel.exists({ _id: input.categoryId });
    if (!categoryExists) {
      throw new ApiError(404, 'CATEGORY_NOT_FOUND', 'Selected category does not exist.');
    }
    doc.category = input.categoryId as unknown as typeof doc.category;
  }

  if (input.name !== undefined) {
    doc.name = input.name;
  }

  if (input.description !== undefined) {
    doc.description = input.description;
  }

  await doc.save();

  const populated = await DocumentModel.findById(doc._id)
    .populate('category', 'name color')
    .populate('uploadedBy', 'name')
    .lean();

  const dto = toDocumentDto(populated as unknown as PopulatedDocLean);
  if (actorId) {
    await recordActivity({
      action: 'document.update',
      actorId,
      targetType: 'document',
      targetId: dto.id,
      targetName: dto.name,
    });
  }

  return dto;
}

export async function deleteDocument(id: string, actor: AuthUser): Promise<void> {
  const doc = await DocumentModel.findById(id).lean();
  if (!doc) {
    throw new ApiError(404, 'DOCUMENT_NOT_FOUND', 'Document not found.');
  }

  const isOwner = String(doc.uploadedBy) === actor.id;
  const isAdmin = actor.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'FORBIDDEN', 'You do not have permission to delete this document.');
  }

  await storageService.deleteAsset(doc.storage);
  await DocumentModel.deleteOne({ _id: doc._id });

  await recordActivity({
    action: 'document.delete',
    actorId: actor.id,
    targetType: 'document',
    targetId: id,
    targetName: doc.name,
  });
}

export async function bulkMoveDocuments(
  input: BulkMoveDocumentsBody,
  actor: AuthUser,
): Promise<{ modifiedCount: number }> {
  const uniqueIds = [...new Set(input.ids)];
  const category = await CategoryModel.findById(input.categoryId).lean();
  if (!category) {
    throw new ApiError(404, 'CATEGORY_NOT_FOUND', 'Selected category does not exist.');
  }

  const docs = await DocumentModel.find({ _id: { $in: uniqueIds } }).select('_id name').lean();
  if (docs.length !== uniqueIds.length) {
    throw new ApiError(404, 'DOCUMENT_NOT_FOUND', 'One or more selected documents were not found.');
  }

  await DocumentModel.updateMany(
    { _id: { $in: uniqueIds } },
    { $set: { category: category._id } },
  );

  await recordActivity({
    action: 'document.bulk_move',
    actorId: actor.id,
    targetType: 'document',
    targetName: `${uniqueIds.length} document(s) → ${category.name}`,
    metadata: { count: uniqueIds.length, categoryName: category.name },
  });

  return { modifiedCount: uniqueIds.length };
}

export async function bulkDeleteDocuments(
  input: BulkDeleteDocumentsBody,
  actor: AuthUser,
): Promise<{ deletedCount: number }> {
  const uniqueIds = [...new Set(input.ids)];
  const docs = await DocumentModel.find({ _id: { $in: uniqueIds } }).lean();

  if (docs.length !== uniqueIds.length) {
    throw new ApiError(404, 'DOCUMENT_NOT_FOUND', 'One or more selected documents were not found.');
  }

  if (actor.role !== 'admin') {
    const unauthorized = docs.find((d) => String(d.uploadedBy) !== actor.id);
    if (unauthorized) {
      throw new ApiError(
        403,
        'FORBIDDEN',
        `You do not have permission to delete "${unauthorized.name}".`,
      );
    }
  }

  for (const doc of docs) {
    await storageService.deleteAsset(doc.storage);
    await DocumentModel.deleteOne({ _id: doc._id });
  }

  await recordActivity({
    action: 'document.bulk_delete',
    actorId: actor.id,
    targetType: 'document',
    targetName: `${docs.length} document(s)`,
    metadata: { count: docs.length },
  });

  return { deletedCount: docs.length };
}
