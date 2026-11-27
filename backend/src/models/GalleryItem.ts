import mongoose, { Document, Schema } from 'mongoose';

export interface IGalleryItem extends Document {
  title: string;
  type: 'photo' | 'video';
  mediaUrl: string;
  thumbnailUrl?: string;
  youtubeUrl?: string;
  mediaData?: string;
  mediaMimeType?: string;
  caption?: string;
  category: string;
  displayOrder: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const galleryItemSchema = new Schema<IGalleryItem>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['photo', 'video'],
      default: 'photo',
      index: true,
    },
    mediaUrl: {
      type: String,
      default: '',
      trim: true,
    },
    thumbnailUrl: {
      type: String,
      default: '',
      trim: true,
    },
    youtubeUrl: {
      type: String,
      default: '',
      trim: true,
    },
    mediaData: {
      type: String,
      default: '',
    },
    mediaMimeType: {
      type: String,
      default: 'image/jpeg',
    },
    caption: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      default: 'Chamber & Practice',
      trim: true,
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const GalleryItem =
  mongoose.models.GalleryItem ||
  mongoose.model<IGalleryItem>('GalleryItem', galleryItemSchema);
