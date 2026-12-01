import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import {
  BookNowLandingPage,
  BookNowMedia,
  IBookNowSnapshot,
} from '../models/BookNowLandingPage';
import { AppError } from '../utils/appError';
import { bookNowSnapshotSchema } from '../validators/schemas';

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const DEFAULT_BOOK_NOW_SNAPSHOT: IBookNowSnapshot = {
  badgeText: 'PRIORITY CHAMBER CONSULTATION • DHAKA',
  heading: 'Book Your Priority Tax, VAT & Corporate Legal Consultation',
  subheading:
    'Dedicated senior counsel representation across Income Tax Act 2023, VAT & SD Act 2012, Customs, RJSC company compliance, BIDA approvals, and High Court writ petitions.',
  description:
    'Whether you are responding to an urgent NBR audit notice, scheduling corporate company formation with RJSC, resolving Customs valuation disputes, or preparing for Appellate Tribunal hearings, our chamber team delivers disciplined legal review and actionable counsel.',
  heroImageUrl: '/images/hero-chamber.jpg',
  heroImageAlt: 'TaxVat LawAid Executive Legal Chamber in Ramna, Dhaka',
  primaryCtaLabel: 'Schedule Consultation Slot',
  primaryCtaLink: '/booking',
  secondaryCtaLabel: 'Call Chamber Desk',
  secondaryCtaLink: 'tel:01614446444',
  galleryEnabled: true,
  galleryHeading: 'Inside Our Legal & Taxation Chamber',
  gallerySubheading:
    'Visual highlights from our Eastern Mansion chamber, client conference desk, and statutory documentation center in Ramna, Dhaka.',
  galleryImages: [
    {
      id: 'bn-gal-1',
      title: 'Executive Legal & Taxation Chamber',
      caption: 'Primary consultation suite at 14/7 Eastern Mansion, Pioneer Road, Ramna, Dhaka.',
      altText: 'TaxVat LawAid Executive Legal Chamber',
      imageUrl: '/images/hero-chamber.jpg',
      sortOrder: 0,
      isVisible: true,
    },
    {
      id: 'bn-gal-2',
      title: 'Corporate Law & Regulatory Advisory Suite',
      caption: 'Dedicated workspace for RJSC filings, BIDA registrations, and corporate vetting.',
      altText: 'Corporate Law and Regulatory Advisory Suite',
      imageUrl: '/images/about-chamber.jpg',
      sortOrder: 1,
      isVisible: true,
    },
    {
      id: 'bn-gal-3',
      title: 'Senior Counsel Briefing & Strategy Desk',
      caption: 'Private client review sessions for Appellate Tribunal and High Court mandates.',
      altText: 'Senior Counsel Consultation Desk',
      imageUrl: '/images/counsel-desk.jpg',
      sortOrder: 2,
      isVisible: true,
    },
  ],
  sections: [
    {
      id: 'bn-sec-1',
      title: 'Comprehensive Revenue & Corporate Brief Review',
      subtitle: 'DIRECT PARTNER ASSESSMENT',
      description:
        'Every Book Now engagement begins with structured scrutiny of your statutory notices, Mushak registers, income tax returns, RJSC records, or import shipping files before a formal legal strategy is finalized.',
      content:
        'Income Tax Act, 2023 assessment, audit defense, and TDS reconciliation\nVAT & Mushak 9.1 / 6.3 compliance, rebate protection, and VDS review\nCustoms HS Code classification, valuation upliftment defense, and CEVAT appeals\nRJSC Private Limited formation, share transfer, and BIDA work permit approvals',
      imageUrl: '/images/about-chamber.jpg',
      imageAlt: 'TaxVat LawAid Legal Documentation Review',
      ctaLabel: 'Explore All 20 Practice Divisions',
      ctaLink: '/services',
      layout: 'text-left',
      isVisible: true,
      sortOrder: 0,
    },
    {
      id: 'bn-sec-2',
      title: 'Chamber Visit, Video Conference & Document Readiness',
      subtitle: 'STRUCTURED CLIENT INTAKE',
      description:
        'Consult directly with Advocate Hossain Ahmed (Khan) in Ramna, Dhaka during official chamber hours (Sunday – Thursday, 3:00 PM – 8:00 PM BST) or join via encrypted video conference for overseas directors and nonresident investors.',
      content:
        'Keep relevant TIN/BIN certificates, recent notice copies, or incorporation papers ready\nImmediate confirmation and priority docket assignment upon consultation booking\nTransparent fee structure discussed upfront before filing or tribunal appearance',
      imageUrl: '/images/counsel-desk.jpg',
      imageAlt: 'Senior Counsel Consultation Desk',
      ctaLabel: 'Book an Appointment Slot',
      ctaLink: '/booking',
      layout: 'text-right',
      isVisible: true,
      sortOrder: 1,
    },
  ],
  bottomCtaHeading: 'Speak With Senior Counsel Today',
  bottomCtaDescription:
    'Reserve a dedicated 30-minute consultation slot or contact our Ramna chamber desk directly for urgent revenue, tribunal, or corporate matters.',
  bottomCtaLabel: 'Proceed to Appointment Scheduler',
  bottomCtaLink: '/booking',
  seoTitle: 'Book Now — Priority Legal, Tax & VAT Consultation | TaxVat LawAid',
  seoDescription:
    'Book priority legal, Income Tax, VAT, Customs, and RJSC corporate compliance consultations with TaxVat LawAid in Dhaka, Bangladesh.',
};

