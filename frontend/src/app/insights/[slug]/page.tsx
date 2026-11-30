import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen, Calendar } from 'lucide-react';
import { SiteFooter } from '@/components/public/SiteFooter';
import { SiteHeader } from '@/components/public/SiteHeader';
import { fetchPublicArticleBySlug, fetchPublicSiteData } from '@/lib/serverData';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await fetchPublicArticleBySlug(slug);
  if (!article) {
    return { title: 'Article Not Found | TaxVat LawAid' };
  }
  const url = `https://taxvatlawaid.com/insights/${article.slug}`;
  const title = `${article.title} | TaxVat LawAid Bangladesh`;
  const description = `${article.summary} Strategic legal and compliance advisory from TaxVat LawAid Dhaka. Advocate Hossain Ahmed (Khan).`;

  return {
    title,
    description,
    keywords: [
      article.title,
      article.category,
      'Tax Law Bangladesh',
      'VAT & Mushak Compliance',
      'Legal Insights Dhaka',
      'TaxVat LawAid Knowledge Center',
    ],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      type: 'article',
      publishedTime: article.publishedAt ? new Date(article.publishedAt).toISOString() : undefined,
      modifiedTime: article.updatedAt ? new Date(article.updatedAt).toISOString() : undefined,
      authors: [article.authorName || 'TaxVat LawAid Senior Legal Counsel'],
      images: [
        {
          url: 'https://taxvatlawaid.com/images/taxvat-og-preview.png',
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['https://taxvatlawaid.com/images/taxvat-og-preview.png'],
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ content, settings, services }, article] = await Promise.all([
    fetchPublicSiteData(),
    fetchPublicArticleBySlug(slug),
  ]);

  if (!article) {
    notFound();
  }

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `https://taxvatlawaid.com/insights/${article.slug}#article`,
    headline: article.title,
    description: article.summary,
    image: 'https://taxvatlawaid.com/images/taxvat-og-preview.png',
    datePublished: article.publishedAt ? new Date(article.publishedAt).toISOString() : new Date().toISOString(),
    dateModified: article.updatedAt ? new Date(article.updatedAt).toISOString() : (article.publishedAt ? new Date(article.publishedAt).toISOString() : new Date().toISOString()),
    author: {
      '@type': 'Person',
      name: article.authorName || 'Hossain Ahmed (Khan)',
      jobTitle: 'Advocate & Tax Consultant',
      worksFor: {
        '@type': 'LegalService',
        name: 'TaxVat LawAid',
        url: 'https://taxvatlawaid.com',
      },
    },
    publisher: {
      '@type': 'LegalService',
      name: 'TaxVat LawAid',
      url: 'https://taxvatlawaid.com',
      logo: {
        '@type': 'ImageObject',
        url: 'https://taxvatlawaid.com/images/taxvat-logo.svg',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://taxvatlawaid.com/insights/${article.slug}`,
    },
    articleSection: article.category,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://taxvatlawaid.com/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Insights & Briefings',
        item: 'https://taxvatlawaid.com/insights',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: article.title,
        item: `https://taxvatlawaid.com/insights/${article.slug}`,
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <SiteHeader content={content} settings={settings} services={services} />
      <main className="flex-1 bg-ivory-100">
        <section className="editorial-grid-dark text-white py-14 sm:py-18 border-b border-champagne-500/30">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link
              href="/insights"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-champagne-300 hover:text-white mb-6"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Insights &amp; Briefings</span>
            </Link>

            <div className="flex flex-wrap items-center gap-3 mb-4 text-xs">
              <span className="px-2.5 py-1 rounded bg-white/10 border border-champagne-400/40 text-champagne-300 font-semibold uppercase tracking-wider">
                {article.category}
              </span>
              {article.publishedAt && (
                <span className="flex items-center gap-1.5 text-ivory-300">
                  <Calendar className="h-3.5 w-3.5 text-champagne-400" />
                  <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
                </span>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight mb-4">
              {article.title}
            </h1>
            <p className="text-ivory-200 text-base sm:text-lg leading-relaxed max-w-3xl">
              {article.summary}
            </p>
          </div>
        </section>

        <section className="py-14 sm:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <article className="bg-white rounded-lg border border-ivory-300 p-8 sm:p-12 shadow-sm space-y-6">
              <div className="prose prose-slate max-w-none text-charcoal-800 leading-relaxed space-y-4">
                {article.content ? (
                  <div
                    className="space-y-4"
                    dangerouslySetInnerHTML={{ __html: article.content }}
                  />
                ) : (
                  <p className="text-charcoal-600 italic">
                    The complete analysis for this statutory update is being maintained in our digital repository. Please contact the chamber desk for certified copies.
                  </p>
                )}
              </div>

              <div className="pt-8 border-t border-ivory-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold">
                    Legal &amp; Compliance Research
                  </div>
                  <div className="font-serif text-base font-semibold text-midnight-900">
                    TaxVat LawAid Statutory Advisory Division
                  </div>
                </div>
                <Link
                  href="/booking"
                  className="inline-flex items-center gap-2 bg-midnight-900 hover:bg-midnight-800 text-white font-semibold px-5 py-2.5 rounded text-xs uppercase tracking-wider transition-colors"
                >
                  <BookOpen className="h-3.5 w-3.5 text-champagne-400" />
                  <span>Discuss This Matter</span>
                </Link>
              </div>
            </article>
          </div>
        </section>
      </main>
      <SiteFooter content={content} services={services} />
    </div>
  );
}
