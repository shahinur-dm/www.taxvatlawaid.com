import mongoose, { Document, Schema } from 'mongoose';

export const ARTICLE_CATEGORIES = [
  'Tax Updates',
  'VAT Updates',
  'Customs Regulations',
  'Corporate Law',
  'RJSC Compliance',
  'Legal Guidelines',
  'Business Compliance',
] as const;

export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number] | string;

export interface IArticle extends Document {
  title: string;
  slug: string;
  previousSlugs: string[];
  category: string;
  summary: string;
  content: string;
  statutoryReference: string;
  authorName: string;
  featuredImage: string;
  featuredImageData?: string;
  featuredImageMimeType?: string;
  featuredImageAlt: string;
  status: 'draft' | 'published' | 'scheduled';
  isPublished: boolean;
  publishedAt?: Date;
  scheduledFor?: Date;
  seoTitle: string;
  seoDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
  seoScore: number;
  readingTimeMinutes: number;
  createdAt: Date;
  updatedAt: Date;
}

const articleSchema = new Schema<IArticle>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    previousSlugs: {
      type: [String],
      default: [],
      index: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
      maxlength: 600,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60000,
    },
    statutoryReference: {
      type: String,
      trim: true,
      default: '',
      maxlength: 400,
    },
    authorName: {
      type: String,
      trim: true,
      default: 'Hossain Ahmed (Khan)',
      maxlength: 120,
    },
    featuredImage: {
      type: String,
      trim: true,
      default: '/images/about-chamber.jpg',
    },
    featuredImageData: {
      type: String,
      default: '',
    },
    featuredImageMimeType: {
      type: String,
      default: 'image/jpeg',
    },
    featuredImageAlt: {
      type: String,
      trim: true,
      default: '',
      maxlength: 240,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'scheduled'],
      default: 'draft',
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
    publishedAt: {
      type: Date,
    },
    scheduledFor: {
      type: Date,
      index: true,
    },
    seoTitle: {
      type: String,
      trim: true,
      default: '',
      maxlength: 160,
    },
    seoDescription: {
      type: String,
      trim: true,
      default: '',
      maxlength: 320,
    },
    primaryKeyword: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    secondaryKeywords: {
      type: [String],
      default: [],
    },
    canonicalUrl: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    ogTitle: {
      type: String,
      trim: true,
      default: '',
      maxlength: 160,
    },
    ogDescription: {
      type: String,
      trim: true,
      default: '',
      maxlength: 320,
    },
    ogImage: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    robotsIndex: {
      type: Boolean,
      default: true,
    },
    robotsFollow: {
      type: Boolean,
      default: true,
    },
    seoScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    readingTimeMinutes: {
      type: Number,
      default: 3,
      min: 1,
      max: 120,
    },
  },
  {
    timestamps: true,
  }
);

articleSchema.index({ isPublished: 1, publishedAt: -1 });

export const Article =
  mongoose.models.Article || mongoose.model<IArticle>('Article', articleSchema);
