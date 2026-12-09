import type { FilterQuery } from 'mongoose';
import { logger } from '../../config/logger.js';
import {
  type ActivityAction,
  ActivityModel,
  type ActivitySchemaType,
} from '../../models/activity.model.js';
import type { PaginationMeta } from '../../utils/response.js';
import type { ListActivityQuery } from './activity.schema.js';

export interface RecordActivityInput {
  action: ActivityAction;
  actorId: string;
  targetType: 'document' | 'category';
  targetId?: string;
  targetName: string;
  metadata?: Record<string, unknown>;
}

export interface ActivityDto {
  id: string;
  action: ActivityAction;
  actor: {
    id: string;
    name: string;
    email: string;
  };
  targetType: 'document' | 'category';
  targetId: string;
  targetName: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

interface PopulatedActivityLean {
  _id: unknown;
  action: ActivityAction;
  actor: { _id: unknown; name: string; email: string } | null;
  targetType: 'document' | 'category';
  targetId?: string;
  targetName: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export async function recordActivity(input: RecordActivityInput): Promise<void> {
  try {
    await ActivityModel.create({
      action: input.action,
      actor: input.actorId,
      targetType: input.targetType,
      targetId: input.targetId ?? '',
      targetName: input.targetName,
      metadata: input.metadata,
    });
  } catch (err) {
    logger.warn({ err, action: input.action }, 'Failed to persist activity log');
  }
}

export async function listActivity(
  query: ListActivityQuery,
): Promise<{ items: ActivityDto[]; meta: PaginationMeta }> {
  const filter: FilterQuery<ActivitySchemaType> = {};
  if (query.action) {
    filter.action = query.action;
  }

  const skip = (query.page - 1) * query.limit;
  const [rows, total] = await Promise.all([
    ActivityModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .populate('actor', 'name email')
      .lean(),
    ActivityModel.countDocuments(filter),
  ]);

  const items: ActivityDto[] = rows.map((row) => {
    const item = row as unknown as PopulatedActivityLean;
    return {
      id: String(item._id),
      action: item.action,
      actor: item.actor
        ? {
            id: String(item.actor._id),
            name: item.actor.name,
            email: item.actor.email,
          }
        : { id: '', name: 'Deleted User', email: '' },
      targetType: item.targetType,
      targetId: item.targetId ?? '',
      targetName: item.targetName,
      metadata: item.metadata,
      createdAt: item.createdAt,
    };
  });

  return {
    items,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / query.limit),
    },
  };
}

