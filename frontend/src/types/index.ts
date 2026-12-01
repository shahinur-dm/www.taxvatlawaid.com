export const SERVICE_CATEGORIES = [
  'eTIN/eBIN Registration',
  'TAX/VAT Return & Services',
  'TDA/VDS Return & Services',
  'TAX/VAT Compliance',
  'Audit-Accounting Services',
  'Company Taxation',
  'RJSC Company Registration',
  'Partnership, OPCRegistration',
  'Society-Foundation Registration',
  'Club Ltd. Registration',
  'Trade Association Registration',
  'RJSC Legal Compliance',
  'IRC, ERC, BIDA Registration',
  'IP>Trademark, Patent, Design',
  'TAX/VAT Appeal, Tribunal',
  'High Court & Writ Petition',
  'Corporate Legal Consultant',
  'Corporate Business Compliance',
  'Licences',
  'Others',
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number] | string;

export type ConsultationMode = 'Chamber Visit' | 'Video Call' | 'Phone Call';

export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface SlotItem {
  time24: string;
  label: string;
  available: boolean;
  reason?: 'booked' | 'past';
}

export interface AvailableSlotsResponse {
  date: string;
  timezone: string;
  dayName: string;
  isAvailableDay: boolean;
  isPastDate: boolean;
  isTooFarAhead: boolean;
  message?: string;
  slotDurationMinutes: number;
  slots: SlotItem[];
}

