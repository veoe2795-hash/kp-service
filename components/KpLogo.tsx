'use client';

import { safeImageSrc } from '@/lib/helpers';
import type { LogoSettings } from '@/lib/types';

export function KpLogo({
  logo,
  size,
  logoShine = true,
  variant = 'light',
  className = '',
}: {
  logo: LogoSettings;
  size?: 'sm' | 'md' | 'lg';
  logoShine?: boolean;
  variant?: 'light' | 'dark';
  className?: string;
}) {
  const effectiveSize = size || logo.size || 'md';
  const customUrl = safeImageSrc(logo.customLogoUrl);

  const animEnabled =
    logoShine && (logo.animationEnabled ?? true) && logo.animationStyle !== 'none';
  const enterClass = animEnabled ? 'kp-logo-enter' : '';

  if (customUrl) {
    const dims =
      effectiveSize === 'sm'
        ? 'w-10 h-10'
        : effectiveSize === 'lg'
        ? 'w-16 h-16'
        : 'w-12 h-12 sm:w-14 sm:h-14';
    return (
      <div
        className={`relative ${dims} rounded-full shrink-0 p-[2px] bg-gradient-to-tr from-[#061B50] via-[#087BFF] to-[#E11D2A] shadow-md transition-transform duration-200 group-hover:scale-105 ${enterClass} ${className}`}
      >
        <div className="w-full h-full rounded-full overflow-hidden bg-white">
          <img
            src={customUrl}
            alt="KP Services logo"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>
    );
  }

  const widthClass =
    effectiveSize === 'sm'
      ? 'w-[54px] h-[36px]'
      : effectiveSize === 'lg'
      ? 'w-[86px] h-[56px]'
      : 'w-[62px] h-[40px] sm:w-[74px] sm:h-[48px]';

  const outerBlue = variant === 'dark' ? '#38BDF8' : '#0636A8';
  const innerFill = variant === 'dark' ? '#FFFFFF' : '#FFFFFF';

  return (
    <div
      className={`relative ${widthClass} shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:scale-[1.04] ${enterClass} ${className}`}
      aria-label="KP Services emblem"
    >
      <svg
        viewBox="0 0 120 76"
        className="w-full h-full drop-shadow-[0_3px_8px_rgba(6,27,80,0.22)]"
        role="img"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="kpSwooshBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#087BFF" />
            <stop offset="55%" stopColor={outerBlue} />
            <stop offset="100%" stopColor="#061B50" />
          </linearGradient>
          <linearGradient id="kpSwooshRed" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF3038" />
            <stop offset="100%" stopColor="#C40018" />
          </linearGradient>
          <linearGradient id="kpLetterK" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0B3B9E" />
            <stop offset="100%" stopColor="#061B50" />
          </linearGradient>
          <linearGradient id="kpLetterP" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FF2832" />
            <stop offset="100%" stopColor="#C8001A" />
          </linearGradient>
        </defs>

        {/* Crisp white inner oval badge */}
        <ellipse
          cx="60"
          cy="38"
          rx="52"
          ry="31"
          transform="rotate(-12 60 38)"
          fill={innerFill}
        />

        {/* Upper blue swoosh arc */}
        <path
          d="M 14 44 C 12 18, 44 2, 82 6 C 102 8, 114 18, 113 30 C 107 18, 92 12, 74 12 C 42 12, 18 26, 17 44 Z"
          fill="url(#kpSwooshBlue)"
        />
        {/* Lower blue trailing arc */}
        <path
          d="M 109 28 C 115 48, 88 70, 48 70 C 26 70, 12 60, 11 49 C 19 59, 34 64, 53 63 C 85 61, 108 45, 109 28 Z"
          fill="url(#kpSwooshBlue)"
        />
        {/* Dynamic red accent crescent */}
        <path
          d="M 11 43 C 8 56, 22 69, 44 71 C 29 66, 18 56, 18 45 C 18 39, 20 34, 24 29 C 16 33, 12 38, 11 43 Z"
          fill="url(#kpSwooshRed)"
        />

        {/* Bold italicized KP monogram */}
        <g transform="skewX(-12) translate(10, 0)">
          <text
            x="22"
            y="53"
            fontFamily="Outfit, ui-sans-serif, system-ui, sans-serif"
            fontWeight="900"
            fontSize="44"
            letterSpacing="-2"
            fill="url(#kpLetterK)"
          >
            K
          </text>
          <text
            x="54"
            y="53"
            fontFamily="Outfit, ui-sans-serif, system-ui, sans-serif"
            fontWeight="900"
            fontSize="44"
            letterSpacing="-1.5"
            fill="url(#kpLetterP)"
          >
            P
          </text>
        </g>
      </svg>
    </div>
  );
}
