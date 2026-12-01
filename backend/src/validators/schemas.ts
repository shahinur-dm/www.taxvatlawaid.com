import { z } from 'zod';
import {
  APPOINTMENT_STATUSES,
  CONSULTATION_MODES,
  SERVICE_CATEGORIES,
} from '../models/Appointment';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password is required'),
});

export const availableSlotsQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
});

export const createAppointmentSchema = z.object({
  customerName: z
    .string()
    .min(2, 'Full name must be at least 2 characters')
    .max(120, 'Full name cannot exceed 120 characters'),
  phone: z
    .string()
    .regex(/^[+\d][\d\s-]{5,24}$/, 'Please enter a valid phone number'),
  email: z
    .union([z.string().email('Please enter a valid email address'), z.literal('')])
    .optional()
    .default(''),
  serviceCategory: z.enum(SERVICE_CATEGORIES, {
    errorMap: () => ({ message: 'Please select a valid service category' }),
  }),
  consultationMode: z.enum(CONSULTATION_MODES).optional().default('Chamber Visit'),
  problemDescription: z
    .string()
    .max(2000, 'Problem description cannot exceed 2000 characters')
    .optional()
    .default(''),
  appointmentDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Appointment date must be in YYYY-MM-DD format'),
  appointmentTime: z
    .string()
    .min(4, 'Please select an available time slot')
    .max(20, 'Invalid time slot'),
});

export const updateAppointmentStatusSchema = z.object({
  status: z.enum(APPOINTMENT_STATUSES, {
    errorMap: () => ({ message: 'Invalid appointment status' }),
  }),
});

export const updateAppointmentNotesSchema = z.object({
  adminNotes: z
    .string()
    .max(3000, 'Admin notes cannot exceed 3000 characters'),
});

export const serviceSchema = z.object({
  title: z.string().min(2, 'Title is required').max(140),
  slug: z
    .string()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
    .optional(),
  categoryTag: z.string().min(2, 'Category tag is required').max(60),
  divisionBadge: z.string().max(60).optional().default(''),
  shortDescription: z.string().min(10, 'Short description is required').max(500),
  detailedServices: z.array(z.string().min(1)).default([]),
  documentChecklist: z.array(z.string().min(1)).default([]),
  legalFramework: z.string().max(1000).optional().default(''),
  iconName: z.string().max(40).optional().default('Scale'),
  accentColor: z.enum(['red', 'green', 'navy']).optional().default('navy'),
  displayOrder: z.number().int().min(0).max(999).optional().default(0),
  isFeatured: z.boolean().optional().default(true),
  isActive: z.boolean().optional().default(true),
});

export const updateServiceSchema = serviceSchema.partial();

export const updateSettingsSchema = z.object({
  announcementEnabled: z.boolean().optional(),
  announcementText: z.string().min(1).max(400).optional(),
  bookingSlotDurationMinutes: z.number().int().min(15).max(120).optional(),
  bookingStartTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, 'Start time must be HH:mm')
    .optional(),
  bookingEndTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, 'End time must be HH:mm')
    .optional(),
  availableDays: z
    .array(z.number().int().min(0).max(6))
    .min(1, 'Select at least one available day')
    .optional(),
  timezone: z.string().min(3).max(60).optional(),
  maxAdvanceBookingDays: z.number().int().min(1).max(365).optional(),
  officeHoursText: z.string().min(3).max(200).optional(),
  siteTitle: z.string().min(3).max(200).optional(),
  seoDescription: z.string().min(10).max(400).optional(),
  whatsappDispatchEnabled: z.boolean().optional(),
});

import { ARTICLE_CATEGORIES } from '../models/Article';

export const createInquirySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(120),
  phone: z
    .string()
    .regex(/^[+\d][\d\s-]{5,24}$/, 'Please enter a valid phone number'),
  email: z
    .union([z.string().email('Please enter a valid email address'), z.literal('')])
    .optional()
    .default(''),
  subject: z.string().max(200).optional().default('General Legal Consultation Inquiry'),
  message: z.string().min(10, 'Message must be at least 10 characters').max(3000),
});

export const updateInquiryStatusSchema = z.object({
  status: z.enum(['New', 'Reviewed', 'Responded']),
});

