import fs from 'fs';
import path from 'path';
import { NextFunction, Request, Response } from 'express';
import { SiteImage } from '../models/SiteImage';
import { WebsiteContent } from '../models/WebsiteContent';
import { AppError } from '../utils/appError';

export const DEFAULT_SITE_IMAGES = [
  // --- MAIN WEBSITE IMAGES ---
  {
    sectionKey: 'heroSection',
    sectionTitle: 'Homepage — Hero Architectural Background',
    category: 'main_website' as const,
    page: 'Homepage',
    description:
      'High-resolution executive chamber background displayed in the Main Website Hero header section with ambient lighting gradient overlay.',
    recommendedDimensions: '1920x1080 px (16:9 Landscape, Max 5MB)',
    defaultUrl: '/images/hero-chamber.jpg',
    currentUrl: '/images/hero-chamber.jpg',
  },
  {
    sectionKey: 'aboutSection',
    sectionTitle: 'Homepage & About — Legal Chamber Atrium',
    category: 'main_website' as const,
    page: 'Homepage / About',
    description:
      'Architectural photography shown in the About Us section and Firm Overview card.',
    recommendedDimensions: '1200x900 px (4:3 Ratio, Max 5MB)',
    defaultUrl: '/images/about-chamber.jpg',
    currentUrl: '/images/about-chamber.jpg',
  },
  {
    sectionKey: 'counselProfile',
    sectionTitle: 'Homepage & About — Lead Counsel Desk & Portrait',
    category: 'main_website' as const,
    page: 'Homepage / Lead Counsel',
    description:
      'Portrait and chamber work environment photography for Lead Counsel Advocate Hossain Ahmed (Khan).',
    recommendedDimensions: '800x1000 px (3:4 Portrait, Max 5MB)',
    defaultUrl: '/images/counsel-desk.jpg',
    currentUrl: '/images/counsel-desk.jpg',
  },
  {
    sectionKey: 'aboutVisionBanner',
    sectionTitle: 'About Page — Vision & Strategic Leadership Banner',
    category: 'main_website' as const,
    page: 'About Us Page',
    description:
      'Chamber photography displayed in the Institutional Vision and Firm Mission container.',
    recommendedDimensions: '1600x900 px (16:9 Landscape, Max 5MB)',
    defaultUrl: '/images/about-chamber.jpg',
    currentUrl: '/images/about-chamber.jpg',
  },
  {
    sectionKey: 'servicesBanner',
    sectionTitle: 'Services Page — Practice Areas Editorial Banner',
    category: 'main_website' as const,
    page: 'Services Explorer',
    description:
      'Chamber background header displayed across the 20 practice divisions directory and service detail pages.',
    recommendedDimensions: '1920x800 px (Panoramic, Max 5MB)',
    defaultUrl: '/images/hero-chamber.jpg',
    currentUrl: '/images/hero-chamber.jpg',
  },
  {
    sectionKey: 'bookingChamber',
    sectionTitle: 'Booking Page — Client Intake & Chamber Desk Visual',
    category: 'main_website' as const,
    page: 'Booking & Scheduling',
    description:
      'Chamber consultation environment visual shown alongside the 30-minute booking calendar desk.',
    recommendedDimensions: '1200x900 px (4:3 Ratio, Max 5MB)',
    defaultUrl: '/images/counsel-desk.jpg',
    currentUrl: '/images/counsel-desk.jpg',
  },
  {
    sectionKey: 'contactChamber',
    sectionTitle: 'Contact Page — Ramna Chamber Headquarters Visual',
    category: 'main_website' as const,
    page: 'Contact & Directions',
    description:
      'Chamber reception and consultation room visual displayed on the Ramna, Dhaka contact information page.',
    recommendedDimensions: '1200x900 px (4:3 Ratio, Max 5MB)',
    defaultUrl: '/images/about-chamber.jpg',
    currentUrl: '/images/about-chamber.jpg',
  },

  // --- BRANDING & LOGOS ---
  {
    sectionKey: 'websiteLogo',
    sectionTitle: 'Main Website — Official TaxVat LawAid Logo',
    category: 'branding' as const,
    page: 'Global Header & Footer',
    description:
      'Primary corporate brand insignia displayed on the Main Website Navbar header and Footer.',
    recommendedDimensions: 'Vector SVG or Transparent PNG (approx 300x80 px)',
    defaultUrl: '/images/taxvat-logo.svg',
    currentUrl: '/images/taxvat-logo.svg',
  },
  {
    sectionKey: 'mainOgPreview',
    sectionTitle: 'Main Website — WhatsApp & Social Share Preview Card',
    category: 'branding' as const,
    page: 'Global Social Preview',
    description:
      'High-definition 1200x630 branded card displayed when sharing the Main Website link on WhatsApp, Facebook, or LinkedIn.',
    recommendedDimensions: '1200x630 px (1.91:1 Ratio PNG, Max 1MB)',
    defaultUrl: '/images/taxvat-og-preview.png',
    currentUrl: '/images/taxvat-og-preview.png',
  },
  {
    sectionKey: 'mainFavicon',
    sectionTitle: 'Main Website — Browser Favicon & Tab Icon',
    category: 'branding' as const,
    page: 'Global Browser Tab',
    description:
      'High-contrast circular scales emblem displayed in browser tabs and bookmarks bar.',
    recommendedDimensions: '32x32 or 48x48 px (PNG / ICO)',
    defaultUrl: '/images/taxvat-favicon-32.png',
    currentUrl: '/images/taxvat-favicon-32.png',
  },

  // --- LANDING PAGE IMAGES ---
  {
    sectionKey: 'landingHeroChamber',
    sectionTitle: 'Landing Page — Hero Section Chamber Desk Card',
    category: 'landing_page' as const,
    page: 'Landing Page Hero',
    description:
      'Executive chamber desk and scale photo featured prominently in the Landing Page Hero right visual card.',
    recommendedDimensions: '1200x900 px (4:3 Ratio, Max 5MB)',
    defaultUrl: '/images/hero-legal-chamber.jpg',
    currentUrl: '/images/hero-legal-chamber.jpg',
  },
  {
    sectionKey: 'landingConsultationRoom',
    sectionTitle: 'Landing Page — Lead Counsel & Consultation Room',
    category: 'landing_page' as const,
    page: 'Landing Page Lead Counsel',
    description:
      'Executive consultation room photo displayed in the Lead Counsel profile and chamber credentials container.',
    recommendedDimensions: '1200x900 px (4:3 Ratio, Max 5MB)',
    defaultUrl: '/images/chamber-consultation-room.jpg',
    currentUrl: '/images/chamber-consultation-room.jpg',
  },
  {
    sectionKey: 'landingBrandLogo',
    sectionTitle: 'Landing Page — Official Brand Logo & Badge',
    category: 'landing_page' as const,
    page: 'Landing Page Header',
    description:
      'High-resolution corporate emblem displayed in the sticky header and mobile navigation drawer.',
    recommendedDimensions: 'Transparent PNG or SVG (approx 400x120 px)',
    defaultUrl: '/images/taxvat-lawaid-logo.png',
    currentUrl: '/images/taxvat-lawaid-logo.png',
  },
  {
    sectionKey: 'landingOgPreview',
    sectionTitle: 'Landing Page — Social Share & WhatsApp Thumbnail Card',
    category: 'landing_page' as const,
    page: 'Landing Page Social',
    description:
      'Dedicated social preview card used for the landing page when shared across messaging platforms.',
    recommendedDimensions: '1200x630 px (1.91:1 Ratio PNG, Max 1MB)',
    defaultUrl: '/images/taxvat-og-preview.png',
    currentUrl: '/images/taxvat-og-preview.png',
  },
];

