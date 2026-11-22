import { NextFunction, Request, Response, Router } from 'express';
import {
  createAppointment,
  getAppointmentByReference,
  getAvailableSlots,
} from '../controllers/appointmentController';
import { createLead, getLeadStatusByReference } from '../controllers/leadController';
import { bookingLimiter } from '../middleware/rateLimiter';
import { validateBody, validateQuery } from '../middleware/validate';
import {
  availableSlotsQuerySchema,
  createAppointmentSchema,
} from '../validators/schemas';

const router = Router();

router.get('/available-slots', validateQuery(availableSlotsQuerySchema), getAvailableSlots);
router.get('/reference/:reference', getAppointmentByReference);
router.get('/status', getLeadStatusByReference);

router.post(
  '/',
  bookingLimiter,
  (req: Request, res: Response, next: NextFunction) => {
    // If submission comes from Landing Page format (has clientType, fullName, or leadSource)
    if (req.body.clientType || (req.body.fullName && !req.body.customerName) || req.body.leadSource) {
      return createLead(req, res, next);
    }
    // Otherwise standard website appointment booking
    return validateBody(createAppointmentSchema)(req, res, () =>
      createAppointment(req, res, next)
    );
  }
);

export default router;