export const articleSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  slug: z
    .string()
    .min(2)
    .max(180)
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
    .optional(),
  category: z.string().min(2, 'Category is required').max(100),
  summary: z.string().min(10, 'Summary is required').max(600),
  content: z.string().min(20, 'Article content is required').max(60000),
  statutoryReference: z.string().max(400).optional().default(''),
  authorName: z.string().max(120).optional().default('Hossain Ahmed (Khan)'),
  featuredImage: z.string().optional(),
  featuredImageAlt: z.string().max(240).optional().default(''),
  status: z.enum(['draft', 'published', 'scheduled']).optional(),
  isPublished: z.boolean().optional().default(false),
  publishedAt: z.string().or(z.date()).optional().nullable(),
  scheduledFor: z.string().or(z.date()).optional().nullable(),
  seoTitle: z.string().max(160).optional().default(''),
  seoDescription: z.string().max(320).optional().default(''),
  primaryKeyword: z.string().max(120).optional().default(''),
  secondaryKeywords: z.array(z.string().max(100)).optional().default([]),
  canonicalUrl: z.string().max(500).optional().default(''),
  ogTitle: z.string().max(160).optional().default(''),
  ogDescription: z.string().max(320).optional().default(''),
  ogImage: z.string().max(500).optional().default(''),
  robotsIndex: z.boolean().optional().default(true),
  robotsFollow: z.boolean().optional().default(true),
  seoScore: z.number().min(0).max(100).optional(),
  readingTimeMinutes: z.number().min(1).max(120).optional(),
});

export const updateArticleSchema = articleSchema.partial();

export const updateContentSchema = z.object({
  brandName: z.string().min(2).max(120).optional(),
  brandTagline: z.string().min(2).max(250).optional(),
  associatedPractice: z.string().max(150).optional(),
  heroBadge: z.string().max(150).optional(),
  heroHeading: z.string().min(5).max(300).optional(),
  heroDescription: z.string().min(10).max(800).optional(),
  heroPrimaryCta: z.string().min(2).max(80).optional(),
  heroSecondaryCta: z.string().min(2).max(80).optional(),
  leadCounselName: z.string().min(2).max(120).optional(),
  leadCounselCredentials: z.string().max(200).optional(),
  leadCounselTitle: z.string().max(150).optional(),
  leadCounselPracticeLine: z.string().max(300).optional(),
  aboutBadge: z.string().max(100).optional(),
  aboutHeading: z.string().min(5).max(250).optional(),
  aboutDescription: z.string().min(10).max(1500).optional(),
  aboutVision: z.string().max(1000).optional(),
  aboutYoutubeVideo: z
    .object({
      enabled: z.boolean().default(true),
      url: z.string().default(''),
      title: z.string().default(''),
      description: z.string().default(''),
    })
    .optional(),
  aboutMission: z.array(z.string()).optional(),
  coreValues: z.array(z.string()).optional(),
  sixStepProcess: z
    .array(
      z.object({
        step: z.string(),
        title: z.string(),
        description: z.string(),
        accent: z.enum(['red', 'green', 'navy']).default('navy'),
      })
    )
    .optional(),
  whyChooseUs: z
    .array(
      z.object({
        title: z.string(),
        description: z.string(),
      })
    )
    .optional(),
  industries: z.array(z.string()).optional(),
  faqs: z
    .array(
      z.object({
        question: z.string().min(3),
        answer: z.string().min(3),
      })
    )
    .optional(),
  contactPhone: z.string().min(6).max(40).optional(),
  contactWhatsapp: z.string().min(6).max(40).optional(),
  contactEmail: z.string().email().optional(),
  officeAddress: z.string().min(5).max(300).optional(),
  websiteUrl: z.string().max(150).optional(),
  footerDescription: z.string().max(600).optional(),
  footerDisclaimer: z.string().max(500).optional(),
  copyrightText: z.string().max(200).optional(),
  socialLinks: z
    .object({
      facebook: z.string().max(300).optional(),
      linkedin: z.string().max(300).optional(),
      youtube: z.string().max(300).optional(),
      whatsapp: z.string().max(300).optional(),
    })
    .optional(),
  images: z.record(z.string()).optional(),
  aboutImageAlt: z.string().max(240).optional(),
  aboutCtaText: z.string().max(120).optional(),
  aboutCtaLink: z.string().max(300).optional(),
  heroImageAlt: z.string().max(240).optional(),
  heroPrimaryCtaLink: z.string().max(300).optional(),
  heroSecondaryCtaLink: z.string().max(300).optional(),
  counselImageAlt: z.string().max(240).optional(),
  practiceAreasBadge: z.string().max(140).optional(),
  practiceAreasHeading: z.string().max(240).optional(),
  practiceAreasDescription: z.string().max(800).optional(),
  ourServicesHeading: z.string().max(240).optional(),
  ourServicesSubheading: z.string().max(800).optional(),
  processBadge: z.string().max(140).optional(),
  processHeading: z.string().max(240).optional(),
  processDescription: z.string().max(800).optional(),
  faqBadge: z.string().max(140).optional(),
  faqHeading: z.string().max(240).optional(),
  faqDescription: z.string().max(800).optional(),
  contactBadge: z.string().max(140).optional(),
  contactHeading: z.string().max(240).optional(),
  contactDescription: z.string().max(800).optional(),
  sectionVisibility: z
    .object({
      hero: z.boolean().optional(),
      trustBar: z.boolean().optional(),
      about: z.boolean().optional(),
      leadCounsel: z.boolean().optional(),
      team: z.boolean().optional(),
      practiceAreas: z.boolean().optional(),
      whyChooseUs: z.boolean().optional(),
      process: z.boolean().optional(),
      booking: z.boolean().optional(),
      blog: z.boolean().optional(),
      faq: z.boolean().optional(),
      gallery: z.boolean().optional(),
      contact: z.boolean().optional(),
    })
    .optional(),
});

