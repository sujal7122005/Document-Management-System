export interface DocumentCategoryRef {
  id: string;
  name: string;
  color: string;
}

export interface DocumentUserRef {
  id: string;
  name: string;
}

export interface DocumentItem {
  id: string;
  name: string;
  description?: string;
  category: DocumentCategoryRef;
  originalFileName: string;
  mimeType: string;
  extension: string;
  sizeBytes: number;
  uploadedBy: DocumentUserRef;
  createdAt: string;
}

export type DocumentSort = 'newest' | 'oldest';

export interface DocumentQuery {
  search?: string;
  category?: string;
  mine?: boolean;
  sort?: DocumentSort;
  page?: number;
  limit?: number;
}

export interface UpdateDocumentPayload {
  name: string;
  categoryId: string;
  description?: string;
}

export interface DashboardCategoryStat {
  categoryId: string;
  name: string;
  color: string;
  count: number;
}

export interface DashboardTypeStat {
  group: 'PDF' | 'Word' | 'Excel' | 'Image';
  color: string;
  count: number;
  sizeBytes: number;
}

export interface DashboardSummary {
  totalDocuments: number;
  uploadedThisMonth: number;
  categoryCount: number;
  totalStorageBytes: number;
  documentsByCategory: DashboardCategoryStat[];
  documentsByType?: DashboardTypeStat[];
  recentDocuments: DocumentItem[];
}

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
