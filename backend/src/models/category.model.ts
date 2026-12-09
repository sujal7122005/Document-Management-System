import mongoose, { type HydratedDocument, type InferSchemaType, Schema } from 'mongoose';

const categorySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 40,
    },
    nameLower: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    color: {
      type: String,
      required: true,
      match: /^#[0-9a-fA-F]{6}$/,
      default: '#5B5BD6',
    },
    isSystem: {
      type: Boolean,
      default: false,
      required: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        ret['id'] = String(ret['_id']);
        delete ret['_id'];
        delete ret['nameLower'];
        return ret;
      },
    },
  },
);

categorySchema.pre('validate', function syncNameLower(next) {
  if (typeof this.name === 'string') {
    this.nameLower = this.name.trim().toLowerCase();
  }
  next();
});

export type CategorySchemaType = InferSchemaType<typeof categorySchema>;
export type CategoryDocument = HydratedDocument<CategorySchemaType>;

export const CategoryModel = mongoose.model('Category', categorySchema);
