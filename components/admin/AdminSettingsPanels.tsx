'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react';
import { AVAILABLE_ICON_NAMES } from '@/components/IconResolver';
import { KpLogo } from '@/components/KpLogo';
import { createId, DEFAULT_HOME_SECTION_ORDER, THEME_PRESETS } from '@/lib/helpers';
import type { HomeSectionKey, NavItem, SiteSettings, SocialLink, ThemeSettings } from '@/lib/types';
import {
  type AdminDataPayload,
  ImageUploadField,
  InputField,
  SectionCard,
  TextareaField,
  type ToastState,
  ToggleField,
} from './AdminShared';

interface SettingsProps {
  sectionKey: string;
  data: AdminDataPayload;
  token: string;
  onRefresh: () => Promise<void>;
  onNotify: (t: ToastState) => void;
}

function SaveBar({ saving, onClick }: { saving: boolean; onClick: () => void }) {
  return (
    <div className="pt-3 border-t border-slate-100 flex justify-end">
      <button
        type="button"
        disabled={saving}
        onClick={onClick}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#061B50] hover:bg-[#087BFF] text-white text-sm font-bold shadow-md transition-colors disabled:opacity-60"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? 'Saving...' : 'Save & Publish Live'}</span>
      </button>
    </div>
  );
}

