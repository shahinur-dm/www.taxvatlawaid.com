import type { MetadataRoute } from 'next';
import {
  FALLBACK_BLOG_CATEGORIES,
  FALLBACK_SERVICES,
  FALLBACK_TEAM_MEMBERS,
} from '@/lib/defaults';
import { fetchPublicSiteData } from '@/lib/serverData';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://taxvatlawaid.com';
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/services`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${baseUrl}/book-now`, lastModified: now, changeFrequency: 'weekly', priority: 0.92 },
    { url: `${baseUrl}/booking`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
  ];

  let services = FALLBACK_SERVICES;
  let articles: Array<{
    slug: string;
    isPublished?: boolean;
    updatedAt?: string | Date;
    publishedAt?: string | Date;
  }> = [];
  let categories = FALLBACK_BLOG_CATEGORIES;
  let teamMembers = FALLBACK_TEAM_MEMBERS;

  try {
    const siteData = await fetchPublicSiteData();
    if (siteData.services && siteData.services.length > 0) {
      services = siteData.services;
    }
    if (siteData.articles && siteData.articles.length > 0) {
      articles = siteData.articles.filter((a) => a.isPublished !== false);
    }
    if (siteData.blogCategories && siteData.blogCategories.length > 0) {
      categories = siteData.blogCategories;
    }
    if (siteData.team && siteData.team.length > 0) {
      teamMembers = siteData.team;
    }
  } catch (error) {
    console.warn('[sitemap] Failed to fetch live database data, using fallbacks:', error);
  }

  const serviceRoutes: MetadataRoute.Sitemap = services.map((svc) => ({
    url: `${baseUrl}/services/${svc.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const lawyerRoutes: MetadataRoute.Sitemap = teamMembers.map((lawyer) => ({
    url: `${baseUrl}/lawyers/${lawyer.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${baseUrl}/blog/category/${encodeURIComponent(cat.slug)}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.75,
  }));

  const blogRoutes: MetadataRoute.Sitemap = articles.map((art) => ({
    url: `${baseUrl}/blog/${art.slug}`,
    lastModified: art.updatedAt
      ? new Date(art.updatedAt)
      : art.publishedAt
      ? new Date(art.publishedAt)
      : now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [
    ...staticRoutes,
    ...serviceRoutes,
    ...lawyerRoutes,
    ...categoryRoutes,
    ...blogRoutes,
  ];
}
