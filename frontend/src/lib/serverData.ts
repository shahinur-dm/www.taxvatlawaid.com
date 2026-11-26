import {
  FALLBACK_CONTENT,
  FALLBACK_GALLERY_ITEMS,
  FALLBACK_SERVICES,
  FALLBACK_SETTINGS,
  FALLBACK_TEAM_MEMBERS,
} from './defaults';
import {
  ArticleItem,
  GalleryItem,
  PublicSettings,
  ServiceItem,
  TeamMemberItem,
  WebsiteContentData,
} from '@/types';

function getBackendUrl(): string {
  return (process.env.BACKEND_INTERNAL_URL || 'http://localhost:5000').replace(/\/+$/, '');
}

export async function fetchPublicSiteData(): Promise<{
  content: WebsiteContentData;
  settings: PublicSettings;
  services: ServiceItem[];
  articles: ArticleItem[];
  team: TeamMemberItem[];
  gallery: GalleryItem[];
}> {
  const backendUrl = getBackendUrl();
  try {
    const [contentRes, settingsRes, servicesRes, articlesRes, teamRes, galleryRes] =
      await Promise.all([
        fetch(`${backendUrl}/api/content`, { cache: 'no-store' }),
        fetch(`${backendUrl}/api/settings/public`, { cache: 'no-store' }),
        fetch(`${backendUrl}/api/services`, { cache: 'no-store' }),
        fetch(`${backendUrl}/api/articles`, { cache: 'no-store' }),
        fetch(`${backendUrl}/api/team`, { cache: 'no-store' }),
        fetch(`${backendUrl}/api/gallery`, { cache: 'no-store' }),
      ]);

    const contentJson = contentRes.ok ? await contentRes.json() : null;
    const settingsJson = settingsRes.ok ? await settingsRes.json() : null;
    const servicesJson = servicesRes.ok ? await servicesRes.json() : null;
    const articlesJson = articlesRes.ok ? await articlesRes.json() : null;
    const teamJson = teamRes.ok ? await teamRes.json() : null;
    const galleryJson = galleryRes.ok ? await galleryRes.json() : null;

    return {
      content: contentJson?.data ? { ...FALLBACK_CONTENT, ...contentJson.data } : FALLBACK_CONTENT,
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
    };
  } catch {
    return {
      content: FALLBACK_CONTENT,
      settings: FALLBACK_SETTINGS,
      services: FALLBACK_SERVICES,
      articles: [],
      team: FALLBACK_TEAM_MEMBERS,
      gallery: FALLBACK_GALLERY_ITEMS,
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