export async function getPublicSiteImages(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const images = await SiteImage.find().lean();
    const imageMap: Record<string, string> = {};
    for (const img of images) {
      imageMap[img.sectionKey] = img.currentUrl;
    }

    res.status(200).json({
      success: true,
      data: images,
      map: imageMap,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminSiteImages(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Ensure default images exist and are updated with latest metadata
    for (const def of DEFAULT_SITE_IMAGES) {
      const exists = await SiteImage.findOne({ sectionKey: def.sectionKey });
      if (!exists) {
        await SiteImage.create(def);
      } else {
        await SiteImage.updateOne(
          { sectionKey: def.sectionKey },
          {
            $set: {
              sectionTitle: def.sectionTitle,
              page: def.page,
              category: def.category,
              description: def.description,
              recommendedDimensions: def.recommendedDimensions,
              defaultUrl: def.defaultUrl,
            },
          }
        );
      }
    }

    const images = await SiteImage.find().sort({ category: 1, createdAt: 1 }).lean();
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).json({
      success: true,
      data: images,
    });
  } catch (err) {
    next(err);
  }
}

export async function uploadSiteImage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { sectionKey, imageBase64, fileName } = req.body as {
      sectionKey: string;
      imageBase64: string;
      fileName?: string;
    };

    if (!sectionKey || !imageBase64) {
      return next(new AppError('Section key and image data are required.', 400));
    }

    // Match data URI pattern
    const matches = imageBase64.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!matches) {
      return next(
        new AppError('Invalid image format. Expected Base64 data URL (JPEG, PNG, WebP, or SVG).', 400)
      );
    }

    const rawSubtype = matches[1].toLowerCase();
    let ext = 'jpg';
    if (rawSubtype.includes('png')) ext = 'png';
    else if (rawSubtype.includes('webp')) ext = 'webp';
    else if (rawSubtype.includes('svg')) ext = 'svg';
    else if (rawSubtype.includes('jpeg') || rawSubtype.includes('jpg')) ext = 'jpg';
    else {
      return next(new AppError('Unsupported image type. Use JPG, PNG, WebP, or SVG.', 400));
    }

    const buffer = Buffer.from(matches[2], 'base64');
    const maxSizeInBytes = 5 * 1024 * 1024; // 5 MB
    if (buffer.length > maxSizeInBytes) {
      return next(new AppError('Image size exceeds 5MB limit. Please upload a smaller image.', 400));
    }

    // Safe sanitized filename
    const cleanSection = sectionKey.replace(/[^a-zA-Z0-9_-]/g, '');
    const timestamp = Date.now();
    const generatedFileName = `${cleanSection}-${timestamp}.${ext}`;
    const mimeType = `image/${rawSubtype === 'jpg' ? 'jpeg' : rawSubtype}`;

    // Target upload locations (for local dev support):
    const frontendUploadDir = path.resolve(process.cwd(), '../frontend/public/uploads');
    const backendUploadDir = path.resolve(process.cwd(), 'public/uploads');
    const landingUploadDirs = [
      path.resolve(process.cwd(), '../../www.taxvatlawaid.com.landingpage/public/uploads'),
      path.resolve(process.cwd(), '../www.taxvatlawaid.com.landingpage/public/uploads'),
    ];

    const allUploadDirs = [frontendUploadDir, backendUploadDir, ...landingUploadDirs];

    // Create directories if missing and write buffer
    for (const dir of allUploadDirs) {
      try {
        const parentDir = path.dirname(dir);
        if (fs.existsSync(parentDir)) {
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
          const targetFilePath = path.join(dir, generatedFileName);
          fs.writeFileSync(targetFilePath, buffer);
        }
      } catch (err) {
        // Ignored in serverless read-only filesystem
      }
    }

    // Permanent, serverless-safe URL served directly from MongoDB Atlas!
    const permanentUrl = `/api/site-images/file/${cleanSection}?v=${timestamp}`;

    // Update SiteImage collection with permanent Base64 image data in MongoDB
    const updatedImage = await SiteImage.findOneAndUpdate(
      { sectionKey },
      {
        $set: {
          currentUrl: permanentUrl,
          imageData: imageBase64,
          mimeType,
          updatedAt: new Date(),
        },
      },
      { new: true, upsert: true }
    );

    // Sync to WebsiteContent images map
    await WebsiteContent.findOneAndUpdate(
      { key: 'default' },
      {
        $set: {
          [`images.${sectionKey}`]: permanentUrl,
        },
      },
      { new: true, upsert: true }
    );

    res.status(200).json({
      success: true,
      message: 'Image uploaded and updated successfully.',
      data: updatedImage,
      url: permanentUrl,
    });
  } catch (err) {
    next(err);
  }
}

