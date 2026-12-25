'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Check,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  buildTelHref,
  buildWhatsAppHref,
  safeHref,
  safeImageSrc,
} from '@/lib/helpers';
import type { PublicSitePayload, ServiceItem } from '@/lib/types';
import { ServiceCardImage } from './ServiceCardImage';

const PRIORITY_SHOWCASE_SLUGS = [
  'computer-repair',
  'cctv-camera-installation',
  'ac-repair',
  'electrician-services',
  'life-insurance',
  'graphic-designing',
  'printing',
  'painting',
  'furniture-work',
  'packers-movers',
  'flooring',
  'plumbing',
];

function TrustedShieldBadge({
  title,
  subtitle,
  compact = false,
}: {
  title: string;
  subtitle: string;
  compact?: boolean;
}) {
  const parts = title.trim().split(/\s+/);
  const firstLine = parts.length > 1 ? parts.slice(0, -1).join(' ') : parts[0] || 'Trusted';
  const secondLine = parts.length > 1 ? parts[parts.length - 1] : '';

  return (
    <div
      className={`select-none flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-[#0A2566] via-[#061B50] to-[#041238] border-2 border-[#FFC928] text-center shadow-[0_12px_28px_-8px_rgba(4,18,56,0.55)] ${
        compact ? 'px-2.5 py-2 shrink-0' : 'px-3.5 py-3 w-[114px] lg:w-[124px] shrink-0'
      }`}
    >
      <div className="flex items-center justify-center gap-0.5 text-[#FFC928] mb-0.5">
        <Star className="w-2.5 h-2.5 fill-[#FFC928]" aria-hidden="true" />
        <ShieldCheck className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} aria-hidden="true" />
        <Star className="w-2.5 h-2.5 fill-[#FFC928]" aria-hidden="true" />
      </div>
      <span
        className={`font-extrabold text-white leading-tight ${
          compact ? 'text-[10px]' : 'text-[12px]'
        }`}
      >
        {firstLine}
        {secondLine && (
          <>
            <br />
            {secondLine}
          </>
        )}
      </span>
      {subtitle && (
        <span
          className={`font-bold text-[#FFC928] mt-1 px-2 py-0.5 rounded-full bg-white/10 leading-none whitespace-nowrap ${
            compact ? 'text-[8px]' : 'text-[9.5px]'
          }`}
        >
          {subtitle}
        </span>
      )}
    </div>
  );
}

function getHeroServices(services: ServiceItem[]): ServiceItem[] {
  const bySlug = new Map(services.map((s) => [s.slug, s]));
  const picked: ServiceItem[] = [];
  const usedIds = new Set<string>();

  for (const slug of PRIORITY_SHOWCASE_SLUGS) {
    const match = bySlug.get(slug);
    if (match && !usedIds.has(match.id)) {
      picked.push(match);
      usedIds.add(match.id);
    }
  }
  // Fill remaining slots from featured, then ordered active services
  for (const s of services) {
    if (picked.length >= 12) break;
    if (s.featured && !usedIds.has(s.id)) {
      picked.push(s);
      usedIds.add(s.id);
    }
  }
  for (const s of services) {
    if (picked.length >= 12) break;
    if (!usedIds.has(s.id)) {
      picked.push(s);
      usedIds.add(s.id);
    }
  }
  return picked.slice(0, 12);
}

function shortenLabel(name: string): string {
  return name
    .replace(' Installation', '')
    .replace(' Services', '')
    .replace(' Service', '')
    .trim();
}

