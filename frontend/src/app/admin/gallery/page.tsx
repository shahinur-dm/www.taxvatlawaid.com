'use client';

import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  Check,
  Edit2,
  ExternalLink,
  Eye,
  Film,
  Image as ImageIcon,
  Loader2,
  Play,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Video,
  X,
  Youtube,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { api } from '@/lib/api';
import { GalleryItem } from '@/types';

function getYouTubeId(url: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

export default function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'photo' | 'video'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [previewMediaItem, setPreviewMediaItem] = useState<GalleryItem | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    type: 'photo' as 'photo' | 'video',
    mediaUrl: '',
    thumbnailUrl: '',
    youtubeUrl: '',
    caption: '',
    category: 'Chamber & Facilities',
    displayOrder: 0,
    isPublished: true,
  });

  const [photoPreview, setPhotoPreview] = useState<string>('');

  const fetchGallery = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (typeFilter !== 'all') params.append('type', typeFilter);
      if (categoryFilter !== 'all') params.append('category', categoryFilter);
      const res = await api.get<{ success: boolean; data: GalleryItem[] }>(
        `/admin/gallery?${params.toString()}`
      );
      if (res.data?.data) {
        setItems(res.data.data);
      }
    } catch {
      toast.error('Failed to load gallery items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, [typeFilter, categoryFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchGallery();
  };

  const openAddModal = (type: 'photo' | 'video' = 'photo') => {
    setEditingItem(null);
    setFormData({
      title: '',
      type,
      mediaUrl: type === 'photo' ? '/images/about-chamber.jpg' : 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      thumbnailUrl: type === 'photo' ? '/images/about-chamber.jpg' : 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
      youtubeUrl: type === 'video' ? 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' : '',
      caption: '',
      category: type === 'video' ? 'Legal Seminars' : 'Chamber & Facilities',
      displayOrder: items.length + 1,
      isPublished: true,
    });
    setPhotoPreview(type === 'photo' ? '/images/about-chamber.jpg' : '');
    setIsModalOpen(true);
  };

  const openEditModal = (item: GalleryItem) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      type: item.type,
      mediaUrl: item.mediaUrl,
      thumbnailUrl: item.thumbnailUrl || '',
      youtubeUrl: item.youtubeUrl || (item.type === 'video' ? item.mediaUrl : ''),
      caption: item.caption || '',
      category: item.category || 'Chamber & Facilities',
      displayOrder: item.displayOrder ?? 0,
      isPublished: item.isPublished !== false,
    });
    setPhotoPreview(item.thumbnailUrl || item.mediaUrl);
    setIsModalOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (PNG, JPG, WebP).');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      toast.error('Image size must be under 8MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const b64 = event.target?.result as string;
      setPhotoPreview(b64);
      setFormData((prev) => ({
        ...prev,
        mediaUrl: b64,
        thumbnailUrl: b64,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleYoutubeUrlChange = (url: string) => {
    const ytid = getYouTubeId(url);
    const thumb = ytid ? `https://img.youtube.com/vi/${ytid}/hqdefault.jpg` : '';
    setFormData((prev) => ({
      ...prev,
      youtubeUrl: url,
      mediaUrl: url,
      thumbnailUrl: thumb || prev.thumbnailUrl,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error('Title is required for gallery item.');
      return;
    }

    if (formData.type === 'video' && !formData.youtubeUrl.trim()) {
      toast.error('Please enter a YouTube video URL.');
      return;
    }

    try {
      setSaving(true);
      if (editingItem) {
        await api.patch(`/admin/gallery/${editingItem._id}`, formData);
        toast.success('Gallery item updated successfully.');
      } else {
        await api.post('/admin/gallery', formData);
        toast.success('Gallery item added successfully.');
      }
      setIsModalOpen(false);
      fetchGallery();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save gallery item.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/admin/gallery/${id}`);
      toast.success('Gallery item deleted successfully.');
      setDeleteConfirmId(null);
      fetchGallery();
    } catch {
      toast.error('Failed to delete gallery item.');
    }
  };

  const handleTogglePublished = async (item: GalleryItem) => {
    try {
      await api.patch(`/admin/gallery/${item._id}`, { isPublished: !item.isPublished });
      toast.success(`Gallery item ${!item.isPublished ? 'published' : 'hidden'}`);
      setItems((prev) =>
        prev.map((i) => (i._id === item._id ? { ...i, isPublished: !i.isPublished } : i))
      );
    } catch {
      toast.error('Failed to update status');
    }
  };

  const categories = [
    'Chamber & Facilities',
    'Client Consultations',
    'Hearings & Advocacy',
    'Legal Seminars',
    'Corporate Events',
  ];

  return (
    <AdminShell
      title="Photo & Video Gallery Management"
      subtitle="Manage chamber photos, conference sessions, hearing records, and legal educational videos"
    >
      <div className="space-y-6">
        {/* Top Control Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search gallery by title, caption, category..."
                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-600/20"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition"
            >
              Filter
            </button>
          </form>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Type filters */}
            <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs font-medium">
              <button
                type="button"
                onClick={() => setTypeFilter('all')}
                className={`px-3 py-1.5 rounded-md transition ${
                  typeFilter === 'all'
                    ? 'bg-white text-navy-900 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setTypeFilter('photo')}
                className={`px-3 py-1.5 rounded-md transition flex items-center gap-1 ${
                  typeFilter === 'photo'
                    ? 'bg-white text-navy-900 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                Photos
              </button>
              <button
                type="button"
                onClick={() => setTypeFilter('video')}
                className={`px-3 py-1.5 rounded-md transition flex items-center gap-1 ${
                  typeFilter === 'video'
                    ? 'bg-white text-navy-900 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Film className="w-3.5 h-3.5 text-red-600" />
                Videos
              </button>
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border border-slate-200 text-slate-700 rounded-lg text-xs px-2.5 py-1.5 bg-white"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <button
              onClick={fetchGallery}
              title="Refresh"
              className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg transition"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={() => openAddModal('photo')}
              className="flex items-center gap-1.5 px-3 py-2 bg-[#0B1528] hover:bg-navy-900 text-white text-xs font-medium rounded-lg shadow-sm transition"
            >
              <Plus className="w-3.5 h-3.5 text-gold-400" />
              Add Photo
            </button>

            <button
              onClick={() => openAddModal('video')}
              className="flex items-center gap-1.5 px-3 py-2 bg-red-700 hover:bg-red-800 text-white text-xs font-medium rounded-lg shadow-sm transition"
            >
              <Plus className="w-3.5 h-3.5 text-white" />
              Add YouTube Video
            </button>
          </div>
        </div>

        {/* Gallery Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 bg-white rounded-xl border border-slate-200">
            <Loader2 className="w-8 h-8 animate-spin text-navy-800" />
            <p className="mt-3 text-sm text-slate-500">Loading gallery media...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
            <Film className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <h3 className="text-base font-semibold text-slate-800">No gallery items found</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              Add your first photo or YouTube video to showcase chamber facilities and legal events.
            </p>
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                onClick={() => openAddModal('photo')}
                className="px-4 py-2 bg-[#0B1528] text-white text-xs rounded-lg"
              >
                Add Photo
              </button>
              <button
                onClick={() => openAddModal('video')}
                className="px-4 py-2 bg-red-700 text-white text-xs rounded-lg"
              >
                Add YouTube Video
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => {
              const ytid = item.type === 'video' ? getYouTubeId(item.youtubeUrl || item.mediaUrl) : null;
              const thumb =
                item.thumbnailUrl ||
                (ytid ? `https://img.youtube.com/vi/${ytid}/hqdefault.jpg` : item.mediaUrl);

              return (
                <div
                  key={item._id}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col group hover:shadow-md transition"
                >
                  {/* Media Thumbnail Container */}
                  <div className="relative aspect-video bg-slate-900 overflow-hidden">
                    <img
                      src={thumb || '/images/about-chamber.jpg'}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/images/about-chamber.jpg';
                      }}
                    />

                    {/* Type Badge & Category */}
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider text-white shadow ${
                          item.type === 'video' ? 'bg-red-600' : 'bg-[#0B1528]'
                        }`}
                      >
                        {item.type === 'video' ? (
                          <>
                            <Youtube className="w-3 h-3" /> Video
                          </>
                        ) : (
                          <>
                            <ImageIcon className="w-3 h-3 text-gold-400" /> Photo
                          </>
                        )}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-black/60 text-white backdrop-blur-sm">
                        {item.category}
                      </span>
                    </div>

                    <div className="absolute top-2.5 right-2.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          item.isPublished
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-700 text-slate-200'
                        }`}
                      >
                        {item.isPublished ? 'Published' : 'Hidden'}
                      </span>
                    </div>

                    {/* Play button overlay for video */}
                    {item.type === 'video' && (
                      <button
                        onClick={() => setPreviewMediaItem(item)}
                        className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/50 transition group/play"
                      >
                        <div className="w-12 h-12 rounded-full bg-red-600 group-hover/play:bg-red-700 text-white flex items-center justify-center shadow-lg transition">
                          <Play className="w-5 h-5 ml-0.5 fill-white" />
                        </div>
                      </button>
                    )}

                    {/* Preview button for photo */}
                    {item.type === 'photo' && (
                      <button
                        onClick={() => setPreviewMediaItem(item)}
                        className="absolute bottom-2.5 right-2.5 p-1.5 bg-black/60 hover:bg-black/80 text-white rounded-lg backdrop-blur-sm transition"
                        title="View photo"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Body Info */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 line-clamp-2 leading-snug">
                        {item.title}
                      </h4>
                      {item.caption && (
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.caption}</p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span>Order: #{item.displayOrder}</span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleTogglePublished(item)}
                          className={`px-2 py-1 rounded text-[11px] font-medium transition ${
                            item.isPublished
                              ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                              : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {item.isPublished ? 'Hide' : 'Publish'}
                        </button>

                        <button
                          onClick={() => openEditModal(item)}
                          className="p-1.5 text-slate-600 hover:text-navy-900 hover:bg-slate-100 rounded-lg transition"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        {deleteConfirmId === item._id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDelete(item._id)}
                              className="px-2 py-0.5 bg-red-600 text-white rounded text-[10px]"
                            >
                              Yes
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-1 text-slate-400 text-[10px]"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirmId(item._id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal: Add/Edit Gallery Item */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
              <div className="px-6 py-4 bg-[#0B1528] text-white flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    {formData.type === 'video' ? (
                      <Youtube className="w-4 h-4 text-red-500" />
                    ) : (
                      <ImageIcon className="w-4 h-4 text-gold-400" />
                    )}
                    {editingItem ? 'Edit Gallery Item' : `Add New Gallery ${formData.type === 'video' ? 'Video' : 'Photo'}`}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {formData.type === 'video'
                      ? 'Embed YouTube video with title, category, and live playback'
                      : 'Upload photo for chamber and courtroom showcase'}
                  </p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4 text-sm">
                {/* Type Selection */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Media Type
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, type: 'photo' }))}
                      className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition ${
                        formData.type === 'photo'
                          ? 'border-navy-800 bg-navy-50/50 text-navy-900'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <ImageIcon className="w-4 h-4 text-blue-600" />
                      Chamber / Court Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, type: 'video' }))}
                      className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition ${
                        formData.type === 'video'
                          ? 'border-red-600 bg-red-50 text-red-700'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Youtube className="w-4 h-4 text-red-600" />
                      YouTube Video
                    </button>
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                    placeholder={
                      formData.type === 'video'
                        ? 'e.g. Corporate Tax Law & NBR Assessment Webinar'
                        : 'e.g. Senior Counsel Conference & Consultation Suite'
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-navy-600/20"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Type-specific media fields */}
                {formData.type === 'photo' ? (
                  <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Photo Upload / File
                    </label>
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      {photoPreview && (
                        <div className="w-24 h-20 rounded-lg overflow-hidden border border-slate-300 bg-slate-200 flex-shrink-0">
                          <img
                            src={photoPreview}
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex-1 space-y-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B1528] text-white rounded-lg text-xs font-medium cursor-pointer hover:bg-navy-900 transition">
                          <Upload className="w-3.5 h-3.5 text-gold-400" />
                          <span>Choose Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoUpload}
                            className="hidden"
                          />
                        </label>
                        <input
                          type="text"
                          placeholder="Or enter image URL path (/images/...)"
                          value={formData.mediaUrl}
                          onChange={(e) => {
                            setFormData((p) => ({
                              ...p,
                              mediaUrl: e.target.value,
                              thumbnailUrl: e.target.value,
                            }));
                            setPhotoPreview(e.target.value);
                          }}
                          className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 bg-red-50/40 p-4 rounded-xl border border-red-200">
                    <label className="block text-xs font-bold text-red-900 uppercase tracking-wider">
                      YouTube Video URL *
                    </label>
                    <input
                      type="url"
                      required
                      value={formData.youtubeUrl}
                      onChange={(e) => handleYoutubeUrlChange(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full px-3 py-2 border border-red-200 rounded-lg text-sm bg-white"
                    />

                    {/* YouTube Video Embed Preview */}
                    {getYouTubeId(formData.youtubeUrl) ? (
                      <div className="aspect-video w-full rounded-lg overflow-hidden border border-red-200 shadow-sm mt-2">
                        <iframe
                          src={`https://www.youtube-nocookie.com/embed/${getYouTubeId(formData.youtubeUrl)}`}
                          title="YouTube preview"
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    ) : (
                      <p className="text-xs text-red-600">
                        Paste a valid YouTube link (e.g. https://www.youtube.com/watch?v=...) to see live preview.
                      </p>
                    )}
                  </div>
                )}

                {/* Caption */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Caption / Brief Description
                  </label>
                  <textarea
                    rows={2}
                    value={formData.caption}
                    onChange={(e) => setFormData((p) => ({ ...p, caption: e.target.value }))}
                    placeholder="Brief description or context shown in the lightbox and gallery card..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Display Order
                    </label>
                    <input
                      type="number"
                      value={formData.displayOrder}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, displayOrder: parseInt(e.target.value) || 0 }))
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-6">
                    <input
                      type="checkbox"
                      id="isPublishedGallery"
                      checked={formData.isPublished}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, isPublished: e.target.checked }))
                      }
                      className="w-4 h-4 text-emerald-600 rounded border-slate-300"
                    />
                    <label htmlFor="isPublishedGallery" className="text-xs font-bold text-slate-700 cursor-pointer">
                      Published in Gallery
                    </label>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-2 bg-[#0B1528] text-white text-sm font-medium rounded-lg hover:bg-navy-900 transition disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-gold-400" /> Saving...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 text-gold-400" />
                        {editingItem ? 'Update Item' : 'Save Gallery Item'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Lightbox / Video Preview Modal */}
        {previewMediaItem && (
          <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
            <button
              onClick={() => setPreviewMediaItem(null)}
              className="absolute top-4 right-4 p-2 text-white/70 hover:text-white rounded-full bg-white/10 hover:bg-white/20 transition"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="max-w-4xl w-full flex flex-col items-center">
              {previewMediaItem.type === 'video' ? (
                <div className="w-full aspect-video rounded-xl overflow-hidden shadow-2xl bg-black">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${getYouTubeId(
                      previewMediaItem.youtubeUrl || previewMediaItem.mediaUrl
                    )}?autoplay=1`}
                    title={previewMediaItem.title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="max-h-[75vh] rounded-xl overflow-hidden shadow-2xl">
                  <img
                    src={previewMediaItem.mediaUrl || previewMediaItem.thumbnailUrl}
                    alt={previewMediaItem.title}
                    className="max-h-[75vh] w-auto object-contain mx-auto rounded-xl"
                  />
                </div>
              )}

              <div className="text-center mt-4 max-w-xl text-white">
                <span className="text-xs uppercase font-bold tracking-wider text-[#C29B38] block mb-1">
                  {previewMediaItem.category}
                </span>
                <h3 className="text-lg font-bold">{previewMediaItem.title}</h3>
                {previewMediaItem.caption && (
                  <p className="text-xs text-slate-300 mt-1">{previewMediaItem.caption}</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
