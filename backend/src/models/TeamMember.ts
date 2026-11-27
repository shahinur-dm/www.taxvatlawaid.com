import mongoose, { Document, Schema } from 'mongoose';

export interface ITeamMember extends Document {
  fullName: string;
  slug: string;
  designation: string;
  profilePhoto: string;
  photoData?: string;
  photoMimeType?: string;
  professionalQualifications: string;
  academicQualifications: string;
  shortDescription: string;
  biography: string;
  practiceAreas: string[];
  experience: string;
  memberships: string[];
  achievements: string[];
  email?: string;
  phone?: string;
  consultationCtaText?: string;
  consultationCtaLink?: string;
  displayOrder: number;
  isFeatured: boolean;
  isPublished: boolean;
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    facebook?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const teamMemberSchema = new Schema<ITeamMember>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    designation: {
      type: String,
      required: true,
      trim: true,
    },
    profilePhoto: {
      type: String,
      required: true,
      trim: true,
      default: '/images/counsel-desk.jpg',
    },
    photoData: {
      type: String,
      default: '',
    },
    photoMimeType: {
      type: String,
      default: 'image/jpeg',
    },
    professionalQualifications: {
      type: String,
      default: '',
      trim: true,
    },
    academicQualifications: {
      type: String,
      default: '',
      trim: true,
    },
    shortDescription: {
      type: String,
      default: '',
      trim: true,
    },
    biography: {
      type: String,
      default: '',
      trim: true,
    },
    practiceAreas: {
      type: [String],
      default: [],
    },
    experience: {
      type: String,
      default: '',
      trim: true,
    },
    memberships: {
      type: [String],
      default: [],
    },
    achievements: {
      type: [String],
      default: [],
    },
    email: {
      type: String,
      default: '',
      trim: true,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    consultationCtaText: {
      type: String,
      default: 'Book a Consultation',
      trim: true,
    },
    consultationCtaLink: {
      type: String,
      default: '/booking',
      trim: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
    socialLinks: {
      linkedin: { type: String, default: '' },
      twitter: { type: String, default: '' },
      facebook: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
  }
);

export const TeamMember =
  mongoose.models.TeamMember ||
  mongoose.model<ITeamMember>('TeamMember', teamMemberSchema);
