import React from 'react';
import Link from 'next/link';
import { Calendar, CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import { WebsiteContentData } from '@/types';
import { ImageReveal } from './ImageReveal';
import { RevealOnScroll } from './RevealOnScroll';
import { SubtleParallax } from './SubtleParallax';
import { TaxAidBrand } from './TaxAidBrand';
import { TextMaskReveal } from './TextMaskReveal';

interface LeadCounselCardProps {
  content: WebsiteContentData;
}

export function LeadCounselCard({ content }: LeadCounselCardProps) {
  const whatsappDigits = (content.contactWhatsapp || '01614446444').replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${whatsappDigits.startsWith('88') ? whatsappDigits : `88${whatsappDigits}`}`;

  const focusMandates = [
    'Income Tax & Corporate Tax Advisory, Audits & Appeals',
    'VAT, Supplementary Duty, BIN & Mushak Compliance',
    'RJSC Company Formation, Filings & Corporate Governance',
    'Appellate Tribunals, High Court Division & Writ Petitions',
  ];

  return (
    <section className="py-16 sm:py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Editorial Architectural Chamber Visual with Parallax Depth & Smooth Image Reveal */}
          <div className="lg:col-span-5">
            <RevealOnScroll delayMs={80} direction="up" durationMs={800}>
              <SubtleParallax speed={0.04}>
                <div className="relative rounded-lg overflow-hidden bg-midnight-900 shadow-2xl shadow-midnight-900/15 border border-ivory-300 group">
                  <ImageReveal delayMs={100} durationMs={1100} className="aspect-[3/4]">
                    <div className="relative w-full h-full">
                      <img
                        src={content.images?.counselProfile || '/images/counsel-desk.jpg'}
                        alt={`${content.leadCounselName} - Chamber Briefs & Desk`}
                        className="h-full w-full object-cover object-center transition-transform duration-700 ease-editorial group-hover:scale-[1.04]"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-midnight-950/90 via-midnight-950/20 to-transparent"
                      />
                      <div className="absolute bottom-0 inset-x-0 p-6 text-white">
                        <div className="flex items-center gap-2 text-champagne-300 text-[11px] font-semibold uppercase tracking-[0.18em] mb-1.5">
                          <span className="h-px w-6 bg-champagne-400" />
                          <span>Chamber Leadership</span>
                        </div>
                        <div className="font-serif text-xl font-semibold text-white">
                          {content.leadCounselName}
                        </div>
                        <div className="text-xs text-ivory-200/85 mt-0.5 flex items-center gap-1.5">
                          <span>{content.leadCounselTitle} ·</span>
                          <TaxAidBrand darkBg={true} />
                        </div>
                      </div>
                    </div>
                  </ImageReveal>
                </div>
              </SubtleParallax>
            </RevealOnScroll>
          </div>

          {/* Right Editorial Partner Profile */}
          <div className="lg:col-span-7 space-y-6">
            <RevealOnScroll delayMs={60} direction="up">
              <div>
                <div className="inline-flex items-center gap-2.5 text-champagne-600 text-xs font-bold uppercase tracking-[0.18em] mb-3">
                  <span className="h-px w-8 bg-champagne-500" />
                  <span>Lead Counsel &amp; Proprietor</span>
                </div>

                <TextMaskReveal
                  delayMs={120}
                  durationMs={900}
                  as="h2"
                  className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-midnight-900 tracking-tight leading-tight"
                >
                  {content.leadCounselName}
                </TextMaskReveal>

                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm sm:text-base">
                  <span className="font-semibold text-charcoal-800">
                    {content.leadCounselCredentials}
                  </span>
                  <span className="text-champagne-500">•</span>
                  <span className="font-semibold text-champagne-700">
                    {content.leadCounselTitle}
                  </span>
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={150} direction="up">
              <div className="p-4 rounded-lg bg-ivory-100 border border-ivory-300">
                <div className="text-xs font-bold uppercase tracking-[0.14em] text-midnight-900 mb-1">
                  Core Practice Specialisation
                </div>
                <div className="text-sm text-charcoal-700 font-medium">
                  {content.leadCounselPracticeLine}
                </div>
              </div>
            </RevealOnScroll>

            {/* Focus Mandates with Staggered Sequence */}
            <div className="space-y-2.5 pt-1">
              {focusMandates.map((item, idx) => (
                <RevealOnScroll key={item} delayMs={160 + idx * 40} direction="up">
                  <div className="card-hover-lift flex items-start gap-3 p-3 rounded bg-ivory-50 border border-ivory-200 text-xs sm:text-[13.5px] text-charcoal-800 hover:border-champagne-400 transition-all">
                    <CheckCircle2 className="h-4 w-4 text-champagne-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                </RevealOnScroll>
              ))}
            </div>

            {/* Actions */}
            <RevealOnScroll delayMs={300} direction="up">
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href="#booking"
                  className="btn-hover-sheen inline-flex items-center gap-2 bg-midnight-900 hover:bg-midnight-800 text-white font-semibold px-6 py-3.5 rounded text-sm transition-all shadow-md active:scale-[0.98]"
                >
                  <Calendar className="h-4 w-4 text-champagne-400" />
                  <span>Request Consultation</span>
                </Link>

                <a
                  href="tel:01614446444"
                  className="btn-hover-sheen inline-flex items-center gap-2 bg-ivory-100 hover:bg-ivory-200 border border-ivory-300 text-charcoal-800 font-medium px-5 py-3.5 rounded text-sm transition-all"
                >
                  <Phone className="h-4 w-4 text-champagne-600" />
                  <span>Call: 01614446444 / 01343226633</span>
                </a>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-hover-sheen inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-medium px-5 py-3.5 rounded text-sm transition-all"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Desk</span>
                </a>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </div>
    </section>
  );
}
