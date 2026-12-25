'use client';

import Link from 'next/link';
import { CalendarDays, MessageCircle, Phone, Tag } from 'lucide-react';
import { buildTelHref, buildWhatsAppHref, safeImageSrc } from '@/lib/helpers';
import type { PublicSitePayload } from '@/lib/types';

export function OffersView({ data }: { data: PublicSitePayload }) {
  const { offers, settings } = data;
  const { contact, theme } = settings;
  const telHref = buildTelHref(contact.phoneTel || contact.phoneDisplay);
  const waHref = buildWhatsAppHref(contact, 'Current Offers');

  return (
    <div className="max-w-[1280px] mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-6">
      <div
        className="rounded-2xl md:rounded-3xl p-6 sm:p-10 text-white shadow-xl bg-gradient-to-r from-[#041238] via-[#062980] to-[#087BFF]"
      >
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          Current <span className="text-[#FFC928]">Offers</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-100 mt-2 max-w-2xl">
          Seasonal announcements and active offers published directly by KP Services.
        </p>
      </div>

      {offers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#E6007A]/10 text-[#E6007A] flex items-center justify-center mx-auto">
            <Tag className="w-7 h-7" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-extrabold text-[#0A0B26]">No Active Offers Right Now</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Call or WhatsApp KP Services directly to check current availability and service estimates. Any published promotions will appear here automatically.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] text-white text-sm font-bold shadow-md"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Ask on WhatsApp</span>
            </a>
            <a
              href={telHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0A0B26] text-white text-sm font-bold shadow-md"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Call {contact.phoneDisplay}</span>
            </a>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-white text-sm font-bold shadow-md"
              style={{ backgroundColor: theme.buttonColor || '#E6007A' }}
            >
              <span>Browse All Services</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {offers.map((offer) => {
            const img = safeImageSrc(offer.image);
            return (
              <article
                key={offer.id}
                className="bg-white rounded-2xl overflow-hidden border-2 border-[#FF4DA6]/50 kp-glow-card flex flex-col"
              >
                {img && (
                  <div className="aspect-[16/10] bg-slate-900 overflow-hidden">
                    <img
                      src={img}
                      alt={offer.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-5 flex flex-col flex-1 gap-3">
                  {offer.badgeText && (
                    <p className="text-xs font-extrabold text-[#E6007A]">{offer.badgeText}</p>
                  )}
                  <h2 className="text-xl font-extrabold text-[#0A0B26]">{offer.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed flex-1">{offer.description}</p>
                  {offer.validUntil && (
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Valid until {offer.validUntil}</span>
                    </p>
                  )}
                  <a
                    href={buildWhatsAppHref(contact, offer.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] text-white text-sm font-bold hover:bg-[#1FB858] transition-colors mt-1"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Enquire About Offer</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
