import { NextFunction, Request, Response } from 'express';
import { Lead, LeadStatus } from '../models/Lead';
import { AppError } from '../utils/appError';
import { generateBookingReference } from '../utils/referenceGenerator';

export async function createLead(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Honeypot bot protection
    if (req.body.website_hp) {
      res.status(200).json({
        success: true,
        message: 'Your inquiry has been received.',
      });
      return;
    }

    const fullName = (req.body.fullName || req.body.name || '').trim();
    if (!fullName || fullName.length < 2) {
      return next(new AppError('Full name must be at least 2 characters.', 400));
    }

    const phone = (req.body.phone || '').trim();
    if (!phone || phone.length < 6) {
      return next(new AppError('Valid phone number is required.', 400));
    }

    const serviceCategory = (
      req.body.serviceCategory ||
      req.body.requestedService ||
      'General Legal & Compliance Consultation'
    ).trim();

    const todayStr = new Date().toISOString().slice(0, 10);
    const leadReference = generateBookingReference(todayStr);

    const lead = await Lead.create({
      leadReference,
      fullName,
      phone,
      whatsappNumber: (req.body.whatsappNumber || phone).trim(),
      email: (req.body.email || '').trim().toLowerCase(),
      clientType: (req.body.clientType || 'Individual').trim(),
      serviceCategory,
      consultationType: (req.body.consultationType || 'Chamber Visit').trim(),
      preferredDate: (req.body.preferredDate || '').trim(),
      preferredTime: (req.body.preferredTime || '').trim(),
      description: (req.body.description || req.body.message || '').trim(),
      privacyConsent: req.body.privacyConsent !== false,
      leadSource: (req.body.leadSource || 'Landing Page').trim(),
      utmSource: (req.body.utmSource || '').trim(),
      utmMedium: (req.body.utmMedium || '').trim(),
      utmCampaign: (req.body.utmCampaign || '').trim(),
      utmTerm: (req.body.utmTerm || '').trim(),
      utmContent: (req.body.utmContent || '').trim(),
      fbclid: (req.body.fbclid || '').trim(),
      gclid: (req.body.gclid || '').trim(),
      status: 'New',
      adminNotes: '',
      rawPayload: req.body,
    });

    res.status(201).json({
      success: true,
      message: 'Your consultation request has been received and is pending chamber verification.',
      lead: {
        id: lead._id,
        leadReference: lead.leadReference,
        inquiry_id: lead.leadReference,
        fullName: lead.fullName,
        full_name: lead.fullName,
        serviceCategory: lead.serviceCategory,
        service_category: lead.serviceCategory,
        consultationType: lead.consultationType,
        consultation_type: lead.consultationType,
        preferredDate: lead.preferredDate,
        preferred_date: lead.preferredDate,
        preferredTime: lead.preferredTime,
        preferred_time: lead.preferredTime,
        status: lead.status,
        createdAt: lead.createdAt,
        created_at: lead.createdAt,
      },
      appointment: {
        id: lead._id,
        inquiry_id: lead.leadReference,
        full_name: lead.fullName,
        service_category: lead.serviceCategory,
        consultation_type: lead.consultationType,
        preferred_date: lead.preferredDate,
        preferred_time: lead.preferredTime,
        status: 'pending',
        created_at: lead.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getLeadStatusByReference(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const inquiryId = (req.query.inquiryId as string || '').trim().toUpperCase();
    const phoneLast4 = (req.query.phoneLast4 as string || '').trim();

    if (!inquiryId) {
      return next(new AppError('Inquiry reference ID is required.', 400));
    }

    const lead = await Lead.findOne({ leadReference: inquiryId });
    if (!lead) {
      res.status(404).json({
        success: false,
        error: 'Could not find this consultation inquiry.',
      });
      return;
    }

    if (phoneLast4) {
      const cleanPhone = (lead.phone || '').replace(/\D/g, '');
      if (!cleanPhone.endsWith(phoneLast4)) {
        res.status(403).json({
          success: false,
          error: 'Phone verification mismatch. Please enter the last 4 digits accurately.',
        });
        return;
      }
    }

    res.status(200).json({
      success: true,
      inquiry: {
        inquiry_id: lead.leadReference,
        service_category: lead.serviceCategory,
        consultation_type: lead.consultationType,
        preferred_date: lead.preferredDate,
        preferred_time: lead.preferredTime,
        status: lead.status,
        created_at: lead.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminLeads(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string, 10) || 15));
    const search = (req.query.search as string || '').trim();
    const status = (req.query.status as string || 'All').trim();
    const service = (req.query.service as string || 'All').trim();
    const dateFrom = (req.query.dateFrom as string || '').trim();
    const dateTo = (req.query.dateTo as string || '').trim();

    const filter: Record<string, unknown> = {};

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (service && service !== 'All') {
      filter.serviceCategory = service;
    }

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { fullName: { $regex: escaped, $options: 'i' } },
        { phone: { $regex: escaped, $options: 'i' } },
        { email: { $regex: escaped, $options: 'i' } },
        { leadReference: { $regex: escaped, $options: 'i' } },
        { clientType: { $regex: escaped, $options: 'i' } },
      ];
    }

    if (dateFrom || dateTo) {
      const createdAtFilter: Record<string, Date> = {};
      if (dateFrom) {
        createdAtFilter.$gte = new Date(`${dateFrom}T00:00:00.000Z`);
      }
      if (dateTo) {
        createdAtFilter.$lte = new Date(`${dateTo}T23:59:59.999Z`);
      }
      filter.createdAt = createdAtFilter;
    }

    const total = await Lead.countDocuments(filter);
    const totalPages = Math.ceil(total / limit) || 1;

    const leads = await Lead.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    // Summary stats
    const [statsNew, statsPending, statsContacted, statsInProgress, statsCompleted, statsCancelled] =
      await Promise.all([
        Lead.countDocuments({ status: 'New' }),
        Lead.countDocuments({ status: 'Pending' }),
        Lead.countDocuments({ status: 'Contacted' }),
        Lead.countDocuments({ status: 'In Progress' }),
        Lead.countDocuments({ status: 'Completed' }),
        Lead.countDocuments({ status: 'Cancelled' }),
      ]);

    res.status(200).json({
      success: true,
      data: leads,
      pagination: {
        page,
        limit,
        totalPages,
        total,
      },
      counts: {
        total: await Lead.countDocuments(),
        new: statsNew,
        pending: statsPending,
        contacted: statsContacted,
        inProgress: statsInProgress,
        completed: statsCompleted,
        cancelled: statsCancelled,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getLeadById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const lead = await Lead.findById(req.params.id).lean();
    if (!lead) {
      return next(new AppError('Lead not found.', 404));
    }
    res.status(200).json({
      success: true,
      data: lead,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateLeadStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { status } = req.body as { status: LeadStatus };
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true, runValidators: true }
    ).lean();

    if (!lead) {
      return next(new AppError('Lead not found.', 404));
    }

    res.status(200).json({
      success: true,
      message: `Lead status updated to ${status}.`,
      data: lead,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateLeadNotes(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { adminNotes } = req.body as { adminNotes: string };
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { $set: { adminNotes } },
      { new: true, runValidators: true }
    ).lean();

    if (!lead) {
      return next(new AppError('Lead not found.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Internal admin notes saved.',
      data: lead,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteLead(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) {
      return next(new AppError('Lead not found.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Lead record deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
}

export async function exportLeadsCsv(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 }).lean();

    const headers = [
      'SL',
      'Reference ID',
      'Full Name',
      'Phone',
      'WhatsApp',
      'Email',
      'Client Type',
      'Requested Service',
      'Consultation Mode',
      'Preferred Date',
      'Preferred Time',
      'Lead Status',
      'Lead Source',
      'Submission Date & Time (UTC)',
      'Problem / Description',
      'Admin Internal Notes',
      'UTM Source',
      'UTM Medium',
      'UTM Campaign',
    ];

    const escapeCsv = (val: unknown) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = leads.map((lead, idx) => [
      idx + 1,
      lead.leadReference,
      lead.fullName,
      lead.phone,
      lead.whatsappNumber || '',
      lead.email || '',
      lead.clientType || '',
      lead.serviceCategory,
      lead.consultationType || '',
      lead.preferredDate || '',
      lead.preferredTime || '',
      lead.status,
      lead.leadSource || 'Landing Page',
      new Date(lead.createdAt).toISOString(),
      lead.description || '',
      lead.adminNotes || '',
      lead.utmSource || '',
      lead.utmMedium || '',
      lead.utmCampaign || '',
    ]);

    const csvContent =
      '\uFEFF' +
      [
        headers.map(escapeCsv).join(','),
        ...rows.map((row) => row.map(escapeCsv).join(',')),
      ].join('\r\n');

    const filename = `taxvat-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.status(200).send(csvContent);
  } catch (err) {
    next(err);
  }
}
