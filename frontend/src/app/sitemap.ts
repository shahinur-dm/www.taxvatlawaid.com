import type { MetadataRoute } from 'next';
import { FALLBACK_SERVICES, FALLBACK_TEAM_MEMBERS } from '@/lib/defaults';
import { fetchPublicSiteData } from '@/lib/serverData';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://taxvatlawaid.com';
  const now = new Date();

  // Core static landing & conversion pages
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/booking`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/insights`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
  ];

  let services = FALLBACK_SERVICES;
  let articles: Array<{ slug: string; updatedAt?: string | Date; publishedAt?: string | Date }> = [];
  let teamMembers = FALLBACK_TEAM_MEMBERS;

  try {
    const siteData = await fetchPublicSiteData();
    if (siteData.services && siteData.services.length > 0) {
      services = siteData.services;
    }
    if (siteData.articles && siteData.articles.length > 0) {
      articles = siteData.articles;
    }
    if (siteData.team && siteData.team.length > 0) {
      teamMembers = siteData.team;
    }
  } catch (error) {
    console.warn('[sitemap] Failed to fetch live database data, using fallbacks:', error);
  }

  // Dynamic Service pages
  const serviceRoutes: MetadataRoute.Sitemap = services.map((svc) => ({
    url: `${baseUrl}/services/${svc.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  // Dynamic Lawyer Profile pages
  const lawyerRoutes: MetadataRoute.Sitemap = teamMembers.map((lawyer) => ({
    url: `${baseUrl}/lawyers/${lawyer.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  // Dynamic Article / Insight pages
  const articleRoutes: MetadataRoute.Sitemap = articles.map((art) => ({
    url: `${baseUrl}/insights/${art.slug}`,
    lastModified: art.updatedAt ? new Date(art.updatedAt) : (art.publishedAt ? new Date(art.publishedAt) : now),
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  return [...staticRoutes, ...serviceRoutes, ...lawyerRoutes, ...articleRoutes];
}