export function SettingsPanels({ sectionKey, data, token, onRefresh, onNotify }: SettingsProps) {
  const [settings, setSettings] = useState<SiteSettings>(() =>
    JSON.parse(JSON.stringify(data.settings)) as SiteSettings
  );
  const [saving, setSaving] = useState(false);

  // Account password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState(data.username);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  async function saveSection<K extends keyof SiteSettings>(section: K, value: SiteSettings[K]) {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ section, value }),
      });
      const json = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        onNotify({ type: 'error', message: json.error || 'Failed to save changes.' });
        return;
      }
      await onRefresh();
      onNotify({ type: 'success', message: json.message || 'Changes saved and published live!' });
    } finally {
      setSaving(false);
    }
  }

  if (sectionKey === 'website') {
    const w = settings.website;
    return (
      <SectionCard title="Website Settings" description="Global brand identity and search engine metadata.">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField label="Brand Name" value={w.brandName} onChange={(v) => setSettings({ ...settings, website: { ...w, brandName: v } })} />
          <InputField label="Short Tagline" value={w.tagline} onChange={(v) => setSettings({ ...settings, website: { ...w, tagline: v } })} />
          <InputField label="Brand Highlight Word (Red)" value={w.brandHighlight} onChange={(v) => setSettings({ ...settings, website: { ...w, brandHighlight: v } })} />
          <InputField label="Brand Secondary Word" value={w.brandSecondary} onChange={(v) => setSettings({ ...settings, website: { ...w, brandSecondary: v } })} />
        </div>
        <InputField label="SEO Title" value={w.seoTitle} onChange={(v) => setSettings({ ...settings, website: { ...w, seoTitle: v } })} />
        <TextareaField label="SEO Meta Description" value={w.seoDescription} onChange={(v) => setSettings({ ...settings, website: { ...w, seoDescription: v } })} />
        <SaveBar saving={saving} onClick={() => saveSection('website', settings.website)} />
      </SectionCard>
    );
  }

  if (sectionKey === 'header') {
    const h = settings.header;
    return (
      <SectionCard title="Header Settings" description="Control top announcement bar, Call Now label, and Enquiry button.">
        <ToggleField
          label="Show Top Announcement Bar"
          description="Display the dark top bar with offer text, Call Now phone, and social icons."
          checked={h.announcementEnabled}
          onChange={(v) => setSettings({ ...settings, header: { ...h, announcementEnabled: v } })}
        />
        <InputField label="Announcement Text" value={h.announcementText} onChange={(v) => setSettings({ ...settings, header: { ...h, announcementText: v } })} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <InputField label="Call Button Label" value={h.callButtonText} onChange={(v) => setSettings({ ...settings, header: { ...h, callButtonText: v } })} />
          <InputField label="Enquiry Button Label" value={h.enquiryButtonText} onChange={(v) => setSettings({ ...settings, header: { ...h, enquiryButtonText: v } })} />
          <InputField label="Enquiry Button Link" value={h.enquiryButtonLink} onChange={(v) => setSettings({ ...settings, header: { ...h, enquiryButtonLink: v } })} />
        </div>
        <SaveBar saving={saving} onClick={() => saveSection('header', settings.header)} />
      </SectionCard>
    );
  }

  if (sectionKey === 'logo') {
    const l = settings.logo;
    return (
      <SectionCard title="Logo Settings" description="Upload a custom brand logo or customize the animated circular KP gold emblem.">
        <div className="p-4 rounded-xl border border-slate-200 bg-[#041238] flex items-center justify-center gap-4">
          <KpLogo
            logo={l}
            logoShine={l.animationEnabled ?? true}
          />
          <div className="text-left">
            <p className="text-lg font-extrabold text-white">
              <span className="text-[#FFC928]">{settings.website.brandHighlight}</span>{' '}
              {settings.website.brandSecondary}
            </p>
            <p className="text-xs text-slate-300">Live preview ({l.size || 'md'} · {l.animationStyle || 'shine'})</p>
          </div>
        </div>
        <ImageUploadField
          label="Custom Logo Image (replaces KP emblem if set)"
          value={l.customLogoUrl}
          onChange={(url) => setSettings({ ...settings, logo: { ...l, customLogoUrl: url } })}
          token={token}
          onNotify={onNotify}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <InputField label="Emblem Monogram" value={l.monogram} onChange={(v) => setSettings({ ...settings, logo: { ...l, monogram: v } })} />
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Logo Size</label>
            <select
              value={l.size || 'md'}
              onChange={(e) => setSettings({ ...settings, logo: { ...l, size: e.target.value as 'sm' | 'md' | 'lg' } })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
            >
              <option value="sm">Compact (Small)</option>
              <option value="md">Standard (Medium)</option>
              <option value="lg">Prominent (Large)</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Header Position</label>
            <select
              value={l.position || 'left'}
              onChange={(e) => setSettings({ ...settings, logo: { ...l, position: e.target.value as 'left' | 'center' } })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
            >
              <option value="left">Left (Default)</option>
              <option value="center">Center</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Animation Style</label>
            <select
              value={l.animationStyle || 'shine'}
              onChange={(e) => setSettings({ ...settings, logo: { ...l, animationStyle: e.target.value as 'shine' | 'glow' | 'float' | 'none' } })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
            >
              <option value="shine">Golden Shine Sweep</option>
              <option value="glow">Soft Glowing Border</option>
              <option value="float">Gentle Float</option>
              <option value="none">No Animation</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <ToggleField label="Show Logo Badge" checked={l.showMonogramBadge} onChange={(v) => setSettings({ ...settings, logo: { ...l, showMonogramBadge: v } })} />
          <ToggleField label="Show Tagline in Header" checked={l.showTaglineInHeader} onChange={(v) => setSettings({ ...settings, logo: { ...l, showTaglineInHeader: v } })} />
          <ToggleField label="Enable Logo Animation" checked={l.animationEnabled ?? true} onChange={(v) => setSettings({ ...settings, logo: { ...l, animationEnabled: v } })} />
        </div>
        <SaveBar saving={saving} onClick={() => saveSection('logo', settings.logo)} />
      </SectionCard>
    );
  }

  if (sectionKey === 'home') {
    const h = settings.home;
    const SECTION_LABELS: Record<HomeSectionKey, string> = {
      categories: 'Service Categories Strip',
      services: 'Popular Services Grid',
      about: 'About KP Services',
      whyChooseUs: 'Why Choose Us Bar',
      gallery: 'Our Work / Gallery',
      offers: 'Latest Offers',
      reviews: 'Customer Reviews',
      contact: 'Contact Us & Enquiry Form',
      maps: 'Google Maps Embed (1 Map only)',
    };
    const currentOrder: HomeSectionKey[] =
      h.sectionOrder && h.sectionOrder.length > 0
        ? h.sectionOrder
        : [...DEFAULT_HOME_SECTION_ORDER];

    const moveSection = (idx: number, dir: -1 | 1) => {
      const target = idx + dir;
      if (target < 0 || target >= currentOrder.length) return;
      const next = [...currentOrder];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      setSettings({ ...settings, home: { ...h, sectionOrder: next } });
    };

    const isSectionOn = (key: HomeSectionKey): boolean => {
      switch (key) {
        case 'categories': return h.showCategoryStrip;
        case 'services': return h.showFeaturedServices;
        case 'about': return h.showAboutSection ?? true;
        case 'whyChooseUs': return h.showHighlightsStrip;
        case 'gallery': return h.showGallerySection ?? true;
        case 'offers': return h.showOffersSection ?? true;
        case 'reviews': return h.showReviewsSection ?? true;
        case 'contact': return h.showContactSection ?? true;
        case 'maps': return h.showMapsSection ?? true;
      }
    };

    const toggleSection = (key: HomeSectionKey, nextVal: boolean) => {
      const patch: Partial<typeof h> = {};
      if (key === 'categories') patch.showCategoryStrip = nextVal;
      if (key === 'services') patch.showFeaturedServices = nextVal;
      if (key === 'about') patch.showAboutSection = nextVal;
      if (key === 'whyChooseUs') patch.showHighlightsStrip = nextVal;
      if (key === 'gallery') patch.showGallerySection = nextVal;
      if (key === 'offers') patch.showOffersSection = nextVal;
      if (key === 'reviews') patch.showReviewsSection = nextVal;
      if (key === 'contact') patch.showContactSection = nextVal;
      if (key === 'maps') patch.showMapsSection = nextVal;
      setSettings({ ...settings, home: { ...h, ...patch } });
    };

    return (
      <SectionCard
        title="Home Page Settings, Visibility & Order"
        description="Turn any Home Page section ON or OFF without deleting its data, rearrange section order, and edit section headings."
      >
        <div className="space-y-2.5">
          <h3 className="text-sm font-extrabold text-[#0A0B26]">Home Page Sections (ON/OFF & Reorder)</h3>
          <div className="space-y-2">
            {currentOrder.map((key, idx) => {
              const on = isSectionOn(key);
              return (
                <div
                  key={key}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/70"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-mono font-bold text-slate-500 w-5">{idx + 1}.</span>
                    <span className="text-sm font-bold text-slate-900 truncate">{SECTION_LABELS[key]}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleSection(key, !on)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                        on ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'
                      }`}
                    >
                      {on ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40"
                      title="Move section up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, 1)}
                      disabled={idx === currentOrder.length - 1}
                      className="p-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40"
                      title="Move section down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <InputField label="Services Strip / Heading" value={h.servicesHeading} onChange={(v) => setSettings({ ...settings, home: { ...h, servicesHeading: v } })} />
          <InputField label="View All Button Label" value={h.viewAllButtonText} onChange={(v) => setSettings({ ...settings, home: { ...h, viewAllButtonText: v } })} />
          <InputField label="Gallery Heading" value={h.galleryHeading || 'Our Gallery'} onChange={(v) => setSettings({ ...settings, home: { ...h, galleryHeading: v } })} />
          <InputField label="Gallery Subtitle" value={h.gallerySubtitle || ''} onChange={(v) => setSettings({ ...settings, home: { ...h, gallerySubtitle: v } })} />
          <InputField label="Offers Heading" value={h.offersHeading || 'Latest Offers'} onChange={(v) => setSettings({ ...settings, home: { ...h, offersHeading: v } })} />
          <InputField label="Offers Subtitle" value={h.offersSubtitle || ''} onChange={(v) => setSettings({ ...settings, home: { ...h, offersSubtitle: v } })} />
          <InputField label="Reviews Heading" value={h.reviewsHeading || 'What Our Clients Say'} onChange={(v) => setSettings({ ...settings, home: { ...h, reviewsHeading: v } })} />
          <InputField label="Reviews Subtitle" value={h.reviewsSubtitle || ''} onChange={(v) => setSettings({ ...settings, home: { ...h, reviewsSubtitle: v } })} />
          <InputField label="Contact Heading" value={h.contactHeading || 'Contact Us'} onChange={(v) => setSettings({ ...settings, home: { ...h, contactHeading: v } })} />
          <InputField label="Contact Subtitle" value={h.contactSubtitle || ''} onChange={(v) => setSettings({ ...settings, home: { ...h, contactSubtitle: v } })} />
        </div>

        <TextareaField label="Popular Services Intro Copy" value={h.servicesDescription} onChange={(v) => setSettings({ ...settings, home: { ...h, servicesDescription: v } })} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Max Popular Services on Desktop"
            type="number"
            value={h.maxFeaturedServices}
            onChange={(v) => setSettings({ ...settings, home: { ...h, maxFeaturedServices: Number(v) || 8 } })}
          />
          <InputField
            label="Initial Service Cards on Mobile"
            type="number"
            value={h.mobileServiceLimit ?? 3}
            onChange={(v) =>
              setSettings({
                ...settings,
                home: { ...h, mobileServiceLimit: Math.max(2, Math.min(6, Number(v) || 3)) },
              })
            }
            help="Default is 3 cards followed by a View All Services button."
          />
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-3">
          <h3 className="text-sm font-extrabold text-[#061B50]">Promotional Announcement Bar (Below Hero)</h3>
          <ToggleField
            label="Show Promotional Strip"
            description="Display a slim Royal Navy & Gold highlight bar right below the homepage hero banner."
            checked={Boolean(h.promoBannerEnabled)}
            onChange={(v) => setSettings({ ...settings, home: { ...h, promoBannerEnabled: v } })}
          />
          <InputField
            label="Promotional Message"
            value={h.promoBannerText || ''}
            onChange={(v) => setSettings({ ...settings, home: { ...h, promoBannerText: v } })}
            placeholder="Example: Book Computer Repair or CCTV Inspection today in Vasai (E)!"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Promo Button Text"
              value={h.promoBannerButtonText || 'Explore Offers'}
              onChange={(v) => setSettings({ ...settings, home: { ...h, promoBannerButtonText: v } })}
            />
            <InputField
              label="Promo Button Link"
              value={h.promoBannerLink || '/offers'}
              onChange={(v) => setSettings({ ...settings, home: { ...h, promoBannerLink: v } })}
            />
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <h3 className="text-sm font-extrabold text-[#0A0B26]">Why Choose Us Bar Items</h3>
          {h.highlights.map((hl, idx) => (
            <div key={hl.id} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/70">
              <InputField
                label={`Title ${idx + 1}`}
                value={hl.title}
                onChange={(v) => {
                  const next = [...h.highlights];
                  next[idx] = { ...hl, title: v };
                  setSettings({ ...settings, home: { ...h, highlights: next } });
                }}
              />
              <InputField
                label="Subtitle"
                value={hl.subtitle}
                onChange={(v) => {
                  const next = [...h.highlights];
                  next[idx] = { ...hl, subtitle: v };
                  setSettings({ ...settings, home: { ...h, highlights: next } });
                }}
              />
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Icon</label>
                <select
                  value={hl.icon}
                  onChange={(e) => {
                    const next = [...h.highlights];
                    next[idx] = { ...hl, icon: e.target.value };
                    setSettings({ ...settings, home: { ...h, highlights: next } });
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                >
                  {AVAILABLE_ICON_NAMES.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
        <SaveBar saving={saving} onClick={() => saveSection('home', settings.home)} />
      </SectionCard>
    );
  }

  if (sectionKey === 'banner') {
    const b = settings.banner;
    return (
      <SectionCard title="Hero Banner Settings" description="Edit all hero headings, trust badge, images, CTA buttons, side keywords, and hero service strip visibility.">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField label="Red Brand Highlight Word" value={b.titleHighlight} onChange={(v) => setSettings({ ...settings, banner: { ...b, titleHighlight: v } })} />
          <InputField label="Primary Brand Word" value={b.titleWhite} onChange={(v) => setSettings({ ...settings, banner: { ...b, titleWhite: v } })} />
          <InputField label="Capsule Subheadline Part 1" value={b.subtitleLine1} onChange={(v) => setSettings({ ...settings, banner: { ...b, subtitleLine1: v } })} />
          <InputField label="Capsule Subheadline Gold Highlight" value={b.subtitleHighlight} onChange={(v) => setSettings({ ...settings, banner: { ...b, subtitleHighlight: v } })} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField label="Top Eyebrow Tagline" value={b.rightCallout} onChange={(v) => setSettings({ ...settings, banner: { ...b, rightCallout: v } })} />
          <InputField label="Supporting Line Below Pill" value={b.badgeText} onChange={(v) => setSettings({ ...settings, banner: { ...b, badgeText: v } })} />
        </div>
        <InputField
          label="Bottom Italic Tagline"
          value={b.taglineLine || 'Your Satisfaction, Our Priority'}
          onChange={(v) => setSettings({ ...settings, banner: { ...b, taglineLine: v } })}
          help="The last word is highlighted in brand red."
        />
        <TextareaField
          label="Short Banner Introduction (optional)"
          rows={2}
          value={b.introText || ''}
          onChange={(v) => setSettings({ ...settings, banner: { ...b, introText: v } })}
          placeholder="Concise line describing KP Services..."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextareaField
            label="Checkmark Bullets (one per line)"
            rows={3}
            value={b.bullets.join('\n')}
            onChange={(v) => setSettings({ ...settings, banner: { ...b, bullets: v.split('\n').map((s) => s.trim()).filter(Boolean) } })}
          />
          <TextareaField
            label="Desktop Right-Side Keywords (max 3, one per line)"
            rows={3}
            value={(b.sideKeywords || ['Repair', 'Design', 'Support']).join('\n')}
            onChange={(v) => setSettings({ ...settings, banner: { ...b, sideKeywords: v.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 3) } })}
          />
        </div>
        <div className="pt-2 border-t border-slate-100 space-y-3">
          <h3 className="text-sm font-extrabold text-[#061B50]">Trusted Service Badge & Hero Service Cards</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ToggleField
              label="Show Trusted Badge"
              checked={b.showTrustBadge !== false}
              onChange={(v) => setSettings({ ...settings, banner: { ...b, showTrustBadge: v } })}
            />
            <ToggleField
              label="Show Hero Service Strip"
              description="Auto-pulls from your published Services (3 cards on mobile, up to 12 on desktop)."
              checked={b.showHeroServiceStrip !== false}
              onChange={(v) => setSettings({ ...settings, banner: { ...b, showHeroServiceStrip: v } })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Trust Badge Title"
              value={b.trustBadgeTitle || 'Trusted Service'}
              onChange={(v) => setSettings({ ...settings, banner: { ...b, trustBadgeTitle: v } })}
            />
            <InputField
              label="Trust Badge Subtitle"
              value={b.trustBadgeSubtitle ?? 'Vasai (E)'}
              onChange={(v) => setSettings({ ...settings, banner: { ...b, trustBadgeSubtitle: v } })}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField label="Primary CTA Text" value={b.primaryCtaText} onChange={(v) => setSettings({ ...settings, banner: { ...b, primaryCtaText: v } })} />
          <InputField label="Primary CTA Link" value={b.primaryCtaLink} onChange={(v) => setSettings({ ...settings, banner: { ...b, primaryCtaLink: v } })} />
          <InputField label="Secondary CTA Text" value={b.secondaryCtaText} onChange={(v) => setSettings({ ...settings, banner: { ...b, secondaryCtaText: v } })} />
          <InputField label="Secondary CTA Link" value={b.secondaryCtaLink} onChange={(v) => setSettings({ ...settings, banner: { ...b, secondaryCtaLink: v } })} />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700">Banner Gradient Theme</label>
          <select
            value={b.gradientPreset}
            onChange={(e) => setSettings({ ...settings, banner: { ...b, gradientPreset: e.target.value as SiteSettings['banner']['gradientPreset'] } })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
          >
            <option value="white-light">Crisp White & Royal Blue (Recommended)</option>
            <option value="royal-magenta">Royal Navy & Electric Blue</option>
            <option value="deep-electric">Deep Electric Blue & Cyan</option>
            <option value="midnight-gold">Midnight Navy & Gold</option>
            <option value="cyber-indigo">Indigo & Royal Blue</option>
          </select>
        </div>
        <ImageUploadField label="Desktop Banner Image" value={b.desktopImage} onChange={(url) => setSettings({ ...settings, banner: { ...b, desktopImage: url } })} token={token} onNotify={onNotify} />
        <ImageUploadField label="Mobile Banner Image (optional override)" value={b.mobileImage} onChange={(url) => setSettings({ ...settings, banner: { ...b, mobileImage: url } })} token={token} onNotify={onNotify} />
        <SaveBar saving={saving} onClick={() => saveSection('banner', settings.banner)} />
      </SectionCard>
    );
  }

  if (sectionKey === 'about') {
    const a = settings.about;
    return (
      <SectionCard title="About Us Page & Homepage Section" description="Edit company overview, highlight cards, mission, vision, Why Choose Us bullets, and About visuals.">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <InputField label="Section Eyebrow Label" value={a.sectionLabel || 'About Our Company'} onChange={(v) => setSettings({ ...settings, about: { ...a, sectionLabel: v } })} />
          <InputField label="Headline" value={a.headline} onChange={(v) => setSettings({ ...settings, about: { ...a, headline: v } })} />
          <InputField label="CTA Button Label" value={a.ctaText || 'Learn More About Us'} onChange={(v) => setSettings({ ...settings, about: { ...a, ctaText: v } })} />
        </div>
        <TextareaField label="Short Intro" rows={2} value={a.intro} onChange={(v) => setSettings({ ...settings, about: { ...a, intro: v } })} />
        <TextareaField label="Company Description" rows={4} value={a.description} onChange={(v) => setSettings({ ...settings, about: { ...a, description: v } })} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextareaField label="Mission" rows={3} value={a.mission} onChange={(v) => setSettings({ ...settings, about: { ...a, mission: v } })} />
          <TextareaField label="Vision" rows={3} value={a.vision} onChange={(v) => setSettings({ ...settings, about: { ...a, vision: v } })} />
        </div>

        <div className="pt-2 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-[#061B50]">Key Highlight Cards (Shown on Home & About)</h3>
            <button
              type="button"
              onClick={() =>
                setSettings({
                  ...settings,
                  about: {
                    ...a,
                    businessHighlights: [...(a.businessHighlights || []), { label: 'New Highlight', value: 'Details' }],
                  },
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#061B50] text-white text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Card</span>
            </button>
          </div>
          <div className="space-y-2">
            {(a.businessHighlights || []).map((hl, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end p-3 rounded-xl border border-slate-200 bg-slate-50/70">
                <div className="sm:col-span-5">
                  <InputField
                    label={`Label ${idx + 1}`}
                    value={hl.label}
                    onChange={(v) => {
                      const next = [...a.businessHighlights];
                      next[idx] = { ...hl, label: v };
                      setSettings({ ...settings, about: { ...a, businessHighlights: next } });
                    }}
                  />
                </div>
                <div className="sm:col-span-6">
                  <InputField
                    label="Value"
                    value={hl.value}
                    onChange={(v) => {
                      const next = [...a.businessHighlights];
                      next[idx] = { ...hl, value: v };
                      setSettings({ ...settings, about: { ...a, businessHighlights: next } });
                    }}
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end pb-1">
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        about: { ...a, businessHighlights: a.businessHighlights.filter((_, i) => i !== idx) },
                      })
                    }
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                    title="Delete highlight"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <TextareaField
          label="Why Choose Us (one per line)"
          rows={4}
          value={a.whyChooseUs.join('\n')}
          onChange={(v) => setSettings({ ...settings, about: { ...a, whyChooseUs: v.split('\n').map((s) => s.trim()).filter(Boolean) } })}
        />
        <div className="pt-2 border-t border-slate-100 space-y-3">
          <h3 className="text-sm font-extrabold text-[#061B50]">About Flowchart Diagram Labels</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField label="Diagram Heading" value={a.flowchartTitle || 'Complete Services Hub'} onChange={(v) => setSettings({ ...settings, about: { ...a, flowchartTitle: v } })} />
            <InputField label="Diagram Subtitle" value={a.flowchartSubtitle || ''} onChange={(v) => setSettings({ ...settings, about: { ...a, flowchartSubtitle: v } })} />
            <InputField label="Center Hub Title" value={a.flowchartCenterLabel || 'KP Services'} onChange={(v) => setSettings({ ...settings, about: { ...a, flowchartCenterLabel: v } })} />
            <InputField label="Center Hub Sublabel" value={a.flowchartCenterSublabel || 'One-Stop Partner'} onChange={(v) => setSettings({ ...settings, about: { ...a, flowchartCenterSublabel: v } })} />
          </div>
        </div>
        <ImageUploadField
          label="Homepage About Us Image (optional — replaces flowchart diagram on Home)"
          value={a.homeImage || ''}
          onChange={(url) => setSettings({ ...settings, about: { ...a, homeImage: url } })}
          token={token}
          onNotify={onNotify}
        />
        <ToggleField label="Show Official Business Card Image" checked={a.showBusinessCardImage} onChange={(v) => setSettings({ ...settings, about: { ...a, showBusinessCardImage: v } })} />
        <ImageUploadField label="Business Card Image" value={a.businessCardImage} onChange={(url) => setSettings({ ...settings, about: { ...a, businessCardImage: url } })} token={token} onNotify={onNotify} />
        <ImageUploadField label="Portfolio Overview Image" value={a.portfolioImage} onChange={(url) => setSettings({ ...settings, about: { ...a, portfolioImage: url } })} token={token} onNotify={onNotify} />
        <SaveBar saving={saving} onClick={() => saveSection('about', settings.about)} />
      </SectionCard>
    );
  }

  if (sectionKey === 'contact') {
    const c = settings.contact;
    return (
      <SectionCard title="Contact Details & WhatsApp" description="Configure phone number, WhatsApp number, pre-filled enquiry messages, address, and email.">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <InputField label="Display Phone Number" value={c.phoneDisplay} onChange={(v) => setSettings({ ...settings, contact: { ...c, phoneDisplay: v } })} />
          <InputField label="Tel Link Number" value={c.phoneTel} onChange={(v) => setSettings({ ...settings, contact: { ...c, phoneTel: v } })} help="Example: +918421118455" />
          <InputField label="WhatsApp Number (intl digits)" value={c.whatsappNumber} onChange={(v) => setSettings({ ...settings, contact: { ...c, whatsappNumber: v } })} help="Example: 918421118455" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField label="Email Address (optional)" value={c.email} onChange={(v) => setSettings({ ...settings, contact: { ...c, email: v } })} />
          <InputField label="Shop Hours / Availability" value={c.workingHours} onChange={(v) => setSettings({ ...settings, contact: { ...c, workingHours: v } })} />
        </div>
        <TextareaField label="Business Address" rows={2} value={c.address} onChange={(v) => setSettings({ ...settings, contact: { ...c, address: v } })} />
        <TextareaField label="Default WhatsApp Message" rows={2} value={c.whatsappDefaultMessage} onChange={(v) => setSettings({ ...settings, contact: { ...c, whatsappDefaultMessage: v } })} />
        <TextareaField
          label="Service-Specific WhatsApp Template"
          rows={2}
          value={c.whatsappServiceMessageTemplate}
          onChange={(v) => setSettings({ ...settings, contact: { ...c, whatsappServiceMessageTemplate: v } })}
          help="Use {{service}} as the placeholder for the service name."
        />
        <SaveBar saving={saving} onClick={() => saveSection('contact', settings.contact)} />
      </SectionCard>
    );
  }

  if (sectionKey === 'social') {
    const updateItem = (idx: number, patch: Partial<SocialLink>) => {
      const next = [...settings.social];
      next[idx] = { ...next[idx], ...patch };
      setSettings({ ...settings, social: next });
    };
    const move = (idx: number, dir: -1 | 1) => {
      const target = idx + dir;
      if (target < 0 || target >= settings.social.length) return;
      const next = [...settings.social];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      setSettings({ ...settings, social: next.map((x, i) => ({ ...x, order: i + 1 })) });
    };
    return (
      <SectionCard
        title="Social Media Links"
        description="Manage Facebook, Instagram, YouTube, WhatsApp, Google Business Profile, and custom links."
        action={
          <button
            type="button"
            onClick={() =>
              setSettings({
                ...settings,
                social: [
                  ...settings.social,
                  { id: createId('soc'), platform: 'custom', label: 'New Link', url: '', enabled: true, order: settings.social.length + 1 },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A0B26] text-white text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            <span>Add Link</span>
          </button>
        }
      >
        <div className="space-y-3">
          {settings.social.map((item, idx) => (
            <div key={item.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-2 space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Platform</label>
                <select
                  value={item.platform}
                  onChange={(e) => updateItem(idx, { platform: e.target.value as SocialLink['platform'] })}
                  className="w-full px-2.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold"
                >
                  <option value="facebook">Facebook</option>
                  <option value="instagram">Instagram</option>
                  <option value="youtube">YouTube</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="google">Google</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="x">X / Twitter</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <InputField label="Label" value={item.label} onChange={(v) => updateItem(idx, { label: v })} />
              </div>
              <div className="md:col-span-4">
                <InputField label="URL" value={item.url} onChange={(v) => updateItem(idx, { url: v })} placeholder="https://..." />
              </div>
              <div className="md:col-span-3 flex items-center justify-end gap-1.5 pb-1">
                <button
                  type="button"
                  onClick={() => updateItem(idx, { enabled: !item.enabled })}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold ${item.enabled ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'}`}
                >
                  {item.enabled ? 'ON' : 'OFF'}
                </button>
                <button type="button" onClick={() => move(idx, -1)} className="p-1.5 rounded-lg border border-slate-300 bg-white" title="Move up">
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => move(idx, 1)} className="p-1.5 rounded-lg border border-slate-300 bg-white" title="Move down">
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, social: settings.social.filter((_, i) => i !== idx) })}
                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
        <SaveBar saving={saving} onClick={() => saveSection('social', settings.social)} />
      </SectionCard>
    );
  }

  if (sectionKey === 'maps') {
    const m = settings.maps;
    return (
      <SectionCard title="Google Maps Settings" description="Configure your shop address, directions link, and Google Maps embed URL.">
        <TextareaField label="Address Label" rows={2} value={m.addressLabel} onChange={(v) => setSettings({ ...settings, maps: { ...m, addressLabel: v } })} />
        <InputField label="Location Button Text" value={m.buttonText} onChange={(v) => setSettings({ ...settings, maps: { ...m, buttonText: v } })} />
        <InputField label="Google Maps Share / Directions URL" value={m.googleMapsLink} onChange={(v) => setSettings({ ...settings, maps: { ...m, googleMapsLink: v } })} placeholder="https://www.google.com/maps/..." />
        <TextareaField
          label="Google Maps Embed URL (https://maps.google.com/...)"
          rows={2}
          value={m.embedUrl}
          onChange={(v) => setSettings({ ...settings, maps: { ...m, embedUrl: v } })}
          help="Only official Google Maps HTTPS embed URLs are permitted for security."
        />
        <SaveBar saving={saving} onClick={() => saveSection('maps', settings.maps)} />
      </SectionCard>
    );
  }

  if (sectionKey === 'theme') {
    const t = settings.theme;
    const applyPreset = (key: ThemeSettings['preset']) => {
      setSettings({ ...settings, theme: { ...t, ...THEME_PRESETS[key].values } });
    };
    const colorRow: { key: keyof ThemeSettings; label: string }[] = [
      { key: 'primaryColor', label: 'Primary Color' },
      { key: 'secondaryColor', label: 'Secondary Color' },
      { key: 'accentColor', label: 'Accent Color' },
      { key: 'buttonColor', label: 'Button Color' },
      { key: 'borderColor', label: 'Card Glow / Border' },
      { key: 'backgroundColor', label: 'Page Background' },
      { key: 'cardBackground', label: 'Card Background' },
      { key: 'textColor', label: 'Body Text Color' },
      { key: 'headerBackground', label: 'Header Background' },
      { key: 'footerBackground', label: 'Footer & Top Bar' },
    ];
    return (
      <SectionCard title="Theme & Colours" description="Customize presets, colors, font family, border radius, and card styles across the live website.">
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-700">Quick Presets</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(THEME_PRESETS) as ThemeSettings['preset'][]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => applyPreset(key)}
                className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors ${
                  t.preset === key
                    ? 'bg-[#061B50] text-white border-[#061B50]'
                    : 'bg-white text-slate-700 border-slate-300 hover:border-[#087BFF]'
                }`}
              >
                {THEME_PRESETS[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {colorRow.map((item) => (
            <div key={item.key} className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-700">{item.label}</label>
              <div className="flex items-center gap-2 p-1.5 rounded-xl border border-slate-300 bg-white">
                <input
                  type="color"
                  value={String(t[item.key])}
                  onChange={(e) => setSettings({ ...settings, theme: { ...t, [item.key]: e.target.value } })}
                  className="w-7 h-7 rounded cursor-pointer border-0"
                />
                <span className="text-[11px] font-mono text-slate-700 uppercase">{String(t[item.key])}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Font Family</label>
            <select
              value={t.fontFamily}
              onChange={(e) => setSettings({ ...settings, theme: { ...t, fontFamily: e.target.value as ThemeSettings['fontFamily'] } })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
            >
              <option value="outfit">Outfit (Modern Geometric)</option>
              <option value="jakarta">Plus Jakarta Sans</option>
              <option value="manrope">Manrope</option>
              <option value="dm-sans">DM Sans</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Card Style</label>
            <select
              value={t.cardStyle}
              onChange={(e) => setSettings({ ...settings, theme: { ...t, cardStyle: e.target.value as ThemeSettings['cardStyle'] } })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
            >
              <option value="glow">Glowing Border (Reference)</option>
              <option value="bordered">Crisp Bordered</option>
              <option value="clean">Minimal Clean</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Border Radius</label>
            <select
              value={t.borderRadius}
              onChange={(e) => setSettings({ ...settings, theme: { ...t, borderRadius: e.target.value as ThemeSettings['borderRadius'] } })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
            >
              <option value="rounded">Rounded</option>
              <option value="soft">Soft</option>
              <option value="sharp">Sharp</option>
            </select>
          </div>
        </div>
        <SaveBar saving={saving} onClick={() => saveSection('theme', settings.theme)} />
      </SectionCard>
    );
  }

  if (sectionKey === 'animations') {
    const an = settings.animations;
    return (
      <SectionCard title="Animations & Effects" description="Control entrance animations, logo shine sweep, and reduced motion accessibility.">
        <ToggleField label="Enable Animations" checked={an.enabled} onChange={(v) => setSettings({ ...settings, animations: { ...an, enabled: v } })} />
        <ToggleField label="KP Logo Gentle Shine Effect" checked={an.logoShine} onChange={(v) => setSettings({ ...settings, animations: { ...an, logoShine: v } })} />
        <ToggleField label="Force Reduce Motion (Accessibility)" checked={an.reduceMotion} onChange={(v) => setSettings({ ...settings, animations: { ...an, reduceMotion: v } })} />
        <div className="space-y-1.5 max-w-xs">
          <label className="block text-xs font-bold text-slate-700">Animation Style</label>
          <select
            value={an.style}
            onChange={(e) => setSettings({ ...settings, animations: { ...an, style: e.target.value as SiteSettings['animations']['style'] } })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
          >
            <option value="smooth">Smooth (Recommended)</option>
            <option value="dynamic">Dynamic</option>
            <option value="minimal">Minimal</option>
          </select>
        </div>
        <SaveBar saving={saving} onClick={() => saveSection('animations', settings.animations)} />
      </SectionCard>
    );
  }

  if (sectionKey === 'navigation') {
    const updateNav = (idx: number, patch: Partial<NavItem>) => {
      const next = [...settings.navigation];
      next[idx] = { ...next[idx], ...patch };
      setSettings({ ...settings, navigation: next });
    };
    const move = (idx: number, dir: -1 | 1) => {
      const target = idx + dir;
      if (target < 0 || target >= settings.navigation.length) return;
      const next = [...settings.navigation];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      setSettings({ ...settings, navigation: next.map((x, i) => ({ ...x, order: i + 1 })) });
    };
    return (
      <SectionCard
        title="Navigation & Tabs Control"
        description="Turn any menu tab ON or OFF. Disabled tabs are hidden on desktop & mobile and gently blocked from direct access without deleting saved content."
        action={
          <button
            type="button"
            onClick={() =>
              setSettings({
                ...settings,
                navigation: [
                  ...settings.navigation,
                  { id: createId('nav'), label: 'Custom Link', href: '/services', enabled: true, order: settings.navigation.length + 1, isSystem: false },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A0B26] text-white text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            <span>Add Custom Tab</span>
          </button>
        }
      >
        <div className="space-y-3">
          {settings.navigation.map((item, idx) => (
            <div key={item.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-4">
                <InputField label="Menu Label" value={item.label} onChange={(v) => updateNav(idx, { label: v })} />
              </div>
              <div className="md:col-span-4">
                <InputField label="URL" value={item.href} onChange={(v) => updateNav(idx, { href: v })} />
              </div>
              <div className="md:col-span-4 flex items-center justify-end gap-1.5 pb-1">
                <button
                  type="button"
                  onClick={() => updateNav(idx, { enabled: !item.enabled })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${item.enabled ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'}`}
                >
                  {item.enabled ? 'ON' : 'OFF'}
                </button>
                <button type="button" onClick={() => move(idx, -1)} className="p-1.5 rounded-lg border border-slate-300 bg-white" title="Move up">
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => move(idx, 1)} className="p-1.5 rounded-lg border border-slate-300 bg-white" title="Move down">
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                {!item.isSystem && (
                  <button
                    type="button"
                    onClick={() => setSettings({ ...settings, navigation: settings.navigation.filter((_, i) => i !== idx) })}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                    title="Delete custom item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        <SaveBar saving={saving} onClick={() => saveSection('navigation', settings.navigation)} />
      </SectionCard>
    );
  }

  if (sectionKey === 'footer') {
    const f = settings.footer;
    return (
      <SectionCard title="Footer Settings" description="Edit footer introduction, copyright text, and visibility of the public Admin Panel link.">
        <TextareaField label="Brand Introduction" rows={3} value={f.brandIntro} onChange={(v) => setSettings({ ...settings, footer: { ...f, brandIntro: v } })} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField label="Copyright Text" value={f.copyrightText} onChange={(v) => setSettings({ ...settings, footer: { ...f, copyrightText: v } })} />
          <InputField label="Admin Link Label" value={f.adminLinkLabel} onChange={(v) => setSettings({ ...settings, footer: { ...f, adminLinkLabel: v } })} />
        </div>
        <ToggleField
          label="Show Admin Panel Link in Footer"
          description="Default is ON. When OFF, the footer link is hidden, while /admin remains securely accessible via direct URL and login."
          checked={f.showAdminLink}
          onChange={(v) => setSettings({ ...settings, footer: { ...f, showAdminLink: v } })}
        />
        <SaveBar saving={saving} onClick={() => saveSection('footer', settings.footer)} />
      </SectionCard>
    );
  }

  // Admin Account Settings
  async function handleChangePassword() {
    if (!currentPassword || newPassword.length < 8) {
      onNotify({ type: 'error', message: 'Enter your current password and a new password (min 8 chars).' });
      return;
    }
    if (newPassword !== confirmPassword) {
      onNotify({ type: 'error', message: 'New password and confirmation do not match.' });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ currentPassword, newUsername, newPassword }),
      });
      const json = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        onNotify({ type: 'error', message: json.error || 'Could not update credentials.' });
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onNotify({ type: 'success', message: json.message || 'Admin credentials updated.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <SectionCard title="Admin Account Settings" description="Manage your Admin username and password. Passwords are stored securely with scrypt hashing.">
      {data.envConfigured ? (
        <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 text-sm text-blue-900">
          Admin credentials are currently managed by the server environment variables (<code className="font-mono">ADMIN_USERNAME</code> and <code className="font-mono">ADMIN_PASSWORD</code>). Update them in your hosting environment settings to rotate the password.
        </div>
      ) : (
        <div className="max-w-md space-y-4">
          <InputField label="Username" value={newUsername} onChange={setNewUsername} />
          <InputField label="Current Password" type="password" value={currentPassword} onChange={setCurrentPassword} />
          <InputField label="New Password (min 8 characters)" type="password" value={newPassword} onChange={setNewPassword} />
          <InputField label="Confirm New Password" type="password" value={confirmPassword} onChange={setConfirmPassword} />
          <button
            type="button"
            disabled={saving}
            onClick={handleChangePassword}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A0B26] text-white text-sm font-bold hover:bg-[#1D4ED8]"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Updating...' : 'Update Password'}</span>
          </button>
        </div>
      )}

      <div className="pt-4 border-t border-slate-100 text-xs text-slate-600 space-y-1">
        <p className="font-bold text-slate-800">Storage & Railway Persistence</p>
        <p>All changes save directly to the server database file (<code className="font-mono">DATA_DIR/kp-services-db.json</code>) and uploaded media files store in <code className="font-mono">UPLOAD_DIR</code>. Mount a persistent Railway volume to preserve data across redeployments.</p>
      </div>
    </SectionCard>
  );
}
