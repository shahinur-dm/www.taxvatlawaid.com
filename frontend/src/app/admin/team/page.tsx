'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  Check,
  ChevronDown,
  Edit2,
  ExternalLink,
  Eye,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { api } from '@/lib/api';
import { TeamMemberItem } from '@/types';

export default function AdminTeamPage() {
  const [members, setMembers] = useState<TeamMemberItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMemberItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form fields
  const [formData, setFormData] = useState({
    fullName: '',
    slug: '',
    designation: '',
    profilePhoto: '',
    professionalQualifications: '',
    academicQualifications: '',
    shortDescription: '',
    biography: '',
    practiceAreas: '',
    experience: '',
    memberships: '',
    achievements: '',
    email: '',
    phone: '',
    consultationCtaText: 'Request Consultation',
    consultationCtaLink: '/booking',
    displayOrder: 0,
    isFeatured: true,
    isPublished: true,
  });

  const [photoPreview, setPhotoPreview] = useState<string>('');

  const fetchTeam = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      const res = await api.get<{ success: boolean; data: TeamMemberItem[] }>(
        `/admin/team?${params.toString()}`
      );
      if (res.data?.data) {
        setMembers(res.data.data);
      }
    } catch {
      toast.error('Failed to load team members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTeam();
  };

  const openAddModal = () => {
    setEditingMember(null);
    setFormData({
      fullName: '',
      slug: '',
      designation: '',
      profilePhoto: '/images/lawyer-1.png',
      professionalQualifications: 'Advocate, Supreme Court of Bangladesh',
      academicQualifications: 'LL.B. (Hons), LL.M.',
      shortDescription: '',
      biography: '',
      practiceAreas: 'High Court Litigation, Tax & VAT Advisory, Corporate Compliance',
      experience: '10+ Years of High Court & Chamber Practice',
      memberships: 'Supreme Court Bar Association (SCBA), Dhaka Bar Association',
      achievements: 'Counsel in reported cases, Corporate legal advisor',
      email: '',
      phone: '+880 1614-446444',
      consultationCtaText: 'Book Consultation',
      consultationCtaLink: '/booking',
      displayOrder: members.length + 1,
      isFeatured: true,
      isPublished: true,
    });
    setPhotoPreview('/images/lawyer-1.png');
    setIsModalOpen(true);
  };

  const openEditModal = (item: TeamMemberItem) => {
    setEditingMember(item);
    setFormData({
      fullName: item.fullName,
      slug: item.slug,
      designation: item.designation,
      profilePhoto: item.profilePhoto,
      professionalQualifications: item.professionalQualifications || '',
      academicQualifications: item.academicQualifications || '',
      shortDescription: item.shortDescription || '',
      biography: item.biography || '',
      practiceAreas: Array.isArray(item.practiceAreas)
        ? item.practiceAreas.join(', ')
        : (item.practiceAreas as unknown as string) || '',
      experience: item.experience || '',
      memberships: Array.isArray(item.memberships)
        ? item.memberships.join(', ')
        : (item.memberships as unknown as string) || '',
      achievements: Array.isArray(item.achievements)
        ? item.achievements.join(', ')
        : (item.achievements as unknown as string) || '',
      email: item.email || '',
      phone: item.phone || '',
      consultationCtaText: item.consultationCtaText || 'Request Consultation',
      consultationCtaLink: item.consultationCtaLink || '/booking',
      displayOrder: item.displayOrder ?? 0,
      isFeatured: item.isFeatured !== false,
      isPublished: item.isPublished !== false,
    });
    setPhotoPreview(item.profilePhoto);
    setIsModalOpen(true);
  };

  const handleNameChange = (val: string) => {
    setFormData((prev) => {
      // Auto-generate slug if it was empty or matched previous name slug
      const autoSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      return {
        ...prev,
        fullName: val,
        slug: !editingMember && (!prev.slug || prev.slug === autoSlug.slice(0, -1)) ? autoSlug : prev.slug,
      };
    });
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
      setFormData((prev) => ({ ...prev, profilePhoto: b64 }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.designation.trim()) {
      toast.error('Full Name and Designation are required.');
      return;
    }

    try {
      setSaving(true);
      if (editingMember) {
        await api.patch(`/admin/team/${editingMember._id}`, formData);
        toast.success('Team member profile updated successfully.');
      } else {
        await api.post('/admin/team', formData);
        toast.success('Team member added successfully.');
      }
      setIsModalOpen(false);
      fetchTeam();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save team member.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/admin/team/${id}`);
      toast.success('Team member removed successfully.');
      setDeleteConfirmId(null);
      fetchTeam();
    } catch {
      toast.error('Failed to remove team member.');
    }
  };

  const handleTogglePublished = async (item: TeamMemberItem) => {
    try {
      await api.patch(`/admin/team/${item._id}`, { isPublished: !item.isPublished });
      toast.success(`Profile ${!item.isPublished ? 'published' : 'moved to drafts'}`);
      setMembers((prev) =>
        prev.map((m) => (m._id === item._id ? { ...m, isPublished: !m.isPublished } : m))
      );
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <AdminShell
      title="Team Members & Lawyers Management"
      subtitle="Manage chamber partners, senior advocates, associates, and individual portfolio profiles"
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
                placeholder="Search by name, designation, qualification..."
                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-600/20 focus:border-navy-600"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition"
            >
              Filter
            </button>
          </form>

          <div className="flex items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-slate-200 text-slate-700 rounded-lg text-sm px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-navy-600/20"
            >
              <option value="all">All Profiles</option>
              <option value="published">Published Only</option>
              <option value="draft">Drafts Only</option>
            </select>

            <button
              onClick={fetchTeam}
              title="Refresh"
              className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg transition"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={openAddModal}
              className="flex items-center gap-2 px-4 py-2 bg-[#0B1528] hover:bg-navy-900 text-white text-sm font-medium rounded-lg shadow-sm transition"
            >
              <Plus className="w-4 h-4 text-gold-400" />
              Add Lawyer Profile
            </button>
          </div>
        </div>

        {/* Roster Cards / Table */}
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 bg-white rounded-xl border border-slate-200">
            <Loader2 className="w-8 h-8 animate-spin text-navy-800" />
            <p className="mt-3 text-sm text-slate-500">Loading lawyers roster...</p>
          </div>
        ) : members.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
            <Users className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <h3 className="text-base font-semibold text-slate-800">No team members found</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              Get started by adding your first lawyer or chamber associate to display on the website.
            </p>
            <button
              onClick={openAddModal}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-navy-800 text-white text-sm rounded-lg"
            >
              <Plus className="w-4 h-4" /> Add Lawyer Profile
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {members.map((member) => (
              <div
                key={member._id}
                className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col transition hover:shadow-md"
              >
                {/* Header with Circular Portrait matching Screenshot 1 design */}
                <div className="p-6 bg-[#0B1528] text-white flex flex-col items-center text-center relative">
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    {member.isFeatured && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider uppercase bg-[#C29B38]/30 text-[#E7C875] border border-[#C29B38]/50">
                        Featured
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider uppercase ${
                        member.isPublished
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {member.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>

                  {/* Circular Gold-Framed Portrait Preview */}
                  <div className="relative mb-3">
                    <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-[#9B772A] via-[#E4C777] to-[#7A5B18] shadow-lg">
                      <div className="w-full h-full rounded-full overflow-hidden bg-slate-900 border-2 border-[#0B1528]">
                        <img
                          src={member.profilePhoto || '/images/counsel-desk.jpg'}
                          alt={member.fullName}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/images/counsel-desk.jpg';
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <span className="text-[11px] font-bold tracking-widest uppercase text-[#C29B38] mb-1">
                    {member.designation}
                  </span>
                  <h3 className="text-lg font-serif font-bold text-white leading-tight">
                    {member.fullName}
                  </h3>
                  {member.professionalQualifications && (
                    <p className="text-xs text-slate-300 mt-1 font-medium line-clamp-1">
                      {member.professionalQualifications}
                    </p>
                  )}
                </div>

                {/* Profile Details */}
                <div className="p-5 flex-1 flex flex-col justify-between text-xs space-y-3 bg-white">
                  <div className="space-y-2">
                    {member.academicQualifications && (
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Academic
                        </span>
                        <p className="text-slate-700 font-medium line-clamp-1">
                          {member.academicQualifications}
                        </p>
                      </div>
                    )}

                    {member.practiceAreas && member.practiceAreas.length > 0 && (
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                          Practice Areas
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {member.practiceAreas.slice(0, 3).map((area, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px]"
                            >
                              {area}
                            </span>
                          ))}
                          {member.practiceAreas.length > 3 && (
                            <span className="px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px]">
                              +{member.practiceAreas.length - 3}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100">
                      <span>Order: #{member.displayOrder}</span>
                      <Link
                        href={`/lawyers/${member.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-[#9B772A] hover:underline font-medium"
                      >
                        <span>View Portfolio</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleTogglePublished(member)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                        member.isPublished
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {member.isPublished ? 'Unpublish' : 'Publish'}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(member)}
                        className="p-1.5 text-slate-600 hover:text-navy-800 hover:bg-slate-100 rounded-lg transition"
                        title="Edit profile"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      {deleteConfirmId === member._id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDelete(member._id)}
                            className="px-2 py-1 bg-red-600 text-white rounded text-[11px] font-medium hover:bg-red-700"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="px-1.5 py-1 text-slate-500 hover:bg-slate-100 rounded text-[11px]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirmId(member._id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Delete profile"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal: Add/Edit Lawyer */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
              {/* Modal Header */}
              <div className="px-6 py-4 bg-[#0B1528] text-white flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#C29B38]" />
                    {editingMember ? 'Edit Lawyer Profile' : 'Add New Lawyer / Team Member'}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Configure portrait, designations, credentials, and dedicated portfolio page content
                  </p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-5 text-sm">
                {/* Photo Upload & Preview section */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center gap-5">
                  <div className="relative flex-shrink-0">
                    <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-[#9B772A] via-[#E4C777] to-[#7A5B18] shadow-md">
                      <div className="w-full h-full rounded-full overflow-hidden bg-slate-900 border-2 border-[#0B1528]">
                        <img
                          src={photoPreview || '/images/counsel-desk.jpg'}
                          alt="Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/images/counsel-desk.jpg';
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 space-y-2 text-center sm:text-left">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Lawyer Portrait Photo
                    </label>
                    <p className="text-xs text-slate-500">
                      Upload a clean, high-resolution portrait. Square or 1:1 ratio with professional attire recommended.
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1 justify-center sm:justify-start">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B1528] hover:bg-navy-900 text-white rounded-lg text-xs font-medium cursor-pointer shadow-sm transition">
                        <Upload className="w-3.5 h-3.5 text-gold-400" />
                        <span>Upload Photo</span>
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
                        value={formData.profilePhoto}
                        onChange={(e) => {
                          setFormData((p) => ({ ...p, profilePhoto: e.target.value }));
                          setPhotoPreview(e.target.value);
                        }}
                        className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs flex-1 min-w-[200px]"
                      />
                    </div>
                  </div>
                </div>

                {/* Primary Identifiers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="e.g. Barrister Md. Bodruddoza"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-navy-600/20 focus:border-navy-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Portfolio URL Slug *
                    </label>
                    <div className="flex items-center">
                      <span className="px-2.5 py-2 bg-slate-100 border border-r-0 border-slate-200 rounded-l-lg text-xs text-slate-500 select-none">
                        /lawyers/
                      </span>
                      <input
                        type="text"
                        required
                        value={formData.slug}
                        onChange={(e) =>
                          setFormData((p) => ({
                            ...p,
                            slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''),
                          }))
                        }
                        placeholder="barrister-md-bodruddoza"
                        className="w-full px-3 py-2 border border-slate-200 rounded-r-lg text-sm font-mono focus:ring-2 focus:ring-navy-600/20 focus:border-navy-600"
                      />
                    </div>
                  </div>
                </div>

                {/* Designation & Qualifications */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Chamber Designation *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.designation}
                      onChange={(e) => setFormData((p) => ({ ...p, designation: e.target.value }))}
                      placeholder="e.g. Managing Partner / Partner / Sr. Associate"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-navy-600/20 focus:border-navy-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Professional Qualification
                    </label>
                    <input
                      type="text"
                      value={formData.professionalQualifications}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, professionalQualifications: e.target.value }))
                      }
                      placeholder="e.g. Senior Advocate, Supreme Court of Bangladesh"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-navy-600/20 focus:border-navy-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Academic Degrees
                    </label>
                    <input
                      type="text"
                      value={formData.academicQualifications}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, academicQualifications: e.target.value }))
                      }
                      placeholder="e.g. Barrister-at-Law, LL.B. (Hons) UK, LL.M."
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-navy-600/20 focus:border-navy-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Years / Era of Experience
                    </label>
                    <input
                      type="text"
                      value={formData.experience}
                      onChange={(e) => setFormData((p) => ({ ...p, experience: e.target.value }))}
                      placeholder="e.g. 25+ Years of Supreme Court & Appellate Practice"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-navy-600/20 focus:border-navy-600"
                    />
                  </div>
                </div>

                {/* Short Description */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Short Description (Homepage Card Summary)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.shortDescription}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, shortDescription: e.target.value }))
                    }
                    placeholder="Brief 2-3 line summary of practice strengths and client value proposition"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-navy-600/20 focus:border-navy-600"
                  />
                </div>

                {/* Detailed Biography */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Full Biography (Portfolio Page Body)
                  </label>
                  <textarea
                    rows={4}
                    value={formData.biography}
                    onChange={(e) => setFormData((p) => ({ ...p, biography: e.target.value }))}
                    placeholder="Comprehensive overview of legal background, courtroom record, landmark representations, and advisory domains..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-navy-600/20 focus:border-navy-600"
                  />
                </div>

                {/* Practice Areas & Memberships */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Practice Areas (comma-separated)
                    </label>
                    <textarea
                      rows={2}
                      value={formData.practiceAreas}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, practiceAreas: e.target.value }))
                      }
                      placeholder="Income Tax, High Court Writs, Commercial Arbitration, RJSC"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-navy-600/20 focus:border-navy-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Professional Memberships (comma-separated)
                    </label>
                    <textarea
                      rows={2}
                      value={formData.memberships}
                      onChange={(e) => setFormData((p) => ({ ...p, memberships: e.target.value }))}
                      placeholder="Supreme Court Bar Association, Lincoln's Inn, Dhaka Bar"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-navy-600/20 focus:border-navy-600"
                    />
                  </div>
                </div>

                {/* Achievements */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Key Achievements & Landmark Cases (comma-separated)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.achievements}
                    onChange={(e) => setFormData((p) => ({ ...p, achievements: e.target.value }))}
                    placeholder="Lead counsel in landmark DLR judgment, Senior Arbitrator in cross-border trade dispute"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-navy-600/20 focus:border-navy-600"
                  />
                </div>

                {/* Contact & CTA */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Direct Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                      placeholder="lawyer@taxvatlawaid.com"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Direct Phone / WhatsApp
                    </label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="+880 1614-446444"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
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
                      id="isFeatured"
                      checked={formData.isFeatured}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, isFeatured: e.target.checked }))
                      }
                      className="w-4 h-4 text-navy-800 rounded border-slate-300"
                    />
                    <label htmlFor="isFeatured" className="text-xs font-bold text-slate-700 cursor-pointer">
                      Featured Profile
                    </label>
                  </div>

                  <div className="flex items-center gap-2 pt-6">
                    <input
                      type="checkbox"
                      id="isPublished"
                      checked={formData.isPublished}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, isPublished: e.target.checked }))
                      }
                      className="w-4 h-4 text-emerald-600 rounded border-slate-300"
                    />
                    <label htmlFor="isPublished" className="text-xs font-bold text-slate-700 cursor-pointer">
                      Published on Site
                    </label>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg transition"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-2 bg-[#0B1528] hover:bg-navy-900 text-white text-sm font-medium rounded-lg shadow transition disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-gold-400" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 text-gold-400" />
                        {editingMember ? 'Update Profile' : 'Save Lawyer Profile'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
