import mongoose, { Document, Schema } from 'mongoose';

export interface INavigationChildItem {
  label: string;
  url: string;
  linkType: 'internal' | 'external';
  openInNewTab: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface INavigationItem extends Document {
  label: string;
  url: string;
  linkType: 'internal' | 'external' | 'dropdown';
  openInNewTab: boolean;
  isActive: boolean;
  showInDesktop: boolean;
  showInMobile: boolean;
  isDropdown: boolean;
  useServicesDropdown: boolean;
  children: INavigationChildItem[];
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const navigationChildSchema = new Schema<INavigationChildItem>(
  {
    label: { type: String, required: true, trim: true, maxlength: 80 },
    url: { type: String, required: true, trim: true, maxlength: 500 },
    linkType: { type: String, enum: ['internal', 'external'], default: 'internal' },
    openInNewTab: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: true }
);

const navigationItemSchema = new Schema<INavigationItem>(
  {
    label: { type: String, required: true, trim: true, maxlength: 80 },
    url: { type: String, required: true, trim: true, maxlength: 500 },
    linkType: {
      type: String,
      enum: ['internal', 'external', 'dropdown'],
      default: 'internal',
    },
    openInNewTab: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
    showInDesktop: { type: Boolean, default: true },
    showInMobile: { type: Boolean, default: true },
    isDropdown: { type: Boolean, default: false },
    useServicesDropdown: { type: Boolean, default: false },
    children: { type: [navigationChildSchema], default: [] },
    sortOrder: { type: Number, default: 0, index: true },
  },
  {
    timestamps: true,
  }
);

export const NavigationItem =
  mongoose.models.NavigationItem ||
  mongoose.model<INavigationItem>('NavigationItem', navigationItemSchema);

export interface INavigationMeta extends Document {
  key: string;
  initialized: boolean;
  dedupedRace?: boolean;
}

const navigationMetaSchema = new Schema<INavigationMeta>(
  {
    key: { type: String, default: 'default', unique: true },
    initialized: { type: Boolean, default: true },
    dedupedRace: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const NavigationMeta =
  mongoose.models.NavigationMeta ||
  mongoose.model<INavigationMeta>('NavigationMeta', navigationMetaSchema);
