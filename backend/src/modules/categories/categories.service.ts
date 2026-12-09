import mongoose from 'mongoose';
import { CATEGORY_PALETTE } from '../../config/constants.js';
import { CategoryModel } from '../../models/category.model.js';
import { DocumentModel } from '../../models/document.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { recordActivity } from '../activity/activity.service.js';
import type { CreateCategoryInput, UpdateCategoryInput } from './categories.schema.js';

export interface CategoryDto {
  id: string;
  name: string;
  description: string;
  color: string;
  isSystem: boolean;
  documentCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export async function listCategories(): Promise<CategoryDto[]> {
  const [categories, counts] = await Promise.all([
    CategoryModel.find().sort({ name: 1 }).lean(),
    DocumentModel.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map<string, number>();
  for (const row of counts) {
    countMap.set(String(row._id), row.count);
  }

  return categories.map((cat) => ({
    id: String(cat._id),
    name: cat.name,
    description: cat.description ?? '',
    color: cat.color,
    isSystem: cat.isSystem,
    documentCount: countMap.get(String(cat._id)) ?? 0,
    createdAt: cat.createdAt,
    updatedAt: cat.updatedAt,
  }));
}

export async function createCategory(
  input: CreateCategoryInput,
  userId: string,
): Promise<CategoryDto> {
  const nameLower = input.name.trim().toLowerCase();
  const existing = await CategoryModel.findOne({ nameLower }).lean();
  if (existing) {
    throw new ApiError(409, 'CATEGORY_EXISTS', 'A category with this name already exists.');
  }

  const totalCount = await CategoryModel.countDocuments();
  const fallbackColor = CATEGORY_PALETTE[totalCount % CATEGORY_PALETTE.length] ?? '#5B5BD6';

  const created = await CategoryModel.create({
    name: input.name.trim(),
    nameLower,
    description: input.description ?? '',
    color: input.color ?? fallbackColor,
    isSystem: false,
    createdBy: userId,
  });

  await recordActivity({
    action: 'category.create',
    actorId: userId,
    targetType: 'category',
    targetId: String(created._id),
    targetName: created.name,
  });

  return {
    id: String(created._id),
    name: created.name,
    description: created.description ?? '',
    color: created.color,
    isSystem: created.isSystem,
    documentCount: 0,
    createdAt: created.createdAt,
    updatedAt: created.updatedAt,
  };
}

export async function updateCategory(
  id: string,
  input: UpdateCategoryInput,
  actorId?: string,
): Promise<CategoryDto> {
  const category = await CategoryModel.findById(id);
  if (!category) {
    throw new ApiError(404, 'CATEGORY_NOT_FOUND', 'Category not found.');
  }

  const nextName = input.name.trim();
  const nextNameLower = nextName.toLowerCase();

  if (category.isSystem && nextNameLower !== category.nameLower) {
    throw new ApiError(403, 'CATEGORY_PROTECTED', 'The system category cannot be renamed.');
  }

  if (nextNameLower !== category.nameLower) {
    const duplicate = await CategoryModel.findOne({
      nameLower: nextNameLower,
      _id: { $ne: category._id },
    }).lean();
    if (duplicate) {
      throw new ApiError(409, 'CATEGORY_EXISTS', 'A category with this name already exists.');
    }
    category.name = nextName;
    category.nameLower = nextNameLower;
  } else {
    category.name = nextName;
  }

  if (input.description !== undefined) {
    category.description = input.description;
  }
  if (input.color !== undefined) {
    category.color = input.color;
  }

  await category.save();

  if (actorId) {
    await recordActivity({
      action: 'category.update',
      actorId,
      targetType: 'category',
      targetId: String(category._id),
      targetName: category.name,
    });
  }

  const documentCount = await DocumentModel.countDocuments({ category: category._id });

  return {
    id: String(category._id),
    name: category.name,
    description: category.description ?? '',
    color: category.color,
    isSystem: category.isSystem,
    documentCount,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };
}

export async function deleteCategory(id: string, actorId?: string): Promise<void> {
  const category = await CategoryModel.findById(id).lean();
  if (!category) {
    throw new ApiError(404, 'CATEGORY_NOT_FOUND', 'Category not found.');
  }

  if (category.isSystem) {
    throw new ApiError(403, 'CATEGORY_PROTECTED', "System category 'Other' cannot be deleted.");
  }

  const usageCount = await DocumentModel.countDocuments({ category: id });
  if (usageCount > 0) {
    throw new ApiError(
      409,
      'CATEGORY_IN_USE',
      `Cannot delete "${category.name}" because ${usageCount} document(s) still belong to it.`,
      [{ field: 'documentCount', message: String(usageCount) }],
    );
  }

  await CategoryModel.deleteOne({ _id: id });

  if (actorId) {
    await recordActivity({
      action: 'category.delete',
      actorId,
      targetType: 'category',
      targetId: id,
      targetName: category.name,
    });
  }
}
