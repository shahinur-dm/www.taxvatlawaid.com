'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { HeroBannerImageItem, HeroBannerSettingsData } from '@/types';

interface HeroBannerSliderProps {
  banners: HeroBannerImageItem[];
  settings: HeroBannerSettingsData;
  isPreview?: boolean;
}

export function HeroBannerSlider({
  banners,
  settings,
  isPreview = false,
}: HeroBannerSliderProps) {
  const activeSlides = banners
    .filter((b) => b.isActive !== false)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (currentIndex >= activeSlides.length && activeSlides.length > 0) {
      setCurrentIndex(0);
    }
  }, [activeSlides.length, currentIndex]);

  const totalSlides = activeSlides.length;

  const goToNext = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goToPrev = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const isAutoplayActive =
    settings.autoplayEnabled &&
    totalSlides > 1 &&
    !userPaused &&
    !(settings.pauseOnHover && isHovered) &&
    !reducedMotion;

  useEffect(() => {
    if (!isAutoplayActive) return;
    const intervalMs = (settings.transitionInterval || 5) * 1000;
    const timer = setInterval(goToNext, intervalMs);
    return () => clearInterval(timer);
  }, [isAutoplayActive, settings.transitionInterval, goToNext]);

  if (!settings.sliderEnabled || totalSlides === 0) {
    return null;
  }

  const overlayAlpha = Math.min(0.8, Math.max(0, (settings.overlayOpacity ?? 35) / 100));
  const useSlideEffect = settings.transitionEffect === 'slide' && !reducedMotion;
  const activeSlide = activeSlides[currentIndex] || activeSlides[0];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToNext();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || totalSlides <= 1) return;
    const diff = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goToPrev();
      else goToNext();
    }
    touchStartX.current = null;
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="TaxVat LawAid Showcase Slider"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`group relative w-full ${
        isPreview ? 'aspect-[16/10]' : 'aspect-[4/3] sm:aspect-[16/10] lg:aspect-[5/4]'
      } overflow-hidden rounded-2xl bg-midnight-950/60 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne-400/60`}
      style={{
        boxShadow: '0 24px 60px -15px rgba(5, 10, 20, 0.75)',
      }}
    >
      {/* Hairline subtle gold accent ring without harsh boxy border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-champagne-400/20 z-20"
      />

      {/* Slides Viewport */}
      {useSlideEffect ? (
        <div
          className="flex h-full w-full transition-transform duration-700 ease-editorial"
          style={{
            transform: `translate3d(-${currentIndex * 100}%, 0, 0)`,
          }}
        >
          {activeSlides.map((slide, idx) => {
            const isCurrent = idx === currentIndex;
            const imgSrc = failedSrcs[slide.id]
              ? '/images/hero-chamber.jpg'
              : slide.imageUrl || '/images/hero-chamber.jpg';

            return (
              <div
                key={slide.id || idx}
                className="relative h-full w-full shrink-0 overflow-hidden"
              >
                <img
                  src={imgSrc}
                  alt={slide.altText || slide.title || 'TaxVat LawAid Chamber'}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  onError={() =>
                    setFailedSrcs((prev) => ({ ...prev, [slide.id]: true }))
                  }
                  className="h-full w-full object-cover will-change-transform"
                  style={{
                    objectPosition: slide.objectPosition || 'center center',
                    transform:
                      settings.zoomEnabled && isCurrent && !reducedMotion
                        ? 'scale(1.065)'
                        : 'scale(1)',
                    transition: `transform ${
                      (settings.transitionInterval || 5) + 1.5
                    }s cubic-bezier(0.25, 0.1, 0.25, 1)`,
                  }}
                />
              </div>
            );
          })}
        </div>
      ) : (
        <div className="relative h-full w-full">
          {activeSlides.map((slide, idx) => {
            const isCurrent = idx === currentIndex;
            const imgSrc = failedSrcs[slide.id]
              ? '/images/hero-chamber.jpg'
              : slide.imageUrl || '/images/hero-chamber.jpg';

            return (
              <div
                key={slide.id || idx}
                aria-hidden={!isCurrent}
                className={`absolute inset-0 h-full w-full overflow-hidden transition-opacity ${
                  reducedMotion ? 'duration-200' : 'duration-1000 ease-editorial'
                } ${isCurrent ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'}`}
              >
                <img
                  src={imgSrc}
                  alt={slide.altText || slide.title || 'TaxVat LawAid Chamber'}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  onError={() =>
                    setFailedSrcs((prev) => ({ ...prev, [slide.id]: true }))
                  }
                  className="h-full w-full object-cover will-change-transform"
                  style={{
                    objectPosition: slide.objectPosition || 'center center',
                    transform:
                      settings.zoomEnabled && isCurrent && !reducedMotion
                        ? 'scale(1.07)'
                        : 'scale(1)',
                    transition: `transform ${
                      (settings.transitionInterval || 5) + 1.5
                    }s cubic-bezier(0.25, 0.1, 0.25, 1)`,
                  }}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Configurable Dark Navy Overlay & Soft Feathered Edge Gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        style={{
          backgroundColor: `rgba(10, 18, 32, ${overlayAlpha})`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-midnight-950/90 via-transparent to-midnight-950/30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-midnight-950/55 via-transparent to-midnight-950/25"
      />

      {/* Subtle Slide Caption & Top Control Bar */}
      {activeSlide?.title && (
        <div className="pointer-events-none absolute bottom-11 sm:bottom-12 left-5 right-5 z-20">
          <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-champagne-300/95 mb-1">
            <span className="h-px w-4 bg-champagne-400/80" />
            <span>Chamber Visuals</span>
          </div>
          <p className="font-serif text-sm sm:text-base font-medium text-white/95 line-clamp-1 drop-shadow">
            {activeSlide.title}
          </p>
        </div>
      )}

      {/* Pause / Resume Micro-Control */}
      {totalSlides > 1 && settings.autoplayEnabled && (
        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          aria-label={userPaused ? 'Resume slideshow' : 'Pause slideshow'}
          title={userPaused ? 'Resume slideshow' : 'Pause slideshow'}
          className="absolute top-3.5 right-3.5 z-20 h-8 w-8 rounded-full bg-midnight-950/60 hover:bg-midnight-900/90 text-ivory-200 hover:text-champagne-300 border border-white/15 backdrop-blur-sm flex items-center justify-center opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-all duration-300"
        >
          {userPaused ? (
            <Play className="h-3.5 w-3.5 ml-0.5" />
          ) : (
            <Pause className="h-3.5 w-3.5" />
          )}
        </button>
      )}

      {/* Left / Right Navigation Arrows */}
      {settings.showArrows && totalSlides > 1 && (
        <>
          <button
            type="button"
            onClick={goToPrev}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full bg-midnight-950/65 hover:bg-midnight-900/95 text-champagne-300 hover:text-champagne-200 border border-champagne-500/30 backdrop-blur-sm flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-all duration-300 shadow-lg"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={goToNext}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full bg-midnight-950/65 hover:bg-midnight-900/95 text-champagne-300 hover:text-champagne-200 border border-champagne-500/30 backdrop-blur-sm flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-all duration-300 shadow-lg"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </>
      )}

      {/* Bottom Navigation Dots */}
      {settings.showDots && totalSlides > 1 && (
        <div
          className="absolute bottom-3.5 left-5 right-5 z-20 flex items-center justify-between gap-3"
          role="tablist"
          aria-label="Slide selection"
        >
          <div className="flex items-center gap-1.5">
            {activeSlides.map((slide, idx) => {
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={slide.id || idx}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Go to slide ${idx + 1}`}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    isCurrent
                      ? 'w-6 bg-champagne-400 shadow-[0_0_8px_rgba(201,174,122,0.5)]'
                      : 'w-2 bg-white/40 hover:bg-white/75'
                  }`}
                />
              );
            })}
          </div>
          <span className="text-[11px] font-medium text-ivory-200/70 tabular-nums">
            {String(currentIndex + 1).padStart(2, '0')} /{' '}
            {String(totalSlides).padStart(2, '0')}
          </span>
        </div>
      )}
    </div>
  );
}
