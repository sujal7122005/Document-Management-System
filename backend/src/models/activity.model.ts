import mongoose, { type HydratedDocument, type InferSchemaType, Schema } from 'mongoose';

export const ACTIVITY_ACTIONS = [
  'document.upload',
  'document.update',
  'document.download',
  'document.delete',
  'document.bulk_move',
  'document.bulk_delete',
  'category.create',
  'category.update',
  'category.delete',
] as const;

export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number];

const activitySchema = new Schema(
  {
    action: {
      type: String,
      enum: ACTIVITY_ACTIONS,
      required: true,
      index: true,
    },
    actor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: ['document', 'category'],
      required: true,
    },
    targetId: {
      type: String,
      default: '',
    },
    targetName: {
      type: String,
      required: true,
      trim: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: undefined,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        ret['id'] = String(ret['_id']);
        delete ret['_id'];
        return ret;
      },
    },
  },
);

activitySchema.index({ createdAt: -1 });

export type ActivitySchemaType = InferSchemaType<typeof activitySchema>;
export type ActivityRecord = HydratedDocument<ActivitySchemaType>;

export const ActivityModel = mongoose.model('Activity', activitySchema);

