'use client';

import { useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, Upload, Trash2, Loader2, X } from 'lucide-react';
import { safeImageSrc } from '@/lib/helpers';
import type {
  EnquiryItem,
  GalleryItem,
  OfferItem,
  ReviewItem,
  ServiceCategory,
  ServiceItem,
  SiteSettings,
} from '@/lib/types';

export interface AdminStats {
  totalServices: number;
  activeServices: number;
  inactiveServices: number;
  totalEnquiries: number;
  newEnquiries: number;
  totalCategories: number;
  totalGallery: number;
  totalOffers: number;
  totalReviews?: number;
}

export interface AdminDataPayload {
  username: string;
  envConfigured: boolean;
  stats: AdminStats;
  settings: SiteSettings;
  categories: ServiceCategory[];
  services: ServiceItem[];
  gallery: GalleryItem[];
  offers: OfferItem[];
  reviews: ReviewItem[];
  enquiries: EnquiryItem[];
  updatedAt: string;
}

export type ToastState = { type: 'success' | 'error'; message: string } | null;

export function SectionCard({
  title,
  description,
  children,
  action,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#061B50]">{title}</h2>
          {description && <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{description}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children}
    </div>
  );
}

export function InputField({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  help,
}: {
  label: string;
  value: string | number;
  onChange: (val: string) => void;
  placeholder?: string;
  type?: string;
  help?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-slate-700">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#087BFF] focus:border-transparent"
      />
      {help && <p className="text-[11px] text-slate-500">{help}</p>}
    </div>
  );
}

export function TextareaField({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
  help,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
  placeholder?: string;
  help?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-slate-700">{label}</label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#087BFF] focus:border-transparent resize-y"
      />
      {help && <p className="text-[11px] text-slate-500">{help}</p>}
    </div>
  );
}

export function ToggleField({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl border border-slate-200 bg-slate-50/70">
      <div className="min-w-0">
        <p className="text-sm font-bold text-slate-900">{label}</p>
        {description && <p className="text-xs text-slate-500 mt-0.5">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
          checked ? 'bg-[#087BFF]' : 'bg-slate-300'
        }`}
      >
        <span
          className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export function ImageUploadField({
  label,
  value,
  onChange,
  token,
  onNotify,
  help,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  token: string;
  onNotify: (t: ToastState) => void;
  help?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const json = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !json.url) {
        onNotify({ type: 'error', message: json.error || 'Image upload failed.' });
        return;
      }
      onChange(json.url);
      onNotify({ type: 'success', message: 'Image uploaded successfully.' });
    } catch {
      onNotify({ type: 'error', message: 'Network error while uploading image.' });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  const preview = safeImageSrc(value);

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-slate-700">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="w-28 h-20 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0 flex items-center justify-center">
          {preview ? (
            <img src={preview} alt={label} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <span className="text-[11px] text-slate-400">No image</span>
          )}
        </div>
        <div className="flex-1 w-full space-y-2">
          <div className="flex flex-wrap gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#061B50] text-white text-xs font-bold hover:bg-[#087BFF] transition-colors disabled:opacity-60"
            >
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... or paste image URL"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#087BFF]"
          />
          {help && <p className="text-[11px] text-slate-500">{help}</p>}
        </div>
      </div>
    </div>
  );
}

export function AdminToast({
  toast,
  onClose,
}: {
  toast: ToastState;
  onClose: () => void;
}) {
  if (!toast) return null;
  const isOk = toast.type === 'success';
  return (
    <div
      role={isOk ? 'status' : 'alert'}
      className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-xl shadow-xl border p-3.5 flex items-start gap-2.5 text-sm font-semibold ${
        isOk
          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
          : 'bg-red-50 border-red-200 text-red-900'
      }`}
    >
      {isOk ? (
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
      ) : (
        <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
      )}
      <span className="flex-1">{toast.message}</span>
      <button type="button" onClick={onClose} aria-label="Dismiss notification" className="opacity-60 hover:opacity-100">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
