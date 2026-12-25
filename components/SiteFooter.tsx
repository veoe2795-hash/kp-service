'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildTelHref, buildWhatsAppHref, safeHref } from '@/lib/helpers';
import type { PublicSitePayload } from '@/lib/types';
import { KpLogo } from './KpLogo';
import { SocialIconLinks } from './SocialIcon';

export function SiteFooter({ data }: { data: PublicSitePayload }) {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const { settings, services } = data;
  const { website, contact, social, maps, footer, logo, navigation, home, animations } =
    settings;

  const enabledNav = [...navigation]
    .filter((item) => item.enabled)
    .sort((a, b) => a.order - b.order);

  const popularServices = services.slice(0, 6);
  const telHref = buildTelHref(contact.phoneTel || contact.phoneDisplay);
  const waHref = buildWhatsAppHref(contact);
  const mapsHref = safeHref(maps.googleMapsLink, '#');
  const allowShine =
    animations.enabled &&
    !animations.reduceMotion &&
    animations.logoShine &&
    (logo.animationEnabled ?? true);

  return (
    <>
      {/* Quick Contact Strip on sub-pages */}
      {!isHome && home.showContactBar && (
        <section className="max-w-[1320px] mx-auto px-3 sm:px-6 pt-6 pb-8">
          <div className="bg-white rounded-3xl border border-[#DBE7FB] shadow-[0_10px_30px_-14px_rgba(6,27,80,0.18)] overflow-hidden grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 items-center">
            <div className="p-4 sm:p-5 lg:col-span-3 flex justify-center lg:justify-start">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-full bg-gradient-to-r from-[#22C55E] to-[#15803D] text-white font-bold text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all whitespace-nowrap"
              >
                <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>WhatsApp Enquiry</span>
              </a>
            </div>

            <div className="p-4 sm:p-5 lg:col-span-3 border-t md:border-t-0 md:border-l border-[#E6EFFC] flex items-center justify-center lg:justify-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#EFF6FF] flex items-center justify-center text-[#061B50] shrink-0">
                <Phone className="w-5 h-5 text-[#087BFF]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">Call Now</p>
                <a
                  href={telHref}
                  className="text-base sm:text-lg font-extrabold text-[#061B50] hover:text-[#087BFF] transition-colors whitespace-nowrap tabular-nums"
                >
                  {contact.phoneDisplay}
                </a>
              </div>
            </div>

            <div className="p-4 sm:p-5 lg:col-span-3 border-t lg:border-t-0 lg:border-l border-[#E6EFFC] flex items-center justify-center lg:justify-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#EFF6FF] flex items-center justify-center text-[#061B50] shrink-0">
                <MapPin className="w-5 h-5 text-[#E11D2A]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">Our Location</p>
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-bold text-[#061B50] hover:text-[#087BFF] transition-colors whitespace-nowrap"
                >
                  {maps.buttonText || 'View on Google Maps'}
                </a>
              </div>
            </div>

            <div className="p-4 sm:p-5 lg:col-span-3 h-full flex flex-col items-center justify-center gap-2 text-white bg-gradient-to-r from-[#061B50] to-[#0A3188]">
              <span className="text-xs font-bold tracking-wide text-[#FFC928]">Follow Us</span>
              <SocialIconLinks links={social} size="sm" />
            </div>
          </div>
        </section>
      )}

      {/* Main Royal Navy Footer */}
      <footer className="w-full text-slate-200 pb-20 md:pb-0 border-t-4 border-[#FFC928] bg-gradient-to-b from-[#061B50] via-[#041540] to-[#020B26] relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#087BFF]/20 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#087BFF]/15 blur-3xl pointer-events-none"
        />

        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 sm:py-12 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            {/* Brand column */}
            <div className="space-y-4">
              <Link href="/" className="inline-flex items-center gap-3 group">
                <KpLogo logo={logo} size="md" variant="dark" logoShine={allowShine} />
                <div>
                  <div className="text-xl font-extrabold tracking-tight flex items-baseline gap-1">
                    <span className="text-[#FF3D47]">{website.brandHighlight}</span>
                    <span className="text-white">{website.brandSecondary}</span>
                  </div>
                  <p className="text-xs text-[#FFC928] font-medium">{website.tagline}</p>
                </div>
              </Link>
              <p className="text-sm text-slate-300/95 leading-relaxed max-w-xs">
                {footer.brandIntro}
              </p>
            </div>

            {/* Quick Links — all real working routes */}
            <div>
              <h3 className="text-sm font-bold text-[#FFC928] mb-3.5">Quick Links</h3>
              <ul className="space-y-2 text-sm">
                {enabledNav.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={safeHref(item.href, '/')}
                      className="text-slate-200 hover:text-[#FFC928] transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Popular Services */}
            <div>
              <h3 className="text-sm font-bold text-[#FFC928] mb-3.5">Our Services</h3>
              <ul className="space-y-2 text-sm">
                {popularServices.map((svc) => (
                  <li key={svc.id}>
                    <Link
                      href={`/services/${svc.slug}`}
                      className="text-slate-200 hover:text-[#FFC928] transition-colors"
                    >
                      {svc.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/services"
                    className="text-[#5FB2FF] font-bold hover:text-[#FFC928] transition-colors"
                  >
                    View All Services →
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact & Follow Us */}
            <div className="space-y-3 text-sm">
              <h3 className="text-sm font-bold text-[#FFC928] mb-3.5">Contact Us</h3>
              <div className="flex items-start gap-2.5 text-slate-200">
                <MapPin className="w-4 h-4 text-[#FFC928] shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-relaxed">{contact.address}</span>
              </div>
              <a
                href={telHref}
                className="flex items-center gap-2.5 text-white hover:text-[#FFC928] transition-colors font-semibold tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#FFC928] shrink-0" aria-hidden="true" />
                <span>{contact.phoneDisplay}</span>
              </a>
              {contact.email && (
                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center gap-2.5 text-slate-200 hover:text-[#FFC928] transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-[#FFC928] shrink-0" aria-hidden="true" />
                  <span>{contact.email}</span>
                </a>
              )}
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-white hover:text-[#4ADE80] transition-colors font-semibold"
              >
                <MessageCircle className="w-4 h-4 text-[#22C55E] shrink-0" aria-hidden="true" />
                <span>WhatsApp Enquiry</span>
              </a>
              <div className="pt-2">
                <SocialIconLinks links={social} size="sm" />
              </div>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="mt-10 pt-5 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-300">
            <p className="text-center sm:text-left">{footer.copyrightText}</p>
            <div className="flex items-center gap-4">
              {footer.showAdminLink && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-slate-200 hover:text-[#FFC928] transition-colors font-semibold"
                >
                  <Lock className="w-3.5 h-3.5 text-[#FFC928]" aria-hidden="true" />
                  <span>{footer.adminLinkLabel || 'Admin Panel'}</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Compact Sticky Bottom Action Bar (56px) */}
      <nav
        aria-label="Quick contact actions"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#041238]/96 backdrop-blur-md border-t border-[#087BFF]/45 grid grid-cols-3 shadow-[0_-6px_20px_rgba(4,18,56,0.28)]"
      >
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-0.5 text-white text-[11px] font-bold active:bg-white/10"
        >
          <MessageCircle className="w-4 h-4 text-[#22C55E]" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
        <a
          href={telHref}
          className="flex flex-col items-center justify-center gap-0.5 text-white text-[11px] font-bold border-x border-white/15 active:bg-white/10"
        >
          <Phone className="w-4 h-4 text-[#FFC928]" aria-hidden="true" />
          <span>Call Now</span>
        </a>
        <a
          href={mapsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-0.5 text-white text-[11px] font-bold active:bg-white/10"
        >
          <MapPin className="w-4 h-4 text-[#5FB2FF]" aria-hidden="true" />
          <span>Maps</span>
        </a>
      </nav>
    </>
  );
}
