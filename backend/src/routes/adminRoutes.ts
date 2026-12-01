import { Router } from 'express';
import {
  deleteAppointment,
  getAppointmentById,
  getDashboardStats,
  getRecentAppointments,
  listAppointments,
  updateAppointmentNotes,
  updateAppointmentStatus,
} from '../controllers/adminAppointmentController';
import {
  deleteBookNowMedia,
  discardBookNowDraft,
  getAdminBookNowLanding,
  publishBookNowLanding,
  saveBookNowDraft,
  uploadBookNowMedia,
} from '../controllers/bookNowController';
import { updateContent } from '../controllers/contentController';
import {
  createArticle,
  createBlogCategory,
  deleteArticle,
  deleteBlogCategory,
  generateAiSeoSuggestions,
  getAdminArticles,
  getAdminBlogCategories,
  updateArticle,
  updateBlogCategory,
} from '../controllers/articleController';
import {
  createNavigationItem,
  deleteNavigationItem,
  getAdminNavigation,
  reorderNavigationItems,
  resetNavigationDefaults,
  updateNavigationItem,
} from '../controllers/navigationController';
import {
  createGalleryItem,
  deleteGalleryItem,
  getAdminGalleryItemById,
  getAdminGalleryItems,
  updateGalleryItem,
} from '../controllers/galleryController';
import {
  deleteInquiry,
  getAdminInquiries,
  updateInquiryStatus,
} from '../controllers/inquiryController';
import {
  deleteLead,
  exportLeadsCsv,
  getAdminLeads,
  getLeadById,
  updateLeadNotes,
  updateLeadStatus,
} from '../controllers/leadController';
import {
  createTeamMember,
  deleteTeamMember,
  getAdminTeamMemberById,
  getAdminTeamMembers,
  updateTeamMember,
} from '../controllers/teamController';
import {
  getAdminSiteImages,
  resetSiteImage,
  uploadSiteImage,
} from '../controllers/siteImageController';
import {
  createService,
  deleteService,
  getAdminServices,
  updateService,
} from '../controllers/serviceController';
import { getAdminSettings, updateSettings } from '../controllers/settingsController';
import { requireAdmin, requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  createHeroBanner,
  deleteHeroBanner,
  getAdminHeroBanners,
  getAdminHeroBannerSettings,
  reorderHeroBanners,
  resetHeroBannerSettings,
  updateHeroBanner,
  updateHeroBannerSettings,
} from '../controllers/heroBannerController';
import {
  articleSchema,
  blogCategorySchema,
  bookNowMediaUploadSchema,
  bookNowSnapshotSchema,
  createHeroBannerSchema,
  navigationItemSchema,
  reorderHeroBannersSchema,
  reorderNavigationSchema,
  serviceSchema,
  updateAppointmentNotesSchema,
  updateAppointmentStatusSchema,
  updateArticleSchema,
  updateBlogCategorySchema,
  updateContentSchema,
  updateHeroBannerSchema,
  updateHeroBannerSettingsSchema,
  updateInquiryStatusSchema,
  updateLeadNotesSchema,
  updateLeadStatusSchema,
  updateNavigationItemSchema,
  updateServiceSchema,
  updateSettingsSchema,
  uploadImageSchema,
} from '../validators/schemas';

const router = Router();

// All /api/admin/* endpoints require valid admin JWT cookie & role
router.use(requireAuth, requireAdmin);

// Dashboard
router.get('/dashboard/stats', getDashboardStats);
router.get('/dashboard/recent-appointments', getRecentAppointments);

// Appointments management
router.get('/appointments', listAppointments);
router.get('/appointments/:id', getAppointmentById);
router.patch(
  '/appointments/:id/status',
  validateBody(updateAppointmentStatusSchema),
  updateAppointmentStatus
);
router.patch(
  '/appointments/:id/notes',
  validateBody(updateAppointmentNotesSchema),
  updateAppointmentNotes
);
router.delete('/appointments/:id', deleteAppointment);

// Services management
router.get('/services', getAdminServices);
router.post('/services', validateBody(serviceSchema), createService);
router.patch('/services/:id', validateBody(updateServiceSchema), updateService);
router.delete('/services/:id', deleteService);

// Settings management
router.get('/settings', getAdminSettings);
router.patch('/settings', validateBody(updateSettingsSchema), updateSettings);

