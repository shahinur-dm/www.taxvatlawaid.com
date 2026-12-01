'use client';

import React, { useState } from 'react';
import {
  ArticleItem,
  BlogCategoryItem,
  GalleryItem,
  HeroBannerImageItem,
  HeroBannerSettingsData,
  NavigationMenuItem,
  PublicSettings,
  ServiceCategory,
  ServiceItem,
  TeamMemberItem,
  WebsiteContentData,
} from '@/types';
import { AboutFirmSection } from './AboutFirmSection';
import { BlogSection } from './BlogSection';
import { BookingSection } from './BookingSection';
import { ContactSection } from './ContactSection';
import { ExpertiseAndWhyUsSection } from './ExpertiseAndWhyUsSection';
import { FaqSection } from './FaqSection';
import { GallerySection } from './GallerySection';
import { HeroSection } from './HeroSection';
import { LeadCounselCard } from './LeadCounselCard';
import { PracticeAreasSection } from './PracticeAreasSection';
import { ProcessTimelineSection } from './ProcessTimelineSection';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { TeamMembersSection } from './TeamMembersSection';
import { TrustCredibilityBar } from './TrustCredibilityBar';

interface HomePageClientProps {
  content: WebsiteContentData;
  settings: PublicSettings;
  services: ServiceItem[];
  articles?: ArticleItem[];
  blogCategories?: BlogCategoryItem[];
  navigation?: NavigationMenuItem[];
  team?: TeamMemberItem[];
  gallery?: GalleryItem[];
  heroBanners?: HeroBannerImageItem[];
  heroBannerSettings?: HeroBannerSettingsData;
}

export function HomePageClient({
  content,
  settings,
  services,
  articles = [],
  blogCategories = [],
  navigation,
  team = [],
  gallery = [],
  heroBanners,
  heroBannerSettings,
}: HomePageClientProps) {
  const [preselectedCategory, setPreselectedCategory] = useState<
    ServiceCategory | undefined
  >(undefined);

  const vis = content.sectionVisibility || {};

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader
        content={content}
        settings={settings}
        services={services}
        navigation={navigation}
        transparentOverHero
      />
      <main className="flex-1">
        {vis.hero !== false && (
          <HeroSection
            content={content}
            heroBanners={heroBanners}
            heroBannerSettings={heroBannerSettings}
          />
        )}
        {vis.trustBar !== false && <TrustCredibilityBar content={content} />}
        {vis.about !== false && <AboutFirmSection content={content} />}
        {vis.leadCounsel !== false && <LeadCounselCard content={content} />}
        {vis.team !== false && <TeamMembersSection members={team} />}
        {vis.practiceAreas !== false && (
          <PracticeAreasSection
            services={services}
            badge={content.practiceAreasBadge}
            heading={content.practiceAreasHeading}
            description={content.practiceAreasDescription}
            onBookService={(cat) => setPreselectedCategory(cat)}
          />
        )}
        {vis.whyChooseUs !== false && <ExpertiseAndWhyUsSection content={content} />}
        {vis.process !== false && <ProcessTimelineSection content={content} />}
        {vis.booking !== false && (
          <BookingSection
            content={content}
            settings={settings}
            preselectedCategory={preselectedCategory}
          />
        )}
        {/* Homepage Blog Section directly above FAQ Section */}
        {vis.blog !== false && (
          <BlogSection articles={articles} categories={blogCategories} />
        )}
        {vis.faq !== false && (
          <FaqSection
            faqs={content.faqs}
            badge={content.faqBadge}
            heading={content.faqHeading}
            description={content.faqDescription}
          />
        )}
        {vis.gallery !== false && <GallerySection items={gallery} />}
        {vis.contact !== false && (
          <ContactSection content={content} settings={settings} />
        )}
      </main>
      <SiteFooter content={content} services={services} />
    </div>
  );
}
