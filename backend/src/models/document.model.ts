import mongoose, { type HydratedDocument, type InferSchemaType, Schema } from 'mongoose';

const storageSubSchema = new Schema(
  {
    provider: {
      type: String,
      enum: ['cloudinary'],
      default: 'cloudinary',
      required: true,
    },
    publicId: {
      type: String,
      required: true,
    },
    resourceType: {
      type: String,
      enum: ['raw', 'image'],
      required: true,
    },
    deliveryType: {
      type: String,
      enum: ['authenticated'],
      default: 'authenticated',
      required: true,
    },
    format: {
      type: String,
      default: '',
    },
    version: {
      type: Number,
      required: true,
    },
  },
  { _id: false },
);

const documentSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 150,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    originalFileName: {
      type: String,
      required: true,
      trim: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    extension: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    sizeBytes: {
      type: Number,
      required: true,
      min: 1,
    },
    contentHash: {
      type: String,
      required: true,
      unique: true,
    },
    storage: {
      type: storageSubSchema,
      required: true,
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        ret['id'] = String(ret['_id']);
        delete ret['_id'];
        delete ret['contentHash'];
        delete ret['storage'];
        return ret;
      },
    },
  },
);

documentSchema.index({ createdAt: -1 });
documentSchema.index({ category: 1, createdAt: -1 });

export type DocumentStorageInfo = InferSchemaType<typeof storageSubSchema>;
export type DocumentSchemaType = InferSchemaType<typeof documentSchema>;
export type DocumentRecord = HydratedDocument<DocumentSchemaType>;

export const DocumentModel = mongoose.model('Document', documentSchema);
