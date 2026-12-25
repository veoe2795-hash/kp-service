'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AVAILABLE_ICON_NAMES, IconResolver } from '@/components/IconResolver';
import { getDefaultIconForCategory, safeImageSrc } from '@/lib/helpers';
import type {
  EnquiryItem,
  EnquiryStatus,
  GalleryItem,
  OfferItem,
  ReviewItem,
  ServiceCategory,
  ServiceItem,
} from '@/lib/types';
import {
  type AdminDataPayload,
  ImageUploadField,
  InputField,
  SectionCard,
  TextareaField,
  type ToastState,
  ToggleField,
} from './AdminShared';

interface CatalogProps {
  data: AdminDataPayload;
  token: string;
  onRefresh: () => Promise<void>;
  onNotify: (t: ToastState) => void;
}

export function CategoriesPanel({ data, token, onRefresh, onNotify }: CatalogProps) {
  const [editing, setEditing] = useState<Partial<ServiceCategory> | null>(null);
  const [saving, setSaving] = useState(false);

  async function saveCategory() {
    if (!editing?.name?.trim()) {
      onNotify({ type: 'error', message: 'Category name is required.' });
      return;
    }
    setSaving(true);
    try {
      const method = editing.id ? 'PUT' : 'POST';
      const res = await fetch('/api/admin/categories', {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          id: editing.id,
          name: editing.name.trim(),
          shortName: (editing.shortName || editing.name).trim(),
          description: editing.description || '',
          icon: editing.icon || 'Wrench',
          image: editing.image || '',
          accentColor: editing.accentColor || '#E6007A',
          order: Number(editing.order) || data.categories.length + 1,
          enabled: editing.enabled ?? true,
          showInStrip: editing.showInStrip ?? true,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotify({ type: 'error', message: json.error || 'Could not save category.' });
        return;
      }
      setEditing(null);
      await onRefresh();
      onNotify({ type: 'success', message: 'Category saved and published.' });
    } finally {
      setSaving(false);
    }
  }

  async function deleteCategory(cat: ServiceCategory) {
    if (!window.confirm(`Delete category "${cat.name}"? Services in it will remain saved.`)) return;
    const res = await fetch(`/api/admin/categories?id=${encodeURIComponent(cat.id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      onNotify({ type: 'error', message: 'Could not delete category.' });
      return;
    }
    await onRefresh();
    onNotify({ type: 'success', message: 'Category deleted.' });
  }

  async function reorderCategory(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.categories.length) return;
    const current = data.categories[idx];
    const swap = data.categories[target];
    try {
      await Promise.all([
        fetch('/api/admin/categories', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ ...current, order: swap.order === current.order ? target + 1 : swap.order }),
        }),
        fetch('/api/admin/categories', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ ...swap, order: swap.order === current.order ? idx + 1 : current.order }),
        }),
      ]);
      await onRefresh();
      onNotify({ type: 'success', message: 'Category order updated.' });
    } catch {
      onNotify({ type: 'error', message: 'Could not reorder category.' });
    }
  }

  return (
    <SectionCard
      title="Service Categories"
      description="Add, edit, reorder, upload images, or hide categories shown on the Home Page, header dropdown, and All Services filters."
      action={
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: '',
              shortName: '',
              description: '',
              icon: 'Monitor',
              accentColor: '#087BFF',
              order: data.categories.length + 1,
              enabled: true,
              showInStrip: true,
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#061B50] hover:bg-[#087BFF] text-white text-xs font-bold transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      }
    >
      {editing && (
        <div className="rounded-xl border-2 border-[#087BFF]/35 bg-slate-50/70 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#061B50]">
              {editing.id ? 'Edit Category' : 'New Category'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="text-slate-500 hover:text-slate-800">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <InputField
              label="Category Name *"
              value={editing.name || ''}
              onChange={(v) => setEditing({ ...editing, name: v })}
            />
            <InputField
              label="Short Strip Label"
              value={editing.shortName || ''}
              onChange={(v) => setEditing({ ...editing, shortName: v })}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">Icon</label>
              <select
                value={editing.icon || 'Wrench'}
                onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
              >
                {AVAILABLE_ICON_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <InputField
              label="Display Order"
              type="number"
              value={editing.order ?? 1}
              onChange={(v) => setEditing({ ...editing, order: Number(v) })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="Accent Color (Hex)"
              type="color"
              value={editing.accentColor || '#087BFF'}
              onChange={(v) => setEditing({ ...editing, accentColor: v })}
            />
            <TextareaField
              label="Description"
              rows={2}
              value={editing.description || ''}
              onChange={(v) => setEditing({ ...editing, description: v })}
            />
          </div>
          <ImageUploadField
            label="Category Card Image (shown on Home Page category cards)"
            value={editing.image || ''}
            onChange={(url) => setEditing({ ...editing, image: url })}
            token={token}
            onNotify={onNotify}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ToggleField
              label="Enabled"
              checked={editing.enabled ?? true}
              onChange={(checked) => setEditing({ ...editing, enabled: checked })}
            />
            <ToggleField
              label="Show in Home Category Grid"
              checked={editing.showInStrip ?? true}
              onChange={(checked) => setEditing({ ...editing, showInStrip: checked })}
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={saveCategory}
              className="px-5 py-2.5 rounded-xl bg-[#061B50] hover:bg-[#087BFF] text-white text-xs font-bold transition-colors"
            >
              {saving ? 'Saving...' : 'Save Category'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
              <th className="py-2.5 pr-3">Order</th>
              <th className="py-2.5 pr-3">Category</th>
              <th className="py-2.5 pr-3">Status</th>
              <th className="py-2.5 pr-3">Services</th>
              <th className="py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.categories.map((cat, idx) => {
              const count = data.services.filter((s) => s.categoryId === cat.id).length;
              const thumb = safeImageSrc(cat.image);
              return (
                <tr key={cat.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-3 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <span className="tabular-nums font-medium text-slate-600 w-5">{cat.order}</span>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => reorderCategory(idx, -1)}
                        className="p-1 rounded border border-slate-200 bg-white disabled:opacity-35 hover:border-[#087BFF]"
                        title="Move up"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === data.categories.length - 1}
                        onClick={() => reorderCategory(idx, 1)}
                        className="p-1 rounded border border-slate-200 bg-white disabled:opacity-35 hover:border-[#087BFF]"
                        title="Move down"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-2.5">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={cat.name}
                          className="w-11 h-8 rounded-lg object-cover border border-slate-200 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span
                          className="w-11 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: cat.accentColor || '#087BFF' }}
                        >
                          <IconResolver name={cat.icon} className="w-4 h-4" />
                        </span>
                      )}
                      <div>
                        <p className="font-bold text-slate-900">{cat.name}</p>
                        <p className="text-xs text-slate-500">{cat.shortName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-3 text-xs font-semibold">
                    {cat.enabled ? (
                      <span className="text-emerald-700">Active</span>
                    ) : (
                      <span className="text-slate-400">Hidden</span>
                    )}
                  </td>
                  <td className="py-3 pr-3 tabular-nums text-slate-700">{count}</td>
                  <td className="py-3 text-right whitespace-nowrap space-x-1">
                    <button
                      type="button"
                      onClick={() => setEditing(cat)}
                      className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#087BFF]"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCategory(cat)}
                      className="p-2 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

export function ServicesPanel({ data, token, onRefresh, onNotify }: CatalogProps) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [editing, setEditing] = useState<(Partial<ServiceItem> & { benefitsText?: string; galleryText?: string }) | null>(null);
  const [saving, setSaving] = useState(false);

  const catMap = useMemo(() => {
    const map = new Map<string, string>();
    data.categories.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [data.categories]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.services.filter((s) => {
      if (catFilter !== 'all' && s.categoryId !== catFilter) return false;
      if (!q) return true;
      return s.name.toLowerCase().includes(q) || s.shortDescription.toLowerCase().includes(q);
    });
  }, [data.services, search, catFilter]);

  function openNew() {
    const firstCat = data.categories[0];
    setEditing({
      name: '',
      categoryId: firstCat?.id || '',
      shortDescription: '',
      fullDescription: '',
      benefitsText: '',
      availableInfo: 'Contact KP Services by phone, WhatsApp, or enquiry form for details.',
      image: '',
      gallery: [],
      galleryText: '',
      icon: getDefaultIconForCategory(firstCat?.id || firstCat?.name),
      featured: false,
      active: true,
      published: true,
      order: data.services.length + 1,
      buttonText: 'Enquiry Now',
      enquiryLink: '',
    });
  }

  function openEdit(svc: ServiceItem) {
    setEditing({
      ...svc,
      benefitsText: (svc.benefits || []).join('\n'),
      galleryText: (svc.gallery || []).join('\n'),
    });
  }

  async function saveService() {
    if (!editing?.name?.trim() || !editing.categoryId || !editing.shortDescription?.trim()) {
      onNotify({ type: 'error', message: 'Please enter service name, category, and short description.' });
      return;
    }
    setSaving(true);
    try {
      const benefits = (editing.benefitsText || '')
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean);
      const gallery = (editing.galleryText || '')
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean);

      const method = editing.id ? 'PUT' : 'POST';
      const res = await fetch('/api/admin/services', {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          id: editing.id,
          slug: editing.slug,
          name: editing.name.trim(),
          categoryId: editing.categoryId,
          shortDescription: editing.shortDescription.trim(),
          fullDescription: editing.fullDescription || editing.shortDescription.trim(),
          benefits,
          availableInfo: editing.availableInfo || '',
          image: editing.image || '',
          gallery,
          icon: editing.icon || 'Wrench',
          featured: Boolean(editing.featured),
          active: editing.active ?? true,
          published: editing.published ?? true,
          order: Number(editing.order) || data.services.length + 1,
          buttonText: editing.buttonText || 'Enquiry Now',
          enquiryLink: editing.enquiryLink || '',
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotify({ type: 'error', message: json.error || 'Could not save service.' });
        return;
      }
      setEditing(null);
      await onRefresh();
      onNotify({ type: 'success', message: 'Service saved and published live!' });
    } finally {
      setSaving(false);
    }
  }

  async function duplicateService(svc: ServiceItem) {
    const res = await fetch('/api/admin/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name: `${svc.name} (Copy)`,
        categoryId: svc.categoryId,
        shortDescription: svc.shortDescription,
        fullDescription: svc.fullDescription,
        benefits: svc.benefits,
        availableInfo: svc.availableInfo,
        image: svc.image || '',
        gallery: svc.gallery || [],
        icon: svc.icon,
        featured: false,
        active: false,
        published: false,
        order: data.services.length + 1,
        buttonText: svc.buttonText,
      }),
    });
    if (!res.ok) {
      onNotify({ type: 'error', message: 'Could not duplicate service.' });
      return;
    }
    await onRefresh();
    onNotify({ type: 'success', message: 'Service duplicated as draft.' });
  }

  async function togglePublish(svc: ServiceItem) {
    const res = await fetch('/api/admin/services', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        ...svc,
        active: !svc.active,
        published: !svc.active,
      }),
    });
    if (!res.ok) {
      onNotify({ type: 'error', message: 'Could not update status.' });
      return;
    }
    await onRefresh();
    onNotify({ type: 'success', message: !svc.active ? 'Service published.' : 'Service unpublished.' });
  }

  async function deleteService(svc: ServiceItem) {
    if (!window.confirm(`Permanently delete "${svc.name}"?`)) return;
    const res = await fetch(`/api/admin/services?id=${encodeURIComponent(svc.id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      onNotify({ type: 'error', message: 'Could not delete service.' });
      return;
    }
    await onRefresh();
    onNotify({ type: 'success', message: 'Service deleted.' });
  }

  return (
    <SectionCard
      title="Manage All Services"
      description="Create, edit, duplicate, publish, or remove services. Published services appear automatically on the public All Services page."
      action={
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#061B50] hover:bg-[#087BFF] text-white text-xs font-bold transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Service</span>
        </button>
      }
    >
      {editing && (
        <div className="rounded-xl border-2 border-[#087BFF]/35 bg-slate-50/70 p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#061B50]">
              {editing.id ? `Edit Service: ${editing.name}` : 'Create New Service'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="text-slate-500 hover:text-slate-800">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <InputField
              label="Service Name *"
              value={editing.name || ''}
              onChange={(v) => setEditing({ ...editing, name: v })}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">Category *</label>
              <select
                value={editing.categoryId || ''}
                onChange={(e) => {
                  const nextCatId = e.target.value;
                  const catObj = data.categories.find((c) => c.id === nextCatId);
                  setEditing({
                    ...editing,
                    categoryId: nextCatId,
                    icon: editing.id ? editing.icon : getDefaultIconForCategory(catObj?.id || catObj?.name),
                  });
                }}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
              >
                {data.categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <InputField
              label="Display Order"
              type="number"
              value={editing.order ?? 1}
              onChange={(v) => setEditing({ ...editing, order: Number(v) })}
            />
          </div>

          <TextareaField
            label="Short Description *"
            rows={2}
            value={editing.shortDescription || ''}
            onChange={(v) => setEditing({ ...editing, shortDescription: v })}
          />

          <TextareaField
            label="Detailed Description"
            rows={3}
            value={editing.fullDescription || ''}
            onChange={(v) => setEditing({ ...editing, fullDescription: v })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextareaField
              label="Benefits (one per line)"
              rows={3}
              value={editing.benefitsText || ''}
              onChange={(v) => setEditing({ ...editing, benefitsText: v })}
              placeholder="Fast diagnosis&#10;Direct local support"
            />
            <TextareaField
              label="Available Service Info"
              rows={3}
              value={editing.availableInfo || ''}
              onChange={(v) => setEditing({ ...editing, availableInfo: v })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">Service Icon (auto-matched by category)</label>
              <div className="flex items-center gap-2">
                <span className="w-10 h-10 rounded-xl bg-[#087BFF] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <IconResolver name={editing.icon || 'Wrench'} className="w-5 h-5" />
                </span>
                <select
                  value={editing.icon || 'Wrench'}
                  onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
                  className="flex-1 min-w-0 px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                >
                  {AVAILABLE_ICON_NAMES.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <InputField
              label="Button Text"
              value={editing.buttonText || 'Enquiry Now'}
              onChange={(v) => setEditing({ ...editing, buttonText: v })}
            />
            <InputField
              label="Custom Enquiry Link (optional)"
              value={editing.enquiryLink || ''}
              onChange={(v) => setEditing({ ...editing, enquiryLink: v })}
              placeholder="/contact?service=..."
            />
          </div>

          <ImageUploadField
            label="Main Service Image"
            value={editing.image || ''}
            onChange={(url) => setEditing({ ...editing, image: url })}
            token={token}
            onNotify={onNotify}
          />

          <TextareaField
            label="Additional Gallery Image URLs (one per line)"
            rows={2}
            value={editing.galleryText || ''}
            onChange={(v) => setEditing({ ...editing, galleryText: v })}
            help="Upload images in the Service Images tab, then paste their URLs here."
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <ToggleField
              label="Featured on Home"
              checked={Boolean(editing.featured)}
              onChange={(v) => setEditing({ ...editing, featured: v })}
            />
            <ToggleField
              label="Active"
              checked={editing.active ?? true}
              onChange={(v) => setEditing({ ...editing, active: v })}
            />
            <ToggleField
              label="Published"
              checked={editing.published ?? true}
              onChange={(v) => setEditing({ ...editing, published: v })}
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={saveService}
              className="px-5 py-2.5 rounded-xl bg-[#E6007A] text-white text-xs font-bold hover:opacity-90"
            >
              {saving ? 'Saving...' : 'Save & Publish Service'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#E6007A]"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
        >
          <option value="all">All Categories</option>
          {data.categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
              <th className="py-2.5 pr-3">Service</th>
              <th className="py-2.5 pr-3">Category</th>
              <th className="py-2.5 pr-3">Status</th>
              <th className="py-2.5 pr-3">Featured</th>
              <th className="py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((svc) => (
              <tr key={svc.id} className="hover:bg-slate-50/70">
                <td className="py-3 pr-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-8 rounded-lg overflow-hidden bg-slate-100 shrink-0 flex items-center justify-center">
                      {safeImageSrc(svc.image) ? (
                        <img src={safeImageSrc(svc.image)} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <IconResolver name={svc.icon} className="w-4 h-4 text-slate-500" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 truncate max-w-[200px]">{svc.name}</p>
                      <p className="text-[11px] text-slate-500 font-mono">/{svc.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 pr-3 text-xs text-slate-600">{catMap.get(svc.categoryId) || '—'}</td>
                <td className="py-3 pr-3">
                  <button
                    type="button"
                    onClick={() => togglePublish(svc)}
                    className={`text-xs font-bold hover:underline ${
                      svc.active && svc.published ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {svc.active && svc.published ? 'Published' : 'Draft / Off'}
                  </button>
                </td>
                <td className="py-3 pr-3 text-xs font-medium text-slate-600">{svc.featured ? 'Yes' : 'No'}</td>
                <td className="py-3 text-right whitespace-nowrap space-x-1">
                  <a
                    href={`/services/${svc.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    title="View Public Page"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => openEdit(svc)}
                    className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#1D4ED8]"
                    title="Edit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateService(svc)}
                    className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    title="Duplicate"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteService(svc)}
                    className="p-2 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

export function MediaLibraryPanel({ token, onNotify }: { token: string; onNotify: (t: ToastState) => void }) {
  const [files, setFiles] = useState<{ filename: string; url: string; size: number; uploadedAt: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  async function loadFiles() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/upload', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = (await res.json()) as { files?: typeof files };
      setFiles(json.files || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch('/api/admin/upload', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((json: { files?: typeof files }) => {
        if (active) setFiles(json.files || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function handleUpload(file: File | undefined) {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify({ type: 'error', message: json.error || 'Upload failed.' });
      return;
    }
    await loadFiles();
    onNotify({ type: 'success', message: 'Image uploaded to media library.' });
  }

  async function handleDelete(filename: string) {
    if (!window.confirm(`Delete uploaded image "${filename}"?`)) return;
    const res = await fetch(`/api/admin/upload?filename=${encodeURIComponent(filename)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await loadFiles();
      onNotify({ type: 'success', message: 'Image deleted.' });
    }
  }

  return (
    <SectionCard
      title="Service Images & Media Library"
      description="Upload persistent images (JPEG, PNG, WebP, GIF up to 5 MB) and copy URLs for services, banners, gallery, or offers."
      action={
        <>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              void handleUpload(e.target.files?.[0]);
              if (inputRef.current) inputRef.current.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E6007A] text-white text-xs font-bold"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Image</span>
          </button>
        </>
      }
    >
      {loading ? (
        <p className="text-sm text-slate-500">Loading uploaded images...</p>
      ) : files.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
          No custom images uploaded yet. Click Upload Image above to add your own photos.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {files.map((f) => (
            <div key={f.filename} className="rounded-xl border border-slate-200 overflow-hidden bg-white">
              <div className="aspect-[4/3] bg-slate-100">
                <img src={f.url} alt={f.filename} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="p-2.5 space-y-2">
                <p className="text-xs font-medium text-slate-700 truncate">{f.filename}</p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(f.url);
                      onNotify({ type: 'success', message: 'Image URL copied.' });
                    }}
                    className="flex-1 px-2 py-1.5 rounded-lg bg-slate-100 text-[11px] font-bold text-slate-800 hover:bg-slate-200"
                  >
                    Copy URL
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(f.filename)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

export function GalleryPanel({ data, token, onRefresh, onNotify }: CatalogProps) {
  const [editing, setEditing] = useState<Partial<GalleryItem> | null>(null);

  async function save() {
    if (!editing?.title?.trim() || !editing.image?.trim()) {
      onNotify({ type: 'error', message: 'Title and image are required.' });
      return;
    }
    const res = await fetch('/api/admin/gallery', {
      method: editing.id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        id: editing.id,
        title: editing.title.trim(),
        caption: editing.caption || '',
        category: editing.category || 'General',
        image: editing.image.trim(),
        order: Number(editing.order) || data.gallery.length + 1,
        published: editing.published ?? true,
      }),
    });
    if (!res.ok) {
      onNotify({ type: 'error', message: 'Could not save gallery image.' });
      return;
    }
    setEditing(null);
    await onRefresh();
    onNotify({ type: 'success', message: 'Gallery updated.' });
  }

  async function remove(item: GalleryItem) {
    if (!window.confirm(`Remove "${item.title}" from gallery?`)) return;
    const res = await fetch(`/api/admin/gallery?id=${encodeURIComponent(item.id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await onRefresh();
      onNotify({ type: 'success', message: 'Gallery image removed.' });
    }
  }

  return (
    <SectionCard
      title="Gallery Management"
      description="Upload, caption, categorize, reorder, and publish project images shown on the public Gallery page."
      action={
        <button
          type="button"
          onClick={() =>
            setEditing({ title: '', caption: '', category: 'Computer & IT', image: '', order: data.gallery.length + 1, published: true })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E6007A] text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" />
          <span>Add Image</span>
        </button>
      }
    >
      {editing && (
        <div className="rounded-xl border-2 border-[#E6007A]/35 bg-slate-50/70 p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <InputField label="Title *" value={editing.title || ''} onChange={(v) => setEditing({ ...editing, title: v })} />
            <InputField label="Category" value={editing.category || ''} onChange={(v) => setEditing({ ...editing, category: v })} />
            <InputField label="Order" type="number" value={editing.order ?? 1} onChange={(v) => setEditing({ ...editing, order: Number(v) })} />
          </div>
          <InputField label="Caption" value={editing.caption || ''} onChange={(v) => setEditing({ ...editing, caption: v })} />
          <ImageUploadField label="Image *" value={editing.image || ''} onChange={(url) => setEditing({ ...editing, image: url })} token={token} onNotify={onNotify} />
          <ToggleField label="Published" checked={editing.published ?? true} onChange={(v) => setEditing({ ...editing, published: v })} />
          <div className="flex gap-2">
            <button type="button" onClick={save} className="px-5 py-2 rounded-xl bg-[#E6007A] text-white text-xs font-bold">
              Save Gallery Item
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.gallery.map((item) => (
          <div key={item.id} className="rounded-xl border border-slate-200 overflow-hidden bg-white">
            <div className="aspect-[4/3] bg-slate-100">
              <img src={safeImageSrc(item.image)} alt={item.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#E6007A]">{item.category}</span>
                <span className={item.published ? 'text-emerald-700 font-semibold' : 'text-slate-400'}>
                  {item.published ? 'Published' : 'Hidden'}
                </span>
              </div>
              <p className="font-bold text-sm text-slate-900 truncate">{item.title}</p>
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => setEditing(item)} className="text-xs font-bold text-[#1D4ED8] hover:underline">
                  Edit
                </button>
                <button type="button" onClick={() => remove(item)} className="text-xs font-bold text-red-600 hover:underline">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

export function OffersPanel({ data, token, onRefresh, onNotify }: CatalogProps) {
  const [editing, setEditing] = useState<Partial<OfferItem> | null>(null);

  async function save() {
    if (!editing?.title?.trim()) {
      onNotify({ type: 'error', message: 'Offer title is required.' });
      return;
    }
    const res = await fetch('/api/admin/offers', {
      method: editing.id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        id: editing.id,
        title: editing.title.trim(),
        description: editing.description || '',
        image: editing.image || '',
        validUntil: editing.validUntil || '',
        badgeText: editing.badgeText || '',
        active: editing.active ?? true,
        published: editing.published ?? true,
        order: Number(editing.order) || data.offers.length + 1,
      }),
    });
    if (!res.ok) {
      onNotify({ type: 'error', message: 'Could not save offer.' });
      return;
    }
    setEditing(null);
    await onRefresh();
    onNotify({ type: 'success', message: 'Offer saved and published.' });
  }

  async function remove(offer: OfferItem) {
    if (!window.confirm(`Delete offer "${offer.title}"?`)) return;
    const res = await fetch(`/api/admin/offers?id=${encodeURIComponent(offer.id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await onRefresh();
      onNotify({ type: 'success', message: 'Offer deleted.' });
    }
  }

  return (
    <SectionCard
      title="Offers Management"
      description="Only active and published offers appear on the public Offers page."
      action={
        <button
          type="button"
          onClick={() =>
            setEditing({ title: '', description: '', badgeText: '', validUntil: '', image: '', active: true, published: true, order: data.offers.length + 1 })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E6007A] text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" />
          <span>Add Offer</span>
        </button>
      }
    >
      {editing && (
        <div className="rounded-xl border-2 border-[#E6007A]/35 bg-slate-50/70 p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <InputField label="Offer Title *" value={editing.title || ''} onChange={(v) => setEditing({ ...editing, title: v })} />
            <InputField label="Short Label (optional)" value={editing.badgeText || ''} onChange={(v) => setEditing({ ...editing, badgeText: v })} />
            <InputField label="Valid Until" type="date" value={editing.validUntil || ''} onChange={(v) => setEditing({ ...editing, validUntil: v })} />
          </div>
          <TextareaField label="Description" rows={3} value={editing.description || ''} onChange={(v) => setEditing({ ...editing, description: v })} />
          <ImageUploadField label="Offer Image (optional)" value={editing.image || ''} onChange={(url) => setEditing({ ...editing, image: url })} token={token} onNotify={onNotify} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ToggleField label="Active" checked={editing.active ?? true} onChange={(v) => setEditing({ ...editing, active: v })} />
            <ToggleField label="Published" checked={editing.published ?? true} onChange={(v) => setEditing({ ...editing, published: v })} />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={save} className="px-5 py-2 rounded-xl bg-[#E6007A] text-white text-xs font-bold">
              Save Offer
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
              Cancel
            </button>
          </div>
        </div>
      )}

      {data.offers.length === 0 ? (
        <p className="text-sm text-slate-500">No offers created yet. Click Add Offer to publish a genuine promotion.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {data.offers.map((offer) => (
            <div key={offer.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="font-bold text-slate-900">{offer.title}</p>
                <p className="text-xs text-slate-500">
                  {offer.validUntil ? `Valid until ${offer.validUntil}` : 'No expiry'} ·{' '}
                  {offer.active && offer.published ? 'Published' : 'Disabled'}
                </p>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setEditing(offer)} className="text-xs font-bold text-[#1D4ED8] hover:underline">
                  Edit
                </button>
                <button type="button" onClick={() => remove(offer)} className="text-xs font-bold text-red-600 hover:underline">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

export function EnquiriesPanel({ data, token, onRefresh, onNotify }: CatalogProps) {
  const [search, setSearch] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [viewing, setViewing] = useState<EnquiryItem | null>(null);

  const uniqueServices = useMemo(
    () => Array.from(new Set(data.enquiries.map((e) => e.serviceName))).sort(),
    [data.enquiries]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.enquiries.filter((e) => {
      if (serviceFilter !== 'all' && e.serviceName !== serviceFilter) return false;
      if (dateFilter && !e.createdAt.startsWith(dateFilter)) return false;
      if (!q) return true;
      return (
        e.fullName.toLowerCase().includes(q) ||
        e.mobile.toLowerCase().includes(q) ||
        e.serviceName.toLowerCase().includes(q) ||
        e.message.toLowerCase().includes(q)
      );
    });
  }, [data.enquiries, search, serviceFilter, dateFilter]);

  async function updateStatus(id: string, status: EnquiryStatus) {
    const res = await fetch('/api/admin/enquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id, status }),
    });
    if (!res.ok) {
      onNotify({ type: 'error', message: 'Failed to update status.' });
      return;
    }
    await onRefresh();
    if (viewing && viewing.id === id) setViewing({ ...viewing, status });
    onNotify({ type: 'success', message: `Status marked as ${status}.` });
  }

  async function remove(item: EnquiryItem) {
    if (!window.confirm(`Delete enquiry from "${item.fullName}"?`)) return;
    const res = await fetch(`/api/admin/enquiries?id=${encodeURIComponent(item.id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      if (viewing?.id === item.id) setViewing(null);
      await onRefresh();
      onNotify({ type: 'success', message: 'Enquiry deleted.' });
    }
  }

  async function downloadCsv() {
    const res = await fetch('/api/admin/enquiries/export', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      onNotify({ type: 'error', message: 'Could not export CSV.' });
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kp-services-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <SectionCard
      title="Customer Enquiries"
      description="All submitted enquiries recorded with IST timestamps. Filter, update status, or export to CSV."
      action={
        <button
          type="button"
          onClick={downloadCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A0B26] text-white text-xs font-bold hover:bg-[#1D4ED8]"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, message..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
        >
          <option value="all">All Services</option>
          {uniqueServices.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Filter by date"
          className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
          No enquiries match the current filters yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
                <th className="py-2.5 pr-3">Name & Mobile</th>
                <th className="py-2.5 pr-3">Service</th>
                <th className="py-2.5 pr-3">Date (IST)</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-3">
                    <p className="font-bold text-slate-900">{item.fullName}</p>
                    <p className="text-xs text-slate-600 tabular-nums">{item.mobile}</p>
                  </td>
                  <td className="py-3 pr-3 text-xs font-semibold text-slate-800">{item.serviceName}</td>
                  <td className="py-3 pr-3 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {item.createdAtIST}
                  </td>
                  <td className="py-3 pr-3">
                    <select
                      value={item.status}
                      onChange={(e) => updateStatus(item.id, e.target.value as EnquiryStatus)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </td>
                  <td className="py-3 text-right whitespace-nowrap space-x-1">
                    <button
                      type="button"
                      onClick={() => setViewing(item)}
                      className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(item)}
                      className="p-2 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {viewing && (
        <div
          className="fixed inset-0 z-50 bg-black/50 p-4 flex items-center justify-center"
          onClick={() => setViewing(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-extrabold text-[#0A0B26]">Enquiry Details</h3>
              <button type="button" onClick={() => setViewing(null)} className="text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <p><span className="font-bold">Name:</span> {viewing.fullName}</p>
              <p><span className="font-bold">Mobile:</span> {viewing.mobile}</p>
              {viewing.email && <p><span className="font-bold">Email:</span> {viewing.email}</p>}
              <p><span className="font-bold">Service:</span> {viewing.serviceName}</p>
              <p><span className="font-bold">Submitted:</span> {viewing.createdAtIST}</p>
              <p><span className="font-bold">Status:</span> {viewing.status}</p>
              {viewing.message && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-slate-700 mt-2">
                  {viewing.message}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setViewing(null)}
              className="w-full py-2.5 rounded-xl bg-[#0A0B26] text-white text-sm font-bold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </SectionCard>
  );
}

export function ReviewsPanel({ data, token, onRefresh, onNotify }: CatalogProps) {
  const [editing, setEditing] = useState<Partial<ReviewItem> | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!editing?.customerName?.trim() || !editing.comment?.trim()) {
      onNotify({ type: 'error', message: 'Customer name and review text are required.' });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/reviews', {
        method: editing.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          id: editing.id,
          customerName: editing.customerName.trim(),
          roleOrLocation: editing.roleOrLocation || '',
          rating: Number(editing.rating) || 5,
          comment: editing.comment.trim(),
          avatarUrl: editing.avatarUrl || '',
          dateLabel: editing.dateLabel || '',
          published: editing.published ?? true,
          order: Number(editing.order) || (data.reviews?.length || 0) + 1,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotify({ type: 'error', message: json.error || 'Could not save review.' });
        return;
      }
      setEditing(null);
      await onRefresh();
      onNotify({ type: 'success', message: 'Customer review saved and published.' });
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: ReviewItem) {
    if (!window.confirm(`Delete review by "${item.customerName}"?`)) return;
    const res = await fetch(`/api/admin/reviews?id=${encodeURIComponent(item.id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await onRefresh();
      onNotify({ type: 'success', message: 'Review deleted.' });
    }
  }

  const list = data.reviews || [];

  return (
    <SectionCard
      title="Customer Reviews"
      description="Add only genuine customer reviews received by KP Services. Published reviews appear automatically on the Home Page."
      action={
        <button
          type="button"
          onClick={() =>
            setEditing({
              customerName: '',
              roleOrLocation: '',
              rating: 5,
              comment: '',
              avatarUrl: '',
              dateLabel: '',
              published: true,
              order: list.length + 1,
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E6007A] text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" />
          <span>Add Review</span>
        </button>
      }
    >
      {editing && (
        <div className="rounded-xl border-2 border-[#E6007A]/35 bg-slate-50/70 p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <InputField
              label="Customer Name *"
              value={editing.customerName || ''}
              onChange={(v) => setEditing({ ...editing, customerName: v })}
            />
            <InputField
              label="Area / Business (optional)"
              value={editing.roleOrLocation || ''}
              onChange={(v) => setEditing({ ...editing, roleOrLocation: v })}
              placeholder="e.g. Vasai (E)"
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">Rating</label>
              <select
                value={editing.rating ?? 5}
                onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Star{r > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <TextareaField
            label="Customer Review *"
            rows={3}
            value={editing.comment || ''}
            onChange={(v) => setEditing({ ...editing, comment: v })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="Date Label (optional)"
              value={editing.dateLabel || ''}
              onChange={(v) => setEditing({ ...editing, dateLabel: v })}
              placeholder="e.g. Dec 2026"
            />
            <InputField
              label="Display Order"
              type="number"
              value={editing.order ?? 1}
              onChange={(v) => setEditing({ ...editing, order: Number(v) })}
            />
          </div>
          <ImageUploadField
            label="Customer Photo (optional)"
            value={editing.avatarUrl || ''}
            onChange={(url) => setEditing({ ...editing, avatarUrl: url })}
            token={token}
            onNotify={onNotify}
          />
          <ToggleField
            label="Published on Home Page"
            checked={editing.published ?? true}
            onChange={(v) => setEditing({ ...editing, published: v })}
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={save}
              className="px-5 py-2 rounded-xl bg-[#E6007A] text-white text-xs font-bold"
            >
              {saving ? 'Saving...' : 'Save Review'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {list.length === 0 ? (
        <p className="text-sm text-slate-500">
          No customer reviews added yet. Click Add Review above to publish real customer feedback.
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {list.map((rev) => (
            <div key={rev.id} className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-bold text-slate-900">{rev.customerName}</p>
                  {rev.roleOrLocation && <span className="text-xs text-slate-500">· {rev.roleOrLocation}</span>}
                  <span className="inline-flex items-center gap-0.5 text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span className="text-xs font-bold text-slate-700">{rev.rating}</span>
                  </span>
                  <span className={`text-xs font-semibold ${rev.published ? 'text-emerald-700' : 'text-slate-400'}`}>
                    {rev.published ? 'Published' : 'Hidden'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 line-clamp-2">&ldquo;{rev.comment}&rdquo;</p>
              </div>
              <div className="flex gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditing(rev)}
                  className="text-xs font-bold text-[#1D4ED8] hover:underline"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => remove(rev)}
                  className="text-xs font-bold text-red-600 hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}
