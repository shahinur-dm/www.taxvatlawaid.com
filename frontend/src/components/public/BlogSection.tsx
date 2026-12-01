import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calendar, Clock } from 'lucide-react';
import { ArticleItem, BlogCategoryItem } from '@/types';
import { RevealOnScroll } from './RevealOnScroll';

interface BlogSectionProps {
  articles: ArticleItem[];
  categories?: BlogCategoryItem[];
}

export function BlogSection({ articles, categories = [] }: BlogSectionProps) {
  const published = articles.filter((a) => a.isPublished !== false).slice(0, 3);

  return (
    <section id="blog" className="py-20 sm:py-24 bg-white border-t border-ivory-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2.5 text-champagne-600 text-xs font-bold uppercase tracking-[0.18em] mb-3">
                <BookOpen className="h-4 w-4" />
                <span>Legal Blog &amp; Statutory Briefings</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-midnight-900 tracking-tight mb-3">
                Latest Tax, VAT &amp; Corporate Law Articles
              </h2>
              <p className="text-charcoal-600 text-base leading-relaxed">
                Authoritative guides on Income Tax Act 2023, VAT &amp; Mushak compliance, Customs HS Code classification, BIDA approvals, and RJSC corporate governance.
              </p>
            </div>

            <Link
              href="/blog"
              className="btn-hover-sheen inline-flex items-center gap-2 bg-midnight-900 hover:bg-midnight-800 text-white text-sm font-semibold px-5 py-3 rounded transition-all shrink-0 shadow-sm group"
            >
              <span>View All Blogs</span>
              <ArrowRight className="h-4 w-4 text-champagne-400 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </RevealOnScroll>

        {/* Category quick links */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-10">
            {categories.slice(0, 7).map((cat) => (
              <Link
                key={cat._id || cat.slug}
                href={`/blog/category/${encodeURIComponent(cat.slug)}`}
                className="px-3.5 py-1.5 rounded bg-ivory-100 border border-ivory-300 hover:border-champagne-500 text-xs font-semibold text-midnight-900 transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        )}

        {published.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {published.map((article, idx) => (
              <RevealOnScroll key={article._id || article.slug} delayMs={idx * 85} direction="up">
                <article className="card-hover-lift h-full bg-ivory-50 rounded-xl border border-ivory-300 hover:border-champagne-500 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-midnight-900/10 transition-all duration-300 flex flex-col justify-between group">
                  <div>
                    {/* Featured Image */}
                    <Link
                      href={`/blog/${article.slug}`}
                      className="block relative aspect-[16/10] overflow-hidden bg-midnight-950"
                    >
                      <img
                        src={article.featuredImage || '/images/about-chamber.jpg'}
                        alt={article.featuredImageAlt || article.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-midnight-950/60 via-transparent to-transparent"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-midnight-950/85 backdrop-blur-sm border border-champagne-500/30 text-[10px] font-bold uppercase tracking-wider text-champagne-300">
                        {article.category}
                      </span>
                    </Link>

                    <div className="p-6">
                      <div className="flex items-center gap-4 text-xs text-charcoal-500 mb-3">
                        {article.publishedAt && (
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-champagne-600" />
                            <span>
                              {new Date(article.publishedAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>
                          </span>
                        )}
                        {article.readingTimeMinutes && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-champagne-600" />
                            <span>{article.readingTimeMinutes} min read</span>
                          </span>
                        )}
                      </div>

                      <h3 className="font-serif text-xl font-semibold text-midnight-900 mb-2.5 leading-snug group-hover:text-champagne-700 transition-colors">
                        <Link href={`/blog/${article.slug}`}>{article.title}</Link>
                      </h3>

                      <p className="text-sm text-charcoal-600 leading-relaxed line-clamp-3">
                        {article.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-4 border-t border-ivory-200 flex items-center justify-between text-xs font-semibold">
                    <span className="text-charcoal-500 truncate max-w-[160px]">
                      {article.authorName || 'TaxVat LawAid'}
                    </span>
                    <Link
                      href={`/blog/${article.slug}`}
                      className="inline-flex items-center gap-1.5 text-midnight-900 hover:text-champagne-700 font-bold uppercase tracking-wider shrink-0 group/btn"
                    >
                      <span>Read Article</span>
                      <ArrowRight className="h-3.5 w-3.5 text-champagne-600 transition-transform group-hover/btn:translate-x-0.5" />
                    </Link>
                  </div>
                </article>
              </RevealOnScroll>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-ivory-300 bg-ivory-100 p-8 text-center">
            <p className="text-sm text-charcoal-600">
              Verified Tax, VAT, Customs, and Corporate Law publications are curated in our Blog directory.
            </p>
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 mt-4 bg-midnight-900 text-white text-xs font-semibold px-5 py-2.5 rounded"
            >
              <span>Visit Blog Directory</span>
              <ArrowRight className="h-3.5 w-3.5 text-champagne-400" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
