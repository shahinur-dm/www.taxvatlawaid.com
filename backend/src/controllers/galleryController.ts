import fs from 'fs';
import path from 'path';
import { NextFunction, Request, Response } from 'express';
import { GalleryItem } from '../models/GalleryItem';
import { AppError } from '../utils/appError';

export const INITIAL_GALLERY_ITEMS = [
  {
    title: 'TaxVat LawAid Main Chamber, Eastern Mansion',
    type: 'photo' as const,
    mediaUrl: '/images/about-chamber.jpg',
    thumbnailUrl: '/images/about-chamber.jpg',
    caption: 'Executive consultation lounge and legal research suite at Eastern Mansion, Ramna, Dhaka.',
    category: 'Chamber & Facilities',
    displayOrder: 1,
    isPublished: true,
  },
  {
    title: 'Senior Counsel Conference & Client Consultation Desk',
    type: 'photo' as const,
    mediaUrl: '/images/counsel-desk.jpg',
    thumbnailUrl: '/images/counsel-desk.jpg',
    caption: 'Private chamber consultation desk for direct tax, VAT, and corporate transaction vetting.',
    category: 'Client Consultations',
    displayOrder: 2,
    isPublished: true,
  },
  {
    title: 'Corporate Legal Library & Statutory Documentation Center',
    type: 'photo' as const,
    mediaUrl: '/images/hero-chamber.jpg',
    thumbnailUrl: '/images/hero-chamber.jpg',
    caption: 'Comprehensive Bangladesh gazette archives, DLR law reports, and taxation case law collection.',
    category: 'Chamber & Facilities',
    displayOrder: 3,
    isPublished: true,
  },
  {
    title: 'Appellate Tribunal & High Court Case Strategy Sessions',
    type: 'photo' as const,
    mediaUrl: '/images/about-chamber.jpg',
    thumbnailUrl: '/images/about-chamber.jpg',
    caption: 'Senior associates and legal researchers conducting evidence analysis for writ petitions.',
    category: 'Hearings & Advocacy',
    displayOrder: 4,
    isPublished: true,
  },
  {
    title: 'Understanding Corporate Tax Law & NBR Assessment in Bangladesh',
    type: 'video' as const,
    mediaUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnailUrl: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
    caption: 'Overview of income tax return filings, audit notices, and appellate remedies for corporations.',
    category: 'Legal Seminars',
    displayOrder: 5,
    isPublished: true,
  },
  {
    title: 'VAT & Mushak Compliance: Practical Guidance for Importers & Businesses',
    type: 'video' as const,
    mediaUrl: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
    youtubeUrl: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
    thumbnailUrl: 'https://img.youtube.com/vi/jNQXAC9IVRw/hqdefault.jpg',
    caption: 'Key guidelines on VAT withholding (VDS), input tax credit, and Mushak register maintenance.',
    category: 'Legal Seminars',
    displayOrder: 6,
    isPublished: true,
  },
];

// Helper: Extract YouTube ID
export function getYouTubeId(url: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

// Helper: Save Base64 image
function saveBase64Image(base64Str: string, prefix = 'gallery'): string {
  const matches = base64Str.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
  if (!matches) {
    if (
      base64Str.startsWith('/uploads/') ||
      base64Str.startsWith('/images/') ||
      base64Str.startsWith('http')
    ) {
      return base64Str;
    }
    throw new AppError('Invalid image data format. Expected Base64 data URL.', 400);
  }

  const rawSubtype = matches[1].toLowerCase();
  let ext = 'jpg';
  if (rawSubtype.includes('png')) ext = 'png';
  else if (rawSubtype.includes('webp')) ext = 'webp';
  else if (rawSubtype.includes('svg')) ext = 'svg';

  const buffer = Buffer.from(matches[2], 'base64');
  const fileName = `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${ext}`;

  const frontendUploadDir = path.resolve(process.cwd(), '../frontend/public/uploads');
  const backendUploadDir = path.resolve(process.cwd(), 'public/uploads');
  const landingUploadDir = path.resolve(
    process.cwd(),
    '../../www.taxvatlawaid.com.landingpage/public/uploads'
  );

  for (const dir of [frontendUploadDir, backendUploadDir, landingUploadDir]) {
    try {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, fileName), buffer);
    } catch {
      // Ignored for directories outside current workspace
    }
  }

  return `/uploads/${fileName}`;
}

