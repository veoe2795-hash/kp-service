'use client';

import Link from 'next/link';
import { Crown } from 'lucide-react';
import { safeImageSrc } from '@/lib/helpers';
import type { ServiceCategory } from '@/lib/types';
import { IconResolver } from './IconResolver';

interface AboutFlowchartProps {
  categories: ServiceCategory[];
  centerLabel?: string;
  centerSublabel?: string;
  title?: string;
  subtitle?: string;
  accentColor?: string;
  primaryColor?: string;
}

function CategoryNodeCard({
  cat,
  compact = false,
}: {
  cat: ServiceCategory;
  compact?: boolean;
}) {
  const img = safeImageSrc(cat.image);
  const bgColor = cat.accentColor || '#1D4ED8';

  return (
    <Link
      href={`/services?category=${encodeURIComponent(cat.slug)}`}
      className={`group flex items-center gap-2.5 bg-white rounded-xl border border-[#DBE7FB] hover:border-[#087BFF] shadow-[0_2px_10px_-4px_rgba(6,27,80,0.12)] hover:shadow-[0_8px_18px_-6px_rgba(8,123,255,0.25)] transition-all duration-150 min-w-0 ${
        compact ? 'px-2.5 py-2' : 'px-3 py-2.5'
      }`}
    >
      <div className="relative w-9 h-9 rounded-lg overflow-hidden shrink-0 border border-slate-100 bg-slate-50 flex items-center justify-center">
        {img ? (
          <img
            src={img}
            alt={cat.shortName || cat.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        ) : (
          <span
            className="w-full h-full flex items-center justify-center text-white"
            style={{ backgroundColor: bgColor }}
          >
            <IconResolver name={cat.icon} className="w-4 h-4" />
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-extrabold text-[#061B50] group-hover:text-[#087BFF] leading-tight line-clamp-2 transition-colors">
          {cat.shortName || cat.name}
        </p>
        <div className="flex items-center gap-1 mt-0.5">
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: bgColor }}
            aria-hidden="true"
          />
          <span className="text-[10px] font-medium text-slate-500 truncate">Explore</span>
        </div>
      </div>
    </Link>
  );
}

export function AboutFlowchart({
  categories,
  centerLabel = 'KP Services',
  centerSublabel = 'One-Stop Partner',
  title = 'Complete Services Hub',
  subtitle = 'Every core category under one trusted contact',
  accentColor = '#E6007A',
  primaryColor = '#0A1A3F',
}: AboutFlowchartProps) {
  const active = categories.slice(0, 8);
  const leftNodes = active.slice(0, 3);
  const rightNodes = active.slice(3, 6);
  const bottomNodes = active.slice(6);

  return (
    <div className="bg-gradient-to-br from-[#F8FAFC] via-white to-[#EFF6FF] rounded-3xl border border-slate-200/90 shadow-[0_6px_24px_-12px_rgba(10,26,63,0.12)] p-4 sm:p-6 overflow-hidden">
      {/* Diagram Title */}
      <div className="text-center mb-4 sm:mb-5">
        <p className="text-xs font-extrabold uppercase tracking-wider" style={{ color: accentColor }}>
          {title}
        </p>
        {subtitle && <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>

      {/* Desktop / Tablet Flowchart Diagram (3-column hub with connector lines) */}
      <div className="hidden md:block">
        <div className="grid grid-cols-[1fr_auto_1fr] gap-x-3 items-center">
          {/* Left Branch Column */}
          <div className="flex flex-col gap-3">
            {leftNodes.map((cat) => (
              <div key={cat.id} className="flex items-center">
                <div className="flex-1 min-w-0">
                  <CategoryNodeCard cat={cat} />
                </div>
                <div
                  className="w-4 lg:w-6 h-[2px] shrink-0"
                  style={{ background: `linear-gradient(90deg, #CBD5E1, ${accentColor}99)` }}
                  aria-hidden="true"
                />
              </div>
            ))}
          </div>

          {/* Central KP Services Hub */}
          <div className="flex flex-col items-center relative px-1">
            <div
              className="w-28 h-28 lg:w-32 lg:h-32 rounded-full flex flex-col items-center justify-center text-center p-2.5 text-white border-4 border-[#FFD400] shadow-[0_10px_28px_-8px_rgba(10,26,63,0.45)] relative z-10"
              style={{
                background: `linear-gradient(145deg, ${primaryColor} 0%, #162E7A 65%, ${accentColor} 100%)`,
              }}
            >
              <Crown className="w-5 h-5 text-[#FFD400] fill-[#FFD400]/90 mb-0.5" aria-hidden="true" />
              <span className="text-sm lg:text-base font-extrabold leading-tight tracking-tight">
                {centerLabel}
              </span>
              <span className="text-[10px] text-[#FFD400] font-semibold mt-0.5 leading-tight">
                {centerSublabel}
              </span>
            </div>

            {bottomNodes.length > 0 && (
              <div
                className="w-[2px] h-5"
                style={{ background: `linear-gradient(180deg, ${accentColor}, #CBD5E1)` }}
                aria-hidden="true"
              />
            )}
          </div>

          {/* Right Branch Column */}
          <div className="flex flex-col gap-3">
            {rightNodes.map((cat) => (
              <div key={cat.id} className="flex items-center">
                <div
                  className="w-4 lg:w-6 h-[2px] shrink-0"
                  style={{ background: `linear-gradient(90deg, ${accentColor}99, #CBD5E1)` }}
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0">
                  <CategoryNodeCard cat={cat} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Branch Nodes (e.g., 7th category Insurance / 8th if added) */}
        {bottomNodes.length > 0 && (
          <div className="flex justify-center gap-3 pt-0.5">
            {bottomNodes.map((cat) => (
              <div key={cat.id} className="w-full max-w-[230px]">
                <CategoryNodeCard cat={cat} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mobile Compact Vertical Hub + 2-Column Connected Grid */}
      <div className="md:hidden flex flex-col items-center">
        <div
          className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full text-white border-2 border-[#FFD400] shadow-md"
          style={{
            background: `linear-gradient(135deg, ${primaryColor} 0%, #162E7A 65%, ${accentColor} 100%)`,
          }}
        >
          <Crown className="w-4 h-4 text-[#FFD400] fill-[#FFD400]/90 shrink-0" aria-hidden="true" />
          <div className="leading-tight">
            <p className="text-sm font-extrabold">{centerLabel}</p>
            <p className="text-[10px] text-[#FFD400] font-semibold">{centerSublabel}</p>
          </div>
        </div>

        <div
          className="w-[2px] h-3.5"
          style={{ background: `linear-gradient(180deg, ${accentColor}, #CBD5E1)` }}
          aria-hidden="true"
        />
        <div className="w-3/4 h-[2px] bg-slate-200 rounded-full mb-3" aria-hidden="true" />

        <div className="w-full grid grid-cols-2 gap-2">
          {active.map((cat, idx) => (
            <div
              key={cat.id}
              className={active.length % 2 === 1 && idx === active.length - 1 ? 'col-span-2 max-w-[240px] w-full mx-auto' : ''}
            >
              <CategoryNodeCard cat={cat} compact />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
