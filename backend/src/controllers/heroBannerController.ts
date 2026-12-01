import fs from 'fs';
import path from 'path';
import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { HeroBannerImage } from '../models/HeroBannerImage';
import {
  DEFAULT_HERO_BANNER_SETTINGS,
  HeroBannerSettings,
} from '../models/HeroBannerSettings';
import { AppError } from '../utils/appError';

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const INITIAL_HERO_BANNERS = [
  {
    title: 'Executive Legal & Taxation Chamber',
    altText: 'TaxVat LawAid Executive Legal Chamber in Ramna, Dhaka',
    fileName: 'hero-chamber.jpg',
    fileSizeBytes: 0,
    imageUrl: '/images/hero-chamber.jpg',
    imageData: '',
    imageMimeType: 'image/jpeg',
    objectPosition: 'center center' as const,
    sortOrder: 0,
    isActive: true,
  },
  {
    title: 'Corporate Law & Regulatory Atrium',
    altText: 'TaxVat LawAid Corporate Advisory and RJSC Compliance Suite',
    fileName: 'about-chamber.jpg',
    fileSizeBytes: 0,
    imageUrl: '/images/about-chamber.jpg',
    imageData: '',
    imageMimeType: 'image/jpeg',
    objectPosition: 'center center' as const,
    sortOrder: 1,
    isActive: true,
  },
  {
    title: 'Senior Counsel Consultation Desk',
    altText: 'Private Legal Consultation Desk for Direct Tax, VAT and High Court Briefs',
    fileName: 'counsel-desk.jpg',
    fileSizeBytes: 0,
    imageUrl: '/images/counsel-desk.jpg',
    imageData: '',
    imageMimeType: 'image/jpeg',
    objectPosition: 'center center' as const,
    sortOrder: 2,
    isActive: true,
  },
];

function parseAndValidateBase64Image(base64Str: string): {
  isDataUrl: boolean;
  mimeType: string;
  ext: string;
  buffer?: Buffer;
  staticUrl?: string;
} {
  const matches = base64Str.match(/^data:([A-Za-z0-9/+.-]+);base64,(.+)$/);
  if (!matches) {
    if (base64Str.startsWith('/images/') || base64Str.startsWith('/api/hero-banners/media/')) {
      return {
        isDataUrl: false,
        mimeType: 'image/jpeg',
        ext: 'jpg',
        staticUrl: base64Str,
      };
    }
    throw new AppError(
      'Invalid image format. Please upload a valid JPG, JPEG, PNG, or WebP file.',
      400
    );
  }

  const rawMime = matches[1].toLowerCase();
  let mimeType = '';
  let ext = '';

  if (rawMime === 'image/jpeg' || rawMime === 'image/jpg') {
    mimeType = 'image/jpeg';
    ext = 'jpg';
  } else if (rawMime === 'image/png') {
    mimeType = 'image/png';
    ext = 'png';
  } else if (rawMime === 'image/webp') {
    mimeType = 'image/webp';
    ext = 'webp';
  } else {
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

  return {
    isDataUrl: true,
    mimeType,
    ext,
    buffer,
  };
}

function trySaveLocalUpload(buffer: Buffer, fileName: string): void {
  const dirs = [
    path.resolve(process.cwd(), '../frontend/public/uploads'),
    path.resolve(process.cwd(), 'public/uploads'),
  ];
  for (const dir of dirs) {
    try {
      const parent = path.dirname(dir);
      if (fs.existsSync(parent)) {
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, fileName), buffer);
      }
    } catch {
      // Ignored in read-only serverless environment
    }
  }
}

function sanitizeBanner(doc: any) {
  const { imageData, __v, ...rest } = doc;
  let imageUrl = rest.imageUrl || '';
  if (imageData && rest._id) {
    // Ensure stored images always resolve via MongoDB media stream route
    if (!imageUrl.startsWith('/api/hero-banners/media/')) {
      imageUrl = `/api/hero-banners/media/${rest._id}`;
    }
  }
  return {
    ...rest,
    id: String(rest._id),
    imageUrl: imageUrl || '/images/hero-chamber.jpg',
  };
}

