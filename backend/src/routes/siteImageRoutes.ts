import { Router } from 'express';
import {
  getAdminSiteImages,
  getPublicSiteImages,
  resetSiteImage,
  uploadSiteImage,
} from '../controllers/siteImageController';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { uploadImageSchema } from '../validators/schemas';

const router = Router();

// Public read
router.get('/', getPublicSiteImages);

// Admin endpoints
router.get('/admin', requireAuth, getAdminSiteImages);
router.post('/admin/upload', requireAuth, validateBody(uploadImageSchema), uploadSiteImage);
router.post('/admin/reset', requireAuth, resetSiteImage);

export default router;
