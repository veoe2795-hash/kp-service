import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { mutateDb } from '@/lib/db';
import { safeEmbedUrl, safeHref, safeImageSrc } from '@/lib/helpers';
import type { SiteSettings } from '@/lib/types';

export const dynamic = 'force-dynamic';

const ALLOWED_SECTIONS = new Set<keyof SiteSettings>([
  'website',
  'header',
  'logo',
  'banner',
  'home',
  'about',
  'contact',
  'social',
  'maps',
  'theme',
  'animations',
  'navigation',
  'footer',
]);

export async function PUT(req: NextRequest) {
  const session = requireAdmin(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json().catch(() => null)) as {
      section?: keyof SiteSettings;
      value?: unknown;
    } | null;

    if (!body || !body.section || !ALLOWED_SECTIONS.has(body.section) || body.value === undefined) {
      return NextResponse.json({ error: 'Invalid settings section or payload' }, { status: 400 });
    }

    const section = body.section;
    const rawValue = body.value;

    const updatedSettings = await mutateDb((db) => {
      if (section === 'maps' && rawValue && typeof rawValue === 'object') {
        const m = rawValue as Record<string, unknown>;
        db.settings.maps = {
          addressLabel: String(m.addressLabel ?? '').slice(0, 400),
          googleMapsLink: m.googleMapsLink ? safeHref(String(m.googleMapsLink), '') : '',
          embedUrl: m.embedUrl ? safeEmbedUrl(String(m.embedUrl)) : '',
          buttonText: String(m.buttonText ?? 'View on Google Maps').slice(0, 60),
        };
      } else if (section === 'navigation' && Array.isArray(rawValue)) {
        db.settings.navigation = rawValue
          .slice(0, 20)
          .map((item: Record<string, unknown>, idx: number) => ({
            id: String(item.id || `nav_${idx + 1}`).slice(0, 60),
            label: String(item.label || 'Link').trim().slice(0, 40),
            href: safeHref(String(item.href || '/'), '/'),
            enabled: Boolean(item.enabled),
            order: typeof item.order === 'number' ? item.order : idx + 1,
            isDropdown: Boolean(item.isDropdown),
            isSystem: Boolean(item.isSystem),
            openInNewTab: Boolean(item.openInNewTab),
          }))
          .sort((a, b) => a.order - b.order);
      } else if (section === 'social' && Array.isArray(rawValue)) {
        db.settings.social = rawValue
          .slice(0, 15)
          .map((item: Record<string, unknown>, idx: number) => ({
            id: String(item.id || `soc_${idx + 1}`).slice(0, 60),
            platform: (['facebook', 'youtube', 'instagram', 'whatsapp', 'google', 'linkedin', 'x', 'custom'].includes(
              String(item.platform)
            )
              ? String(item.platform)
              : 'custom') as SiteSettings['social'][number]['platform'],
            label: String(item.label || 'Social').trim().slice(0, 50),
            url: item.url ? safeHref(String(item.url), '') : '',
            enabled: Boolean(item.enabled),
            order: typeof item.order === 'number' ? item.order : idx + 1,
          }))
          .sort((a, b) => a.order - b.order);
      } else if (section === 'logo' && rawValue && typeof rawValue === 'object') {
        const l = rawValue as Record<string, unknown>;
        db.settings.logo = {
          customLogoUrl: l.customLogoUrl ? safeImageSrc(String(l.customLogoUrl)) : '',
          monogram: String(l.monogram ?? 'KP').trim().slice(0, 4) || 'KP',
          showMonogramBadge: Boolean(l.showMonogramBadge ?? true),
          showTaglineInHeader: Boolean(l.showTaglineInHeader ?? true),
          size: (['sm', 'md', 'lg'].includes(String(l.size)) ? String(l.size) : 'md') as 'sm' | 'md' | 'lg',
          position: (['left', 'center'].includes(String(l.position)) ? String(l.position) : 'left') as 'left' | 'center',
          animationEnabled: Boolean(l.animationEnabled ?? true),
          animationStyle: (['shine', 'glow', 'float', 'none'].includes(String(l.animationStyle))
            ? String(l.animationStyle)
            : 'shine') as 'shine' | 'glow' | 'float' | 'none',
        };
      } else if (section === 'banner' && rawValue && typeof rawValue === 'object') {
        const b = rawValue as Record<string, unknown>;
        db.settings.banner = {
          titleHighlight: String(b.titleHighlight ?? 'KP').slice(0, 40),
          titleWhite: String(b.titleWhite ?? 'Services').slice(0, 60),
          subtitleLine1: String(b.subtitleLine1 ?? '').slice(0, 100),
          subtitleHighlight: String(b.subtitleHighlight ?? '').slice(0, 100),
          badgeText: String(b.badgeText ?? '').slice(0, 120),
          introText: String(b.introText ?? '').slice(0, 260),
          taglineLine: String(b.taglineLine ?? 'Your Satisfaction, Our Priority').slice(0, 100),
          trustBadgeTitle: String(b.trustBadgeTitle ?? 'Trusted Service').slice(0, 40),
          trustBadgeSubtitle: String(b.trustBadgeSubtitle ?? 'Vasai (E)').slice(0, 30),
          showTrustBadge: b.showTrustBadge === undefined ? true : Boolean(b.showTrustBadge),
          sideKeywords: Array.isArray(b.sideKeywords)
            ? b.sideKeywords.map((x) => String(x).trim().slice(0, 24)).filter(Boolean).slice(0, 4)
            : ['Repair', 'Design', 'Support'],
          showHeroServiceStrip:
            b.showHeroServiceStrip === undefined ? true : Boolean(b.showHeroServiceStrip),
          bullets: Array.isArray(b.bullets)
            ? b.bullets.map((x) => String(x).trim().slice(0, 60)).filter(Boolean).slice(0, 6)
            : [],
          rightCallout: String(b.rightCallout ?? '').slice(0, 80),
          desktopImage: b.desktopImage ? safeImageSrc(String(b.desktopImage)) : '',
          mobileImage: b.mobileImage ? safeImageSrc(String(b.mobileImage)) : '',
          primaryCtaText: String(b.primaryCtaText ?? 'WhatsApp Enquiry').slice(0, 40),
          primaryCtaLink: safeHref(String(b.primaryCtaLink ?? '/contact'), '/contact'),
          secondaryCtaText: String(b.secondaryCtaText ?? 'Call Now').slice(0, 40),
          secondaryCtaLink: safeHref(String(b.secondaryCtaLink ?? 'tel:+918421118455'), '#'),
          gradientPreset: (['white-light', 'royal-magenta', 'deep-electric', 'midnight-gold', 'cyber-indigo'].includes(
            String(b.gradientPreset)
          )
            ? String(b.gradientPreset)
            : 'white-light') as SiteSettings['banner']['gradientPreset'],
        };
      } else if (section === 'header' && rawValue && typeof rawValue === 'object') {
        const h = rawValue as Record<string, unknown>;
        db.settings.header = {
          announcementEnabled: Boolean(h.announcementEnabled),
          announcementText: String(h.announcementText ?? '').slice(0, 160),
          callButtonText: String(h.callButtonText ?? 'Call Now').slice(0, 40),
          enquiryButtonText: String(h.enquiryButtonText ?? 'Enquiry Now').slice(0, 40),
          enquiryButtonLink: safeHref(String(h.enquiryButtonLink ?? '/contact'), '/contact'),
        };
      } else if (section === 'footer' && rawValue && typeof rawValue === 'object') {
        const f = rawValue as Record<string, unknown>;
        db.settings.footer = {
          brandIntro: String(f.brandIntro ?? '').slice(0, 500),
          copyrightText: String(f.copyrightText ?? '© KP Services. All rights reserved.').slice(0, 160),
          showAdminLink: Boolean(f.showAdminLink),
          adminLinkLabel: String(f.adminLinkLabel ?? 'Admin Panel').slice(0, 40),
        };
      } else if (section === 'website' && rawValue && typeof rawValue === 'object') {
        const w = rawValue as Record<string, unknown>;
        db.settings.website = {
          brandName: String(w.brandName ?? 'KP Services').slice(0, 80),
          brandHighlight: String(w.brandHighlight ?? 'KP').slice(0, 30),
          brandSecondary: String(w.brandSecondary ?? 'Services').slice(0, 50),
          tagline: String(w.tagline ?? '').slice(0, 120),
          seoTitle: String(w.seoTitle ?? '').slice(0, 120),
          seoDescription: String(w.seoDescription ?? '').slice(0, 240),
        };
      } else if (section === 'about' && rawValue && typeof rawValue === 'object') {
        const a = rawValue as Record<string, unknown>;
        db.settings.about = {
          sectionLabel: String(a.sectionLabel ?? 'About Our Company').slice(0, 60),
          ctaText: String(a.ctaText ?? 'Learn More About Us').slice(0, 50),
          homeImage: a.homeImage ? safeImageSrc(String(a.homeImage)) : '',
          headline: String(a.headline ?? 'About KP Services').slice(0, 100),
          intro: String(a.intro ?? '').slice(0, 400),
          description: String(a.description ?? '').slice(0, 3000),
          mission: String(a.mission ?? '').slice(0, 800),
          vision: String(a.vision ?? '').slice(0, 800),
          whyChooseUs: Array.isArray(a.whyChooseUs)
            ? a.whyChooseUs.map((x) => String(x).trim().slice(0, 250)).filter(Boolean).slice(0, 12)
            : [],
          businessHighlights: Array.isArray(a.businessHighlights)
            ? a.businessHighlights
                .slice(0, 8)
                .map((h: Record<string, unknown>) => ({
                  label: String(h.label ?? '').slice(0, 60),
                  value: String(h.value ?? '').slice(0, 80),
                }))
            : [],
          showBusinessCardImage: Boolean(a.showBusinessCardImage),
          businessCardImage: a.businessCardImage ? safeImageSrc(String(a.businessCardImage)) : '',
          portfolioImage: a.portfolioImage ? safeImageSrc(String(a.portfolioImage)) : '',
          flowchartTitle: String(a.flowchartTitle ?? 'Complete Services Hub').slice(0, 80),
          flowchartSubtitle: String(a.flowchartSubtitle ?? '').slice(0, 140),
          flowchartCenterLabel: String(a.flowchartCenterLabel ?? 'KP Services').slice(0, 40),
          flowchartCenterSublabel: String(a.flowchartCenterSublabel ?? 'One-Stop Partner').slice(0, 50),
        };
      } else if (section === 'contact' && rawValue && typeof rawValue === 'object') {
        const c = rawValue as Record<string, unknown>;
        db.settings.contact = {
          phoneDisplay: String(c.phoneDisplay ?? '').slice(0, 40),
          phoneTel: String(c.phoneTel ?? '').slice(0, 30),
          whatsappNumber: String(c.whatsappNumber ?? '').slice(0, 30),
          whatsappDefaultMessage: String(c.whatsappDefaultMessage ?? '').slice(0, 400),
          whatsappServiceMessageTemplate: String(c.whatsappServiceMessageTemplate ?? '').slice(0, 400),
          email: String(c.email ?? '').slice(0, 140),
          address: String(c.address ?? '').slice(0, 400),
          workingHours: String(c.workingHours ?? '').slice(0, 160),
        };
      } else if (section === 'home' && rawValue && typeof rawValue === 'object') {
        const h = rawValue as Record<string, unknown>;
        const allowedKeys = [
          'categories',
          'services',
          'about',
          'whyChooseUs',
          'gallery',
          'offers',
          'reviews',
          'contact',
          'maps',
        ];
        const cleanOrder = Array.isArray(h.sectionOrder)
          ? h.sectionOrder.map(String).filter((k) => allowedKeys.includes(k))
          : allowedKeys;
        const mergedOrder = [
          ...cleanOrder,
          ...allowedKeys.filter((k) => !cleanOrder.includes(k)),
        ] as SiteSettings['home']['sectionOrder'];
        db.settings.home = {
          servicesHeading: String(h.servicesHeading ?? 'Our Services').slice(0, 80),
          servicesDescription: String(h.servicesDescription ?? '').slice(0, 500),
          viewAllButtonText: String(h.viewAllButtonText ?? 'View All Services').slice(0, 40),
          showCategoryStrip: Boolean(h.showCategoryStrip ?? true),
          showFeaturedServices: Boolean(h.showFeaturedServices ?? true),
          showAboutSection: Boolean(h.showAboutSection ?? true),
          showHighlightsStrip: Boolean(h.showHighlightsStrip ?? true),
          showGallerySection: Boolean(h.showGallerySection ?? true),
          showOffersSection: Boolean(h.showOffersSection ?? true),
          showReviewsSection: Boolean(h.showReviewsSection ?? true),
          showContactSection: Boolean(h.showContactSection ?? true),
          showMapsSection: Boolean(h.showMapsSection ?? true),
          showContactBar: Boolean(h.showContactBar ?? true),
          maxFeaturedServices: Math.max(4, Math.min(24, Number(h.maxFeaturedServices) || 8)),
          mobileServiceLimit: Math.max(2, Math.min(6, Number(h.mobileServiceLimit) || 3)),
          promoBannerEnabled: Boolean(h.promoBannerEnabled),
          promoBannerText: String(h.promoBannerText ?? '').slice(0, 200),
          promoBannerLink: h.promoBannerLink ? safeHref(String(h.promoBannerLink), '/offers') : '/offers',
          promoBannerButtonText: String(h.promoBannerButtonText ?? 'Explore Offers').slice(0, 40),
          galleryHeading: String(h.galleryHeading ?? 'Our Gallery').slice(0, 80),
          gallerySubtitle: String(h.gallerySubtitle ?? 'Our Work, Our Pride').slice(0, 140),
          offersHeading: String(h.offersHeading ?? 'Latest Offers').slice(0, 80),
          offersSubtitle: String(h.offersSubtitle ?? 'Check current promotions & service updates').slice(0, 140),
          reviewsHeading: String(h.reviewsHeading ?? 'What Our Clients Say').slice(0, 80),
          reviewsSubtitle: String(h.reviewsSubtitle ?? 'Verified feedback shared by our customers').slice(0, 140),
          contactHeading: String(h.contactHeading ?? 'Contact Us').slice(0, 80),
          contactSubtitle: String(h.contactSubtitle ?? 'Get in touch with KP Services').slice(0, 140),
          sectionOrder: mergedOrder,
          highlights: Array.isArray(h.highlights)
            ? h.highlights.slice(0, 6).map((hl: Record<string, unknown>, idx: number) => ({
                id: String(hl.id || `hl_${idx + 1}`).slice(0, 40),
                title: String(hl.title ?? '').slice(0, 60),
                subtitle: String(hl.subtitle ?? '').slice(0, 80),
                icon: String(hl.icon ?? 'ShieldCheck').slice(0, 40),
              }))
            : db.settings.home.highlights,
        };
      } else if (section === 'theme' && rawValue && typeof rawValue === 'object') {
        const t = rawValue as Record<string, unknown>;
        const hex = (val: unknown, fallback: string) =>
          typeof val === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(val.trim()) ? val.trim() : fallback;
        db.settings.theme = {
          preset: (['kp-white-premium', 'kp-signature', 'electric-navy', 'magenta-luxury', 'clean-corporate'].includes(String(t.preset))
            ? String(t.preset)
            : 'kp-white-premium') as SiteSettings['theme']['preset'],
          primaryColor: hex(t.primaryColor, '#061B50'),
          secondaryColor: hex(t.secondaryColor, '#087BFF'),
          accentColor: hex(t.accentColor, '#087BFF'),
          backgroundColor: hex(t.backgroundColor, '#FFFFFF'),
          textColor: hex(t.textColor, '#0B1633'),
          buttonColor: hex(t.buttonColor, '#E11D2A'),
          cardBackground: hex(t.cardBackground, '#FFFFFF'),
          borderColor: hex(t.borderColor, '#DBE7FB'),
          headerBackground: hex(t.headerBackground, '#FFFFFF'),
          footerBackground: hex(t.footerBackground, '#041238'),
          fontFamily: (['outfit', 'jakarta', 'manrope', 'dm-sans'].includes(String(t.fontFamily))
            ? String(t.fontFamily)
            : 'outfit') as SiteSettings['theme']['fontFamily'],
          borderRadius: (['rounded', 'soft', 'sharp'].includes(String(t.borderRadius))
            ? String(t.borderRadius)
            : 'rounded') as SiteSettings['theme']['borderRadius'],
          cardStyle: (['glow', 'clean', 'bordered'].includes(String(t.cardStyle))
            ? String(t.cardStyle)
            : 'glow') as SiteSettings['theme']['cardStyle'],
        };
      } else if (section === 'animations' && rawValue && typeof rawValue === 'object') {
        const an = rawValue as Record<string, unknown>;
        db.settings.animations = {
          enabled: Boolean(an.enabled),
          style: (['smooth', 'dynamic', 'minimal'].includes(String(an.style))
            ? String(an.style)
            : 'smooth') as SiteSettings['animations']['style'],
          reduceMotion: Boolean(an.reduceMotion),
          logoShine: Boolean(an.logoShine),
        };
      }
      return db.settings;
    });

    return NextResponse.json({
      ok: true,
      message: 'Settings saved and published live.',
      settings: updatedSettings,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
  }
}
