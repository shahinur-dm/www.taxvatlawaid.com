import React from 'react';
import type { Metadata } from 'next';
import { ContactSection } from '@/components/public/ContactSection';
import { LeadCounselCard } from '@/components/public/LeadCounselCard';
import { SiteFooter } from '@/components/public/SiteFooter';
import { SiteHeader } from '@/components/public/SiteHeader';
import { fetchPublicSiteData } from '@/lib/serverData';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact Chamber & Directions | Ramna, Dhaka | TaxVat LawAid',
  description:
    'Visit TaxVat LawAid & TaxAid at 14/7, Eastern Mansion, Lift-14, 67/9, Pioneer Road, Ramna, Dhaka. Hotlines: 01614-446444, 01343-226633. WhatsApp support available.',
  keywords: [
    'Contact TaxVat LawAid',
    'Tax Lawyer Phone Number Dhaka',
    'Tax Consultant Office Ramna Dhaka',
    'Advocate Hossain Ahmed Khan Contact',
    'TaxVat LawAid Chamber Address',
  ],
  alternates: {
    canonical: 'https://taxvatlawaid.com/contact',
  },
  openGraph: {
    title: 'Contact Chamber & Directions | TaxVat LawAid',
    description:
      'Ramna, Dhaka legal chamber contact information, telephone hotlines, WhatsApp, and location details.',
    url: 'https://taxvatlawaid.com/contact',
    images: ['https://taxvatlawaid.com/images/taxvat-og-preview.png'],
  },
};

export default async function ContactPage() {
  const { content, settings, services, navigation } = await fetchPublicSiteData();

  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    '@id': 'https://taxvatlawaid.com/contact#webpage',
    url: 'https://taxvatlawaid.com/contact',
    name: 'Contact TaxVat LawAid Chamber Desk',
    mainEntity: {
      '@type': 'LegalService',
      '@id': 'https://taxvatlawaid.com/#legalservice',
      name: 'TaxVat LawAid',
      telephone: ['+8801614446444', '+8801343226633'],
      email: 'taxvatlawaid@gmail.com',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '14/7, Eastern Mansion, Lift-14, 67/9, Pioneer Road, Ramna',
        addressLocality: 'Dhaka',
        postalCode: '1000',
        addressCountry: 'BD',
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
        name: 'Contact',
        item: 'https://taxvatlawaid.com/contact',
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <SiteHeader content={content} settings={settings} services={services} navigation={navigation} />
      <main className="flex-1">
        <section className="editorial-grid-dark text-white py-14 sm:py-18 border-b border-champagne-500/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-2.5 text-champagne-400 text-xs font-bold uppercase tracking-[0.18em] mb-3">
              <span className="h-px w-8 bg-champagne-400" />
              <span>Ramna, Dhaka Chamber</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight mb-3">
              Chamber &amp; Contact Information
            </h1>
            <p className="text-ivory-200/90 max-w-2xl text-base leading-relaxed">
              Reach our Ramna, Dhaka chamber by phone, WhatsApp, email, written inquiry, or schedule an online or in-person consultation.
            </p>
          </div>
        </section>
        <ContactSection content={content} settings={settings} />
        <LeadCounselCard content={content} />
      </main>
      <SiteFooter content={content} services={services} />
    </div>
  );
}
