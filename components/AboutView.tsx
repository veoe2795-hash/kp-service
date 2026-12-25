'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, Compass, Eye, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildTelHref, buildWhatsAppHref, safeImageSrc } from '@/lib/helpers';
import type { PublicSitePayload } from '@/lib/types';
import { AboutFlowchart } from './AboutFlowchart';

export function AboutView({ data }: { data: PublicSitePayload }) {
  const { settings } = data;
  const { about, contact, theme } = settings;

  const telHref = buildTelHref(contact.phoneTel || contact.phoneDisplay);
  const waHref = buildWhatsAppHref(contact);
  const cardImg = safeImageSrc(about.businessCardImage);
  const portfolioImg = safeImageSrc(about.portfolioImage);

  return (
    <div className="max-w-[1280px] mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-8">
      {/* Header Banner */}
      <section
        className="rounded-2xl md:rounded-3xl p-6 sm:p-10 text-white shadow-xl bg-gradient-to-r from-[#041238] via-[#062980] to-[#087BFF]"
      >
        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            {about.headline}
          </h1>
          <p className="text-base sm:text-lg text-[#FFC928] font-semibold">{about.intro}</p>
        </div>
      </section>

      {/* Main Intro + Official Business Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
          <h2 className="text-2xl font-extrabold text-[#0A0B26]">Who We Are</h2>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{about.description}</p>

          {about.businessHighlights.length > 0 && (
            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              {about.businessHighlights.map((hl, i) => (
                <div key={i} className="space-y-0.5">
                  <p className="text-xs font-medium text-slate-500">{hl.label}</p>
                  <p className="text-sm sm:text-base font-bold text-[#0A0B26]">{hl.value}</p>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-white text-sm font-bold shadow-md"
              style={{ backgroundColor: theme.buttonColor || '#E6007A' }}
            >
              <span>Explore Services</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <a
              href={telHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0A0B26] text-white text-sm font-bold"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>{contact.phoneDisplay}</span>
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] text-white text-sm font-bold"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        {about.showBusinessCardImage && cardImg && (
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
            <p className="text-xs font-bold text-slate-500">Official KP Services Business Card</p>
            <div className="rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
              <img
                src={cardImg}
                alt="KP Services official business card"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain"
              />
            </div>
            <div className="flex items-start gap-2 text-xs text-slate-600">
              <MapPin className="w-4 h-4 text-[#E6007A] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{contact.address}</span>
            </div>
          </div>
        )}
      </section>

      {/* Interactive Service Categories Flowchart */}
      <AboutFlowchart
        categories={data.categories}
        centerLabel={about.flowchartCenterLabel || settings.website.brandName}
        centerSublabel={about.flowchartCenterSublabel || 'One-Stop Partner'}
        title={about.flowchartTitle || 'Complete Services Hub'}
        subtitle={about.flowchartSubtitle || 'Every core category under one trusted contact'}
        accentColor={theme.accentColor || '#E6007A'}
        primaryColor={theme.primaryColor || '#0A1A3F'}
      />

      {/* Mission & Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm space-y-3">
          <div className="w-11 h-11 rounded-xl bg-[#E6007A]/10 text-[#E6007A] flex items-center justify-center">
            <Compass className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-extrabold text-[#0A0B26]">Our Mission</h2>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{about.mission}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm space-y-3">
          <div className="w-11 h-11 rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] flex items-center justify-center">
            <Eye className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-extrabold text-[#0A0B26]">Our Vision</h2>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{about.vision}</p>
        </div>
      </section>

      {/* Why Choose Us */}
      {about.whyChooseUs.length > 0 && (
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <h2 className="text-2xl font-extrabold text-[#0A0B26]">Why Choose KP Services</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {about.whyChooseUs.map((item, i) => (
              <div key={i} className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 className="w-5 h-5 text-[#E6007A] shrink-0 mt-0.5" aria-hidden="true" />
                <span className="text-sm font-medium text-slate-800">{item}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Portfolio Collage */}
      {portfolioImg && (
        <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-3">
          <h2 className="text-xl font-extrabold text-[#0A0B26]">Service Portfolio Visuals</h2>
          <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
            <img
              src={portfolioImg}
              alt="KP Services portfolio showcasing computers, CCTV, printers, interiors, fabrication, gates, and appliances"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-auto object-contain"
            />
          </div>
        </section>
      )}
    </div>
  );
}
