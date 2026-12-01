import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock, Scale, UserCheck } from 'lucide-react';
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
  const { article } = await fetchPublicArticleBySlug(slug);
  if (!article) {
    return { title: 'Article Not Found | TaxVat LawAid' };
  }

  const canonical = article.canonicalUrl || `https://taxvatlawaid.com/blog/${article.slug}`;
  const title = article.seoTitle || `${article.title} | TaxVat LawAid`;
  const description = article.seoDescription || article.summary;
  const ogImg = article.ogImage?.startsWith('http')
    ? article.ogImage
    : `https://taxvatlawaid.com${article.featuredImage || '/images/taxvat-og-preview.png'}`;

  return {
    title,
    description,
    keywords: [
      article.primaryKeyword || article.category,
      ...(article.secondaryKeywords || []),
      article.category,
      'Bangladesh Tax & VAT Law',
      'TaxVat LawAid',
    ],
    alternates: {
      canonical,
    },
    robots: {
      index: article.robotsIndex !== false,
      follow: article.robotsFollow !== false,
    },
    openGraph: {
      title: article.ogTitle || title,
      description: article.ogDescription || description,
      url: canonical,
      type: 'article',
      publishedTime: article.publishedAt
        ? new Date(article.publishedAt).toISOString()
        : undefined,
      modifiedTime: article.updatedAt
        ? new Date(article.updatedAt).toISOString()
        : undefined,
      authors: [article.authorName || 'Hossain Ahmed (Khan)'],
      images: [
        {
          url: ogImg,
          width: 1200,
          height: 630,
          alt: article.featuredImageAlt || article.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.ogTitle || title,
      description: article.ogDescription || description,
      images: [ogImg],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ content, settings, services, articles, navigation }, lookup] = await Promise.all([
    fetchPublicSiteData(),
    fetchPublicArticleBySlug(slug),
  ]);

  if (lookup.redirectToSlug && lookup.redirectToSlug !== slug) {
    permanentRedirect(`/blog/${lookup.redirectToSlug}`);
  }

  const article = lookup.article;
  if (!article) {
    notFound();
  }

  const canonicalUrl = article.canonicalUrl || `https://taxvatlawaid.com/blog/${article.slug}`;
  const fullImage = article.featuredImage?.startsWith('http')
    ? article.featuredImage
    : `https://taxvatlawaid.com${article.featuredImage || '/images/about-chamber.jpg'}`;

  const blogPostingSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${canonicalUrl}#blogposting`,
    headline: article.seoTitle || article.title,
    description: article.seoDescription || article.summary,
    image: {
      '@type': 'ImageObject',
      url: fullImage,
      caption: article.featuredImageAlt || article.title,
    },
    datePublished: article.publishedAt
      ? new Date(article.publishedAt).toISOString()
      : new Date(article.createdAt).toISOString(),
    dateModified: article.updatedAt
      ? new Date(article.updatedAt).toISOString()
      : new Date().toISOString(),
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
      '@type': 'Organization',
      name: 'TaxVat LawAid',
      url: 'https://taxvatlawaid.com',
      logo: {
        '@type': 'ImageObject',
        url: 'https://taxvatlawaid.com/images/taxvat-logo.svg',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    articleSection: article.category,
    keywords: [article.primaryKeyword, ...(article.secondaryKeywords || [])]
      .filter(Boolean)
      .join(', '),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://taxvatlawaid.com/' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://taxvatlawaid.com/blog' },
      { '@type': 'ListItem', position: 3, name: article.title, item: canonicalUrl },
    ],
  };

  const relatedArticles = articles
    .filter((a) => a.slug !== article.slug && a.isPublished !== false)
    .slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingSchema) }}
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

      <main className="flex-1 bg-ivory-100">
        {/* Editorial Article Header */}
        <section className="editorial-grid-dark text-white py-14 sm:py-18 border-b border-champagne-500/30">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-champagne-300 hover:text-white mb-6"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Blog Articles</span>
            </Link>

            <div className="flex flex-wrap items-center gap-3 mb-4 text-xs">
              <span className="px-2.5 py-1 rounded bg-white/10 border border-champagne-400/40 text-champagne-300 font-semibold uppercase tracking-wider">
                {article.category}
              </span>
              {article.publishedAt && (
                <span className="flex items-center gap-1.5 text-ivory-200">
                  <Calendar className="h-3.5 w-3.5 text-champagne-400" />
                  <span>
                    {new Date(article.publishedAt).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </span>
              )}
              {article.readingTimeMinutes && (
                <span className="flex items-center gap-1 text-ivory-300">
                  <Clock className="h-3.5 w-3.5 text-champagne-400" />
                  <span>{article.readingTimeMinutes} min read</span>
                </span>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight mb-4 leading-tight">
              {article.title}
            </h1>
            <p className="text-ivory-200 text-base sm:text-lg leading-relaxed max-w-3xl">
              {article.summary}
            </p>
          </div>
        </section>

        <section className="py-12 sm:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <article className="bg-white rounded-xl border border-ivory-300 shadow-sm overflow-hidden">
              {article.featuredImage && (
                <div className="relative aspect-[16/9] w-full bg-midnight-950 overflow-hidden border-b border-ivory-200">
                  <img
                    src={article.featuredImage}
                    alt={article.featuredImageAlt || article.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="p-7 sm:p-12 space-y-6">
                {article.statutoryReference && (
                  <div className="flex items-start gap-2.5 p-4 rounded-lg bg-ivory-100 border border-ivory-300 text-xs sm:text-sm text-midnight-900">
                    <Scale className="h-4 w-4 text-champagne-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold uppercase tracking-wider text-champagne-700 mr-2">
                        Statutory Reference:
                      </span>
                      <span>{article.statutoryReference}</span>
                    </div>
                  </div>
                )}

                <div
                  className="prose prose-slate max-w-none text-charcoal-800 leading-relaxed
                    [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-midnight-900 [&_h2]:mt-8 [&_h2]:mb-3
                    [&_h3]:font-serif [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-midnight-900 [&_h3]:mt-6 [&_h3]:mb-2
                    [&_p]:mb-4 [&_p]:text-[15.5px] [&_p]:leading-7
                    [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ul]:space-y-1.5
                    [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4 [&_ol]:space-y-1.5
                    [&_blockquote]:border-l-4 [&_blockquote]:border-champagne-500 [&_blockquote]:bg-ivory-50 [&_blockquote]:px-5 [&_blockquote]:py-3 [&_blockquote]:italic [&_blockquote]:text-midnight-900 [&_blockquote]:my-5
                    [&_a]:text-champagne-700 [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-midnight-900
                    [&_table]:w-full [&_table]:border-collapse [&_table]:my-5 [&_th]:bg-ivory-100 [&_th]:p-2.5 [&_th]:border [&_th]:border-ivory-300 [&_th]:text-left [&_td]:p-2.5 [&_td]:border [&_td]:border-ivory-300"
                  dangerouslySetInnerHTML={{ __html: article.content }}
                />

                <div className="pt-8 border-t border-ivory-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-midnight-900 text-champagne-400 flex items-center justify-center shrink-0">
                      <UserCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold">
                        Author &amp; Legal Research
                      </div>
                      <div className="font-serif text-base font-semibold text-midnight-900">
                        {article.authorName || 'Hossain Ahmed (Khan)'} · TaxVat LawAid
                      </div>
                    </div>
                  </div>
                  <Link
                    href="/booking"
                    className="inline-flex items-center gap-2 bg-midnight-900 hover:bg-midnight-800 text-white font-semibold px-5 py-3 rounded text-xs uppercase tracking-wider transition-colors"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-champagne-400" />
                    <span>Discuss This Matter</span>
                  </Link>
                </div>
              </div>
            </article>

            {/* Related Blog Articles */}
            {relatedArticles.length > 0 && (
              <div className="space-y-5">
                <h2 className="font-serif text-2xl font-semibold text-midnight-900">
                  Related Legal Briefings
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {relatedArticles.map((rel) => (
                    <Link
                      key={rel._id || rel.slug}
                      href={`/blog/${rel.slug}`}
                      className="bg-white rounded-lg border border-ivory-300 hover:border-champagne-500 p-5 shadow-sm transition-all flex flex-col justify-between group"
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-champagne-700">
                          {rel.category}
                        </span>
                        <h3 className="font-serif text-base font-semibold text-midnight-900 mt-1.5 mb-2 group-hover:text-champagne-700 line-clamp-2">
                          {rel.title}
                        </h3>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-midnight-900 mt-3">
                        <span>Read Article</span>
                        <ArrowRight className="h-3 w-3 text-champagne-600" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter content={content} services={services} />
    </div>
  );
}
