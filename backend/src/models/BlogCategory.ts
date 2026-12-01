import mongoose, { Document, Schema } from 'mongoose';

export interface IBlogCategory extends Document {
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const blogCategorySchema = new Schema<IBlogCategory>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      maxlength: 80,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 300,
    },
    sortOrder: {
      type: Number,
      default: 0,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

export const BlogCategory =
  mongoose.models.BlogCategory ||
  mongoose.model<IBlogCategory>('BlogCategory', blogCategorySchema);

export interface IBlogMeta extends Document {
  key: string;
  initialized: boolean;
}

const blogMetaSchema = new Schema<IBlogMeta>(
  {
    key: { type: String, default: 'default', unique: true },
    initialized: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const BlogMeta =
  mongoose.models.BlogMeta ||
  mongoose.model<IBlogMeta>('BlogMeta', blogMetaSchema);
