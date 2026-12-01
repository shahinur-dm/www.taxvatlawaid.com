import {
  FALLBACK_CONTENT,
  FALLBACK_GALLERY_ITEMS,
  FALLBACK_HERO_BANNERS,
  FALLBACK_HERO_BANNER_SETTINGS,
  FALLBACK_SERVICES,
  FALLBACK_SETTINGS,
  FALLBACK_TEAM_MEMBERS,
} from './defaults';
import {
  ArticleItem,
  GalleryItem,
  HeroBannerImageItem,
  HeroBannerSettingsData,
  PublicSettings,
  ServiceItem,
  TeamMemberItem,
  WebsiteContentData,
} from '@/types';

function getBackendUrl(): string {
  if (process.env.BACKEND_INTERNAL_URL) {
    return process.env.BACKEND_INTERNAL_URL.replace(/\/+$/, '');
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`.replace(/\/+$/, '');
  }
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, '');
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`.replace(/\/+$/, '');
  }
  if (process.env.NODE_ENV === 'production') {
    return 'https://taxvatlawaid.com';
  }
  return 'http://localhost:5000';
}

function deepMergeContent(
  fallback: WebsiteContentData,
  incoming?: Partial<WebsiteContentData> | null
): WebsiteContentData {
  if (!incoming) return fallback;
  return {
    ...fallback,
    ...incoming,
    images: {
      ...(fallback.images || {}),
      ...(incoming.images || {}),
    },
    socialLinks: {
      ...(fallback.socialLinks || {}),
      ...(incoming.socialLinks || {}),
    },
    aboutYoutubeVideo: {
      enabled: Boolean(incoming.aboutYoutubeVideo?.enabled ?? fallback.aboutYoutubeVideo?.enabled),
      url: incoming.aboutYoutubeVideo?.url ?? fallback.aboutYoutubeVideo?.url ?? '',
      title: incoming.aboutYoutubeVideo?.title ?? fallback.aboutYoutubeVideo?.title ?? '',
      description: incoming.aboutYoutubeVideo?.description ?? fallback.aboutYoutubeVideo?.description ?? '',
    },
  };
}

export async function fetchPublicSiteData(): Promise<{
  content: WebsiteContentData;
  settings: PublicSettings;
  services: ServiceItem[];
  articles: ArticleItem[];
  team: TeamMemberItem[];
  gallery: GalleryItem[];
  heroBanners: HeroBannerImageItem[];
  heroBannerSettings: HeroBannerSettingsData;
}> {
  const backendUrl = getBackendUrl();
  try {
    const [
      contentRes,
      settingsRes,
      servicesRes,
      articlesRes,
      teamRes,
      galleryRes,
      heroBannersRes,
    ] = await Promise.all([
      fetch(`${backendUrl}/api/content`, { cache: 'no-store' }),
      fetch(`${backendUrl}/api/settings/public`, { cache: 'no-store' }),
      fetch(`${backendUrl}/api/services`, { cache: 'no-store' }),
      fetch(`${backendUrl}/api/articles`, { cache: 'no-store' }),
      fetch(`${backendUrl}/api/team`, { cache: 'no-store' }),
      fetch(`${backendUrl}/api/gallery`, { cache: 'no-store' }),
      fetch(`${backendUrl}/api/hero-banners`, { cache: 'no-store' }),
    ]);

    const contentJson = contentRes.ok ? await contentRes.json() : null;
    const settingsJson = settingsRes.ok ? await settingsRes.json() : null;
    const servicesJson = servicesRes.ok ? await servicesRes.json() : null;
    const articlesJson = articlesRes.ok ? await articlesRes.json() : null;
    const teamJson = teamRes.ok ? await teamRes.json() : null;
    const galleryJson = galleryRes.ok ? await galleryRes.json() : null;
    const heroBannersJson = heroBannersRes.ok ? await heroBannersRes.json() : null;

    // Respect exact array from database when /api/hero-banners succeeds (including [] when all disabled/deleted)
    const heroBanners = heroBannersJson?.data?.banners
      ? heroBannersJson.data.banners
      : FALLBACK_HERO_BANNERS;
    const heroBannerSettings = heroBannersJson?.data?.settings
      ? { ...FALLBACK_HERO_BANNER_SETTINGS, ...heroBannersJson.data.settings }
      : FALLBACK_HERO_BANNER_SETTINGS;

    return {
      content: deepMergeContent(FALLBACK_CONTENT, contentJson?.data),
      settings: settingsJson?.data
        ? { ...FALLBACK_SETTINGS, ...settingsJson.data }
        : FALLBACK_SETTINGS,
      services:
        Array.isArray(servicesJson?.data) && servicesJson.data.length > 0
          ? servicesJson.data
          : FALLBACK_SERVICES,
      articles: Array.isArray(articlesJson?.data) ? articlesJson.data : [],
      team:
        Array.isArray(teamJson?.data) && teamJson.data.length > 0
          ? teamJson.data
          : FALLBACK_TEAM_MEMBERS,
      gallery:
        Array.isArray(galleryJson?.data) && galleryJson.data.length > 0
          ? galleryJson.data
          : FALLBACK_GALLERY_ITEMS,
      heroBanners,
      heroBannerSettings,
    };
  } catch (error) {
    console.error('[SSR fetchPublicSiteData] Error fetching public data from', backendUrl, error);
    return {
      content: FALLBACK_CONTENT,
      settings: FALLBACK_SETTINGS,
      services: FALLBACK_SERVICES,
      articles: [],
      team: FALLBACK_TEAM_MEMBERS,
      gallery: FALLBACK_GALLERY_ITEMS,
      heroBanners: FALLBACK_HERO_BANNERS,
      heroBannerSettings: FALLBACK_HERO_BANNER_SETTINGS,
    };
  }
}

export async function fetchPublicArticleBySlug(slug: string): Promise<ArticleItem | null> {
  const backendUrl = getBackendUrl();
  try {
    const res = await fetch(`${backendUrl}/api/articles/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data || null;
  } catch {
    return null;
  }
}

export async function fetchPublicTeamMemberBySlug(slug: string): Promise<TeamMemberItem | null> {
  const backendUrl = getBackendUrl();
  try {
    const res = await fetch(`${backendUrl}/api/team/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    });
    if (!res.ok) {
      // Check fallback team members
      const match = FALLBACK_TEAM_MEMBERS.find((m) => m.slug.toLowerCase() === slug.toLowerCase());
      return match || null;
    }
    const json = await res.json();
    return json?.data || null;
  } catch {
    const match = FALLBACK_TEAM_MEMBERS.find((m) => m.slug.toLowerCase() === slug.toLowerCase());
    return match || null;
  }
}
