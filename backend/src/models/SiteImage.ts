import mongoose, { Document, Schema } from 'mongoose';

export interface ISiteImage extends Document {
  sectionKey: string;
  sectionTitle: string;
  page?: string;
  category: 'main_website' | 'landing_page' | 'branding';
  description: string;
  recommendedDimensions: string;
  defaultUrl: string;
  currentUrl: string;
  imageData?: string;
  mimeType?: string;
  updatedAt: Date;
  createdAt: Date;
}

const siteImageSchema = new Schema<ISiteImage>(
  {
    sectionKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    sectionTitle: {
      type: String,
      required: true,
      trim: true,
    },
    page: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      enum: ['main_website', 'landing_page', 'branding'],
      default: 'main_website',
    },
    description: {
      type: String,
      default: '',
    },
    recommendedDimensions: {
      type: String,
      default: '1920x1080 px (Max 5MB)',
    },
    defaultUrl: {
      type: String,
      required: true,
    },
    currentUrl: {
      type: String,
      required: true,
    },
    imageData: {
      type: String,
      default: '',
    },
    mimeType: {
      type: String,
      default: 'image/jpeg',
    },
  },
  {
    timestamps: true,
  }
);

export const SiteImage =
  mongoose.models.SiteImage || mongoose.model<ISiteImage>('SiteImage', siteImageSchema);
