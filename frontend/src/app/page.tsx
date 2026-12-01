import React from 'react';
import { HomePageClient } from '@/components/public/HomePageClient';
import { fetchPublicSiteData } from '@/lib/serverData';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const {
    content,
    settings,
    services,
    articles,
    blogCategories,
    navigation,
    team,
    gallery,
    heroBanners,
    heroBannerSettings,
  } = await fetchPublicSiteData();

  // FAQPage Schema for the homepage FAQ accordion
  const faqSchema = content.faqs && content.faqs.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  } : null;

  return (
    <>
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <HomePageClient
        content={content}
        settings={settings}
        services={services}
        articles={articles}
        blogCategories={blogCategories}
        navigation={navigation}
        team={team}
        gallery={gallery}
        heroBanners={heroBanners}
        heroBannerSettings={heroBannerSettings}
      />
    </>
  );
}
