'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, MessageCircle, Send } from 'lucide-react';
import { buildWhatsAppHref } from '@/lib/helpers';
import type { ContactSettings, ServiceItem } from '@/lib/types';

export function EnquiryForm({
  services,
  contact,
  defaultService = '',
  sourcePage = 'contact',
  accentColor = '#E6007A',
}: {
  services: ServiceItem[];
  contact: ContactSettings;
  defaultService?: string;
  sourcePage?: string;
  accentColor?: string;
}) {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [serviceName, setServiceName] = useState(defaultService || (services[0]?.name ?? 'General Enquiry'));
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState<{ message: string; time?: string } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (mobile.replace(/[^\d]/g, '').length < 8) {
      setError('Please enter a valid mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const matched = services.find((s) => s.name === serviceName);
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          serviceId: matched?.id || '',
          serviceName,
          message: message.trim(),
          sourcePage,
          website_hp: honeypot,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string; message?: string; createdAtIST?: string };
      if (!res.ok) {
        setError(json.error || 'Could not submit enquiry. Please try again.');
        return;
      }
      setSuccess({
        message: json.message || 'Thank you! Your enquiry has been saved.',
        time: json.createdAtIST,
      });
      setFullName('');
      setMobile('');
      setEmail('');
      setMessage('');
    } catch {
      setError('Network error. Please call or WhatsApp us directly if the issue persists.');
    } finally {
      setSubmitting(false);
    }
  }

  const waHref = buildWhatsAppHref(contact, serviceName);

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Hidden honeypot for spam bots */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website_hp">Leave blank</label>
        <input
          id="website_hp"
          name="website_hp"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {success && (
        <div
          role="status"
          className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-emerald-900 flex items-start gap-3"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm space-y-1">
            <p className="font-semibold">{success.message}</p>
            {success.time && <p className="text-xs text-emerald-700">Recorded at {success.time}</p>}
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-name" className="block text-sm font-semibold text-slate-800 mb-1.5">
            Full Name *
          </label>
          <input
            id="enq-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Enter your name"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#E6007A] focus:border-transparent"
          />
        </div>
        <div>
          <label htmlFor="enq-mobile" className="block text-sm font-semibold text-slate-800 mb-1.5">
            Mobile Number *
          </label>
          <input
            id="enq-mobile"
            type="tel"
            required
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="e.g. 9876543210"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#E6007A] focus:border-transparent tabular-nums"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-email" className="block text-sm font-semibold text-slate-800 mb-1.5">
            Email Address
          </label>
          <input
            id="enq-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Optional email address"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#E6007A] focus:border-transparent"
          />
        </div>
        <div>
          <label htmlFor="enq-service" className="block text-sm font-semibold text-slate-800 mb-1.5">
            Select Service *
          </label>
          <select
            id="enq-service"
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#E6007A] focus:border-transparent"
          >
            <option value="General Enquiry">General Enquiry</option>
            {services.map((svc) => (
              <option key={svc.id} value={svc.name}>
                {svc.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="enq-message" className="block text-sm font-semibold text-slate-800 mb-1.5">
          Message / Requirement
        </label>
        <textarea
          id="enq-message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your requirement, device issue, or preferred call time..."
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#E6007A] focus:border-transparent resize-y"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-white font-bold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-70"
          style={{ backgroundColor: accentColor }}
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Submitting...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Submit Enquiry</span>
            </>
          )}
        </button>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#25D366] text-white font-bold text-sm shadow-md hover:bg-[#1FB858] transition-colors whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>WhatsApp Instead</span>
        </a>
      </div>
    </form>
  );
}
