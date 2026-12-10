import { pipeline } from 'node:stream/promises';
import type { Request, Response } from 'express';
import { sendCreated, sendSuccess } from '../../utils/response.js';
import type {
  BulkDeleteDocumentsBody,
  BulkMoveDocumentsBody,
  DownloadQuery,
  ListDocumentsQuery,
  UpdateDocumentBody,
} from './documents.schema.js';
import * as documentsService from './documents.service.js';

export async function upload(req: Request, res: Response): Promise<void> {
  const document = await documentsService.uploadDocument({
    file: req.file,
    rawBody: req.body,
    userId: req.user!.id,
  });
  sendCreated(res, document);
}

export async function list(req: Request, res: Response): Promise<void> {
  const query = req.validated?.query as ListDocumentsQuery;
  const { items, meta } = await documentsService.listDocuments(query, req.user!.id);
  sendSuccess(res, items, meta);
}

export async function getById(req: Request, res: Response): Promise<void> {
  const { id } = req.validated?.params as { id: string };
  const document = await documentsService.getDocumentById(id);
  sendSuccess(res, document);
}

export async function download(req: Request, res: Response): Promise<void> {
  const { id } = req.validated?.params as { id: string };
  const { inline } = req.validated?.query as DownloadQuery;
  const { stream, mimeType, contentDisposition } = await documentsService.getDocumentDownload(
    id,
    inline,
    req.user!.id,
  );

  res.setHeader('Content-Type', mimeType);
  res.setHeader('Content-Disposition', contentDisposition);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, no-store');

  await pipeline(stream, res);
}

export async function preview(req: Request, res: Response): Promise<void> {
  const { id } = req.validated?.params as { id: string };
  const data = await documentsService.getDocumentPreview(id);
  sendSuccess(res, data);
}

export async function update(req: Request, res: Response): Promise<void> {
  const { id } = req.validated?.params as { id: string };
  const body = req.validated?.body as UpdateDocumentBody;
  const document = await documentsService.updateDocument(id, body, req.user!.id);
  sendSuccess(res, document);
}

export async function remove(req: Request, res: Response): Promise<void> {
  const { id } = req.validated?.params as { id: string };
  await documentsService.deleteDocument(id, req.user!);
  sendSuccess(res, { deleted: true });
}

export async function bulkMove(req: Request, res: Response): Promise<void> {
  const body = req.validated?.body as BulkMoveDocumentsBody;
  const result = await documentsService.bulkMoveDocuments(body, req.user!);
  sendSuccess(res, result);
}

export async function bulkDelete(req: Request, res: Response): Promise<void> {
  const body = req.validated?.body as BulkDeleteDocumentsBody;
  const result = await documentsService.bulkDeleteDocuments(body, req.user!);
  sendSuccess(res, result);
}
