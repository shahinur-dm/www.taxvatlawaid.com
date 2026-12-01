'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Check,
  Edit2,
  ExternalLink,
  Eye,
  FolderPlus,
  Image as ImageIcon,
  Loader2,
  Plus,
  Search,
  Send,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { BlogSeoPanel } from '@/components/admin/BlogSeoPanel';
import { RichTextBlogEditor } from '@/components/admin/RichTextBlogEditor';
import { api, extractErrorMessage } from '@/lib/api';
import {
  analyzeBlogSeo,
  generateCleanSlug,
  suggestBangladeshKeywords,
  suggestMetaDescription,
  suggestSeoTitle,
} from '@/lib/seoEngine';
import { ArticleItem, BlogCategoryItem } from '@/types';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function AdminBlogPage() {
  const [view, setView] = useState<'list' | 'editor' | 'categories'>('list');
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [categories, setCategories] = useState<BlogCategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft' | 'scheduled'>('all');
  const [catFilter, setCatFilter] = useState('all');

  // Editor state
  const [editingPost, setEditingPost] = useState<ArticleItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<any>(null);

  const [form, setForm] = useState({
    title: '',
    slug: '',
    category: 'Tax Updates',
    summary: '',
    content: '<h2>Overview</h2><p>Write detailed legal and tax guidance here...</p>',
    statutoryReference: '',
    authorName: 'Hossain Ahmed (Khan)',
    featuredImage: '/images/about-chamber.jpg',
    featuredImageAlt: '',
    status: 'draft' as 'draft' | 'published' | 'scheduled',
    scheduledFor: '',
    publishedAt: '',
    seoTitle: '',
    seoDescription: '',
    primaryKeyword: '',
    secondaryKeywords: [] as string[],
    canonicalUrl: '',
    robotsIndex: true,
  });

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<ArticleItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Category creation/edit
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');
  const [savingCat, setSavingCat] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [blogsRes, catsRes] = await Promise.all([
        api.get<{ success: boolean; data: ArticleItem[] }>('/admin/blogs'),
        api.get<{ success: boolean; data: BlogCategoryItem[] }>('/admin/blogs/categories'),
      ]);
      setArticles(blogsRes.data?.data || []);
      setCategories(catsRes.data?.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load blog posts.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Live SEO Analysis computed synchronously on edit
  const seoAnalysis = useMemo(
    () =>
      analyzeBlogSeo({
        id: editingPost?._id,
        title: form.title,
        seoTitle: form.seoTitle,
        seoDescription: form.seoDescription,
        slug: form.slug,
        primaryKeyword: form.primaryKeyword,
        category: form.category,
        summary: form.summary,
        content: form.content,
        featuredImage: form.featuredImage,
        featuredImageAlt: form.featuredImageAlt,
        existingPosts: articles,
      }),
    [editingPost, form, articles]
  );

  const openNewPost = () => {
    setEditingPost(null);
    setSlugManuallyEdited(false);
    setAiSuggestions(null);
    setForm({
      title: '',
      slug: '',
      category: categories[0]?.name || 'Tax Updates',
      summary: '',
      content: '<h2>Overview</h2><p></p><h3>Key Statutory Requirements</h3><ul><li></li></ul>',
      statutoryReference: '',
      authorName: 'Hossain Ahmed (Khan)',
      featuredImage: '/images/about-chamber.jpg',
      featuredImageAlt: '',
      status: 'draft',
      scheduledFor: '',
      publishedAt: '',
      seoTitle: '',
      seoDescription: '',
      primaryKeyword: '',
      secondaryKeywords: [],
      canonicalUrl: '',
      robotsIndex: true,
    });
    setView('editor');
  };

  const openEditPost = (post: ArticleItem) => {
    setEditingPost(post);
    setSlugManuallyEdited(true);
    setAiSuggestions(null);
    setForm({
      title: post.title || '',
      slug: post.slug || '',
      category: post.category || 'Tax Updates',
      summary: post.summary || '',
      content: post.content || '',
      statutoryReference: post.statutoryReference || '',
      authorName: post.authorName || 'Hossain Ahmed (Khan)',
      featuredImage: post.featuredImage || '/images/about-chamber.jpg',
      featuredImageAlt: post.featuredImageAlt || post.title || '',
      status: post.status || (post.isPublished ? 'published' : 'draft'),
      scheduledFor: post.scheduledFor
        ? new Date(post.scheduledFor).toISOString().slice(0, 16)
        : '',
      publishedAt: post.publishedAt
        ? new Date(post.publishedAt).toISOString().slice(0, 10)
        : '',
      seoTitle: post.seoTitle || '',
      seoDescription: post.seoDescription || '',
      primaryKeyword: post.primaryKeyword || '',
      secondaryKeywords: post.secondaryKeywords || [],
      canonicalUrl: post.canonicalUrl || '',
      robotsIndex: post.robotsIndex !== false,
    });
    setView('editor');
  };

  const handleTitleChange = (val: string) => {
    setForm((prev) => {
      const nextSlug = !slugManuallyEdited ? generateCleanSlug(val) : prev.slug;
      return {
        ...prev,
        title: val,
        slug: nextSlug,
      };
    });
  };

  const handleFeaturedImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase())) {
      toast.error('Allowed featured image formats: JPG, JPEG, PNG, WebP.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      toast.error('Featured image must be under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = (ev.target?.result as string) || '';
      setForm((prev) => ({
        ...prev,
        featuredImage: dataUrl,
        featuredImageAlt:
          prev.featuredImageAlt ||
          prev.title ||
          file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '),
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleAutoOptimizeAll = async () => {
    try {
      setLoadingAi(true);
      const res = await api.post<{ success: boolean; data: any }>('/admin/blogs/ai-seo', {
        title: form.title,
        summary: form.summary,
        content: form.content,
        category: form.category,
      });
      const sug = res.data?.data;
      if (sug) {
        setAiSuggestions(sug);
        setForm((prev) => ({
          ...prev,
          seoTitle: sug.seoTitle || suggestSeoTitle(prev.title),
          seoDescription:
            sug.seoDescription ||
            suggestMetaDescription(prev.summary, prev.content, prev.title),
          slug: prev.slug || sug.slug || generateCleanSlug(prev.title),
          primaryKeyword: sug.primaryKeyword || prev.primaryKeyword,
          secondaryKeywords:
            sug.secondaryKeywords?.length > 0
              ? sug.secondaryKeywords
              : prev.secondaryKeywords,
          featuredImageAlt: prev.featuredImageAlt || prev.title,
        }));
        toast.success('SEO metadata & keyword suggestions applied.');
      }
    } catch {
      const kw = suggestBangladeshKeywords(form.title, form.content, form.category);
      setForm((prev) => ({
        ...prev,
        seoTitle: suggestSeoTitle(prev.title),
        seoDescription: suggestMetaDescription(prev.summary, prev.content, prev.title),
        slug: prev.slug || generateCleanSlug(prev.title),
        primaryKeyword: kw.primary,
        secondaryKeywords: kw.secondary,
        featuredImageAlt: prev.featuredImageAlt || prev.title,
      }));
      toast.success('Automatic SEO fields generated.');
    } finally {
      setLoadingAi(false);
    }
  };

  const saveArticle = async (targetStatus: 'draft' | 'published' | 'scheduled') => {
    if (!form.title.trim() || form.title.trim().length < 5) {
      toast.error('Blog title must be at least 5 characters.');
      return;
    }
    if (!form.summary.trim() || form.summary.trim().length < 10) {
      toast.error('Short description / summary must be at least 10 characters.');
      return;
    }
    if (!form.content.trim() || form.content.trim().length < 20) {
      toast.error('Please write article content before saving.');
      return;
    }
    if (targetStatus === 'scheduled' && !form.scheduledFor) {
      toast.error('Please choose a scheduled publish date and time.');
      return;
    }

    try {
      setSaving(true);
      // Automatically populate missing SEO fields on Publish without blocking natural writing
      const autoSlug = form.slug.trim() || generateCleanSlug(form.title);
      const autoSeoTitle =
        form.seoTitle.trim() || suggestSeoTitle(form.title);
      const autoSeoDesc =
        form.seoDescription.trim() ||
        suggestMetaDescription(form.summary, form.content, form.title);
      const autoKw =
        form.primaryKeyword.trim() ||
        suggestBangladeshKeywords(form.title, form.content, form.category).primary;

      const payload: Record<string, unknown> = {
        title: form.title.trim(),
        slug: autoSlug,
        category: form.category,
        summary: form.summary.trim(),
        content: form.content,
        statutoryReference: form.statutoryReference.trim(),
        authorName: form.authorName.trim() || 'Hossain Ahmed (Khan)',
        featuredImage: form.featuredImage,
        featuredImageAlt: form.featuredImageAlt.trim() || form.title.trim(),
        status: targetStatus,
        isPublished: targetStatus === 'published' || targetStatus === 'scheduled',
        scheduledFor: targetStatus === 'scheduled' ? new Date(form.scheduledFor).toISOString() : null,
        publishedAt:
          form.publishedAt && targetStatus === 'published'
            ? new Date(form.publishedAt).toISOString()
            : undefined,
        seoTitle: autoSeoTitle,
        seoDescription: autoSeoDesc,
        primaryKeyword: autoKw,
        secondaryKeywords: form.secondaryKeywords,
        canonicalUrl:
          form.canonicalUrl.trim() || `https://taxvatlawaid.com/blog/${autoSlug}`,
        robotsIndex: form.robotsIndex,
        robotsFollow: form.robotsIndex,
        seoScore: seoAnalysis.score,
        readingTimeMinutes: seoAnalysis.readingTimeMinutes,
      };

      if (editingPost) {
        await api.patch(`/admin/blogs/${editingPost._id}`, payload);
        toast.success(
          targetStatus === 'published'
            ? 'Blog post updated & published with SEO metadata!'
            : 'Blog post changes saved.'
        );
      } else {
        await api.post('/admin/blogs', payload);
        toast.success(
          targetStatus === 'published'
            ? 'Blog post published & added to sitemap!'
            : 'Blog post saved as draft.'
        );
      }

      setView('list');
      await loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save blog post.'));
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (post: ArticleItem) => {
    try {
      const nextPub = !post.isPublished;
      await api.patch(`/admin/blogs/${post._id}`, {
        isPublished: nextPub,
        status: nextPub ? 'published' : 'draft',
      });
      toast.success(nextPub ? 'Blog published live & indexed in sitemap.' : 'Moved back to draft.');
      await loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update status.'));
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.delete(`/admin/blogs/${deleteTarget._id}`);
      toast.success('Blog post deleted permanently.');
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete blog post.'));
    } finally {
      setDeleting(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      setSavingCat(true);
      await api.post('/admin/blogs/categories', {
        name: newCategoryName.trim(),
        description: newCategoryDesc.trim(),
      });
      toast.success('Blog category created.');
      setNewCategoryName('');
      setNewCategoryDesc('');
      await loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create category.'));
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await api.delete(`/admin/blogs/categories/${id}`);
      toast.success('Category deleted.');
      await loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete category.'));
    }
  };

  const filteredArticles = useMemo(() => {
    return articles.filter((a) => {
      const st = a.status || (a.isPublished ? 'published' : 'draft');
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (catFilter !== 'all' && a.category !== catFilter) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        (a.primaryKeyword || '').toLowerCase().includes(q)
      );
    });
  }, [articles, statusFilter, catFilter, search]);

  return (
    <AdminShell
      title="Blog Management & SEO Studio"
      subtitle="Create, schedule, optimize SEO automatically, and publish authoritative legal articles"
    >
      {/* LIST VIEW */}
      {view === 'list' && (
        <div className="space-y-6">
          {/* Header Controls */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search title, slug, keyword..."
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold bg-white"
              >
                <option value="all">All Statuses</option>
                <option value="published">Published</option>
                <option value="draft">Drafts</option>
                <option value="scheduled">Scheduled</option>
              </select>

              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold bg-white"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setView('categories')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold"
              >
                <Tag className="w-3.5 h-3.5" />
                <span>Categories ({categories.length})</span>
              </button>

              <button
                type="button"
                onClick={openNewPost}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Write New Blog</span>
              </button>
            </div>
          </div>

          {/* Articles Table / Cards */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-12 flex justify-center">
                <Loader2 className="w-7 h-7 animate-spin text-navy-800" />
              </div>
            ) : filteredArticles.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <BookOpen className="w-9 h-9 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-700">No blog posts found.</p>
                <button
                  type="button"
                  onClick={openNewPost}
                  className="px-4 py-2 bg-navy-900 text-white rounded-lg text-xs font-bold"
                >
                  Create First Blog Post
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredArticles.map((post) => {
                  const st = post.status || (post.isPublished ? 'published' : 'draft');
                  const score = post.seoScore ?? 0;
                  return (
                    <div
                      key={post._id}
                      className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
                    >
                      <div className="flex items-start sm:items-center gap-4 min-w-0">
                        <div className="w-24 h-16 rounded-lg overflow-hidden bg-slate-900 border border-slate-200 shrink-0">
                          <img
                            src={post.featuredImage || '/images/about-chamber.jpg'}
                            alt={post.featuredImageAlt || post.title}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="px-2 py-0.5 rounded bg-navy-50 text-navy-800 text-[10px] font-bold uppercase">
                              {post.category}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                st === 'published'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : st === 'scheduled'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {st}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                score >= 80
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}
                            >
                              SEO: {score}/100
                            </span>
                          </div>

                          <h3 className="text-sm font-bold text-slate-900 truncate max-w-xl">
                            {post.title}
                          </h3>
                          <div className="text-xs text-slate-500 mt-0.5 truncate">
                            /blog/{post.slug} •{' '}
                            {post.publishedAt
                              ? `Published ${new Date(post.publishedAt).toLocaleDateString()}`
                              : 'Unpublished Draft'}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                        {post.isPublished && (
                          <Link
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            className="p-2 rounded border border-slate-200 text-slate-600 hover:bg-slate-100"
                            title="View Live Article"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(post)}
                          className="px-3 py-1.5 rounded border border-slate-200 text-xs font-semibold hover:bg-slate-100"
                        >
                          {post.isPublished ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditPost(post)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-navy-900 text-white text-xs font-bold hover:bg-navy-800"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(post)}
                          className="p-2 rounded border border-red-200 text-red-600 hover:bg-red-50"
                          title="Delete Post"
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
      )}

      {/* EDITOR VIEW */}
      {view === 'editor' && (
        <div className="space-y-6">
          {/* Top Action Bar */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setView('list')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-navy-900"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Blog Posts</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setPreviewModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview Post</span>
              </button>

              <button
                type="button"
                onClick={() => saveArticle('draft')}
                disabled={saving}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 disabled:opacity-60"
              >
                Save Draft
              </button>

              {form.status === 'scheduled' && (
                <button
                  type="button"
                  onClick={() => saveArticle('scheduled')}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Schedule Post</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => saveArticle('published')}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold shadow-sm disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5 text-champagne-400" />
                )}
                <span>{editingPost?.isPublished ? 'Update & Publish' : 'Publish Blog'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Left Main Writing Area */}
            <div className="xl:col-span-8 space-y-5">
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Blog Title (Primary H1) *
                  </label>
                  <input
                    value={form.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g., Preparing for Tax, VAT & Customs Appellate Tribunal Hearings"
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-base font-serif font-semibold text-midnight-900 focus:outline-none focus:ring-2 focus:ring-navy-700/20"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Category *
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, category: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold bg-white"
                    >
                      {categories.map((c) => (
                        <option key={c._id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Publish Mode
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, status: e.target.value as any }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold bg-white"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published Immediately</option>
                      <option value="scheduled">Schedule Future Date</option>
                    </select>
                  </div>

                  {form.status === 'scheduled' ? (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Schedule Date &amp; Time
                      </label>
                      <input
                        type="datetime-local"
                        value={form.scheduledFor}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, scheduledFor: e.target.value }))
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Publish Date Override
                      </label>
                      <input
                        type="date"
                        value={form.publishedAt}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, publishedAt: e.target.value }))
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Author Name
                    </label>
                    <input
                      value={form.authorName}
                      onChange={(e) => setForm((p) => ({ ...p, authorName: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Statutory / Act Reference
                    </label>
                    <input
                      value={form.statutoryReference}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, statutoryReference: e.target.value }))
                      }
                      placeholder="Income Tax Act, 2023; VAT & SD Act, 2012"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Short Description / Excerpt *
                  </label>
                  <textarea
                    rows={2}
                    value={form.summary}
                    onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
                    placeholder="Concise summary displayed on Blog cards and homepage..."
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>

                {/* Featured Image & Alt Text */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-40 aspect-[16/10] rounded-lg overflow-hidden bg-slate-900 border border-slate-300 shrink-0">
                    <img
                      src={form.featuredImage || '/images/about-chamber.jpg'}
                      alt={form.featuredImageAlt || 'Featured Preview'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 w-full space-y-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Featured Image Alt Text (SEO)
                      </label>
                      <input
                        value={form.featuredImageAlt}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, featuredImageAlt: e.target.value }))
                        }
                        placeholder="Describe image for Google Images & screen readers"
                        className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                      />
                    </div>
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-navy-900 text-white text-xs font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload / Replace Featured Image</span>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        onChange={handleFeaturedImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Rich Text Content Editor */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Full Article Content *
                  </label>
                  <RichTextBlogEditor
                    value={form.content}
                    onChange={(html) => setForm((p) => ({ ...p, content: html }))}
                  />
                </div>
              </div>
            </div>

            {/* Right Sidebar: Live SEO Optimization & Analysis */}
            <div className="xl:col-span-4">
              <BlogSeoPanel
                analysis={seoAnalysis}
                seoTitle={form.seoTitle}
                seoDescription={form.seoDescription}
                slug={form.slug}
                primaryKeyword={form.primaryKeyword}
                secondaryKeywords={form.secondaryKeywords}
                canonicalUrl={form.canonicalUrl}
                robotsIndex={form.robotsIndex}
                loadingAi={loadingAi}
                aiSuggestions={aiSuggestions}
                isPublishedSlugEditWarning={Boolean(
                  editingPost?.isPublished &&
                    form.slug &&
                    form.slug !== editingPost.slug
                )}
                onAutoOptimizeAll={handleAutoOptimizeAll}
                onChangeSecondaryKeywords={(kws) =>
                  setForm((p) => ({ ...p, secondaryKeywords: kws }))
                }
                onChangeField={(field, val) => {
                  if (field === 'slug') setSlugManuallyEdited(true);
                  setForm((p) => ({ ...p, [field]: val }));
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* CATEGORIES MANAGEMENT VIEW */}
      {view === 'categories' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setView('list')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-navy-900"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Blog Posts</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleAddCategory}
              className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4"
            >
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FolderPlus className="w-4 h-4 text-navy-800" />
                <span>Add Blog Category</span>
              </h2>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Category Name *
                </label>
                <input
                  required
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="e.g., Foreign Investment & BIDA"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  SEO Description
                </label>
                <textarea
                  rows={2}
                  value={newCategoryDesc}
                  onChange={(e) => setNewCategoryDesc(e.target.value)}
                  placeholder="Category archive meta description..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={savingCat}
                className="w-full py-2.5 bg-navy-900 text-white rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                {savingCat ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                <span>Create Category</span>
              </button>
            </form>

            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-sm divide-y divide-slate-100">
              <div className="px-5 py-4 border-b border-slate-200 font-bold text-sm text-slate-900">
                Active Blog Categories
              </div>
              {categories.map((cat) => (
                <div key={cat._id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{cat.name}</div>
                    <div className="text-xs text-slate-500">
                      Slug: <code>/blog/category/{cat.slug}</code>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat._id)}
                    className="p-2 rounded border border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PRE-PUBLISH PREVIEW MODAL */}
      {previewModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-midnight-900 text-white px-6 py-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-champagne-400">
                Live Article Preview
              </span>
              <button type="button" onClick={() => setPreviewModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 sm:p-10 space-y-5">
              <div className="text-xs font-bold uppercase tracking-wider text-champagne-700">
                {form.category}
              </div>
              <h1 className="font-serif text-3xl font-semibold text-midnight-900">
                {form.title || 'Untitled Blog Post'}
              </h1>
              <p className="text-base text-charcoal-600">{form.summary}</p>
              {form.featuredImage && (
                <img
                  src={form.featuredImage}
                  alt={form.featuredImageAlt || form.title}
                  className="w-full aspect-[16/9] object-cover rounded-xl border border-ivory-300"
                />
              )}
              <div
                className="prose max-w-none [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:mt-6 [&_h3]:font-serif [&_h3]:text-xl [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_a]:text-champagne-700 [&_a]:underline"
                dangerouslySetInnerHTML={{ __html: form.content }}
              />
            </div>
          </div>
        </div>
      )}

      {/* DELETE POST CONFIRMATION */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-bold text-slate-900">
              Delete Blog Post?
            </h3>
            <p className="text-xs text-slate-600">
              "{deleteTarget.title}" will be permanently removed from the website and sitemap.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