export async function getPublicGalleryItems(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const count = await GalleryItem.countDocuments();
    if (count === 0) {
      await GalleryItem.insertMany(INITIAL_GALLERY_ITEMS);
    }

    const { type, category } = req.query as { type?: string; category?: string };
    const query: Record<string, unknown> = { isPublished: true };

    if (type && (type === 'photo' || type === 'video')) {
      query.type = type;
    }
    if (category && category.trim()) {
      query.category = category.trim();
    }

    const rawItems: any[] = await GalleryItem.find(query)
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    const items = rawItems.map((item) => {
      let mediaUrl = item.mediaUrl;
      let thumbnailUrl = item.thumbnailUrl;
      if (item.type === 'photo' && item.mediaData) {
        mediaUrl = `/api/gallery/media/${item._id}`;
        thumbnailUrl = mediaUrl;
      } else if (item.type === 'photo' && (!mediaUrl || mediaUrl.startsWith('/uploads/'))) {
        mediaUrl = '/images/about-chamber.jpg';
        thumbnailUrl = mediaUrl;
      }
      const { mediaData, ...rest } = item;
      return {
        ...rest,
        mediaUrl: mediaUrl || '/images/about-chamber.jpg',
        thumbnailUrl: thumbnailUrl || mediaUrl || '/images/about-chamber.jpg',
      };
    });

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).json({
      success: true,
      data: items,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminGalleryItems(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const count = await GalleryItem.countDocuments();
    if (count === 0) {
      await GalleryItem.insertMany(INITIAL_GALLERY_ITEMS);
    }

    const { search, type, category, status } = req.query as {
      search?: string;
      type?: string;
      category?: string;
      status?: string;
    };

    const query: Record<string, unknown> = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ title: regex }, { caption: regex }, { category: regex }];
    }

    if (type && (type === 'photo' || type === 'video')) {
      query.type = type;
    }

    if (category && category.trim()) {
      query.category = category.trim();
    }

    if (status === 'published') query.isPublished = true;
    else if (status === 'draft') query.isPublished = false;

    const rawItems: any[] = await GalleryItem.find(query)
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    const items = rawItems.map((item) => {
      let mediaUrl = item.mediaUrl;
      let thumbnailUrl = item.thumbnailUrl;
      if (item.type === 'photo' && item.mediaData) {
        mediaUrl = `/api/gallery/media/${item._id}`;
        thumbnailUrl = mediaUrl;
      } else if (item.type === 'photo' && (!mediaUrl || mediaUrl.startsWith('/uploads/'))) {
        mediaUrl = '/images/about-chamber.jpg';
        thumbnailUrl = mediaUrl;
      }
      const { mediaData, ...rest } = item;
      return {
        ...rest,
        mediaUrl: mediaUrl || '/images/about-chamber.jpg',
        thumbnailUrl: thumbnailUrl || mediaUrl || '/images/about-chamber.jpg',
      };
    });

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).json({
      success: true,
      data: items,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminGalleryItemById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const item = await GalleryItem.findById(req.params.id);
    if (!item) {
      return next(new AppError('Gallery item not found', 404));
    }
    res.status(200).json({
      success: true,
      data: item,
    });
  } catch (err) {
    next(err);
  }
}

