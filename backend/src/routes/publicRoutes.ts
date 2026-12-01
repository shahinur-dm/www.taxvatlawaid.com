import { Router } from 'express';
import {
  getPublicArticleBySlug,
  getPublicArticles,
  getPublicBlogCategories,
  getPublicBlogMedia,
} from '../controllers/articleController';
import {
  getBookNowMediaFile,
  getPublicBookNowLanding,
} from '../controllers/bookNowController';
import { getPublicContent } from '../controllers/contentController';
import { getPublicGalleryItems, getPublicGalleryMedia } from '../controllers/galleryController';
import {
  getHeroBannerMedia,
  getPublicHeroBanners,
} from '../controllers/heroBannerController';
import { getPublicNavigation } from '../controllers/navigationController';
import { createInquiry } from '../controllers/inquiryController';
import { getPublicServices } from '../controllers/serviceController';
import { getPublicSettings } from '../controllers/settingsController';
import {
  getPublicTeamMemberBySlug,
  getPublicTeamMemberPhoto,
  getPublicTeamMembers,
} from '../controllers/teamController';
import { bookingLimiter } from '../middleware/rateLimiter';
import { validateBody } from '../middleware/validate';
import { getAvailableSlotsForDate } from '../services/slotService';
import { createInquirySchema } from '../validators/schemas';

const router = Router();

router.get('/services', getPublicServices);
router.get('/settings/public', getPublicSettings);
router.get('/content', getPublicContent);
router.get('/navigation', getPublicNavigation);
router.get('/articles', getPublicArticles);
router.get('/articles/:slug', getPublicArticleBySlug);
router.get('/blogs', getPublicArticles);
router.get('/blogs/categories', getPublicBlogCategories);
router.get('/blogs/media/:id', getPublicBlogMedia);
router.get('/blogs/:slug', getPublicArticleBySlug);
router.get('/team', getPublicTeamMembers);
router.get('/team/photo/:id', getPublicTeamMemberPhoto);
router.get('/team/:slug', getPublicTeamMemberBySlug);
router.get('/gallery', getPublicGalleryItems);
router.get('/gallery/media/:id', getPublicGalleryMedia);
router.get('/hero-banners', getPublicHeroBanners);
router.get('/hero-banners/media/:id', getHeroBannerMedia);
router.get('/book-now', getPublicBookNowLanding);
router.get('/book-now/media/:id', getBookNowMediaFile);
router.post('/inquiries', bookingLimiter, validateBody(createInquirySchema), createInquiry);

// Direct compatibility endpoint for Landing Page availability picker
router.get('/availability', async (req, res, next) => {
  try {
    const dateStr = (req.query.date as string) || '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      res.status(400).json({ error: 'Date must be formatted as YYYY-MM-DD' });
      return;
    }
    const result = await getAvailableSlotsForDate(dateStr);
    res.status(200).json({
      date: result.date,
      isWorkingDay: result.isAvailableDay && !result.isPastDate,
      blockedReason: result.message || null,
      configured: true,
      slots: result.slots.map((s) => ({
        slot_time: s.time24,
        slot_label: s.label,
        max_bookings: 1,
        booked_count: s.available ? 0 : 1,
        is_available: s.available,
        blocked_reason: s.available ? null : s.reason || 'Reserved',
      })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;

