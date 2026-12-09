export const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'png', 'jpg', 'jpeg'] as const;
export type AllowedExtension = (typeof ALLOWED_EXTENSIONS)[number];

export const MAX_FILE_SIZE_MB = 10;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export const ALLOWED_ACCEPT_ATTR = ALLOWED_EXTENSIONS.map((ext) => `.${ext}`).join(',');

export type FileVisualGroup = 'pdf' | 'word' | 'excel' | 'image' | 'other';

export interface ClientFileValidationResult {
  valid: boolean;
  extension: string;
  error?: string;
}

export function extractExtension(fileName: string): string {
  const idx = fileName.lastIndexOf('.');
  if (idx <= 0 || idx === fileName.length - 1) return '';
  return fileName.slice(idx + 1).toLowerCase();
}

export function stripExtension(fileName: string): string {
  const idx = fileName.lastIndexOf('.');
  return idx > 0 ? fileName.slice(0, idx) : fileName;
}

export function validateClientFile(file: File): ClientFileValidationResult {
  const extension = extractExtension(file.name);
  if (!(ALLOWED_EXTENSIONS as readonly string[]).includes(extension)) {
    return {
      valid: false,
      extension,
      error: `Unsupported file type ".${extension || 'unknown'}". Allowed: PDF, DOC, DOCX, XLS, XLSX, PNG, JPG.`,
    };
  }
  if (file.size === 0) {
    return {
      valid: false,
      extension,
      error: 'The selected file is empty (0 bytes).',
    };
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      extension,
      error: `File exceeds the ${MAX_FILE_SIZE_MB} MB maximum size limit.`,
    };
  }
  return { valid: true, extension };
}

export function getFileVisualGroup(extension: string): FileVisualGroup {
  const ext = extension.toLowerCase().replace(/^\./, '');
  if (ext === 'pdf') return 'pdf';
  if (ext === 'doc' || ext === 'docx') return 'word';
  if (ext === 'xls' || ext === 'xlsx') return 'excel';
  if (ext === 'png' || ext === 'jpg' || ext === 'jpeg') return 'image';
  return 'other';
}
