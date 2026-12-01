'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  Check,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  LayoutTemplate,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { api, extractErrorMessage } from '@/lib/api';
import { FALLBACK_CONTENT } from '@/lib/defaults';
import { WebsiteContentData } from '@/types';

type PageTabId =
  | 'home'
  | 'about'
  | 'practice-areas'
  | 'services'
  | 'process'
  | 'faq'
  | 'contact';

const PAGE_TABS: Array<{ id: PageTabId; label: string; route: string }> = [
  { id: 'home', label: 'Home', route: '/' },
  { id: 'about', label: 'About Us', route: '/about' },
  { id: 'practice-areas', label: 'Practice Areas', route: '/#practice-areas' },
  { id: 'services', label: 'Our Services', route: '/services' },
  { id: 'process', label: 'Our Process', route: '/#process' },
  { id: 'faq', label: 'FAQ', route: '/#faq' },
  { id: 'contact', label: 'Contact', route: '/contact' },
];

export default function AdminPagesManagement() {
  const [activeTab, setActiveTab] = useState<PageTabId>('home');
  const [content, setContent] = useState<WebsiteContentData>(FALLBACK_CONTENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Staged image previews (Preview changes before publishing!)
  const [stagedAboutImage, setStagedAboutImage] = useState('');
  const [stagedHeroImage, setStagedHeroImage] = useState('');
  const [stagedCounselImage, setStagedCounselImage] = useState('');
  const [previewBannerOpen, setPreviewBannerOpen] = useState(false);

  const loadContent = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get<{ success: boolean; data: WebsiteContentData }>(
        '/content'
      );
      setContent({
        ...FALLBACK_CONTENT,
        ...(res.data?.data || {}),
        sectionVisibility: {
          hero: true,
          trustBar: true,
          about: true,
          leadCounsel: true,
          team: true,
          practiceAreas: true,
          whyChooseUs: true,
          process: true,
          booking: true,
          blog: true,
          faq: true,
          gallery: true,
          contact: true,
          ...(res.data?.data?.sectionVisibility || {}),
        },
      });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load page content.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const handleImageFileSelect = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type.toLowerCase())) {
      toast.error('Please upload a JPG, JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image exceeds 5 MB limit.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setter((ev.target?.result as string) || '');
    };
    reader.readAsDataURL(file);
  };

  const handleResetImage = async (sectionKey: 'aboutSection' | 'heroSection' | 'counselProfile') => {
    try {
      const res = await api.post<{ success: boolean; data?: { currentUrl?: string } }>(
        '/admin/site-images/reset',
        { sectionKey }
      );
      const fallbackUrl =
        sectionKey === 'aboutSection'
          ? '/images/about-chamber.jpg'
          : sectionKey === 'counselProfile'
          ? '/images/counsel-desk.jpg'
          : '/images/hero-chamber.jpg';
      const nextUrl = res.data?.data?.currentUrl || fallbackUrl;

      if (sectionKey === 'aboutSection') setStagedAboutImage('');
      if (sectionKey === 'heroSection') setStagedHeroImage('');
      if (sectionKey === 'counselProfile') setStagedCounselImage('');

      setContent((prev) => ({
        ...prev,
        images: { ...(prev.images || {}), [sectionKey]: nextUrl },
      }));
      toast.success('Image reset to default.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to reset image.'));
    }
  };

  const handleSaveAndPublish = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const nextImages = { ...(content.images || {}) };

      const uploadPairs: Array<[string, string]> = [
        ['aboutSection', stagedAboutImage],
        ['heroSection', stagedHeroImage],
        ['counselProfile', stagedCounselImage],
      ];

      for (const [sectionKey, dataUrl] of uploadPairs) {
        if (dataUrl && dataUrl.startsWith('data:image/')) {
          const uploadRes = await api.post<{ success: boolean; url: string }>(
            '/admin/site-images/upload',
            { sectionKey, imageBase64: dataUrl }
          );
          if (uploadRes.data?.url) {
            nextImages[sectionKey] = uploadRes.data.url;
          }
        }
      }

      const payload = {
        ...content,
        images: nextImages,
        faqs: (content.faqs || []).filter((f) => f.question.trim() && f.answer.trim()),
        coreValues: (content.coreValues || []).filter((v) => v.trim()),
      };

      const res = await api.patch<{ success: boolean; data: WebsiteContentData }>(
        '/admin/content',
        payload
      );

      setContent({ ...FALLBACK_CONTENT, ...res.data.data });
      setStagedAboutImage('');
      setStagedHeroImage('');
      setStagedCounselImage('');
      toast.success('Page updates saved & published to live website.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to publish page changes.'));
    } finally {
      setSaving(false);
    }
  };

  const currentTabMeta = PAGE_TABS.find((t) => t.id === activeTab)!;

  return (
    <AdminShell
      title="Page Management / CMS"
      subtitle="Manage existing page headings, descriptions, images, alt text, buttons, and section visibility without altering layouts"
    >
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-navy-800" />
        </div>
      ) : (
        <form onSubmit={handleSaveAndPublish} className="space-y-6">
          {/* Top Bar: Page Tabs & Save Button */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-navy-900 text-champagne-400 flex items-center justify-center shrink-0">
                  <LayoutTemplate className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    Structured Page Editor — {currentTabMeta.label}
                  </div>
                  <div className="text-xs text-slate-500">
                    Edits update live public copy, images, and visibility while preserving site design
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setPreviewBannerOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{previewBannerOpen ? 'Hide Preview' : 'Preview Draft'}</span>
                </button>
                <Link
                  href={currentTabMeta.route}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Live Page</span>
                </Link>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold shadow-sm disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{saving ? 'Publishing...' : 'Save & Publish Changes'}</span>
                </button>
              </div>
            </div>

            {/* Page Selector Tabs */}
            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
              {PAGE_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                    activeTab === tab.id
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Live Pre-Publish Preview Panel */}
          {previewBannerOpen && (
            <div className="bg-[#0B1528] text-white rounded-xl border border-navy-800 p-6 space-y-4">
              <div className="text-[11px] font-bold uppercase tracking-widest text-champagne-400">
                Pre-Publish Preview ({currentTabMeta.label})
              </div>
              {activeTab === 'about' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center bg-ivory-100 text-midnight-900 rounded-lg p-6">
                  <div className="md:col-span-6 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-widest text-champagne-600">
                      {content.aboutBadge}
                    </div>
                    <h3 className="font-serif text-2xl font-semibold">
                      {content.aboutHeading}
                    </h3>
                    <p className="text-xs text-charcoal-600 leading-relaxed">
                      {content.aboutDescription}
                    </p>
                  </div>
                  <div className="md:col-span-6">
                    <div className="aspect-[4/3] rounded-lg overflow-hidden border border-ivory-300 shadow">
                      <img
                        src={
                          stagedAboutImage ||
                          content.images?.aboutSection ||
                          '/images/about-chamber.jpg'
                        }
                        alt={content.aboutImageAlt || 'About preview'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              )}
              {activeTab === 'home' && (
                <div className="space-y-3 max-w-2xl">
                  <div className="text-xs uppercase tracking-widest text-champagne-300">
                    {content.heroBadge}
                  </div>
                  <h3 className="font-serif text-3xl font-semibold">{content.heroHeading}</h3>
                  <p className="text-sm text-ivory-200">{content.heroDescription}</p>
                  <div className="flex gap-3 pt-2">
                    <span className="px-4 py-2 rounded bg-champagne-500 text-midnight-950 text-xs font-bold">
                      {content.heroPrimaryCta} → {content.heroPrimaryCtaLink || '#booking'}
                    </span>
                    <span className="px-4 py-2 rounded border border-white/30 text-xs font-semibold">
                      {content.heroSecondaryCta} → {content.heroSecondaryCtaLink || '#practice-areas'}
                    </span>
                  </div>
                </div>
              )}
              {activeTab !== 'about' && activeTab !== 'home' && (
                <p className="text-xs text-slate-300">
                  Previewing live metadata &amp; section heading changes for{' '}
                  <strong>{currentTabMeta.label}</strong>. Click Save &amp; Publish to update the website.
                </p>
              )}
            </div>
          )}

          {/* TAB 1: HOME */}
          {activeTab === 'home' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
                  Hero Content &amp; Buttons
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Hero Badge Text
                    </label>
                    <input
                      value={content.heroBadge}
                      onChange={(e) => setContent({ ...content, heroBadge: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Hero Heading (H1)
                    </label>
                    <input
                      value={content.heroHeading}
                      onChange={(e) => setContent({ ...content, heroHeading: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Hero Description
                  </label>
                  <textarea
                    rows={3}
                    value={content.heroDescription}
                    onChange={(e) => setContent({ ...content, heroDescription: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Primary Button Text
                    </label>
                    <input
                      value={content.heroPrimaryCta}
                      onChange={(e) => setContent({ ...content, heroPrimaryCta: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Primary Button Link
                    </label>
                    <input
                      value={content.heroPrimaryCtaLink || '#booking'}
                      onChange={(e) =>
                        setContent({ ...content, heroPrimaryCtaLink: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Secondary Button Text
                    </label>
                    <input
                      value={content.heroSecondaryCta}
                      onChange={(e) =>
                        setContent({ ...content, heroSecondaryCta: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Secondary Button Link
                    </label>
                    <input
                      value={content.heroSecondaryCtaLink || '#practice-areas'}
                      onChange={(e) =>
                        setContent({ ...content, heroSecondaryCtaLink: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {/* Hero Background Image */}
                <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-5">
                  <div className="w-48 aspect-video rounded-lg overflow-hidden border border-slate-300 bg-slate-900 shrink-0">
                    <img
                      src={
                        stagedHeroImage ||
                        content.images?.heroSection ||
                        '/images/hero-chamber.jpg'
                      }
                      alt={content.heroImageAlt || 'Hero Background'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 w-full space-y-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        Hero Background Image Alt Text
                      </label>
                      <input
                        value={content.heroImageAlt || ''}
                        onChange={(e) => setContent({ ...content, heroImageAlt: e.target.value })}
                        placeholder="TaxVat LawAid Executive Legal Chamber"
                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-navy-900 text-white rounded-lg text-xs font-semibold cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Replace Hero Background</span>
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp"
                          onChange={(e) => handleImageFileSelect(e, setStagedHeroImage)}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => handleResetImage('heroSection')}
                        className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
                      >
                        Reset Default
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Homepage Section Visibility Matrix */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
                  Homepage Section Visibility Controls
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {[
                    { key: 'hero', label: 'Hero Section' },
                    { key: 'trustBar', label: 'Trust Credibility Bar' },
                    { key: 'about', label: 'About Us Section' },
                    { key: 'leadCounsel', label: 'Lead Counsel Card' },
                    { key: 'team', label: 'Our Lawyers / Team' },
                    { key: 'practiceAreas', label: 'Practice Areas' },
                    { key: 'whyChooseUs', label: 'Why Choose Us & Industries' },
                    { key: 'process', label: '6-Step Client Process' },
                    { key: 'booking', label: 'Appointment Booking' },
                    { key: 'blog', label: 'Blog Section' },
                    { key: 'faq', label: 'FAQ Section' },
                    { key: 'gallery', label: 'Photo & Video Gallery' },
                    { key: 'contact', label: 'Contact Section' },
                  ].map((sec) => (
                    <label
                      key={sec.key}
                      className="flex items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      <span>{sec.label}</span>
                      <input
                        type="checkbox"
                        checked={
                          content.sectionVisibility?.[
                            sec.key as keyof typeof content.sectionVisibility
                          ] !== false
                        }
                        onChange={(e) =>
                          setContent((prev) => ({
                            ...prev,
                            sectionVisibility: {
                              ...(prev.sectionVisibility || {}),
                              [sec.key]: e.target.checked,
                            },
                          }))
                        }
                        className="rounded border-slate-300"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ABOUT US */}
          {activeTab === 'about' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">
                  About Us Section &amp; Featured Image
                </h2>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={content.sectionVisibility?.about !== false}
                    onChange={(e) =>
                      setContent((prev) => ({
                        ...prev,
                        sectionVisibility: {
                          ...(prev.sectionVisibility || {}),
                          about: e.target.checked,
                        },
                      }))
                    }
                  />
                  <span>Section Visible</span>
                </label>
              </div>

              {/* About Us Image Upload / Preview / Replace / Reset / Alt Text */}
              <div className="p-5 rounded-xl border border-champagne-300/60 bg-ivory-50 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-champagne-600" />
                      About Us Highlighted Image
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Displayed in the About TaxVat LawAid section (4:3 aspect ratio preserved cleanly)
                    </p>
                  </div>
                  {stagedAboutImage && (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                      New Image Staged (Click Save &amp; Publish)
                    </span>
                  )}
                </div>

                <div className="flex flex-col md:flex-row items-center gap-6">
                  <div className="w-60 aspect-[4/3] rounded-lg overflow-hidden border border-ivory-300 shadow bg-slate-900 shrink-0">
                    <img
                      src={
                        stagedAboutImage ||
                        content.images?.aboutSection ||
                        '/images/about-chamber.jpg'
                      }
                      alt={content.aboutImageAlt || 'About Us Preview'}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 w-full space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Image Alt Text (SEO &amp; Accessibility)
                      </label>
                      <input
                        value={content.aboutImageAlt || ''}
                        onChange={(e) =>
                          setContent({ ...content, aboutImageAlt: e.target.value })
                        }
                        placeholder="Architectural Corporate Law Atrium"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload / Replace Image</span>
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                          onChange={(e) => handleImageFileSelect(e, setStagedAboutImage)}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => handleResetImage('aboutSection')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset / Remove Custom Image</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Section Eyebrow Badge
                  </label>
                  <input
                    value={content.aboutBadge}
                    onChange={(e) => setContent({ ...content, aboutBadge: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    About Heading
                  </label>
                  <input
                    value={content.aboutHeading}
                    onChange={(e) => setContent({ ...content, aboutHeading: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  About Description
                </label>
                <textarea
                  rows={3}
                  value={content.aboutDescription}
                  onChange={(e) =>
                    setContent({ ...content, aboutDescription: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Firm Vision Statement
                </label>
                <textarea
                  rows={2}
                  value={content.aboutVision}
                  onChange={(e) => setContent({ ...content, aboutVision: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    About CTA Link Text
                  </label>
                  <input
                    value={content.aboutCtaText || 'Read Firm Profile, Vision & Mission'}
                    onChange={(e) => setContent({ ...content, aboutCtaText: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    About CTA Link URL
                  </label>
                  <input
                    value={content.aboutCtaLink || '/about'}
                    onChange={(e) => setContent({ ...content, aboutCtaLink: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PRACTICE AREAS */}
          {activeTab === 'practice-areas' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">
                  Practice Areas Section Header
                </h2>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={content.sectionVisibility?.practiceAreas !== false}
                    onChange={(e) =>
                      setContent((prev) => ({
                        ...prev,
                        sectionVisibility: {
                          ...(prev.sectionVisibility || {}),
                          practiceAreas: e.target.checked,
                        },
                      }))
                    }
                  />
                  <span>Section Visible</span>
                </label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Section Badge
                  </label>
                  <input
                    value={content.practiceAreasBadge || ''}
                    onChange={(e) =>
                      setContent({ ...content, practiceAreasBadge: e.target.value })
                    }
                    placeholder="Core Legal & Regulatory Divisions"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Section Heading
                  </label>
                  <input
                    value={content.practiceAreasHeading || ''}
                    onChange={(e) =>
                      setContent({ ...content, practiceAreasHeading: e.target.value })
                    }
                    placeholder="Specialized Practice Areas"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Section Description
                </label>
                <textarea
                  rows={3}
                  value={content.practiceAreasDescription || ''}
                  onChange={(e) =>
                    setContent({ ...content, practiceAreasDescription: e.target.value })
                  }
                  placeholder="Structured representation and regulatory compliance across our 20 specialized practice areas..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="text-xs text-slate-600">
                  Manage the 20 individual Practice Division cards &amp; checklists in Services &amp; Divisions.
                </span>
                <Link
                  href="/admin/services"
                  className="text-xs font-bold text-navy-900 hover:underline"
                >
                  Open Services &amp; Divisions →
                </Link>
              </div>
            </div>
          )}

          {/* TAB 4: OUR SERVICES */}
          {activeTab === 'services' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
                Our Services Directory Page (/services)
              </h2>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Services Page Main Heading (H1)
                </label>
                <input
                  value={content.ourServicesHeading || ''}
                  onChange={(e) =>
                    setContent({ ...content, ourServicesHeading: e.target.value })
                  }
                  placeholder="Legal, Taxation, VAT, Customs & Corporate Services"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Services Page Subheading
                </label>
                <textarea
                  rows={2}
                  value={content.ourServicesSubheading || ''}
                  onChange={(e) =>
                    setContent({ ...content, ourServicesSubheading: e.target.value })
                  }
                  placeholder="Coordinated legal advisory, return preparation, regulatory registration..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {/* TAB 5: OUR PROCESS */}
          {activeTab === 'process' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">
                  Six-Step Client Process Section
                </h2>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={content.sectionVisibility?.process !== false}
                    onChange={(e) =>
                      setContent((prev) => ({
                        ...prev,
                        sectionVisibility: {
                          ...(prev.sectionVisibility || {}),
                          process: e.target.checked,
                        },
                      }))
                    }
                  />
                  <span>Section Visible</span>
                </label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Process Badge
                  </label>
                  <input
                    value={content.processBadge || ''}
                    onChange={(e) => setContent({ ...content, processBadge: e.target.value })}
                    placeholder="Disciplined Engagement Methodology"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Process Heading
                  </label>
                  <input
                    value={content.processHeading || ''}
                    onChange={(e) => setContent({ ...content, processHeading: e.target.value })}
                    placeholder="Six-Step Client Service Process"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Process Description
                </label>
                <textarea
                  rows={2}
                  value={content.processDescription || ''}
                  onChange={(e) =>
                    setContent({ ...content, processDescription: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-bold uppercase text-slate-500">
                  Editable Process Steps
                </h3>
                {(content.sixStepProcess || []).map((stepItem, sIdx) => (
                  <div
                    key={sIdx}
                    className="p-4 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3"
                  >
                    <input
                      value={stepItem.step}
                      onChange={(e) => {
                        const val = e.target.value;
                        setContent((prev) => ({
                          ...prev,
                          sixStepProcess: prev.sixStepProcess.map((s, i) =>
                            i === sIdx ? { ...s, step: val } : s
                          ),
                        }));
                      }}
                      className="md:col-span-2 rounded border border-slate-300 px-2.5 py-1.5 text-xs font-bold bg-white"
                    />
                    <input
                      value={stepItem.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setContent((prev) => ({
                          ...prev,
                          sixStepProcess: prev.sixStepProcess.map((s, i) =>
                            i === sIdx ? { ...s, title: val } : s
                          ),
                        }));
                      }}
                      className="md:col-span-4 rounded border border-slate-300 px-2.5 py-1.5 text-xs font-semibold bg-white"
                    />
                    <input
                      value={stepItem.description}
                      onChange={(e) => {
                        const val = e.target.value;
                        setContent((prev) => ({
                          ...prev,
                          sixStepProcess: prev.sixStepProcess.map((s, i) =>
                            i === sIdx ? { ...s, description: val } : s
                          ),
                        }));
                      }}
                      className="md:col-span-6 rounded border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: FAQ */}
          {activeTab === 'faq' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">
                  Frequently Asked Questions (FAQ)
                </h2>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={content.sectionVisibility?.faq !== false}
                      onChange={(e) =>
                        setContent((prev) => ({
                          ...prev,
                          sectionVisibility: {
                            ...(prev.sectionVisibility || {}),
                            faq: e.target.checked,
                          },
                        }))
                      }
                    />
                    <span>Section Visible</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setContent((prev) => ({
                        ...prev,
                        faqs: [...(prev.faqs || []), { question: '', answer: '' }],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Question
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    FAQ Badge
                  </label>
                  <input
                    value={content.faqBadge || ''}
                    onChange={(e) => setContent({ ...content, faqBadge: e.target.value })}
                    placeholder="Common Client Questions"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    FAQ Heading
                  </label>
                  <input
                    value={content.faqHeading || ''}
                    onChange={(e) => setContent({ ...content, faqHeading: e.target.value })}
                    placeholder="Frequently Asked Questions"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  FAQ Description
                </label>
                <input
                  value={content.faqDescription || ''}
                  onChange={(e) => setContent({ ...content, faqDescription: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-3 pt-2">
                {(content.faqs || []).map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        value={faq.question}
                        onChange={(e) => {
                          const val = e.target.value;
                          setContent((prev) => ({
                            ...prev,
                            faqs: prev.faqs.map((f, i) =>
                              i === idx ? { ...f, question: val } : f
                            ),
                          }));
                        }}
                        placeholder="Question..."
                        className="flex-1 rounded border border-slate-300 px-3 py-1.5 text-sm font-semibold bg-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setContent((prev) => ({
                            ...prev,
                            faqs: prev.faqs.filter((_, i) => i !== idx),
                          }))
                        }
                        className="p-2 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => {
                        const val = e.target.value;
                        setContent((prev) => ({
                          ...prev,
                          faqs: prev.faqs.map((f, i) =>
                            i === idx ? { ...f, answer: val } : f
                          ),
                        }));
                      }}
                      placeholder="Answer..."
                      className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm bg-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: CONTACT */}
          {activeTab === 'contact' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">
                  Contact Page &amp; Chamber Directory
                </h2>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={content.sectionVisibility?.contact !== false}
                    onChange={(e) =>
                      setContent((prev) => ({
                        ...prev,
                        sectionVisibility: {
                          ...(prev.sectionVisibility || {}),
                          contact: e.target.checked,
                        },
                      }))
                    }
                  />
                  <span>Section Visible</span>
                </label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Contact Eyebrow Badge
                  </label>
                  <input
                    value={content.contactBadge || ''}
                    onChange={(e) => setContent({ ...content, contactBadge: e.target.value })}
                    placeholder="Chamber & Office Directory"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Contact Heading
                  </label>
                  <input
                    value={content.contactHeading || ''}
                    onChange={(e) => setContent({ ...content, contactHeading: e.target.value })}
                    placeholder="Connect With Our Dhaka Chamber"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Contact Description
                </label>
                <textarea
                  rows={2}
                  value={content.contactDescription || ''}
                  onChange={(e) =>
                    setContent({ ...content, contactDescription: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Phone Hotline
                  </label>
                  <input
                    value={content.contactPhone}
                    onChange={(e) => setContent({ ...content, contactPhone: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    WhatsApp Number
                  </label>
                  <input
                    value={content.contactWhatsapp}
                    onChange={(e) => setContent({ ...content, contactWhatsapp: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Email Address
                  </label>
                  <input
                    value={content.contactEmail}
                    onChange={(e) => setContent({ ...content, contactEmail: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Office / Chamber Address
                </label>
                <input
                  value={content.officeAddress}
                  onChange={(e) => setContent({ ...content, officeAddress: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}
        </form>
      )}
    </AdminShell>
  );
}
