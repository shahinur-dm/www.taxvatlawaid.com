import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { NavigationItem, NavigationMeta } from '../models/NavigationItem';
import { AppError } from '../utils/appError';

export const DEFAULT_NAVIGATION_ITEMS = [
  {
    label: 'Home',
    url: '/',
    linkType: 'internal' as const,
    openInNewTab: false,
    isActive: true,
    showInDesktop: true,
    showInMobile: true,
    isDropdown: false,
    useServicesDropdown: false,
    children: [],
    sortOrder: 0,
  },
  {
    label: 'About Us',
    url: '/about',
    linkType: 'internal' as const,
    openInNewTab: false,
    isActive: true,
    showInDesktop: true,
    showInMobile: true,
    isDropdown: false,
    useServicesDropdown: false,
    children: [],
    sortOrder: 1,
  },
  {
    label: 'Practice Areas',
    url: '/services',
    linkType: 'dropdown' as const,
    openInNewTab: false,
    isActive: true,
    showInDesktop: true,
    showInMobile: true,
    isDropdown: true,
    useServicesDropdown: true,
    children: [],
    sortOrder: 2,
  },
  {
    label: 'Our Services',
    url: '/services',
    linkType: 'internal' as const,
    openInNewTab: false,
    isActive: true,
    showInDesktop: true,
    showInMobile: true,
    isDropdown: false,
    useServicesDropdown: false,
    children: [],
    sortOrder: 3,
  },
  {
    label: 'Our Process',
    url: '/#process',
    linkType: 'internal' as const,
    openInNewTab: false,
    isActive: true,
    showInDesktop: true,
    showInMobile: true,
    isDropdown: false,
    useServicesDropdown: false,
    children: [],
    sortOrder: 4,
  },
  {
    label: 'Blog',
    url: '/blog',
    linkType: 'internal' as const,
    openInNewTab: false,
    isActive: true,
    showInDesktop: true,
    showInMobile: true,
    isDropdown: false,
    useServicesDropdown: false,
    children: [],
    sortOrder: 5,
  },
  {
    label: 'FAQ',
    url: '/#faq',
    linkType: 'internal' as const,
    openInNewTab: false,
    isActive: true,
    showInDesktop: true,
    showInMobile: true,
    isDropdown: false,
    useServicesDropdown: false,
    children: [],
    sortOrder: 6,
  },
  {
    label: 'Contact',
    url: '/contact',
    linkType: 'internal' as const,
    openInNewTab: false,
    isActive: true,
    showInDesktop: true,
    showInMobile: true,
    isDropdown: false,
    useServicesDropdown: false,
    children: [],
    sortOrder: 7,
  },
];

let navInitPromise: Promise<void> | null = null;

async function deduplicateSeededNavigationItems(): Promise<void> {
  const claimed = await NavigationMeta.findOneAndUpdate(
    { key: 'default', dedupedRace: { $ne: true } },
    { $set: { dedupedRace: true } }
  ).lean();

  if (!claimed) return;

  const allItems: any[] = await NavigationItem.find({})
    .sort({ createdAt: 1, _id: 1 })
    .lean();

  const defaultKeys = new Set(
    DEFAULT_NAVIGATION_ITEMS.map((d) => `${d.label}::${d.url}::${d.sortOrder}`)
  );
  const seen = new Map<string, number>();
  const duplicateIds: mongoose.Types.ObjectId[] = [];

  for (const item of allItems) {
    const key = `${item.label}::${item.url}::${item.sortOrder}`;
    if (!defaultKeys.has(key)) continue;
    const createdMs = item.createdAt ? new Date(item.createdAt).getTime() : 0;
    const firstMs = seen.get(key);
    if (firstMs === undefined) {
      seen.set(key, createdMs);
    } else if (Math.abs(createdMs - firstMs) < 60_000) {
      duplicateIds.push(item._id);
    }
  }

  if (duplicateIds.length > 0) {
    await NavigationItem.deleteMany({ _id: { $in: duplicateIds } });
  }
}