function sanitizeSettings(doc: any) {
  return {
    id: String(doc._id || 'default'),
    sliderEnabled: doc.sliderEnabled ?? DEFAULT_HERO_BANNER_SETTINGS.sliderEnabled,
    autoplayEnabled: doc.autoplayEnabled ?? DEFAULT_HERO_BANNER_SETTINGS.autoplayEnabled,
    transitionInterval: doc.transitionInterval ?? DEFAULT_HERO_BANNER_SETTINGS.transitionInterval,
    transitionEffect: doc.transitionEffect ?? DEFAULT_HERO_BANNER_SETTINGS.transitionEffect,
    zoomEnabled: doc.zoomEnabled ?? DEFAULT_HERO_BANNER_SETTINGS.zoomEnabled,
    overlayOpacity:
      typeof doc.overlayOpacity === 'number'
        ? doc.overlayOpacity
        : DEFAULT_HERO_BANNER_SETTINGS.overlayOpacity,
    showArrows: doc.showArrows ?? DEFAULT_HERO_BANNER_SETTINGS.showArrows,
    showDots: doc.showDots ?? DEFAULT_HERO_BANNER_SETTINGS.showDots,
    pauseOnHover: doc.pauseOnHover ?? DEFAULT_HERO_BANNER_SETTINGS.pauseOnHover,
    updatedAt: doc.updatedAt || new Date(),
  };
}

export async function ensureHeroBannerInitialized() {
  let settings = await HeroBannerSettings.findOne({ key: 'default' }).lean();
  if (!settings) {
    const created = await HeroBannerSettings.findOneAndUpdate(
      { key: 'default' },
      {
        $setOnInsert: {
          key: 'default',
          initialized: true,
          ...DEFAULT_HERO_BANNER_SETTINGS,
        },
      },
      { new: true, upsert: true }
    ).lean();
    settings = created;

    const existingCount = await HeroBannerImage.countDocuments();
    if (existingCount === 0) {
      await HeroBannerImage.insertMany(INITIAL_HERO_BANNERS);
    }
  }
  return settings;
}

