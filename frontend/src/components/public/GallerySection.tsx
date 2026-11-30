'use client';

import React, { useEffect, useState } from 'react';
import {
  ExternalLink,
  Eye,
  Film,
  Image as ImageIcon,
  Play,
  Sparkles,
  X,
  Youtube,
} from 'lucide-react';
import { GalleryItem } from '@/types';
import { RevealOnScroll } from './RevealOnScroll';

interface GallerySectionProps {
  items?: GalleryItem[];
}

function getYouTubeId(url: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

export function GallerySection({ items = [] }: GallerySectionProps) {
  const publishedItems = items.filter((i) => i.isPublished !== false);

  const [filterType, setFilterType] = useState<'all' | 'photo' | 'video'>('all');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeMedia, setActiveMedia] = useState<GalleryItem | null>(null);

  // Close lightbox on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveMedia(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (publishedItems.length === 0) {
    return null;
  }

  // Categories list
  const categories = Array.from(
    new Set(publishedItems.map((i) => i.category).filter(Boolean))
  );

  const filteredItems = publishedItems.filter((item) => {
    if (filterType !== 'all' && item.type !== filterType) return false;
    if (activeCategory !== 'all' && item.category !== activeCategory) return false;
    return true;
  });

  return (
    <section
      id="gallery"
      className="py-20 lg:py-28 bg-[#0B1528] text-white border-t border-navy-900/80 relative overflow-hidden"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/3 left-1/4 w-[500px] h-[300px] bg-[#C29B38]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <RevealOnScroll delayMs={60} direction="up">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 mb-3">
                <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#C29B38] font-sans flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#C29B38]" />
                  CHAMBER MEDIA &amp; ADVOCACY
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-normal text-white tracking-tight leading-[1.15]">
                Chamber, Hearings &amp; Video Gallery
              </h2>

              <p className="mt-4 text-sm sm:text-base text-slate-300 font-sans font-light leading-relaxed">
                Explore our Ramna chamber consultation facilities, legal research suites, courtroom advocacy archives, and tax seminars.
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex bg-navy-900/90 p-1 rounded-xl border border-navy-700/60 shadow-inner text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setFilterType('all')}
                  className={`px-3.5 py-1.5 rounded-lg transition ${
                    filterType === 'all'
                      ? 'bg-[#C29B38] text-navy-950 font-bold shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  All Media
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType('photo')}
                  className={`px-3.5 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                    filterType === 'photo'
                      ? 'bg-[#C29B38] text-navy-950 font-bold shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  Photos
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType('video')}
                  className={`px-3.5 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                    filterType === 'video'
                      ? 'bg-red-600 text-white font-bold shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Youtube className="w-3.5 h-3.5" />
                  Videos
                </button>
              </div>
            </div>
          </div>
        </RevealOnScroll>

        {/* Category tags row */}
        {categories.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 mb-8 text-xs">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1 rounded-full border transition ${
                activeCategory === 'all'
                  ? 'border-[#C29B38] bg-[#C29B38]/20 text-[#E7C875] font-semibold'
                  : 'border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1 rounded-full border transition ${
                  activeCategory === cat
                    ? 'border-[#C29B38] bg-[#C29B38]/20 text-[#E7C875] font-semibold'
                    : 'border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Gallery Media Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredItems.map((item, idx) => {
            const ytid = item.type === 'video' ? getYouTubeId(item.youtubeUrl || item.mediaUrl) : null;
            const thumb =
              item.thumbnailUrl ||
              (ytid ? `https://img.youtube.com/vi/${ytid}/hqdefault.jpg` : item.mediaUrl);

            return (
              <RevealOnScroll
                key={item._id || item.title}
                delayMs={(idx % 3) * 80}
                direction="up"
                durationMs={600}
              >
                <div
                  onClick={() => setActiveMedia(item)}
                  className="group relative bg-[#070D19] rounded-2xl overflow-hidden border border-navy-800/80 shadow-xl cursor-pointer transition-all duration-300 hover:-translate-y-2 hover:border-[#C29B38]/60 hover:shadow-2xl flex flex-col h-full"
                >
                {/* Media Image / Aspect Container */}
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                  <img
                    src={thumb || '/images/about-chamber.jpg'}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/images/about-chamber.jpg';
                    }}
                  />

                  {/* Dark gradient vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070D19] via-transparent to-black/30" />

                  {/* Type Badge & Category */}
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-white shadow-md ${
                        item.type === 'video' ? 'bg-red-600' : 'bg-[#0B1528] border border-white/10'
                      }`}
                    >
                      {item.type === 'video' ? (
                        <>
                          <Youtube className="w-3 h-3" /> Video
                        </>
                      ) : (
                        <>
                          <ImageIcon className="w-3 h-3 text-[#C29B38]" /> Photo
                        </>
                      )}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-black/60 text-slate-200 backdrop-blur-sm border border-white/10">
                      {item.category}
                    </span>
                  </div>

                  {/* Video Play Button Overlay */}
                  {item.type === 'video' && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-14 h-14 rounded-full bg-red-600/90 group-hover:bg-red-600 text-white flex items-center justify-center shadow-xl group-hover:scale-110 transition duration-300">
                        <Play className="w-6 h-6 ml-1 fill-white" />
                      </div>
                    </div>
                  )}

                  {/* Photo Hover Icon */}
                  {item.type === 'photo' && (
                    <div className="absolute bottom-3 right-3 p-2 rounded-lg bg-black/60 text-white opacity-0 group-hover:opacity-100 transition duration-300 backdrop-blur-sm">
                      <Eye className="w-4 h-4 text-[#C29B38]" />
                    </div>
                  )}
                </div>

                {/* Card Meta Content */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-serif font-bold text-white group-hover:text-[#E2C77A] transition leading-snug line-clamp-2">
                      {item.title}
                    </h3>

                    {item.caption && (
                      <p className="mt-2 text-xs text-slate-400 font-sans font-light leading-relaxed line-clamp-2">
                        {item.caption}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 mt-3 border-t border-navy-800/80 flex items-center justify-between text-[11px] text-slate-500 font-sans">
                    <span className="capitalize">{item.category}</span>
                    <span className="text-[#C29B38] font-medium flex items-center gap-1 group-hover:translate-x-0.5 transition">
                      {item.type === 'video' ? 'Watch Video' : 'View Full Image'} &rarr;
                    </span>
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          );
        })}
      </div>
      </div>

      {/* Full-Screen Lightbox / Video Modal */}
      {activeMedia && (
        <div
          onClick={() => setActiveMedia(null)}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 lg:p-8 animate-in fade-in duration-200"
        >
          {/* Close button */}
          <button
            onClick={() => setActiveMedia(null)}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition z-50"
            title="Close (Esc)"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full flex flex-col items-center max-h-[90vh]"
          >
            {activeMedia.type === 'video' ? (
              <div className="w-full aspect-video rounded-2xl overflow-hidden shadow-2xl bg-black border border-white/10">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${getYouTubeId(
                    activeMedia.youtubeUrl || activeMedia.mediaUrl
                  )}?autoplay=1`}
                  title={activeMedia.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="max-h-[75vh] rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-slate-950">
                <img
                  src={activeMedia.mediaUrl || activeMedia.thumbnailUrl}
                  alt={activeMedia.title}
                  className="max-h-[75vh] w-auto object-contain mx-auto rounded-2xl"
                />
              </div>
            )}

            {/* Lightbox Caption & Details */}
            <div className="text-center mt-5 max-w-2xl text-white">
              <span className="text-xs uppercase font-bold tracking-widest text-[#C29B38] block mb-1">
                {activeMedia.category}
              </span>
              <h3 className="text-lg sm:text-xl font-serif font-bold text-white">
                {activeMedia.title}
              </h3>
              {activeMedia.caption && (
                <p className="text-xs sm:text-sm text-slate-300 font-light mt-2 leading-relaxed">
                  {activeMedia.caption}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