let bookNowInitPromise: Promise<void> | null = null;

export async function ensureBookNowInitialized(): Promise<void> {
  if (bookNowInitPromise) {
    return bookNowInitPromise;
  }

  bookNowInitPromise = (async () => {
    const existing = await BookNowLandingPage.findOne({ key: 'default' }).lean();
    if (!existing) {
      try {
        await BookNowLandingPage.create({
          key: 'default',
          status: 'published',
          hasUnpublishedChanges: false,
          publishedAt: new Date(),
          draft: DEFAULT_BOOK_NOW_SNAPSHOT,
          published: DEFAULT_BOOK_NOW_SNAPSHOT,
        });
      } catch (err: any) {
        if (err?.code !== 11000) {
          throw err;
        }
      }
    }
  })().finally(() => {
    bookNowInitPromise = null;
  });

  return bookNowInitPromise;
}

function normalizeSnapshot(raw: any): IBookNowSnapshot {
  const galleryImages = Array.isArray(raw?.galleryImages)
    ? raw.galleryImages.map((img: any, idx: number) => ({
        id: img.id || `bn-gal-${idx + 1}`,
        title: img.title || '',
        caption: img.caption || '',
        altText: img.altText || img.title || '',
        imageUrl: img.imageUrl || '/images/hero-chamber.jpg',
        sortOrder: typeof img.sortOrder === 'number' ? img.sortOrder : idx,
        isVisible: img.isVisible !== false,
      }))
    : DEFAULT_BOOK_NOW_SNAPSHOT.galleryImages;

  const sections = Array.isArray(raw?.sections)
    ? raw.sections.map((sec: any, idx: number) => ({
        id: sec.id || `bn-sec-${idx + 1}`,
        title: sec.title || '',
        subtitle: sec.subtitle || '',
        description: sec.description || '',
        content: sec.content || '',
        imageUrl: sec.imageUrl || '',
        imageAlt: sec.imageAlt || sec.title || '',
        ctaLabel: sec.ctaLabel || '',
        ctaLink: sec.ctaLink || '',
        layout: ['text-left', 'text-right', 'full-width'].includes(sec.layout)
          ? sec.layout
          : 'text-left',
        isVisible: sec.isVisible !== false,
        sortOrder: typeof sec.sortOrder === 'number' ? sec.sortOrder : idx,
      }))
    : DEFAULT_BOOK_NOW_SNAPSHOT.sections;

  return {
    badgeText: raw?.badgeText ?? DEFAULT_BOOK_NOW_SNAPSHOT.badgeText,
    heading: raw?.heading || DEFAULT_BOOK_NOW_SNAPSHOT.heading,
    subheading: raw?.subheading ?? DEFAULT_BOOK_NOW_SNAPSHOT.subheading,
    description: raw?.description ?? DEFAULT_BOOK_NOW_SNAPSHOT.description,
    heroImageUrl: raw?.heroImageUrl || DEFAULT_BOOK_NOW_SNAPSHOT.heroImageUrl,
    heroImageAlt: raw?.heroImageAlt ?? DEFAULT_BOOK_NOW_SNAPSHOT.heroImageAlt,
    primaryCtaLabel: raw?.primaryCtaLabel || DEFAULT_BOOK_NOW_SNAPSHOT.primaryCtaLabel,
    primaryCtaLink: raw?.primaryCtaLink || DEFAULT_BOOK_NOW_SNAPSHOT.primaryCtaLink,
    secondaryCtaLabel: raw?.secondaryCtaLabel ?? DEFAULT_BOOK_NOW_SNAPSHOT.secondaryCtaLabel,
    secondaryCtaLink: raw?.secondaryCtaLink ?? DEFAULT_BOOK_NOW_SNAPSHOT.secondaryCtaLink,
    galleryEnabled: raw?.galleryEnabled !== false,
    galleryHeading: raw?.galleryHeading ?? DEFAULT_BOOK_NOW_SNAPSHOT.galleryHeading,
    gallerySubheading: raw?.gallerySubheading ?? DEFAULT_BOOK_NOW_SNAPSHOT.gallerySubheading,
    galleryImages: galleryImages.sort((a: any, b: any) => a.sortOrder - b.sortOrder),
    sections: sections.sort((a: any, b: any) => a.sortOrder - b.sortOrder),
    bottomCtaHeading: raw?.bottomCtaHeading ?? DEFAULT_BOOK_NOW_SNAPSHOT.bottomCtaHeading,
    bottomCtaDescription:
      raw?.bottomCtaDescription ?? DEFAULT_BOOK_NOW_SNAPSHOT.bottomCtaDescription,
    bottomCtaLabel: raw?.bottomCtaLabel ?? DEFAULT_BOOK_NOW_SNAPSHOT.bottomCtaLabel,
    bottomCtaLink: raw?.bottomCtaLink ?? DEFAULT_BOOK_NOW_SNAPSHOT.bottomCtaLink,
    seoTitle: raw?.seoTitle || DEFAULT_BOOK_NOW_SNAPSHOT.seoTitle,
    seoDescription: raw?.seoDescription || DEFAULT_BOOK_NOW_SNAPSHOT.seoDescription,
  };
}