export async function ensureNavigationInitialized(): Promise<void> {
  if (navInitPromise) {
    return navInitPromise;
  }

  navInitPromise = (async () => {
    const existingMeta: any = await NavigationMeta.findOne({ key: 'default' }).lean();
    if (!existingMeta) {
      let claimed = false;
      try {
        await NavigationMeta.create({ key: 'default', initialized: true, dedupedRace: true });
        claimed = true;
      } catch (err: any) {
        if (err?.code !== 11000) {
          throw err;
        }
      }

      if (claimed) {
        const count = await NavigationItem.countDocuments();
        if (count === 0) {
          await NavigationItem.insertMany(DEFAULT_NAVIGATION_ITEMS);
        }
      } else {
        // Wait briefly for the sibling request that won the lock to finish insertMany
        for (let attempt = 0; attempt < 10; attempt++) {
          const count = await NavigationItem.countDocuments();
          if (count > 0) break;
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
      }
      return;
    }

    if (!existingMeta.dedupedRace) {
      await deduplicateSeededNavigationItems();
    }
  })().finally(() => {
    navInitPromise = null;
  });

  return navInitPromise;
}

export async function getPublicNavigation(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await ensureNavigationInitialized();
    const rawItems: any[] = await NavigationItem.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    const items = rawItems.map((item) => ({
      ...item,
      id: String(item._id),
      children: Array.isArray(item.children)
        ? item.children
            .filter((c: any) => c.isActive !== false)
            .sort((a: any, b: any) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
            .map((c: any) => ({ ...c, id: String(c._id || '') }))
        : [],
    }));

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).json({
      success: true,
      data: items,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminNavigation(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await ensureNavigationInitialized();
    const rawItems: any[] = await NavigationItem.find({})
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    const items = rawItems.map((item) => ({
      ...item,
      id: String(item._id),
      children: Array.isArray(item.children)
        ? item.children
            .sort((a: any, b: any) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
            .map((c: any) => ({ ...c, id: String(c._id || '') }))
        : [],
    }));

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).json({
      success: true,
      data: items,
    });
  } catch (err) {
    next(err);
  }
}

export async function createNavigationItem(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await ensureNavigationInitialized();
    const data = { ...req.body };

    if (typeof data.sortOrder !== 'number') {
      const last: any = await NavigationItem.findOne({})
        .sort({ sortOrder: -1 })
        .select('sortOrder')
        .lean();
      data.sortOrder = last ? (last.sortOrder ?? 0) + 1 : 0;
    }

    if (Array.isArray(data.children)) {
      data.children = data.children.map((child: any, idx: number) => ({
        ...child,
        sortOrder: typeof child.sortOrder === 'number' ? child.sortOrder : idx,
      }));
    }

    const created = await NavigationItem.create(data);
    const obj = created.toObject();
    res.status(201).json({
      success: true,
      message: 'Navigation item created successfully.',
      data: { ...obj, id: String(obj._id) },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateNavigationItem(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = { ...req.body };
    if (Array.isArray(data.children)) {
      data.children = data.children.map((child: any, idx: number) => ({
        ...child,
        sortOrder: typeof child.sortOrder === 'number' ? child.sortOrder : idx,
      }));
    }

    const updated: any = await NavigationItem.findByIdAndUpdate(
      req.params.id,
      { $set: data },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return next(new AppError('Navigation item not found.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Navigation item updated successfully.',
      data: { ...updated, id: String(updated._id) },
    });
  } catch (err) {
    next(err);
  }
}

export async function reorderNavigationItems(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { orderedIds } = req.body as { orderedIds: string[] };
    const bulkOps = orderedIds.map((id, idx) => ({
      updateOne: {
        filter: { _id: new mongoose.Types.ObjectId(id) },
        update: { $set: { sortOrder: idx } },
      },
    }));

    if (bulkOps.length > 0) {
      await NavigationItem.bulkWrite(bulkOps);
    }

    const updated: any[] = await NavigationItem.find({})
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    res.status(200).json({
      success: true,
      message: 'Navigation order updated successfully.',
      data: updated.map((item) => ({ ...item, id: String(item._id) })),
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteNavigationItem(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deleted = await NavigationItem.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return next(new AppError('Navigation item not found.', 404));
    }

    const remaining: any[] = await NavigationItem.find({})
      .sort({ sortOrder: 1, createdAt: 1 })
      .select('_id')
      .lean();

    if (remaining.length > 0) {
      await NavigationItem.bulkWrite(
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
      message: 'Navigation item deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
}

export async function resetNavigationDefaults(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await NavigationItem.deleteMany({});
    const inserted = await NavigationItem.insertMany(DEFAULT_NAVIGATION_ITEMS);
    await NavigationMeta.findOneAndUpdate(
      { key: 'default' },
      { $set: { initialized: true, dedupedRace: true } },
      { upsert: true }
    );

    res.status(200).json({
      success: true,
      message: 'Navigation reset to default menu structure.',
      data: inserted.map((doc) => ({ ...doc.toObject(), id: String(doc._id) })),
    });
  } catch (err) {
    next(err);
  }
}
