import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Calendar, CheckCircle2, Eye, Target } from 'lucide-react';
import { AboutFirmSection } from '@/components/public/AboutFirmSection';
import { ExpertiseAndWhyUsSection } from '@/components/public/ExpertiseAndWhyUsSection';
import { LeadCounselCard } from '@/components/public/LeadCounselCard';
import { ProcessTimelineSection } from '@/components/public/ProcessTimelineSection';
import { SiteFooter } from '@/components/public/SiteFooter';
import { SiteHeader } from '@/components/public/SiteHeader';
import { TrustCredibilityBar } from '@/components/public/TrustCredibilityBar';
import { fetchPublicSiteData } from '@/lib/serverData';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Us & Lead Counsel | TaxVat LawAid Bangladesh',
  description:
    'Meet Advocate Hossain Ahmed (Khan), Lead Counsel & Proprietor of TaxVat LawAid (Associated Practice: TaxAid). Integrated legal, income tax, VAT, customs, and corporate counsel in Ramna, Dhaka.',
  keywords: [
    'About TaxVat LawAid',
    'Advocate Hossain Ahmed Khan',
    'TaxAid Bangladesh',
    'Tax Consultant Dhaka',
    'Legal Counsel Ramna Dhaka',
    'Supreme Court Tax Lawyer',
  ],
  alternates: {
    canonical: 'https://taxvatlawaid.com/about',
  },
  openGraph: {
    title: 'About Us & Lead Counsel | TaxVat LawAid',
    description:
      'Meet Advocate Hossain Ahmed (Khan) and explore our integrated legal, tax, VAT, and corporate practice model in Dhaka, Bangladesh.',
    url: 'https://taxvatlawaid.com/about',
    images: ['https://taxvatlawaid.com/images/taxvat-og-preview.png'],
  },
};

export default async function AboutPage() {
  const { content, settings, services, navigation } = await fetchPublicSiteData();

  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': 'https://taxvatlawaid.com/about#webpage',
    url: 'https://taxvatlawaid.com/about',
    name: 'About TaxVat LawAid & Lead Counsel',
    description: content.aboutDescription,
    mainEntity: {
      '@type': 'LegalService',
      '@id': 'https://taxvatlawaid.com/#legalservice',
      name: 'TaxVat LawAid',
      founder: {
        '@type': 'Person',
        name: content.leadCounselName,
        jobTitle: content.leadCounselTitle,
      },
    },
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
        name: 'About Us',
        item: 'https://taxvatlawaid.com/about',
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <SiteHeader content={content} settings={settings} services={services} navigation={navigation} />
      <main className="flex-1">
        <section className="editorial-grid-dark text-white py-14 sm:py-20 border-b border-champagne-500/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-2.5 text-champagne-400 text-xs font-bold uppercase tracking-[0.18em] mb-4">
              <span className="h-px w-8 bg-champagne-400" />
              <span>{content.aboutBadge}</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight max-w-3xl mb-4">
              {content.aboutHeading}
            </h1>
            <p className="text-ivory-200/90 max-w-2xl text-base sm:text-lg leading-relaxed">
              {content.aboutDescription}
            </p>
          </div>
        </section>

        <TrustCredibilityBar content={content} />
        <LeadCounselCard content={content} />

        {/* Vision & Mission */}
        <section className="py-16 sm:py-20 bg-ivory-100 border-y border-ivory-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-lg border border-ivory-300 bg-white p-7 sm:p-9 shadow-sm space-y-4">
              <div className="h-11 w-11 rounded bg-midnight-900 text-champagne-400 flex items-center justify-center">
                <Eye className="h-5 w-5" />
              </div>
              <h2 className="font-serif text-2xl font-semibold text-midnight-900">
                Our Vision
              </h2>
              <p className="text-charcoal-600 leading-relaxed">{content.aboutVision}</p>
              <div className="pt-4">
                <Link
                  href="/booking"
                  className="inline-flex items-center gap-2 bg-midnight-900 hover:bg-midnight-800 text-white font-semibold px-5 py-3 rounded text-sm transition-colors"
                >
                  <Calendar className="h-4 w-4 text-champagne-400" />
                  <span>Book a Consultation</span>
                </Link>
              </div>
            </div>

            <div className="rounded-lg border border-ivory-300 bg-white p-7 sm:p-9 shadow-sm space-y-4">
              <div className="h-11 w-11 rounded bg-champagne-500 text-midnight-950 flex items-center justify-center">
                <Target className="h-5 w-5" />
              </div>
              <h2 className="font-serif text-2xl font-semibold text-midnight-900">
                Our Mission
              </h2>
              <ul className="space-y-3">
                {content.aboutMission.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-charcoal-700">
                    <CheckCircle2 className="h-4 w-4 text-champagne-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <ProcessTimelineSection content={content} />
        <AboutFirmSection content={content} />
        <ExpertiseAndWhyUsSection content={content} />
      </main>
      <SiteFooter content={content} services={services} />
    </div>
  );
}
