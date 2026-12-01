import mongoose, { Document, Schema } from 'mongoose';

export interface IBookNowGalleryItem {
  id: string;
  title: string;
  caption?: string;
  altText?: string;
  imageUrl: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface IBookNowSection {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  content?: string;
  imageUrl?: string;
  imageAlt?: string;
  ctaLabel?: string;
  ctaLink?: string;
  layout: 'text-left' | 'text-right' | 'full-width';
  isVisible: boolean;
  sortOrder: number;
}

export interface IBookNowSnapshot {
  badgeText: string;
  heading: string;
  subheading: string;
  description: string;
  heroImageUrl: string;
  heroImageAlt: string;
  primaryCtaLabel: string;
  primaryCtaLink: string;
  secondaryCtaLabel: string;
  secondaryCtaLink: string;
  galleryEnabled: boolean;
  galleryHeading: string;
  gallerySubheading: string;
  galleryImages: IBookNowGalleryItem[];
  sections: IBookNowSection[];
  bottomCtaHeading: string;
  bottomCtaDescription: string;
  bottomCtaLabel: string;
  bottomCtaLink: string;
  seoTitle: string;
  seoDescription: string;
}

export interface IBookNowLandingPage extends Document {
  key: string;
  status: 'draft' | 'published';
  hasUnpublishedChanges: boolean;
  publishedAt?: Date;
  draft: IBookNowSnapshot;
  published: IBookNowSnapshot;
  createdAt: Date;
  updatedAt: Date;
}

const bookNowGalleryItemSchema = new Schema<IBookNowGalleryItem>(
  {
    id: { type: String, required: true, trim: true },
    title: { type: String, default: '', trim: true, maxlength: 160 },
    caption: { type: String, default: '', trim: true, maxlength: 400 },
    altText: { type: String, default: '', trim: true, maxlength: 240 },
    imageUrl: { type: String, required: true, trim: true, maxlength: 1000 },
    sortOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { _id: false }
);

const bookNowSectionSchema = new Schema<IBookNowSection>(
  {
    id: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    subtitle: { type: String, default: '', trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    content: { type: String, default: '', trim: true, maxlength: 6000 },
    imageUrl: { type: String, default: '', trim: true, maxlength: 1000 },
    imageAlt: { type: String, default: '', trim: true, maxlength: 240 },
    ctaLabel: { type: String, default: '', trim: true, maxlength: 120 },
    ctaLink: { type: String, default: '', trim: true, maxlength: 500 },
    layout: {
      type: String,
      enum: ['text-left', 'text-right', 'full-width'],
      default: 'text-left',
    },
    isVisible: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: false }
);

const bookNowSnapshotSchema = new Schema<IBookNowSnapshot>(
  {
    badgeText: { type: String, default: 'PRIORITY CHAMBER CONSULTATION', trim: true, maxlength: 160 },
    heading: {
      type: String,
      required: true,
      trim: true,
      maxlength: 240,
    },
    subheading: { type: String, default: '', trim: true, maxlength: 320 },
    description: { type: String, default: '', trim: true, maxlength: 3000 },
    heroImageUrl: { type: String, default: '/images/hero-chamber.jpg', trim: true, maxlength: 1000 },
    heroImageAlt: {
      type: String,
      default: 'TaxVat LawAid Chamber Consultation Suite',
      trim: true,
      maxlength: 240,
    },
    primaryCtaLabel: { type: String, default: 'Book an Appointment', trim: true, maxlength: 120 },
    primaryCtaLink: { type: String, default: '/booking', trim: true, maxlength: 500 },
    secondaryCtaLabel: { type: String, default: 'Call Chamber Desk', trim: true, maxlength: 120 },
    secondaryCtaLink: { type: String, default: 'tel:01614446444', trim: true, maxlength: 500 },
    galleryEnabled: { type: Boolean, default: true },
    galleryHeading: {
      type: String,
      default: 'Chamber Facilities & Legal Briefings Gallery',
      trim: true,
      maxlength: 200,
    },
    gallerySubheading: {
      type: String,
      default:
        'Explore our consultation chambers in Ramna, Dhaka and visual highlights of our practice.',
      trim: true,
      maxlength: 400,
    },
    galleryImages: { type: [bookNowGalleryItemSchema], default: [] },
    sections: { type: [bookNowSectionSchema], default: [] },
    bottomCtaHeading: {
      type: String,
      default: 'Ready to Discuss Your Tax, VAT or Corporate Mandate?',
      trim: true,
      maxlength: 240,
    },
    bottomCtaDescription: {
      type: String,
      default:
        'Connect directly with Advocate Hossain Ahmed (Khan) for structured statutory assessment, RJSC filings, or High Court representation.',
      trim: true,
      maxlength: 1000,
    },
    bottomCtaLabel: {
      type: String,
      default: 'Schedule Your Consultation Slot',
      trim: true,
      maxlength: 120,
    },
    bottomCtaLink: { type: String, default: '/booking', trim: true, maxlength: 500 },
    seoTitle: {
      type: String,
      default: 'Book Now — Priority Legal, Tax & VAT Consultation | TaxVat LawAid',
      trim: true,
      maxlength: 160,
    },
    seoDescription: {
      type: String,
      default:
        'Book priority legal, income tax, VAT, customs, and RJSC corporate compliance consultations with TaxVat LawAid in Dhaka.',
      trim: true,
      maxlength: 320,
    },
  },
  { _id: false }
);

const bookNowLandingPageSchema = new Schema<IBookNowLandingPage>(
  {
    key: { type: String, default: 'default', unique: true },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    hasUnpublishedChanges: { type: Boolean, default: false },
    publishedAt: { type: Date },
    draft: { type: bookNowSnapshotSchema, required: true },
    published: { type: bookNowSnapshotSchema, required: true },
  },
  { timestamps: true }
);

export const BookNowLandingPage =
  mongoose.models.BookNowLandingPage ||
  mongoose.model<IBookNowLandingPage>('BookNowLandingPage', bookNowLandingPageSchema);

export interface IBookNowMedia extends Document {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  data: string;
  createdAt: Date;
  updatedAt: Date;
}

const bookNowMediaSchema = new Schema<IBookNowMedia>(
  {
    fileName: { type: String, default: 'landing-image.jpg', trim: true, maxlength: 260 },
    mimeType: { type: String, required: true, trim: true },
    sizeBytes: { type: Number, required: true },
    data: { type: String, required: true },
  },
  { timestamps: true }
);

export const BookNowMedia =
  mongoose.models.BookNowMedia ||
  mongoose.model<IBookNowMedia>('BookNowMedia', bookNowMediaSchema);
