import React from 'react';
import Link from 'next/link';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { WebsiteContentData } from '@/types';
import { ImageReveal } from './ImageReveal';
import { RevealOnScroll } from './RevealOnScroll';
import { SubtleParallax } from './SubtleParallax';
import { TextMaskReveal } from './TextMaskReveal';

interface AboutFirmSectionProps {
  content: WebsiteContentData;
}

export function AboutFirmSection({ content }: AboutFirmSectionProps) {
  return (
    <section id="about" className="py-20 sm:py-24 bg-ivory-100 border-y border-ivory-300 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Editorial Narrative & 6 Core Pillars */}
          <div className="lg:col-span-6 space-y-6">
            <RevealOnScroll delayMs={50} direction="up">
              <div className="inline-flex items-center gap-2.5 text-champagne-600 text-xs font-bold uppercase tracking-[0.18em]">
                <span className="h-px w-8 bg-champagne-500" />
                <span>{content.aboutBadge}</span>
              </div>
            </RevealOnScroll>

            <div>
              <TextMaskReveal
                delayMs={100}
                durationMs={900}
                as="h2"
                className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-midnight-900 tracking-tight leading-[1.14]"
              >
                {content.aboutHeading}
              </TextMaskReveal>
            </div>

            <RevealOnScroll delayMs={160} direction="up">
              <p className="text-charcoal-600 text-base sm:text-[17px] leading-relaxed">
                {content.aboutDescription}
              </p>
            </RevealOnScroll>

            {/* Integrated Practice Pillars with Staggered Reveal */}
            <div className="pt-2">
              <RevealOnScroll delayMs={200} direction="up">
                <div className="text-xs font-bold uppercase tracking-[0.14em] text-midnight-900 mb-3">
                  Foundational Practice Principles
                </div>
              </RevealOnScroll>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {content.coreValues.map((value, idx) => (
                  <RevealOnScroll key={value} delayMs={200 + idx * 45} direction="up">
                    <div className="card-hover-lift flex items-center gap-2 px-3.5 py-2.5 rounded bg-white border border-ivory-300 text-xs sm:text-[13px] font-semibold text-midnight-900 shadow-sm hover:border-champagne-400 hover:shadow-md transition-all">
                      <span className="text-[11px] font-serif text-champagne-600 tabular-nums">
                        0{idx + 1}
                      </span>
                      <span>{value}</span>
                    </div>
                  </RevealOnScroll>
                ))}
              </div>
            </div>

            <RevealOnScroll delayMs={350} direction="up">
              <div className="pt-3 flex flex-wrap items-center gap-6">
                <Link
                  href={content.aboutCtaLink || '/about'}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-midnight-900 hover:text-champagne-700 transition-colors group"
                >
                  <span>{content.aboutCtaText || 'Read Firm Profile, Vision & Mission'}</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform text-champagne-600" />
                </Link>
              </div>
            </RevealOnScroll>
          </div>

          {/* Right Architectural Chamber Composition with Subtle Parallax & Image Motion */}
          <div className="lg:col-span-6">
            <RevealOnScroll delayMs={120} direction="up" durationMs={800}>
              <div className="relative">
                <SubtleParallax speed={0.04}>
                  <div className="rounded-lg overflow-hidden border border-ivory-300 shadow-xl shadow-midnight-900/10 bg-white group">
                    <ImageReveal delayMs={150} durationMs={1100} className="aspect-[4/3]">
                      <img
                        src={content.images?.aboutSection || '/images/about-chamber.jpg'}
                        alt={content.aboutImageAlt || 'Architectural Corporate Law Atrium'}
                        className="h-full w-full object-cover object-center transition-transform duration-700 ease-editorial group-hover:scale-[1.03]"
                      />
                    </ImageReveal>
                  </div>
                </SubtleParallax>

                {/* Editorial Grounded Caption Bar */}
                <div className="mt-4 bg-white border border-ivory-300 rounded-lg p-5 shadow-sm flex items-start gap-3.5 card-hover-lift">
                  <div className="h-10 w-10 rounded bg-midnight-900 text-champagne-400 flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-[0.14em] text-midnight-900">
                      Integrated Legal &amp; Compliance Model
                    </div>
                    <p className="text-xs sm:text-[13px] text-charcoal-600 mt-1 leading-relaxed">
                      To be a trusted and respected legal and corporate compliance partner in Bangladesh, known for professional integrity, practical legal solutions and client-focused service.
                    </p>
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </div>
    </section>
  );
}
