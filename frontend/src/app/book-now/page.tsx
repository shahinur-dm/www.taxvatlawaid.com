import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { BookNowClientPage } from '@/components/public/BookNowClientPage';
import { BookNowLandingView } from '@/components/public/BookNowLandingView';
import { SiteFooter } from '@/components/public/SiteFooter';
import { SiteHeader } from '@/components/public/SiteHeader';
import { fetchPublicBookNowLanding, fetchPublicSiteData } from '@/lib/serverData';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const landing = await fetchPublicBookNowLanding();
  const title = landing.seoTitle || `${landing.heading} | TaxVat LawAid`;
  const description =
    landing.seoDescription ||
    landing.subheading ||
    'Book priority legal, Income Tax, VAT, Customs, and corporate compliance consultations with TaxVat LawAid.';

  return {
    title,
    description,
    alternates: {
      canonical: 'https://taxvatlawaid.com/book-now',
    },
    openGraph: {
      title,
      description,
      url: 'https://taxvatlawaid.com/book-now',
      images: [
        landing.heroImageUrl?.startsWith('http')
          ? landing.heroImageUrl
          : 'https://taxvatlawaid.com/images/taxvat-og-preview.png',
      ],
    },
  };
}

export default async function BookNowPage() {
  const [{ content, settings, services, navigation }, publishedSnapshot] = await Promise.all([
    fetchPublicSiteData(),
    fetchPublicBookNowLanding(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader content={content} settings={settings} services={services} navigation={navigation} />
      <main className="flex-1">
        <Suspense fallback={<BookNowLandingView snapshot={publishedSnapshot} />}>
          <BookNowClientPage publishedSnapshot={publishedSnapshot} />
        </Suspense>
      </main>
      <SiteFooter content={content} services={services} />
    </div>
  );
}
