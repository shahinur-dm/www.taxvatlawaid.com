'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  Compass,
  Edit2,
  ExternalLink,
  GripVertical,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { api, extractErrorMessage } from '@/lib/api';
import { NavigationChildItem, NavigationMenuItem } from '@/types';

const INTERNAL_PAGE_PRESETS = [
  { label: 'Home (/)', url: '/' },
  { label: 'About Us (/about)', url: '/about' },
  { label: 'Our Services (/services)', url: '/services' },
  { label: 'Blog (/blog)', url: '/blog' },
  { label: 'Book Consultation (/booking)', url: '/booking' },
  { label: 'Contact Chamber (/contact)', url: '/contact' },
  { label: 'Our Process Anchor (/#process)', url: '/#process' },
  { label: 'FAQ Anchor (/#faq)', url: '/#faq' },
  { label: 'Our Lawyers Anchor (/#team)', url: '/#team' },
  { label: 'Gallery Anchor (/#gallery)', url: '/#gallery' },
];

export default function AdminNavigationPage() {
  const [items, setItems] = useState<NavigationMenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);

  // Drag state
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  // Add / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NavigationMenuItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    label: '',
    url: '/',
    linkType: 'internal' as 'internal' | 'external' | 'dropdown',
    openInNewTab: false,
    isActive: true,
    showInDesktop: true,
    showInMobile: true,
    isDropdown: false,
    useServicesDropdown: false,
    children: [] as NavigationChildItem[],
  });

  // Delete & Reset confirmations
  const [deleteTarget, setDeleteTarget] = useState<NavigationMenuItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const loadNavigation = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get<{ success: boolean; data: NavigationMenuItem[] }>(
        '/admin/navigation'
      );
      setItems(res.data?.data || []);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to load navigation menu.');
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNavigation();
  }, [loadNavigation]);

  const openAddModal = () => {
    setEditingItem(null);
    setForm({
      label: '',
      url: '/',
      linkType: 'internal',
      openInNewTab: false,
      isActive: true,
      showInDesktop: true,
      showInMobile: true,
      isDropdown: false,
      useServicesDropdown: false,
      children: [],
    });
    setModalOpen(true);
  };

  const openEditModal = (item: NavigationMenuItem) => {
    setEditingItem(item);
    setForm({
      label: item.label,
      url: item.url,
      linkType: item.linkType || 'internal',
      openInNewTab: Boolean(item.openInNewTab),
      isActive: item.isActive !== false,
      showInDesktop: item.showInDesktop !== false,
      showInMobile: item.showInMobile !== false,
      isDropdown: Boolean(item.isDropdown),
      useServicesDropdown: Boolean(item.useServicesDropdown),
      children: Array.isArray(item.children) ? item.children : [],
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.label.trim() || !form.url.trim()) {
      toast.error('Both menu label and destination URL are required.');
      return;
    }

    try {
      setSaving(true);
      const payload = {
        ...form,
        label: form.label.trim(),
        url: form.url.trim(),
        isDropdown:
          form.linkType === 'dropdown' ||
          form.useServicesDropdown ||
          form.children.length > 0,
        children: form.children
          .filter((c) => c.label.trim() && c.url.trim())
          .map((c, idx) => ({
            label: c.label.trim(),
            url: c.url.trim(),
            linkType: c.linkType || 'internal',
            openInNewTab: Boolean(c.openInNewTab),
            isActive: c.isActive !== false,
            sortOrder: idx,
          })),
      };

      if (editingItem) {
        await api.patch(`/admin/navigation/${editingItem.id}`, payload);
        toast.success('Navigation item updated successfully.');
      } else {
        await api.post('/admin/navigation', payload);
        toast.success('New navigation item added.');
      }
      setModalOpen(false);
      await loadNavigation();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save navigation item.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: NavigationMenuItem) => {
    const next = !item.isActive;
    try {
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, isActive: next } : i))
      );
      await api.patch(`/admin/navigation/${item.id}`, { isActive: next });
      toast.success(`"${item.label}" ${next ? 'enabled' : 'disabled'}.`);
    } catch {
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, isActive: !next } : i))
      );
      toast.error('Failed to update menu visibility.');
    }
  };

  const persistReorder = async (nextItems: NavigationMenuItem[]) => {
    const reindexed = nextItems.map((item, idx) => ({ ...item, sortOrder: idx }));
    setItems(reindexed);
    try {
      setReordering(true);
      await api.patch('/admin/navigation/reorder', {
        orderedIds: reindexed.map((i) => i.id),
      });
      toast.success('Navigation order updated live.');
    } catch {
      toast.error('Failed to save navigation order.');
      loadNavigation();
    } finally {
      setReordering(false);
    }
  };

  const handleDrop = (targetId: string) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }
    const fromIdx = items.findIndex((i) => i.id === draggedId);
    const toIdx = items.findIndex((i) => i.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;

    const updated = [...items];
    const [moved] = updated.splice(fromIdx, 1);
    updated.splice(toIdx, 0, moved);
    setDraggedId(null);
    setDragOverId(null);
    persistReorder(updated);
  };

  const handleMoveStep = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const updated = [...items];
    const [moved] = updated.splice(index, 1);
    updated.splice(target, 0, moved);
    persistReorder(updated);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.delete(`/admin/navigation/${deleteTarget.id}`);
      toast.success('Navigation item deleted.');
      setDeleteTarget(null);
      await loadNavigation();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete navigation item.'));
    } finally {
      setDeleting(false);
    }
  };

  const handleResetDefaults = async () => {
    try {
      setResetting(true);
      await api.post('/admin/navigation/reset');
      toast.success('Navigation restored to default menu links (with Blog).');
      setResetConfirmOpen(false);
      await loadNavigation();
    } catch {
      toast.error('Failed to reset navigation.');
    } finally {
      setResetting(false);
    }
  };

  const addChildLink = () => {
    setForm((prev) => ({
      ...prev,
      isDropdown: true,
      children: [
        ...prev.children,
        {
          label: '',
          url: '/services',
          linkType: 'internal',
          openInNewTab: false,
          isActive: true,
          sortOrder: prev.children.length,
        },
      ],
    }));
  };

  return (
    <AdminShell
      title="Navigation Management"
      subtitle="Add, edit, reorder, configure dropdown submenus, and control visibility for the main navbar"
    >
      <div className="space-y-6">
        {/* Top Action Bar */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-navy-900 text-champagne-400 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">
                Primary Navbar Links ({items.filter((i) => i.isActive).length} Active /{' '}
                {items.length} Total)
              </div>
              <div className="text-xs text-slate-500">
                Drag items or use arrows to reorder • Changes update the live navbar immediately
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default Menu</span>
            </button>

            <button
              type="button"
              onClick={loadNavigation}
              title="Refresh"
              className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Menu Item</span>
            </button>
          </div>
        </div>

        {/* Navigation List */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Menu Items &amp; Dropdown Submenus
            </h2>
            {reordering && (
              <span className="inline-flex items-center gap-1.5 text-xs text-navy-700 font-medium">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Saving order...
              </span>
            )}
          </div>

          {loading ? (
            <div className="p-12 flex flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="w-7 h-7 animate-spin text-navy-800" />
              <span className="text-sm font-medium">Loading navigation structure...</span>
            </div>
          ) : error ? (
            <div className="p-10 text-center space-y-3">
              <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
              <div className="text-sm font-semibold text-slate-800">{error}</div>
              <button
                type="button"
                onClick={loadNavigation}
                className="px-4 py-2 bg-navy-900 text-white rounded-lg text-xs font-bold"
              >
                Retry
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-700">
                No navigation items found.
              </p>
              <button
                type="button"
                onClick={openAddModal}
                className="px-4 py-2 bg-navy-900 text-white rounded-lg text-xs font-bold"
              >
                Add First Link
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={() => setDraggedId(item.id)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (draggedId && draggedId !== item.id) setDragOverId(item.id);
                  }}
                  onDrop={() => handleDrop(item.id)}
                  onDragEnd={() => {
                    setDraggedId(null);
                    setDragOverId(null);
                  }}
                  className={`p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition ${
                    draggedId === item.id
                      ? 'opacity-50 bg-slate-50'
                      : dragOverId === item.id
                      ? 'bg-champagne-100/40 border-t-2 border-champagne-500'
                      : 'hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <span
                      title="Drag to reorder"
                      className="cursor-grab active:cursor-grabbing p-1 text-slate-400 hover:text-slate-700"
                    >
                      <GripVertical className="w-4 h-4" />
                    </span>

                    <span className="w-7 h-7 rounded bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 flex items-center justify-center shrink-0 tabular-nums">
                      #{idx + 1}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {item.label}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            item.isActive
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {item.isActive ? 'Visible' : 'Hidden'}
                        </span>
                        {item.useServicesDropdown && (
                          <span className="px-2 py-0.5 rounded bg-navy-100 text-navy-800 text-[10px] font-bold uppercase">
                            20 Services Mega-Menu
                          </span>
                        )}
                        {!item.useServicesDropdown && item.children?.length > 0 && (
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold uppercase">
                            Dropdown ({item.children.length} Sublinks)
                          </span>
                        )}
                        {item.linkType === 'external' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                            <ExternalLink className="w-2.5 h-2.5" /> External
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 truncate">
                        URL: <code className="text-navy-800">{item.url}</code> • Desktop:{' '}
                        {item.showInDesktop ? 'Yes' : 'No'} • Mobile:{' '}
                        {item.showInMobile ? 'Yes' : 'No'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 self-end md:self-center">
                    <button
                      type="button"
                      onClick={() => handleMoveStep(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                      aria-label="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveStep(idx, 1)}
                      disabled={idx === items.length - 1}
                      className="p-1.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                      aria-label="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleActive(item)}
                      className={`px-2.5 py-1.5 rounded text-xs font-semibold border transition ${
                        item.isActive
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {item.isActive ? 'Enabled' : 'Disabled'}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="p-1.5 rounded border border-slate-200 text-slate-700 hover:bg-slate-100"
                      aria-label="Edit navigation item"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="p-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50"
                      aria-label="Delete navigation item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Navigation Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-navy-900 text-white flex items-center justify-between">
              <h3 className="text-sm font-bold">
                {editingItem ? `Edit Menu: ${editingItem.label}` : 'Add Navigation Item'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-slate-300 hover:text-white" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Menu Label *
                  </label>
                  <input
                    required
                    value={form.label}
                    onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))}
                    placeholder="e.g., Blog"
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Link Type
                  </label>
                  <select
                    value={form.linkType}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        linkType: e.target.value as 'internal' | 'external' | 'dropdown',
                        isDropdown: e.target.value === 'dropdown',
                      }))
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    <option value="internal">Internal Page / Anchor</option>
                    <option value="external">External URL</option>
                    <option value="dropdown">Dropdown Menu</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">
                    Destination URL *
                  </label>
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) setForm((p) => ({ ...p, url: e.target.value }));
                    }}
                    className="text-[11px] text-navy-800 font-semibold border border-slate-200 rounded px-2 py-0.5 bg-slate-50"
                  >
                    <option value="">Quick Internal Page Preset...</option>
                    {INTERNAL_PAGE_PRESETS.map((p) => (
                      <option key={p.url} value={p.url}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  required
                  value={form.url}
                  onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
                  placeholder="/blog or https://..."
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              {/* Visibility & Target Flags */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                {[
                  { key: 'isActive' as const, label: 'Enabled' },
                  { key: 'showInDesktop' as const, label: 'Show Desktop' },
                  { key: 'showInMobile' as const, label: 'Show Mobile' },
                  { key: 'openInNewTab' as const, label: 'Open New Tab' },
                ].map((opt) => (
                  <label
                    key={opt.key}
                    className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(form[opt.key])}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, [opt.key]: e.target.checked }))
                      }
                      className="rounded border-slate-300"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>

              {/* Dropdown / Submenu Configuration */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Dropdown &amp; Submenus
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Add custom submenu links or link to the 20 Practice Divisions menu
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={addChildLink}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-navy-900 text-white text-[11px] font-bold"
                  >
                    <Plus className="w-3 h-3" /> Add Submenu Link
                  </button>
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.useServicesDropdown}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        useServicesDropdown: e.target.checked,
                        isDropdown: e.target.checked || p.children.length > 0,
                      }))
                    }
                  />
                  <span>Use Dynamic 20 Practice Divisions Dropdown</span>
                </label>

                {!form.useServicesDropdown && form.children.length > 0 && (
                  <div className="space-y-2 pt-2">
                    {form.children.map((child, cIdx) => (
                      <div
                        key={cIdx}
                        className="flex flex-col sm:flex-row gap-2 bg-white p-2.5 rounded-lg border border-slate-200"
                      >
                        <input
                          value={child.label}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((p) => ({
                              ...p,
                              children: p.children.map((c, i) =>
                                i === cIdx ? { ...c, label: val } : c
                              ),
                            }));
                          }}
                          placeholder="Submenu label"
                          className="flex-1 px-2.5 py-1.5 border border-slate-200 rounded text-xs"
                        />
                        <input
                          value={child.url}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((p) => ({
                              ...p,
                              children: p.children.map((c, i) =>
                                i === cIdx ? { ...c, url: val } : c
                              ),
                            }));
                          }}
                          placeholder="/url"
                          className="flex-1 px-2.5 py-1.5 border border-slate-200 rounded text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              children: p.children.filter((_, i) => i !== cIdx),
                            }))
                          }
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded self-end sm:self-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>{editingItem ? 'Save Changes' : 'Create Menu Item'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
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
              Delete "{deleteTarget.label}"?
            </h3>
            <p className="text-xs text-slate-600">
              This removes the navigation item from both desktop and mobile menus.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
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

      {/* Reset Confirmation */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setResetConfirmOpen(false)}
        >
          <div
            className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-bold text-slate-900">
              Reset Navigation to Default Links?
            </h3>
            <p className="text-xs text-slate-600">
              Restores: Home, About Us, Practice Areas, Our Services, Our Process, Blog, FAQ, Contact.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetDefaults}
                disabled={resetting}
                className="px-4 py-2 rounded-lg bg-navy-900 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                {resetting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Reset Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