export interface AppointmentRecord {
  _id: string;
  bookingReference: string;
  customerName: string;
  phone: string;
  email?: string;
  serviceCategory: ServiceCategory;
  consultationMode: ConsultationMode;
  problemDescription?: string;
  appointmentDate: string;
  appointmentDateStr: string;
  appointmentTime: string;
  status: AppointmentStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingConfirmation {
  bookingReference: string;
  customerName: string;
  phone?: string;
  email?: string;
  serviceCategory: ServiceCategory;
  consultationMode: ConsultationMode;
  appointmentDate: string;
  appointmentTime: string;
  status: AppointmentStatus;
  createdAt: string;
}

export interface ServiceItem {
  _id: string;
  title: string;
  slug: string;
  categoryTag: string;
  divisionBadge: string;
  shortDescription: string;
  detailedServices: string[];
  documentChecklist: string[];
  legalFramework: string;
  iconName: string;
  accentColor: 'red' | 'green' | 'navy';
  displayOrder: number;
  isFeatured: boolean;
  isActive: boolean;
}

export interface PublicSettings {
  announcementEnabled: boolean;
  announcementText: string;
  bookingSlotDurationMinutes: number;
  bookingStartTime: string;
  bookingEndTime: string;
  availableDays: number[];
  timezone: string;
  maxAdvanceBookingDays: number;
  officeHoursText: string;
  siteTitle: string;
  seoDescription: string;
  whatsappDispatchEnabled: boolean;
  landingPageUrl?: string;
}

export interface SixStepItem {
  step: string;
  title: string;
  description: string;
  accent: 'red' | 'green' | 'navy';
}

export interface WhyChooseItem {
  title: string;
  description: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface WebsiteContentData {
  brandName: string;
  brandTagline: string;
  associatedPractice: string;
  heroBadge: string;
  heroHeading: string;
  heroDescription: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  leadCounselName: string;
  leadCounselCredentials: string;
  leadCounselTitle: string;
  leadCounselPracticeLine: string;
  aboutBadge: string;
  aboutHeading: string;
  aboutDescription: string;
  aboutVision: string;
  aboutMission: string[];
  aboutImageAlt?: string;
  aboutCtaText?: string;
  aboutCtaLink?: string;
  heroImageAlt?: string;
  heroPrimaryCtaLink?: string;
  heroSecondaryCtaLink?: string;
  counselImageAlt?: string;
  practiceAreasBadge?: string;
  practiceAreasHeading?: string;
  practiceAreasDescription?: string;
  ourServicesHeading?: string;
  ourServicesSubheading?: string;
  processBadge?: string;
  processHeading?: string;
  processDescription?: string;
  faqBadge?: string;
  faqHeading?: string;
  faqDescription?: string;
  contactBadge?: string;
  contactHeading?: string;
  contactDescription?: string;
  sectionVisibility?: {
    hero?: boolean;
    trustBar?: boolean;
    about?: boolean;
    leadCounsel?: boolean;
    team?: boolean;
    practiceAreas?: boolean;
    whyChooseUs?: boolean;
    process?: boolean;
    booking?: boolean;
    blog?: boolean;
    faq?: boolean;
    gallery?: boolean;
    contact?: boolean;
  };
  coreValues: string[];
  sixStepProcess: SixStepItem[];
  whyChooseUs: WhyChooseItem[];
  industries: string[];
  faqs: FaqItem[];
  contactPhone: string;
  contactWhatsapp: string;
  contactEmail: string;
  officeAddress: string;
  websiteUrl: string;
  footerDescription: string;
  footerDisclaimer: string;
  copyrightText: string;
  socialLinks: {
    facebook: string;
    linkedin: string;
    youtube: string;
    whatsapp: string;
  };
  aboutYoutubeVideo?: {
    enabled: boolean;
    url: string;
    title: string;
    description: string;
  };
  images?: Record<string, string>;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'admin';
}

export interface DashboardStats {
  todayDate: string;
  counts: {
    total: number;
    today: number;
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
  };
  serviceCategoryStats: Array<{ category: string; count: number }>;
  dailyAnalytics: Array<{
    date: string;
    total: number;
    confirmed: number;
    pending: number;
    completed: number;
  }>;
  upcomingAppointments: AppointmentRecord[];
}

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

export interface ArticleItem {
  _id: string;
  id?: string;
  title: string;
  slug: string;
  previousSlugs?: string[];
  category: ArticleCategory;
  summary: string;
  content: string;
  statutoryReference: string;
  authorName: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  status?: 'draft' | 'published' | 'scheduled';
  isPublished: boolean;
  publishedAt?: string;
  scheduledFor?: string;
  seoTitle?: string;
  seoDescription?: string;
  primaryKeyword?: string;
  secondaryKeywords?: string[];
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  robotsIndex?: boolean;
  robotsFollow?: boolean;
  seoScore?: number;
  readingTimeMinutes?: number;
  createdAt: string;
  updatedAt: string;
}

export interface BlogCategoryItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface NavigationChildItem {
  _id?: string;
  id?: string;
  label: string;
  url: string;
  linkType: 'internal' | 'external';
  openInNewTab: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface NavigationMenuItem {
  _id?: string;
  id: string;
  label: string;
  url: string;
  linkType: 'internal' | 'external' | 'dropdown';
  openInNewTab: boolean;
  isActive: boolean;
  showInDesktop: boolean;
  showInMobile: boolean;
  isDropdown: boolean;
  useServicesDropdown: boolean;
  children: NavigationChildItem[];
  sortOrder: number;
}

export interface InquiryItem {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
  status: 'New' | 'Reviewed' | 'Responded';
  createdAt: string;
}

export type LeadStatus =
  | 'New'
  | 'Pending'
  | 'Contacted'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export interface LeadItem {
  _id: string;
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
  status: LeadStatus;
  adminNotes: string;
  rawPayload?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface SiteImageItem {
  _id: string;
  sectionKey: string;
  sectionTitle: string;
  page?: string;
  category: 'main_website' | 'landing_page' | 'branding';
  description: string;
  recommendedDimensions: string;
  defaultUrl: string;
  currentUrl: string;
  updatedAt: string;
  createdAt: string;
}

export interface TeamMemberItem {
  _id: string;
  fullName: string;
  slug: string;
  designation: string;
  profilePhoto: string;
  professionalQualifications?: string;
  academicQualifications?: string;
  shortDescription?: string;
  biography?: string;
  practiceAreas?: string[];
  experience?: string;
  memberships?: string[];
  achievements?: string[];
  email?: string;
  phone?: string;
  consultationCtaText?: string;
  consultationCtaLink?: string;
  displayOrder: number;
  isFeatured: boolean;
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface GalleryItem {
  _id: string;
  title: string;
  type: 'photo' | 'video';
  mediaUrl: string;
  thumbnailUrl?: string;
  youtubeUrl?: string;
  caption?: string;
  category: string;
  displayOrder: number;
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type HeroObjectPosition =
  | 'center center'
  | 'top center'
  | 'bottom center'
  | 'left center'
  | 'right center';

export interface HeroBannerImageItem {
  _id?: string;
  id: string;
  imageUrl: string;
  fileName: string;
  fileSizeBytes?: number;
  title: string;
  altText: string;
  objectPosition: HeroObjectPosition;
  sortOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface HeroBannerSettingsData {
  id?: string;
  sliderEnabled: boolean;
  autoplayEnabled: boolean;
  transitionInterval: 3 | 5 | 7 | 10;
  transitionEffect: 'fade' | 'slide';
  zoomEnabled: boolean;
  overlayOpacity: number;
  showArrows: boolean;
  showDots: boolean;
  pauseOnHover: boolean;
  updatedAt?: string;
}

export interface BookNowGalleryImage {
  id: string;
  title: string;
  caption?: string;
  altText?: string;
  imageUrl: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface BookNowSectionItem {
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

export interface BookNowLandingSnapshot {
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
  galleryImages: BookNowGalleryImage[];
  sections: BookNowSectionItem[];
  bottomCtaHeading: string;
  bottomCtaDescription: string;
  bottomCtaLabel: string;
  bottomCtaLink: string;
  seoTitle: string;
  seoDescription: string;
}

export interface BookNowAdminState {
  status: 'draft' | 'published';
  hasUnpublishedChanges: boolean;
  publishedAt?: string | null;
  updatedAt?: string | null;
  draft: BookNowLandingSnapshot;
  published: BookNowLandingSnapshot;
}




