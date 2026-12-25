'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowRight,
  ChevronDown,
  Home,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Send,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { buildTelHref, buildWhatsAppHref, safeHref } from '@/lib/helpers';
import type { PublicSitePayload } from '@/lib/types';
import { IconResolver } from './IconResolver';
import { KpLogo } from './KpLogo';
import { SocialIconLinks } from './SocialIcon';

export function SiteHeader({ data }: { data: PublicSitePayload }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);

  const { settings, categories } = data;
  const { website, header, logo, contact, social, navigation, animations } = settings;

  const enabledNav = [...navigation]
    .filter((item) => item.enabled)
    .sort((a, b) => a.order - b.order);

  const telHref = buildTelHref(contact.phoneTel || contact.phoneDisplay);
  const waHref = buildWhatsAppHref(contact);
  const allowShine =
    animations.enabled &&
    !animations.reduceMotion &&
    animations.logoShine &&
    (logo.animationEnabled ?? true);

  function isNavActive(href: string): boolean {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 w-full shadow-[0_6px_22px_-12px_rgba(6,27,80,0.32)]">
      {/* Top Royal Navy Info Bar (Desktop & Tablet — matches reference screenshot) */}
      <div className="hidden md:block w-full bg-gradient-to-r from-[#041238] via-[#061B50] to-[#0A3188] text-white text-[12px] lg:text-[12.5px] border-b border-white/10">
        <div className="max-w-[1340px] mx-auto px-4 lg:px-6 min-h-[36px] py-1.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 lg:gap-6 min-w-0">
            <span className="inline-flex items-center gap-1.5 min-w-0 text-white/95 font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#FFC928] shrink-0" aria-hidden="true" />
              <span className="truncate max-w-[300px] lg:max-w-[380px]">{contact.address}</span>
            </span>

            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 text-white hover:text-[#FFC928] font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-[#FFC928] shrink-0" aria-hidden="true" />
              <span>{contact.phoneDisplay}</span>
            </a>

            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="hidden lg:inline-flex items-center gap-1.5 text-white/95 hover:text-[#FFC928] font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="w-3.5 h-3.5 text-[#FFC928] shrink-0" aria-hidden="true" />
                <span>{contact.email}</span>
              </a>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-white/90 font-semibold whitespace-nowrap">Follow Us :</span>
            <SocialIconLinks links={social} size="sm" />
          </div>
        </div>
      </div>

      {/* Main White Header Bar */}
      <div className="w-full bg-white/98 backdrop-blur-md border-b border-[#DBE7FB]">
        <div className="max-w-[1340px] mx-auto px-3 sm:px-5 lg:px-6 h-[58px] sm:h-[66px] lg:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Lockup — KP Swoosh Logo + Divider + KP Services */}
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="group flex items-center gap-2 sm:gap-3 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087BFF] rounded-xl"
          >
            {logo.showMonogramBadge && (
              <KpLogo logo={logo} logoShine={allowShine} />
            )}
            <span
              className="h-7 sm:h-9 w-px bg-[#061B50]/20 shrink-0"
              aria-hidden="true"
            />
            <div className="leading-tight min-w-0">
              <div className="text-[20px] sm:text-[24px] lg:text-[26px] font-extrabold tracking-tight whitespace-nowrap flex items-baseline gap-1 leading-none">
                <span className="text-[#E11D2A]">{website.brandHighlight}</span>
                <span className="text-[#061B50]">{website.brandSecondary}</span>
              </div>
              {logo.showTaglineInHeader && website.tagline && (
                <p className="text-[10px] sm:text-[11px] font-semibold text-[#061B50]/85 whitespace-nowrap leading-none mt-1 max-w-[195px] sm:max-w-[260px] truncate">
                  {website.tagline}
                </p>
              )}
            </div>
          </Link>

          {/* Desktop Navigation — Single-Line Links, Real Page Routes */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1 xl:gap-2"
          >
            {enabledNav.map((item) => {
              const active = isNavActive(item.href);
              const isServicesDropdown = item.isDropdown && item.href === '/services';

              if (isServicesDropdown) {
                return (
                  <div
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => setServicesOpen(true)}
                    onMouseLeave={() => setServicesOpen(false)}
                  >
                    <div
                      className={`inline-flex items-center rounded-full transition-all duration-150 ${
                        active
                          ? 'bg-gradient-to-r from-[#0636A8] to-[#087BFF] text-white shadow-[0_6px_16px_-6px_rgba(8,123,255,0.65)]'
                          : 'text-[#061B50] hover:text-[#087BFF] hover:bg-[#EFF6FF]'
                      }`}
                    >
                      <Link
                        href="/services"
                        onClick={() => setServicesOpen(false)}
                        className="inline-flex items-center pl-4 pr-1.5 py-2 text-[14px] font-bold whitespace-nowrap shrink-0"
                      >
                        {item.label}
                      </Link>
                      <button
                        type="button"
                        aria-label="Toggle services categories menu"
                        aria-expanded={servicesOpen}
                        onClick={() => setServicesOpen((prev) => !prev)}
                        className="pr-3 pl-0.5 py-2 inline-flex items-center justify-center rounded-r-full"
                      >
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-150 ${
                            servicesOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <AnimatePresence>
                      {servicesOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          transition={{ duration: 0.16 }}
                          className="absolute left-0 top-full pt-2 w-72 z-50"
                        >
                          <div className="bg-white rounded-2xl shadow-[0_18px_40px_-14px_rgba(6,27,80,0.28)] border border-[#DBE7FB] p-2 overflow-hidden">
                            <Link
                              href="/services"
                              onClick={() => setServicesOpen(false)}
                              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold text-white mb-1 bg-gradient-to-r from-[#061B50] to-[#087BFF] hover:opacity-95 transition-opacity"
                            >
                              <span>Explore All Services</span>
                              <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </Link>
                            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                              {categories.map((cat) => (
                                <Link
                                  key={cat.id}
                                  href={`/services?category=${encodeURIComponent(cat.slug)}`}
                                  onClick={() => setServicesOpen(false)}
                                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold text-[#061B50] hover:bg-[#EFF6FF] hover:text-[#087BFF] transition-colors"
                                >
                                  <span
                                    className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-white shadow-xs"
                                    style={{ backgroundColor: cat.accentColor || '#087BFF' }}
                                  >
                                    <IconResolver name={cat.icon} className="w-4 h-4" />
                                  </span>
                                  <span className="truncate">{cat.name}</span>
                                </Link>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              const isExternal =
                item.href.startsWith('http://') || item.href.startsWith('https://');
              if (isExternal || item.openInNewTab) {
                return (
                  <a
                    key={item.id}
                    href={safeHref(item.href)}
                    target={item.openInNewTab ? '_blank' : undefined}
                    rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[14px] font-bold whitespace-nowrap shrink-0 text-[#061B50] hover:text-[#087BFF] hover:bg-[#EFF6FF] transition-all duration-150"
                  >
                    {item.label}
                  </a>
                );
              }

              return (
                <Link
                  key={item.id}
                  href={safeHref(item.href, '/')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[14px] font-bold whitespace-nowrap shrink-0 transition-all duration-150 ${
                    active
                      ? 'bg-gradient-to-r from-[#0636A8] to-[#087BFF] text-white shadow-[0_6px_16px_-6px_rgba(8,123,255,0.65)]'
                      : 'text-[#061B50] hover:text-[#087BFF] hover:bg-[#EFF6FF]'
                  }`}
                >
                  {item.href === '/' && (
                    <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Red Enquiry Button + Mobile Compact Hamburger */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={safeHref(header.enquiryButtonLink, '/contact')}
              className="hidden sm:inline-flex items-center gap-2 px-4 lg:px-5 py-2.5 rounded-full text-[13.5px] lg:text-[14px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(225,29,42,0.6)] hover:shadow-[0_12px_24px_-6px_rgba(225,29,42,0.72)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150 whitespace-nowrap shrink-0 bg-gradient-to-r from-[#FF2A36] to-[#C8001A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#E11D2A]"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{header.enquiryButtonText || 'Enquiry Now'}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#F0F6FF] hover:bg-[#DCEBFF] border border-[#CBE0FC] text-[#061B50] flex items-center justify-center shadow-xs active:scale-95 transition-all shrink-0"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden bg-white border-b border-[#CBE0FC] shadow-2xl overflow-hidden"
          >
            <div className="max-w-[1340px] mx-auto px-4 py-4 space-y-2 max-h-[76vh] overflow-y-auto">
              {enabledNav.map((item) => {
                const active = isNavActive(item.href);

                if (item.isDropdown && item.href === '/services') {
                  return (
                    <div key={item.id} className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Link
                          href="/services"
                          onClick={() => setMobileOpen(false)}
                          className={`flex-1 flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-bold min-h-[44px] ${
                            active
                              ? 'bg-gradient-to-r from-[#0636A8] to-[#087BFF] text-white'
                              : 'text-[#061B50] bg-[#F4F8FF]'
                          }`}
                        >
                          <span>{item.label}</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => setMobileServicesOpen((o) => !o)}
                          aria-label="Toggle service categories"
                          className="w-11 h-11 rounded-xl bg-[#EAF2FF] text-[#061B50] flex items-center justify-center shrink-0"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              mobileServicesOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </div>
                      {mobileServicesOpen && (
                        <div className="pl-3 space-y-1 pt-1">
                          <Link
                            href="/services"
                            onClick={() => setMobileOpen(false)}
                            className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-bold text-[#087BFF] bg-[#EFF6FF]"
                          >
                            <span>View All Services</span>
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                          {categories.map((cat) => (
                            <Link
                              key={cat.id}
                              href={`/services?category=${encodeURIComponent(cat.slug)}`}
                              onClick={() => setMobileOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#061B50] hover:bg-[#F4F8FF]"
                            >
                              <IconResolver
                                name={cat.icon}
                                className="w-4 h-4 text-[#087BFF]"
                              />
                              <span>{cat.name}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                const isExternal =
                  item.href.startsWith('http://') || item.href.startsWith('https://');
                if (isExternal || item.openInNewTab) {
                  return (
                    <a
                      key={item.id}
                      href={safeHref(item.href)}
                      target={item.openInNewTab ? '_blank' : undefined}
                      rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-bold min-h-[44px] text-[#061B50] bg-[#F4F8FF]"
                    >
                      <span>{item.label}</span>
                    </a>
                  );
                }

                return (
                  <Link
                    key={item.id}
                    href={safeHref(item.href, '/')}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-bold min-h-[44px] transition-colors ${
                      active
                        ? 'bg-gradient-to-r from-[#0636A8] to-[#087BFF] text-white'
                        : 'text-[#061B50] bg-[#F4F8FF] hover:bg-[#EAF2FF]'
                    }`}
                  >
                    {item.href === '/' && <Home className="w-4 h-4" aria-hidden="true" />}
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <div className="pt-3 mt-3 border-t border-slate-200 grid grid-cols-2 gap-2">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-[#16A34A] text-white text-sm font-bold min-h-[44px]"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={telHref}
                  className="inline-flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-gradient-to-r from-[#FF2A36] to-[#C8001A] text-white text-sm font-bold min-h-[44px]"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>{header.callButtonText || 'Call Now'}</span>
                </a>
              </div>

              <div className="pt-2 flex flex-col items-center gap-2 text-center">
                <p className="text-[11px] text-slate-600 flex items-center gap-1 justify-center">
                  <MapPin className="w-3.5 h-3.5 text-[#087BFF] shrink-0" aria-hidden="true" />
                  <span>{contact.address}</span>
                </p>
                <SocialIconLinks links={social} size="md" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
