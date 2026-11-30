'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { ServiceItem } from '@/types';

interface GlassServiceCardProps {
  svc: ServiceItem;
  idx: number;
  icon: React.ElementType;
  onSelectQuickChecklist: (svc: ServiceItem) => void;
}

export function GlassServiceCard({
  svc,
  idx,
  icon: Icon,
  onSelectQuickChecklist,
}: GlassServiceCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    // Only calculate spotlight on fine pointers (desktop/laptops)
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleMouseLeave = () => {
    setMousePos(null);
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative h-full rounded-xl p-7 sm:p-8 flex flex-col justify-between group overflow-hidden transition-all duration-500 ease-editorial
        bg-white/85 backdrop-blur-md border border-ivory-300/80
        hover:border-champagne-400/80 hover:bg-white/95
        shadow-[0_4px_20px_-4px_rgba(16,27,45,0.05),0_1px_3px_rgba(16,27,45,0.03)]
        hover:shadow-[0_20px_40px_-12px_rgba(16,27,45,0.12),0_4px_12px_rgba(184,154,98,0.12)]
        hover:-translate-y-2 cursor-default will-change-[transform,box-shadow]"
    >
      {/* Dynamic Cursor Spotlight / Glass Reflection */}
      {mousePos && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px transition-opacity duration-300 opacity-100"
          style={{
            background: `radial-gradient(420px circle at ${mousePos.x}px ${mousePos.y}px, rgba(184, 154, 98, 0.12), transparent 70%)`,
          }}
        />
      )}

      {/* Subtle top iridescent hairline sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-champagne-400/30 to-transparent group-hover:via-champagne-400/80 transition-all duration-500"
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-4 mb-6">
          {/* Enhanced Glass Icon Container */}
          <div className="h-11 w-11 rounded-lg bg-midnight-900 text-champagne-400 flex items-center justify-center shrink-0 
            shadow-sm group-hover:bg-champagne-500 group-hover:text-midnight-950 group-hover:shadow-[0_0_16px_rgba(184,154,98,0.35)] 
            group-hover:scale-105 transition-all duration-300 ease-editorial">
            <Icon className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
          </div>

          {/* Clean Numbering with subtle hover opacity shift */}
          <span className="font-serif text-2xl font-semibold text-champagne-600/70 group-hover:text-champagne-600 tabular-nums transition-colors duration-300">
            {String(idx + 1).padStart(2, '0')}
          </span>
        </div>

        {/* Category Tag */}
        <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-champagne-700 mb-2 transition-colors group-hover:text-champagne-800">
          {svc.categoryTag}
        </div>

        {/* Title */}
        <h3 className="font-serif text-xl sm:text-[22px] font-semibold text-midnight-900 mb-3 leading-snug group-hover:text-midnight-700 transition-colors">
          <Link
            href={`/services/${svc.slug}`}
            className="hover:underline decoration-champagne-500 underline-offset-4"
          >
            {svc.title}
          </Link>
        </h3>

        {/* Short Description */}
        <p className="text-sm text-charcoal-600 leading-relaxed mb-5">
          {svc.shortDescription}
        </p>

        {/* Detailed Service Highlights */}
        {svc.detailedServices && svc.detailedServices.length > 0 && (
          <ul className="space-y-1.5 mb-6 pt-4 border-t border-ivory-200/80">
            {svc.detailedServices.slice(0, 3).map((item, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-xs text-charcoal-600 group-hover:text-charcoal-800 transition-colors"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-champagne-500 shrink-0 mt-1.5 group-hover:scale-125 transition-transform" />
                <span className="line-clamp-1">{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Card Bottom Actions */}
      <div className="relative z-10 pt-4 border-t border-ivory-200/80 flex items-center justify-between gap-3">
        <Link
          href={`/services/${svc.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-midnight-900 hover:text-champagne-700 transition-colors group/link"
        >
          <span>Read More</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
        </Link>

        <button
          type="button"
          onClick={() => onSelectQuickChecklist(svc)}
          className="text-xs font-semibold text-charcoal-500 hover:text-midnight-900 transition-colors py-1 px-2 rounded hover:bg-ivory-200/50"
        >
          Quick Checklist
        </button>
      </div>
    </article>
  );
}
