'use client';

import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildTelHref, buildWhatsAppHref, safeEmbedUrl, safeHref } from '@/lib/helpers';
import type { PublicSitePayload } from '@/lib/types';
import { EnquiryForm } from './EnquiryForm';
import { SocialIconLinks } from './SocialIcon';

export function ContactView({
  data,
  defaultService = '',
}: {
  data: PublicSitePayload;
  defaultService?: string;
}) {
  const { settings, services } = data;
  const { contact, maps, social, theme } = settings;

  const telHref = buildTelHref(contact.phoneTel || contact.phoneDisplay);
  const waHref = buildWhatsAppHref(contact, defaultService || undefined);
  const mapsHref = safeHref(maps.googleMapsLink, '#');
  const embedSrc = safeEmbedUrl(maps.embedUrl);

  return (
    <div className="max-w-[1280px] mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-8">
      <div
        className="rounded-2xl md:rounded-3xl p-6 sm:p-10 text-white shadow-xl bg-gradient-to-r from-[#041238] via-[#062980] to-[#087BFF]"
      >
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          Contact <span className="text-[#FFC928]">KP Services</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-100 mt-2 max-w-2xl">
          Send an enquiry, call us directly, or message on WhatsApp. Every enquiry is recorded with timestamp in IST.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Enquiry Form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A0B26]">Send an Enquiry</h2>
          <p className="text-sm text-slate-600">
            Select your service and share your contact details. Our team will get back to you promptly.
          </p>
          <EnquiryForm
            services={services}
            contact={contact}
            defaultService={defaultService}
            sourcePage="contact"
            accentColor={theme.buttonColor || '#E6007A'}
          />
        </div>

        {/* Contact Info Card */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-xl font-extrabold text-[#0A0B26]">Direct Contact Details</h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E6007A]/10 text-[#E6007A] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Phone</p>
                  <a
                    href={telHref}
                    className="text-base font-extrabold text-[#0A0B26] hover:text-[#E6007A] tabular-nums"
                  >
                    {contact.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#25D366]/15 text-[#16A34A] flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">WhatsApp</p>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-bold text-[#16A34A] hover:underline"
                  >
                    Chat on WhatsApp →
                  </a>
                </div>
              </div>

              {contact.email && (
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Email</p>
                    <a href={`mailto:${contact.email}`} className="text-sm font-bold text-[#0A0B26] hover:underline">
                      {contact.email}
                    </a>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-slate-500">Shop Address</p>
                  <p className="text-sm font-semibold text-slate-800 leading-relaxed">{contact.address}</p>
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] hover:underline pt-0.5"
                  >
                    <span>{maps.buttonText || 'Get Directions on Google Maps'}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {contact.workingHours && (
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Availability</p>
                    <p className="text-sm text-slate-700">{contact.workingHours}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-500">Social Links</span>
              <SocialIconLinks links={social} size="sm" />
            </div>
          </div>

          {/* Google Maps Embed */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            {embedSrc ? (
              <iframe
                src={embedSrc}
                title="KP Services Location Map"
                className="w-full h-60 border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="p-6 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-800">{maps.addressLabel || contact.address}</p>
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#E6007A] hover:underline"
                >
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  <span>{maps.buttonText || 'View on Google Maps'}</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
