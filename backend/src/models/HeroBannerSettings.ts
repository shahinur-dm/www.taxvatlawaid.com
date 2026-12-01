import mongoose, { Document, Schema } from 'mongoose';

export type HeroTransitionEffect = 'fade' | 'slide';
export type HeroTransitionInterval = 3 | 5 | 7 | 10;

export interface IHeroBannerSettings extends Document {
  key: string;
  initialized: boolean;
  sliderEnabled: boolean;
  autoplayEnabled: boolean;
  transitionInterval: HeroTransitionInterval;
  transitionEffect: HeroTransitionEffect;
  zoomEnabled: boolean;
  overlayOpacity: number;
  showArrows: boolean;
  showDots: boolean;
  pauseOnHover: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const DEFAULT_HERO_BANNER_SETTINGS = {
  sliderEnabled: true,
  autoplayEnabled: true,
  transitionInterval: 5 as HeroTransitionInterval,
  transitionEffect: 'fade' as HeroTransitionEffect,
  zoomEnabled: true,
  overlayOpacity: 35,
  showArrows: true,
  showDots: true,
  pauseOnHover: true,
};

const heroBannerSettingsSchema = new Schema<IHeroBannerSettings>(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
    },
    initialized: {
      type: Boolean,
      default: true,
    },
    sliderEnabled: {
      type: Boolean,
      default: true,
    },
    autoplayEnabled: {
      type: Boolean,
      default: true,
    },
    transitionInterval: {
      type: Number,
      enum: [3, 5, 7, 10],
      default: 5,
    },
    transitionEffect: {
      type: String,
      enum: ['fade', 'slide'],
      default: 'fade',
    },
    zoomEnabled: {
      type: Boolean,
      default: true,
    },
    overlayOpacity: {
      type: Number,
      default: 35,
      min: 0,
      max: 80,
    },
    showArrows: {
      type: Boolean,
      default: true,
    },
    showDots: {
      type: Boolean,
      default: true,
    },
    pauseOnHover: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const HeroBannerSettings =
  mongoose.models.HeroBannerSettings ||
  mongoose.model<IHeroBannerSettings>('HeroBannerSettings', heroBannerSettingsSchema);