export const LEAD_STATUS_VALUES = [
  'New',
  'Pending',
  'Contacted',
  'In Progress',
  'Completed',
  'Cancelled',
] as const;

export const createLeadSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters').max(120).optional(),
  name: z.string().min(2).max(120).optional(),
  phone: z.string().min(6, 'Valid phone number is required').max(30),
  whatsappNumber: z.string().max(30).optional().default(''),
  email: z.string().email().or(z.literal('')).optional().default(''),
  clientType: z.string().max(100).optional().default('Individual'),
  serviceCategory: z.string().min(2, 'Service category is required').max(150).optional(),
  requestedService: z.string().min(2).max(150).optional(),
  consultationType: z.string().max(80).optional().default('Chamber Visit'),
  preferredDate: z.string().max(40).optional().default(''),
  preferredTime: z.string().max(40).optional().default(''),
  description: z.string().max(4000).optional().default(''),
  message: z.string().max(4000).optional().default(''),
  privacyConsent: z.boolean().optional().default(true),
  leadSource: z.string().max(80).optional().default('Landing Page'),
  utmSource: z.string().max(100).optional().default(''),
  utmMedium: z.string().max(100).optional().default(''),
  utmCampaign: z.string().max(100).optional().default(''),
  utmTerm: z.string().max(100).optional().default(''),
  utmContent: z.string().max(100).optional().default(''),
  fbclid: z.string().max(200).optional().default(''),
  gclid: z.string().max(200).optional().default(''),
  website_hp: z.string().max(100).optional().default(''),
});

export const updateLeadStatusSchema = z.object({
  status: z.enum(LEAD_STATUS_VALUES, {
    errorMap: () => ({ message: 'Invalid lead status' }),
  }),
});

export const updateLeadNotesSchema = z.object({
  adminNotes: z.string().max(5000, 'Admin notes cannot exceed 5000 characters'),
});

export const uploadImageSchema = z.object({
  sectionKey: z.string().min(1, 'Section key is required').max(80),
  imageBase64: z.string().min(10, 'Image data is required'),
  fileName: z.string().max(150).optional(),
});

export const updateSiteImageSchema = z.object({
  sectionKey: z.string().min(1, 'Section key is required'),
  currentUrl: z.string().min(1, 'Image URL is required'),
});

export const HERO_OBJECT_POSITIONS = [
  'center center',
  'top center',
  'bottom center',
  'left center',
  'right center',
] as const;

export const createHeroBannerSchema = z.object({
  title: z.string().max(160, 'Title cannot exceed 160 characters').optional().default(''),
  altText: z.string().max(240, 'Alt text cannot exceed 240 characters').optional().default(''),
  fileName: z.string().max(200).optional().default(''),
  imageBase64: z.string().min(10, 'Image data or URL is required'),
  objectPosition: z.enum(HERO_OBJECT_POSITIONS).optional().default('center center'),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).max(9999).optional(),
});

export const updateHeroBannerSchema = z.object({
  title: z.string().max(160, 'Title cannot exceed 160 characters').optional(),
  altText: z.string().max(240, 'Alt text cannot exceed 240 characters').optional(),
  fileName: z.string().max(200).optional(),
  imageBase64: z.string().min(10).optional(),
  objectPosition: z.enum(HERO_OBJECT_POSITIONS).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
});

export const reorderHeroBannersSchema = z.object({
  orderedIds: z
    .array(z.string().regex(/^[a-f\d]{24}$/i, 'Invalid banner ID format'))
    .min(1, 'orderedIds must include at least one banner ID'),
});

export const updateHeroBannerSettingsSchema = z.object({
  sliderEnabled: z.boolean().optional(),
  autoplayEnabled: z.boolean().optional(),
  transitionInterval: z
    .union([z.literal(3), z.literal(5), z.literal(7), z.literal(10)])
    .optional(),
  transitionEffect: z.enum(['fade', 'slide']).optional(),
  zoomEnabled: z.boolean().optional(),
  overlayOpacity: z.number().min(0).max(80).optional(),
  showArrows: z.boolean().optional(),
  showDots: z.boolean().optional(),
  pauseOnHover: z.boolean().optional(),
});

