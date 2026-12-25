'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { MessageCircle, Search, SlidersHorizontal, X } from 'lucide-react';
import { buildWhatsAppHref, safeHref } from '@/lib/helpers';
import type { PublicSitePayload } from '@/lib/types';
import { IconResolver } from './IconResolver';
import { ServiceCardImage } from './ServiceCardImage';

type SortMode = 'order' | 'az' | 'featured' | 'recent';

export function AllServicesView({
  data,
  initialCategorySlug = '',
}: {
  data: PublicSitePayload;
  initialCategorySlug?: string;
}) {
  const { settings, categories, services } = data;
  const { contact, theme } = settings;

  const initialCat = categories.find((c) => c.slug === initialCategorySlug)?.id || 'all';
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('order');
  const [visibleCount, setVisibleCount] = useState(12);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = services.filter((s) => {
      if (selectedCategory !== 'all' && s.categoryId !== selectedCategory) return false;
      if (!q) return true;
      const catName = (categoryMap.get(s.categoryId) || '').toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.shortDescription.toLowerCase().includes(q) ||
        catName.includes(q)
      );
    });

    if (sortMode === 'az') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortMode === 'featured') {
      return [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);
    }
    if (sortMode === 'recent') {
      return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    return list;
  }, [services, selectedCategory, searchQuery, sortMode, categoryMap]);

  const displayed = filtered.slice(0, visibleCount);
  const hasMore = displayed.length < filtered.length;

  return (
    <div className="max-w-[1280px] mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-6">
      {/* Top Banner */}
      <div
        className="relative overflow-hidden rounded-2xl md:rounded-3xl p-6 sm:p-10 text-white shadow-xl border border-white/15 bg-gradient-to-r from-[#041238] via-[#062980] to-[#087BFF]"
      >
        <div className="max-w-2xl space-y-3 relative z-10">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-balance">
            Explore All Our <span className="text-[#FFC928]">Services</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-100 font-medium">
            Complete Solutions Under One Roof — IT, Home Appliances, Interiors, Fabrication, Printing, Relocation & Insurance.
          </p>

          {/* Search Input */}
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5 max-w-xl">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(12);
                }}
                placeholder="Search services (e.g. CCTV, AC, Kitchen, Printer)..."
                aria-label="Search services"
                className="w-full pl-10 pr-9 py-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#FFD400]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="relative shrink-0">
              <SlidersHorizontal
                className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="Sort services"
                className="w-full sm:w-auto pl-9 pr-4 py-3 rounded-xl bg-white text-slate-900 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#FFD400]"
              >
                <option value="order">Default Order</option>
                <option value="featured">Featured First</option>
                <option value="az">Name A–Z</option>
                <option value="recent">Recently Added</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('all');
            setVisibleCount(12);
          }}
          className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap shrink-0 transition-all border ${
            selectedCategory === 'all'
              ? 'text-white border-transparent shadow-md bg-gradient-to-r from-[#061B50] to-[#087BFF]'
              : 'bg-white text-[#061B50] border-[#DBE7FB] hover:border-[#087BFF] hover:text-[#087BFF]'
          }`}
        >
          All Services ({services.length})
        </button>

        {categories.map((cat) => {
          const count = services.filter((s) => s.categoryId === cat.id).length;
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.id);
                setVisibleCount(12);
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap shrink-0 transition-all border ${
                active
                  ? 'text-white border-transparent shadow-md bg-gradient-to-r from-[#061B50] to-[#087BFF]'
                  : 'bg-white text-[#061B50] border-[#DBE7FB] hover:border-[#087BFF] hover:text-[#087BFF]'
              }`}
            >
              <IconResolver name={cat.icon} className="w-4 h-4 shrink-0" />
              <span>{cat.name}</span>
              <span className="opacity-75 tabular-nums">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-sm text-slate-600">
        <p>
          Showing <span className="font-bold text-slate-900 tabular-nums">{displayed.length}</span> of{' '}
          <span className="font-bold text-slate-900 tabular-nums">{filtered.length}</span> active services
        </p>
        {(selectedCategory !== 'all' || searchQuery) && (
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            className="text-sm font-semibold text-[#E6007A] hover:underline"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Service Cards Grid */}
      {displayed.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <p className="text-lg font-bold text-slate-900">No matching services found</p>
          <p className="text-sm text-slate-600">
            Try another keyword or clear the category filter to browse all available KP Services.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            className="px-5 py-2.5 rounded-full text-white text-sm font-bold"
            style={{ backgroundColor: theme.buttonColor || '#E6007A' }}
          >
            Show All Services
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {displayed.map((svc, idx) => {
            const catName = categoryMap.get(svc.categoryId) || 'KP Services';
            const waHref = buildWhatsAppHref(contact, svc.name);
            const enqHref = safeHref(svc.enquiryLink, `/contact?service=${encodeURIComponent(svc.name)}`);
            return (
              <article
                key={svc.id}
                className="group flex flex-col rounded-2xl overflow-hidden bg-white border border-[#DBE7FB] kp-white-card"
              >
                <Link href={`/services/${svc.slug}`} className="block aspect-[16/10] overflow-hidden bg-[#EAF2FF]">
                  <ServiceCardImage
                    src={svc.image}
                    alt={svc.name}
                    icon={svc.icon}
                    fallbackSeed={idx}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </Link>

                <div className="p-2.5 sm:p-4 flex flex-col flex-1 gap-1.5 sm:gap-2.5">
                  <div className="text-[10px] sm:text-xs font-medium text-slate-500 flex items-center gap-1.5 truncate">
                    <span className="truncate text-[#087BFF] font-semibold">{catName}</span>
                    {svc.featured && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#E11D2A]">Popular</span>
                      </>
                    )}
                  </div>

                  <h2 className="text-xs sm:text-base font-extrabold text-[#061B50] group-hover:text-[#087BFF] transition-colors leading-snug">
                    <Link href={`/services/${svc.slug}`} className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                      <span className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-white shrink-0 shadow-xs bg-gradient-to-br from-[#061B50] to-[#087BFF]">
                        <IconResolver name={svc.icon} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </span>
                      <span className="line-clamp-2">{svc.name}</span>
                    </Link>
                  </h2>

                  <p className="hidden sm:block text-sm text-slate-600 line-clamp-2 flex-1">{svc.shortDescription}</p>

                  <div className="pt-1.5 sm:pt-2 mt-auto border-t border-slate-100 flex items-center gap-1.5">
                    <Link
                      href={`/services/${svc.slug}`}
                      className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 sm:py-2 rounded-lg bg-[#EFF6FF] hover:bg-[#061B50] text-[#061B50] hover:text-white text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap"
                    >
                      <span>View Details</span>
                    </Link>

                    <Link
                      href={enqHref}
                      className="inline-flex items-center justify-center px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-white text-[11px] sm:text-xs font-bold transition-opacity hover:opacity-90 whitespace-nowrap bg-[#E11D2A]"
                    >
                      <span>Enquiry</span>
                    </Link>

                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`WhatsApp enquiry for ${svc.name}`}
                      title={`WhatsApp about ${svc.name}`}
                      className="hidden sm:inline-flex w-8 h-8 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white items-center justify-center shrink-0 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Load More Pagination */}
      {hasMore && (
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 12)}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#0A0B26] text-white font-bold text-sm hover:bg-[#1D4ED8] transition-colors shadow-md"
          >
            <span>Load More Services ({filtered.length - displayed.length} remaining)</span>
          </button>
        </div>
      )}
    </div>
  );
}
