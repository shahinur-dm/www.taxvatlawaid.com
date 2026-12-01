import mongoose, { Document, Schema } from 'mongoose';

export type ObjectPositionOption =
  | 'center center'
  | 'top center'
  | 'bottom center'
  | 'left center'
  | 'right center';

export interface IHeroBannerImage extends Document {
  title: string;
  altText: string;
  fileName: string;
  fileSizeBytes: number;
  imageUrl: string;
  imageData?: string;
  imageMimeType: string;
  objectPosition: ObjectPositionOption;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const heroBannerImageSchema = new Schema<IHeroBannerImage>(
  {
    title: {
      type: String,
      default: '',
      trim: true,
      maxlength: 160,
    },
    altText: {
      type: String,
      default: '',
      trim: true,
      maxlength: 240,
    },
    fileName: {
      type: String,
      default: '',
      trim: true,
      maxlength: 200,
    },
    fileSizeBytes: {
      type: Number,
      default: 0,
      min: 0,
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true,
    },
    imageData: {
      type: String,
      default: '',
    },
    imageMimeType: {
      type: String,
      default: 'image/jpeg',
    },
    objectPosition: {
      type: String,
      enum: ['center center', 'top center', 'bottom center', 'left center', 'right center'],
      default: 'center center',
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
  {
    timestamps: true,
  }
);

export const HeroBannerImage =
  mongoose.models.HeroBannerImage ||
  mongoose.model<IHeroBannerImage>('HeroBannerImage', heroBannerImageSchema);