export async function createGalleryItem(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = req.body;
    if (!data.title) {
      return next(new AppError('Title is required for gallery item.', 400));
    }

    const type = data.type === 'video' ? 'video' : 'photo';
    let mediaUrl = data.mediaUrl || '';
    let thumbnailUrl = data.thumbnailUrl || '';
    let youtubeUrl = data.youtubeUrl || '';
    let mediaData = '';
    let mediaMimeType = '';

    if (type === 'video') {
      if (!youtubeUrl && mediaUrl) {
        youtubeUrl = mediaUrl;
      }
      const ytid = getYouTubeId(youtubeUrl);
      if (ytid && !thumbnailUrl) {
        thumbnailUrl = `https://img.youtube.com/vi/${ytid}/hqdefault.jpg`;
      }
      mediaUrl = youtubeUrl;
    } else {
      // Photo type
      const incomingPhoto = (data.mediaUrl && data.mediaUrl.startsWith('data:image/'))
        ? data.mediaUrl
        : (data.thumbnailUrl && data.thumbnailUrl.startsWith('data:image/'))
        ? data.thumbnailUrl
        : '';

      if (incomingPhoto) {
        mediaData = incomingPhoto;
        const matches = incomingPhoto.match(/^data:([a-zA-Z0-9/+.-]+);base64,/);
        mediaMimeType = matches ? matches[1] : 'image/jpeg';
        try {
          mediaUrl = saveBase64Image(incomingPhoto, 'gallery-photo');
          thumbnailUrl = mediaUrl;
        } catch {
          // ignore disk save failure on serverless
        }
      }
    }

    const newItem = await GalleryItem.create({
      title: data.title.trim(),
      type,
      mediaUrl,
      thumbnailUrl: thumbnailUrl || mediaUrl,
      youtubeUrl,
      mediaData,
      mediaMimeType,
      caption: data.caption ? data.caption.trim() : '',
      category: data.category ? data.category.trim() : 'Chamber & Practice',
      displayOrder: typeof data.displayOrder === 'number' ? data.displayOrder : 0,
      isPublished: data.isPublished !== false,
    });

    if (type === 'photo' && mediaData) {
      newItem.mediaUrl = `/api/gallery/media/${newItem._id}?v=${Date.now()}`;
      newItem.thumbnailUrl = newItem.mediaUrl;
      await newItem.save();
    }

    res.status(201).json({
      success: true,
      message: 'Gallery item created successfully.',
      data: newItem,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateGalleryItem(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const data = req.body;

    const existing = await GalleryItem.findById(id);
    if (!existing) {
      return next(new AppError('Gallery item not found', 404));
    }

    if (data.type === 'video' || existing.type === 'video') {
      if (data.youtubeUrl) {
        const ytid = getYouTubeId(data.youtubeUrl);
        if (ytid && (!data.thumbnailUrl || data.thumbnailUrl.includes('img.youtube.com'))) {
          data.thumbnailUrl = `https://img.youtube.com/vi/${ytid}/hqdefault.jpg`;
        }
        data.mediaUrl = data.youtubeUrl;
      }
    }

    // Handle uploaded photo
    const incomingPhoto = (data.mediaUrl && data.mediaUrl.startsWith('data:image/'))
      ? data.mediaUrl
      : (data.thumbnailUrl && data.thumbnailUrl.startsWith('data:image/'))
      ? data.thumbnailUrl
      : '';

    if (incomingPhoto) {
      data.mediaData = incomingPhoto;
      const matches = incomingPhoto.match(/^data:([a-zA-Z0-9/+.-]+);base64,/);
      data.mediaMimeType = matches ? matches[1] : 'image/jpeg';
      data.mediaUrl = `/api/gallery/media/${id}?v=${Date.now()}`;
      data.thumbnailUrl = data.mediaUrl;
      try {
        saveBase64Image(incomingPhoto, 'gallery-photo');
      } catch {
        // ignore disk save error on serverless
      }
    } else {
      delete data.mediaData;
      delete data.mediaMimeType;
      if (!data.mediaUrl && existing.mediaUrl) {
        data.mediaUrl = existing.mediaUrl;
      }
      if (!data.thumbnailUrl && existing.thumbnailUrl) {
        data.thumbnailUrl = existing.thumbnailUrl;
      }
    }

    const updated = await GalleryItem.findByIdAndUpdate(id, { $set: data }, { new: true });

    res.status(200).json({
      success: true,
      message: 'Gallery item updated successfully.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicGalleryMedia(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const id = String(idParam || '');
    const item: any = await GalleryItem.findById(id).lean();

    if (item?.mediaData && typeof item.mediaData === 'string' && item.mediaData.startsWith('data:image/')) {
      const matches = item.mediaData.match(/^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/);
      if (matches) {
        const mime = matches[1];
        const buffer = Buffer.from(matches[2], 'base64');
        res.setHeader('Content-Type', mime);
        res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
        res.status(200).send(buffer);
        return;
      }
    }

    res.redirect(302, item?.mediaUrl && !item.mediaUrl.startsWith('/uploads/') ? item.mediaUrl : '/images/about-chamber.jpg');
  } catch (err) {
    next(err);
  }
}

export async function deleteGalleryItem(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deleted = await GalleryItem.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return next(new AppError('Gallery item not found', 404));
    }
    res.status(200).json({
      success: true,
      message: 'Gallery item removed successfully.',
    });
  } catch (err) {
    next(err);
  }
}
