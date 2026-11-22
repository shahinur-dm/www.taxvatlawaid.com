import mongoose, { Document, Schema } from 'mongoose';

export const LEAD_STATUSES = [
  'New',
  'Pending',
  'Contacted',
  'In Progress',
  'Completed',
  'Cancelled',
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export interface ILead extends Document {
  leadReference: string;
  fullName: string;
  phone: string;
  whatsappNumber?: string;
  email?: string;
  clientType?: string;
  serviceCategory: string;
  consultationType?: string;
  preferredDate?: string;
  preferredTime?: string;
  description?: string;
  privacyConsent?: boolean;
  leadSource: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  fbclid?: string;
  gclid?: string;
  status: LeadStatus;
  adminNotes: string;
  rawPayload?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const leadSchema = new Schema<ILead>(
  {
    leadReference: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [120, 'Full name cannot exceed 120 characters'],
      index: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: [30, 'Phone number is too long'],
      index: true,
    },
    whatsappNumber: {
      type: String,
      trim: true,
      maxlength: [30, 'WhatsApp number is too long'],
      default: '',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [150, 'Email cannot exceed 150 characters'],
      default: '',
      index: true,
    },
    clientType: {
      type: String,
      trim: true,
      default: 'Individual',
    },
    serviceCategory: {
      type: String,
      required: [true, 'Service category is required'],
      trim: true,
      index: true,
    },
    consultationType: {
      type: String,
      trim: true,
      default: 'Chamber Visit',
    },
    preferredDate: {
      type: String,
      trim: true,
      default: '',
      index: true,
    },
    preferredTime: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [4000, 'Description cannot exceed 4000 characters'],
      default: '',
    },
    privacyConsent: {
      type: Boolean,
      default: true,
    },
    leadSource: {
      type: String,
      trim: true,
      default: 'Landing Page',
      index: true,
    },
    utmSource: { type: String, trim: true, default: '' },
    utmMedium: { type: String, trim: true, default: '' },
    utmCampaign: { type: String, trim: true, default: '' },
    utmTerm: { type: String, trim: true, default: '' },
    utmContent: { type: String, trim: true, default: '' },
    fbclid: { type: String, trim: true, default: '' },
    gclid: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: LEAD_STATUSES,
      default: 'New',
      index: true,
    },
    adminNotes: {
      type: String,
      default: '',
      maxlength: [5000, 'Admin notes cannot exceed 5000 characters'],
    },
    rawPayload: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

leadSchema.index({ createdAt: -1 });

export const Lead = mongoose.models.Lead || mongoose.model<ILead>('Lead', leadSchema);
