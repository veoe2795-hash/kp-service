'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Info,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { buildTelHref, buildWhatsAppHref, safeHref, safeImageSrc } from '@/lib/helpers';
import type { PublicSitePayload, ServiceItem } from '@/lib/types';
import { IconResolver } from './IconResolver';
import { ServiceCardImage } from './ServiceCardImage';

export function ServiceDetailView({
  data,
  service,
}: {
  data: PublicSitePayload;
  service: ServiceItem;
}) {
  const { settings, categories, services } = data;
  const { contact, about, maps } = settings;

  const category = categories.find((c) => c.id === service.categoryId);
  const allImages = Array.from(
    new Set(
      [service.image, ...(service.gallery || [])]
        .map((x) => safeImageSrc(x))
        .filter(Boolean)
    )
  );
  const [selectedImg, setSelectedImg] = useState(allImages[0] || '');

  const related = services
    .filter((s) => s.id !== service.id && s.categoryId === service.categoryId)
    .slice(0, 4);

  const fallbackRelated =
    related.length > 0
      ? related
      : services.filter((s) => s.id !== service.id).slice(0, 4);

  const telHref = buildTelHref(contact.phoneTel || contact.phoneDisplay);
  const waHref = buildWhatsAppHref(contact, service.name);
  const mapsHref = safeHref(maps.googleMapsLink, '#');
  const enqHref = safeHref(
    service.enquiryLink,
    `/contact?service=${encodeURIComponent(service.name)}`
  );

  const whyChoose =
    about.whyChooseUs && about.whyChooseUs.length > 0
      ? about.whyChooseUs
      : [
          'Experienced local support under one roof in Vasai (E)',
          'Transparent communication before work begins',
          'Direct call and WhatsApp enquiry access',
          'Reliable service for homes, shops, and offices',
        ];

  return (
    <div className="bg-[#F4F8FF]/60">
      <div className="max-w-[1320px] mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-7 sm:space-y-9">
        {/* Breadcrumb & Back to Services */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-600">
            <Link href="/" className="font-semibold hover:text-[#087BFF]">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <Link href="/services" className="font-semibold hover:text-[#087BFF]">
              Services
            </Link>
            {category && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <Link
                  href={`/services?category=${encodeURIComponent(category.slug)}`}
                  className="hover:text-[#087BFF]"
                >
                  {category.name}
                </Link>
              </>
            )}
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span className="font-bold text-[#061B50]">{service.name}</span>
          </nav>

          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#DBE7FB] hover:border-[#087BFF] text-[#061B50] hover:text-[#087BFF] text-xs sm:text-sm font-bold shadow-xs transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Services</span>
          </Link>
        </div>

        {/* Service Hero Banner */}
        <section className="rounded-2xl md:rounded-3xl overflow-hidden shadow-[0_16px_38px_-16px_rgba(4,18,56,0.45)] bg-gradient-to-r from-[#041238] via-[#062980] to-[#087BFF] text-white border border-white/20">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-center space-y-4">
              {category && (
                <p className="text-xs font-bold text-[#FFC928] tracking-wide">
                  {category.name}
                </p>
              )}
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight flex items-center gap-3 leading-tight text-balance">
                <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-[#FFC928] shrink-0">
                  <IconResolver name={service.icon} className="w-6 h-6" />
                </span>
                <span>{service.name}</span>
              </h1>
              <p className="text-sm sm:text-base text-blue-50 leading-relaxed max-w-xl">
                {service.shortDescription}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-[#22C55E] to-[#15803D] text-white font-bold text-sm shadow-md hover:-translate-y-0.5 transition-all whitespace-nowrap min-h-[44px]"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>WhatsApp Enquiry</span>
                </a>
                <a
                  href={telHref}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white text-[#061B50] font-bold text-sm shadow-md hover:bg-[#FFC928] transition-colors whitespace-nowrap min-h-[44px]"
                >
                  <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 relative bg-[#041238] min-h-[240px] sm:min-h-[300px]">
              <ServiceCardImage
                src={selectedImg}
                alt={service.name}
                icon={service.icon}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Optional Thumbnail Gallery */}
        {allImages.length > 1 && (
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
            {allImages.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedImg(img)}
                aria-label={`View image ${i + 1}`}
                className={`w-24 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                  selectedImg === img
                    ? 'border-[#087BFF] shadow-md'
                    : 'border-slate-200 opacity-80 hover:opacity-100'
                }`}
              >
                <img
                  src={img}
                  alt={`${service.name} preview ${i + 1}`}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </button>
            ))}
          </div>
        )}

        {/* Main Content Grid: Service Details + Contact Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            {/* Service Details & Benefits */}
            <div className="bg-white rounded-2xl border border-[#DBE7FB] p-6 sm:p-8 shadow-xs space-y-5">
              <div className="space-y-2.5">
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#061B50]">
                  About {service.name}
                </h2>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {service.fullDescription || service.shortDescription}
                </p>
              </div>

              {service.benefits.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <h3 className="text-lg font-extrabold text-[#061B50]">
                    Key Benefits &amp; Service Scope
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {service.benefits.map((b, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F4F8FF] border border-[#E2ECFC] text-sm text-slate-800 font-medium"
                      >
                        <CheckCircle2
                          className="w-4 h-4 text-[#087BFF] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {service.availableInfo && (
                <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-4 flex items-start gap-3 text-sm text-slate-800">
                  <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <p>{service.availableInfo}</p>
                </div>
              )}
            </div>

            {/* Why Choose KP Services */}
            <div className="bg-gradient-to-br from-[#061B50] to-[#0A3188] rounded-2xl p-6 sm:p-8 text-white shadow-md space-y-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-6 h-6 text-[#FFC928] shrink-0" aria-hidden="true" />
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  Why Choose <span className="text-[#FFC928]">KP Services?</span>
                </h2>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {whyChoose.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-blue-50 bg-white/10 border border-white/15 rounded-xl p-3"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-[#FFC928] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sticky Contact & Quick Action Sidebar */}
          <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-28">
            <div className="bg-white rounded-2xl border border-[#DBE7FB] p-6 shadow-xs space-y-4">
              <h2 className="text-lg font-extrabold text-[#061B50]">
                Book {service.name}
              </h2>
              <p className="text-sm text-slate-600">
                Contact KP Services directly for service availability, site visits, and clear estimates.
              </p>

              <div className="space-y-2.5">
                <Link
                  href={enqHref}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-white font-bold text-sm shadow-sm hover:opacity-95 transition-opacity bg-gradient-to-r from-[#FF2A36] to-[#C8001A] min-h-[44px]"
                >
                  <span>{service.buttonText || 'Send Enquiry Form'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-sm shadow-sm transition-colors min-h-[44px]"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp Enquiry</span>
                </a>

                <a
                  href={telHref}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#061B50] hover:bg-[#087BFF] text-white font-bold text-sm shadow-sm transition-colors min-h-[44px]"
                >
                  <Phone className="w-4 h-4 text-[#FFC928]" aria-hidden="true" />
                  <span className="tabular-nums">{contact.phoneDisplay}</span>
                </a>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#087BFF] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{contact.address}</span>
                </div>
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#087BFF] hover:underline"
                >
                  <span>Open in Google Maps →</span>
                </a>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Services */}
        {fallbackRelated.length > 0 && (
          <section className="space-y-4 pt-2">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#061B50]">
                Related Services
              </h2>
              <Link
                href="/services"
                className="text-sm font-bold text-[#087BFF] hover:text-[#061B50] whitespace-nowrap"
              >
                View All Services →
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {fallbackRelated.map((rel, idx) => (
                <Link
                  key={rel.id}
                  href={`/services/${rel.slug}`}
                  className="group rounded-2xl overflow-hidden bg-white border border-[#DBE7FB] kp-white-card flex flex-col"
                >
                  <div className="aspect-[16/10] bg-[#EAF2FF] overflow-hidden">
                    <ServiceCardImage
                      src={rel.image}
                      alt={rel.name}
                      icon={rel.icon}
                      fallbackSeed={idx + 2}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="px-3 py-2.5 text-center bg-gradient-to-r from-[#061B50] to-[#087BFF] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5">
                    <IconResolver name={rel.icon} className="w-3.5 h-3.5 text-[#FFC928] shrink-0" />
                    <span className="truncate">{rel.name}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
