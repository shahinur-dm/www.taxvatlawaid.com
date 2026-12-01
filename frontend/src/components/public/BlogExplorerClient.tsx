'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calendar, Clock, Search, Sparkles } from 'lucide-react';
import { ArticleItem, BlogCategoryItem } from '@/types';

interface BlogExplorerClientProps {
  articles: ArticleItem[];
  categories: BlogCategoryItem[];
  initialCategory?: string;
}

const PAGE_SIZE = 6;

export function BlogExplorerClient({
  articles,
  categories,
  initialCategory = 'All',
}: BlogExplorerClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const publishedOnly = useMemo(
    () => articles.filter((a) => a.isPublished !== false),
    [articles]
  );

  const filtered = useMemo(() => {
    return publishedOnly.filter((a) => {
      if (
        selectedCategory !== 'All' &&
        a.category.toLowerCase() !== selectedCategory.toLowerCase()
      ) {
        return false;
      }
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        (a.primaryKeyword || '').toLowerCase().includes(q) ||
        (a.statutoryReference || '').toLowerCase().includes(q)
      );
    });
  }, [publishedOnly, selectedCategory, query]);

  const featuredArticle = !query.trim() && filtered.length > 0 ? filtered[0] : null;
  const remainingArticles = featuredArticle ? filtered.slice(1) : filtered;
  const paginatedArticles = remainingArticles.slice(0, visibleCount);
  const hasMore = remainingArticles.length > visibleCount;

  return (
    <section className="py-14 sm:py-16 bg-ivory-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Category Filter & Search */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b border-ivory-300">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setVisibleCount(PAGE_SIZE);
              }}
              className={`px-3.5 py-2 rounded text-xs font-semibold transition-all border ${
                selectedCategory === 'All'
                  ? 'bg-midnight-900 text-white border-midnight-900'
                  : 'bg-white text-midnight-900 border-ivory-300 hover:border-champagne-500'
              }`}
            >
              All Topics
            </button>
            {categories.map((cat) => {
              const active =
                selectedCategory.toLowerCase() === cat.name.toLowerCase() ||
                selectedCategory.toLowerCase() === cat.slug.toLowerCase();
              return (
                <Link
                  key={cat._id || cat.slug}
                  href={`/blog/category/${encodeURIComponent(cat.slug)}`}
                  className={`px-3.5 py-2 rounded text-xs font-semibold transition-all border ${
                    active
                      ? 'bg-midnight-900 text-white border-midnight-900'
                      : 'bg-white text-midnight-900 border-ivory-300 hover:border-champagne-500'
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="h-4 w-4 text-charcoal-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search blog articles..."
              className="w-full rounded border border-ivory-300 bg-white pl-10 pr-4 py-2 text-sm outline-none focus:border-midnight-900"
            />
          </div>
        </div>

        {/* Featured Blog Spotlight */}
        {featuredArticle && (
          <article className="bg-white rounded-xl border border-ivory-300 overflow-hidden shadow-md grid grid-cols-1 lg:grid-cols-12 group">
            <Link
              href={`/blog/${featuredArticle.slug}`}
              className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto overflow-hidden bg-midnight-950"
            >
              <img
                src={featuredArticle.featuredImage || '/images/about-chamber.jpg'}
                alt={featuredArticle.featuredImageAlt || featuredArticle.title}
                className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-105"
              />
              <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded bg-champagne-500 text-midnight-950 text-[11px] font-bold uppercase tracking-wider shadow">
                <Sparkles className="h-3 w-3" />
                <span>Featured Briefing</span>
              </div>
            </Link>

            <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-3 text-xs mb-3">
                  <span className="font-bold uppercase tracking-wider text-champagne-700">
                    {featuredArticle.category}
                  </span>
                  {featuredArticle.publishedAt && (
                    <span className="inline-flex items-center gap-1 text-charcoal-500">
                      <Calendar className="h-3.5 w-3.5 text-champagne-600" />
                      <span>
                        {new Date(featuredArticle.publishedAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </span>
                  )}
                  {featuredArticle.readingTimeMinutes && (
                    <span className="inline-flex items-center gap-1 text-charcoal-500">
                      <Clock className="h-3.5 w-3.5 text-champagne-600" />
                      <span>{featuredArticle.readingTimeMinutes} min read</span>
                    </span>
                  )}
                </div>

                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-midnight-900 mb-3 leading-snug group-hover:text-champagne-700 transition-colors">
                  <Link href={`/blog/${featuredArticle.slug}`}>{featuredArticle.title}</Link>
                </h2>

                <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed">
                  {featuredArticle.summary}
                </p>
              </div>

              <div className="pt-5 border-t border-ivory-200 flex items-center justify-between gap-4">
                <span className="text-xs font-semibold text-charcoal-500">
                  By {featuredArticle.authorName || 'Hossain Ahmed (Khan)'}
                </span>
                <Link
                  href={`/blog/${featuredArticle.slug}`}
                  className="inline-flex items-center gap-2 bg-midnight-900 hover:bg-midnight-800 text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded transition-colors"
                >
                  <span>Read Article</span>
                  <ArrowRight className="h-3.5 w-3.5 text-champagne-400" />
                </Link>
              </div>
            </div>
          </article>
        )}

        {/* Blog Grid */}
        {paginatedArticles.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedArticles.map((article) => (
                <article
                  key={article._id || article.slug}
                  className="card-hover-lift bg-white rounded-xl border border-ivory-300 hover:border-champagne-500 overflow-hidden shadow-sm transition-all flex flex-col justify-between group"
                >
                  <div>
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
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-midnight-950/85 backdrop-blur-sm border border-champagne-500/30 text-[10px] font-bold uppercase tracking-wider text-champagne-300">
                        {article.category}
                      </span>
                    </Link>

                    <div className="p-6">
                      <div className="flex items-center gap-4 text-xs text-charcoal-500 mb-2.5">
                        {article.publishedAt && (
                          <span className="inline-flex items-center gap-1">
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
                      className="inline-flex items-center gap-1 text-midnight-900 hover:text-champagne-700 font-bold uppercase tracking-wider shrink-0"
                    >
                      <span>Read Article</span>
                      <ArrowRight className="h-3.5 w-3.5 text-champagne-600" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {/* Load More Button */}
            {hasMore && (
              <div className="text-center pt-4">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="inline-flex items-center gap-2 bg-midnight-900 hover:bg-midnight-800 text-white text-xs font-bold uppercase tracking-wider px-6 py-3 rounded shadow-sm transition-colors"
                >
                  <span>Load More Articles</span>
                  <ArrowRight className="h-3.5 w-3.5 text-champagne-400" />
                </button>
              </div>
            )}
          </>
        ) : !featuredArticle ? (
          <div className="rounded-lg border border-ivory-300 bg-white p-10 text-center space-y-3">
            <BookOpen className="h-8 w-8 text-champagne-600 mx-auto" />
            <h3 className="font-serif text-xl font-semibold text-midnight-900">
              No Published Articles Matching Your Filter
            </h3>
            <p className="text-sm text-charcoal-600 max-w-md mx-auto">
              Try clearing the search query or selecting another legal practice category.
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
