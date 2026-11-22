'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  AlertCircle,
  ArrowDownToLine,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Globe,
  ImageIcon,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { api, extractErrorMessage } from '@/lib/api';
import { LeadItem, LeadStatus, SiteImageItem } from '@/types';

const STATUS_BADGE: Record<LeadStatus, string> = {
  New: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Contacted: 'bg-blue-100 text-blue-800 border-blue-200',
  'In Progress': 'bg-purple-100 text-purple-800 border-purple-200',
  Completed: 'bg-teal-100 text-teal-800 border-teal-200',
  Cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
};

const STATUS_OPTIONS: LeadStatus[] = [
  'New',
  'Pending',
  'Contacted',
  'In Progress',
  'Completed',
  'Cancelled',
];

export default function AdminLandingPageManager() {
  const [activeTab, setActiveTab] = useState<'leads' | 'images'>('leads');

  // Leads state
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    pending: 0,
    contacted: 0,
    inProgress: 0,
    completed: 0,
    cancelled: 0,
  });

  // Selected lead modal
  const [selectedLead, setSelectedLead] = useState<LeadItem | null>(null);
  const [leadNotesDraft, setLeadNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LeadItem | null>(null);

  // Images state
  const [images, setImages] = useState<SiteImageItem[]>([]);
  const [loadingImages, setLoadingImages] = useState(false);
  const [uploadingSection, setUploadingSection] = useState<string | null>(null);
  const [previewFiles, setPreviewFiles] = useState<Record<string, string>>({});
  const [imageCategoryFilter, setImageCategoryFilter] = useState<
    'all' | 'main_website' | 'landing_page' | 'branding'
  >('all');
  const [imageSearch, setImageSearch] = useState('');
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const landingPageUrl = 'https://wwwtaxvatlawaidcomlandingpage.vercel.app/';

  // 1. Fetch Leads
  const fetchLeads = useCallback(async () => {
    setLoadingLeads(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '12');
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (serviceFilter !== 'All') params.set('service', serviceFilter);
      if (dateFrom) params.set('dateFrom', dateFrom);
      if (dateTo) params.set('dateTo', dateTo);

      const res = await api.get<{
        success: boolean;
        data: LeadItem[];
        pagination: { page: number; totalPages: number; total: number };
        counts: typeof stats;
      }>(`/admin/leads?${params.toString()}`);

      setLeads(res.data.data || []);
      setTotalPages(res.data.pagination.totalPages || 1);
      setTotalCount(res.data.pagination.total || 0);
      if (res.data.counts) {
        setStats(res.data.counts);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load landing page leads.'));
    } finally {
      setLoadingLeads(false);
    }
  }, [page, search, statusFilter, serviceFilter, dateFrom, dateTo]);

  // 2. Fetch Images
  const fetchImages = useCallback(async () => {
    setLoadingImages(true);
    try {
      const res = await api.get<{ success: boolean; data: SiteImageItem[] }>(
        '/admin/site-images'
      );
      setImages(res.data.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load site image configurations.'));
    } finally {
      setLoadingImages(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'leads') {
      fetchLeads();
    } else {
      fetchImages();
    }
  }, [activeTab, fetchLeads, fetchImages]);

  // Lead status change
  const handleStatusChange = async (id: string, status: LeadStatus) => {
    setUpdatingId(id);
    try {
      const res = await api.patch<{ success: boolean; message: string; data: LeadItem }>(
        `/admin/leads/${id}/status`,
        { status }
      );
      toast.success(res.data.message || `Lead status updated to ${status}`);
      setLeads((prev) => prev.map((l) => (l._id === id ? res.data.data : l)));
      if (selectedLead?._id === id) {
        setSelectedLead(res.data.data);
      }
      // Update quick counts
      fetchLeads();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update lead status.'));
    } finally {
      setUpdatingId(null);
    }
  };

  // Lead notes save
  const handleSaveNotes = async () => {
    if (!selectedLead) return;
    setSavingNotes(true);
    try {
      const res = await api.patch<{ success: boolean; message: string; data: LeadItem }>(
        `/admin/leads/${selectedLead._id}/notes`,
        { adminNotes: leadNotesDraft }
      );
      toast.success(res.data.message || 'Internal notes saved.');
      setSelectedLead(res.data.data);
      setLeads((prev) =>
        prev.map((l) => (l._id === selectedLead._id ? res.data.data : l))
      );
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save notes.'));
    } finally {
      setSavingNotes(false);
    }
  };

  // Delete lead
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setUpdatingId(deleteTarget._id);
    try {
      await api.delete(`/admin/leads/${deleteTarget._id}`);
      toast.success('Lead record permanently removed.');
      setDeleteTarget(null);
      if (selectedLead?._id === deleteTarget._id) {
        setSelectedLead(null);
      }
      fetchLeads();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete lead record.'));
    } finally {
      setUpdatingId(null);
    }
  };

  // Export CSV
  const handleExportCsv = () => {
    toast.info('Downloading leads export in CSV format...');
    window.open('/api/admin/leads/export', '_blank');
  };

  // Open Lead detail modal
  const openLeadModal = (lead: LeadItem) => {
    setSelectedLead(lead);
    setLeadNotesDraft(lead.adminNotes || '');
  };

  // Image file select & preview
  const handleFileSelect = (sectionKey: string, file: File) => {
    if (!file) return;

    if (!file.type.match(/^image\/(jpeg|png|webp|svg\+xml)$/)) {
      toast.error('Only JPG, PNG, WebP, or SVG images are supported.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds 5MB limit. Please select a smaller file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setPreviewFiles((prev) => ({ ...prev, [sectionKey]: base64 }));
    };
    reader.readAsDataURL(file);
  };

  // Upload and save image
  const handleUploadImage = async (sectionKey: string) => {
    const base64 = previewFiles[sectionKey];
    if (!base64) {
      toast.error('Please choose a replacement image file first.');
      return;
    }

    setUploadingSection(sectionKey);
    try {
      const res = await api.post<{
        success: boolean;
        message: string;
        data: SiteImageItem;
        url: string;
      }>('/admin/site-images/upload', {
        sectionKey,
        imageBase64: base64,
      });

      toast.success(res.data.message || 'Image uploaded and updated successfully!');

      // Clear preview draft
      setPreviewFiles((prev) => {
        const next = { ...prev };
        delete next[sectionKey];
        return next;
      });

      // Update in state
      setImages((prev) =>
        prev.map((img) => (img.sectionKey === sectionKey ? res.data.data : img))
      );
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to upload and save image.'));
    } finally {
      setUploadingSection(null);
    }
  };

  // Reset image to default
  const handleResetImage = async (sectionKey: string) => {
    if (!confirm('Reset this section back to its original default image?')) return;
    setUploadingSection(sectionKey);
    try {
      const res = await api.post<{ success: boolean; message: string; data: SiteImageItem }>(
        '/admin/site-images/reset',
        { sectionKey }
      );
      toast.success(res.data.message || 'Image reset to original default.');
      setPreviewFiles((prev) => {
        const next = { ...prev };
        delete next[sectionKey];
        return next;
      });
      setImages((prev) =>
        prev.map((img) => (img.sectionKey === sectionKey ? res.data.data : img))
      );
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to reset image.'));
    } finally {
      setUploadingSection(null);
    }
  };

  return (
    <AdminShell
      title="Landing Page & Lead Integration"
      subtitle="Manage promotional landing page leads, form submissions, and dynamic website imagery"
    >
      <div className="space-y-6">
        {/* Top Header Controls & Live Site Link */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-navy-50 text-navy-800 flex items-center justify-center font-bold">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <span>Integrated Campaign Landing Page</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-100 text-emerald-800">
                  Live &amp; Connected
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono mt-0.5 truncate max-w-md">
                {landingPageUrl}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            <a
              href={landingPageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            >
              <span>Preview Landing Page</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            {activeTab === 'leads' && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition shadow-sm"
              >
                <ArrowDownToLine className="h-3.5 w-3.5" />
                <span>Export Leads (CSV)</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('leads')}
            className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 -mb-px ${
              activeTab === 'leads'
                ? 'border-navy-900 text-navy-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <User className="h-4 w-4" />
            <span>Landing Page Leads</span>
            <span className="ml-1 px-2 py-0.5 text-xs rounded-full bg-slate-100 text-slate-700">
              {stats.total}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('images')}
            className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 -mb-px ${
              activeTab === 'images'
                ? 'border-navy-900 text-navy-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ImageIcon className="h-4 w-4" />
            <span>Image Management</span>
            <span className="ml-1 px-2 py-0.5 text-xs rounded-full bg-slate-100 text-slate-700">
              {images.length || 14}
            </span>
          </button>
        </div>

        {/* TAB 1: LEADS MANAGEMENT */}
        {activeTab === 'leads' && (
          <div className="space-y-6">
            {/* Quick Stat Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { label: 'Total Leads', count: stats.total, color: 'text-slate-900' },
                { label: 'New / Unread', count: stats.new, color: 'text-emerald-700' },
                { label: 'Pending', count: stats.pending, color: 'text-amber-700' },
                { label: 'Contacted', count: stats.contacted, color: 'text-blue-700' },
                { label: 'In Progress', count: stats.inProgress, color: 'text-purple-700' },
                { label: 'Completed', count: stats.completed, color: 'text-teal-700' },
              ].map((s, i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm"
                >
                  <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                    {s.label}
                  </p>
                  <p className={`text-xl font-bold mt-1 ${s.color}`}>{s.count}</p>
                </div>
              ))}
            </div>

            {/* Filter Bar */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="relative lg:col-span-2">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search lead by name, phone, email, reference..."
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm outline-none focus:border-navy-800"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-navy-800 bg-white"
              >
                <option value="All">All Statuses</option>
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-navy-800 bg-white"
                placeholder="From date"
              />

              <div className="flex gap-2">
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => {
                    setDateTo(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-navy-800 bg-white"
                  placeholder="To date"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('All');
                    setServiceFilter('All');
                    setDateFrom('');
                    setDateTo('');
                    setPage(1);
                  }}
                  title="Reset Filters"
                  className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-600 transition"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Leads Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                      <th className="py-3 px-4 w-12 text-center">SL</th>
                      <th className="py-3 px-4">Visitor / Contact</th>
                      <th className="py-3 px-4">Requested Service</th>
                      <th className="py-3 px-4">Appointment Slot</th>
                      <th className="py-3 px-4">Submission Date</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {loadingLeads ? (
                      <tr>
                        <td colSpan={7} className="py-16 text-center text-slate-500">
                          <Loader2 className="h-8 w-8 animate-spin mx-auto text-navy-800 mb-2" />
                          <span>Loading lead submissions...</span>
                        </td>
                      </tr>
                    ) : leads.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-16 text-center text-slate-500">
                          <p className="font-semibold text-slate-700">No leads found</p>
                          <p className="text-xs text-slate-400 mt-1">
                            {search || statusFilter !== 'All'
                              ? 'Try adjusting your search criteria or filters.'
                              : 'When visitors submit the form on the landing page, they will appear here.'}
                          </p>
                        </td>
                      </tr>
                    ) : (
                      leads.map((lead, idx) => {
                        const serialNumber = (page - 1) * 12 + idx + 1;
                        const formattedDate = new Date(lead.createdAt).toLocaleString(
                          'en-GB',
                          {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          }
                        );

                        return (
                          <tr
                            key={lead._id}
                            className="hover:bg-slate-50/70 transition-colors"
                          >
                            <td className="py-3 px-4 text-center font-mono text-xs text-slate-400">
                              {serialNumber}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                                <span>{lead.fullName}</span>
                                {lead.clientType && lead.clientType !== 'Individual' && (
                                  <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-normal">
                                    {lead.clientType}
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 mt-0.5">
                                <a
                                  href={`tel:${lead.phone}`}
                                  className="inline-flex items-center gap-1 hover:text-navy-900"
                                >
                                  <Phone className="h-3 w-3 text-emerald-600" />
                                  <span>{lead.phone}</span>
                                </a>
                                {lead.email && (
                                  <span className="text-slate-400">· {lead.email}</span>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-slate-800 text-xs line-clamp-1 max-w-[220px]">
                                {lead.serviceCategory}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {lead.consultationType || 'Chamber Visit'}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-xs">
                              {lead.preferredDate ? (
                                <div className="font-mono text-slate-700">
                                  {lead.preferredDate}
                                  {lead.preferredTime && (
                                    <span className="text-slate-500 block text-[11px]">
                                      {lead.preferredTime}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-slate-400 italic text-[11px]">
                                  Flexible / Not Specified
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                              <div>{formattedDate}</div>
                              <span className="font-mono text-[10px] text-slate-400">
                                {lead.leadReference}
                              </span>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <select
                                value={lead.status}
                                disabled={updatingId === lead._id}
                                onChange={(e) =>
                                  handleStatusChange(
                                    lead._id,
                                    e.target.value as LeadStatus
                                  )
                                }
                                className={`text-xs font-semibold rounded-md border px-2 py-1 outline-none transition cursor-pointer ${
                                  STATUS_BADGE[lead.status] ||
                                  'bg-slate-100 text-slate-700 border-slate-200'
                                }`}
                              >
                                {STATUS_OPTIONS.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openLeadModal(lead)}
                                  className="p-1.5 rounded hover:bg-slate-100 text-slate-600 hover:text-navy-900 transition"
                                  title="View Full Lead Details"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(lead)}
                                  className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-600 transition"
                                  title="Delete Lead Record"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination footer */}
              {totalPages > 1 && (
                <div className="px-5 py-3.5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Showing {leads.length} of {totalCount} lead inquiries
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="p-1.5 rounded border border-slate-300 disabled:opacity-40 hover:bg-slate-50"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="font-semibold text-slate-800">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="p-1.5 rounded border border-slate-300 disabled:opacity-40 hover:bg-slate-50"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: IMAGE MANAGEMENT */}
        {activeTab === 'images' && (
          <div className="space-y-6">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-amber-950 text-sm">
                  Complete Website &amp; Landing Page Image Management
                </p>
                <p className="mt-1 leading-relaxed text-amber-900/90">
                  Manage, preview, and replace every photography and brand asset used across the Main Website and
                  promotional Landing Page. Upload files directly from your computer or phone — changes
                  persist to the database, auto-sync across sections, and render with instant cache-busting.
                </p>
              </div>
            </div>

            {/* Filter and Search Bar for Images */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: 'All Images', count: images.length },
                  {
                    id: 'main_website',
                    label: 'Main Website',
                    count: images.filter((i) => i.category === 'main_website').length,
                  },
                  {
                    id: 'landing_page',
                    label: 'Landing Page',
                    count: images.filter((i) => i.category === 'landing_page').length,
                  },
                  {
                    id: 'branding',
                    label: 'Branding & Social',
                    count: images.filter((i) => i.category === 'branding').length,
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setImageCategoryFilter(tab.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      imageCategoryFilter === tab.id
                        ? 'bg-navy-900 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] ${
                        imageCategoryFilter === tab.id
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={imageSearch}
                  onChange={(e) => setImageSearch(e.target.value)}
                  placeholder="Filter images by section or page..."
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-1.5 text-xs outline-none focus:border-navy-800"
                />
              </div>
            </div>

            {loadingImages ? (
              <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-navy-800 mb-2" />
                <span>Loading image catalog...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {images
                  .filter((img) => {
                    const matchesCat =
                      imageCategoryFilter === 'all' || img.category === imageCategoryFilter;
                    const matchesSearch =
                      !imageSearch.trim() ||
                      img.sectionTitle.toLowerCase().includes(imageSearch.toLowerCase()) ||
                      (img.page && img.page.toLowerCase().includes(imageSearch.toLowerCase())) ||
                      img.sectionKey.toLowerCase().includes(imageSearch.toLowerCase());
                    return matchesCat && matchesSearch;
                  })
                  .map((img) => {
                    const draftPreview = previewFiles[img.sectionKey];
                    const displayUrl = draftPreview || img.currentUrl;
                    const isUploading = uploadingSection === img.sectionKey;
                    const isCustomized = img.currentUrl !== img.defaultUrl;

                    return (
                      <div
                        key={img.sectionKey}
                        className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between"
                      >
                        <div className="p-5 space-y-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-navy-100 text-navy-800">
                                  {img.page || img.category.replace('_', ' ')}
                                </span>
                                <span className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                  {img.category.replace('_', ' ')}
                                </span>
                              </div>
                              <h3 className="font-bold text-slate-900 text-base mt-2">
                                {img.sectionTitle}
                              </h3>
                              <p className="text-xs text-slate-500 mt-0.5">
                                {img.description}
                              </p>
                            </div>

                            <div>
                              {draftPreview ? (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                                  Draft Selected
                                </span>
                              ) : isCustomized ? (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  Custom Active
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                  Factory Original
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Image Preview Box */}
                          <div className="relative aspect-[16/9] w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center group">
                            {displayUrl ? (
                              <img
                                src={displayUrl}
                                alt={img.sectionTitle}
                                className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <ImageIcon className="h-10 w-10 text-slate-400" />
                            )}

                            {draftPreview && (
                              <span className="absolute top-2 right-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
                                Preview (Unsaved)
                              </span>
                            )}

                            <div className="absolute bottom-2 left-2 right-2 bg-slate-950/80 backdrop-blur-sm text-white px-2.5 py-1.5 rounded text-[11px] flex items-center justify-between font-mono">
                              <span className="truncate">{img.recommendedDimensions}</span>
                              <a
                                href={displayUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-amber-400 hover:underline inline-flex items-center gap-1 shrink-0 ml-2"
                              >
                                <span>View Full</span>
                                <ArrowUpRight className="h-3 w-3" />
                              </a>
                            </div>
                          </div>

                          {/* Hidden file input */}
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/svg+xml"
                            ref={(el) => {
                              fileInputRefs.current[img.sectionKey] = el;
                            }}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleFileSelect(img.sectionKey, file);
                            }}
                            className="hidden"
                          />
                        </div>

                        {/* Action Bar */}
                        <div className="bg-slate-50 border-t border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isUploading}
                              onClick={() =>
                                fileInputRefs.current[img.sectionKey]?.click()
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 transition shadow-2xs"
                            >
                              <Upload className="h-3.5 w-3.5" />
                              <span>
                                {draftPreview ? 'Change File' : 'Choose Replacement'}
                              </span>
                            </button>

                            {img.currentUrl !== img.defaultUrl && !draftPreview && (
                              <button
                                type="button"
                                disabled={isUploading}
                                onClick={() => handleResetImage(img.sectionKey)}
                                className="text-xs text-slate-500 hover:text-slate-800 underline p-1"
                              >
                                Reset Default
                              </button>
                            )}
                          </div>

                          {draftPreview && (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={isUploading}
                                onClick={() => {
                                  setPreviewFiles((prev) => {
                                    const next = { ...prev };
                                    delete next[img.sectionKey];
                                    return next;
                                  });
                                }}
                                className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                disabled={isUploading}
                                onClick={() => handleUploadImage(img.sectionKey)}
                                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800 transition shadow-sm disabled:opacity-50"
                              >
                                {isUploading ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                )}
                                <span>Save &amp; Apply</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* LEAD DETAILS MODAL */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-navy-800 bg-navy-100 px-2 py-0.5 rounded">
                  Lead Submission Details
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  {selectedLead.fullName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="p-1 rounded-lg hover:bg-slate-200 text-slate-500 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                  <span className="text-xs font-semibold text-slate-500 block">
                    Contact Phone
                  </span>
                  <a
                    href={`tel:${selectedLead.phone}`}
                    className="font-bold text-slate-900 text-base inline-flex items-center gap-1.5 hover:underline"
                  >
                    <Phone className="h-4 w-4 text-emerald-600" />
                    <span>{selectedLead.phone}</span>
                  </a>
                  {selectedLead.whatsappNumber && (
                    <div className="pt-1">
                      <a
                        href={`https://wa.me/${selectedLead.whatsappNumber.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-emerald-700 hover:underline inline-flex items-center gap-1 font-semibold"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>Chat on WhatsApp</span>
                      </a>
                    </div>
                  )}
                </div>

                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                  <span className="text-xs font-semibold text-slate-500 block">
                    Email Address
                  </span>
                  {selectedLead.email ? (
                    <a
                      href={`mailto:${selectedLead.email}`}
                      className="font-bold text-slate-900 text-sm inline-flex items-center gap-1.5 hover:underline truncate max-w-full"
                    >
                      <Mail className="h-4 w-4 text-blue-600 shrink-0" />
                      <span className="truncate">{selectedLead.email}</span>
                    </a>
                  ) : (
                    <span className="text-slate-400 italic text-xs">
                      Not provided
                    </span>
                  )}
                </div>
              </div>

              {/* Service & Appointment Details */}
              <div className="space-y-3 border-t border-slate-100 pt-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Consultation Request
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">Requested Practice Division:</span>
                    <span className="font-semibold text-slate-900 text-sm">
                      {selectedLead.serviceCategory}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Consultation Mode:</span>
                    <span className="font-semibold text-slate-900">
                      {selectedLead.consultationType || 'Chamber Visit'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Preferred Date &amp; Time:</span>
                    <span className="font-semibold text-slate-900 font-mono">
                      {selectedLead.preferredDate || 'Flexible'} {selectedLead.preferredTime}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Client Category:</span>
                    <span className="font-semibold text-slate-900">
                      {selectedLead.clientType || 'Individual'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Message / Legal Problem Description */}
              <div className="space-y-1.5 border-t border-slate-100 pt-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Client Notes / Problem Description:
                </span>
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
                  {selectedLead.description || 'No written problem description submitted.'}
                </div>
              </div>

              {/* Attribution & Metadata */}
              <div className="border-t border-slate-100 pt-3 grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] text-slate-500">
                <div>
                  <span className="block text-slate-400">Reference ID:</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {selectedLead.leadReference}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-400">Lead Source:</span>
                  <span className="font-semibold text-slate-800">
                    {selectedLead.leadSource || 'Landing Page'}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-400">Submission Timestamp:</span>
                  <span className="font-mono">
                    {new Date(selectedLead.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Status Update & Internal Notes */}
              <div className="space-y-3 border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Lead Status:
                  </span>
                  <select
                    value={selectedLead.status}
                    onChange={(e) =>
                      handleStatusChange(
                        selectedLead._id,
                        e.target.value as LeadStatus
                      )
                    }
                    className={`text-xs font-bold rounded-lg border px-3 py-1.5 ${
                      STATUS_BADGE[selectedLead.status]
                    }`}
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 block">
                    Internal Chamber Notes (Confidential to Admins):
                  </label>
                  <textarea
                    rows={3}
                    value={leadNotesDraft}
                    onChange={(e) => setLeadNotesDraft(e.target.value)}
                    placeholder="Record notes from client phone call, next follow-up dates, case assignment..."
                    className="w-full text-xs rounded-xl border border-slate-300 p-3 outline-none focus:border-navy-800"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={savingNotes}
                      onClick={handleSaveNotes}
                      className="px-3.5 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800 transition disabled:opacity-50"
                    >
                      {savingNotes ? 'Saving...' : 'Save Internal Notes'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(selectedLead);
                  setSelectedLead(null);
                }}
                className="text-xs text-red-600 hover:text-red-800 font-semibold inline-flex items-center gap-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Lead</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="px-4 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 border border-slate-200 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">
                  Delete Lead Record?
                </h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Are you sure you want to permanently delete lead for{' '}
                  <span className="font-semibold text-slate-700">
                    {deleteTarget.fullName}
                  </span>{' '}
                  ({deleteTarget.leadReference})? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={updatingId === deleteTarget._id}
                onClick={handleConfirmDelete}
                className="px-3.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50"
              >
                {updatingId === deleteTarget._id ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