export async function getPublicHeroBanners(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const settingsDoc = await ensureHeroBannerInitialized();
    const rawBanners: any[] = await HeroBannerImage.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    const banners = rawBanners.map(sanitizeBanner);
    const settings = sanitizeSettings(settingsDoc);

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).json({
      success: true,
      data: {
        banners,
        settings,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getHeroBannerMedia(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const id = String(rawId || '').trim();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.redirect(302, '/images/hero-chamber.jpg');
      return;
    }

    const banner: any = await HeroBannerImage.findById(id).lean();
    if (!banner) {
      res.redirect(302, '/images/hero-chamber.jpg');
      return;
    }

    if (
      banner.imageData &&
      typeof banner.imageData === 'string' &&
      banner.imageData.startsWith('data:image/')
    ) {
      const matches = banner.imageData.match(/^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/);
      if (matches) {
        const mime = matches[1];
        const buffer = Buffer.from(matches[2], 'base64');
        const etag = `"hero-${id}-${banner.updatedAt ? new Date(banner.updatedAt).getTime() : '1'}"`;

        if (req.headers['if-none-match'] === etag) {
          res.status(304).end();
          return;
        }

        res.setHeader('Content-Type', mime);
        res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
        res.setHeader('ETag', etag);
        res.status(200).send(buffer);
        return;
      }
    }

    const fallback =
      banner.imageUrl && !banner.imageUrl.startsWith('/api/hero-banners/media/')
        ? banner.imageUrl
        : '/images/hero-chamber.jpg';
    res.redirect(302, fallback);
  } catch (err) {
    next(err);
  }
}

export async function getAdminHeroBanners(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const settingsDoc = await ensureHeroBannerInitialized();
    const rawBanners: any[] = await HeroBannerImage.find({})
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).json({
      success: true,
      data: {
        banners: rawBanners.map(sanitizeBanner),
        settings: sanitizeSettings(settingsDoc),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function createHeroBanner(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await ensureHeroBannerInitialized();
    const {
      title = '',
      altText = '',
      fileName = '',
      imageBase64,
      objectPosition = 'center center',
      isActive = true,
      sortOrder,
    } = req.body;

    const parsed = parseAndValidateBase64Image(imageBase64);

    let computedSortOrder = sortOrder;
    if (typeof computedSortOrder !== 'number') {
      const lastBanner: any = await HeroBannerImage.findOne({})
        .sort({ sortOrder: -1 })
        .select('sortOrder')
        .lean();
      computedSortOrder = lastBanner ? (lastBanner.sortOrder ?? 0) + 1 : 0;
    }

    const safeFileName =
      fileName?.trim() ||
      `hero-banner-${Date.now()}.${parsed.ext}`;

    const created = await HeroBannerImage.create({
      title: title.trim(),
      altText: altText.trim() || title.trim() || 'TaxVat LawAid Chamber Showcase',
      fileName: safeFileName,
      fileSizeBytes: parsed.buffer ? parsed.buffer.length : 0,
      imageUrl: parsed.staticUrl || '',
      imageData: parsed.isDataUrl ? imageBase64 : '',
      imageMimeType: parsed.mimeType,
      objectPosition,
      sortOrder: computedSortOrder,
      isActive: Boolean(isActive),
    });

    if (parsed.isDataUrl && parsed.buffer) {
      const version = Date.now();
      created.imageUrl = `/api/hero-banners/media/${created._id}?v=${version}`;
      await created.save();
      trySaveLocalUpload(parsed.buffer, `hero-${created._id}.${parsed.ext}`);
    }

    res.status(201).json({
      success: true,
      message: 'Hero banner image added successfully.',
      data: sanitizeBanner(created.toObject()),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateHeroBanner(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const existing = await HeroBannerImage.findById(id);
    if (!existing) {
      return next(new AppError('Hero banner image not found', 404));
    }

    const updates: Record<string, unknown> = {};
    const {
      title,
      altText,
      fileName,
      imageBase64,
      objectPosition,
      isActive,
      sortOrder,
    } = req.body;

    if (typeof title === 'string') updates.title = title.trim();
    if (typeof altText === 'string') updates.altText = altText.trim();
    if (typeof fileName === 'string' && fileName.trim()) updates.fileName = fileName.trim();
    if (typeof objectPosition === 'string') updates.objectPosition = objectPosition;
    if (typeof isActive === 'boolean') updates.isActive = isActive;
    if (typeof sortOrder === 'number') updates.sortOrder = sortOrder;

    if (typeof imageBase64 === 'string' && imageBase64.startsWith('data:image/')) {
      const parsed = parseAndValidateBase64Image(imageBase64);
      updates.imageData = imageBase64;
      updates.imageMimeType = parsed.mimeType;
      updates.fileSizeBytes = parsed.buffer ? parsed.buffer.length : 0;
      updates.imageUrl = `/api/hero-banners/media/${id}?v=${Date.now()}`;
      if (!updates.fileName && fileName) {
        updates.fileName = fileName.trim();
      } else if (!updates.fileName) {
        updates.fileName = `hero-banner-${Date.now()}.${parsed.ext}`;
      }
      if (parsed.buffer) {
        trySaveLocalUpload(parsed.buffer, `hero-${id}.${parsed.ext}`);
      }
    }

    const updated = await HeroBannerImage.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    res.status(200).json({
      success: true,
      message: 'Hero banner updated successfully.',
      data: sanitizeBanner(updated),
    });
  } catch (err) {
    next(err);
  }
}

export async function reorderHeroBanners(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { orderedIds } = req.body as { orderedIds: string[] };

    const bulkOps = orderedIds.map((bannerId, index) => ({
      updateOne: {
        filter: { _id: new mongoose.Types.ObjectId(bannerId) },
        update: { $set: { sortOrder: index } },
      },
    }));

    if (bulkOps.length > 0) {
      await HeroBannerImage.bulkWrite(bulkOps);
    }

    const updatedBanners: any[] = await HeroBannerImage.find({})
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    res.status(200).json({
      success: true,
      message: 'Banner order updated successfully.',
      data: updatedBanners.map(sanitizeBanner),
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteHeroBanner(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deleted = await HeroBannerImage.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return next(new AppError('Hero banner image not found', 404));
    }

    // Re-normalize remaining sort orders
    const remaining: any[] = await HeroBannerImage.find({})
      .sort({ sortOrder: 1, createdAt: 1 })
      .select('_id')
      .lean();

    if (remaining.length > 0) {
      await HeroBannerImage.bulkWrite(
        remaining.map((doc, idx) => ({
          updateOne: {
            filter: { _id: doc._id },
            update: { $set: { sortOrder: idx } },
          },
        }))
      );
    }

    res.status(200).json({
      success: true,
      message: 'Hero banner image deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminHeroBannerSettings(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const settingsDoc = await ensureHeroBannerInitialized();
    res.status(200).json({
      success: true,
      data: sanitizeSettings(settingsDoc),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateHeroBannerSettings(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await ensureHeroBannerInitialized();
    const updated = await HeroBannerSettings.findOneAndUpdate(
      { key: 'default' },
      { $set: req.body },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    res.status(200).json({
      success: true,
      message: 'Hero slider settings saved successfully.',
      data: sanitizeSettings(updated),
    });
  } catch (err) {
    next(err);
  }
}

export async function resetHeroBannerSettings(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const updated = await HeroBannerSettings.findOneAndUpdate(
      { key: 'default' },
      {
        $set: {
          initialized: true,
          ...DEFAULT_HERO_BANNER_SETTINGS,
        },
      },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    res.status(200).json({
      success: true,
      message: 'Hero slider settings reset to defaults.',
      data: sanitizeSettings(updated),
    });
  } catch (err) {
    next(err);
  }
}
