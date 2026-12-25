'use client';

import { useState } from 'react';
import { safeImageSrc } from '@/lib/helpers';
import { IconResolver } from './IconResolver';

const GRADIENTS = [
  'from-[#041238] via-[#061B50] to-[#087BFF]',
  'from-[#061B50] via-[#0A3188] to-[#0284C7]',
  'from-[#041238] via-[#1D4ED8] to-[#087BFF]',
  'from-[#062980] via-[#087BFF] to-[#0EA5E9]',
  'from-[#041238] via-[#061B50] to-[#1D4ED8]',
];

export function ServiceCardImage({
  src,
  alt,
  icon = 'Wrench',
  fallbackSeed = 0,
  className = 'w-full h-full object-cover',
}: {
  src?: string;
  alt: string;
  icon?: string;
  fallbackSeed?: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const validSrc = safeImageSrc(src);

  if (validSrc && !failed) {
    return (
      <img
        src={validSrc}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={className}
      />
    );
  }

  const grad = GRADIENTS[Math.abs(fallbackSeed) % GRADIENTS.length];
  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${grad} flex flex-col items-center justify-center p-4 text-white relative overflow-hidden`}
    >
      <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-white/10 blur-xl pointer-events-none" />
      <div className="absolute -bottom-8 -left-8 w-24 h-24 rounded-full bg-[#FFD400]/20 blur-xl pointer-events-none" />
      <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center shadow-lg mb-2">
        <IconResolver name={icon} className="w-6 h-6 text-[#FFD400]" />
      </div>
      <span className="text-[11px] font-medium text-white/85 text-center line-clamp-1 px-2">
        {alt}
      </span>
    </div>
  );
}
