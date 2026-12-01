import {
  FALLBACK_BLOG_CATEGORIES,
  FALLBACK_BOOK_NOW_SNAPSHOT,
  FALLBACK_CONTENT,
  FALLBACK_DEMO_BLOGS,
  FALLBACK_GALLERY_ITEMS,
  FALLBACK_HERO_BANNERS,
  FALLBACK_HERO_BANNER_SETTINGS,
  FALLBACK_NAVIGATION_ITEMS,
  FALLBACK_SERVICES,
  FALLBACK_SETTINGS,
  FALLBACK_TEAM_MEMBERS,
} from './defaults';
import {
  ArticleItem,
  BlogCategoryItem,
  BookNowLandingSnapshot,
  GalleryItem,
  HeroBannerImageItem,
  HeroBannerSettingsData,
  NavigationMenuItem,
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
    sectionVisibility: {
      hero: true,
      trustBar: true,
      about: true,
      leadCounsel: true,
      team: true,
      practiceAreas: true,
      whyChooseUs: true,
      process: true,
      booking: true,
      blog: true,
      faq: true,
      gallery: true,
      contact: true,
      ...(incoming.sectionVisibility || {}),
    },
  };
}

export async function fetchPublicSiteData(): Promise<{
  content: WebsiteContentData;
  settings: PublicSettings;
  services: ServiceItem[];
  articles: ArticleItem[];
  blogCategories: BlogCategoryItem[];
  navigation: NavigationMenuItem[];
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
      categoriesRes,
      navigationRes,
      teamRes,
      galleryRes,
      heroBannersRes,
    ] = await Promise.all([
      fetch(`${backendUrl}/api/content`, { cache: 'no-store' }),
      fetch(`${backendUrl}/api/settings/public`, { cache: 'no-store' }),
      fetch(`${backendUrl}/api/services`, { cache: 'no-store' }),
      fetch(`${backendUrl}/api/blogs`, { cache: 'no-store' }),
      fetch(`${backendUrl}/api/blogs/categories`, { cache: 'no-store' }),
      fetch(`${backendUrl}/api/navigation`, { cache: 'no-store' }),
      fetch(`${backendUrl}/api/team`, { cache: 'no-store' }),
      fetch(`${backendUrl}/api/gallery`, { cache: 'no-store' }),
      fetch(`${backendUrl}/api/hero-banners`, { cache: 'no-store' }),
    ]);

    const contentJson = contentRes.ok ? await contentRes.json() : null;
    const settingsJson = settingsRes.ok ? await settingsRes.json() : null;
    const servicesJson = servicesRes.ok ? await servicesRes.json() : null;
    const articlesJson = articlesRes.ok ? await articlesRes.json() : null;
    const categoriesJson = categoriesRes.ok ? await categoriesRes.json() : null;
    const navigationJson = navigationRes.ok ? await navigationRes.json() : null;
    const teamJson = teamRes.ok ? await teamRes.json() : null;
    const galleryJson = galleryRes.ok ? await galleryRes.json() : null;
    const heroBannersJson = heroBannersRes.ok ? await heroBannersRes.json() : null;

    const heroBanners = heroBannersJson?.data?.banners
      ? heroBannersJson.data.banners
      : FALLBACK_HERO_BANNERS;
    const heroBannerSettings = heroBannersJson?.data?.settings
      ? { ...FALLBACK_HERO_BANNER_SETTINGS, ...heroBannersJson.data.settings }
      : FALLBACK_HERO_BANNER_SETTINGS;

    const navigation =
      navigationJson && Array.isArray(navigationJson.data)
        ? navigationJson.data
        : FALLBACK_NAVIGATION_ITEMS;

    const articles =
      articlesJson && Array.isArray(articlesJson.data)
        ? articlesJson.data
        : FALLBACK_DEMO_BLOGS;

    const blogCategories =
      categoriesJson && Array.isArray(categoriesJson.data) && categoriesJson.data.length > 0
        ? categoriesJson.data
        : FALLBACK_BLOG_CATEGORIES;

    return {
      content: deepMergeContent(FALLBACK_CONTENT, contentJson?.data),
      settings: settingsJson?.data
        ? { ...FALLBACK_SETTINGS, ...settingsJson.data }
        : FALLBACK_SETTINGS,
      services:
        Array.isArray(servicesJson?.data) && servicesJson.data.length > 0
          ? servicesJson.data
          : FALLBACK_SERVICES,
      articles,
      blogCategories,
      navigation,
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
      articles: FALLBACK_DEMO_BLOGS,
      blogCategories: FALLBACK_BLOG_CATEGORIES,
      navigation: FALLBACK_NAVIGATION_ITEMS,
      team: FALLBACK_TEAM_MEMBERS,
      gallery: FALLBACK_GALLERY_ITEMS,
      heroBanners: FALLBACK_HERO_BANNERS,
      heroBannerSettings: FALLBACK_HERO_BANNER_SETTINGS,
    };
  }
}

export async function fetchPublicArticleBySlug(slug: string): Promise<{
  article: ArticleItem | null;
  redirectToSlug?: string;
}> {
  const backendUrl = getBackendUrl();
  try {
    const res = await fetch(`${backendUrl}/api/blogs/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    });
    if (!res.ok) return { article: null };
    const json = await res.json();
    return {
      article: json?.data || null,
      redirectToSlug: json?.redirectToSlug,
    };
  } catch {
    return { article: null };
  }
}

export async function fetchPublicTeamMemberBySlug(slug: string): Promise<TeamMemberItem | null> {
  const backendUrl = getBackendUrl();
  try {
    const res = await fetch(`${backendUrl}/api/team/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    });
    if (!res.ok) {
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

export async function fetchPublicBookNowLanding(): Promise<BookNowLandingSnapshot> {
  const backendUrl = getBackendUrl();
  try {
    const res = await fetch(`${backendUrl}/api/book-now`, {
      cache: 'no-store',
    });
    if (!res.ok) return FALLBACK_BOOK_NOW_SNAPSHOT;
    const json = await res.json();
    return json?.data || FALLBACK_BOOK_NOW_SNAPSHOT;
  } catch {
    return FALLBACK_BOOK_NOW_SNAPSHOT;
  }
}