export async function resetSiteImage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { sectionKey } = req.body as { sectionKey: string };
    const defaultItem = DEFAULT_SITE_IMAGES.find((d) => d.sectionKey === sectionKey);

    const defaultUrl = defaultItem ? defaultItem.defaultUrl : '/images/hero-chamber.jpg';

    const updated = await SiteImage.findOneAndUpdate(
      { sectionKey },
      {
        $set: {
          currentUrl: defaultUrl,
          imageData: '',
          updatedAt: new Date(),
        },
      },
      { new: true, upsert: true }
    );

    await WebsiteContent.findOneAndUpdate(
      { key: 'default' },
      {
        $set: {
          [`images.${sectionKey}`]: defaultUrl,
        },
      }
    );

    res.status(200).json({
      success: true,
      message: 'Section image reset to default original.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function getSiteImageFile(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const sectionKey = Array.isArray(req.params.sectionKey) ? req.params.sectionKey[0] : req.params.sectionKey;
    const cleanKey = String(sectionKey || '').split('.')[0];
    const image: any = await SiteImage.findOne({ sectionKey: cleanKey }).lean();

    if (image?.imageData && typeof image.imageData === 'string' && image.imageData.startsWith('data:image/')) {
      const matches = image.imageData.match(/^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/);
      if (matches) {
        const mime = matches[1];
        const buffer = Buffer.from(matches[2], 'base64');
        const etag = `"${cleanKey}-${image.updatedAt ? new Date(image.updatedAt).getTime() : '1'}"`;

        const ifNoneMatch = req.headers['if-none-match'];
        if (ifNoneMatch === etag) {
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

    // Default image redirect if not customized
    const defaultUrl = image?.defaultUrl || '/images/hero-chamber.jpg';
    res.redirect(302, defaultUrl);
  } catch (err) {
    next(err);
  }
}

export async function getUploadFile(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const filenameParam = Array.isArray(req.params.filename) ? req.params.filename[0] : req.params.filename;
    const filename = String(filenameParam || '');

    // Check local filesystem first if running with disk access
    const frontendUploadDir = path.resolve(process.cwd(), '../frontend/public/uploads');
    const backendUploadDir = path.resolve(process.cwd(), 'public/uploads');
    for (const dir of [frontendUploadDir, backendUploadDir]) {
      const filePath = path.join(dir, filename);
      if (fs.existsSync(filePath)) {
        res.sendFile(filePath);
        return;
      }
    }

    // Fallback: extract sectionKey prefix before dash (e.g. heroSection-1795...jpg -> heroSection)
    const sectionKey = filename.split('-')[0].split('.')[0];
    const image: any = await SiteImage.findOne({ sectionKey }).lean();
    if (image?.imageData && typeof image.imageData === 'string' && image.imageData.startsWith('data:image/')) {
      const matches = image.imageData.match(/^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/);
      if (matches) {
        const mime = matches[1];
        const buffer = Buffer.from(matches[2], 'base64');
        res.setHeader('Content-Type', mime);
        res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
        res.status(200).send(buffer);
        return;
      }
    }

    // Default image redirect
    const defaultUrl = image?.defaultUrl || '/images/hero-chamber.jpg';
    res.redirect(302, defaultUrl);
  } catch (err) {
    next(err);
  }
}
