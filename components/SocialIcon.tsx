'use client';

import {
  Facebook,
  Globe,
  Instagram,
  Linkedin,
  MapPin,
  MessageCircle,
  Share2,
  Twitter,
  Youtube,
} from 'lucide-react';
import { safeHref } from '@/lib/helpers';
import type { SocialLink } from '@/lib/types';

function getStyle(platform: SocialLink['platform']) {
  switch (platform) {
    case 'facebook':
      return { bg: 'bg-[#1877F2]', icon: Facebook };
    case 'youtube':
      return { bg: 'bg-[#FF0000]', icon: Youtube };
    case 'instagram':
      return { bg: 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF]', icon: Instagram };
    case 'whatsapp':
      return { bg: 'bg-[#25D366]', icon: MessageCircle };
    case 'google':
      return { bg: 'bg-[#4285F4]', icon: MapPin };
    case 'linkedin':
      return { bg: 'bg-[#0A66C2]', icon: Linkedin };
    case 'x':
      return { bg: 'bg-slate-900', icon: Twitter };
    default:
      return { bg: 'bg-[#1D4ED8]', icon: Globe };
  }
}

export function SocialIconLinks({
  links,
  size = 'sm',
  className = '',
}: {
  links: SocialLink[];
  size?: 'sm' | 'md';
  className?: string;
}) {
  const active = [...links]
    .filter((l) => l.enabled && l.url && safeHref(l.url, '') !== '')
    .sort((a, b) => a.order - b.order);

  if (active.length === 0) return null;

  const sizeClass = size === 'md' ? 'w-9 h-9' : 'w-7 h-7';
  const iconClass = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {active.map((item) => {
        const meta = getStyle(item.platform);
        const Icon = meta.icon || Share2;
        return (
          <a
            key={item.id}
            href={safeHref(item.url)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            title={item.label}
            className={`${sizeClass} ${meta.bg} text-white rounded-full inline-flex items-center justify-center shadow-sm hover:scale-110 transition-transform duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD400]`}
          >
            <Icon className={iconClass} aria-hidden="true" />
          </a>
        );
      })}
    </div>
  );
}
