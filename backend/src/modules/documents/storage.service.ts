import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import type { ReadableStream as NodeWebReadableStream } from 'node:stream/web';
import { cloudinary } from '../../config/cloudinary.js';
import { env } from '../../config/env.js';
import type { DocumentStorageInfo } from '../../models/document.model.js';
import { ApiError } from '../../utils/ApiError.js';
import type { StorageResourceType } from '../../utils/fileValidation.js';

export interface UploadBufferInput {
  resourceType: StorageResourceType;
  extension: string;
}

export async function uploadBuffer(
  buffer: Buffer,
  options: UploadBufferInput,
): Promise<DocumentStorageInfo> {
  const id = crypto.randomUUID();
  const publicIdName = options.resourceType === 'raw' ? `${id}.${options.extension}` : id;
  const folder = `${env.CLOUDINARY_FOLDER}/documents`;

  return new Promise<DocumentStorageInfo>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicIdName,
        resource_type: options.resourceType,
        type: 'authenticated',
        overwrite: false,
        use_filename: false,
        unique_filename: false,
      },
      (error, result) => {
        if (error || !result) {
          reject(
            new ApiError(502, 'STORAGE_UPLOAD_FAILED', 'Failed to upload document to storage.'),
          );
          return;
        }
        resolve({
          provider: 'cloudinary',
          publicId: result.public_id,
          resourceType: options.resourceType,
          deliveryType: 'authenticated',
          format: result.format || options.extension,
          version: result.version,
        });
      },
    );

    Readable.from(buffer).pipe(stream);
  });
}

export async function getFileStream(storage: DocumentStorageInfo): Promise<Readable> {
  const expiresAt = Math.floor(Date.now() / 1000) + 60;
  const format = storage.resourceType === 'raw' ? '' : storage.format || '';

  const signedUrl = cloudinary.utils.private_download_url(storage.publicId, format, {
    resource_type: storage.resourceType,
    type: 'authenticated',
    expires_at: expiresAt,
  });

  let response: Response;
  try {
    response = await fetch(signedUrl, {
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new ApiError(502, 'STORAGE_UNAVAILABLE', 'Unable to fetch file from storage.');
  }

  if (!response.ok || !response.body) {
    throw new ApiError(502, 'STORAGE_UNAVAILABLE', 'Unable to retrieve file from storage.');
  }

  return Readable.fromWeb(response.body as unknown as NodeWebReadableStream<Uint8Array>);
}

export async function deleteAsset(storage: DocumentStorageInfo): Promise<void> {
  try {
    const result = (await cloudinary.uploader.destroy(storage.publicId, {
      resource_type: storage.resourceType,
      type: 'authenticated',
      invalidate: true,
    })) as { result?: string } | undefined;

    if (result?.result === 'ok' || result?.result === 'not found') {
      return;
    }
    throw new ApiError(502, 'STORAGE_DELETE_FAILED', 'Failed to delete file from storage.');
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(502, 'STORAGE_DELETE_FAILED', 'Failed to delete file from storage.');
  }
}
