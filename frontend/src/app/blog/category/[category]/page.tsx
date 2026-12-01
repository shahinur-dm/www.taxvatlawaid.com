import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BlogExplorerClient } from '@/components/public/BlogExplorerClient';
import { SiteFooter } from '@/components/public/SiteFooter';
import { SiteHeader } from '@/components/public/SiteHeader';
import { fetchPublicSiteData } from '@/lib/serverData';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const decoded = decodeURIComponent(category);
  const { blogCategories } = await fetchPublicSiteData();
  const matched = blogCategories.find(
    (c) => c.slug.toLowerCase() === decoded.toLowerCase() || c.name.toLowerCase() === decoded.toLowerCase()
  );
  const catName = matched?.name || decoded.replace(/-/g, ' ');
  const url = `https://taxvatlawaid.com/blog/category/${encodeURIComponent(matched?.slug || decoded)}`;

  return {
    title: `${catName} Articles & Guides | TaxVat LawAid Blog`,
    description:
      matched?.description ||
      `Explore ${catName} statutory updates, compliance checklists, and legal guidance in Bangladesh from TaxVat LawAid.`,
    alternates: { canonical: url },
    openGraph: {
      title: `${catName} | TaxVat LawAid Blog`,
      description:
        matched?.description ||
        `Bangladesh legal guides and compliance updates in ${catName}.`,
      url,
      images: ['https://taxvatlawaid.com/images/taxvat-og-preview.png'],
    },
  };
}

export default async function BlogCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const decoded = decodeURIComponent(category);
  const { content, settings, services, articles, blogCategories, navigation } =
    await fetchPublicSiteData();

  const matched = blogCategories.find(
    (c) => c.slug.toLowerCase() === decoded.toLowerCase() || c.name.toLowerCase() === decoded.toLowerCase()
  );
  const displayCategoryName = matched?.name || decoded.replace(/-/g, ' ');

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://taxvatlawaid.com/' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://taxvatlawaid.com/blog' },
      {
        '@type': 'ListItem',
        position: 3,
        name: displayCategoryName,
        item: `https://taxvatlawaid.com/blog/category/${encodeURIComponent(decoded)}`,
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <SiteHeader
        content={content}
        settings={settings}
        services={services}
        navigation={navigation}
      />
      <main className="flex-1">
        <section className="editorial-grid-dark text-white py-14 sm:py-20 border-b border-champagne-500/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-champagne-300 hover:text-white mb-5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Blog Categories</span>
            </Link>
            <div className="inline-flex items-center gap-2.5 text-champagne-400 text-xs font-bold uppercase tracking-[0.18em] mb-3 ml-0 sm:ml-4">
              <span className="h-px w-8 bg-champagne-400" />
              <span>Category Archive</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight max-w-3xl mb-3 capitalize">
              {displayCategoryName}
            </h1>
            <p className="text-ivory-200/90 max-w-2xl text-base leading-relaxed">
              {matched?.description ||
                `Statutory guides, circulars, and practical compliance updates covering ${displayCategoryName} in Bangladesh.`}
            </p>
          </div>
        </section>

        <BlogExplorerClient
          articles={articles}
          categories={blogCategories}
          initialCategory={displayCategoryName}
        />
      </main>
      <SiteFooter content={content} services={services} />
    </div>
  );
}
