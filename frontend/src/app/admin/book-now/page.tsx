'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FileEdit,
  Globe,
  GripVertical,
  Image as ImageIcon,
  Images,
  Layers,
  Loader2,
  Monitor,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Send,
  Smartphone,
  Tablet,
  Trash2,
  Upload,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { BookNowLandingView } from '@/components/public/BookNowLandingView';
import { api, extractErrorMessage } from '@/lib/api';
import { FALLBACK_BOOK_NOW_SNAPSHOT } from '@/lib/defaults';
import {
  BookNowAdminState,
  BookNowGalleryImage,
  BookNowLandingSnapshot,
  BookNowSectionItem,
} from '@/types';

type TabKey = 'content' | 'sections' | 'gallery' | 'preview' | 'publish';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

interface StagedGalleryUpload {
  tempId: string;
  fileName: string;
  dataUrl: string;
  title: string;
  caption: string;
  altText: string;
}

function readAndOptimizeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_MIME_TYPES.includes(file.type.toLowerCase())) {
      reject(
        new Error(`"${file.name}" is not supported. Allowed formats: JPG, JPEG, PNG, WebP.`)
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      reject(new Error(`"${file.name}" exceeds the 5 MB upload limit.`));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Failed to read "${file.name}".`));
    reader.onload = (ev) => {
      const originalDataUrl = ev.target?.result as string;
      const img = new window.Image();
      img.onerror = () => resolve(originalDataUrl);
      img.onload = () => {
        const maxWidth = 1920;
        const maxHeight = 1440;
        let { width, height } = img;

        if (width <= maxWidth && height <= maxHeight && file.size <= 1.2 * 1024 * 1024) {
          resolve(originalDataUrl);
          return;
        }

        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(originalDataUrl);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const outputMime =
          file.type === 'image/png' && file.size <= 2 * 1024 * 1024 ? 'image/png' : 'image/webp';
        resolve(canvas.toDataURL(outputMime, 0.86));
      };
      img.src = originalDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function BookNowManagerInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tabParam = (searchParams.get('tab') as TabKey) || 'content';
  const [activeTab, setActiveTab] = useState<TabKey>(tabParam);

  const [loading, setLoading] = useState(true);
  const [savingDraft, setSavingDraft] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [discarding, setDiscarding] = useState(false);

  const [adminState, setAdminState] = useState<BookNowAdminState | null>(null);
  const [draft, setDraft] = useState<BookNowLandingSnapshot>(FALLBACK_BOOK_NOW_SNAPSHOT);
  const [hasLocalEdits, setHasLocalEdits] = useState(false);

  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadingSectionId, setUploadingSectionId] = useState<string | null>(null);
  const [replacingGalleryId, setReplacingGalleryId] = useState<string | null>(null);

  // Staged multiple gallery images with preview before uploading/saving
  const [stagedUploads, setStagedUploads] = useState<StagedGalleryUpload[]>([]);
  const [committingStaged, setCommittingStaged] = useState(false);

  // Drag & Drop indexes
  const [dragGalleryIdx, setDragGalleryIdx] = useState<number | null>(null);
  const [dragOverGalleryIdx, setDragOverGalleryIdx] = useState<number | null>(null);
  const [dragSectionIdx, setDragSectionIdx] = useState<number | null>(null);
  const [dragOverSectionIdx, setDragOverSectionIdx] = useState<number | null>(null);

  // Preview viewport switcher
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  const heroInputRef = useRef<HTMLInputElement | null>(null);
  const galleryMultiInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (['content', 'sections', 'gallery', 'preview', 'publish'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const switchTab = (next: TabKey) => {
    setActiveTab(next);
    router.replace(`/admin/book-now?tab=${next}`, { scroll: false });
  };

  const fetchAdminState = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ success: boolean; data: BookNowAdminState }>('/admin/book-now');
      if (res.data?.data) {
        setAdminState(res.data.data);
        setDraft(res.data.data.draft);
        setHasLocalEdits(false);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminState();
  }, [fetchAdminState]);

  const updateDraft = (updater: (prev: BookNowLandingSnapshot) => BookNowLandingSnapshot) => {
    setDraft((prev) => updater(prev));
    setHasLocalEdits(true);
  };

  const uploadMediaFile = async (file: File): Promise<{ url: string; fileName: string }> => {
    const dataUrl = await readAndOptimizeImage(file);
    const res = await api.post<{
      success: boolean;
      data: { id: string; url: string; fileName: string };
    }>('/admin/book-now/media', {
      imageData: dataUrl,
      fileName: file.name,
    });
    return { url: res.data.data.url, fileName: res.data.data.fileName };
  };

  const handleHeroImageUpload = async (file: File) => {
    setUploadingHero(true);
    try {
      const uploaded = await uploadMediaFile(file);
      updateDraft((prev) => ({
        ...prev,
        heroImageUrl: uploaded.url,
        heroImageAlt: prev.heroImageAlt || file.name.replace(/\.[^.]+$/, ''),
      }));
      toast.success('Hero image uploaded to draft. Click Save Draft or Publish to persist.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : extractErrorMessage(err));
    } finally {
      setUploadingHero(false);
    }
  };

  const handleSectionImageUpload = async (sectionId: string, file: File) => {
    setUploadingSectionId(sectionId);
    try {
      const uploaded = await uploadMediaFile(file);
      updateDraft((prev) => ({
        ...prev,
        sections: prev.sections.map((sec) =>
          sec.id === sectionId
            ? {
                ...sec,
                imageUrl: uploaded.url,
                imageAlt: sec.imageAlt || sec.title || file.name.replace(/\.[^.]+$/, ''),
              }
            : sec
        ),
      }));
      toast.success('Section image uploaded to draft.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : extractErrorMessage(err));
    } finally {
      setUploadingSectionId(null);
    }
  };

  const handleStageMultipleGalleryFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const nextStaged: StagedGalleryUpload[] = [];
    for (const file of Array.from(files)) {
      try {
        const dataUrl = await readAndOptimizeImage(file);
        const cleanTitle = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
        nextStaged.push({
          tempId: `staged-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          fileName: file.name,
          dataUrl,
          title: cleanTitle,
          caption: '',
          altText: cleanTitle,
        });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : `Could not read ${file.name}`);
      }
    }
    if (nextStaged.length > 0) {
      setStagedUploads((prev) => [...prev, ...nextStaged]);
      toast.info(
        `${nextStaged.length} image(s) staged for preview. Review details below and click "Add Staged Images to Gallery".`
      );
    }
  };

  const handleCommitStagedUploads = async () => {
    if (stagedUploads.length === 0) return;
    setCommittingStaged(true);
    try {
      const addedItems: BookNowGalleryImage[] = [];
      let baseOrder = draft.galleryImages.length;

      for (const item of stagedUploads) {
        const res = await api.post<{
          success: boolean;
          data: { id: string; url: string };
        }>('/admin/book-now/media', {
          imageData: item.dataUrl,
          fileName: item.fileName,
        });

        addedItems.push({
          id: `bn-gal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: item.title.trim() || item.fileName,
          caption: item.caption.trim(),
          altText: item.altText.trim() || item.title.trim() || 'TaxVat LawAid Chamber Gallery',
          imageUrl: res.data.data.url,
          sortOrder: baseOrder++,
          isVisible: true,
        });
      }

      const nextSnapshot: BookNowLandingSnapshot = {
        ...draft,
        galleryImages: [...draft.galleryImages, ...addedItems],
      };

      setDraft(nextSnapshot);
      setStagedUploads([]);

      const saveRes = await api.put<{ success: boolean; data: BookNowAdminState }>(
        '/admin/book-now/draft',
        nextSnapshot
      );
      setAdminState(saveRes.data.data);
      setDraft(saveRes.data.data.draft);
      setHasLocalEdits(false);
      toast.success(
        `${addedItems.length} gallery image(s) uploaded and saved to Draft! Publish when ready.`
      );
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setCommittingStaged(false);
    }
  };

  const handleReplaceGalleryImage = async (itemId: string, file: File) => {
    setReplacingGalleryId(itemId);
    try {
      const uploaded = await uploadMediaFile(file);
      updateDraft((prev) => ({
        ...prev,
        galleryImages: prev.galleryImages.map((img) =>
          img.id === itemId ? { ...img, imageUrl: uploaded.url } : img
        ),
      }));
      toast.success('Gallery image replaced in draft. Remember to Save Draft or Publish.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : extractErrorMessage(err));
    } finally {
      setReplacingGalleryId(null);
    }
  };

  const handleReorderGallery = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    updateDraft((prev) => {
      const list = [...prev.galleryImages];
      const [moved] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, moved);
      return {
        ...prev,
        galleryImages: list.map((item, i) => ({ ...item, sortOrder: i })),
      };
    });
  };

  const handleDeleteGalleryItem = (itemId: string) => {
    updateDraft((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages
        .filter((img) => img.id !== itemId)
        .map((img, idx) => ({ ...img, sortOrder: idx })),
    }));
  };

  const handleAddSection = () => {
    const nextOrder = draft.sections.length;
    const newSec: BookNowSectionItem = {
      id: `bn-sec-${Date.now()}`,
      title: 'New Landing Page Section',
      subtitle: 'LEGAL & COMPLIANCE OVERVIEW',
      description:
        'Describe how TaxVat LawAid assists corporate or individual clients with regulatory, tax, VAT, or litigation matters.',
      content: 'Key deliverable or statutory compliance point\nChamber advisory & tribunal support',
      imageUrl: '/images/about-chamber.jpg',
      imageAlt: 'TaxVat LawAid Chamber Advisory',
      ctaLabel: 'Book an Appointment',
      ctaLink: '/booking',
      layout: 'text-left',
      isVisible: true,
      sortOrder: nextOrder,
    };
    updateDraft((prev) => ({
      ...prev,
      sections: [...prev.sections, newSec],
    }));
  };

  const handleReorderSection = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    updateDraft((prev) => {
      const list = [...prev.sections];
      const [moved] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, moved);
      return {
        ...prev,
        sections: list.map((s, idx) => ({ ...s, sortOrder: idx })),
      };
    });
  };

  const handleSaveDraft = async () => {
    setSavingDraft(true);
    try {
      const res = await api.put<{
        success: boolean;
        message: string;
        data: BookNowAdminState;
      }>('/admin/book-now/draft', draft);
      setAdminState(res.data.data);
      setDraft(res.data.data.draft);
      setHasLocalEdits(false);
      toast.success(res.data.message || 'Draft saved successfully.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingDraft(false);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const res = await api.post<{
        success: boolean;
        message: string;
        data: BookNowAdminState;
      }>('/admin/book-now/publish', draft);
      setAdminState(res.data.data);
      setDraft(res.data.data.draft);
      setHasLocalEdits(false);
      toast.success('Published! Changes are now live on /book-now.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setPublishing(false);
    }
  };

  const handleDiscardDraft = async () => {
    setDiscarding(true);
    try {
      const res = await api.post<{
        success: boolean;
        message: string;
        data: BookNowAdminState;
      }>('/admin/book-now/discard-draft');
      setAdminState(res.data.data);
      setDraft(res.data.data.draft);
      setStagedUploads([]);
      setHasLocalEdits(false);
      toast.success(res.data.message || 'Draft discarded.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDiscarding(false);
    }
  };

  const hasPendingDraft = Boolean(adminState?.hasUnpublishedChanges || hasLocalEdits);

  return (
    <AdminShell
      title="Book Now Landing Page Management"
      subtitle="Edit text, hero banner, modular sections, and gallery images for the dedicated /book-now landing page"
    >
      <div className="space-y-6">
        {/* Top Action & Status Bar */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-navy-900 text-white flex items-center justify-center shrink-0">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-slate-900">/book-now</span>
                {hasPendingDraft ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                    Unpublished Draft Changes
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    Synced Live
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {adminState?.publishedAt
                  ? `Last published: ${new Date(adminState.publishedAt).toLocaleString()}`
                  : 'Ready to configure and publish'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={fetchAdminState}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Reload</span>
            </button>

            <a
              href="/book-now"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              <span>Live Page</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={() => switchTab('preview')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-navy-900 transition"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview</span>
            </button>

            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={savingDraft || loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition disabled:opacity-60"
            >
              {savingDraft ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              <span>Save Draft</span>
            </button>

            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing || loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brandRed-600 hover:bg-brandRed-700 text-white text-xs font-semibold shadow-sm transition disabled:opacity-60"
            >
              {publishing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>Publish Live</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl border border-slate-200 px-3 sm:px-5 pt-2 flex flex-wrap gap-1 sm:gap-4 border-b">
          {[
            { id: 'content' as TabKey, label: 'Landing Page Content', icon: FileEdit },
            {
              id: 'sections' as TabKey,
              label: `Modular Sections (${draft.sections.length})`,
              icon: Layers,
            },
            {
              id: 'gallery' as TabKey,
              label: `Gallery Manager (${draft.galleryImages.length})`,
              icon: Images,
            },
            { id: 'preview' as TabKey, label: 'Preview', icon: Eye },
            { id: 'publish' as TabKey, label: 'Draft / Publish', icon: CheckCircle2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors ${
                  active
                    ? 'border-brandRed-600 text-brandRed-700'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 flex items-center justify-center gap-3 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-navy-800" />
            <span className="text-sm font-medium">Loading Book Now landing page configuration...</span>
          </div>
        ) : (
          <>
            {/* TAB 1: LANDING PAGE CONTENT */}
            {activeTab === 'content' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-6">
                  <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
                    <h2 className="text-base font-bold text-slate-900">
                      Hero Heading, Description &amp; Primary Actions
                    </h2>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Eyebrow Badge Text
                      </label>
                      <input
                        type="text"
                        value={draft.badgeText}
                        onChange={(e) =>
                          updateDraft((prev) => ({ ...prev, badgeText: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-navy-700 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Landing Page Heading *
                      </label>
                      <input
                        type="text"
                        value={draft.heading}
                        onChange={(e) =>
                          updateDraft((prev) => ({ ...prev, heading: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold focus:border-navy-700 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Subheading
                      </label>
                      <textarea
                        rows={2}
                        value={draft.subheading}
                        onChange={(e) =>
                          updateDraft((prev) => ({ ...prev, subheading: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-navy-700 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Introductory Page Description
                      </label>
                      <textarea
                        rows={4}
                        value={draft.description}
                        onChange={(e) =>
                          updateDraft((prev) => ({ ...prev, description: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-navy-700 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Primary CTA Button Label
                        </label>
                        <input
                          type="text"
                          value={draft.primaryCtaLabel}
                          onChange={(e) =>
                            updateDraft((prev) => ({ ...prev, primaryCtaLabel: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Primary CTA Link / URL
                        </label>
                        <input
                          type="text"
                          value={draft.primaryCtaLink}
                          onChange={(e) =>
                            updateDraft((prev) => ({ ...prev, primaryCtaLink: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Secondary CTA Button Label
                        </label>
                        <input
                          type="text"
                          value={draft.secondaryCtaLabel}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              secondaryCtaLabel: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Secondary CTA Link / URL
                        </label>
                        <input
                          type="text"
                          value={draft.secondaryCtaLink}
                          onChange={(e) =>
                            updateDraft((prev) => ({ ...prev, secondaryCtaLink: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bottom CTA Banner & SEO */}
                  <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
                    <h2 className="text-base font-bold text-slate-900">
                      Bottom Conversion Banner &amp; SEO Metadata
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Bottom CTA Heading
                        </label>
                        <input
                          type="text"
                          value={draft.bottomCtaHeading}
                          onChange={(e) =>
                            updateDraft((prev) => ({ ...prev, bottomCtaHeading: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Bottom CTA Description
                        </label>
                        <textarea
                          rows={2}
                          value={draft.bottomCtaDescription}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              bottomCtaDescription: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Bottom CTA Button Label
                        </label>
                        <input
                          type="text"
                          value={draft.bottomCtaLabel}
                          onChange={(e) =>
                            updateDraft((prev) => ({ ...prev, bottomCtaLabel: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Bottom CTA Button Link
                        </label>
                        <input
                          type="text"
                          value={draft.bottomCtaLink}
                          onChange={(e) =>
                            updateDraft((prev) => ({ ...prev, bottomCtaLink: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                        />
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          SEO Title
                        </label>
                        <input
                          type="text"
                          value={draft.seoTitle}
                          onChange={(e) =>
                            updateDraft((prev) => ({ ...prev, seoTitle: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          SEO Meta Description
                        </label>
                        <textarea
                          rows={2}
                          value={draft.seoDescription}
                          onChange={(e) =>
                            updateDraft((prev) => ({ ...prev, seoDescription: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Hero Banner Image Uploader */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-bold text-slate-900">Hero Banner Image</h2>
                      <button
                        type="button"
                        onClick={() => heroInputRef.current?.click()}
                        disabled={uploadingHero}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition"
                      >
                        {uploadingHero ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        <span>{draft.heroImageUrl ? 'Replace Image' : 'Upload Image'}</span>
                      </button>
                      <input
                        ref={heroInputRef}
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleHeroImageUpload(file);
                          e.target.value = '';
                        }}
                      />
                    </div>

                    <div className="aspect-[16/10] rounded-xl border border-slate-200 overflow-hidden bg-slate-100">
                      <img
                        src={draft.heroImageUrl || '/images/hero-chamber.jpg'}
                        alt={draft.heroImageAlt || draft.heading}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Hero Image URL
                      </label>
                      <input
                        type="text"
                        value={draft.heroImageUrl}
                        onChange={(e) =>
                          updateDraft((prev) => ({ ...prev, heroImageUrl: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Hero Image Alt Text (SEO &amp; Accessibility)
                      </label>
                      <input
                        type="text"
                        value={draft.heroImageAlt}
                        onChange={(e) =>
                          updateDraft((prev) => ({ ...prev, heroImageAlt: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: MODULAR SECTIONS BUILDER */}
            {activeTab === 'sections' && (
              <div className="space-y-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Modular Landing Page Sections
                    </h2>
                    <p className="text-xs text-slate-500">
                      Add, edit, toggle visibility, upload images, and drag-and-drop to arrange sections on /book-now.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddSection}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add New Section</span>
                  </button>
                </div>

                {draft.sections.length === 0 ? (
                  <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
                    No modular sections yet. Click &quot;Add New Section&quot; above to add your first block.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {draft.sections.map((section, idx) => (
                      <div
                        key={section.id}
                        draggable
                        onDragStart={() => setDragSectionIdx(idx)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverSectionIdx(idx);
                        }}
                        onDrop={() => {
                          if (dragSectionIdx !== null) {
                            handleReorderSection(dragSectionIdx, idx);
                          }
                          setDragSectionIdx(null);
                          setDragOverSectionIdx(null);
                        }}
                        onDragEnd={() => {
                          setDragSectionIdx(null);
                          setDragOverSectionIdx(null);
                        }}
                        className={`bg-white rounded-xl border p-5 shadow-sm transition ${
                          dragOverSectionIdx === idx
                            ? 'border-brandRed-500 ring-2 ring-brandRed-200'
                            : 'border-slate-200'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
                          <div className="flex items-center gap-2.5">
                            <span
                              title="Drag to reorder section"
                              className="cursor-grab text-slate-400 hover:text-slate-700"
                            >
                              <GripVertical className="h-5 w-5" />
                            </span>
                            <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                              Section #{idx + 1}
                            </span>
                            <span className="font-semibold text-sm text-slate-900 truncate max-w-xs sm:max-w-md">
                              {section.title}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleReorderSection(idx, idx - 1)}
                              disabled={idx === 0}
                              title="Move up"
                              className="p-1.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReorderSection(idx, idx + 1)}
                              disabled={idx === draft.sections.length - 1}
                              title="Move down"
                              className="p-1.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  sections: prev.sections.map((s) =>
                                    s.id === section.id ? { ...s, isVisible: !s.isVisible } : s
                                  ),
                                }))
                              }
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-semibold border ${
                                section.isVisible
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-slate-100 text-slate-600 border-slate-200'
                              }`}
                            >
                              {section.isVisible ? (
                                <>
                                  <Eye className="h-3.5 w-3.5" />
                                  <span>Visible</span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="h-3.5 w-3.5" />
                                  <span>Hidden</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  sections: prev.sections
                                    .filter((s) => s.id !== section.id)
                                    .map((s, i) => ({ ...s, sortOrder: i })),
                                }))
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                          <div className="lg:col-span-8 space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                  Section Title *
                                </label>
                                <input
                                  type="text"
                                  value={section.title}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      sections: prev.sections.map((s) =>
                                        s.id === section.id ? { ...s, title: e.target.value } : s
                                      ),
                                    }))
                                  }
                                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                  Subtitle / Eyebrow
                                </label>
                                <input
                                  type="text"
                                  value={section.subtitle || ''}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      sections: prev.sections.map((s) =>
                                        s.id === section.id ? { ...s, subtitle: e.target.value } : s
                                      ),
                                    }))
                                  }
                                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Description *
                              </label>
                              <textarea
                                rows={3}
                                value={section.description}
                                onChange={(e) =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    sections: prev.sections.map((s) =>
                                      s.id === section.id
                                        ? { ...s, description: e.target.value }
                                        : s
                                    ),
                                  }))
                                }
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Key Bullet Points (1 bullet per line)
                              </label>
                              <textarea
                                rows={3}
                                value={section.content || ''}
                                onChange={(e) =>
                                  updateDraft((prev) => ({
                                    ...prev,
                                    sections: prev.sections.map((s) =>
                                      s.id === section.id ? { ...s, content: e.target.value } : s
                                    ),
                                  }))
                                }
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                  Layout Style
                                </label>
                                <select
                                  value={section.layout}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      sections: prev.sections.map((s) =>
                                        s.id === section.id
                                          ? {
                                              ...s,
                                              layout: e.target.value as
                                                | 'text-left'
                                                | 'text-right'
                                                | 'full-width',
                                            }
                                          : s
                                      ),
                                    }))
                                  }
                                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                                >
                                  <option value="text-left">Text Left · Image Right</option>
                                  <option value="text-right">Image Left · Text Right</option>
                                  <option value="full-width">Full Width</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                  CTA Button Label
                                </label>
                                <input
                                  type="text"
                                  value={section.ctaLabel || ''}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      sections: prev.sections.map((s) =>
                                        s.id === section.id ? { ...s, ctaLabel: e.target.value } : s
                                      ),
                                    }))
                                  }
                                  placeholder="Optional button"
                                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                  CTA Button Link
                                </label>
                                <input
                                  type="text"
                                  value={section.ctaLink || ''}
                                  onChange={(e) =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      sections: prev.sections.map((s) =>
                                        s.id === section.id ? { ...s, ctaLink: e.target.value } : s
                                      ),
                                    }))
                                  }
                                  placeholder="/booking"
                                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                                />
                              </div>
                            </div>
                          </div>

                          <div className="lg:col-span-4 space-y-3">
                            <label className="block text-xs font-semibold text-slate-700">
                              Section Image
                            </label>
                            <div className="aspect-[4/3] rounded-lg border border-slate-200 overflow-hidden bg-slate-100 flex items-center justify-center">
                              {section.imageUrl ? (
                                <img
                                  src={section.imageUrl}
                                  alt={section.imageAlt || section.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="text-xs text-slate-400 flex flex-col items-center gap-1">
                                  <ImageIcon className="h-6 w-6" />
                                  <span>No image set</span>
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer">
                                {uploadingSectionId === section.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Upload className="h-3.5 w-3.5" />
                                )}
                                <span>{section.imageUrl ? 'Replace' : 'Upload'}</span>
                                <input
                                  type="file"
                                  accept="image/jpeg,image/jpg,image/png,image/webp"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handleSectionImageUpload(section.id, file);
                                    e.target.value = '';
                                  }}
                                />
                              </label>
                              {section.imageUrl && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      sections: prev.sections.map((s) =>
                                        s.id === section.id ? { ...s, imageUrl: '' } : s
                                      ),
                                    }))
                                  }
                                  className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                  Clear
                                </button>
                              )}
                            </div>

                            <input
                              type="text"
                              value={section.imageAlt || ''}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  sections: prev.sections.map((s) =>
                                    s.id === section.id ? { ...s, imageAlt: e.target.value } : s
                                  ),
                                }))
                              }
                              placeholder="Image alt text"
                              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: GALLERY MANAGER */}
            {activeTab === 'gallery' && (
              <div className="space-y-6">
                {/* Gallery Settings & Upload Dropzone */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        Book Now Gallery Manager
                      </h2>
                      <p className="text-xs text-slate-500">
                        Upload multiple photos, preview before saving, replace, delete, and drag-and-drop to reorder.
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.galleryEnabled}
                        onChange={(e) =>
                          updateDraft((prev) => ({ ...prev, galleryEnabled: e.target.checked }))
                        }
                        className="rounded border-slate-300"
                      />
                      <span>Display Gallery on /book-now</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Gallery Section Heading
                      </label>
                      <input
                        type="text"
                        value={draft.galleryHeading}
                        onChange={(e) =>
                          updateDraft((prev) => ({ ...prev, galleryHeading: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Gallery Subheading
                      </label>
                      <input
                        type="text"
                        value={draft.gallerySubheading}
                        onChange={(e) =>
                          updateDraft((prev) => ({ ...prev, gallerySubheading: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  {/* Multi-File Dropzone */}
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleStageMultipleGalleryFiles(e.dataTransfer.files);
                    }}
                    className="border-2 border-dashed border-slate-300 hover:border-navy-700 rounded-xl p-6 text-center bg-slate-50/70 transition cursor-pointer"
                    onClick={() => galleryMultiInputRef.current?.click()}
                  >
                    <Upload className="h-8 w-8 text-navy-700 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-800">
                      Click or Drag &amp; Drop Multiple Images Here
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Supports JPG, JPEG, PNG, and WebP (max 5 MB per image). You will preview images before saving.
                    </p>
                    <input
                      ref={galleryMultiInputRef}
                      type="file"
                      multiple
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        handleStageMultipleGalleryFiles(e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </div>

                  {/* Staged Previews Before Saving */}
                  {stagedUploads.length > 0 && (
                    <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 sm:p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-bold text-amber-950">
                            Preview Before Saving ({stagedUploads.length} Staged Image
                            {stagedUploads.length > 1 ? 's' : ''})
                          </h3>
                          <p className="text-xs text-amber-800">
                            Edit titles or captions, then commit them to the landing page gallery draft.
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setStagedUploads([])}
                            className="px-3 py-1.5 rounded-lg border border-amber-300 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                          >
                            Clear Queue
                          </button>
                          <button
                            type="button"
                            onClick={handleCommitStagedUploads}
                            disabled={committingStaged}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold"
                          >
                            {committingStaged ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Save className="h-3.5 w-3.5" />
                            )}
                            <span>Save &amp; Add to Gallery</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {stagedUploads.map((item) => (
                          <div
                            key={item.tempId}
                            className="bg-white rounded-lg border border-amber-200 overflow-hidden shadow-sm"
                          >
                            <div className="relative aspect-[4/3] bg-slate-100">
                              <img
                                src={item.dataUrl}
                                alt={item.altText || item.title}
                                className="h-full w-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setStagedUploads((prev) =>
                                    prev.filter((s) => s.tempId !== item.tempId)
                                  )
                                }
                                title="Remove from queue"
                                className="absolute top-2 right-2 h-7 w-7 rounded-full bg-rose-600 text-white flex items-center justify-center shadow"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <div className="p-3 space-y-2">
                              <input
                                type="text"
                                value={item.title}
                                onChange={(e) =>
                                  setStagedUploads((prev) =>
                                    prev.map((s) =>
                                      s.tempId === item.tempId ? { ...s, title: e.target.value } : s
                                    )
                                  )
                                }
                                placeholder="Image title"
                                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                              />
                              <input
                                type="text"
                                value={item.caption}
                                onChange={(e) =>
                                  setStagedUploads((prev) =>
                                    prev.map((s) =>
                                      s.tempId === item.tempId
                                        ? { ...s, caption: e.target.value }
                                        : s
                                    )
                                  )
                                }
                                placeholder="Short caption (optional)"
                                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Existing Gallery Grid with Drag-and-Drop Reorder, Replace, Edit, Delete */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      Gallery Items ({draft.galleryImages.length}) — Drag Cards to Reorder
                    </h3>
                    <button
                      type="button"
                      onClick={handleSaveDraft}
                      disabled={savingDraft}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save Gallery Changes</span>
                    </button>
                  </div>

                  {draft.galleryImages.length === 0 ? (
                    <p className="text-sm text-slate-500 py-8 text-center">
                      No gallery photos configured yet. Upload images above to populate the gallery.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {draft.galleryImages.map((img, idx) => (
                        <div
                          key={img.id}
                          draggable
                          onDragStart={() => setDragGalleryIdx(idx)}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragOverGalleryIdx(idx);
                          }}
                          onDrop={() => {
                            if (dragGalleryIdx !== null) {
                              handleReorderGallery(dragGalleryIdx, idx);
                            }
                            setDragGalleryIdx(null);
                            setDragOverGalleryIdx(null);
                          }}
                          onDragEnd={() => {
                            setDragGalleryIdx(null);
                            setDragOverGalleryIdx(null);
                          }}
                          className={`rounded-xl border overflow-hidden bg-slate-50 transition ${
                            dragOverGalleryIdx === idx
                              ? 'border-brandRed-500 ring-2 ring-brandRed-200'
                              : 'border-slate-200'
                          }`}
                        >
                          <div className="relative aspect-[4/3] bg-slate-200">
                            <img
                              src={img.imageUrl}
                              alt={img.altText || img.title}
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-1 rounded bg-midnight-950/80 text-white text-[11px] font-semibold cursor-grab">
                              <GripVertical className="h-3.5 w-3.5" />
                              <span>#{idx + 1}</span>
                            </div>
                            <span
                              className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                img.isVisible !== false
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-600 text-white'
                              }`}
                            >
                              {img.isVisible !== false ? 'Visible' : 'Hidden'}
                            </span>
                          </div>

                          <div className="p-3.5 space-y-2.5 bg-white">
                            <input
                              type="text"
                              value={img.title}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  galleryImages: prev.galleryImages.map((g) =>
                                    g.id === img.id ? { ...g, title: e.target.value } : g
                                  ),
                                }))
                              }
                              placeholder="Photo title"
                              className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                            />
                            <input
                              type="text"
                              value={img.caption || ''}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  galleryImages: prev.galleryImages.map((g) =>
                                    g.id === img.id ? { ...g, caption: e.target.value } : g
                                  ),
                                }))
                              }
                              placeholder="Caption"
                              className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                            />
                            <input
                              type="text"
                              value={img.altText || ''}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  galleryImages: prev.galleryImages.map((g) =>
                                    g.id === img.id ? { ...g, altText: e.target.value } : g
                                  ),
                                }))
                              }
                              placeholder="Alt text"
                              className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                            />

                            <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-slate-100">
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleReorderGallery(idx, idx - 1)}
                                  disabled={idx === 0}
                                  title="Move left/up"
                                  className="p-1.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleReorderGallery(idx, idx + 1)}
                                  disabled={idx === draft.galleryImages.length - 1}
                                  title="Move right/down"
                                  className="p-1.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-semibold cursor-pointer">
                                  {replacingGalleryId === img.id ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <Upload className="h-3 w-3" />
                                  )}
                                  <span>Replace</span>
                                  <input
                                    type="file"
                                    accept="image/jpeg,image/jpg,image/png,image/webp"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) handleReplaceGalleryImage(img.id, file);
                                      e.target.value = '';
                                    }}
                                  />
                                </label>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraft((prev) => ({
                                      ...prev,
                                      galleryImages: prev.galleryImages.map((g) =>
                                        g.id === img.id
                                          ? { ...g, isVisible: !(g.isVisible !== false) }
                                          : g
                                      ),
                                    }))
                                  }
                                  className="px-2 py-1.5 rounded border border-slate-200 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                                >
                                  {img.isVisible !== false ? 'Hide' : 'Show'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteGalleryItem(img.id)}
                                  title="Delete photo"
                                  className="p-1.5 rounded border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: INTERACTIVE PREVIEW */}
            {activeTab === 'preview' && (
              <div className="space-y-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-700 mr-2">Viewport:</span>
                    {[
                      { id: 'desktop' as const, label: 'Desktop', icon: Monitor },
                      { id: 'tablet' as const, label: 'Tablet', icon: Tablet },
                      { id: 'mobile' as const, label: 'Mobile', icon: Smartphone },
                    ].map((vp) => {
                      const Icon = vp.icon;
                      return (
                        <button
                          key={vp.id}
                          type="button"
                          onClick={() => setPreviewViewport(vp.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                            previewViewport === vp.id
                              ? 'bg-navy-900 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{vp.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href="/book-now?preview=draft"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                    >
                      <span>Open Full-Page Draft Preview</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                <div className="bg-slate-200/70 rounded-2xl p-3 sm:p-5 overflow-x-auto flex justify-center">
                  <div
                    className={`bg-white rounded-xl overflow-hidden shadow-xl border border-slate-300 transition-all ${
                      previewViewport === 'desktop'
                        ? 'w-full'
                        : previewViewport === 'tablet'
                          ? 'w-[768px] max-w-full'
                          : 'w-[390px] max-w-full'
                    }`}
                  >
                    <BookNowLandingView snapshot={draft} isPreview={true} />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: DRAFT / PUBLISH WORKFLOW */}
            {activeTab === 'publish' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <h2 className="text-base font-bold text-slate-900">
                    Current Draft Workspace
                  </h2>
                  <dl className="space-y-2.5 text-sm">
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                      <dt className="text-slate-500">Heading</dt>
                      <dd className="font-semibold text-slate-900 text-right">{draft.heading}</dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                      <dt className="text-slate-500">Visible Sections</dt>
                      <dd className="font-semibold text-slate-900">
                        {draft.sections.filter((s) => s.isVisible !== false).length} /{' '}
                        {draft.sections.length}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                      <dt className="text-slate-500">Visible Gallery Photos</dt>
                      <dd className="font-semibold text-slate-900">
                        {draft.galleryImages.filter((g) => g.isVisible !== false).length} /{' '}
                        {draft.galleryImages.length}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Pending Local Edits</dt>
                      <dd className="font-semibold text-slate-900">
                        {hasLocalEdits ? 'Yes (unsaved)' : 'Synced to saved draft'}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleSaveDraft}
                      disabled={savingDraft}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold"
                    >
                      {savingDraft ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                      <span>Save Draft</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDiscardDraft}
                      disabled={discarding}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold"
                    >
                      {discarding ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <RotateCcw className="h-4 w-4" />
                      )}
                      <span>Discard Draft &amp; Match Live</span>
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <h2 className="text-base font-bold text-slate-900">Live Public Version</h2>
                  <dl className="space-y-2.5 text-sm">
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                      <dt className="text-slate-500">Live Route</dt>
                      <dd className="font-mono font-semibold text-navy-900">/book-now</dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                      <dt className="text-slate-500">Published Heading</dt>
                      <dd className="font-semibold text-slate-900 text-right">
                        {adminState?.published?.heading || draft.heading}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Last Published At</dt>
                      <dd className="font-semibold text-slate-900">
                        {adminState?.publishedAt
                          ? new Date(adminState.publishedAt).toLocaleString()
                          : 'Not yet published'}
                      </dd>
                    </div>
                  </dl>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handlePublish}
                      disabled={publishing}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brandRed-600 hover:bg-brandRed-700 text-white text-xs font-semibold shadow-sm"
                    >
                      {publishing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      <span>Publish Draft to Live Website</span>
                    </button>

                    <a
                      href="/book-now"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold"
                    >
                      <span>Open /book-now</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AdminShell>
  );
}

export default function AdminBookNowPage() {
  return (
    <Suspense
      fallback={
        <AdminShell
          title="Book Now Landing Page Management"
          subtitle="Loading management interface..."
        >
          <div className="p-12 flex justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-navy-800" />
          </div>
        </AdminShell>
      }
    >
      <BookNowManagerInner />
    </Suspense>
  );
}
