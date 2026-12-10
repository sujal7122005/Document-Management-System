import mammoth from 'mammoth';
import WordExtractor from 'word-extractor';
import * as XLSX from 'xlsx';
import { ApiError } from '../../utils/ApiError.js';

export type PreviewBlock =
  | { type: 'heading'; level: number; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'table'; rows: string[][] };

export interface SpreadsheetSheetPreview {
  name: string;
  rows: string[][];
  totalRows: number;
  totalColumns: number;
  truncated: boolean;
}

export type DocumentPreviewPayload =
  | { kind: 'document'; blocks: PreviewBlock[]; truncated: boolean }
  | { kind: 'spreadsheet'; sheets: SpreadsheetSheetPreview[] };

const MAX_DOCUMENT_BLOCKS = 400;
const MAX_SHEETS = 15;
const MAX_SHEET_ROWS = 200;
const MAX_SHEET_COLUMNS = 30;

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_m, code: string) => {
      const num = Number(code);
      return Number.isFinite(num) ? String.fromCodePoint(num) : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex: string) => {
      const num = Number.parseInt(hex, 16);
      return Number.isFinite(num) ? String.fromCodePoint(num) : '';
    });
}

function stripTags(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, ''),
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function parseHtmlToBlocks(html: string): PreviewBlock[] {
  const blocks: PreviewBlock[] = [];
  const blockRegex = /<(h[1-6]|p|ul|ol|table)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi;

  let match: RegExpExecArray | null;
  while ((match = blockRegex.exec(html)) !== null) {
    const tag = (match[1] ?? '').toLowerCase();
    const inner = match[2] ?? '';

    if (tag.startsWith('h')) {
      const level = Number(tag.slice(1)) || 2;
      const text = stripTags(inner);
      if (text) {
        blocks.push({ type: 'heading', level, text });
      }
    } else if (tag === 'p') {
      const text = stripTags(inner);
      if (text) {
        blocks.push({ type: 'paragraph', text });
      }
    } else if (tag === 'ul' || tag === 'ol') {
      const items: string[] = [];
      const liRegex = /<li(?:\s[^>]*)?>([\s\S]*?)<\/li>/gi;
      let liMatch: RegExpExecArray | null;
      while ((liMatch = liRegex.exec(inner)) !== null) {
        const text = stripTags(liMatch[1] ?? '');
        if (text) items.push(text);
      }
      if (items.length > 0) {
        blocks.push({ type: 'list', ordered: tag === 'ol', items });
      }
    } else if (tag === 'table') {
      const rows: string[][] = [];
      const trRegex = /<tr(?:\s[^>]*)?>([\s\S]*?)<\/tr>/gi;
      let trMatch: RegExpExecArray | null;
      while ((trMatch = trRegex.exec(inner)) !== null) {
        const cells: string[] = [];
        const cellRegex = /<(td|th)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi;
        let cellMatch: RegExpExecArray | null;
        while ((cellMatch = cellRegex.exec(trMatch[1] ?? '')) !== null) {
          cells.push(stripTags(cellMatch[2] ?? ''));
        }
        if (cells.length > 0) {
          rows.push(cells);
        }
      }
      if (rows.length > 0) {
        blocks.push({ type: 'table', rows });
      }
    }

    if (blocks.length >= MAX_DOCUMENT_BLOCKS) {
      break;
    }
  }

  return blocks;
}

async function parseDocx(buffer: Buffer): Promise<DocumentPreviewPayload> {
  try {
    const result = await mammoth.convertToHtml({ buffer });
    let blocks = parseHtmlToBlocks(result.value);

    if (blocks.length === 0) {
      const raw = await mammoth.extractRawText({ buffer });
      blocks = raw.value
        .split(/\r?\n+/)
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, MAX_DOCUMENT_BLOCKS)
        .map((text) => ({ type: 'paragraph' as const, text }));
    }

    return {
      kind: 'document',
      blocks: blocks.slice(0, MAX_DOCUMENT_BLOCKS),
      truncated: blocks.length >= MAX_DOCUMENT_BLOCKS,
    };
  } catch {
    throw new ApiError(422, 'PREVIEW_FAILED', 'Unable to parse Word (.docx) document for preview.');
  }
}

async function parseDoc(buffer: Buffer): Promise<DocumentPreviewPayload> {
  try {
    const extractor = new WordExtractor();
    const extracted = await extractor.extract(buffer);
    const bodyText = [extracted.getHeaders(), extracted.getBody(), extracted.getFootnotes()]
      .filter((part) => part && part.trim().length > 0)
      .join('\n\n');

    const lines = bodyText
      .split(/\r?\n+/)
      .map((line) => line.trim())
      .filter(Boolean);

    const truncated = lines.length > MAX_DOCUMENT_BLOCKS;
    const blocks: PreviewBlock[] = lines.slice(0, MAX_DOCUMENT_BLOCKS).map((text) => ({
      type: 'paragraph',
      text,
    }));

    return {
      kind: 'document',
      blocks,
      truncated,
    };
  } catch {
    throw new ApiError(422, 'PREVIEW_FAILED', 'Unable to parse legacy Word (.doc) document for preview.');
  }
}

function formatCellValue(cell: unknown): string {
  if (cell === null || cell === undefined) return '';
  if (cell instanceof Date) return cell.toISOString().slice(0, 10);
  return String(cell);
}

function parseSpreadsheet(buffer: Buffer): DocumentPreviewPayload {
  try {
    const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: true });
    const sheetNames = workbook.SheetNames.slice(0, MAX_SHEETS);

    const sheets: SpreadsheetSheetPreview[] = sheetNames.map((name) => {
      const sheet = workbook.Sheets[name];
      if (!sheet) {
        return { name, rows: [], totalRows: 0, totalColumns: 0, truncated: false };
      }

      const rawRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
        header: 1,
        defval: '',
        blankrows: false,
      });

      const totalRows = rawRows.length;
      const totalColumns = rawRows.reduce((max, row) => Math.max(max, row.length), 0);
      const colCount = Math.min(totalColumns, MAX_SHEET_COLUMNS);

      const rows = rawRows.slice(0, MAX_SHEET_ROWS).map((row) => {
        const normalized: string[] = [];
        for (let c = 0; c < colCount; c++) {
          normalized.push(formatCellValue(row[c]));
        }
        return normalized;
      });

      return {
        name,
        rows,
        totalRows,
        totalColumns,
        truncated: totalRows > MAX_SHEET_ROWS || totalColumns > MAX_SHEET_COLUMNS,
      };
    });

    return { kind: 'spreadsheet', sheets };
  } catch {
    throw new ApiError(422, 'PREVIEW_FAILED', 'Unable to parse spreadsheet for preview.');
  }
}

export async function extractOfficePreview(
  buffer: Buffer,
  extension: string,
): Promise<DocumentPreviewPayload> {
  const ext = extension.toLowerCase();
  if (ext === 'docx') return parseDocx(buffer);
  if (ext === 'doc') return parseDoc(buffer);
  if (ext === 'xlsx' || ext === 'xls') return parseSpreadsheet(buffer);
  throw new ApiError(
    400,
    'PREVIEW_NOT_STRUCTURED',
    'Structured preview is only used for Word and Excel files.',
  );
}
