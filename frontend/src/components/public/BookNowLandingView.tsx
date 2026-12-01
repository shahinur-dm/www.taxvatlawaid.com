'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import { BookNowGalleryImage, BookNowLandingSnapshot } from '@/types';

interface BookNowLandingViewProps {
  snapshot: BookNowLandingSnapshot;
  isPreview?: boolean;
  onExitPreview?: () => void;
}

function ActionLink({
  href,
  className,
  children,
}: {
  href?: string;
  className: string;
  children: React.ReactNode;
}) {
  const url = (href || '/booking').trim() || '/booking';
  const isExternal =
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('tel:') ||
    url.startsWith('mailto:');

  if (isExternal) {
    return (
      <a
        href={url}
        target={url.startsWith('http') ? '_blank' : undefined}
        rel={url.startsWith('http') ? 'noopener noreferrer' : undefined}
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={url} className={className}>
      {children}
    </Link>
  );
}

export function BookNowLandingView({
  snapshot,
  isPreview = false,
  onExitPreview,
}: BookNowLandingViewProps) {
  const visibleSections = [...(snapshot.sections || [])]
    .filter((sec) => sec.isVisible !== false)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  const visibleGallery = [...(snapshot.galleryImages || [])]
    .filter((img) => img.isVisible !== false && Boolean(img.imageUrl))
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight' && visibleGallery.length > 1) {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % visibleGallery.length));
      }
      if (e.key === 'ArrowLeft' && visibleGallery.length > 1) {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + visibleGallery.length) % visibleGallery.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, visibleGallery.length]);

  const activeLightboxItem: BookNowGalleryImage | null =
    lightboxIdx !== null && visibleGallery[lightboxIdx] ? visibleGallery[lightboxIdx] : null;

  return (
    <div className="bg-white text-charcoal-800">
      {isPreview && (
        <div className="bg-amber-500 text-midnight-950 px-4 py-2.5 text-xs sm:text-sm font-semibold flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2">
            <Eye className="h-4 w-4 shrink-0" />
            <span>
              Admin Draft Preview Mode — You are viewing unpublished edits. Live public visitors still see the published version until you click Publish.
            </span>
          </div>
          {onExitPreview && (
            <button
              type="button"
              onClick={onExitPreview}
              className="px-3 py-1 rounded bg-midnight-950 text-white text-xs font-semibold hover:bg-midnight-800 transition"
            >
              Exit Preview
            </button>
          )}
        </div>
      )}

      {/* Hero Section */}
      <section className="editorial-grid-dark text-white py-14 sm:py-20 lg:py-24 border-b border-champagne-500/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              {snapshot.badgeText && (
                <div className="inline-flex items-center gap-2.5 text-champagne-300 text-xs font-bold uppercase tracking-[0.2em] mb-4">
                  <span className="h-px w-8 bg-champagne-400" />
                  <span>{snapshot.badgeText}</span>
                </div>
              )}

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[3.1rem] font-semibold tracking-tight leading-[1.12] text-white mb-5">
                {snapshot.heading}
              </h1>

              {snapshot.subheading && (
                <p className="text-base sm:text-lg text-champagne-100/95 font-medium leading-relaxed mb-4">
                  {snapshot.subheading}
                </p>
              )}

              {snapshot.description && (
                <p className="text-sm sm:text-base text-ivory-200/90 leading-relaxed mb-8 max-w-2xl whitespace-pre-line">
                  {snapshot.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3.5">
                {snapshot.primaryCtaLabel && (
                  <ActionLink
                    href={snapshot.primaryCtaLink || '/booking'}
                    className="inline-flex items-center gap-2.5 bg-champagne-500 hover:bg-champagne-400 text-midnight-950 font-semibold px-6 py-3.5 rounded transition-all text-sm tracking-wide shadow-lg"
                  >
                    <Calendar className="h-4 w-4" />
                    <span>{snapshot.primaryCtaLabel}</span>
                  </ActionLink>
                )}

                {snapshot.secondaryCtaLabel && (
                  <ActionLink
                    href={snapshot.secondaryCtaLink || 'tel:01614446444'}
                    className="inline-flex items-center gap-2 border border-white/30 hover:border-champagne-400 hover:bg-white/5 text-white font-medium px-6 py-3.5 rounded transition-all text-sm tracking-wide"
                  >
                    {snapshot.secondaryCtaLink?.startsWith('tel:') ? (
                      <Phone className="h-4 w-4 text-champagne-300" />
                    ) : null}
                    <span>{snapshot.secondaryCtaLabel}</span>
                    <ArrowRight className="h-4 w-4 text-champagne-300" />
                  </ActionLink>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-2xl border border-champagne-400/25 aspect-[4/3] sm:aspect-[16/10] lg:aspect-[5/4]">
                <img
                  src={snapshot.heroImageUrl || '/images/hero-chamber.jpg'}
                  alt={snapshot.heroImageAlt || snapshot.heading}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modular Landing Page Sections */}
      {visibleSections.length > 0 && (
        <section className="py-14 sm:py-20 bg-ivory-50/70 border-b border-ivory-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
            {visibleSections.map((section) => {
              const bullets = (section.content || '')
                .split('\n')
                .map((line) => line.trim())
                .filter(Boolean);
              const hasImage = Boolean(section.imageUrl && section.imageUrl.trim());
              const isFullWidth = section.layout === 'full-width' || !hasImage;

              if (isFullWidth) {
                return (
                  <div
                    key={section.id}
                    className="bg-white rounded-2xl border border-ivory-300 p-7 sm:p-10 shadow-sm"
                  >
                    {section.subtitle && (
                      <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-champagne-700 mb-2">
                        {section.subtitle}
                      </div>
                    )}
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-midnight-900 mb-4">
                      {section.title}
                    </h2>
                    <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed whitespace-pre-line mb-5">
                      {section.description}
                    </p>
                    {bullets.length > 0 && (
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                        {bullets.map((line, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm text-charcoal-700">
                            <CheckCircle2 className="h-4 w-4 text-champagne-600 shrink-0 mt-0.5" />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {hasImage && (
                      <div className="mt-5 overflow-hidden rounded-xl border border-ivory-300 aspect-[16/7]">
                        <img
                          src={section.imageUrl}
                          alt={section.imageAlt || section.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    {section.ctaLabel && (
                      <div className="mt-6">
                        <ActionLink
                          href={section.ctaLink || '/booking'}
                          className="inline-flex items-center gap-2 bg-midnight-900 hover:bg-midnight-800 text-white text-sm font-semibold px-5 py-3 rounded-lg transition"
                        >
                          <span>{section.ctaLabel}</span>
                          <ArrowRight className="h-4 w-4" />
                        </ActionLink>
                      </div>
                    )}
                  </div>
                );
              }

              const imageFirst = section.layout === 'text-right';

              return (
                <div
                  key={section.id}
                  className="bg-white rounded-2xl border border-ivory-300 p-6 sm:p-9 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
                >
                  <div className={`lg:col-span-7 ${imageFirst ? 'lg:order-2' : 'lg:order-1'}`}>
                    {section.subtitle && (
                      <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-champagne-700 mb-2">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>{section.subtitle}</span>
                      </div>
                    )}
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-midnight-900 mb-3.5">
                      {section.title}
                    </h2>
                    <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed whitespace-pre-line mb-5">
                      {section.description}
                    </p>
                    {bullets.length > 0 && (
                      <ul className="space-y-2.5 mb-6">
                        {bullets.map((line, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm text-charcoal-700">
                            <CheckCircle2 className="h-4 w-4 text-champagne-600 shrink-0 mt-0.5" />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {section.ctaLabel && (
                      <ActionLink
                        href={section.ctaLink || '/booking'}
                        className="inline-flex items-center gap-2 bg-midnight-900 hover:bg-midnight-800 text-white text-sm font-semibold px-5 py-3 rounded-lg transition"
                      >
                        <span>{section.ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" />
                      </ActionLink>
                    )}
                  </div>

                  <div className={`lg:col-span-5 ${imageFirst ? 'lg:order-1' : 'lg:order-2'}`}>
                    <div className="overflow-hidden rounded-xl border border-ivory-300 aspect-[4/3]">
                      <img
                        src={section.imageUrl}
                        alt={section.imageAlt || section.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Responsive Gallery Section */}
      {snapshot.galleryEnabled !== false && visibleGallery.length > 0 && (
        <section className="py-14 sm:py-20 bg-white border-b border-ivory-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <div className="inline-flex items-center gap-2.5 text-champagne-700 text-xs font-bold uppercase tracking-[0.18em] mb-2">
                <span className="h-px w-8 bg-champagne-600" />
                <span>Chamber Visual Showcase</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-midnight-900 mb-3">
                {snapshot.galleryHeading || 'Chamber Gallery'}
              </h2>
              {snapshot.gallerySubheading && (
                <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed">
                  {snapshot.gallerySubheading}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleGallery.map((img, idx) => (
                <button
                  key={img.id || idx}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group text-left bg-ivory-50 rounded-xl border border-ivory-300 overflow-hidden shadow-sm hover:shadow-md transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne-500"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                    <img
                      src={img.imageUrl}
                      alt={img.altText || img.title || 'TaxVat LawAid Chamber Photo'}
                      loading="lazy"
                      className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                  {(img.title || img.caption) && (
                    <div className="p-4">
                      {img.title && (
                        <h3 className="font-serif text-base font-semibold text-midnight-900 mb-1">
                          {img.title}
                        </h3>
                      )}
                      {img.caption && (
                        <p className="text-xs sm:text-sm text-charcoal-600 line-clamp-2">
                          {img.caption}
                        </p>
                      )}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Bottom CTA Banner */}
      {snapshot.bottomCtaHeading && (
        <section className="py-14 sm:py-16 editorial-grid-dark text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold mb-4">
              {snapshot.bottomCtaHeading}
            </h2>
            {snapshot.bottomCtaDescription && (
              <p className="text-sm sm:text-base text-ivory-200/90 max-w-2xl mx-auto mb-7 leading-relaxed">
                {snapshot.bottomCtaDescription}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-center gap-3.5">
              {snapshot.bottomCtaLabel && (
                <ActionLink
                  href={snapshot.bottomCtaLink || '/booking'}
                  className="inline-flex items-center gap-2 bg-brandRed-600 hover:bg-brandRed-700 text-white font-semibold px-7 py-3.5 rounded-lg text-sm shadow-lg transition"
                >
                  <span>{snapshot.bottomCtaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </ActionLink>
              )}
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 border border-white/30 hover:border-champagne-400 text-white font-medium px-6 py-3.5 rounded-lg text-sm transition"
              >
                <span>Contact Chamber</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Lightbox Modal */}
      {activeLightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title || 'Gallery image preview'}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="absolute top-3 right-3 z-10 h-9 w-9 rounded-full bg-midnight-950/80 text-white hover:bg-midnight-900 flex items-center justify-center"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative bg-slate-950 flex items-center justify-center max-h-[72vh]">
              <img
                src={activeLightboxItem.imageUrl}
                alt={activeLightboxItem.altText || activeLightboxItem.title}
                className="max-h-[72vh] w-auto max-w-full object-contain"
              />
              {visibleGallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((prev) =>
                        prev === null
                          ? 0
                          : (prev - 1 + visibleGallery.length) % visibleGallery.length
                      )
                    }
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-midnight-950/75 text-white hover:bg-midnight-900 flex items-center justify-center"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((prev) =>
                        prev === null ? 0 : (prev + 1) % visibleGallery.length
                      )
                    }
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-midnight-950/75 text-white hover:bg-midnight-900 flex items-center justify-center"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {(activeLightboxItem.title || activeLightboxItem.caption) && (
              <div className="p-4 sm:p-5 bg-white">
                {activeLightboxItem.title && (
                  <h3 className="font-serif text-lg font-semibold text-midnight-900">
                    {activeLightboxItem.title}
                  </h3>
                )}
                {activeLightboxItem.caption && (
                  <p className="text-sm text-charcoal-600 mt-1">{activeLightboxItem.caption}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
