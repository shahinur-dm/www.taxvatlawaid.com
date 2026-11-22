import { Router } from 'express';
import {
  createLead,
  deleteLead,
  exportLeadsCsv,
  getAdminLeads,
  getLeadById,
  getLeadStatusByReference,
  updateLeadNotes,
  updateLeadStatus,
} from '../controllers/leadController';
import { requireAuth } from '../middleware/auth';
import { bookingLimiter } from '../middleware/rateLimiter';
import { validateBody } from '../middleware/validate';
import {
  createLeadSchema,
  updateLeadNotesSchema,
  updateLeadStatusSchema,
} from '../validators/schemas';

const router = Router();

// Public endpoints
router.post('/', bookingLimiter, validateBody(createLeadSchema), createLead);
router.get('/status', getLeadStatusByReference);

// Protected Admin endpoints
router.get('/admin', requireAuth, getAdminLeads);
router.get('/admin/export', requireAuth, exportLeadsCsv);
router.get('/admin/:id', requireAuth, getLeadById);
router.patch(
  '/admin/:id/status',
  requireAuth,
  validateBody(updateLeadStatusSchema),
  updateLeadStatus
);
router.patch(
  '/admin/:id/notes',
  requireAuth,
  validateBody(updateLeadNotesSchema),
  updateLeadNotes
);
router.delete('/admin/:id', requireAuth, deleteLead);

export default router;
