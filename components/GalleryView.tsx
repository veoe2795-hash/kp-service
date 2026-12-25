'use client';

import { useMemo, useState } from 'react';
import { Expand, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { safeImageSrc } from '@/lib/helpers';
import type { GalleryItem, PublicSitePayload } from '@/lib/types';

export function GalleryView({ data }: { data: PublicSitePayload }) {
  const { gallery, settings } = data;
  const { theme } = settings;

  const categories = useMemo(() => {
    const set = new Set<string>();
    gallery.forEach((g) => {
      if (g.category) set.add(g.category);
    });
    return ['All', ...Array.from(set)];
  }, [gallery]);

  const [activeCat, setActiveCat] = useState('All');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const visible = useMemo(
    () => (activeCat === 'All' ? gallery : gallery.filter((g) => g.category === activeCat)),
    [gallery, activeCat]
  );

  return (
    <div className="max-w-[1280px] mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-6">
      <div
        className="rounded-2xl md:rounded-3xl p-6 sm:p-10 text-white shadow-xl bg-gradient-to-r from-[#041238] via-[#062980] to-[#087BFF]"
      >
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          Our Work <span className="text-[#FFC928]">Gallery</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-100 mt-2 max-w-2xl">
          Selected highlights from KP Services across IT hardware, CCTV, printers, interiors, fabrication, and our official portfolio.
        </p>
      </div>

      {/* Filter buttons */}
      {categories.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCat(cat)}
              className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap shrink-0 border transition-all ${
                activeCat === cat
                  ? 'text-white border-transparent shadow-md bg-gradient-to-r from-[#061B50] to-[#087BFF]'
                  : 'bg-white text-[#061B50] border-[#DBE7FB] hover:border-[#087BFF]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-600 text-sm">
          No gallery images published in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {visible.map((item) => {
            const img = safeImageSrc(item.image);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className="group text-left bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-[#FF4DA6] shadow-sm hover:shadow-xl transition-all flex flex-col"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900 relative">
                  {img && (
                    <img
                      src={img}
                      alt={item.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-3">
                    <span className="w-9 h-9 rounded-full bg-white/90 text-slate-900 flex items-center justify-center">
                      <Expand className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>
                <div className="p-4 space-y-1">
                  <p className="text-xs font-medium text-[#E6007A]">{item.category}</p>
                  <h2 className="text-base font-bold text-[#0A0B26]">{item.title}</h2>
                  {item.caption && <p className="text-xs text-slate-600 line-clamp-2">{item.caption}</p>}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm p-4 flex items-center justify-center"
            onClick={() => setLightboxItem(null)}
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.title}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="relative max-w-4xl w-full bg-[#0A0B26] rounded-2xl overflow-hidden shadow-2xl border border-white/15"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close image preview"
                className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-black/70 text-white hover:bg-[#E6007A] flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="max-h-[72vh] flex items-center justify-center bg-black">
                <img
                  src={safeImageSrc(lightboxItem.image)}
                  alt={lightboxItem.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[72vh] w-auto object-contain"
                />
              </div>
              <div className="p-4 sm:p-5 text-white">
                <p className="text-xs font-semibold text-[#FFD400]">{lightboxItem.category}</p>
                <h3 className="text-lg font-bold mt-0.5">{lightboxItem.title}</h3>
                {lightboxItem.caption && <p className="text-sm text-slate-300 mt-1">{lightboxItem.caption}</p>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
