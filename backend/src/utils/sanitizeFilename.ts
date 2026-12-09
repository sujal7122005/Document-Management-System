import path from 'node:path';
import { MAX_FILENAME_LENGTH } from '../config/constants.js';

const FORBIDDEN_CHARS_REGEX = /[\\/:*?"<>|]/g;
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_REGEX = /[\x00-\x1f\x7f]/g;

export function sanitizeFilename(rawName: string): string {
  const normalized = rawName.normalize('NFC');
  const baseNameOnly = path.posix.basename(normalized.replaceAll('\\', '/'));
  const cleaned = baseNameOnly
    .replace(CONTROL_CHARS_REGEX, '')
    .replace(FORBIDDEN_CHARS_REGEX, '')
    .replace(/\s+/g, ' ')
    .trim();

  const lastDot = cleaned.lastIndexOf('.');
  const hasExt = lastDot > 0 && lastDot < cleaned.length - 1;
  const ext = hasExt ? cleaned.slice(lastDot) : '';
  const stem = hasExt ? cleaned.slice(0, lastDot) : cleaned;

  const safeStem = stem.replace(/^\.+/, '').trim() || 'document';
  const maxStemLen = Math.max(1, MAX_FILENAME_LENGTH - ext.length);
  const truncatedStem = safeStem.slice(0, maxStemLen).trim() || 'document';

  return `${truncatedStem}${ext}`;
}
