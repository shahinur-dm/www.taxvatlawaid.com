import React from 'react';
import type { Metadata } from 'next';
import { BlogExplorerClient } from '@/components/public/BlogExplorerClient';
import { SiteFooter } from '@/components/public/SiteFooter';
import { SiteHeader } from '@/components/public/SiteHeader';
import { fetchPublicSiteData } from '@/lib/serverData';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Legal Blog & Statutory Guides | Tax, VAT, Customs & Corporate Law Bangladesh',
  description:
    'Authoritative articles and legal guides on Bangladesh Income Tax Act 2023, VAT & Mushak 9.1 returns, Customs HS Code disputes, BIDA approvals, RJSC compliance, and Appellate Tribunals.',
  keywords: [
    'Tax Blog Bangladesh',
    'VAT Compliance Guide Dhaka',
    'Income Tax Act 2023 Blog',
    'Customs Law Bangladesh Articles',
    'RJSC Company Compliance Guide',
    'TaxVat LawAid Blog',
  ],
  alternates: {
    canonical: 'https://taxvatlawaid.com/blog',
  },
  openGraph: {
    title: 'TaxVat LawAid Blog | Legal & Regulatory Briefings Bangladesh',
    description:
      'Verified legal articles and statutory compliance briefings across Income Tax, VAT, Customs, RJSC, and High Court practice.',
    url: 'https://taxvatlawaid.com/blog',
    images: ['https://taxvatlawaid.com/images/taxvat-og-preview.png'],
  },
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const { content, settings, services, articles, blogCategories, navigation } =
    await fetchPublicSiteData();

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': 'https://taxvatlawaid.com/blog#blog',
    name: 'TaxVat LawAid Legal Blog & Knowledge Center',
    description:
      'Statutory guides, case strategies, and regulatory compliance publications for businesses and taxpayers in Bangladesh.',
    url: 'https://taxvatlawaid.com/blog',
    publisher: {
      '@type': 'LegalService',
      name: 'TaxVat LawAid',
      url: 'https://taxvatlawaid.com',
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://taxvatlawaid.com/' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://taxvatlawaid.com/blog' },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />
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
            <div className="inline-flex items-center gap-2.5 text-champagne-400 text-xs font-bold uppercase tracking-[0.18em] mb-4">
              <span className="h-px w-8 bg-champagne-400" />
              <span>Legal Publications &amp; Statutory Guides</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight max-w-3xl mb-4">
              TaxVat LawAid Blog &amp; Legal Briefings
            </h1>
            <p className="text-ivory-200/90 max-w-2xl text-base sm:text-lg leading-relaxed">
              Verified statutory analyses across Income Tax, VAT &amp; Mushak, Customs, BIDA, RJSC Corporate Governance, and High Court practice in Bangladesh.
            </p>
          </div>
        </section>

        <BlogExplorerClient
          articles={articles}
          categories={blogCategories}
          initialCategory={category || 'All'}
        />
      </main>
      <SiteFooter content={content} services={services} />
    </div>
  );
}