export async function getPublicBookNowLanding(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await ensureBookNowInitialized();
    const doc: any = await BookNowLandingPage.findOne({ key: 'default' }).lean();
    const snapshot = normalizeSnapshot(doc?.published);

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).json({
      success: true,
      data: snapshot,
      publishedAt: doc?.publishedAt || doc?.updatedAt,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminBookNowLanding(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await ensureBookNowInitialized();
    const doc: any = await BookNowLandingPage.findOne({ key: 'default' }).lean();

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).json({
      success: true,
      data: {
        status: doc?.status || 'published',
        hasUnpublishedChanges: Boolean(doc?.hasUnpublishedChanges),
        publishedAt: doc?.publishedAt || null,
        updatedAt: doc?.updatedAt || null,
        draft: normalizeSnapshot(doc?.draft),
        published: normalizeSnapshot(doc?.published),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function saveBookNowDraft(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await ensureBookNowInitialized();
    const draftSnapshot = normalizeSnapshot(req.body);

    const updated: any = await BookNowLandingPage.findOneAndUpdate(
      { key: 'default' },
      {
        $set: {
          draft: draftSnapshot,
          hasUnpublishedChanges: true,
        },
      },
      { new: true, runValidators: true }
    ).lean();

    res.status(200).json({
      success: true,
      message: 'Draft saved successfully. Live page remains unchanged until published.',
      data: {
        status: updated.status,
        hasUnpublishedChanges: Boolean(updated.hasUnpublishedChanges),
        publishedAt: updated.publishedAt || null,
        updatedAt: updated.updatedAt,
        draft: normalizeSnapshot(updated.draft),
        published: normalizeSnapshot(updated.published),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function publishBookNowLanding(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await ensureBookNowInitialized();
    const current: any = await BookNowLandingPage.findOne({ key: 'default' }).lean();
    const hasPayload = req.body && typeof req.body === 'object' && Object.keys(req.body).length > 0;
    let nextSnapshot: IBookNowSnapshot;
    if (hasPayload) {
      const parsed = bookNowSnapshotSchema.safeParse(req.body);
      if (!parsed.success) {
        return next(
          new AppError(
            parsed.error.issues[0]?.message || 'Invalid landing page snapshot payload.',
            400
          )
        );
      }
      nextSnapshot = normalizeSnapshot(parsed.data);
    } else {
      nextSnapshot = normalizeSnapshot(current?.draft);
    }

    const updated: any = await BookNowLandingPage.findOneAndUpdate(
      { key: 'default' },
      {
        $set: {
          draft: nextSnapshot,
          published: nextSnapshot,
          status: 'published',
          hasUnpublishedChanges: false,
          publishedAt: new Date(),
        },
      },
      { new: true, runValidators: true }
    ).lean();

    res.status(200).json({
      success: true,
      message: 'Book Now landing page published live successfully.',
      data: {
        status: updated.status,
        hasUnpublishedChanges: false,
        publishedAt: updated.publishedAt,
        updatedAt: updated.updatedAt,
        draft: normalizeSnapshot(updated.draft),
        published: normalizeSnapshot(updated.published),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function discardBookNowDraft(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await ensureBookNowInitialized();
    const current: any = await BookNowLandingPage.findOne({ key: 'default' }).lean();
    const publishedSnapshot = normalizeSnapshot(current?.published);

    const updated: any = await BookNowLandingPage.findOneAndUpdate(
      { key: 'default' },
      {
        $set: {
          draft: publishedSnapshot,
          hasUnpublishedChanges: false,
        },
      },
      { new: true }
    ).lean();

    res.status(200).json({
      success: true,
      message: 'Unpublished draft discarded and reset to live version.',
      data: {
        status: updated.status,
        hasUnpublishedChanges: false,
        publishedAt: updated.publishedAt || null,
        updatedAt: updated.updatedAt,
        draft: normalizeSnapshot(updated.draft),
        published: normalizeSnapshot(updated.published),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function uploadBookNowMedia(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { imageData, fileName } = req.body as { imageData: string; fileName?: string };
    const matches = imageData.match(/^data:([A-Za-z0-9/+.-]+);base64,(.+)$/);
    if (!matches) {
      throw new AppError(
        'Invalid image format. Allowed formats: JPG, JPEG, PNG, and WebP.',
        400
      );
    }

    const rawMime = matches[1].toLowerCase();
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(rawMime)) {
      throw new AppError(
        'Unsupported image format. Allowed formats: JPG, JPEG, PNG, and WebP.',
        400
      );
    }

    const buffer = Buffer.from(matches[2], 'base64');
    if (buffer.length === 0) {
      throw new AppError('Uploaded image file is empty.', 400);
    }
    if (buffer.length > MAX_IMAGE_SIZE_BYTES) {
      throw new AppError(
        'Image exceeds the 5 MB maximum upload limit. Please compress or choose a smaller image.',
        400
      );
    }

    const mimeType = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
    const media = await BookNowMedia.create({
      fileName: fileName || 'landing-image.jpg',
      mimeType,
      sizeBytes: buffer.length,
      data: matches[2],
    });

    res.status(201).json({
      success: true,
      message: 'Image uploaded successfully.',
      data: {
        id: String(media._id),
        url: `/api/book-now/media/${media._id}`,
        fileName: media.fileName,
        mimeType: media.mimeType,
        sizeBytes: media.sizeBytes,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getBookNowMediaFile(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id || '');
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Media asset not found.', 404));
    }

    const media: any = await BookNowMedia.findById(id).lean();
    if (!media || !media.data) {
      return next(new AppError('Media asset not found.', 404));
    }

    const buffer = Buffer.from(media.data, 'base64');
    const etag = `"bn-media-${media._id}-${buffer.length}"`;

    res.setHeader('Content-Type', media.mimeType || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('ETag', etag);

    if (req.headers['if-none-match'] === etag) {
      res.status(304).end();
      return;
    }

    res.status(200).send(buffer);
  } catch (err) {
    next(err);
  }
}

export async function deleteBookNowMedia(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id || '');
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid media identifier.', 400));
    }

    const deleted = await BookNowMedia.findByIdAndDelete(id);
    if (!deleted) {
      return next(new AppError('Media asset not found.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Media asset removed.',
    });
  } catch (err) {
    next(err);
  }
}
