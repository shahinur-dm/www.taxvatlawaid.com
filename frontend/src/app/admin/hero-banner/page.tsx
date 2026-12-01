'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  Edit2,
  Eye,
  EyeOff,
  GripVertical,
  Image as ImageIcon,
  Images,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Sliders,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { HeroBannerSlider } from '@/components/public/HeroBannerSlider';
import { api } from '@/lib/api';
import { FALLBACK_HERO_BANNER_SETTINGS } from '@/lib/defaults';
import {
  HeroBannerImageItem,
  HeroBannerSettingsData,
  HeroObjectPosition,
} from '@/types';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const OBJECT_POSITION_OPTIONS: Array<{ value: HeroObjectPosition; label: string }> = [
  { value: 'center center', label: 'Center (Balanced)' },
  { value: 'top center', label: 'Top Center' },
  { value: 'bottom center', label: 'Bottom Center' },
  { value: 'left center', label: 'Left Center' },
  { value: 'right center', label: 'Right Center' },
];

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return 'Static Asset';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function readAndOptimizeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_MIME_TYPES.includes(file.type.toLowerCase())) {
      reject(new Error(`"${file.name}" is not supported. Allowed formats: JPG, JPEG, PNG, WebP.`));
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      reject(new Error(`"${file.name}" exceeds the 5 MB maximum upload limit.`));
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
          file.type === 'image/png' && file.size <= 2 * 1024 * 1024
            ? 'image/png'
            : 'image/webp';
        const optimized = canvas.toDataURL(outputMime, 0.86);
        resolve(optimized.length < originalDataUrl.length ? optimized : originalDataUrl);
      };
      img.src = originalDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export default function AdminHeroBannerPage() {
  const [banners, setBanners] = useState<HeroBannerImageItem[]>([]);
  const [settings, setSettings] = useState<HeroBannerSettingsData>(
    FALLBACK_HERO_BANNER_SETTINGS
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resettingSettings, setResettingSettings] = useState(false);

  // Modal state (Add / Edit single banner)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<HeroBannerImageItem | null>(null);
  const [savingBanner, setSavingBanner] = useState(false);
  const [formState, setFormState] = useState({
    title: '',
    altText: '',
    fileName: '',
    imageBase64: '',
    objectPosition: 'center center' as HeroObjectPosition,
    isActive: true,
  });
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');

  // Bulk upload progress
  const bulkInputRef = useRef<HTMLInputElement>(null);
  const [bulkStatus, setBulkStatus] = useState<{
    active: boolean;
    current: number;
    total: number;
    currentFile: string;
  } | null>(null);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<HeroBannerImageItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Drag-and-drop reorder state
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);

  // Live preview toggle
  const [showLivePreview, setShowLivePreview] = useState(true);

  const loadHeroBannerData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get<{
        success: boolean;
        data: {
          banners: HeroBannerImageItem[];
          settings: HeroBannerSettingsData;
        };
      }>('/admin/hero-banners');

      if (res.data?.data) {
        setBanners(res.data.data.banners || []);
        setSettings(res.data.data.settings || FALLBACK_HERO_BANNER_SETTINGS);
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Failed to load hero banner data.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHeroBannerData();
  }, [loadHeroBannerData]);

  const openAddModal = () => {
    setEditingBanner(null);
    setFormState({
      title: '',
      altText: '',
      fileName: '',
      imageBase64: '',
      objectPosition: 'center center',
      isActive: true,
    });
    setImagePreviewUrl('');
    setModalOpen(true);
  };

  const openEditModal = (banner: HeroBannerImageItem) => {
    setEditingBanner(banner);
    setFormState({
      title: banner.title || '',
      altText: banner.altText || '',
      fileName: banner.fileName || '',
      imageBase64: '',
      objectPosition: banner.objectPosition || 'center center',
      isActive: banner.isActive !== false,
    });
    setImagePreviewUrl(banner.imageUrl);
    setModalOpen(true);
  };

  const handleSingleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const optimizedBase64 = await readAndOptimizeImage(file);
      const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');
      setImagePreviewUrl(optimizedBase64);
      setFormState((prev) => ({
        ...prev,
        imageBase64: optimizedBase64,
        fileName: file.name,
        title: prev.title || cleanTitle,
        altText: prev.altText || cleanTitle,
      }));
    } catch (err: any) {
      toast.error(err?.message || 'Invalid image selected.');
    }
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingBanner && !formState.imageBase64) {
      toast.error('Please upload an image (JPG, PNG, or WebP, max 5 MB).');
      return;
    }

    try {
      setSavingBanner(true);
      if (editingBanner) {
        const payload: Record<string, unknown> = {
          title: formState.title,
          altText: formState.altText,
          objectPosition: formState.objectPosition,
          isActive: formState.isActive,
        };
        if (formState.imageBase64) {
          payload.imageBase64 = formState.imageBase64;
          payload.fileName = formState.fileName;
        }
        const res = await api.patch<{ success: boolean; data: HeroBannerImageItem }>(
          `/admin/hero-banners/${editingBanner.id}`,
          payload
        );
        if (res.data?.data) {
          setBanners((prev) =>
            prev.map((b) => (b.id === editingBanner.id ? res.data.data : b))
          );
        }
        toast.success('Hero banner updated successfully.');
      } else {
        const res = await api.post<{ success: boolean; data: HeroBannerImageItem }>(
          '/admin/hero-banners',
          {
            title: formState.title,
            altText: formState.altText,
            fileName: formState.fileName,
            imageBase64: formState.imageBase64,
            objectPosition: formState.objectPosition,
            isActive: formState.isActive,
          }
        );
        if (res.data?.data) {
          setBanners((prev) => [...prev, res.data.data]);
        }
        toast.success('New hero banner uploaded and added.');
      }
      setModalOpen(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save hero banner.');
    } finally {
      setSavingBanner(false);
    }
  };

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    let uploadedCount = 0;
    let failedCount = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setBulkStatus({
        active: true,
        current: i + 1,
        total: files.length,
        currentFile: file.name,
      });

      try {
        const optimizedBase64 = await readAndOptimizeImage(file);
        const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');
        const res = await api.post<{ success: boolean; data: HeroBannerImageItem }>(
          '/admin/hero-banners',
          {
            title: cleanTitle,
            altText: `${cleanTitle} — TaxVat LawAid Chamber`,
            fileName: file.name,
            imageBase64: optimizedBase64,
            objectPosition: 'center center',
            isActive: true,
          }
        );
        if (res.data?.data) {
          setBanners((prev) => [...prev, res.data.data]);
          uploadedCount++;
        }
      } catch (err: any) {
        failedCount++;
        toast.error(err?.response?.data?.message || err?.message || `Failed to upload ${file.name}`);
      }
    }

    setBulkStatus(null);
    if (uploadedCount > 0) {
      toast.success(
        `${uploadedCount} banner image${uploadedCount > 1 ? 's' : ''} uploaded successfully${
          failedCount > 0 ? ` (${failedCount} failed)` : ''
        }.`
      );
    }
  };

  const handleToggleActive = async (banner: HeroBannerImageItem) => {
    const nextState = !banner.isActive;
    try {
      setBanners((prev) =>
        prev.map((b) => (b.id === banner.id ? { ...b, isActive: nextState } : b))
      );
      await api.patch(`/admin/hero-banners/${banner.id}`, { isActive: nextState });
      toast.success(`Banner ${nextState ? 'enabled' : 'disabled'}.`);
    } catch {
      setBanners((prev) =>
        prev.map((b) => (b.id === banner.id ? { ...b, isActive: !nextState } : b))
      );
      toast.error('Failed to update banner status.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.delete(`/admin/hero-banners/${deleteTarget.id}`);
      setBanners((prev) =>
        prev
          .filter((b) => b.id !== deleteTarget.id)
          .map((b, idx) => ({ ...b, sortOrder: idx }))
      );
      toast.success('Hero banner deleted successfully.');
      setDeleteTarget(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to delete hero banner.');
    } finally {
      setDeleting(false);
    }
  };

  const persistReorder = async (nextOrdered: HeroBannerImageItem[]) => {
    const reindexed = nextOrdered.map((b, idx) => ({ ...b, sortOrder: idx }));
    setBanners(reindexed);
    try {
      setReordering(true);
      await api.patch('/admin/hero-banners/reorder', {
        orderedIds: reindexed.map((b) => b.id),
      });
      toast.success('Banner display order updated.');
    } catch {
      toast.error('Failed to save banner order.');
      loadHeroBannerData();
    } finally {
      setReordering(false);
    }
  };

  const handleDragStart = (id: string) => {
    setDraggedId(id);
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (draggedId && draggedId !== targetId) {
      setDragOverId(targetId);
    }
  };

  const handleDrop = (targetId: string) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }

    const fromIndex = banners.findIndex((b) => b.id === draggedId);
    const toIndex = banners.findIndex((b) => b.id === targetId);
    if (fromIndex === -1 || toIndex === -1) return;

    const updated = [...banners];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);

    setDraggedId(null);
    setDragOverId(null);
    persistReorder(updated);
  };

  const handleMoveStep = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= banners.length) return;
    const updated = [...banners];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    persistReorder(updated);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingSettings(true);
      const res = await api.patch<{ success: boolean; data: HeroBannerSettingsData }>(
        '/admin/hero-banners/settings',
        {
          sliderEnabled: settings.sliderEnabled,
          autoplayEnabled: settings.autoplayEnabled,
          transitionInterval: settings.transitionInterval,
          transitionEffect: settings.transitionEffect,
          zoomEnabled: settings.zoomEnabled,
          overlayOpacity: settings.overlayOpacity,
          showArrows: settings.showArrows,
          showDots: settings.showDots,
          pauseOnHover: settings.pauseOnHover,
        }
      );
      if (res.data?.data) {
        setSettings(res.data.data);
      }
      toast.success('Hero slider settings saved and live on website.');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save slider settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleResetSettings = async () => {
    try {
      setResettingSettings(true);
      const res = await api.post<{ success: boolean; data: HeroBannerSettingsData }>(
        '/admin/hero-banners/settings/reset'
      );
      if (res.data?.data) {
        setSettings(res.data.data);
      }
      toast.success('Slider settings reset to recommended defaults.');
      setResetConfirmOpen(false);
    } catch {
      toast.error('Failed to reset slider settings.');
    } finally {
      setResettingSettings(false);
    }
  };

  const activeCount = banners.filter((b) => b.isActive).length;

  return (
    <AdminShell
      title="Hero Banner & Slider Management"
      subtitle="Upload, reorder, configure autoplay, transitions, and manage homepage Hero Section visuals"
    >
      <div className="space-y-6">
        {/* Top Action Bar */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-navy-900 text-champagne-400 flex items-center justify-center shrink-0">
              <Images className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">
                Hero Slider Visuals ({activeCount} Active / {banners.length} Total)
              </div>
              <div className="text-xs text-slate-500">
                Supports JPG, JPEG, PNG &amp; WebP up to 5 MB per image • Drag handles to reorder
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowLivePreview((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition"
            >
              {showLivePreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showLivePreview ? 'Hide Preview' : 'Show Preview'}</span>
            </button>

            <input
              ref={bulkInputRef}
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleBulkUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => bulkInputRef.current?.click()}
              disabled={Boolean(bulkStatus)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-navy-200 bg-navy-50 hover:bg-navy-100 text-navy-900 text-xs font-bold transition disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Bulk Upload</span>
            </button>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Banner</span>
            </button>
          </div>
        </div>

        {/* Bulk Upload Progress Bar */}
        {bulkStatus && (
          <div className="bg-navy-900 text-white rounded-xl p-4 flex items-center justify-between gap-4 shadow-md">
            <div className="flex items-center gap-3">
              <Loader2 className="w-5 h-5 animate-spin text-champagne-400" />
              <div>
                <div className="text-sm font-semibold">
                  Uploading image {bulkStatus.current} of {bulkStatus.total}...
                </div>
                <div className="text-xs text-slate-300 truncate max-w-md">
                  {bulkStatus.currentFile}
                </div>
              </div>
            </div>
            <span className="text-xs font-bold text-champagne-300 tabular-nums">
              {Math.round((bulkStatus.current / bulkStatus.total) * 100)}%
            </span>
          </div>
        )}

        {/* Live Hero Slider Preview */}
        {showLivePreview && (
          <div className="bg-[#0A1220] rounded-xl border border-navy-800 p-5 sm:p-6 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-champagne-400">
                  Live Homepage Right-Side Preview
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Reflects currently active slides ({activeCount}) and your active slider configuration
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                  settings.sliderEnabled && activeCount > 0
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}
              >
                {settings.sliderEnabled
                  ? activeCount > 0
                    ? 'Slider Active on Homepage'
                    : 'No Active Slides (Fallback Mode)'
                  : 'Slider Disabled on Homepage'}
              </span>
            </div>

            {settings.sliderEnabled && activeCount > 0 ? (
              <div className="max-w-lg mx-auto">
                <HeroBannerSlider banners={banners} settings={settings} isPreview />
              </div>
            ) : (
              <div className="border border-dashed border-slate-700 rounded-xl p-8 text-center text-slate-400 text-sm">
                {!settings.sliderEnabled
                  ? 'Hero Slider is currently disabled. Homepage displays the clean architectural background.'
                  : 'No active banner images. Enable at least one banner below to display the Hero Slider.'}
              </div>
            )}
          </div>
        )}

        {/* Main Two-Column Content: Left Banner List, Right Settings Panel */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Banner List Column */}
          <div className="xl:col-span-7 space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Banner Images &amp; Display Order
                  </h2>
                  <p className="text-xs text-slate-500">
                    Drag items or use arrows to arrange playback order
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {reordering && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-navy-700 font-medium">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Saving order...
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={loadHeroBannerData}
                    title="Refresh banners"
                    className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Loading / Error / Empty / List */}
              {loading ? (
                <div className="p-12 flex flex-col items-center justify-center text-slate-500 gap-3">
                  <Loader2 className="w-7 h-7 animate-spin text-navy-800" />
                  <span className="text-sm font-medium">Loading hero banner inventory...</span>
                </div>
              ) : error ? (
                <div className="p-10 text-center space-y-3">
                  <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
                  <div className="text-sm font-semibold text-slate-800">{error}</div>
                  <button
                    type="button"
                    onClick={loadHeroBannerData}
                    className="px-4 py-2 bg-navy-900 text-white rounded-lg text-xs font-bold hover:bg-navy-800"
                  >
                    Retry Loading
                  </button>
                </div>
              ) : banners.length === 0 ? (
                <div className="p-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">
                    No Hero Banner Images Uploaded
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Upload one or more chamber photographs to activate the dynamic Hero Slider on your homepage.
                  </p>
                  <button
                    type="button"
                    onClick={openAddModal}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-navy-900 text-white rounded-lg text-xs font-bold hover:bg-navy-800 mt-2"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Upload First Banner
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {banners.map((banner, index) => {
                    const isDragging = draggedId === banner.id;
                    const isDragOver = dragOverId === banner.id;

                    return (
                      <div
                        key={banner.id}
                        draggable
                        onDragStart={() => handleDragStart(banner.id)}
                        onDragOver={(e) => handleDragOver(e, banner.id)}
                        onDrop={() => handleDrop(banner.id)}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverId(null);
                        }}
                        className={`p-4 flex flex-col sm:flex-row sm:items-center gap-4 transition ${
                          isDragging
                            ? 'opacity-50 bg-slate-50'
                            : isDragOver
                            ? 'bg-champagne-100/50 border-t-2 border-champagne-500'
                            : 'hover:bg-slate-50/70'
                        }`}
                      >
                        {/* Drag Handle & Order Number */}
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            title="Drag to reorder"
                            className="cursor-grab active:cursor-grabbing p-1 text-slate-400 hover:text-slate-700"
                          >
                            <GripVertical className="w-4 h-4" />
                          </span>
                          <span className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center tabular-nums">
                            #{index + 1}
                          </span>
                        </div>

                        {/* Thumbnail */}
                        <div className="w-28 h-20 rounded-lg overflow-hidden bg-slate-900 border border-slate-200 shrink-0 relative">
                          <img
                            src={banner.imageUrl}
                            alt={banner.altText || banner.title || 'Banner thumbnail'}
                            className="w-full h-full object-cover"
                            style={{ objectPosition: banner.objectPosition || 'center center' }}
                          />
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="text-sm font-bold text-slate-900 truncate max-w-xs">
                              {banner.title || 'Untitled Banner Slide'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                banner.isActive
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {banner.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {banner.fileName || 'hero-banner.jpg'} •{' '}
                            {formatBytes(banner.fileSizeBytes)} • Focal:{' '}
                            {banner.objectPosition || 'center center'}
                          </div>
                          {banner.altText && (
                            <div className="text-[11px] text-slate-400 truncate mt-0.5">
                              Alt: {banner.altText}
                            </div>
                          )}
                        </div>

                        {/* Controls */}
                        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                          <button
                            type="button"
                            onClick={() => handleMoveStep(index, -1)}
                            disabled={index === 0}
                            title="Move up"
                            aria-label="Move banner up"
                            className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveStep(index, 1)}
                            disabled={index === banners.length - 1}
                            title="Move down"
                            aria-label="Move banner down"
                            className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleActive(banner)}
                            title={banner.isActive ? 'Disable banner' : 'Enable banner'}
                            className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition ${
                              banner.isActive
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {banner.isActive ? 'Enabled' : 'Disabled'}
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditModal(banner)}
                            title="Edit / Replace Image"
                            aria-label="Edit banner"
                            className="p-1.5 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(banner)}
                            title="Delete banner"
                            aria-label="Delete banner"
                            className="p-1.5 rounded-md border border-red-200 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Slider Settings Column */}
          <div className="xl:col-span-5">
            <form
              onSubmit={handleSaveSettings}
              className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-navy-800" />
                  <h2 className="text-base font-bold text-slate-900">Slider Settings</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setResetConfirmOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-red-600 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="p-5 space-y-5">
                {/* Toggle switches */}
                <div className="space-y-3">
                  {[
                    {
                      key: 'sliderEnabled' as const,
                      label: 'Enable Hero Slider',
                      desc: 'Show image slider in right side of homepage Hero Section',
                    },
                    {
                      key: 'autoplayEnabled' as const,
                      label: 'Enable Autoplay',
                      desc: 'Automatically cycle through active slides',
                    },
                    {
                      key: 'zoomEnabled' as const,
                      label: 'Subtle Slow Zoom (Ken Burns)',
                      desc: 'Gentle continuous zoom-in animation on active slide',
                    },
                    {
                      key: 'showArrows' as const,
                      label: 'Show Navigation Arrows',
                      desc: 'Left and right chevron arrows on slider edges',
                    },
                    {
                      key: 'showDots' as const,
                      label: 'Show Navigation Dots',
                      desc: 'Bottom pagination indicator dots & counter',
                    },
                    {
                      key: 'pauseOnHover' as const,
                      label: 'Pause on Hover',
                      desc: 'Pause automatic transitions when user hovers cursor',
                    },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between gap-4 p-3 rounded-lg border border-slate-200 hover:border-slate-300 cursor-pointer transition"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-900">{item.label}</div>
                        <div className="text-[11px] text-slate-500">{item.desc}</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={Boolean(settings[item.key])}
                        onChange={(e) =>
                          setSettings((prev) => ({
                            ...prev,
                            [item.key]: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 rounded border-slate-300 text-navy-900 focus:ring-navy-700"
                      />
                    </label>
                  ))}
                </div>

                {/* Transition Interval */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Transition Interval
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {([3, 5, 7, 10] as const).map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() =>
                          setSettings((prev) => ({ ...prev, transitionInterval: sec }))
                        }
                        className={`py-2 px-3 rounded-lg text-xs font-bold border transition ${
                          settings.transitionInterval === sec
                            ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                </div>

                {/* Transition Effect */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Transition Effect
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['fade', 'slide'] as const).map((effect) => (
                      <button
                        key={effect}
                        type="button"
                        onClick={() =>
                          setSettings((prev) => ({ ...prev, transitionEffect: effect }))
                        }
                        className={`py-2 px-3 rounded-lg text-xs font-bold capitalize border transition ${
                          settings.transitionEffect === effect
                            ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {effect === 'fade' ? 'Smooth Fade' : 'Horizontal Slide'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Overlay Opacity */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Dark Navy Overlay Opacity
                    </label>
                    <span className="text-xs font-bold text-navy-900 tabular-nums">
                      {settings.overlayOpacity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={80}
                    step={5}
                    value={settings.overlayOpacity}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        overlayOpacity: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-navy-900"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>0% (Clear)</span>
                    <span>40% (Balanced)</span>
                    <span>80% (Deep Dark)</span>
                  </div>
                </div>

                {/* Save Button */}
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="w-full py-2.5 px-4 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold flex items-center justify-center gap-2 transition shadow-sm disabled:opacity-60"
                >
                  {savingSettings ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{savingSettings ? 'Saving Settings...' : 'Save Slider Settings'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Add / Edit Banner Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-navy-900 text-white flex items-center justify-between">
              <h3 className="text-sm font-bold">
                {editingBanner ? 'Edit / Replace Hero Banner' : 'Add New Hero Banner'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBanner} className="p-6 space-y-4 overflow-y-auto">
              {/* Image Upload / Preview Area */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Banner Image (JPG, JPEG, PNG, WebP • Max 5 MB)
                </label>

                <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 bg-slate-50 text-center space-y-3">
                  {imagePreviewUrl ? (
                    <div className="relative aspect-[16/10] rounded-lg overflow-hidden bg-slate-900 border border-slate-200">
                      <img
                        src={imagePreviewUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        style={{ objectPosition: formState.objectPosition }}
                      />
                    </div>
                  ) : (
                    <div className="py-6 text-slate-400">
                      <ImageIcon className="w-10 h-10 mx-auto mb-2" />
                      <div className="text-xs font-medium">No image selected yet</div>
                    </div>
                  )}

                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-slate-800 cursor-pointer shadow-sm transition">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{imagePreviewUrl ? 'Replace Image File' : 'Select Image File'}</span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={handleSingleFileSelect}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Slide Title (Optional Caption)
                </label>
                <input
                  type="text"
                  value={formState.title}
                  onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g., Executive Legal & Taxation Chamber"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-700/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Accessible Alt Text (Optional)
                </label>
                <input
                  type="text"
                  value={formState.altText}
                  onChange={(e) => setFormState((p) => ({ ...p, altText: e.target.value }))}
                  placeholder="Describe the image for screen readers & SEO"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-700/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Focal Position (Object Position)
                  </label>
                  <select
                    value={formState.objectPosition}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        objectPosition: e.target.value as HeroObjectPosition,
                      }))
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-navy-700/20"
                  >
                    {OBJECT_POSITION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end pb-1.5">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formState.isActive}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, isActive: e.target.checked }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-navy-900"
                    />
                    <span className="text-xs font-bold text-slate-800">
                      Active on Homepage
                    </span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingBanner}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold disabled:opacity-60"
                >
                  {savingBanner ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>{editingBanner ? 'Save Changes' : 'Upload Banner'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-red-600">
              <div className="h-10 w-10 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Delete Hero Banner?</h3>
                <p className="text-xs text-slate-500">
                  This permanently removes the slide from the database and homepage slider.
                </p>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 truncate">
              {deleteTarget.title || deleteTarget.fileName || 'Untitled Banner Slide'}
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Settings Confirmation Modal */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setResetConfirmOpen(false)}
        >
          <div
            className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Reset Slider Settings to Default?
                </h3>
                <p className="text-xs text-slate-500">
                  This restores 5s Fade transition, Autoplay, Slow Zoom, Arrows, Dots, and 35% Overlay.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetSettings}
                disabled={resettingSettings}
                className="px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
              >
                {resettingSettings && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
