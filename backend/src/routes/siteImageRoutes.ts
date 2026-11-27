import { Router } from 'express';
import {
  getAdminSiteImages,
  getPublicSiteImages,
  getSiteImageFile,
  getUploadFile,
  resetSiteImage,
  uploadSiteImage,
} from '../controllers/siteImageController';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { uploadImageSchema } from '../validators/schemas';

const router = Router();

// Public endpoints
router.get('/', getPublicSiteImages);
router.get('/file/:sectionKey', getSiteImageFile);
router.get('/raw/:sectionKey', getSiteImageFile);
router.get('/uploads/:filename', getUploadFile);

// Admin endpoints
router.get('/admin', requireAuth, getAdminSiteImages);
router.post('/admin/upload', requireAuth, validateBody(uploadImageSchema), uploadSiteImage);
router.post('/admin/reset', requireAuth, resetSiteImage);

export default router;