export function HomeHero({
  data,
  animate,
}: {
  data: PublicSitePayload;
  animate: boolean;
}) {
  const { settings, services } = data;
  const { banner, contact, home } = settings;

  const telHref = buildTelHref(contact.phoneTel || contact.phoneDisplay);
  const waHref = buildWhatsAppHref(contact);
  const desktopImg = safeImageSrc(banner.desktopImage) || '/images/kp-hero-desktop-pro.webp';
  const mobileImg = safeImageSrc(banner.mobileImage) || '/images/kp-hero-mobile.webp';

  const heroServices = getHeroServices(services);
  const mobileLimit = Math.max(2, Math.min(6, home.mobileServiceLimit || 3));
  const mobileHeroServices = heroServices.slice(0, mobileLimit);

  const showStrip = banner.showHeroServiceStrip !== false && heroServices.length > 0;
  const showTrust = banner.showTrustBadge !== false;
  const trustTitle = banner.trustBadgeTitle || 'Trusted Service';
  const trustSubtitle = banner.trustBadgeSubtitle ?? 'Vasai (E)';

  const eyebrow = banner.rightCallout || 'One Stop Solution for All Your Needs';
  const supportLine =
    banner.badgeText || banner.introText || 'All IT, Home & Digital Services Under One Roof';
  const taglineLine = banner.taglineLine || 'Your Satisfaction, Our Priority';
  const taglineWords = taglineLine.trim().split(/\s+/);
  const taglineLast = taglineWords.length > 1 ? taglineWords.pop() : '';
  const taglineStart = taglineWords.join(' ');

  const sideKeywords =
    banner.sideKeywords && banner.sideKeywords.length > 0
      ? banner.sideKeywords
      : ['Repair', 'Design', 'Support'];

  const bullets =
    banner.bullets && banner.bullets.length > 0
      ? banner.bullets
      : ['Expert Service', 'Affordable Price', 'Fast Support'];

  const primaryLabel = banner.primaryCtaText || 'WhatsApp Enquiry';
  const secondaryLabel = banner.secondaryCtaText || 'Call Now';
  const primaryIsWhatsApp =
    primaryLabel.toLowerCase().includes('whatsapp') ||
    !banner.primaryCtaLink ||
    banner.primaryCtaLink === '/contact';
  const primaryHref = primaryIsWhatsApp
    ? waHref
    : safeHref(banner.primaryCtaLink, waHref);
  const secondaryIsTel =
    secondaryLabel.toLowerCase().includes('call') ||
    (banner.secondaryCtaLink || '').startsWith('tel:');
  const secondaryHref = secondaryIsTel
    ? telHref
    : safeHref(banner.secondaryCtaLink, telHref);

  const showPromo = Boolean(home.promoBannerEnabled && home.promoBannerText?.trim());
  const promoHref = safeHref(home.promoBannerLink, '/offers');

  return (
    <section
      id="home"
      className="kp-scroll-anchor relative overflow-hidden bg-gradient-to-br from-[#F0F7FF] via-[#E4F0FF] to-[#0A47B8]"
    >
      {/* ===================== DESKTOP / LAPTOP / TABLET HERO (md+) ===================== */}
      <div className="hidden md:block relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_62%_95%_at_12%_35%,#FFFFFF_0%,#F6FAFF_56%,rgba(224,240,255,0.65)_76%,rgba(8,123,255,0)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-0 w-[62%] bg-gradient-to-l from-[#061B50] via-[#0750C6] to-transparent opacity-90"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-16 left-[-8%] w-[60%] h-44 rounded-[100%] bg-gradient-to-r from-[#087BFF]/35 via-[#38BDF8]/30 to-transparent blur-2xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -top-24 right-[10%] w-[380px] h-[380px] rounded-full bg-[#38BDF8]/25 blur-3xl pointer-events-none"
        />

        <div className="max-w-[1360px] mx-auto px-5 lg:px-8 relative z-10 pt-7 lg:pt-8 pb-6">
          <div className="grid grid-cols-12 items-center gap-4 lg:gap-6">
            {/* LEFT COLUMN */}
            <motion.div
              initial={animate ? { opacity: 0, y: 14 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="col-span-6 lg:col-span-5 space-y-3 lg:space-y-3.5 text-left"
            >
              <div className="flex items-center gap-2.5 max-w-[440px]">
                <span
                  className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent to-[#087BFF]"
                  aria-hidden="true"
                />
                <p className="text-[13px] lg:text-[15px] font-bold italic text-[#061B50] whitespace-nowrap">
                  {eyebrow}
                </p>
                <span
                  className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent to-[#087BFF]"
                  aria-hidden="true"
                />
              </div>

              <h1 className="text-[48px] lg:text-[62px] xl:text-[68px] font-extrabold tracking-tight leading-[0.98] text-balance drop-shadow-[0_2px_0_rgba(255,255,255,0.9)]">
                <span className="text-[#E11D2A]">{banner.titleHighlight || 'KP'}</span>{' '}
                <span style={{ color: 'var(--kp-primary, #061B50)' }}>
                  {banner.titleWhite || 'Services'}
                </span>
              </h1>

              <div className="pt-0.5">
                <p className="inline-block px-5 lg:px-6 py-2 rounded-full bg-gradient-to-r from-[#041238] via-[#061B50] to-[#0A3188] text-white font-extrabold text-[15px] lg:text-[19px] shadow-[0_10px_22px_-10px_rgba(4,18,56,0.65)] border border-[#087BFF]/45 whitespace-nowrap">
                  <span>{banner.subtitleLine1 || 'Computer Repair,'}</span>{' '}
                  <span className="text-[#FFC928] italic">
                    {banner.subtitleHighlight || 'Sales & Service'}
                  </span>
                </p>
              </div>

              <p className="text-[13.5px] lg:text-[14.5px] font-semibold text-[#061B50]/85 leading-snug max-w-md">
                {supportLine}
              </p>

              <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-0.5">
                {bullets.map((b, i) => (
                  <li
                    key={i}
                    className="inline-flex items-center gap-1.5 text-[13px] lg:text-[14px] font-bold text-[#061B50] whitespace-nowrap"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#061B50] text-white inline-flex items-center justify-center shrink-0 shadow-xs">
                      <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                    </span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              {taglineLine && (
                <p className="text-[16px] lg:text-[19px] font-bold italic text-[#061B50] pt-0.5">
                  {taglineStart}{' '}
                  {taglineLast && <span className="text-[#E11D2A]">{taglineLast}</span>}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {primaryIsWhatsApp ? (
                  <a
                    href={primaryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#22C55E] via-[#16A34A] to-[#12803A] text-white font-extrabold text-[14.5px] shadow-[0_10px_22px_-8px_rgba(22,163,74,0.72)] border-2 border-white/80 hover:-translate-y-0.5 hover:shadow-[0_14px_26px_-8px_rgba(22,163,74,0.82)] transition-all whitespace-nowrap min-h-[46px]"
                  >
                    <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>{primaryLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href={primaryHref}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#22C55E] via-[#16A34A] to-[#12803A] text-white font-extrabold text-[14.5px] shadow-[0_10px_22px_-8px_rgba(22,163,74,0.72)] border-2 border-white/80 hover:-translate-y-0.5 transition-all whitespace-nowrap min-h-[46px]"
                  >
                    <span>{primaryLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </Link>
                )}

                <a
                  href={secondaryHref}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white text-[#061B50] font-extrabold text-[14.5px] shadow-[0_8px_18px_-8px_rgba(6,27,80,0.32)] border-2 border-[#087BFF]/55 hover:bg-[#061B50] hover:text-white hover:border-[#061B50] hover:-translate-y-0.5 transition-all whitespace-nowrap min-h-[46px]"
                >
                  <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{secondaryLabel}</span>
                </a>
              </div>
            </motion.div>

            {/* RIGHT COLUMN */}
            <motion.div
              initial={animate ? { opacity: 0, x: 18 } : false}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="col-span-6 lg:col-span-7 relative flex items-center justify-end"
            >
              <div className="relative w-full max-w-[680px] flex items-center justify-center lg:justify-end">
                <div
                  aria-hidden="true"
                  className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[88%] h-14 rounded-[100%] kp-tech-platform pointer-events-none"
                />

                <div
                  className={`relative z-10 w-full rounded-2xl overflow-hidden bg-gradient-to-br from-[#DBEAFE]/90 via-white/95 to-[#E0F2FE]/90 border-2 border-white/80 shadow-[0_22px_45px_-16px_rgba(4,18,56,0.58)] ${
                    animate ? 'kp-hero-float' : ''
                  }`}
                >
                  <img
                    src={desktopImg}
                    alt={`${settings.website.brandName} — ${banner.subtitleLine1} ${banner.subtitleHighlight}`}
                    fetchPriority="high"
                    referrerPolicy="no-referrer"
                    className="w-full h-[255px] lg:h-[325px] xl:h-[345px] object-cover object-center select-none"
                  />
                </div>

                {(showTrust || sideKeywords.length > 0) && (
                  <div className="hidden xl:flex flex-col items-center gap-3 ml-4 shrink-0 relative z-20">
                    {showTrust && (
                      <TrustedShieldBadge title={trustTitle} subtitle={trustSubtitle} />
                    )}
                    {sideKeywords.length > 0 && (
                      <div className="text-center italic leading-snug">
                        {sideKeywords.slice(0, 3).map((word, idx) => (
                          <p
                            key={`${word}-${idx}`}
                            className={`text-[19px] font-extrabold drop-shadow ${
                              idx === 1 ? 'text-[#FFC928]' : 'text-white'
                            }`}
                          >
                            {word}
                          </p>
                        ))}
                        <div className="h-[3px] w-16 mx-auto mt-1 rounded-full bg-gradient-to-r from-transparent via-[#FFC928] to-transparent" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* DESKTOP HORIZONTAL SERVICE CARDS ROW (driven live from Admin services) */}
          {showStrip && (
            <div className="mt-6 lg:mt-7 pt-1">
              <div className="grid grid-cols-6 lg:grid-cols-12 gap-2">
                {heroServices.map((svc, idx) => (
                  <Link
                    key={svc.id}
                    href={`/services/${svc.slug}`}
                    className="group kp-strip-card rounded-xl border border-white/90 p-1.5 pb-2 flex flex-col items-center text-center min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC928]"
                  >
                    <div className="w-full aspect-[4/3] rounded-lg overflow-hidden bg-[#EFF6FF] mb-1.5">
                      <ServiceCardImage
                        src={svc.image}
                        alt={svc.name}
                        icon={svc.icon}
                        fallbackSeed={idx}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                    <span className="text-[10.5px] xl:text-[11px] font-extrabold text-[#061B50] group-hover:text-[#087BFF] leading-[1.15] line-clamp-2 min-h-[25px] flex items-center justify-center transition-colors">
                      {shortenLabel(svc.name)}
                    </span>
                    <span
                      aria-hidden="true"
                      className="mt-1 w-4 h-4 rounded-full bg-[#087BFF] group-hover:bg-[#061B50] text-white inline-flex items-center justify-center transition-colors"
                    >
                      <ArrowRight className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===================== MOBILE HERO (< md — 3 Service Cards + View All Services) ===================== */}
      <div className="md:hidden relative overflow-hidden bg-gradient-to-b from-[#EAF4FF] via-[#5EA6FF] to-[#0856D6]">
        <div
          aria-hidden="true"
          className="absolute -top-6 -left-10 w-[130%] h-44 rounded-[100%] bg-gradient-to-b from-white via-[#F5FAFF] to-white/60 pointer-events-none"
        />

        <div className="px-3.5 pt-4 pb-5 relative z-10 space-y-2.5">
          {/* Top Eyebrow + Trusted Badge */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[14.5px] min-[390px]:text-[15.5px] font-extrabold italic text-[#061B50] leading-tight">
                {eyebrow}
              </p>
              <div className="h-[2.5px] w-28 mt-1 rounded-full bg-gradient-to-r from-[#FFC928] to-transparent" />
            </div>
            {showTrust && (
              <TrustedShieldBadge title={trustTitle} subtitle={trustSubtitle} compact />
            )}
          </div>

          {/* Main Brand Heading */}
          <h1 className="text-[36px] min-[380px]:text-[40px] font-extrabold tracking-tight leading-none drop-shadow-[0_2px_0_rgba(255,255,255,0.85)]">
            <span className="text-[#E11D2A]">{banner.titleHighlight || 'KP'}</span>{' '}
            <span style={{ color: 'var(--kp-primary, #061B50)' }}>
              {banner.titleWhite || 'Services'}
            </span>
          </h1>

          {/* Royal Navy Capsule Subheadline */}
          <div>
            <p className="inline-block px-4 py-1.5 rounded-full bg-gradient-to-r from-[#041238] via-[#061B50] to-[#0A3188] text-white font-extrabold text-[13px] min-[380px]:text-[14.5px] shadow-md border border-[#38BDF8]/50 leading-snug">
              <span>{banner.subtitleLine1 || 'Computer Repair,'}</span>{' '}
              <span className="text-[#FFC928] italic">
                {banner.subtitleHighlight || 'Sales & Service'}
              </span>
            </p>
          </div>

          {/* Balanced Split: Check Highlights + Resized Hero Visual */}
          <div className="grid grid-cols-12 items-center gap-2 pt-0.5">
            <ul className="col-span-5 space-y-2">
              {bullets.slice(0, 4).map((b, i) => (
                <li
                  key={i}
                  className="flex items-center gap-1.5 text-[11.5px] min-[390px]:text-[12px] font-extrabold text-[#061B50] bg-white/85 backdrop-blur-xs rounded-full px-2 py-1 shadow-xs"
                >
                  <span className="w-4 h-4 rounded-full bg-[#061B50] text-white inline-flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
                  </span>
                  <span className="leading-tight truncate">{b}</span>
                </li>
              ))}
            </ul>

            <div className="col-span-7 relative">
              <div className="rounded-2xl overflow-hidden border-2 border-white/90 bg-white shadow-[0_12px_24px_-10px_rgba(4,18,56,0.55)] aspect-[4/3]">
                <img
                  src={mobileImg}
                  alt={`${settings.website.brandName} tech and home services`}
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center select-none"
                />
              </div>
            </div>
          </div>

          {/* Prominent WhatsApp & Call Now Action Buttons */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-gradient-to-r from-[#22C55E] to-[#15803D] text-white text-[13px] font-extrabold shadow-md border border-white/75 min-h-[44px] whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
            <a
              href={telHref}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-white text-[#061B50] text-[13px] font-extrabold shadow-md border border-[#061B50]/15 min-h-[44px] whitespace-nowrap"
            >
              <Phone className="w-4 h-4 text-[#087BFF] shrink-0" aria-hidden="true" />
              <span>{secondaryLabel}</span>
            </a>
          </div>

          {/* Integrated Mobile Showcase: ONLY 3 Service Cards + View All Services Button */}
          {showStrip && (
            <div className="pt-2 space-y-2.5">
              <div className="flex items-center justify-center">
                <div className="inline-flex items-center justify-center px-5 py-1.5 rounded-full bg-gradient-to-r from-[#041238] via-[#0636A8] to-[#041238] border border-[#93C5FD]/60 shadow-[0_6px_16px_-6px_rgba(4,18,56,0.75)]">
                  <span className="text-[14.5px] font-extrabold italic text-white tracking-wide">
                    Our Services
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {mobileHeroServices.map((svc, idx) => (
                  <Link
                    key={svc.id}
                    href={`/services/${svc.slug}`}
                    className="group kp-strip-card rounded-xl border border-white p-1.5 pb-2 flex flex-col items-center text-center min-w-0 active:scale-[0.97]"
                  >
                    <div className="w-full aspect-[4/3] rounded-lg overflow-hidden bg-[#EFF6FF] mb-1">
                      <ServiceCardImage
                        src={svc.image}
                        alt={svc.name}
                        icon={svc.icon}
                        fallbackSeed={idx}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="text-[11px] font-extrabold text-[#061B50] leading-[1.15] line-clamp-2 min-h-[26px] flex items-center justify-center">
                      {shortenLabel(svc.name)}
                    </span>
                  </Link>
                ))}
              </div>

              <Link
                href="/services"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-gradient-to-r from-[#FF2A36] to-[#C8001A] text-white text-[13px] font-extrabold shadow-[0_8px_18px_-6px_rgba(200,0,26,0.65)] border border-white/60 min-h-[44px]"
              >
                <span>{home.viewAllButtonText || 'View All Services'} ({services.length})</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Optional Admin-Controlled Promotional Bar */}
      {showPromo && (
        <div className="bg-[#061B50] text-white border-t border-white/15">
          <div className="max-w-[1360px] mx-auto px-3.5 sm:px-6 py-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xs sm:text-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#FFC928] shrink-0" aria-hidden="true" />
            <span className="font-semibold">{home.promoBannerText}</span>
            <Link
              href={promoHref}
              className="inline-flex items-center gap-1 font-extrabold text-[#FFC928] hover:underline whitespace-nowrap"
            >
              <span>{home.promoBannerButtonText || 'Explore Offers'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {/* Signature Gold & Blue Bottom Divider */}
      <div
        className="h-[4px] w-full kp-border-flow"
        style={{
          background:
            'linear-gradient(90deg, #061B50 0%, #087BFF 38%, #FFC928 70%, #E11D2A 100%)',
        }}
      />
    </section>
  );
}
