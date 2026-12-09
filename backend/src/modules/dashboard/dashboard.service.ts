import mongoose from 'mongoose';
import { CategoryModel } from '../../models/category.model.js';
import { DocumentModel } from '../../models/document.model.js';
import { type DocumentDto, toDocumentDto } from '../documents/documents.service.js';

export interface DashboardCategoryBreakdown {
  categoryId: string;
  name: string;
  color: string;
  count: number;
}

export interface DashboardSummaryDto {
  totalDocuments: number;
  uploadedThisMonth: number;
  categoryCount: number;
  totalStorageBytes: number;
  documentsByCategory: DashboardCategoryBreakdown[];
  recentDocuments: DocumentDto[];
}

export async function getDashboardSummary(now: Date = new Date()): Promise<DashboardSummaryDto> {
  const utcMonthStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0),
  );

  const [
    totalDocuments,
    uploadedThisMonth,
    categories,
    groupedStats,
    recentRows,
  ] = await Promise.all([
    DocumentModel.countDocuments(),
    DocumentModel.countDocuments({ createdAt: { $gte: utcMonthStart } }),
    CategoryModel.find().sort({ name: 1 }).lean(),
    DocumentModel.aggregate<{
      _id: mongoose.Types.ObjectId;
      count: number;
      sizeBytes: number;
    }>([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          sizeBytes: { $sum: '$sizeBytes' },
        },
      },
    ]),
    DocumentModel.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('category', 'name color')
      .populate('uploadedBy', 'name')
      .lean(),
  ]);

  let totalStorageBytes = 0;
  const countMap = new Map<string, number>();
  for (const row of groupedStats) {
    totalStorageBytes += row.sizeBytes;
    countMap.set(String(row._id), row.count);
  }

  const documentsByCategory: DashboardCategoryBreakdown[] = categories
    .map((cat) => ({
      categoryId: String(cat._id),
      name: cat.name,
      color: cat.color,
      count: countMap.get(String(cat._id)) ?? 0,
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const recentDocuments = recentRows.map((row) =>
    toDocumentDto(row as unknown as Parameters<typeof toDocumentDto>[0]),
  );

  return {
    totalDocuments,
    uploadedThisMonth,
    categoryCount: categories.length,
    totalStorageBytes,
    documentsByCategory,
    recentDocuments,
  };
}
