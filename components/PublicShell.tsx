'use client';

import type { CSSProperties } from 'react';
import { MotionConfig } from 'motion/react';
import { buildThemeStyleVars } from '@/lib/helpers';
import type { PublicSitePayload } from '@/lib/types';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

const FONT_CLASS_MAP = {
  outfit: 'font-kp-outfit',
  jakarta: 'font-kp-jakarta',
  manrope: 'font-kp-manrope',
  'dm-sans': 'font-kp-dm',
};

export function PublicShell({
  data,
  children,
}: {
  data: PublicSitePayload;
  children: React.ReactNode;
}) {
  const { theme, animations } = data.settings;
  const cssVars = buildThemeStyleVars(theme) as CSSProperties;
  const fontClass = FONT_CLASS_MAP[theme.fontFamily] || 'font-kp-outfit';
  const reduced = !animations.enabled || animations.reduceMotion;

  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'user'}>
      <div
        style={cssVars}
        className={`min-h-screen flex flex-col bg-[var(--kp-bg)] text-[var(--kp-text)] ${fontClass} ${
          reduced ? 'kp-reduce-motion' : ''
        }`}
      >
        <SiteHeader data={data} />
        <main className="flex-1">{children}</main>
        <SiteFooter data={data} />
      </div>
    </MotionConfig>
  );
}