// Content management
router.patch('/content', validateBody(updateContentSchema), updateContent);

// Insights / Blogs & Categories management
router.get('/articles', getAdminArticles);
router.post('/articles', validateBody(articleSchema), createArticle);
router.patch('/articles/:id', validateBody(updateArticleSchema), updateArticle);
router.delete('/articles/:id', deleteArticle);

router.get('/blogs', getAdminArticles);
router.post('/blogs', validateBody(articleSchema), createArticle);
router.post('/blogs/ai-seo', generateAiSeoSuggestions);
router.get('/blogs/categories', getAdminBlogCategories);
router.post('/blogs/categories', validateBody(blogCategorySchema), createBlogCategory);
router.patch('/blogs/categories/:id', validateBody(updateBlogCategorySchema), updateBlogCategory);
router.delete('/blogs/categories/:id', deleteBlogCategory);
router.patch('/blogs/:id', validateBody(updateArticleSchema), updateArticle);
router.delete('/blogs/:id', deleteArticle);

// Navigation Management
router.get('/navigation', getAdminNavigation);
router.post('/navigation', validateBody(navigationItemSchema), createNavigationItem);
router.patch('/navigation/reorder', validateBody(reorderNavigationSchema), reorderNavigationItems);
router.post('/navigation/reset', resetNavigationDefaults);
router.patch('/navigation/:id', validateBody(updateNavigationItemSchema), updateNavigationItem);
router.delete('/navigation/:id', deleteNavigationItem);

// Contact inquiries management
router.get('/inquiries', getAdminInquiries);
router.patch(
  '/inquiries/:id/status',
  validateBody(updateInquiryStatusSchema),
  updateInquiryStatus
);
router.delete('/inquiries/:id', deleteInquiry);

// Landing Page Leads management
router.get('/leads', getAdminLeads);
router.get('/leads/export', exportLeadsCsv);
router.get('/leads/:id', getLeadById);
router.patch(
  '/leads/:id/status',
  validateBody(updateLeadStatusSchema),
  updateLeadStatus
);
router.patch(
  '/leads/:id/notes',
  validateBody(updateLeadNotesSchema),
  updateLeadNotes
);
router.delete('/leads/:id', deleteLead);

// Website & Landing Page Image management
router.get('/site-images', getAdminSiteImages);
router.post(
  '/site-images/upload',
  validateBody(uploadImageSchema),
  uploadSiteImage
);
router.post('/site-images/reset', resetSiteImage);

// Team Members & Portfolio management
router.get('/team', getAdminTeamMembers);
router.get('/team/:id', getAdminTeamMemberById);
router.post('/team', createTeamMember);
router.patch('/team/:id', updateTeamMember);
router.delete('/team/:id', deleteTeamMember);

// Photo & Video Gallery management
router.get('/gallery', getAdminGalleryItems);
router.get('/gallery/:id', getAdminGalleryItemById);
router.post('/gallery', createGalleryItem);
router.patch('/gallery/:id', updateGalleryItem);
router.delete('/gallery/:id', deleteGalleryItem);

// Hero Banner & Slider Settings management
router.get('/hero-banners', getAdminHeroBanners);
router.post('/hero-banners', validateBody(createHeroBannerSchema), createHeroBanner);
router.patch('/hero-banners/reorder', validateBody(reorderHeroBannersSchema), reorderHeroBanners);
router.get('/hero-banners/settings', getAdminHeroBannerSettings);
router.patch(
  '/hero-banners/settings',
  validateBody(updateHeroBannerSettingsSchema),
  updateHeroBannerSettings
);
router.post('/hero-banners/settings/reset', resetHeroBannerSettings);
router.patch('/hero-banners/:id', validateBody(updateHeroBannerSchema), updateHeroBanner);
router.delete('/hero-banners/:id', deleteHeroBanner);

// Book Now Landing Page Management
router.get('/book-now', getAdminBookNowLanding);
router.put('/book-now/draft', validateBody(bookNowSnapshotSchema), saveBookNowDraft);
router.post('/book-now/publish', publishBookNowLanding);
router.post('/book-now/discard-draft', discardBookNowDraft);
router.post('/book-now/media', validateBody(bookNowMediaUploadSchema), uploadBookNowMedia);
router.delete('/book-now/media/:id', deleteBookNowMedia);

export default router;

