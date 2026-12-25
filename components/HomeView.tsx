'use client';

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Expand,
  Grid2x2,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  Send,
  Star,
  Tag,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  buildTelHref,
  buildWhatsAppHref,
  DEFAULT_HOME_SECTION_ORDER,
  safeEmbedUrl,
  safeHref,
  safeImageSrc,
} from '@/lib/helpers';
import type { GalleryItem, HomeSectionKey, PublicSitePayload } from '@/lib/types';
import { AboutFlowchart } from './AboutFlowchart';
import { HomeHero } from './HomeHero';
import { IconResolver } from './IconResolver';
import { ServiceCardImage } from './ServiceCardImage';

const NAVY = 'var(--kp-primary, #061B50)';
const ELECTRIC_BLUE = 'var(--kp-secondary, #087BFF)';
const BRAND_RED = 'var(--kp-button, #E11D2A)';
const GOLD = '#FFC928';

function SectionHeading({
  title,
  subtitle,
  centered = true,
  rightAction,
}: {
  title: string;
  subtitle?: string;
  centered?: boolean;
  rightAction?: ReactNode;
}) {
  return (
    <div className="space-y-1.5 mb-5 sm:mb-6">
      <div
        className={`flex flex-wrap items-center gap-2.5 ${
          centered ? 'justify-center relative' : 'justify-between'
        }`}
      >
        <div className={`flex items-center gap-3 ${centered ? 'w-full justify-center' : ''}`}>
          <span
            className="hidden sm:block h-[2px] w-12 md:w-20 rounded-full"
            style={{ background: `linear-gradient(90deg, transparent, ${ELECTRIC_BLUE})` }}
            aria-hidden="true"
          />
          <h2 className="inline-block px-5 sm:px-7 py-1.5 rounded-full text-white font-extrabold text-sm sm:text-lg shadow-[0_8px_18px_-6px_rgba(6,27,80,0.45)] max-w-full text-center leading-tight bg-gradient-to-r from-[#061B50] via-[#0636A8] to-[#087BFF]">
            {title}
          </h2>
          <span
            className="hidden sm:block h-[2px] w-12 md:w-20 rounded-full"
            style={{ background: `linear-gradient(90deg, ${ELECTRIC_BLUE}, transparent)` }}
            aria-hidden="true"
          />
        </div>
        {rightAction && (
          <div className={centered ? 'sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2' : ''}>
            {rightAction}
          </div>
        )}
      </div>
      {subtitle && (
        <p
          className={`text-xs sm:text-sm font-medium text-slate-600 ${
            centered ? 'text-center' : ''
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function HomeView({ data }: { data: PublicSitePayload }) {
  const { settings, categories, services, gallery, offers, reviews } = data;
  const { home, about, contact, maps, animations } = settings;

  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [reviewIndex, setReviewIndex] = useState(0);

  // Quick Enquiry state
  const [qName, setQName] = useState('');
  const [qMobile, setQMobile] = useState('');
  const [qService, setQService] = useState(services[0]?.name || 'General Enquiry');
  const [qMessage, setQMessage] = useState('');
  const [qHp, setQHp] = useState('');
  const [qSending, setQSending] = useState(false);
  const [qError, setQError] = useState('');
  const [qSuccess, setQSuccess] = useState('');

  const animate = animations.enabled && !animations.reduceMotion;

  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (!hash) return;
    const timer = window.setTimeout(() => {
      const target = document.getElementById(hash);
      if (target) {
        target.scrollIntoView({
          behavior: animations.reduceMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [animations.reduceMotion]);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxItem]);

  const stripCategories = useMemo(
    () => categories.filter((c) => c.showInStrip).slice(0, 7),
    [categories]
  );

  const categoryServiceCounts = useMemo(() => {
    const counts = new Map<string, number>();
    services.forEach((s) => {
      if (s.categoryId) {
        counts.set(s.categoryId, (counts.get(s.categoryId) || 0) + 1);
      }
    });
    return counts;
  }, [services]);

  const mobileServiceLimit = Math.max(2, Math.min(6, home.mobileServiceLimit || 3));

  const popularServices = useMemo(() => {
    const featured = services.filter((s) => s.featured);
    const rest = services.filter((s) => !s.featured);
    const combined = [...featured, ...rest];
    return combined.slice(0, Math.min(Math.max(home.maxFeaturedServices || 8, 8), 16));
  }, [services, home.maxFeaturedServices]);

  const categoryNameMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const telHref = buildTelHref(contact.phoneTel || contact.phoneDisplay);
  const waHref = buildWhatsAppHref(contact);
  const mapsHref = safeHref(maps.googleMapsLink, '#');
  const embedSrc = safeEmbedUrl(maps.embedUrl);

  const safeReviewIdx = reviews.length > 0 ? reviewIndex % reviews.length : 0;
  const activeReview = reviews[safeReviewIdx];
  const previewGallery = useMemo(() => gallery.slice(0, 6), [gallery]);

  async function handleQuickEnquiry(e: FormEvent) {
    e.preventDefault();
    setQError('');
    setQSuccess('');
    if (qName.trim().length < 2) {
      setQError('Please enter your name.');
      return;
    }
    if (qMobile.replace(/[^\d]/g, '').length < 8) {
      setQError('Please enter a valid mobile number.');
      return;
    }
    setQSending(true);
    try {
      const matched = services.find((s) => s.name === qService);
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: qName.trim(),
          mobile: qMobile.trim(),
          email: '',
          serviceId: matched?.id || '',
          serviceName: qService || 'General Enquiry',
          message: qMessage.trim(),
          sourcePage: 'home',
          website_hp: qHp,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string; message?: string };
      if (!res.ok) {
        setQError(json.error || 'Could not send enquiry.');
        return;
      }
      setQSuccess(json.message || 'Thank you! Your enquiry has been saved.');
      setQName('');
      setQMobile('');
      setQMessage('');
    } catch {
      setQError('Network error. Please call or WhatsApp us directly.');
    } finally {
      setQSending(false);
    }
  }

  const rawOrder: HomeSectionKey[] =
    home.sectionOrder && home.sectionOrder.length > 0
      ? home.sectionOrder
      : [...DEFAULT_HOME_SECTION_ORDER];

  const showContact = home.showContactSection !== false;
  const showMap = home.showMapsSection !== false;
  const effectiveOrder = rawOrder.filter((k) => !(k === 'maps' && showContact));

  function renderSection(key: HomeSectionKey): ReactNode {
    switch (key) {
      case 'categories':
        if (!home.showCategoryStrip) return null;
        return (
          <section
            key="categories"
            id="categories"
            className="kp-scroll-anchor bg-white py-7 sm:py-10"
          >
            <div className="max-w-[1320px] mx-auto px-3 sm:px-6">
              <SectionHeading
                title="Browse by Service Category"
                subtitle={`Explore ${categories.length} core categories covering ${services.length} professional services`}
                centered={false}
                rightAction={
                  <Link
                    href="/services"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EFF6FF] hover:bg-[#061B50] text-[#061B50] hover:text-white border border-[#DBE7FB] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    <span>All {services.length} Services</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                }
              />

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
                {stripCategories.map((cat, idx) => {
                  const count = categoryServiceCounts.get(cat.id) || 0;
                  return (
                    <Link
                      key={cat.id}
                      href={`/services?category=${encodeURIComponent(cat.slug)}`}
                      className="group relative rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-[16/10] bg-[#061B50] border-2 border-[#DBE7FB] hover:border-[#087BFF] shadow-[0_8px_22px_-12px_rgba(6,27,80,0.35)] hover:shadow-[0_16px_32px_-12px_rgba(8,123,255,0.45)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between p-3 sm:p-4 min-w-0"
                    >
                      {/* Category Image Background with subtle zoom */}
                      <div className="absolute inset-0">
                        <ServiceCardImage
                          src={cat.image}
                          alt={cat.name}
                          icon={cat.icon}
                          fallbackSeed={idx}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#041238]/95 via-[#061B50]/55 to-[#061B50]/20 group-hover:from-[#061B50]/95 group-hover:via-[#087BFF]/40 transition-colors duration-300"
                        />
                      </div>

                      {/* Top row: Icon badge + live service count */}
                      <div className="relative z-10 flex items-start justify-between gap-2">
                        <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/95 text-[#061B50] group-hover:bg-[#FFC928] group-hover:text-[#041238] flex items-center justify-center shadow-md transition-colors shrink-0">
                          <IconResolver name={cat.icon} className="w-4 h-4 sm:w-5 sm:h-5" />
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#041238]/75 backdrop-blur-xs border border-white/25 text-[10px] sm:text-[11px] font-bold text-[#FFC928] whitespace-nowrap">
                          {count} {count === 1 ? 'Service' : 'Services'}
                        </span>
                      </div>

                      {/* Bottom row: Category title & CTA cue */}
                      <div className="relative z-10 flex items-end justify-between gap-2 pt-2">
                        <div className="min-w-0">
                          <h3 className="text-[12.5px] sm:text-[15px] font-extrabold text-white leading-tight line-clamp-2 drop-shadow-sm">
                            <span className="sm:hidden">{cat.shortName || cat.name}</span>
                            <span className="hidden sm:inline">{cat.name}</span>
                          </h3>
                        </div>
                        <span
                          aria-hidden="true"
                          className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/20 group-hover:bg-[#FFC928] text-white group-hover:text-[#041238] flex items-center justify-center shrink-0 transition-all group-hover:translate-x-0.5"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </Link>
                  );
                })}

                {/* Symmetrical 8th Card: Explore All Services */}
                <Link
                  href="/services"
                  className="group relative rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-[16/10] bg-gradient-to-br from-[#041238] via-[#0636A8] to-[#087BFF] border-2 border-[#FFC928]/65 hover:border-[#FFC928] shadow-[0_8px_22px_-12px_rgba(6,27,80,0.45)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between p-3 sm:p-4 min-w-0"
                >
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-8 -right-8 w-28 h-28 rounded-full bg-[#FFC928]/20 blur-xl pointer-events-none"
                  />
                  <div className="relative z-10 flex items-start justify-between gap-2">
                    <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FFC928] text-[#041238] flex items-center justify-center shadow-md shrink-0">
                      <Grid2x2 className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10px] sm:text-[11px] font-bold text-white whitespace-nowrap">
                      Full Catalog
                    </span>
                  </div>
                  <div className="relative z-10 flex items-end justify-between gap-2 pt-2">
                    <div>
                      <h3 className="text-[13px] sm:text-[15px] font-extrabold text-[#FFC928] leading-tight">
                        All {services.length} Services
                      </h3>
                      <p className="text-[10.5px] sm:text-xs text-blue-100 mt-0.5 hidden min-[400px]:block">
                        Browse complete list
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#FFC928] text-[#041238] flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </section>
        );

      case 'services':
        if (!home.showFeaturedServices) return null;
        return (
          <section
            key="services"
            id="services"
            className="kp-scroll-anchor bg-[#F4F8FF] border-y border-[#DBE7FB] py-8 sm:py-12"
          >
            <div className="max-w-[1320px] mx-auto px-3 sm:px-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5 sm:mb-7">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex items-center gap-2.5">
                    <h2
                      className="inline-block px-5 py-1.5 rounded-full text-white font-extrabold text-sm sm:text-lg shadow-sm"
                      style={{
                        background: `linear-gradient(90deg, ${NAVY} 0%, ${ELECTRIC_BLUE} 100%)`,
                      }}
                    >
                      {home.servicesHeading || 'Popular Services'}
                    </h2>
                    <span
                      className="h-[2px] flex-1 max-w-[90px] rounded-full"
                      style={{ background: `linear-gradient(90deg, ${ELECTRIC_BLUE}, transparent)` }}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {home.servicesDescription}
                  </p>
                </div>

                <Link
                  href="/services"
                  className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-white font-bold text-xs sm:text-sm shadow-[0_8px_18px_-6px_rgba(225,29,42,0.55)] hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0 min-h-[42px]"
                  style={{ backgroundColor: BRAND_RED }}
                >
                  <span>{home.viewAllButtonText || 'View All Services'}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </Link>
              </div>

              {/* Mobile: ONLY first 3 cards initially (+ View All button below); Tablet: 3 cols; Desktop: 4 cols */}
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {popularServices.map((svc, idx) => {
                  const catName = categoryNameMap.get(svc.categoryId) || 'KP Services';
                  const enqHref = safeHref(
                    svc.enquiryLink,
                    `/contact?service=${encodeURIComponent(svc.name)}`
                  );
                  const hiddenOnMobile = idx >= mobileServiceLimit;
                  return (
                    <article
                      key={svc.id}
                      className={`group flex-col rounded-2xl overflow-hidden bg-white border border-[#DBE7FB] kp-white-card ${
                        hiddenOnMobile ? 'hidden sm:flex' : 'flex'
                      }`}
                    >
                      <Link
                        href={`/services/${svc.slug}`}
                        className="block aspect-[16/10] w-full overflow-hidden bg-[#EAF2FF] relative"
                      >
                        <ServiceCardImage
                          src={svc.image}
                          alt={svc.name}
                          icon={svc.icon}
                          fallbackSeed={idx}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="sm:hidden absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#061B50]/85 text-[#FFC928] text-[10px] font-bold">
                          {catName}
                        </span>
                      </Link>

                      <div className="p-3 sm:p-4 flex flex-col flex-1 gap-1.5 sm:gap-2">
                        <p className="hidden sm:block text-[11px] font-semibold text-[#087BFF] truncate">
                          {catName}
                        </p>
                        <Link
                          href={`/services/${svc.slug}`}
                          className="flex items-center gap-2 group/title min-w-0"
                        >
                          <span
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-white shrink-0 shadow-xs"
                            style={{
                              background: `linear-gradient(135deg, ${NAVY}, ${ELECTRIC_BLUE})`,
                            }}
                          >
                            <IconResolver name={svc.icon} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          </span>
                          <h3 className="text-[14px] sm:text-[14.5px] font-extrabold text-[#061B50] group-hover/title:text-[#087BFF] leading-tight line-clamp-2 transition-colors">
                            {svc.name}
                          </h3>
                        </Link>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed flex-1">
                          {svc.shortDescription}
                        </p>
                        <div className="pt-2 mt-auto border-t border-slate-100 flex items-center gap-2">
                          <Link
                            href={`/services/${svc.slug}`}
                            className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg bg-[#EFF6FF] hover:bg-[#061B50] text-[#061B50] hover:text-white text-xs font-bold transition-colors whitespace-nowrap min-h-[38px]"
                          >
                            <span>View Details</span>
                          </Link>
                          <Link
                            href={enqHref}
                            className="inline-flex items-center justify-center px-3.5 py-2 rounded-lg text-white text-xs font-bold hover:opacity-90 transition-opacity whitespace-nowrap min-h-[38px]"
                            style={{ backgroundColor: BRAND_RED }}
                          >
                            <span>Enquiry</span>
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Mobile View All Services Button */}
              <div className="sm:hidden mt-4">
                <Link
                  href="/services"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-white font-extrabold text-sm shadow-[0_8px_18px_-6px_rgba(225,29,42,0.55)] min-h-[46px]"
                  style={{ backgroundColor: BRAND_RED }}
                >
                  <span>{home.viewAllButtonText || 'View All Services'} ({services.length})</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>
        );

      case 'about': {
        if (home.showAboutSection === false) return null;
        const customAboutImg = safeImageSrc(about.homeImage);
        const cardImg = about.showBusinessCardImage ? safeImageSrc(about.businessCardImage) : '';
        return (
          <section key="about" id="about" className="kp-scroll-anchor bg-white py-9 sm:py-14 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-0 right-0 w-96 h-96 rounded-full bg-[#EFF6FF] blur-3xl opacity-70 pointer-events-none"
            />
            <div className="max-w-[1320px] mx-auto px-3 sm:px-6 relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                <div className="lg:col-span-6 space-y-4">
                  {customAboutImg ? (
                    <div className="rounded-3xl overflow-hidden border-2 border-[#DBE7FB] shadow-[0_20px_44px_-18px_rgba(6,27,80,0.32)] bg-[#F4F8FF]">
                      <img
                        src={customAboutImg}
                        alt={about.headline || settings.website.brandName}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-[240px] sm:h-[340px] object-cover"
                      />
                    </div>
                  ) : (
                    <AboutFlowchart
                      categories={categories}
                      centerLabel={about.flowchartCenterLabel || settings.website.brandName}
                      centerSublabel={about.flowchartCenterSublabel || 'One-Stop Partner'}
                      title={about.flowchartTitle || 'Complete Services Hub'}
                      subtitle={about.flowchartSubtitle || 'Every core category under one trusted contact'}
                      accentColor="#087BFF"
                      primaryColor="#061B50"
                    />
                  )}

                  {cardImg && (
                    <div className="hidden sm:flex items-center gap-4 rounded-2xl bg-gradient-to-r from-[#041238] via-[#061B50] to-[#0A3188] p-3 border border-[#087BFF]/40 shadow-md">
                      <img
                        src={cardImg}
                        alt={`${settings.website.brandName} official visiting card`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-28 h-[68px] rounded-xl object-cover border border-white/25 shrink-0"
                      />
                      <div className="min-w-0 text-white">
                        <p className="text-xs font-extrabold text-[#FFC928]">
                          Official Business Identity
                        </p>
                        <p className="text-xs text-blue-100 leading-snug mt-0.5 line-clamp-2">
                          {contact.address}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-6 space-y-4 text-left">
                  <div className="flex items-center gap-2.5">
                    <span className="h-[3px] w-8 rounded-full bg-[#FFC928]" aria-hidden="true" />
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#087BFF]">
                      {about.sectionLabel || 'About Our Company'}
                    </p>
                  </div>

                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#061B50] leading-tight">
                    <span className="text-[#E11D2A]">{settings.website.brandHighlight}</span>{' '}
                    <span>{settings.website.brandSecondary}</span>
                    {about.headline &&
                      !about.headline.toLowerCase().includes(settings.website.brandName.toLowerCase()) && (
                        <span className="block text-lg sm:text-xl font-bold text-[#087BFF] mt-1">
                          {about.headline}
                        </span>
                      )}
                  </h2>

                  <p className="text-sm sm:text-[15px] font-semibold text-slate-800 leading-relaxed">
                    {about.intro}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {about.description}
                  </p>

                  {about.businessHighlights && about.businessHighlights.length > 0 && (
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-1">
                      {about.businessHighlights.slice(0, 4).map((hl, i) => (
                        <div
                          key={i}
                          className="rounded-xl bg-gradient-to-br from-[#F4F8FF] to-white border border-[#DBE7FB] px-3.5 py-2.5 shadow-2xs"
                        >
                          <p className="text-[10.5px] font-semibold text-slate-500">{hl.label}</p>
                          <p className="text-xs sm:text-sm font-extrabold text-[#061B50] truncate mt-0.5">
                            {hl.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {about.whyChooseUs && about.whyChooseUs.length > 0 && (
                    <ul className="space-y-2 pt-1">
                      {about.whyChooseUs.slice(0, 4).map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="w-4 h-4 shrink-0 mt-0.5 text-[#087BFF]"
                            aria-hidden="true"
                          />
                          <span className="text-xs sm:text-sm font-medium text-slate-700 leading-snug">
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <Link
                      href="/about"
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-white font-bold text-xs sm:text-sm shadow-md hover:-translate-y-0.5 transition-all min-h-[44px]"
                      style={{
                        background: `linear-gradient(90deg, ${NAVY} 0%, ${ELECTRIC_BLUE} 100%)`,
                      }}
                    >
                      <span>{about.ctaText || 'Learn More About Us'}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <a
                      href={telHref}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#061B50] border border-[#DBE7FB] font-bold text-xs sm:text-sm transition-colors min-h-[44px]"
                    >
                      <Phone className="w-4 h-4 text-[#087BFF]" aria-hidden="true" />
                      <span>{contact.phoneDisplay}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      }

      case 'whyChooseUs':
        if (!home.showHighlightsStrip || home.highlights.length === 0) return null;
        return (
          <section
            key="whyChooseUs"
            id="why-choose-us"
            className="kp-scroll-anchor bg-white pb-8 sm:pb-12"
          >
            <div className="max-w-[1320px] mx-auto px-3 sm:px-6">
              <div
                className="rounded-2xl md:rounded-3xl p-5 sm:p-7 text-white shadow-[0_16px_34px_-14px_rgba(4,18,56,0.52)] border-b-4 relative overflow-hidden bg-gradient-to-r from-[#041238] via-[#062980] to-[#087BFF]"
                style={{ borderBottomColor: GOLD }}
              >
                <div className="text-center mb-5">
                  <h2 className="text-base sm:text-xl font-extrabold text-[#FFC928]">
                    Why Choose {settings.website.brandName}?
                  </h2>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:divide-x lg:divide-white/20">
                  {home.highlights.map((item, idx) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-start lg:justify-center gap-2.5 sm:gap-3 px-1 lg:px-4"
                    >
                      <div
                        className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0 ${
                          idx % 2 === 0
                            ? 'bg-[#FFC928]/20 text-[#FFC928]'
                            : 'bg-white/15 text-white'
                        }`}
                      >
                        <IconResolver name={item.icon} className="w-5 h-5 sm:w-6 sm:h-6" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-extrabold text-white leading-tight">
                          {item.title}
                        </p>
                        <p className="text-[11px] sm:text-xs text-blue-100 leading-tight mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );

      case 'gallery':
        if (home.showGallerySection === false) return null;
        return (
          <section
            key="gallery"
            id="gallery"
            className="kp-scroll-anchor bg-[#F4F8FF] border-y border-[#DBE7FB] py-8 sm:py-11"
          >
            <div className="max-w-[1320px] mx-auto px-3 sm:px-6">
              <SectionHeading
                title={home.galleryHeading || 'Our Gallery'}
                subtitle={home.gallerySubtitle || 'Selected work highlights from KP Services'}
                rightAction={
                  <Link
                    href="/gallery"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold text-white shadow-xs hover:opacity-90 whitespace-nowrap bg-[#087BFF]"
                  >
                    <span>View Full Gallery</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                }
              />

              {previewGallery.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#DBE7FB] p-6 text-center text-sm text-slate-600">
                  Gallery photos published from the Admin Panel will appear here.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-3.5">
                  {previewGallery.map((item, idx) => {
                    const img = safeImageSrc(item.image);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setLightboxItem(item)}
                        className={`group text-left bg-white rounded-xl sm:rounded-2xl overflow-hidden border border-[#DBE7FB] hover:border-[#087BFF] shadow-xs hover:shadow-md transition-all flex flex-col ${
                          idx === 5 ? 'lg:hidden xl:flex' : ''
                        }`}
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 relative">
                          {img && (
                            <img
                              src={img}
                              alt={item.title}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#061B50]/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-2">
                            <span className="w-7 h-7 rounded-full bg-white text-[#061B50] flex items-center justify-center shadow">
                              <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                            </span>
                          </div>
                        </div>
                        <div className="px-2.5 py-2">
                          <p className="text-[10px] font-semibold text-[#087BFF] truncate">
                            {item.category}
                          </p>
                          <p className="text-[11px] sm:text-xs font-bold text-[#061B50] truncate">
                            {item.title}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        );

      case 'offers':
        if (home.showOffersSection === false) return null;
        return (
          <section key="offers" id="offers" className="kp-scroll-anchor bg-white py-8 sm:py-11">
            <div className="max-w-[1320px] mx-auto px-3 sm:px-6">
              <SectionHeading
                title={home.offersHeading || 'Latest Offers'}
                subtitle={home.offersSubtitle || 'Current service packages & updates'}
              />

              {offers.length === 0 ? (
                <div className="rounded-2xl md:rounded-3xl bg-gradient-to-r from-[#FFFBEB] via-[#F4F8FF] to-[#EBF3FF] border border-[#CFE0FD] p-5 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-[#FFC928] text-[#061B50] flex items-center justify-center shadow-sm shrink-0">
                      <Tag className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold text-[#061B50]">
                        Ask Us About Current Service Packages
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                        Contact us directly on WhatsApp or visit the Offers page for active seasonal deals.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#16A34A] text-white text-xs sm:text-sm font-bold shadow-xs hover:bg-[#15803D] whitespace-nowrap min-h-[42px]"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Ask on WhatsApp</span>
                    </a>
                    <Link
                      href="/offers"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-white text-xs sm:text-sm font-bold shadow-xs whitespace-nowrap min-h-[42px] bg-[#061B50] hover:bg-[#087BFF] transition-colors"
                    >
                      <span>Offers Page</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {offers.slice(0, 6).map((offer) => {
                    const img = safeImageSrc(offer.image);
                    const offerWa = buildWhatsAppHref(contact, `Offer: ${offer.title}`);
                    return (
                      <article
                        key={offer.id}
                        className="bg-white rounded-2xl overflow-hidden border border-[#DBE7FB] kp-white-card flex flex-col"
                      >
                        {img && (
                          <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
                            <img
                              src={img}
                              alt={offer.title}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="p-4 sm:p-5 flex flex-col flex-1 gap-2">
                          {(offer.badgeText || offer.validUntil) && (
                            <p className="text-xs font-bold text-[#087BFF]">
                              {offer.badgeText}
                              {offer.badgeText && offer.validUntil ? ' · ' : ''}
                              {offer.validUntil ? `Valid until ${offer.validUntil}` : ''}
                            </p>
                          )}
                          <h3 className="text-base sm:text-lg font-extrabold text-[#061B50]">
                            {offer.title}
                          </h3>
                          {offer.description && (
                            <p className="text-xs sm:text-sm text-slate-600 flex-1">
                              {offer.description}
                            </p>
                          )}
                          <a
                            href={offerWa}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#16A34A] text-white text-xs font-bold hover:bg-[#15803D] min-h-[38px]"
                          >
                            <MessageCircle className="w-4 h-4" aria-hidden="true" />
                            <span>Enquire About This Offer</span>
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        );

      case 'reviews':
        if (home.showReviewsSection === false) return null;
        return (
          <section key="reviews" id="reviews" className="kp-scroll-anchor bg-white pb-8 sm:pb-11">
            <div className="max-w-[1320px] mx-auto px-3 sm:px-6">
              <div
                className="rounded-2xl md:rounded-3xl p-5 sm:p-8 text-white shadow-[0_14px_32px_-14px_rgba(4,18,56,0.48)] border-t-4 relative overflow-hidden bg-gradient-to-r from-[#041238] via-[#062980] to-[#087BFF]"
                style={{ borderTopColor: GOLD }}
              >
                <div className="text-center space-y-1 mb-5">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#FFC928]">
                    {home.reviewsHeading || 'Customer Reviews'}
                  </h2>
                  <p className="text-xs sm:text-sm text-blue-100">
                    {home.reviewsSubtitle || 'Real feedback published by our team'}
                  </p>
                </div>

                {reviews.length === 0 ? (
                  <div className="max-w-xl mx-auto rounded-2xl bg-white/10 border border-white/20 p-5 text-center space-y-3">
                    <Quote
                      className="w-6 h-6 text-[#FFC928] mx-auto opacity-90"
                      aria-hidden="true"
                    />
                    <p className="text-xs sm:text-sm text-white leading-relaxed">
                      Have we completed a service for you? Share your feedback directly on WhatsApp.
                    </p>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#16A34A] text-white text-xs font-bold hover:bg-[#15803D]"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Share Feedback on WhatsApp</span>
                    </a>
                  </div>
                ) : (
                  <div className="max-w-3xl mx-auto flex items-center gap-2.5 sm:gap-4">
                    {reviews.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setReviewIndex((i) => (i - 1 + reviews.length) % reviews.length)
                        }
                        aria-label="Previous review"
                        className="w-9 h-9 rounded-full bg-white/15 hover:bg-[#FFC928] hover:text-[#061B50] text-white flex items-center justify-center shrink-0 transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    )}

                    <div className="flex-1 rounded-2xl bg-white/10 border border-white/20 p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                      {activeReview.avatarUrl ? (
                        <img
                          src={safeImageSrc(activeReview.avatarUrl)}
                          alt={activeReview.customerName}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-full object-cover border-2 border-[#FFC928] shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-[#FFC928] text-[#061B50] font-extrabold text-lg flex items-center justify-center shrink-0 shadow">
                          {activeReview.customerName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center justify-center sm:justify-start gap-0.5">
                          {Array.from({ length: 5 }).map((_, s) => (
                            <Star
                              key={s}
                              className={`w-4 h-4 ${
                                s < activeReview.rating
                                  ? 'text-[#FFC928] fill-[#FFC928]'
                                  : 'text-white/30'
                              }`}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <p className="text-xs sm:text-sm text-white italic leading-relaxed">
                          &ldquo;{activeReview.comment}&rdquo;
                        </p>
                        <p className="text-xs font-bold text-[#FFC928]">
                          {activeReview.customerName}
                          {activeReview.roleOrLocation ? ` · ${activeReview.roleOrLocation}` : ''}
                          {activeReview.dateLabel ? ` · ${activeReview.dateLabel}` : ''}
                        </p>
                      </div>
                    </div>

                    {reviews.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setReviewIndex((i) => (i + 1) % reviews.length)}
                        aria-label="Next review"
                        className="w-9 h-9 rounded-full bg-white/15 hover:bg-[#FFC928] hover:text-[#061B50] text-white flex items-center justify-center shrink-0 transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        );

      case 'contact':
        if (!showContact) return null;
        return (
          <section
            key="contact"
            id="contact"
            className="kp-scroll-anchor bg-[#F4F8FF] border-t border-[#DBE7FB] py-8 sm:py-12"
          >
            <div className="max-w-[1320px] mx-auto px-3 sm:px-6">
              <SectionHeading
                title={home.contactHeading || 'Contact Us'}
                subtitle={
                  home.contactSubtitle || 'Call, WhatsApp, send an enquiry, or visit our shop'
                }
              />

              <div
                className={`grid grid-cols-1 gap-5 items-stretch ${
                  showMap ? 'lg:grid-cols-12' : 'max-w-3xl mx-auto'
                }`}
              >
                <div
                  className={`${
                    showMap ? 'lg:col-span-6' : ''
                  } bg-white rounded-2xl md:rounded-3xl border border-[#DBE7FB] shadow-xs p-5 sm:p-6 flex flex-col gap-5`}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <a
                      href={telHref}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F4F8FF] border border-[#DBE7FB] hover:border-[#087BFF] transition-colors"
                    >
                      <span className="w-9 h-9 rounded-lg bg-[#061B50] text-[#FFC928] flex items-center justify-center shrink-0">
                        <Phone className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold text-slate-500">Phone</p>
                        <p className="text-xs sm:text-sm font-extrabold text-[#061B50] truncate tabular-nums">
                          {contact.phoneDisplay}
                        </p>
                      </div>
                    </a>

                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F4F8FF] border border-[#DBE7FB] hover:border-[#16A34A] transition-colors"
                    >
                      <span className="w-9 h-9 rounded-lg bg-emerald-50 text-[#16A34A] flex items-center justify-center shrink-0">
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold text-slate-500">WhatsApp</p>
                        <p className="text-xs sm:text-sm font-extrabold text-[#16A34A] truncate">
                          Chat Directly
                        </p>
                      </div>
                    </a>

                    {contact.email && (
                      <a
                        href={`mailto:${contact.email}`}
                        className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F4F8FF] border border-[#DBE7FB] sm:col-span-2"
                      >
                        <span className="w-9 h-9 rounded-lg bg-blue-50 text-[#087BFF] flex items-center justify-center shrink-0">
                          <Mail className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-slate-800 break-all">
                          {contact.email}
                        </span>
                      </a>
                    )}

                    <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#F4F8FF] border border-[#DBE7FB] sm:col-span-2">
                      <span className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                        <MapPin className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold text-slate-500">Shop Address</p>
                        <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-snug">
                          {contact.address}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Quick Enquiry Form */}
                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    <h3 className="text-sm sm:text-base font-extrabold text-[#061B50]">
                      Send an Enquiry
                    </h3>

                    {qSuccess && (
                      <div
                        role="status"
                        className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 text-xs font-semibold text-emerald-900"
                      >
                        {qSuccess}
                      </div>
                    )}
                    {qError && (
                      <div
                        role="alert"
                        className="rounded-xl bg-red-50 border border-red-200 p-2.5 text-xs font-semibold text-red-800"
                      >
                        {qError}
                      </div>
                    )}

                    <form onSubmit={handleQuickEnquiry} className="space-y-2.5" noValidate>
                      <input
                        type="text"
                        name="website_hp"
                        tabIndex={-1}
                        autoComplete="off"
                        value={qHp}
                        onChange={(e) => setQHp(e.target.value)}
                        className="hidden"
                        aria-hidden="true"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          required
                          value={qName}
                          onChange={(e) => setQName(e.target.value)}
                          placeholder="Your Name *"
                          aria-label="Your Name"
                          className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#087BFF]"
                        />
                        <input
                          type="tel"
                          required
                          value={qMobile}
                          onChange={(e) => setQMobile(e.target.value)}
                          placeholder="Mobile Number *"
                          aria-label="Your Mobile Number"
                          className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#087BFF] tabular-nums"
                        />
                      </div>
                      <select
                        value={qService}
                        onChange={(e) => setQService(e.target.value)}
                        aria-label="Select Service"
                        className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#087BFF]"
                      >
                        <option value="General Enquiry">General Enquiry</option>
                        {services.map((s) => (
                          <option key={s.id} value={s.name}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                      <textarea
                        rows={2}
                        value={qMessage}
                        onChange={(e) => setQMessage(e.target.value)}
                        placeholder="How can we help you?"
                        aria-label="Your Message"
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#087BFF] resize-none"
                      />
                      <button
                        type="submit"
                        disabled={qSending}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-full text-white font-bold text-xs sm:text-sm shadow-sm hover:opacity-95 disabled:opacity-70 min-h-[42px] bg-gradient-to-r from-[#FF2A36] to-[#C8001A]"
                      >
                        {qSending ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                            <span>Sending...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" aria-hidden="true" />
                            <span>Send Enquiry</span>
                          </>
                        )}
                      </button>
                    </form>
                  </div>
                </div>

                {showMap && (
                  <div
                    id="location"
                    className="kp-scroll-anchor lg:col-span-6 bg-white rounded-2xl md:rounded-3xl border border-[#DBE7FB] shadow-xs overflow-hidden flex flex-col"
                  >
                    <div className="flex-1 min-h-[260px] sm:min-h-[340px] bg-slate-100">
                      {embedSrc ? (
                        <iframe
                          title="KP Services Location on Google Maps"
                          src={embedSrc}
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                          className="w-full h-full min-h-[260px] sm:min-h-[340px] border-0"
                        />
                      ) : (
                        <div className="w-full h-full min-h-[260px] flex flex-col items-center justify-center p-6 text-center text-slate-600 gap-2">
                          <MapPin className="w-8 h-8 text-[#087BFF]" />
                          <p className="text-sm font-bold text-[#061B50]">
                            {settings.website.brandName}
                          </p>
                          <p className="text-xs max-w-xs">{contact.address}</p>
                        </div>
                      )}
                    </div>
                    <div className="p-3.5 sm:p-4 bg-white border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#061B50] truncate">
                          Visit Our Shop
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {contact.address}
                        </p>
                      </div>
                      <a
                        href={mapsHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-white text-xs font-bold shadow-xs hover:opacity-90 whitespace-nowrap shrink-0 min-h-[38px]"
                        style={{ backgroundColor: NAVY }}
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#FFC928]" aria-hidden="true" />
                        <span>{maps.buttonText || 'Get Directions'}</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        );

      case 'maps':
        if (!showMap || showContact) return null;
        return (
          <section
            key="maps"
            id="location"
            className="kp-scroll-anchor bg-[#F4F8FF] py-8 sm:py-10"
          >
            <div className="max-w-[1320px] mx-auto px-3 sm:px-6">
              <div className="bg-white rounded-2xl border border-[#DBE7FB] shadow-xs overflow-hidden">
                <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100">
                  <div className="flex items-start gap-2.5">
                    <span className="w-9 h-9 rounded-lg bg-[#061B50] text-[#FFC928] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-base font-extrabold text-[#061B50]">
                        Visit Our Shop Location
                      </h2>
                      <p className="text-xs text-slate-600">
                        {maps.addressLabel || contact.address}
                      </p>
                    </div>
                  </div>
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-white text-xs font-bold whitespace-nowrap min-h-[40px] bg-[#087BFF]"
                  >
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{maps.buttonText || 'Get Directions'}</span>
                  </a>
                </div>
                {embedSrc && (
                  <div className="w-full h-[260px] sm:h-[320px] bg-slate-100">
                    <iframe
                      title="KP Services Location on Google Maps"
                      src={embedSrc}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="w-full h-full border-0"
                    />
                  </div>
                )}
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  }

  return (
    <div>
      {/* Dedicated Desktop + Mobile Reference-Matched Hero Banner */}
      <HomeHero data={data} animate={animate} />

      {/* Below-the-fold sections */}
      {effectiveOrder.map((key) => {
        const node = renderSection(key);
        if (!node) return null;
        if (!animate) return node;
        return (
          <motion.div
            key={`reveal-${key}`}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            {node}
          </motion.div>
        );
      })}

      {/* Gallery Lightbox Modal */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm p-3 sm:p-6 flex items-center justify-center"
            onClick={() => setLightboxItem(null)}
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.title}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="relative max-w-4xl w-full bg-[#061B50] rounded-2xl overflow-hidden shadow-2xl border border-white/15"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close image preview"
                className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-black/70 text-white hover:bg-[#087BFF] flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="max-h-[70vh] flex items-center justify-center bg-black">
                <img
                  src={safeImageSrc(lightboxItem.image)}
                  alt={lightboxItem.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[70vh] w-auto object-contain"
                />
              </div>
              <div className="p-4 sm:p-5 text-white">
                <p className="text-xs font-semibold text-[#FFC928]">{lightboxItem.category}</p>
                <h3 className="text-lg font-bold mt-0.5">{lightboxItem.title}</h3>
                {lightboxItem.caption && (
                  <p className="text-xs sm:text-sm text-slate-300 mt-1">{lightboxItem.caption}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
