import { fileTypeFromBuffer } from 'file-type';
import { ApiError } from './ApiError.js';

export type StorageResourceType = 'raw' | 'image';

export interface AllowedFileRule {
  extension: string;
  declaredMimes: readonly string[];
  sniffedExts: readonly string[];
  canonicalMime: string;
  resourceType: StorageResourceType;
}

export const ALLOWED_FILE_RULES: Record<string, AllowedFileRule> = {
  pdf: {
    extension: 'pdf',
    declaredMimes: ['application/pdf'],
    sniffedExts: ['pdf'],
    canonicalMime: 'application/pdf',
    resourceType: 'raw',
  },
  doc: {
    extension: 'doc',
    declaredMimes: ['application/msword', 'application/x-cfb'],
    sniffedExts: ['cfb'],
    canonicalMime: 'application/msword',
    resourceType: 'raw',
  },
  docx: {
    extension: 'docx',
    declaredMimes: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    sniffedExts: ['docx'],
    canonicalMime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    resourceType: 'raw',
  },
  xls: {
    extension: 'xls',
    declaredMimes: ['application/vnd.ms-excel', 'application/x-cfb'],
    sniffedExts: ['cfb'],
    canonicalMime: 'application/vnd.ms-excel',
    resourceType: 'raw',
  },
  xlsx: {
    extension: 'xlsx',
    declaredMimes: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
    sniffedExts: ['xlsx'],
    canonicalMime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    resourceType: 'raw',
  },
  png: {
    extension: 'png',
    declaredMimes: ['image/png'],
    sniffedExts: ['png'],
    canonicalMime: 'image/png',
    resourceType: 'image',
  },
  jpg: {
    extension: 'jpg',
    declaredMimes: ['image/jpeg'],
    sniffedExts: ['jpg'],
    canonicalMime: 'image/jpeg',
    resourceType: 'image',
  },
  jpeg: {
    extension: 'jpeg',
    declaredMimes: ['image/jpeg'],
    sniffedExts: ['jpg'],
    canonicalMime: 'image/jpeg',
    resourceType: 'image',
  },
};

export interface ValidatedFileMetadata {
  extension: string;
  mimeType: string;
  resourceType: StorageResourceType;
}

export function extractExtension(filename: string): string {
  const dotIdx = filename.lastIndexOf('.');
  if (dotIdx <= 0 || dotIdx === filename.length - 1) {
    return '';
  }
  return filename.slice(dotIdx + 1).toLowerCase();
}

export async function validateUploadedFile(
  buffer: Buffer,
  originalFilename: string,
): Promise<ValidatedFileMetadata> {
  if (!buffer || buffer.length === 0) {
    throw new ApiError(400, 'EMPTY_FILE', 'Uploaded file must not be empty.');
  }

  const extension = extractExtension(originalFilename);
  const rule = ALLOWED_FILE_RULES[extension];
  if (!rule) {
    throw new ApiError(
      415,
      'UNSUPPORTED_FILE_TYPE',
      'File extension is not allowed. Allowed types: PDF, DOC, DOCX, XLS, XLSX, PNG, JPG.',
    );
  }

  let detected;
  try {
    detected = await fileTypeFromBuffer(buffer);
  } catch {
    detected = undefined;
  }
  if (!detected || !rule.sniffedExts.includes(detected.ext)) {
    throw new ApiError(
      415,
      'FILE_CONTENT_MISMATCH',
      `File content does not match the .${extension} extension.`,
    );
  }

  return {
    extension: rule.extension,
    mimeType: rule.canonicalMime,
    resourceType: rule.resourceType,
  };
}