export const navigationChildSchema = z.object({
  label: z.string().min(1, 'Submenu label is required').max(80),
  url: z.string().min(1, 'Submenu URL is required').max(500),
  linkType: z.enum(['internal', 'external']).optional().default('internal'),
  openInNewTab: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).max(999).optional().default(0),
});

export const navigationItemSchema = z.object({
  label: z.string().min(1, 'Menu label is required').max(80),
  url: z.string().min(1, 'URL is required').max(500),
  linkType: z.enum(['internal', 'external', 'dropdown']).optional().default('internal'),
  openInNewTab: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  showInDesktop: z.boolean().optional().default(true),
  showInMobile: z.boolean().optional().default(true),
  isDropdown: z.boolean().optional().default(false),
  useServicesDropdown: z.boolean().optional().default(false),
  children: z.array(navigationChildSchema).optional().default([]),
  sortOrder: z.number().int().min(0).max(999).optional(),
});

export const updateNavigationItemSchema = navigationItemSchema.partial();

export const reorderNavigationSchema = z.object({
  orderedIds: z
    .array(z.string().regex(/^[a-f\d]{24}$/i, 'Invalid navigation item ID'))
    .min(1, 'orderedIds is required'),
});

export const blogCategorySchema = z.object({
  name: z.string().min(2, 'Category name is required').max(80),
  slug: z
    .string()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
    .optional(),
  description: z.string().max(300).optional().default(''),
  sortOrder: z.number().int().min(0).max(999).optional(),
  isActive: z.boolean().optional().default(true),
});

export const updateBlogCategorySchema = blogCategorySchema.partial();

export const bookNowGalleryItemSchema = z.object({
  id: z.string().min(1).max(100),
  title: z.string().max(160).optional().default(''),
  caption: z.string().max(400).optional().default(''),
  altText: z.string().max(240).optional().default(''),
  imageUrl: z.string().min(1).max(1000),
  sortOrder: z.number().int().min(0).max(999).optional().default(0),
  isVisible: z.boolean().optional().default(true),
});

export const bookNowSectionSchema = z.object({
  id: z.string().min(1).max(100),
  title: z.string().min(1, 'Section title is required').max(200),
  subtitle: z.string().max(200).optional().default(''),
  description: z.string().min(1, 'Section description is required').max(4000),
  content: z.string().max(6000).optional().default(''),
  imageUrl: z.string().max(1000).optional().default(''),
  imageAlt: z.string().max(240).optional().default(''),
  ctaLabel: z.string().max(120).optional().default(''),
  ctaLink: z.string().max(500).optional().default(''),
  layout: z.enum(['text-left', 'text-right', 'full-width']).optional().default('text-left'),
  isVisible: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).max(999).optional().default(0),
});

export const bookNowSnapshotSchema = z.object({
  badgeText: z.string().max(160).optional().default(''),
  heading: z.string().min(3, 'Heading is required').max(240),
  subheading: z.string().max(320).optional().default(''),
  description: z.string().max(3000).optional().default(''),
  heroImageUrl: z.string().max(1000).optional().default('/images/hero-chamber.jpg'),
  heroImageAlt: z.string().max(240).optional().default(''),
  primaryCtaLabel: z.string().max(120).optional().default('Book an Appointment'),
  primaryCtaLink: z.string().max(500).optional().default('/booking'),
  secondaryCtaLabel: z.string().max(120).optional().default('Call Chamber Desk'),
  secondaryCtaLink: z.string().max(500).optional().default('tel:01614446444'),
  galleryEnabled: z.boolean().optional().default(true),
  galleryHeading: z.string().max(200).optional().default(''),
  gallerySubheading: z.string().max(400).optional().default(''),
  galleryImages: z.array(bookNowGalleryItemSchema).optional().default([]),
  sections: z.array(bookNowSectionSchema).optional().default([]),
  bottomCtaHeading: z.string().max(240).optional().default(''),
  bottomCtaDescription: z.string().max(1000).optional().default(''),
  bottomCtaLabel: z.string().max(120).optional().default('Schedule Consultation'),
  bottomCtaLink: z.string().max(500).optional().default('/booking'),
  seoTitle: z.string().max(160).optional().default(''),
  seoDescription: z.string().max(320).optional().default(''),
});

export const bookNowMediaUploadSchema = z.object({
  imageData: z.string().min(20, 'Valid base64 image data is required'),
  fileName: z.string().max(200).optional().default('landing-image.jpg'),
});





